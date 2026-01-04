import { Routes, Route, Navigate } from "react-router-dom";
import AdminLayout from "./layouts/AdminLayout";

// DASHBOARD
import DashboardPage from "./pages/Dashboard/DashboardPage";

// UPLOAD BILL
import UploadBillPage from "./pages/UploadBill/UploadBillPage";
import ReviewBillPage from "./pages/UploadBill/ReviewBillPage";

// PURCHASE ORDERS
import POListPage from "./pages/PurchaseOrder/POListPage";
import PODetailPage from "./pages/PurchaseOrder/PODetailPage";

// PRODUCT
import ProductListPage from "./pages/Product/ProductListPage";
import ProductFormPage from "./pages/Product/ProductFormPage";

// SUPPLIER
import SupplierListPage from "./pages/Supplier/SupplierListPage";
import SupplierFormPage from "./pages/Supplier/SupplierFormPage";

// OCR
import OCRHistoryPage from "./pages/OCRHistory/OCRHistoryPage";
import OCRDetailPage from "./pages/OCRHistory/OCRDetailPage";

// REPORTS
import SalesReportPage from "./pages/reports/SalesReportPage";
import ImportReportPage from "./pages/reports/ImportReportPage";
import ImportDetailByMonthPage from "./pages/reports/ImportDetailByMonthPage";
import SaleDetailByMonthPage from "./pages/reports/SaleDetailByMonthPage";

// ⭐ THÊM SALE PAGE
import SalePage from "./pages/Sale/SalePage";
import SupplierInvoicesPage from "./pages/Supplier/SupplierInvoicesPage";
import SaleOrderDetail from "./pages/Sale/SaleOrderDetail";
import SaleOrderEdit from "./pages/Sale/SaleOrderEdit";
export default function App() {
  return (
    <Routes>
      <Route path="/" element={<AdminLayout />}>
        {/* DASHBOARD */}
        <Route index element={<DashboardPage />} />

        {/* REPORTS */}
        <Route path="reports/sales" element={<SalesReportPage />} />
        <Route path="reports/imports" element={<ImportReportPage />} />

        {/* UPLOAD BILL */}
        <Route path="upload-bill" element={<UploadBillPage />} />
        <Route path="review-bill" element={<ReviewBillPage />} />

        {/* PURCHASE ORDERS */}
        <Route path="purchase-orders" element={<POListPage />} />
        <Route path="purchase-orders/:id" element={<PODetailPage />} />

        {/* PRODUCTS */}
        <Route path="products" element={<ProductListPage />} />
        <Route path="products/new" element={<ProductFormPage />} />
        <Route path="products/:id" element={<ProductFormPage />} />

        {/* SUPPLIERS */}
        <Route path="suppliers" element={<SupplierListPage />} />
        <Route path="suppliers/new" element={<SupplierFormPage />} />
        <Route path="suppliers/:id" element={<SupplierFormPage />} />
        <Route
          path="/suppliers/:id/invoices"
          element={<SupplierInvoicesPage />}
        />

        {/* OCR */}
        <Route path="ocr-history" element={<OCRHistoryPage />} />
        <Route path="ocr-history/:id" element={<OCRDetailPage />} />

        {/* REPORTS DETAIL */}
        <Route
          path="/reports/imports/:year/:month"
          element={<ImportDetailByMonthPage />}
        />
        <Route
          path="/reports/sales/:year/:month"
          element={<SaleDetailByMonthPage />}
        />

        {/*  BÁN HÀNG  */}
        <Route path="sales" element={<SalePage />} />
        <Route path="/sales/order/:id" element={<SaleOrderDetail />} />
        <Route path="/sales/order/:id/edit" element={<SaleOrderEdit />} />

        {/* FALLBACK */}
        <Route path="*" element={<Navigate to="/" />} />
      </Route>
    </Routes>
  );
}
