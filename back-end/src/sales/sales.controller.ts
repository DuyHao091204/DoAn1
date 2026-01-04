import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { SaleService } from './sales.service';

@Controller('sales')
export class SaleController {
  constructor(private readonly service: SaleService) {}

  // ==================================================
  // 🟢 TẠO ĐƠN BÁN (DÙNG CHO CreateSaleOrder)
  // ==================================================
  @Post('order')
  createSaleOrder(
    @Body()
    body: {
      items: { productId: number; qty: number; price: number }[];
      discount: number;
      total: number;
    },
  ) {
    return this.service.createSaleOrder(body);
  }

  // ==================================================
  // 🟢 DANH SÁCH ĐƠN BÁN
  // ==================================================
  @Get()
  findAll() {
    return this.service.findAll();
  }

  // ==================================================
  // 🟢 LỌC BÁN THEO NGÀY (REPORT)
  // ==================================================
  @Get('by-date')
  findByDate(@Query('day') day: string) {
    return this.service.findByDate(day);
  }
}
