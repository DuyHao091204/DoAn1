import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Body,
  Param,
  Query,
} from '@nestjs/common';
import { SaleOrderService } from './sale-order.service';

@Controller('sales')
export class SaleOrderController {
  constructor(private service: SaleOrderService) {}

  // =============================
  // 📌 GET: danh sách đơn bán
  // =============================
  @Get('order')
  findAll() {
    return this.service.findAll();
  }

  // =============================
  // 📌 GET: chi tiết 1 đơn bán
  // =============================
  @Get('order/:id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  // =============================
  // 📌 POST: tạo đơn bán
  // =============================
  @Post('order')
  createOrder(@Body() dto: any) {
    return this.service.createOrder(dto);
  }

  // =============================
  // ✅ PUT: CẬP NHẬT ĐƠN BÁN (POS EDIT)
  // =============================
  @Put('order/:id')
  updateOrder(
    @Param('id') id: string,
    @Body()
    dto: {
      items: { productId: number; qty: number }[];
      discount: number;
    },
  ) {
    return this.service.updateSaleOrder(+id, dto);
  }

  // =============================
  // 🗑 DELETE: xoá đơn bán
  // =============================
  @Delete('order/:id')
  deleteOrder(@Param('id') id: string) {
    return this.service.deleteSaleOrder(+id);
  }

  // =============================
  // 📌 GET: quét barcode
  // =============================
  @Get('scan')
  scan(@Query('barcode') code: string) {
    return this.service.scanBarcode(code);
  }

  // =============================
  // 📌 GET: search gợi ý sản phẩm
  // =============================
  @Get('search')
  search(@Query('keyword') keyword: string) {
    return this.service.searchProducts(keyword);
  }
}
