import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";

export default function OCRDetailPage() {
  const { id } = useParams();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`http://localhost:5173/api/ocr/history/${id}`)
      .then((res) => res.json())
      .then((detail) => {
        setData(detail);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  if (loading) return <p>Đang tải...</p>;
  if (!data) return <p>Không tìm thấy dữ liệu.</p>;

  return (
    <div className="space-y-4 max-w-5xl">
      <h2 className="text-2xl font-semibold">Chi tiết OCR #{id}</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Ảnh hóa đơn */}
        <div className="bg-gray-800 rounded-xl p-4">
          <h3 className="font-semibold mb-2 text-sm">Ảnh hóa đơn</h3>
          <div className="rounded-lg overflow-hidden border border-gray-700">
            <img
              src={data.fileUrl}
              alt="bill"
              className="w-full object-cover"
            />
          </div>
        </div>

        {/* JSON OCR */}
        <div className="bg-gray-800 rounded-xl p-4 text-sm">
          <h3 className="font-semibold mb-2">JSON OCR</h3>
          <pre className="bg-gray-900 rounded p-3 text-xs overflow-auto max-h-80">
            {JSON.stringify(data.rawJson, null, 2)}
          </pre>
        </div>
      </div>

      {/* Bảng sản phẩm */}
      <div className="bg-gray-800 rounded-xl p-4 text-sm space-y-2">
        <h3 className="font-semibold mb-2">Sản phẩm OCR được</h3>

        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th className="text-left py-2">Tên SP</th>
              <th className="text-right">SL</th>
              <th className="text-right">Đơn giá</th>
              <th className="text-right">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {data.rawJson.items?.map((it: any, idx: number) => (
              <tr key={idx} className="border-b border-gray-800">
                <td className="py-2">{it.name}</td>
                <td className="text-right">{it.qty}</td>
                <td className="text-right">
                  {Number(it.price).toLocaleString("vi-VN")}₫
                </td>
                <td className="text-right">
                  {(Number(it.price) * Number(it.qty)).toLocaleString("vi-VN")}₫
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex justify-end">
        <button className="px-4 py-2 rounded-md bg-blue-600 text-sm font-medium">
          Tạo Đơn nhập từ kết quả này
        </button>
      </div>
    </div>
  );
}
