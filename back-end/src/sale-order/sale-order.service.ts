import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SaleOrderService {
  constructor(private readonly prisma: PrismaService) {}

  // =============================
  // 📌 DANH SÁCH ĐƠN BÁN
  // =============================
  async findAll() {
    const orders = await this.prisma.saleOrder.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });

    return orders.map((o) => ({
      ...o,
      totalItems: o.items.reduce((s, it) => s + it.qty, 0),
    }));
  }

  // =============================
  // 📌 CHI TIẾT ĐƠN BÁN
  // =============================
  async findOne(id: number) {
    const order = await this.prisma.saleOrder.findUnique({
      where: { id },
      include: {
        items: { include: { product: true } },
      },
    });

    if (!order) {
      throw new NotFoundException('Không tìm thấy đơn bán');
    }

    return order;
  }

  // =============================
  // 📌 TẠO ĐƠN BÁN (POS)
  // =============================
  async createOrder(dto: {
    items: { productId: number; qty: number }[];
    discount?: number;
  }) {
    const { items, discount = 0 } = dto;

    if (!items || items.length === 0) {
      throw new BadRequestException('Đơn bán phải có ít nhất 1 sản phẩm');
    }

    return this.prisma.$transaction(async (tx) => {
      let subTotal = 0;

      // 1️⃣ CHECK TỒN + TÍNH TIỀN
      for (const it of items) {
        const product = await tx.product.findUnique({
          where: { id: it.productId },
        });

        if (!product) {
          throw new BadRequestException('Sản phẩm không tồn tại');
        }

        if (product.price === null) {
          throw new BadRequestException(
            `Sản phẩm ${product.name} chưa có giá bán`,
          );
        }

        if (product.stock < it.qty) {
          throw new BadRequestException(
            `Sản phẩm ${product.name} không đủ tồn kho`,
          );
        }

        subTotal += Number(product.price) * it.qty;
      }

      const total = Math.max(subTotal - discount, 0);

      // 2️⃣ TẠO ĐƠN
      const order = await tx.saleOrder.create({
        data: {
          discount,
          total,
          items: {
            create: await Promise.all(
              items.map(async (it) => {
                const product = await tx.product.findUnique({
                  where: { id: it.productId },
                });

                return {
                  productId: it.productId,
                  qty: it.qty,
                  price: product!.price!,
                };
              }),
            ),
          },
        },
      });

      // 3️⃣ TRỪ KHO + GHI SALE
      for (const it of items) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { decrement: it.qty } },
        });

        await tx.sale.create({
          data: {
            productId: it.productId,
            qty: it.qty,
          },
        });
      }

      return order;
    });
  }

  // =============================
  // 🟡 UPDATE ĐƠN BÁN (POS EDIT)
  // =============================
  async updateSaleOrder(
    id: number,
    dto: {
      items: { productId: number; qty: number }[];
      discount: number;
    },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.saleOrder.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!order) {
        throw new NotFoundException('Không tìm thấy đơn bán');
      }

      // 1️⃣ HOÀN KHO CŨ
      for (const it of order.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { increment: it.qty } },
        });
      }

      // 2️⃣ XOÁ ITEM CŨ
      await tx.saleOrderItem.deleteMany({
        where: { orderId: id },
      });

      // 3️⃣ TẠO ITEM MỚI + TRỪ KHO
      let subTotal = 0;

      for (const it of dto.items) {
        const product = await tx.product.findUnique({
          where: { id: it.productId },
        });

        if (!product || product.price === null) {
          throw new BadRequestException('Sản phẩm không hợp lệ');
        }

        if (product.stock < it.qty) {
          throw new BadRequestException(
            `Sản phẩm ${product.name} không đủ tồn kho`,
          );
        }

        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { decrement: it.qty } },
        });

        await tx.saleOrderItem.create({
          data: {
            orderId: id,
            productId: it.productId,
            qty: it.qty,
            price: product.price,
          },
        });

        subTotal += it.qty * Number(product.price);
      }

      // 4️⃣ UPDATE ORDER
      return tx.saleOrder.update({
        where: { id },
        data: {
          discount: dto.discount,
          total: Math.max(subTotal - dto.discount, 0),
        },
      });
    });
  }

  // =============================
  // 🔴 XOÁ ĐƠN BÁN
  // =============================
  async deleteSaleOrder(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.saleOrder.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!order) {
        throw new NotFoundException('Không tìm thấy đơn bán');
      }

      // Hoàn kho
      for (const it of order.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: { stock: { increment: it.qty } },
        });
      }

      await tx.saleOrderItem.deleteMany({
        where: { orderId: id },
      });

      await tx.saleOrder.delete({
        where: { id },
      });

      return { success: true };
    });
  }

  // =============================
  // 📌 QUÉT BARCODE
  // =============================
  async scanBarcode(barcode: string) {
    const product = await this.prisma.product.findUnique({
      where: { barcode },
    });

    if (!product) {
      throw new NotFoundException('Barcode không tồn tại');
    }

    return product;
  }

  // =============================
  // 📌 SEARCH SẢN PHẨM
  // =============================
  async searchProducts(keyword: string) {
    return this.prisma.product.findMany({
      where: {
        name: { contains: keyword, mode: 'insensitive' },
      },
      take: 10,
    });
  }
}
