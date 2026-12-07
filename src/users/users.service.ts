import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/sequelize';
import { Op, WhereOptions } from 'sequelize';
import { User, UserRoleEnum } from '../models/user.model';
import {
  AdminUserSortField,
  AdminUsersQueryDto,
  SortOrder,
} from './dto/admin-users-query.dto';
import { isConfiguredAdminEmail } from '../auth/utils/admin-access.util';
import { SectionsService } from '../sections/sections.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';
import {
  isValidCountryCode,
  normalizeCountryCode,
} from '../common/country-util';

type UserAuthState = {
  id: string;
  email: string;
  avatar: string | null;
  hasSelectedSections: boolean;
  isFirstLogin: boolean;
  section_id: number | null;
  section: string | null;
  country: string | null;
  province: string | null;
  current_streak: number;
  longest_streak: number;
};

export type UserStreakSnapshot = {
  current_streak: number;
  longest_streak: number;
};

export type AdminUserSummary = {
  id: string;
  email: string;
  country: string | null;
  province: string | null;
  section: string | null;
  section_id: number | null;
  role: UserRoleEnum;
  current_streak: number;
  longest_streak: number;
  createdAt: Date;
  updatedAt: Date;
};

@Injectable()
export class UsersService {
  constructor(
    private configService: ConfigService,
    @InjectModel(User)
    private userModel: typeof User,
    private readonly sectionsService: SectionsService,
  ) {}

  private resolveSectionLabel(user: User): string | null {
    if (user.section_id != null) {
      const catalog = this.sectionsService.findById(user.section_id);
      if (catalog) {
        return catalog.title;
      }
    }
    return null;
  }

  private toProfileResponse(user: User): ProfileResponseDto {
    return {
      id: user.id,
      email: user.email,
      avatar: user.avatar ?? null,
      section: this.resolveSectionLabel(user),
      section_id: user.section_id ?? null,
      created_at: user.createdAt,
      updated_at: user.updatedAt,
    };
  }

  private async getUserOrFail(userId: string): Promise<User> {
    const user = await this.userModel.findByPk(userId);
    if (!user) {
      throw new NotFoundException('Utilisateur introuvable');
    }
    return user;
  }

  private toUserAuthState(user: User): UserAuthState {
    const hasSelectedSections = Boolean(user.section_id);
    return {
      id: user.id,
      email: user.email,
      avatar: user.avatar ?? null,
      hasSelectedSections,
      isFirstLogin: !hasSelectedSections,
      section_id: user.section_id ?? null,
      section: this.resolveSectionLabel(user),
      country: user.country ?? null,
      province: user.province ?? null,
      current_streak: user.current_streak ?? 0,
      longest_streak: user.longest_streak ?? 0,
    };
  }

  static parseTimezoneOffsetMinutes(value: unknown): number {
    const raw: unknown = Array.isArray(value) ? value[0] : value;
    if (typeof raw !== 'string' && typeof raw !== 'number') {
      return 0;
    }

    const offset = Number(raw);
    if (!Number.isInteger(offset) || offset < -840 || offset > 840) {
      return 0;
    }

    return offset;
  }

  async getUserRoles(userId: string): Promise<{ role: UserRoleEnum }[]> {
    const user = await this.getUserOrFail(userId);
    return [{ role: user.role }];
  }

  async isAdmin(userId: string): Promise<boolean> {
    const user = await this.getUserOrFail(userId);
    if (user.role === UserRoleEnum.ADMIN) {
      return true;
    }

    return isConfiguredAdminEmail(
      user.email,
      this.configService.get<string>('ADMIN_EMAILS'),
    );
  }

  async getAllAdmins(): Promise<{ user_id: string; email: string }[]> {
    const admins = await this.userModel.findAll({
      where: { role: UserRoleEnum.ADMIN },
    });
    return admins.map((admin) => ({
      user_id: admin.id,
      email: admin.email,
    }));
  }

  async createUser(email: string): Promise<User> {
    const normalizedEmail = email?.trim().toLowerCase();
    return this.userModel.create({
      email: normalizedEmail,
      role: UserRoleEnum.USER,
      current_streak: 0,
      longest_streak: 0,
    });
  }

  async promoteToAdmin(userId: string): Promise<void> {
    const user = await this.getUserOrFail(userId);
    if (user.role !== UserRoleEnum.ADMIN) {
      await user.update({ role: UserRoleEnum.ADMIN });
    }
  }

  async getProfileByUserId(userId: string): Promise<ProfileResponseDto> {
    const user = await this.getUserOrFail(userId);
    return this.toProfileResponse(user);
  }

