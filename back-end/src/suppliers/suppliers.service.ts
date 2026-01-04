import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  // ✅ Danh sách nhà phân phối + số hóa đơn
  async findAll() {
    const suppliers = await this.prisma.supplier.findMany({
      include: {
        orders: true, // 👈 quan hệ 1-N
      },
    });

    return suppliers.map((s) => ({
      id: s.id,
      name: s.name,
      phone: s.phone,
      address: s.address,
      createdAt: s.createdAt,
      invoiceCount: s.orders.length, // 👈 SỐ HÓA ĐƠN
    }));
  }

  // ✅ Chi tiết nhà phân phối
  async findOne(id: number) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });

    if (!supplier) {
      throw new NotFoundException('Nhà cung cấp không tồn tại');
    }

    return supplier;
  }

  // ✅ Tạo nhà phân phối
  create(dto: any) {
    return this.prisma.supplier.create({ data: dto });
  }

  // ✅ Cập nhật nhà phân phối
  update(id: number, dto: any) {
    return this.prisma.supplier.update({
      where: { id },
      data: dto,
    });
  }

  // ✅ (MỚI) Danh sách hóa đơn theo nhà phân phối
  async findInvoicesBySupplier(id: number) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });

    if (!supplier) {
      throw new NotFoundException('Nhà cung cấp không tồn tại');
    }

    return this.prisma.purchaseOrder.findMany({
      where: { supplierId: id },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        poNumber: true,
        createdAt: true,
        totalAmount: true,
      },
    });
  }

  // ✅ (MỚI) Check trùng nhà cung cấp (phục vụ OCR ReviewBill)
  async checkDuplicate(name?: string, phone?: string) {
    // Không có gì để check
    if (!name && !phone) {
      return {
        matchType: 'NONE',
        matches: [],
      };
    }

    // 1️⃣ Ưu tiên check theo SĐT
    if (phone) {
      const byPhone = await this.prisma.supplier.findMany({
        where: { phone },
      });

      if (byPhone.length > 0) {
        return {
          matchType: 'PHONE_MATCH',
          matches: byPhone,
        };
      }
    }

    // 2️⃣ Check theo tên (khi không có hoặc không trùng phone)
    if (name) {
      const byName = await this.prisma.supplier.findMany({
        where: {
          name: {
            contains: name,
            mode: 'insensitive',
          },
        },
      });

      if (byName.length > 0) {
        return {
          matchType: 'NAME_MATCH',
          matches: byName,
        };
      }
    }

    // 3️⃣ Không trùng
    return {
      matchType: 'NONE',
      matches: [],
    };
  }
}
