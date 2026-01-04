type Props = {
  status:
    | "pending"
    | "received"
    | "cancelled"
    | "success"
    | "error"
    | "completed"; // thêm completed
};

export default function StatusBadge({ status }: Props) {
  // Màu sắc badge
  const colorMap: Record<Props["status"], string> = {
    pending: "bg-yellow-500/20 text-yellow-400",
    received: "bg-green-500/20 text-green-400",
    cancelled: "bg-red-500/20 text-red-400",
    success: "bg-green-500/20 text-green-400",
    error: "bg-red-500/20 text-red-400",
    completed: "bg-green-500/20 text-green-400", // completed giống received
  };

  // Hiển thị tiếng Việt thân thiện
  const labelMap: Record<Props["status"], string> = {
    pending: "Chờ xử lý",
    received: "Đã nhận",
    cancelled: "Đã hủy",
    success: "Thành công",
    error: "Lỗi",
    completed: "Hoàn tất", // OCR → tạo PO → luôn completed
  };

  return (
    <span
      className={`px-2 py-1 rounded-full text-xs font-medium ${colorMap[status]}`}
    >
      {labelMap[status]}
    </span>
  );
}
