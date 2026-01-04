import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  ParseIntPipe,
} from '@nestjs/common';
import { SuppliersService } from './suppliers.service';

@Controller('suppliers')
export class SuppliersController {
  constructor(private service: SuppliersService) {}

  // ✅ Danh sách nhà phân phối + số hóa đơn
  @Get()
  findAll() {
    return this.service.findAll();
  }

  // ✅ Chi tiết nhà phân phối
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  // ✅ (MỚI) Danh sách hóa đơn theo nhà phân phối
  @Get(':id/invoices')
  findInvoices(@Param('id', ParseIntPipe) id: number) {
    return this.service.findInvoicesBySupplier(id);
  }

  // ✅ Tạo nhà phân phối
  @Post()
  create(@Body() dto: any) {
    return this.service.create(dto);
  }

  // ✅ Cập nhật nhà phân phối
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: any) {
    return this.service.update(id, dto);
  }

  @Post('check-duplicate')
  checkDuplicate(@Body() body: { name?: string; phone?: string }) {
    return this.service.checkDuplicate(body.name, body.phone);
  }
}
