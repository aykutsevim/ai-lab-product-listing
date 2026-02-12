import { BrowserRouter, Routes, Route } from "react-router-dom";

import UserLayout from "@/components/UserLayout";
import AdminLayout from "@/components/AdminLayout";

import HomePage from "@/pages/user/HomePage";
import CategoryPage from "@/pages/user/CategoryPage";
import ProductPage from "@/pages/user/ProductPage";

import DashboardPage from "@/pages/admin/DashboardPage";
import ProductListPage from "@/pages/admin/ProductListPage";
import ProductFormPage from "@/pages/admin/ProductFormPage";
import CategoryListPage from "@/pages/admin/CategoryListPage";
import CategoryFormPage from "@/pages/admin/CategoryFormPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* User site */}
        <Route element={<UserLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/category/:slug" element={<CategoryPage />} />
          <Route path="/product/:slug" element={<ProductPage />} />
        </Route>

        {/* Admin site */}
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="products" element={<ProductListPage />} />
          <Route path="products/new" element={<ProductFormPage />} />
          <Route path="products/:slug/edit" element={<ProductFormPage />} />
          <Route path="categories" element={<CategoryListPage />} />
          <Route path="categories/new" element={<CategoryFormPage />} />
          <Route path="categories/:slug/edit" element={<CategoryFormPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
