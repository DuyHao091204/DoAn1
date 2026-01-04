import { Controller, Get, Query, ParseIntPipe } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller()
export class DashboardController {
  constructor(private readonly service: DashboardService) {}

  // ================================
  // 👉 DASHBOARD API
  // ================================

  @Get('dashboard/stats')
  getStats() {
    return this.service.getDashboardStats();
  }

  @Get('dashboard/revenue-12-months')
  getRevenue12Months() {
    return this.service.getRevenue12Months();
  }

  @Get('dashboard/sales-12-months')
  getSales12Months() {
    return this.service.getSales12Months();
  }

  @Get('dashboard/imports-12-months')
  getImport12Months() {
    return this.service.getImport12Months();
  }

  @Get('dashboard/sales-by-month')
  getSalesByMonth(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.service.getSalesByMonth(year, month);
  }

  @Get('dashboard/sales-details-by-month')
  getSalesDetailsByMonth(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.service.getSalesDetailsByMonth(year, month);
  }

  @Get('dashboard/imports-by-month')
  getImportsByMonth(
    @Query('year', ParseIntPipe) year: number,
    @Query('month', ParseIntPipe) month: number,
  ) {
    return this.service.getImportsByMonth(year, month);
  }

  // ================================
  // 👉 REPORTS API (cho trang /reports/*)
  // ================================

  @Get('reports/sales')
  getSalesReport() {
    return this.service.getSales12Months();
  }

  @Get('reports/imports')
  getImportReport() {
    return this.service.getImport12Months();
  }

  @Get('dashboard/sales-today')
  getSalesToday() {
    return this.service.getSalesToday();
  }
}
