import {
  Body,
  Controller,
  Post,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { OcrService } from './ocr.service';
import { PreparePOService } from './prepare-po.service';

@Controller('ocr')
export class OcrController {
  constructor(
    private readonly ocrService: OcrService,
    private readonly preparePOService: PreparePOService,
  ) {}

  /* ===============================
     1️⃣ OCR UPLOAD
     =============================== */
  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads/ocr',
        filename: (_, file, cb) =>
          cb(null, Date.now() + extname(file.originalname)),
      }),
    }),
  )
  async upload(@UploadedFile() file: Express.Multer.File) {
    if (!file) throw new BadRequestException('Thiếu file');

    const ocrJson = await this.ocrService.process(file.path);

    return {
      success: true,
      data: ocrJson, // ⬅️ OCR RAW
    };
  }

  /* ===============================
     2️⃣ PREPARE PO (RẤT QUAN TRỌNG)
     =============================== */
  @Post('prepare-po')
  async preparePurchaseOrder(@Body() ocrData: any) {
    if (!ocrData?.items || !Array.isArray(ocrData.items)) {
      throw new BadRequestException('Dữ liệu OCR không hợp lệ');
    }

    const preparedItems = await this.preparePOService.prepare(ocrData);

    return {
      success: true,
      data: {
        ...ocrData, // giữ lại supplier, invoice_no, date, ...
        items: preparedItems, // ⬅️ items đã có exists / sku / previewSku
      },
    };
  }
}
