import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePurchaseOrderDto } from './dto/create-po.dto';
import { BarcodeService } from '../barcode/barcode.service';

@Injectable()
export class PurchaseOrdersService {
  constructor(
    private prisma: PrismaService,
    private barcodeService: BarcodeService,
  ) {}

  // ========================================================
  // 🔍 Lấy danh sách PO
  // ========================================================
  async findAll() {
    const orders = await this.prisma.purchaseOrder.findMany({
      include: {
        supplier: true,
        items: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    return orders.map((o) => ({
      id: o.id,
      poNumber: o.poNumber,
      supplier: o.supplier?.name,
      totalQty: o.items.reduce((s, i) => s + i.qty, 0),
      totalAmount: o.totalAmount,
      status: o.status,
      createdAt: o.createdAt,
      orderDate: o.orderDate,
    }));
  }

  // ========================================================
  // 🔍 Lấy chi tiết 1 PO
  // ========================================================
  async findOne(id: number) {
    const po = await this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        supplier: true,
        items: {
          include: { product: true },
        },
        ocrHistory: true,
      },
    });

    if (!po) throw new NotFoundException('Purchase order not found');

    return {
      ...po,
      totalQty: po.items.reduce((s, i) => s + i.qty, 0),
    };
  }

  // ========================================================
  // 🟦 CREATE PURCHASE ORDER (MANUAL)
  // ========================================================
  async create(dto: CreatePurchaseOrderDto) {
    if (!dto.items || dto.items.length === 0) {
      throw new BadRequestException('Đơn nhập phải có ít nhất 1 sản phẩm');
    }

    const orderDate = new Date(dto.orderDate);

    const totalAmount = dto.items.reduce(
      (sum, item) => sum + item.qty * item.costPrice,
      0,
    );

    if (dto.poNumber) {
      const exists = await this.prisma.purchaseOrder.findFirst({
        where: { poNumber: dto.poNumber },
      });

      if (exists) {
        throw new BadRequestException(
          `Số hóa đơn "${dto.poNumber}" đã tồn tại.`,
        );
      }
    }

    return this.prisma.$transaction(async (tx) => {
      const created = await tx.purchaseOrder.create({
        data: {
          supplierId: dto.supplierId,
          poNumber: dto.poNumber,
          orderDate,
          imageUrl: dto.imageUrl,
          ocrId: dto.ocrId,
          totalAmount,
          status: 'completed',
          items: {
            create: dto.items.map((i) => ({
              productId: i.productId,
              qty: i.qty,
              costPrice: i.costPrice,
              lineTotal: i.costPrice * i.qty,
            })),
          },
        },
        include: { items: true },
      });

      for (const item of dto.items) {
        const updateData: any = {
          stock: { increment: item.qty },
          costPrice: item.costPrice,
        };

        if (item.sellingPrice != null) updateData.price = item.sellingPrice;
        if (item.barcode) updateData.barcode = item.barcode;

        await tx.product.update({
          where: { id: item.productId },
          data: updateData,
        });
      }

      return created;
    });
  }

  // ========================================================
  // 🟩 CREATE PURCHASE ORDER FROM OCR (FIXED)
  // ========================================================
  async createFromOCR(data: any) {
    const {
      supplierName,
      supplierAddress,
      supplierPhone,
      billNumber,
      billDate,
      items,
      ocrId,
    } = data;

    if (!items || items.length === 0) {
      throw new BadRequestException('Đơn nhập phải có ít nhất 1 sản phẩm');
    }

    // 1️⃣ Supplier
    let supplier = await this.prisma.supplier.findFirst({
      where: { name: { equals: supplierName, mode: 'insensitive' } },
    });

    if (!supplier) {
      supplier = await this.prisma.supplier.create({
        data: {
          name: supplierName,
          address: supplierAddress ?? null,
          phone: supplierPhone ?? null,
        },
      });
    }

    if (billNumber) {
      const exists = await this.prisma.purchaseOrder.findFirst({
        where: { poNumber: billNumber },
      });

      if (exists) {
        throw new BadRequestException(`Hóa đơn "${billNumber}" đã tồn tại.`);
      }
    }

    const totalAmount = items.reduce((s, i) => s + i.lineTotal, 0);

    // 2️⃣ TRANSACTION
    return this.prisma.$transaction(async (tx) => {
      // 🔑 LẤY SKU BASE 1 LẦN DUY NHẤT
      const last = await tx.product.findFirst({
        orderBy: { id: 'desc' },
        select: { id: true },
      });

      let nextId = (last?.id ?? 0) + 1;

      const poItems: {
        productId: number;
        qty: number;
        costPrice: number;
        lineTotal: number;
      }[] = [];

      // 🔁 DUYỆT TUẦN TỰ – KHÔNG Promise.all
      for (const i of items) {
        let product = i.productId
          ? await tx.product.findUnique({ where: { id: i.productId } })
          : null;

        if (!product) {
          const sku = 'SP' + nextId.toString().padStart(6, '0');
          nextId++;

          product = await tx.product.create({
            data: {
              sku,
              name: i.name,
              costPrice: i.unitPrice,
              price: i.sellingPrice ?? null,
              barcode: i.barcode ?? this.barcodeService.generateRandomCode(),
            },
          });
        } else {
          const updateData: any = {};
          if (i.sellingPrice != null) updateData.price = i.sellingPrice;
          if (i.barcode) updateData.barcode = i.barcode;

          if (Object.keys(updateData).length > 0) {
            await tx.product.update({
              where: { id: product.id },
              data: updateData,
            });
          }
        }

        poItems.push({
          productId: product.id,
          qty: i.qty,
          costPrice: i.unitPrice,
          lineTotal: i.lineTotal,
        });
      }

      // 3️⃣ CREATE PO
      const created = await tx.purchaseOrder.create({
        data: {
          supplierId: supplier.id,
          poNumber: billNumber,
          orderDate: new Date(billDate),
          totalAmount,
          status: 'completed',
          ocrId: ocrId ?? null,
          items: { create: poItems },
        },
        include: { items: true },
      });

      // 4️⃣ UPDATE STOCK
      for (const item of created.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { increment: item.qty },
            costPrice: item.costPrice,
          },
        });
      }

      return created;
    });
  }

  // ========================================================
  // 🔍 API lấy PO + sản phẩm chi tiết
  // ========================================================
  async findOneWithItems(id: number) {
    return this.prisma.purchaseOrder.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
      },
    });
  }
}
