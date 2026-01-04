import {
  Controller,
  Get,
  Param,
  Post,
  Body,
  Res,
  NotFoundException,
} from '@nestjs/common';
import { PurchaseOrdersService } from './purchase-orders.service';
import { CreatePurchaseOrderDto } from './dto/create-po.dto';
import type { Response } from 'express';
import * as path from 'path';

const PDFDocument = require('pdfkit');
const bwip = require('bwip-js');

@Controller('purchase-orders')
export class PurchaseOrdersController {
  constructor(private readonly service: PurchaseOrdersService) {}

  // ========================================================
  // 🔍 Danh sách PO
  // ========================================================
  @Get()
  findAll() {
    return this.service.findAll();
  }

  // ========================================================
  // 🔍 Chi tiết PO
  // ========================================================
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(+id);
  }

  // ========================================================
  // 🟦 Tạo PO thủ công
  // ========================================================
  @Post()
  create(@Body() dto: CreatePurchaseOrderDto) {
    return this.service.create(dto);
  }

  // ========================================================
  // 🟩 Tạo PO từ OCR
  // ========================================================
  @Post('from-ocr')
  createFromOCR(@Body() body: any) {
    return this.service.createFromOCR(body);
  }

  // ==========================================================
  // ⭐ PDF BARCODE – HYBRID THEO SKU
  // - SKU < 20  → 1 SKU / 1 TRANG
  // - SKU ≥ 20  → 20 BARCODE / TRANG
  // ==========================================================
  @Get(':id/barcodes')
  async downloadBarcodes(@Param('id') id: string, @Res() res: Response) {
    const po = await this.service.findOneWithItems(+id);
    if (!po) throw new NotFoundException('Purchase Order not found');

    const doc = new PDFDocument({ size: 'A4', margin: 20 });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader(
      'Content-Disposition',
      `attachment; filename=PO_${po.id}_barcodes.pdf`,
    );
    doc.pipe(res);

    // ======================================================
    // ✅ FONT UNICODE (FIX TIẾNG VIỆT)
    // ======================================================
    const fontPath = path.join(process.cwd(), 'src/assets/fonts/NotoSans.ttf');
    doc.registerFont('vi', fontPath);
    doc.font('vi');

    // ======================================================
    // GRID CONFIG
    // ======================================================
    const PER_PAGE = 20;
    const COLS = 4;
    const CELL_WIDTH = 130;
    const CELL_HEIGHT = 110;
    const START_X = 30;
    const START_Y = 40;
    const NAME_HEIGHT = 18;

    // ======================================================
    // LOOP THEO SKU (HYBRID LOGIC)
    // ======================================================
    for (const item of po.items) {
      const product = item.product;
      const qty = item.qty;

      // ==========================
      // CASE 1: SKU ÍT → 1 SKU / 1 TRANG
      // ==========================
      if (qty < PER_PAGE) {
        for (let i = 0; i < qty; i++) {
          const col = i % COLS;
          const row = Math.floor(i / COLS);

          const x = START_X + col * CELL_WIDTH;
          const y = START_Y + row * CELL_HEIGHT;

          await this.renderBarcode(doc, product, x, y, CELL_WIDTH, NAME_HEIGHT);
        }

        // sang trang mới cho SKU tiếp theo
        doc.addPage();
        continue;
      }

      // ==========================
      // CASE 2: SKU NHIỀU → 20 / TRANG
      // ==========================
      let index = 0;

      for (let i = 0; i < qty; i++) {
        if (index > 0 && index % PER_PAGE === 0) {
          doc.addPage();
        }

        const indexInPage = index % PER_PAGE;
        const col = indexInPage % COLS;
        const row = Math.floor(indexInPage / COLS);

        const x = START_X + col * CELL_WIDTH;
        const y = START_Y + row * CELL_HEIGHT;

        await this.renderBarcode(doc, product, x, y, CELL_WIDTH, NAME_HEIGHT);

        index++;
      }

      // sau SKU lớn → luôn sang trang mới
      doc.addPage();
    }

    doc.end();
  }

  // ======================================================
  // 🧩 RENDER 1 BARCODE
  // ======================================================
  private async renderBarcode(
    doc: any,
    product: any,
    x: number,
    y: number,
    cellWidth: number,
    nameHeight: number,
  ) {
    const displayName =
      product.name.length > 30
        ? product.name.slice(0, 30) + '...'
        : product.name;

    doc.fontSize(9).text(displayName, x, y, {
      width: cellWidth,
      height: nameHeight,
      align: 'center',
      ellipsis: true,
    });

    const barcodePNG = await bwip.toBuffer({
      bcid: 'code128',
      text: product.barcode ?? product.sku,
      scale: 2.5,
      height: 10,
      includetext: true,
    });

    doc.image(barcodePNG, x + 5, y + nameHeight + 4, {
      width: cellWidth - 10,
    });
  }
}
