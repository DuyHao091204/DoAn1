import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  findAll() {
    return this.prisma.product.findMany();
  }

  findOne(id: number) {
    return this.prisma.product.findUnique({ where: { id } });
  }

  async create(dto: any) {
    const sku = await this.generateNextSku();

    return this.prisma.product.create({
      data: {
        ...dto,
        sku,
      },
    });
  }

  update(id: number, dto: any) {
    return this.prisma.product.update({
      where: { id },
      data: dto,
    });
  }

  async findByBarcode(code: string) {
    const product = await this.prisma.product.findUnique({
      where: { barcode: code },
    });

    if (!product) {
      throw new NotFoundException('Không tìm thấy sản phẩm với barcode này');
    }

    return product;
  }

  async generateNextSku(): Promise<string> {
    const last = await this.prisma.product.findFirst({
      orderBy: { id: 'desc' },
      select: { id: true },
    });

    const next = last ? last.id + 1 : 1;
    return 'SP' + next.toString().padStart(6, '0');
  }
}
