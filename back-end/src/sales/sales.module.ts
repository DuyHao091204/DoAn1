import { Module } from '@nestjs/common';
import { SaleController } from './sales.controller';
import { SaleService } from './sales.service';
import { PrismaService } from '../prisma/prisma.service';

@Module({
  controllers: [SaleController],
  providers: [SaleService, PrismaService],
})
export class SaleModule {}
