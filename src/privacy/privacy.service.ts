import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { EmailService } from '../email/email.service';
import { User } from '../models/user.model';
import {
  DATA_DELETION_CATEGORIES,
  type DataDeletionCategory,
  type DataDeletionRequestDto,
} from './dto/data-deletion-request.dto';

const CATEGORY_LABELS: Record<DataDeletionCategory, string> = {
  progress: 'Progression, scores et série',
  quizHistory: 'Historique des quiz et réponses',
  personalInfo: 'Informations de profil (pays, région, section)',
  localData: 'Données locales et cache hors ligne',
};

@Injectable()
export class PrivacyService {
  constructor(
    private readonly emailService: EmailService,
    @InjectModel(User) private readonly userModel: typeof User,
  ) {}

  async submitDataDeletionRequest(dto: DataDeletionRequestDto) {
    if (dto.company?.trim()) {
      return {
        success: true,
        message:
          'Votre demande a été envoyée. Un email de confirmation vous sera adressé.',
      };
    }

    const selectedCategories = this.resolveSelectedCategories(dto);

    const matchedUser = await this.userModel.findOne({
      where: { email: dto.email },
      attributes: ['id', 'email'],
    });

    await this.emailService.sendDataDeletionEmails({
      email: dto.email,
      requestType: dto.requestType,
      dataToDelete: selectedCategories.map((key) => CATEGORY_LABELS[key]),
      reason: dto.reason,
      platform: dto.platform,
      accountEmail: dto.accountEmail,
      matchedUserId: matchedUser?.id ?? null,
    });

    return {
      success: true,
      message:
        'Votre demande a été envoyée. Un email de confirmation vous a été adressé.',
    };
  }

  private resolveSelectedCategories(
    dto: DataDeletionRequestDto,
  ): DataDeletionCategory[] {
    if (dto.requestType !== 'partial') {
      return [...DATA_DELETION_CATEGORIES];
    }

    const fromFlags = DATA_DELETION_CATEGORIES.filter(
      (key) => dto.dataToDelete?.[key] === true,
    );
    const fromList = (dto.selectedCategories ?? []).filter((key) =>
      DATA_DELETION_CATEGORIES.includes(key),
    );
    const selected = [...new Set([...fromFlags, ...fromList])];

    if (selected.length === 0) {
      throw new BadRequestException(
        'Sélectionnez au moins une catégorie de données à supprimer.',
      );
    }

    return selected;
  }
}
