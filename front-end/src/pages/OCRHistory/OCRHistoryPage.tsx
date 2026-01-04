import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatusBadge from "../../components/StatusBadge";

export default function OCRHistoryPage() {
  const [rows, setRows] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("http://localhost:5173/api/ocr/history")
      .then((res) => res.json())
      .then((data) => {
        setRows(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) return <p>Đang tải...</p>;

  return (
    <div className="space-y-4">
      <h2 className="text-2xl font-semibold">Lịch sử OCR</h2>

      <div className="bg-gray-800 rounded-xl p-4">
        <table className="w-full text-sm">
          <thead className="text-gray-400 border-b border-gray-700">
            <tr>
              <th className="text-left py-2">ID</th>
              <th className="text-left">File</th>
              <th className="text-left">Nhà cung cấp (OCR)</th>
              <th className="text-center">Trạng thái</th>
              <th className="text-right">Số dòng</th>
              <th className="text-right">Thời gian</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => (
              <tr key={o.id} className="border-b border-gray-800">
                <td className="py-2">{o.id}</td>
                <td>{o.fileName}</td>
                <td>{o.supplier || "Không xác định"}</td>
                <td className="text-center">
                  <StatusBadge status={o.status} />
                </td>
                <td className="text-right">{o.itemCount}</td>
                <td className="text-right">
                  {new Date(o.createdAt).toLocaleString("vi-VN")}
                </td>
                <td className="text-right">
                  <Link
                    to={`/ocr-history/${o.id}`}
                    className="text-xs text-blue-400 hover:underline"
                  >
                    Xem
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
