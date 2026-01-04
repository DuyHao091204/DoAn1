import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  // =====================================================
  // 🎯 DASHBOARD: SỐ LIỆU CHÍNH
  // =====================================================
  async getDashboardStats() {
    const now = new Date();

    const todayStart = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate(),
    );
    const todayEnd = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + 1,
    );

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    // 🛒 Bán hôm nay
    const saleOrdersToday = await this.prisma.saleOrder.findMany({
      where: { createdAt: { gte: todayStart, lt: todayEnd } },
    });

    const salesToday = saleOrdersToday.length;
    const salesTodayValue = saleOrdersToday.reduce(
      (s, o) => s + Number(o.total),
      0,
    );

    // ⭐ Đơn bán trong tháng
    const salesMonth = await this.prisma.saleOrder.count({
      where: { createdAt: { gte: monthStart, lt: monthEnd } },
    });

    // 📦 Nhập hôm nay
    const importToday = await this.prisma.purchaseOrder.count({
      where: { orderDate: { gte: todayStart, lt: todayEnd } },
    });

    // 📦 Nhập tháng
    const monthlyPO = await this.prisma.purchaseOrder.findMany({
      where: { orderDate: { gte: monthStart, lt: monthEnd } },
      include: { items: true, supplier: true },
      orderBy: { orderDate: 'desc' },
    });

    // 🔥 Top 5 sản phẩm bán chạy tháng
    const topSales = await this.getSalesByMonth(
      now.getFullYear(),
      now.getMonth() + 1,
    );
    const top5 = topSales.slice(0, 5);

    return {
      stats: {
        salesToday,
        salesTodayValue,
        salesMonth,
        importToday,
        importMonth: monthlyPO.length,
      },

      latestPOs: monthlyPO.slice(0, 5).map((po) => ({
        id: po.id,
        number: po.poNumber,
        supplier: po.supplier?.name ?? 'N/A',
        totalQty: po.items.reduce((s, i) => s + i.qty, 0),
        totalCost: Number(po.totalAmount),
      })),

      topProductsThisMonth: top5,
    };
  }

  // =====================================================
  // 🎯 DOANH THU 12 THÁNG
  // =====================================================
  async getRevenue12Months() {
    const now = new Date();
    const result: {
      monthLabel: string;
      revenue: number;
      profit: number;
    }[] = [];

    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);

      const start = new Date(d.getFullYear(), d.getMonth(), 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 1);

      // 1️⃣ Lấy doanh thu từ saleOrder
      const saleOrderAgg = await this.prisma.saleOrder.aggregate({
        where: { createdAt: { gte: start, lt: end } },
        _sum: { total: true },
      });

      const revenue = Number(saleOrderAgg._sum.total || 0);

      // 2️⃣ Lấy danh sách sản phẩm bán để tính lợi nhuận
      const soldItems = await this.prisma.sale.findMany({
        where: { soldAt: { gte: start, lt: end } },
        include: { product: true },
      });

      // 3️⃣ Tính lợi nhuận = (giá bán - giá vốn) * qty
      // Nếu không có costPrice thì profit = revenue * 0.2 (tạm)
      const profit = soldItems.reduce((s, it) => {
        const price = Number(it.product?.price || 0);
        const cost = Number(it.product?.costPrice || 0); // Nếu bạn dùng trường khác, đổi ở đây
        return s + (price - cost) * it.qty;
      }, 0);

      // 4️⃣ Push dữ liệu
      result.push({
        monthLabel: `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`,
        revenue,
        profit,
      });
    }

    return result.reverse();
  }

  // =====================================================
  // 🎯 BÁN THEO THÁNG — DÙNG CHO DASHBOARD
  // =====================================================
  async getSalesByMonth(year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const items = await this.prisma.sale.findMany({
      where: { soldAt: { gte: start, lt: end } },
      include: { product: true },
    });

    const map = new Map<string, { name: string; sku: string; qty: number }>();

    for (const s of items) {
      const name = s.product?.name ?? 'Unknown';
      const sku = s.product?.sku ?? '';

      if (!map.has(sku)) map.set(sku, { name, sku, qty: 0 });
      map.get(sku)!.qty += s.qty;
    }

    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }

  // =====================================================
  // 🎯 CHI TIẾT BÁN THEO THÁNG (Controller đang dùng)
  // =====================================================
  async getSalesDetailsByMonth(year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const items = await this.prisma.sale.findMany({
      where: { soldAt: { gte: start, lt: end } },
      include: { product: true },
      orderBy: { soldAt: 'desc' },
    });

    return {
      summary: {
        totalRevenue: items.reduce(
          (s, i) => s + i.qty * Number(i.product?.price || 0),
          0,
        ),
        totalItems: items.reduce((s, i) => s + i.qty, 0),
        totalSku: new Set(items.map((i) => i.productId)).size,
      },

      items: items.map((i) => ({
        id: i.id,
        productName: i.product?.name ?? 'Unknown',
        qty: i.qty,
        price: Number(i.product?.price ?? 0),
        soldAt: i.soldAt,
      })),
    };
  }

  async getSalesToday() {
    const now = new Date();

    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);

    const items = await this.prisma.saleOrderItem.findMany({
      where: {
        order: {
          createdAt: {
            gte: start,
            lt: end,
          },
        },
      },
      include: {
        product: true,
      },
    });

    const map = new Map<number, { name: string; sku: string; qty: number }>();

    for (const i of items) {
      if (!i.product) continue;

      if (!map.has(i.productId)) {
        map.set(i.productId, {
          name: i.product.name,
          sku: i.product.sku,
          qty: 0,
        });
      }

      map.get(i.productId)!.qty += i.qty;
    }

    return Array.from(map.values()).sort((a, b) => b.qty - a.qty);
  }

  // =====================================================
  // 🎯 BÁN 12 THÁNG — REPORT
  // =====================================================
  async getSales12Months() {
    const now = new Date();

    const result: {
      month: number;
      year: number;
      qty: number;
      revenue: number;
      topProduct: string | null;
    }[] = [];

    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;

      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);

      const items = await this.prisma.sale.findMany({
        where: { soldAt: { gte: start, lt: end } },
        include: { product: true },
      });

      const qty = items.reduce((s, x) => s + x.qty, 0);

      const revenue = items.reduce(
        (s, x) => s + x.qty * Number(x.product?.price || 0),
        0,
      );

      const countMap = new Map<string, number>();

      for (const it of items) {
        if (!it.product) continue;
        const name = it.product.name;
        countMap.set(name, (countMap.get(name) || 0) + it.qty);
      }

      let topProduct: string | null = null;
      if (countMap.size > 0) {
        topProduct = [...countMap.entries()].sort((a, b) => b[1] - a[1])[0][0];
      }

      result.push({ month, year, qty, revenue, topProduct });
    }

    return result.reverse();
  }

  // =====================================================
  // 🎯 NHẬP 12 THÁNG
  // =====================================================
  async getImport12Months() {
    const now = new Date();

    const result: {
      month: number;
      year: number;
      poCount: number;
      totalValue: number;
    }[] = [];

    for (let i = 0; i < 12; i++) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const year = d.getFullYear();
      const month = d.getMonth() + 1;

      const start = new Date(year, month - 1, 1);
      const end = new Date(year, month, 1);

      const pos = await this.prisma.purchaseOrder.findMany({
        where: { orderDate: { gte: start, lt: end } },
      });

      result.push({
        month,
        year,
        poCount: pos.length,
        totalValue: pos.reduce((s, po) => s + Number(po.totalAmount), 0),
      });
    }

    return result.reverse();
  }

  // =====================================================
  // 🎯 NHẬP THEO THÁNG
  // =====================================================
  async getImportsByMonth(year: number, month: number) {
    const start = new Date(year, month - 1, 1);
    const end = new Date(year, month, 1);

    const pos = await this.prisma.purchaseOrder.findMany({
      where: { orderDate: { gte: start, lt: end } },
      include: { items: true, supplier: true },
      orderBy: { orderDate: 'desc' },
    });

    return pos.map((po) => ({
      id: po.id,
      poNumber: po.poNumber,
      supplier: po.supplier?.name ?? 'N/A',
      totalQty: po.items.reduce((s, i) => s + i.qty, 0),
      totalAmount: Number(po.totalAmount),
      orderDate: po.orderDate,
    }));
  }
}
