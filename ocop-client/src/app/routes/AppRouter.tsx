import { Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router'

import { PageLoader } from '@/components/common'
import { usePageTracking } from '@/features/analytics'
import { MainLayout } from '@/layouts/main'
import { NotFoundPage } from '@/pages/common'

import { GuestRoute } from './GuestRoute'
import { HomeEntryRoute } from './HomeEntryRoute'
import {
  AdminCertificatesPage,
  AdminCollectionFormPage,
  AdminCollectionsPage,
  AdminCollectionSubmissionsPage,
  AdminCooperativesPage,
  AdminDashboardPage,
  AdminDisputesPage,
  AdminEmailCampaignFormPage,
  AdminEmailCampaignsPage,
  AdminLayout,
  AdminMarketingPage,
  AdminPage,
  AdminPayoutBatchDetailPage,
  AdminPayoutBatchesPage,
  AdminRefundsPage,
  AdminShippingRoutesPage,
  AdminStoriesPage,
  AdminStoryReviewPage,
  AdminUsersPage,
  ArticlesPage,
  AuthLayout,
  BatchTracePage,
  BuyerDisputesPage,
  BuyerOrderDetailPage,
  BuyerOrdersPage,
  CartPage,
  BuyerPaymentPage,
  CheckoutPage,
  CooperativeDetailPage,
  LoginPage,
  ProductDetailPage,
  ProductsPage,
  PublicCollectionPage,
  PublicStoriesPage,
  PublicStoryDetailPage,
  RegisterBuyerPage,
  RegisterHtxPage,
  SellerApplicationPage,
  SellerBatchesPage,
  SellerCollectionDetailPage,
  SellerCollectionsPage,
  SellerDashboardPage,
  SellerDisputesPage,
  SellerLayout,
  SellerMarketingPage,
  SellerOrdersPage,
  SellerPage,
  SellerProductBatchesPage,
  SellerProductsPage,
  SellerStoriesPage,
  SellerStoryEditorPage,
  SellerWalletPage,
} from './lazyPages'
import { RoleRoute } from './RoleRoute'

function AnalyticsPageTracker() {
  usePageTracking()
  return null
}

// Cấu hình hệ thống định tuyến và phân quyền truy cập các trang
export function AppRouter() {
  return (
    <BrowserRouter>
      <AnalyticsPageTracker />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route element={<GuestRoute />}>
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register/buyer" element={<RegisterBuyerPage />} />
              <Route path="/register/htx" element={<RegisterHtxPage />} />
            </Route>
          </Route>

          <Route element={<MainLayout />}>
            <Route path="/" element={<HomeEntryRoute />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/products/:productId" element={<ProductDetailPage />} />
            <Route
              path="/cooperatives/:coopId"
              element={<CooperativeDetailPage />}
            />
            <Route path="/stories" element={<PublicStoriesPage />} />
            <Route path="/stories/:slug" element={<PublicStoryDetailPage />} />
            <Route
              path="/collections/:slug"
              element={<PublicCollectionPage />}
            />
            <Route path="/articles" element={<ArticlesPage />} />
            <Route path="/trace/:batchCode" element={<BatchTracePage />} />

            <Route element={<RoleRoute allowedRoles={['BUYER']} />}>
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/checkout/payment/:orderId" element={<BuyerPaymentPage />} />
              <Route path="/checkout/vnpay-return" element={<BuyerPaymentPage />} />
              <Route path="/orders" element={<BuyerOrdersPage />} />
              <Route
                path="/orders/:orderId"
                element={<BuyerOrderDetailPage />}
              />
              <Route path="/disputes" element={<BuyerDisputesPage />} />
            </Route>
          </Route>

          <Route element={<RoleRoute allowedRoles={['HTX']} />}>
            <Route
              path="/seller/application"
              element={<SellerApplicationPage />}
            />
            <Route path="/seller" element={<SellerLayout />}>
              <Route index element={<SellerPage />} />
              <Route path="dashboard" element={<SellerDashboardPage />} />
              <Route path="products" element={<SellerProductsPage />} />
              <Route path="batches" element={<SellerBatchesPage />} />
              <Route
                path="batches/:productId"
                element={<SellerProductBatchesPage />}
              />
              <Route path="orders" element={<SellerOrdersPage />} />
              <Route path="stories" element={<SellerStoriesPage />} />
              <Route path="stories/new" element={<SellerStoryEditorPage />} />
              <Route
                path="stories/:storyId/edit"
                element={<SellerStoryEditorPage />}
              />
              <Route path="marketing" element={<SellerMarketingPage />} />
              <Route path="collections" element={<SellerCollectionsPage />} />
              <Route
                path="collections/:collectionId"
                element={<SellerCollectionDetailPage />}
              />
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
              <Route path="refunds" element={<AdminRefundsPage />} />
              <Route
                path="payout-batches"
                element={<AdminPayoutBatchesPage />}
              />
              <Route
                path="payout-batches/:batchId"
                element={<AdminPayoutBatchDetailPage />}
              />
              <Route
                path="shipping-routes"
                element={<AdminShippingRoutesPage />}
              />
              <Route path="stories" element={<AdminStoriesPage />} />
              <Route
                path="stories/:storyId/edit"
                element={<AdminStoryReviewPage />}
              />
              <Route path="marketing" element={<AdminMarketingPage />} />
              <Route
                path="marketing/collections"
                element={<AdminCollectionsPage />}
              />
              <Route
                path="marketing/collections/new"
                element={<AdminCollectionFormPage />}
              />
              <Route
                path="marketing/collections/:collectionId/edit"
                element={<AdminCollectionFormPage />}
              />
              <Route
                path="marketing/collections/:collectionId/submissions"
                element={<AdminCollectionSubmissionsPage />}
              />
              <Route
                path="marketing/email-campaigns"
                element={<AdminEmailCampaignsPage />}
              />
              <Route
                path="marketing/email-campaigns/new"
                element={<AdminEmailCampaignFormPage />}
              />
              <Route
                path="marketing/email-campaigns/:campaignId/edit"
                element={<AdminEmailCampaignFormPage />}
              />
            </Route>
          </Route>

          <Route element={<MainLayout plain />}>
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
