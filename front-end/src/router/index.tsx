import { createBrowserRouter } from "react-router-dom";

import AdminLayout from "../layouts/AdminLayout";

// Pages
import DashboardPage from "../pages/Dashboard/DashboardPage";
import SaleReportPage from "../pages/reports/SalesReportPage";
import ImportReportPage from "../pages/reports/ImportReportPage";

// Purchase Order pages
import POListPage from "../pages/PurchaseOrder/POListPage";
import PODetailPage from "../pages/PurchaseOrder/PODetailPage";

// Product pages
import ProductListPage from "../pages/Product/ProductListPage";
import ProductFormPage from "../pages/Product/ProductFormPage";

// Supplier pages
import SupplierListPage from "../pages/Supplier/SupplierListPage";
import SupplierFormPage from "../pages/Supplier/SupplierFormPage";

// OCR pages
import OCRHistoryPage from "../pages/OCRHistory/OCRHistoryPage";
import OCRDetailPage from "../pages/OCRHistory/OCRDetailPage";

// Upload pages
import UploadBillPage from "../pages/UploadBill/UploadBillPage";
import ReviewBillPage from "../pages/UploadBill/ReviewBillPage";

const router = createBrowserRouter([
  {
    path: "/",
    element: <AdminLayout />, // ⭐ Layout KHÔNG có children
    children: [
      { path: "/", element: <DashboardPage /> },

      // Reports
      { path: "/reports/sales", element: <SaleReportPage /> },
      { path: "/reports/imports", element: <ImportReportPage /> },

      // Purchase orders
      { path: "/purchase-orders", element: <POListPage /> },
      { path: "/purchase-orders/:id", element: <PODetailPage /> },

      // Products
      { path: "/products", element: <ProductListPage /> },
      { path: "/products/new", element: <ProductFormPage /> },
      { path: "/products/:id", element: <ProductFormPage /> },

      // Suppliers
      { path: "/suppliers", element: <SupplierListPage /> },
      { path: "/suppliers/new", element: <SupplierFormPage /> },
      { path: "/suppliers/:id", element: <SupplierFormPage /> },

      // OCR
      { path: "/ocr-history", element: <OCRHistoryPage /> },
      { path: "/ocr-history/:id", element: <OCRDetailPage /> },

      // Upload
      { path: "/upload-bill", element: <UploadBillPage /> },
      { path: "/upload-bill/review", element: <ReviewBillPage /> },
    ],
  },
]);

export default router;
