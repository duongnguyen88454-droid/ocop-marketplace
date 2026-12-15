import { BrowserRouter, Route, Routes } from 'react-router'

import { AuthLayout } from '@/layouts/auth'
import { MainLayout } from '@/layouts/main'
import { HomePage } from '@/pages/HomePage'
import { LoginPage } from '@/pages/LoginPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { RegisterBuyerPage } from '@/pages/RegisterBuyerPage'
import { RegisterHtxPage } from '@/pages/RegisterHtxPage'

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register/buyer" element={<RegisterBuyerPage />} />
          <Route path="/register/htx" element={<RegisterHtxPage />} />
        </Route>
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
