import { BrowserRouter, Route, Routes } from 'react-router'

import { LoginPage, RegisterBuyerPage, RegisterHtxPage } from '@/features/auth'
import { SellerOrdersPage } from '@/features/orders'
import {
  AdminCertificatesPage,
  AdminCooperativesPage,
  SellerApplicationPage,
} from '@/features/producers'
import { SellerBatchesPage, SellerProductsPage } from '@/features/products'
import { AdminUsersPage } from '@/features/users'
import { AdminLayout } from '@/layouts/admin'
import { AuthLayout } from '@/layouts/auth'
import { MainLayout } from '@/layouts/main'
import { SellerLayout } from '@/layouts/seller'
import {
  AdminDashboardPage,
  AdminDisputesPage,
  AdminMarketingPage,
  AdminPage,
  AdminShippingRoutesPage,
} from '@/pages/admin'
import { HomePage, NotFoundPage } from '@/pages/common'
import {
  SellerDashboardPage,
  SellerDisputesPage,
  SellerPage,
  SellerWalletPage,
} from '@/pages/seller'

import { GuestRoute } from './GuestRoute'
import { RoleRoute } from './RoleRoute'

// Cấu hình hệ thống định tuyến và phân quyền truy cập các trang
export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<GuestRoute />}>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register/buyer" element={<RegisterBuyerPage />} />
            <Route path="/register/htx" element={<RegisterHtxPage />} />
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={['HTX']} />}>
          <Route path="/seller/application" element={<SellerApplicationPage />} />
          <Route path="/seller" element={<SellerLayout />}>
            <Route index element={<SellerPage />} />
            <Route path="dashboard" element={<SellerDashboardPage />} />
            <Route path="products" element={<SellerProductsPage />} />
            <Route path="batches" element={<SellerBatchesPage />} />
            <Route path="orders" element={<SellerOrdersPage />} />
            <Route path="wallet" element={<SellerWalletPage />} />
            <Route path="disputes" element={<SellerDisputesPage />} />
          </Route>
        </Route>

        <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="cooperatives" element={<AdminCooperativesPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
            <Route path="disputes" element={<AdminDisputesPage />} />
            <Route path="shipping-routes" element={<AdminShippingRoutesPage />} />
            <Route path="marketing" element={<AdminMarketingPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
