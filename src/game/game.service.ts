import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectConnection, InjectModel } from '@nestjs/sequelize';
import { col, fn, Op, Sequelize, Transaction, where } from 'sequelize';
import { GamePlayer } from '../models/game-player.model';
import { GameSession, GameSessionStatus } from '../models/game-session.model';
import { PlayerAnswer } from '../models/player-answer.model';
import { Question } from '../models/question.model';
import { Response } from '../models/response.model';
import { Revision } from '../models/revision.model';
import { RevisionQuestion } from '../models/revision-question.model';
import { User } from '../models/user.model';
import { CreateGameDto } from './dto/create-game.dto';
import { GameQuestionDto } from './dto/game-question.dto';
import {
  GameAdvanceResponseDto,
  GameAnswerResultDto,
  GameLeaderboardDto,
  GameResponseDto,
  JoinGameResponseDto,
} from './dto/game-response.dto';
import { JoinGameDto } from './dto/join-game.dto';
import { SubmitGameAnswerDto } from './dto/submit-game-answer.dto';
import { GameGateway } from './game.gateway';

const DEFAULT_TIME_LIMIT_SECONDS = 30;
export function calculateGameScore(isCorrect: boolean): number {
  return isCorrect ? 1 : 0;
}

@Injectable()
export class GameService {
  /** In-memory question open times (not an ERD column). */
  private readonly questionStartedAtBySession = new Map<string, Date>();

  constructor(
    @InjectModel(GameSession)
    private readonly gameSessionModel: typeof GameSession,
    @InjectModel(GamePlayer)
    private readonly gamePlayerModel: typeof GamePlayer,
    @InjectModel(PlayerAnswer)
    private readonly playerAnswerModel: typeof PlayerAnswer,
    @InjectModel(Revision)
    private readonly revisionModel: typeof Revision,
    @InjectModel(RevisionQuestion)
    private readonly revisionQuestionModel: typeof RevisionQuestion,
    @InjectModel(Question)
    private readonly questionModel: typeof Question,
    @InjectModel(Response)
    private readonly questionResponseModel: typeof Response,
    @InjectModel(User)
    private readonly userModel: typeof User,
    @InjectConnection()
    private readonly sequelize: Sequelize,
    private readonly gameGateway: GameGateway,
  ) {}

  async createGame(
    hostId: string,
    dto: CreateGameDto,
  ): Promise<GameResponseDto> {
    const revision = await this.revisionModel.findByPk(dto.revision_id);
    if (!revision) {
      throw new NotFoundException('Revision not found');
    }
    if (revision.user_id !== hostId && !revision.is_public) {
      throw new ForbiddenException('You cannot host this revision');
    }

    const questionCount = await this.revisionQuestionModel.count({
      where: { revision_id: revision.id },
    });
    if (questionCount === 0) {
      throw new BadRequestException('Revision has no questions');
    }

    const session = await this.gameSessionModel.create({
      revision_id: revision.id,
      host_id: hostId,
    });
    return {
      id: session.id,
      pin_code: session.pin_code,
      status: session.status,
      current_question_index: session.current_question_index,
      question_count: questionCount,
      answers_count: 0,
      players: [],
      current_question: null,
    };
  }

