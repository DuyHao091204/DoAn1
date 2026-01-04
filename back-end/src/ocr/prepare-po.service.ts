import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { normalize } from './utils/normalize';
import { stringSimilarity } from 'string-similarity-js';
import { SystemConfigService } from 'src/system-config/system-config.service';

@Injectable()
export class PreparePOService {
  constructor(
    private prisma: PrismaService,
    private systemConfigService: SystemConfigService,
  ) {}

  /* =====================================
     🔧 Utils
  ===================================== */

  /**
   * Lấy SKU cuối cùng trong DB
   * ❗ CHỈ dùng để PREVIEW – KHÔNG dùng để lưu
   */
  async getNextSkuBase(): Promise<number> {
    const last = await this.prisma.product.findFirst({
      where: { sku: { startsWith: 'SP' } },
      orderBy: { sku: 'desc' },
      select: { sku: true },
    });

    if (!last?.sku) return 1;

    return parseInt(last.sku.replace('SP', ''), 10) + 1;
  }

  /**
   * So sánh giá nhập (cho phép lệch 5%)
   */
  private isSameCostPrice(ocrPrice: number, dbPrice: number) {
    if (!dbPrice || dbPrice <= 0) return false;
    const diffPercent = (Math.abs(ocrPrice - dbPrice) / dbPrice) * 100;
    return diffPercent <= 5;
  }

  /* =====================================
     🔍 Map 1 sản phẩm OCR
     👉 chỉ quyết định: TỒN TẠI hay MỚI
  ===================================== */
  async mapProduct(ocrName: string, ocrUnitPrice: number) {
    const products = await this.prisma.product.findMany();
    const cleanName = normalize(ocrName);

    let bestMatch: any = null;
    let bestScore = 0;

    for (const p of products) {
      const score = stringSimilarity(cleanName, normalize(p.name));
      if (score > bestScore) {
        bestScore = score;
        bestMatch = p;
      }
    }

    // ===============================
    // CASE 1 — SẢN PHẨM ĐÃ TỒN TẠI
    // ===============================
    if (
      bestMatch &&
      bestScore >= 0.85 &&
      this.isSameCostPrice(ocrUnitPrice, bestMatch.costPrice)
    ) {
      return {
        exists: true,
        productId: bestMatch.id,
        sku: bestMatch.sku,
        name: bestMatch.name,
        sellingPrice: bestMatch.price,
      };
    }

    // ===============================
    // CASE 2 — SẢN PHẨM MỚI
    // ===============================
    return {
      exists: false,
      productId: null,
      sku: null,
      name: ocrName,
      sellingPrice: null,
      similarity: bestScore,
    };
  }

  /* =====================================
     ⛳ PREPARE DATA CHO REVIEW PAGE
     ❗ KHÔNG ghi DB
     ❗ KHÔNG sinh SKU thật
  ===================================== */
  async prepare(data: any) {
    // 🔸 SKU base chỉ để preview
    const skuBase = await this.getNextSkuBase();

    // 🔸 profit rate theo cấu hình hệ thống
    const profitRate = await this.systemConfigService.getNumber(
      'profit_rate',
      30,
    );

    let previewIndex = 0;

    const result: {
      exists: boolean;
      productId: number | null;
      sku: string | null; // SKU thật (chỉ khi tồn tại)
      previewSku: string | null; // SKU preview cho FE
      name: string;
      qty: number;
      unitPrice: number;
      lineTotal: number;
      sellingPrice: number;
    }[] = [];

    for (const item of data.items) {
      const mapped = await this.mapProduct(item.name, item.price);

      // 🔹 CHỈ preview SKU nếu là sản phẩm mới
      let previewSku: string | null = null;
      if (!mapped.exists) {
        previewSku =
          'SP' + (skuBase + previewIndex).toString().padStart(6, '0');
        previewIndex++;
      }

      // 🔹 Giá bán theo rule hệ thống
      const sellingPrice = mapped.exists
        ? mapped.sellingPrice
        : Math.round(item.price * (1 + profitRate / 100));

      result.push({
        exists: mapped.exists,
        productId: mapped.productId,
        sku: mapped.sku, // chỉ có nếu tồn tại
        previewSku, // chỉ để FE hiển thị
        name: mapped.name,
        qty: item.qty,
        unitPrice: item.price,
        lineTotal: item.total_after_km,
        sellingPrice,
      });
    }

    return result;
  }
}
