import { Body, Controller, HttpCode, HttpStatus, Post } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { DataDeletionRequestDto } from './dto/data-deletion-request.dto';
import { PrivacyService } from './privacy.service';

@ApiTags('privacy')
@Controller('privacy')
export class PrivacyController {
  constructor(private readonly privacyService: PrivacyService) {}

  @Post('data-deletion-request')
  @HttpCode(HttpStatus.OK)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @ApiOperation({
    summary: 'Envoyer une demande de suppression de données',
    description:
      'Endpoint public. Envoie la demande à l’équipe EXETATEST et un accusé de réception à l’adresse indiquée.',
  })
  @ApiBody({ type: DataDeletionRequestDto })
  submitDataDeletionRequest(@Body() dto: DataDeletionRequestDto) {
    return this.privacyService.submitDataDeletionRequest(dto);
  }
}
