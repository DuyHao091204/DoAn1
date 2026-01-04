import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SystemConfigService {
  constructor(private prisma: PrismaService) {}

  async getNumber(key: string, defaultValue = 0): Promise<number> {
    const cfg = await this.prisma.systemConfig.findUnique({
      where: { key },
    });

    if (!cfg) return defaultValue;

    const n = Number(cfg.value);
    return Number.isNaN(n) ? defaultValue : n;
  }

  async setNumber(key: string, value: number) {
    return this.prisma.systemConfig.upsert({
      where: { key },
      update: {
        value: String(value),
        type: 'number',
      },
      create: {
        key,
        value: String(value),
        type: 'number',
      },
    });
  }
}
