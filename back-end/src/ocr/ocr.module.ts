import { Module } from '@nestjs/common';
import { OcrController } from './ocr.controller';
import { OcrService } from './ocr.service';
import { MulterModule } from '@nestjs/platform-express';
import { PreparePOService } from './prepare-po.service';
import { PrismaService } from '../prisma/prisma.service';
import { BarcodeModule } from '../barcode/barcode.module';
import { SystemConfigModule } from 'src/system-config/system-config.module';

@Module({
  imports: [
    BarcodeModule,
    SystemConfigModule,
    MulterModule.register({
      dest: './uploads/ocr',
    }),
  ],
  controllers: [OcrController],
  providers: [OcrService, PreparePOService, PrismaService],
  exports: [PreparePOService],
})
export class OcrModule {}
