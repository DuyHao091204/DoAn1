export class CreatePurchaseOrderItemDto {
  productId: number;
  qty: number;
  costPrice: number;
  sellingPrice?: number | null;

  // ⭐ THÊM DÒNG NÀY
  barcode?: string | null;
}

export class CreatePurchaseOrderDto {
  supplierId: number;
  supplierAddress?: string;
  supplierPhone?: string;
  poNumber?: string;
  orderDate: string;
  imageUrl?: string;
  ocrId?: number;

  items: CreatePurchaseOrderItemDto[];
}
