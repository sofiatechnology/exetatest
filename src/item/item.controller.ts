import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBadRequestResponse,
  ApiBody,
  ApiCreatedResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import { ItemService } from './item.service';
import { CreateItemDto } from './dto/create-item.dto';
import { UpdateItemDto } from './dto/update-item.dto';
import { ItemResponseDto } from './dto/item-response.dto';
import { ItemQueryDto } from './dto/item-query.dto';
import { CompleteTestQueryDto } from './dto/complete-test-query.dto';
import { CompleteTestResponseDto } from './dto/complete-test-response.dto';
import {
  RandomItemStatsFieldEnum,
  RandomItemStatsQueryDto,
} from './dto/random-item-stats-query.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRoleEnum } from '../models/user.model';

@ApiTags('items')
@Controller('items')
export class ItemController {
  constructor(private readonly itemService: ItemService) {}

  @Post()
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoleEnum.ADMIN)
  @ApiOperation({
    summary: 'Create an item (admin only)',
    description:
      'Creates a quiz item (test-year block) for a section. Requires admin role.',
  })
  @ApiBody({ type: CreateItemDto })
  @ApiCreatedResponse({
    description: 'Item created successfully',
    type: ItemResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  create(@Body() createItemDto: CreateItemDto) {
    return this.itemService.create(createItemDto);
  }

  @Get()
  @ApiOperation({
    summary: 'List items',
    description:
      'Public. Returns paginated quiz items without login. Optional filters: type, section_id, year, universal. Language (la) items are shared across all sections — a section_id filter still returns them.',
  })
  @ApiOkResponse({
    description: 'Items returned successfully',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: '#/components/schemas/ItemResponseDto' },
        },
        total: { type: 'number', example: 42 },
        page: { type: 'number', example: 1 },
        limit: { type: 'number', example: 20 },
      },
    },
  })
  findAll(@Query() query: ItemQueryDto) {
    return this.itemService.findAll(query);
  }

  // Get random item

  @Get('/random')
  @ApiOperation({
    summary: 'Get random item',
    description:
      'Public. Returns a random quiz item based on type and section_id filters. Language (la) ignores section_id and is available for every section.',
  })
  @ApiOkResponse({
    description: 'Random item returned successfully',
    type: ItemResponseDto,
  })
  findRandom(@Query() query: ItemQueryDto) {
    return this.itemService.findRandom(query);
  }

  @Get('/random/stats')
  @ApiOperation({
    summary: 'Get random item for each type',
    description:
      'Public. Single response with one random item per exam type (sc, la, cg, co) for the dashboard training cards. Each entry includes id (and optional fields). Missing types are omitted rather than failing the request. Non-language types are scoped to the section (plus universal items). Language (la) is shared across all sections.',
  })
  @ApiQuery({
    name: 'fields',
    required: false,
    enum: RandomItemStatsFieldEnum,
    isArray: true,
    style: 'form',
    explode: false,
    description:
      'Comma-separated response fields to include, for example: id,type,year',
  })
  @ApiOkResponse({
    description: 'Random items returned successfully',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          type: { type: 'string' },
          section_id: { type: 'string' },
          year: { type: 'number' },
          universal: { type: 'boolean' },
          created_at: { type: 'string', format: 'date-time' },
          updated_at: { type: 'string', format: 'date-time' },
        },
      },
      example: [
        {
          id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
          type: 'sc',
          section_id: 1,
          year: 2024,
          universal: false,
          created_at: '2024-06-07T12:00:00.000Z',
          updated_at: '2024-06-07T12:00:00.000Z',
        },
        {
          id: 'b2c3d4e5-f678-9012-abcd-ef1234567891',
          type: 'la',
          section_id: 1,
          year: 2024,
          universal: false,
          created_at: '2024-06-07T12:00:00.000Z',
          updated_at: '2024-06-07T12:00:00.000Z',
        },
        {
          id: 'c3d4e5f6-7890-1234-abcd-ef1234567892',
          type: 'cg',
          section_id: 1,
          year: 2024,
          universal: false,
          created_at: '2024-06-07T12:00:00.000Z',
          updated_at: '2024-06-07T12:00:00.000Z',
        },
        {
          id: 'd4e5f678-9012-3456-abcd-ef1234567893',
          type: 'co',
          section_id: 1,
          year: 2024,
          universal: false,
          created_at: '2024-06-07T12:00:00.000Z',
          updated_at: '2024-06-07T12:00:00.000Z',
        },
      ],
    },
  })
  findRandomStats(@Query() query: RandomItemStatsQueryDto) {
    return this.itemService.findRandomStats(query);
  }

  @Get('/complete-test')
  @ApiOperation({
    summary: 'Generate a complete test',
    description:
      'Public. Selects one random, question-complete item for each exam category. cg/sc/co are section-scoped (plus universal items); la (langues) is shared across all sections. Categories are ordered for client-side progression. Questions include shuffled options but never reveal the correct answer.',
  })
  @ApiQuery({
    name: 'section_id',
    required: true,
    type: String,
    example: 1,
    description: 'Section whose exam items should be used.',
  })
  @ApiQuery({
    name: 'year',
    required: false,
    type: Number,
    example: 2024,
    description: 'Optionally restrict all four categories to the same year.',
  })
  @ApiOkResponse({
    description: 'Complete test generated successfully.',
    type: CompleteTestResponseDto,
  })
  @ApiBadRequestResponse({ description: 'Invalid section_id or year.' })
  @ApiNotFoundResponse({
    description:
      'No question-complete item is available for one or more categories.',
  })
  getCompleteTest(
    @Query() query: CompleteTestQueryDto,
  ): Promise<CompleteTestResponseDto> {
    return this.itemService.getCompleteTest(query);
  }

  // Item by id

  @Get(':id')
  @ApiOperation({
    summary: 'Get one item by id',
    description: 'Public. Returns a quiz item without login.',
  })
  @ApiOkResponse({
    description: 'Item returned successfully',
    type: ItemResponseDto,
  })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.itemService.findOne(id);
  }

  @Patch(':id')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRoleEnum.ADMIN)
  @ApiOperation({
    summary: 'Update an item (admin only)',
    description: 'Partial update. Send only fields to change.',
  })
  @ApiBody({ type: UpdateItemDto })
  @ApiOkResponse({
    description: 'Item updated successfully',
    type: ItemResponseDto,
  })
  @ApiUnauthorizedResponse({ description: 'Unauthorized' })
  @ApiForbiddenResponse({ description: 'Admin role required' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateItemDto: UpdateItemDto,
  ) {
    return this.itemService.update(id, updateItemDto);
  }
}
