import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AiService } from './ai.service';
import { IsiFormDto } from './dto/isi-form.dto';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('isi-form')
  @HttpCode(200)
  isiForm(@Body() dto: IsiFormDto) {
    return this.aiService.isiForm(dto.teks);
  }
}