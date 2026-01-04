import { Module } from '@nestjs/common';
import { SaleOrderController } from './sale-order.controller';
import { SaleOrderService } from './sale-order.service';
import { PrismaModule } from '../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  controllers: [SaleOrderController],
  providers: [SaleOrderService],
})
export class SaleOrderModule {}
