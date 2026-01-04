import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";

export default function PODetailPage() {
  const { id } = useParams();
  const [po, setPo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:3000/purchase-orders/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setPo(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Lỗi khi tải PO:", err);
        setLoading(false);
      });
  }, [id]);

  if (loading) return <p>Đang tải...</p>;
  if (!po) return <p>Không tìm thấy PO.</p>;

  const totalCost = po.items.reduce(
    (s: number, i: any) => s + Number(i.lineTotal),
    0
  );

  // ===============================
  // 🔥 HÀM TẢI PDF BARCODE
  // ===============================
  const handleDownloadBarcode = () => {
    window.open(
      `http://localhost:3000/purchase-orders/${id}/barcodes`,
      "_blank"
    );
  };

  return (
    <div className="space-y-4 max-w-5xl">
      {/* HEADER */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-semibold">
          Chi tiết Đơn nhập #{po.poNumber}
        </h2>

        <div className="flex items-center gap-3">
          <StatusBadge status={po.status} />

          {/* ================================= */}
          {/* 🔥 NÚT TẢI PDF BARCODE */}
          {/* ================================= */}
          <button
            onClick={handleDownloadBarcode}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 transition text-sm"
          >
            Tải barcode PDF
          </button>
        </div>
      </div>

      {/* GENERAL INFO */}
      <div className="bg-gray-800 rounded-xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
        <div>
          <div className="text-xs text-gray-400">Nhà cung cấp</div>
          <div className="font-medium">{po.supplier?.name}</div>
        </div>

        <div>
          <div className="text-xs text-gray-400">Ngày tạo</div>
          <div className="font-medium">
            {new Date(po.orderDate).toLocaleDateString("vi-VN")}
          </div>
        </div>
      </div>

      {/* ITEMS */}
      <div className="bg-gray-800 rounded-xl p-4">
        <div className="flex justify-between items-center mb-3 text-sm">
          <h3 className="font-semibold">Sản phẩm trong PO</h3>
        </div>

        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th className="text-left py-2">SKU</th>
              <th className="text-left">Tên SP</th>
              <th className="text-right">Số lượng</th>
              <th className="text-right">Đơn giá</th>
              <th className="text-right">Thành tiền</th>
            </tr>
          </thead>

          <tbody>
            {po.items.map((it: any) => (
              <tr key={it.id} className="border-b border-gray-800">
                <td className="py-2">{it.product?.sku}</td>
                <td>{it.product?.name}</td>
                <td className="text-right">{it.qty}</td>
                <td className="text-right">
                  {Number(it.costPrice).toLocaleString("vi-VN")}₫
                </td>
                <td className="text-right">
                  {Number(it.lineTotal).toLocaleString("vi-VN")}₫
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* TOTAL */}
        <div className="flex justify-end mt-4 text-right">
          <div>
            <div className="text-xs text-gray-400">Tổng tiền</div>
            <div className="text-lg font-semibold">
              {totalCost.toLocaleString("vi-VN")}₫
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
