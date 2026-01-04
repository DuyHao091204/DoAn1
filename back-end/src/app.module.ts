import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AppController } from './app.controller';
import { PurchaseOrdersModule } from './purchase-orders/purchase-orders.module';
import { ProductsModule } from './products/products.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { OcrModule } from './ocr/ocr.module';
import { BarcodeModule } from './barcode/barcode.module';
import { DashboardModule } from './dashboard/dashboard.module';
import { ConfigModule } from '@nestjs/config';
import { SaleOrderModule } from './sale-order/sale-order.module';
import { SystemConfigModule } from './system-config/system-config.module';
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    PrismaModule,
    PurchaseOrdersModule,
    ProductsModule,
    SuppliersModule,
    OcrModule,
    BarcodeModule,
    DashboardModule,
    SaleOrderModule,
    SystemConfigModule,
  ],
  controllers: [AppController],
  providers: [],
})
export class AppModule {}
