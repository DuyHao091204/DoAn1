import {
  Controller,
  Get,
  Patch,
  Body,
  BadRequestException,
} from '@nestjs/common';
import { SystemConfigService } from './system-config.service';

@Controller('system-config')
export class SystemConfigController {
  constructor(private readonly service: SystemConfigService) {}

  // =============================
  // GET profit rate
  // =============================
  @Get('profit-rate')
  async getProfitRate() {
    const value = await this.service.getNumber('profit_rate', 30);
    return { value };
  }

  // =============================
  // UPDATE profit rate
  // =============================
  @Patch('profit-rate')
  async updateProfitRate(@Body() body: { value: number }) {
    const value = Number(body.value);

    if (isNaN(value) || value < 0) {
      throw new BadRequestException('Tỉ suất lợi nhuận không được < 0');
    }

    await this.service.setNumber('profit_rate', value);
    return { success: true };
  }
}