  async joinGame(
    dto: JoinGameDto,
    userId: string | null = null,
  ): Promise<JoinGameResponseDto> {
    const nickname = dto.nickname.trim();
    if (!nickname) {
      throw new BadRequestException('Nickname is required');
    }

    const player = await this.sequelize.transaction(async (transaction) => {
      const session = await this.gameSessionModel.findOne({
        where: { pin_code: dto.pin_code },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!session || session.status !== GameSessionStatus.WAITING) {
        throw new NotFoundException('Waiting game not found');
      }

      const existingNickname = await this.gamePlayerModel.findOne({
        where: {
          game_session_id: session.id,
          [Op.and]: [
            where(fn('LOWER', col('nickname')), nickname.toLowerCase()),
          ],
        },
        attributes: ['id'],
        transaction,
      });
      if (existingNickname) {
        throw new ConflictException({
          code: 'NICKNAME_TAKEN',
          message: 'Ce pseudo est déjà pris.',
        });
      }

      return this.gamePlayerModel.create(
        {
          game_session_id: session.id,
          nickname,
          user_id: userId,
        },
        { transaction },
      );
    });

    const avatar = await this.getPlayerAvatar(player.user_id);
    this.gameGateway.emitPlayerJoined(player.game_session_id, {
      id: player.id,
      nickname: player.nickname,
      score: player.score,
      avatar,
    });
    const leaderboard = await this.getLeaderboard(player.game_session_id);
    this.gameGateway.emitLeaderboard(leaderboard);

    const session = await this.getSessionOrFail(player.game_session_id);
    return {
      game_session_id: session.id,
      player_id: player.id,
      nickname: player.nickname,
      pin_code: session.pin_code,
      status: session.status,
    };
  }

  async getGame(gameSessionId: string): Promise<GameResponseDto> {
    const session = await this.getSessionOrFail(gameSessionId);
    const questionCount = await this.getQuestionCount(session.revision_id);
    const leaderboard = await this.getLeaderboard(gameSessionId);
    let currentQuestion: GameQuestionDto | null = null;
    let answersCount = 0;

    if (
      session.status === GameSessionStatus.ACTIVE &&
      session.current_question_index > 0
    ) {
      const openedAt =
        this.questionStartedAtBySession.get(session.id) ??
        session.started_at ??
        new Date();
      this.questionStartedAtBySession.set(session.id, openedAt);
      const revisionQuestion = await this.getRevisionQuestion(
        session,
        session.current_question_index,
      );
      if (revisionQuestion) {
        currentQuestion = this.toGameQuestion(
          revisionQuestion,
          session.current_question_index,
          questionCount,
          openedAt,
        );
        answersCount = await this.getAnswerCount(
          gameSessionId,
          revisionQuestion.question.id,
        );
      }
    }

    return {
      id: session.id,
      pin_code: session.pin_code,
      status: session.status,
      current_question_index: session.current_question_index,
      question_count: questionCount,
      answers_count: answersCount,
      players: leaderboard.leaderboard.map((entry) => ({
        id: entry.player_id,
        nickname: entry.nickname,
        score: entry.score,
        avatar: entry.avatar,
      })),
      current_question: currentQuestion,
    };
  }

  async announceCountdown(
    gameSessionId: string,
    hostId: string,
    seconds = 5,
  ): Promise<{ seconds: number }> {
    const session = await this.getSessionOrFail(gameSessionId);
    this.assertHost(session, hostId);
    if (session.status !== GameSessionStatus.WAITING) {
      throw new ConflictException('Game has already started or ended');
    }

    this.gameGateway.emitCountdown(gameSessionId, seconds);
    return { seconds };
  }

  async startGame(
    gameSessionId: string,
    hostId: string,
  ): Promise<GameAdvanceResponseDto> {
    const result = await this.sequelize.transaction(async (transaction) => {
      const session = await this.getLockedSession(gameSessionId, transaction);
      this.assertHost(session, hostId);
      if (session.status !== GameSessionStatus.WAITING) {
        throw new ConflictException('Game has already started or ended');
      }

      const questionCount = await this.getQuestionCount(
        session.revision_id,
        transaction,
      );
      const openedAt = new Date();
      const revisionQuestion = await this.getPlayableRevisionQuestion(
        session,
        1,
        transaction,
      );
      session.status = GameSessionStatus.ACTIVE;
      session.current_question_index = 1;
      session.started_at = openedAt;
      this.questionStartedAtBySession.set(session.id, openedAt);
      await session.save({ transaction });

      return {
        status: session.status,
        question: this.toGameQuestion(
          revisionQuestion,
          1,
          questionCount,
          openedAt,
        ),
        startedAt: openedAt,
      };
    });

    this.gameGateway.emitStarted(gameSessionId, result.startedAt);
    this.gameGateway.emitQuestion(gameSessionId, result.question);
    return {
      status: result.status,
      current_question: result.question,
    };
  }

  async nextQuestion(
    gameSessionId: string,
    hostId: string,
  ): Promise<GameAdvanceResponseDto> {
    const result = await this.sequelize.transaction(async (transaction) => {
      const session = await this.getLockedSession(gameSessionId, transaction);
      this.assertHost(session, hostId);
      if (session.status !== GameSessionStatus.ACTIVE) {
        throw new ConflictException('Game is not active');
      }

      const nextIndex = session.current_question_index + 1;
      const questionCount = await this.getQuestionCount(
        session.revision_id,
        transaction,
      );
      if (nextIndex > questionCount) {
        session.status = GameSessionStatus.ENDED;
        session.ended_at = new Date();
        this.questionStartedAtBySession.delete(session.id);
        await session.save({ transaction });
        return {
          status: session.status,
          question: null,
          endedAt: session.ended_at,
        };
      }

      const openedAt = new Date();
      const revisionQuestion = await this.getPlayableRevisionQuestion(
        session,
        nextIndex,
        transaction,
      );
      session.current_question_index = nextIndex;
      session.started_at = openedAt;
      this.questionStartedAtBySession.set(session.id, openedAt);
      await session.save({ transaction });

      return {
        status: session.status,
        question: this.toGameQuestion(
          revisionQuestion,
          nextIndex,
          questionCount,
          openedAt,
        ),
        endedAt: null,
      };
    });

    if (result.question) {
      this.gameGateway.emitQuestion(gameSessionId, result.question);
    } else if (result.endedAt) {
      this.gameGateway.emitEnded(gameSessionId, result.endedAt);
      this.gameGateway.emitLeaderboard(
        await this.getLeaderboard(gameSessionId),
      );
    }

    return {
      status: result.status,
      current_question: result.question,
    };
  }

  async submitAnswer(
    gameSessionId: string,
    dto: SubmitGameAnswerDto,
  ): Promise<GameAnswerResultDto> {
    const answerReceivedAt = Date.now();
    const result = await this.sequelize.transaction(async (transaction) => {
      const session = await this.getLockedSession(gameSessionId, transaction);
      if (session.status !== GameSessionStatus.ACTIVE) {
        throw new ConflictException('Game is not accepting answers');
      }
      if (!this.questionStartedAtBySession.get(session.id)) {
        this.questionStartedAtBySession.set(
          session.id,
          session.started_at ?? new Date(),
        );
      }

      const revisionQuestion = await this.getPlayableRevisionQuestion(
        session,
        session.current_question_index,
        transaction,
      );
      const question = revisionQuestion.question;
      const timeLimitSeconds = this.getTimeLimitSeconds(revisionQuestion);
      const timeTakenMs = Math.max(
        0,
        answerReceivedAt -
          (this.questionStartedAtBySession.get(session.id)?.getTime() ??
            answerReceivedAt),
      );
      if (timeTakenMs > timeLimitSeconds * 1000) {
        throw new BadRequestException('Answer time has expired');
      }

      const player = await this.gamePlayerModel.findOne({
        where: {
          id: dto.game_player_id,
          game_session_id: session.id,
        },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!player) {
        throw new NotFoundException('Player is not part of this game');
      }

      const response = await this.questionResponseModel.findOne({
        where: {
          id: dto.response_id,
          question_id: question.id,
        },
        attributes: ['id', 'is_correct'],
        transaction,
      });
      if (!response) {
        throw new BadRequestException(
          'Response does not belong to the current question',
        );
      }

      const points = calculateGameScore(response.is_correct);
      const [, created] = await this.playerAnswerModel.findOrCreate({
        where: {
          game_player_id: player.id,
          question_id: question.id,
        },
        defaults: {
          game_player_id: player.id,
          question_id: question.id,
          response_id: response.id,
          is_correct: response.is_correct,
          time_taken_ms: timeTakenMs,
        },
        transaction,
      });
      if (!created) {
        throw new ConflictException('You have already answered this question');
      }

      if (points > 0) {
        await player.increment('score', { by: points, transaction });
      }
      await player.reload({ transaction });

      return {
        points,
        timeTakenMs,
        totalScore: player.score,
      };
    });

    this.gameGateway.emitLeaderboard(await this.getLeaderboard(gameSessionId));
    const session = await this.getSessionOrFail(gameSessionId);
    if (session.current_question_index > 0) {
      const revisionQuestion = await this.getRevisionQuestion(
        session,
        session.current_question_index,
      );
      if (revisionQuestion) {
        this.gameGateway.emitAnswerCount(
          gameSessionId,
          await this.getAnswerCount(
            gameSessionId,
            revisionQuestion.question.id,
          ),
        );
      }
    }
    return {
      accepted: true,
      points_awarded: result.points,
      time_taken_ms: result.timeTakenMs,
      total_score: result.totalScore,
    };
  }

  async getLeaderboard(gameSessionId: string): Promise<GameLeaderboardDto> {
    await this.getSessionOrFail(gameSessionId);
    const players = await this.gamePlayerModel.findAll({
      where: { game_session_id: gameSessionId },
      attributes: ['id', 'nickname', 'score', 'joined_at', 'user_id'],
      include: [
        {
          model: this.playerAnswerModel,
          attributes: ['time_taken_ms'],
          where: { is_correct: true },
          required: false,
        },
        {
          model: this.userModel,
          attributes: ['avatar'],
          required: false,
        },
      ],
      order: [
        ['score', 'DESC'],
        ['joined_at', 'ASC'],
      ],
    });
    const rankedPlayers = players
      .map((player) => ({
        player,
        correctAnswerTime: (player.answers ?? []).reduce(
          (total, answer) => total + answer.time_taken_ms,
          0,
        ),
      }))
      .sort((left, right) => {
        const scoreDifference = right.player.score - left.player.score;
        if (scoreDifference !== 0) {
          return scoreDifference;
        }
        const answerTimeDifference =
          left.correctAnswerTime - right.correctAnswerTime;
        if (answerTimeDifference !== 0) {
          return answerTimeDifference;
        }
        return (
          left.player.joined_at.getTime() - right.player.joined_at.getTime()
        );
      });
    return {
      game_session_id: gameSessionId,
      leaderboard: rankedPlayers.map(({ player }, index) => ({
        rank: index + 1,
        player_id: player.id,
        nickname: player.nickname,
        score: player.score,
        avatar: player.user?.avatar ?? null,
      })),
    };
  }

  async endGame(gameSessionId: string, hostId: string): Promise<void> {
    const endedAt = await this.sequelize.transaction(async (transaction) => {
      const session = await this.getLockedSession(gameSessionId, transaction);
      this.assertHost(session, hostId);
      if (session.status === GameSessionStatus.ENDED) {
        throw new ConflictException('Game has already ended');
      }

      const endTime = new Date();
      session.status = GameSessionStatus.ENDED;
      session.ended_at = endTime;
      this.questionStartedAtBySession.delete(session.id);
      await session.save({ transaction });
      return endTime;
    });

    this.gameGateway.emitEnded(gameSessionId, endedAt);
    this.gameGateway.emitLeaderboard(await this.getLeaderboard(gameSessionId));
  }

  private async getPlayerAvatar(userId: string | null): Promise<string | null> {
    if (!userId) {
      return null;
    }

    const user = await this.userModel.findByPk(userId, {
      attributes: ['avatar'],
    });
    return user?.avatar ?? null;
  }

  private async getSessionOrFail(gameSessionId: string): Promise<GameSession> {
    const session = await this.gameSessionModel.findByPk(gameSessionId);
    if (!session) {
      throw new NotFoundException('Game not found');
    }
    return session;
  }

  private async getLockedSession(
    gameSessionId: string,
    transaction: Transaction,
  ): Promise<GameSession> {
    const session = await this.gameSessionModel.findByPk(gameSessionId, {
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!session) {
      throw new NotFoundException('Game not found');
    }
    return session;
  }

  private assertHost(session: GameSession, hostId: string): void {
    if (session.host_id !== hostId) {
      throw new ForbiddenException('Only the host can control this game');
    }
  }

  private async getAnswerCount(
    gameSessionId: string,
    questionId: string,
  ): Promise<number> {
    const players = await this.gamePlayerModel.findAll({
      where: { game_session_id: gameSessionId },
      attributes: ['id'],
    });
    if (players.length === 0) {
      return 0;
    }

    return this.playerAnswerModel.count({
      where: {
        question_id: questionId,
        game_player_id: players.map((player) => player.id),
      },
    });
  }

  private async getQuestionCount(
    revisionId: string,
    transaction?: Transaction,
  ): Promise<number> {
    return this.revisionQuestionModel.count({
      where: { revision_id: revisionId },
      transaction,
    });
  }

  private async getRevisionQuestion(
    session: GameSession,
    questionIndex: number,
    transaction?: Transaction,
  ): Promise<RevisionQuestion | null> {
    const questions = await this.revisionQuestionModel.findAll({
      where: { revision_id: session.revision_id },
      include: [
        {
          model: this.questionModel,
          include: [
            {
              model: this.questionResponseModel,
              attributes: ['id', 'option_text', 'is_correct'],
            },
          ],
        },
      ],
      order: [
        ['question_order', 'ASC'],
        ['createdAt', 'ASC'],
      ],
      limit: 1,
      offset: questionIndex - 1,
      transaction,
    });
    return questions[0] ?? null;
  }

  private async getPlayableRevisionQuestion(
    session: GameSession,
    questionIndex: number,
    transaction?: Transaction,
  ): Promise<RevisionQuestion> {
    const revisionQuestion = await this.getRevisionQuestion(
      session,
      questionIndex,
      transaction,
    );
    if (!revisionQuestion) {
      throw new NotFoundException('Question not found in this revision');
    }

    const question = revisionQuestion.question;
    if (!question.question?.trim()) {
      throw new BadRequestException('Question text is required for live games');
    }
    const correctResponses = question.responses.filter(
      (response) => response.is_correct,
    );
    if (question.responses.length < 2 || correctResponses.length !== 1) {
      throw new BadRequestException(
        'Each live game question must have at least two responses and exactly one correct response',
      );
    }
    return revisionQuestion;
  }

  private getTimeLimitSeconds(revisionQuestion: RevisionQuestion): number {
    const timeLimit =
      revisionQuestion.time_limit ??
      revisionQuestion.question.time_limit ??
      DEFAULT_TIME_LIMIT_SECONDS;
    if (!Number.isInteger(timeLimit) || timeLimit < 1 || timeLimit > 2147483) {
      throw new BadRequestException(
        'Question time limit must be between 1 and 2147483 seconds',
      );
    }
    return timeLimit;
  }

  private toGameQuestion(
    revisionQuestion: RevisionQuestion,
    questionIndex: number,
    questionCount: number,
    openedAt: Date,
  ): GameQuestionDto {
    const question = revisionQuestion.question;
    return {
      question_id: question.id,
      question: question.question ?? '',
      question_index: questionIndex,
      question_count: questionCount,
      time_limit_seconds: this.getTimeLimitSeconds(revisionQuestion),
      options: question.responses.map((response) => ({
        id: response.id,
        option_text: response.option_text,
      })),
      opened_at: openedAt,
    };
  }
}
