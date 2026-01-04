export default function Header() {
  return (
    <header className="h-16 border-b border-gray-800 flex items-center justify-between px-6">
      <div className="font-semibold text-lg">Quản lý nhập hàng & OCR</div>
      <div className="flex items-center gap-3 text-sm">
        <span>Xin chào, Admin</span>
        <div className="w-8 h-8 rounded-full bg-gray-700" />
      </div>
    </header>
  );
}
