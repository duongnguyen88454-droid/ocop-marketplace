import { BrowserRouter, Route, Routes } from 'react-router'

import { LoginPage, RegisterBuyerPage, RegisterHtxPage } from '@/features/auth'
import { AdminCertificatesPage, AdminCooperativesPage } from '@/features/producers'
import { AdminUsersPage } from '@/features/users'
import { AdminLayout } from '@/layouts/admin'
import { AuthLayout } from '@/layouts/auth'
import { MainLayout } from '@/layouts/main'
import { AdminDashboardPage } from '@/pages/AdminDashboardPage'
import { AdminPage } from '@/pages/AdminPage'
import { HomePage } from '@/pages/HomePage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { SellerPage } from '@/pages/SellerPage'

import { GuestRoute } from './GuestRoute'
import { RoleRoute } from './RoleRoute'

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

          <Route element={<RoleRoute allowedRoles={['HTX']} />}>
            <Route path="/seller" element={<SellerPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        <Route element={<RoleRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminPage />} />
            <Route path="dashboard" element={<AdminDashboardPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="cooperatives" element={<AdminCooperativesPage />} />
            <Route path="certificates" element={<AdminCertificatesPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
