import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SaleService {
  constructor(private prisma: PrismaService) {}

  // ==================================================
  // 🟢 Tạo 1 giao dịch bán hàng
  // ==================================================
  // async createSale(data: { productId: number; qty: number }) {
  //   const product = await this.prisma.product.findUnique({
  //     where: { id: data.productId },
  //   });

  //   if (!product) throw new BadRequestException('Sản phẩm không tồn tại');

  //   if (product.stock < data.qty) {
  //     throw new BadRequestException('Tồn kho không đủ để bán');
  //   }

  //   // Trừ tồn kho
  //   await this.prisma.product.update({
  //     where: { id: data.productId },
  //     data: {
  //       stock: { decrement: data.qty },
  //     },
  //   });

  //   // Lưu log sale
  //   return this.prisma.sale.create({
  //     data: {
  //       productId: data.productId,
  //       qty: data.qty,
  //     },
  //   });
  // }

  async createSaleOrder(data: {
    items: { productId: number; qty: number; price: number }[];
    discount: number;
    total: number;
  }) {
    if (!data.items || data.items.length === 0) {
      throw new BadRequestException('Đơn bán không có sản phẩm');
    }

    // 1️⃣ Kiểm tra tồn kho
    for (const it of data.items) {
      const product = await this.prisma.product.findUnique({
        where: { id: it.productId },
      });

      if (!product) {
        throw new BadRequestException('Sản phẩm không tồn tại');
      }

      if (product.stock < it.qty) {
        throw new BadRequestException(
          `Sản phẩm ${product.name} không đủ tồn kho`,
        );
      }
    }

    // 2️⃣ Tạo đơn + item (TRANSACTION)
    const order = await this.prisma.$transaction(async (tx) => {
      const order = await tx.saleOrder.create({
        data: {
          discount: data.discount,
          total: data.total,
          items: {
            create: data.items.map((it) => ({
              productId: it.productId,
              qty: it.qty,
              price: it.price,
            })),
          },
        },
      });

      // 3️⃣ Trừ kho
      for (const it of data.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: {
            stock: { decrement: it.qty },
          },
        });
      }

      return order;
    });

    // 🔥 TRẢ VỀ ID CHO FE
    return { id: order.id };
  }

  // ==================================================
  // 🟢 Lấy tất cả giao dịch bán
  // ==================================================
  async findAll() {
    const orders = await this.prisma.saleOrder.findMany({
      orderBy: { createdAt: 'desc' },
      include: { items: true },
    });

    return orders.map((o) => ({
      id: o.id,
      totalItems: o.items.reduce((s, it) => s + it.qty, 0),
      discount: o.discount,
      total: o.total,
      createdAt: o.createdAt,
    }));
  }

  async findOne(id: number) {
    const order = await this.prisma.saleOrder.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!order) {
      throw new BadRequestException('Hoá đơn không tồn tại');
    }

    return order;
  }

  // ==================================================
  // 🟢 Lọc theo ngày — trả về các sale trong ngày đó
  // ==================================================
  async findByDate(day: string) {
    const date = new Date(day);
    const nextDay = new Date(day);
    nextDay.setDate(nextDay.getDate() + 1);

    return this.prisma.sale.findMany({
      where: {
        soldAt: {
          gte: date,
          lt: nextDay,
        },
      },
      include: { product: true },
      orderBy: { soldAt: 'desc' },
    });
  }

  async updateSaleOrder(
    id: number,
    data: {
      items: { productId: number; qty: number; price: number }[];
      discount: number;
      total: number;
    },
  ) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.saleOrder.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!order) {
        throw new BadRequestException('Hoá đơn không tồn tại');
      }

      // 1️⃣ Hoàn kho lại số cũ
      for (const it of order.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: {
            stock: { increment: it.qty },
          },
        });
      }

      // 2️⃣ Xoá item cũ
      await tx.saleOrderItem.deleteMany({
        where: { orderId: id },
      });

      // 3️⃣ Kiểm tra tồn kho mới
      for (const it of data.items) {
        const product = await tx.product.findUnique({
          where: { id: it.productId },
        });

        if (!product || product.stock < it.qty) {
          throw new BadRequestException(
            `Sản phẩm ${product?.name} không đủ tồn kho`,
          );
        }
      }

      // 4️⃣ Trừ kho mới
      for (const it of data.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: {
            stock: { decrement: it.qty },
          },
        });
      }

      // 5️⃣ Cập nhật đơn
      return tx.saleOrder.update({
        where: { id },
        data: {
          discount: data.discount,
          total: data.total,
          items: {
            create: data.items.map((it) => ({
              productId: it.productId,
              qty: it.qty,
              price: it.price,
            })),
          },
        },
      });
    });
  }

  async deleteSaleOrder(id: number) {
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.saleOrder.findUnique({
        where: { id },
        include: { items: true },
      });

      if (!order) {
        throw new BadRequestException('Hoá đơn không tồn tại');
      }

      // 1️⃣ Hoàn kho
      for (const it of order.items) {
        await tx.product.update({
          where: { id: it.productId },
          data: {
            stock: { increment: it.qty },
          },
        });
      }

      // 2️⃣ Xoá item
      await tx.saleOrderItem.deleteMany({
        where: { orderId: id },
      });

      // 3️⃣ Xoá đơn
      await tx.saleOrder.delete({
        where: { id },
      });

      return { success: true };
    });
  }
}