  async updateProfile(
    userId: string,
    data: UpdateProfileDto,
  ): Promise<Record<string, unknown>> {
    const user = await this.getUserOrFail(userId);

    const patch = Object.fromEntries(
      Object.entries(data as Record<string, unknown>).filter(
        ([, v]) => v !== undefined,
      ),
    ) as UpdateProfileDto & Record<string, unknown>;

    const updatePayload: Record<string, unknown> = { ...patch };

    if (Object.prototype.hasOwnProperty.call(patch, 'section_id')) {
      updatePayload.section_id =
        this.sectionsService.resolveSectionIdForProfile(patch.section_id);
    }

    if (Object.prototype.hasOwnProperty.call(patch, 'country')) {
      const raw = patch.country as string | null;
      if (raw === null) {
        updatePayload.country = null;
      } else {
        const candidate = normalizeCountryCode(raw);
        if (!isValidCountryCode(candidate)) {
          throw new BadRequestException('Invalid country code');
        }
        updatePayload.country = candidate;
      }
    }

    if (Object.prototype.hasOwnProperty.call(patch, 'province')) {
      updatePayload.province = patch.province;
    }

    if (Object.keys(updatePayload).length > 0) {
      await user.update(updatePayload);
      await user.reload();
    }

    const resp: Record<string, unknown> = {};
    for (const k of Object.keys(patch)) {
      if (k === 'section_id') {
        resp.section_id = updatePayload.section_id ?? null;
        if (updatePayload.section_id != null) {
          resp.section = this.resolveSectionLabel(user);
        } else {
          resp.section = null;
        }
      } else if (k === 'country') {
        resp.country = updatePayload.country ?? null;
      } else if (k === 'province') {
        resp.province = updatePayload.province ?? null;
      } else {
        resp[k] = updatePayload[k];
      }
    }

    return resp;
  }

  async getStreakByUserId(userId: string): Promise<UserStreakSnapshot> {
    const user = await this.getUserOrFail(userId);
    return {
      current_streak: user.current_streak ?? 0,
      longest_streak: user.longest_streak ?? 0,
    };
  }

  async updateStreak(
    userId: string,
    _timezoneOffsetMinutes = 0,
  ): Promise<UserStreakSnapshot> {
    const user = await this.getUserOrFail(userId);
    return {
      current_streak: user.current_streak ?? 0,
      longest_streak: user.longest_streak ?? 0,
    };
  }

  async getUserAuthState(
    userId: string,
    timezoneOffsetMinutes = 0,
  ): Promise<UserAuthState> {
    const user = await this.getUserOrFail(userId);
    const streak = await this.updateStreak(userId, timezoneOffsetMinutes);
    return {
      ...this.toUserAuthState(user),
      current_streak: streak.current_streak,
      longest_streak: streak.longest_streak,
    };
  }

  async setUserSections(
    userId: string,
    sectionId: string | number,
  ): Promise<UserAuthState> {
    const normalizedSectionId =
      typeof sectionId === 'number'
        ? sectionId
        : Number.parseInt(String(sectionId).trim(), 10);
    await this.updateProfile(userId, { section_id: normalizedSectionId });
    return this.getUserAuthState(userId);
  }

  private toAdminUserSummary(user: User): AdminUserSummary {
    return {
      id: user.id,
      email: user.email,
      country: user.country,
      province: user.province,
      section: this.resolveSectionLabel(user),
      section_id: user.section_id,
      role: user.role,
      current_streak: user.current_streak,
      longest_streak: user.longest_streak,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  async findAllAdmin(query: AdminUsersQueryDto): Promise<{
    users: AdminUserSummary[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 20;
    const offset = (page - 1) * limit;
    const where: WhereOptions<User> = {};

    if (query.email?.trim()) {
      where.email = { [Op.iLike]: `%${query.email.trim()}%` };
    }
    if (query.role !== undefined) {
      where.role = query.role;
    }

    const sortBy = query.sortBy ?? AdminUserSortField.CREATED_AT;
    const order = query.order ?? SortOrder.DESC;

    const { rows, count } = await this.userModel.findAndCountAll({
      where,
      order: [[sortBy, order]],
      limit,
      offset,
    });

    const total = count;
    const totalPages = Math.ceil(total / limit) || 1;

    return {
      users: rows.map((user) => this.toAdminUserSummary(user)),
      total,
      page,
      totalPages,
    };
  }

  async updateUserRole(
    userId: string,
    role: UserRoleEnum,
  ): Promise<AdminUserSummary> {
    const user = await this.getUserOrFail(userId);
    await user.update({ role });
    return this.toAdminUserSummary(user);
  }

  async deleteUser(userId: string): Promise<void> {
    const user = await this.getUserOrFail(userId);
    await user.destroy();
  }
}
