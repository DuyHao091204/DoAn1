import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { NotoSans } from "../../assets/fonts/NotoSans";

export default function SaleOrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  /* ================= HELPERS ================= */

  const calcLineTotal = (item: any) => item.qty * item.price;

  const load = async () => {
    setLoading(true);
    const res = await fetch(`http://localhost:3000/sales/order/${id}`);
    const data = await res.json();
    setOrder(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, [id]);

  if (loading) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-gray-300">
        Đang tải chi tiết đơn bán...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="bg-gray-800 p-6 rounded-xl text-red-400">
        Không tìm thấy đơn bán
      </div>
    );
  }

  /* ================= CALC ================= */

  const subtotal = order.items.reduce(
    (sum: number, i: any) => sum + calcLineTotal(i),
    0
  );

  const discount = order.discount || 0;
  const finalTotal = subtotal - discount;

  /* ================= PDF ================= */

  const exportPdf = () => {
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a5",
    });

    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const left = 10;
    const right = pageWidth - 10;

    // ===== REGISTER UNICODE FONT =====
    doc.addFileToVFS("NotoSans.ttf", NotoSans);
    doc.addFont("NotoSans.ttf", "NotoSans", "normal");
    doc.setFont("NotoSans", "normal");

    // ===== TITLE =====
    doc.setFontSize(14);
    doc.text("HÓA ĐƠN BÁN HÀNG", pageWidth / 2, 15, { align: "center" });

    // ===== INFO =====
    doc.setFontSize(9);
    doc.text(`Mã đơn: #${order.id}`, left, 25);
    doc.text(`Ngày: ${new Date(order.createdAt).toLocaleString()}`, left, 31);

    // ===== TABLE =====
    autoTable(doc, {
      startY: 38,
      head: [["Tên sản phẩm", "SL", "Đơn giá", "Thành tiền"]],
      body: order.items.map((i: any) => [
        i.product?.name ?? "",
        String(i.qty),
        i.price.toLocaleString("vi-VN"),
        calcLineTotal(i).toLocaleString("vi-VN"),
      ]),

      // ép style chung
      styles: {
        font: "NotoSans",
        fontStyle: "normal",
        fontSize: 9,
        cellPadding: 2,
        valign: "middle",
        textColor: 20,
      },

      // head style
      headStyles: {
        font: "NotoSans",
        fontStyle: "normal",
        fillColor: [0, 0, 0],
        textColor: 255,
        halign: "center",
      },

      // body style
      bodyStyles: {
        font: "NotoSans",
        fontStyle: "normal",
      },

      columnStyles: {
        0: { halign: "left", cellWidth: 62 },
        1: { halign: "center", cellWidth: 10 },
        2: { halign: "right", cellWidth: 25 },
        3: { halign: "right", cellWidth: 25 },
      },

      theme: "grid",

      // ✅ CỰC QUAN TRỌNG: ép font cho TỪNG CELL để không bị lỗi giãn chữ
      didParseCell: (data) => {
        data.cell.styles.font = "NotoSans";
        data.cell.styles.fontStyle = "normal";
      },
    });

    // ===== TOTALS (RIGHT) =====
    let y = (doc as any).lastAutoTable.finalY + 8;

    // Nếu gần đáy trang thì đẩy lên chút
    const minSpace = 28; // chừa chỗ cho totals + footer
    if (y > pageHeight - minSpace) y = pageHeight - minSpace;

    doc.setFont("NotoSans", "normal");
    doc.setFontSize(10);

    doc.text(`TẠM TÍNH: ${subtotal.toLocaleString("vi-VN")} VND`, right, y, {
      align: "right",
    });
    y += 6;

    if (discount > 0) {
      doc.text(`GIẢM GIÁ: -${discount.toLocaleString("vi-VN")} VND`, right, y, {
        align: "right",
      });
      y += 6;
    }

    // line phân cách
    doc.setDrawColor(160);
    doc.line(left, y - 4, right, y - 4);

    doc.setFontSize(12);
    doc.text(
      `TỔNG THANH TOÁN: ${finalTotal.toLocaleString("vi-VN")} VND`,
      right,
      y,
      { align: "right" }
    );

    // ===== FOOTER =====
    doc.setFontSize(9);
    doc.text("Cảm ơn quý khách!", pageWidth / 2, y + 14, { align: "center" });

    doc.save(`hoa-don-${order.id}.pdf`);
  };

  /* ================= RENDER ================= */

  return (
    <div className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold text-white">
          Chi tiết đơn bán #{order.id}
        </h2>

        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 text-sm bg-gray-700 hover:bg-gray-600 rounded-lg text-white"
        >
          ← Quay lại
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-4 gap-4">
        <SummaryCard label="Số sản phẩm" value={order.items.length} />
        <SummaryCard label="Giảm giá" value={discount.toLocaleString()} />
        <SummaryCard
          label="Tổng tiền"
          value={finalTotal.toLocaleString()}
          highlight
        />
        <SummaryCard
          label="Ngày tạo"
          value={new Date(order.createdAt).toLocaleString()}
        />
      </div>

      {/* ITEMS */}
      <div className="bg-gray-800 p-6 rounded-xl shadow-lg">
        <h3 className="text-white font-semibold mb-4">Danh sách sản phẩm</h3>

        <table className="w-full text-sm text-gray-200 border-separate border-spacing-y-2">
          <thead>
            <tr className="text-gray-400 text-xs uppercase">
              <th className="text-left px-3">Tên SP</th>
              <th className="text-left px-3">SKU</th>
              <th className="text-right px-3">SL</th>
              <th className="text-right px-3">Đơn giá</th>
              <th className="text-right px-3">Thành tiền</th>
            </tr>
          </thead>

          <tbody>
            {order.items.map((i: any) => (
              <tr
                key={i.id}
                className="bg-gray-700/40 hover:bg-gray-700 transition rounded-lg"
              >
                <td className="px-3 py-3 font-medium">{i.product?.name}</td>
                <td className="px-3 py-3 text-gray-400">{i.product?.sku}</td>
                <td className="px-3 py-3 text-right">{i.qty}</td>
                <td className="px-3 py-3 text-right">
                  {i.price.toLocaleString()}
                </td>
                <td className="px-3 py-3 text-right font-semibold text-green-400">
                  {calcLineTotal(i).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* ACTIONS */}
      <div className="flex gap-3">
        {/* ✅ SỬA HÓA ĐƠN */}
        <button
          onClick={() => navigate(`/sales/order/${order.id}/edit`)}
          className="px-4 py-2 bg-yellow-600 hover:bg-yellow-600 rounded-lg text-white text-sm"
        >
          Sửa
        </button>

        {/* IN */}
        <button className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-white text-sm">
          In hóa đơn
        </button>

        {/* PDF */}
        <button
          onClick={exportPdf}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 rounded-lg text-white text-sm"
        >
          Xuất PDF
        </button>
      </div>
    </div>
  );
}

/* ================= SUB ================= */

function SummaryCard({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: any;
  highlight?: boolean;
}) {
  return (
    <div className="bg-gray-800 p-4 rounded-xl shadow">
      <p className="text-xs text-gray-400 mb-1">{label}</p>
      <p
        className={`text-lg font-semibold ${
          highlight ? "text-green-400" : "text-white"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
