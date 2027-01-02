import { lazy } from 'react'

// Lazy-load các trang công khai phụ (Sản phẩm, Câu chuyện, Bộ sưu tập, Truy xuất)
export const ProductsPage = lazy(() =>
  import('@/features/products/pages/ProductsPage').then((m) => ({
    default: m.ProductsPage,
  })),
)
export const ProductDetailPage = lazy(() =>
  import('@/features/products/pages/ProductDetailPage').then((m) => ({
    default: m.ProductDetailPage,
  })),
)
export const CooperativeDetailPage = lazy(() =>
  import('@/features/producers/pages/CooperativeDetailPage').then((m) => ({
    default: m.CooperativeDetailPage,
  })),
)
export const CartPage = lazy(() =>
  import('@/features/cart/pages/CartPage').then((m) => ({
    default: m.CartPage,
  })),
)
export const BuyerPaymentPage = lazy(() =>
  import('@/features/payments/pages/BuyerPaymentPage').then((m) => ({
    default: m.BuyerPaymentPage,
  })),
)
export const CheckoutPage = lazy(() =>
  import('@/features/cart/pages/CheckoutPage').then((m) => ({
    default: m.CheckoutPage,
  })),
)
export const BuyerOrdersPage = lazy(() =>
  import('@/features/orders/pages/BuyerOrdersPage').then((m) => ({
    default: m.BuyerOrdersPage,
  })),
)
export const BuyerOrderDetailPage = lazy(() =>
  import('@/features/orders/pages/BuyerOrderDetailPage').then((m) => ({
    default: m.BuyerOrderDetailPage,
  })),
)
export const BuyerDisputesPage = lazy(() =>
  import('@/features/disputes/pages/BuyerDisputesPage').then((m) => ({
    default: m.BuyerDisputesPage,
  })),
)
export const PublicStoriesPage = lazy(() =>
  import('@/features/stories/pages/PublicStoriesPage').then((m) => ({
    default: m.PublicStoriesPage,
  })),
)
export const PublicStoryDetailPage = lazy(() =>
  import('@/features/stories/pages/PublicStoryDetailPage').then((m) => ({
    default: m.PublicStoryDetailPage,
  })),
)
export const PublicCollectionPage = lazy(() =>
  import('@/features/collections/pages/PublicCollectionPage').then((m) => ({
    default: m.PublicCollectionPage,
  })),
)
export const ArticlesPage = lazy(() =>
  import('@/pages/common/ArticlesPage').then((m) => ({
    default: m.ArticlesPage,
  })),
)
export const BatchTracePage = lazy(() =>
  import('@/features/products/pages/BatchTracePage').then((m) => ({
    default: m.BatchTracePage,
  })),
)

// Lazy-load các Layout & trang Auth (chỉ tải khi truy cập đăng nhập / đăng ký)
export const AuthLayout = lazy(() =>
  import('@/layouts/auth/AuthLayout').then((m) => ({ default: m.AuthLayout })),
)
export const LoginPage = lazy(() =>
  import('@/features/auth/pages/LoginPage').then((m) => ({
    default: m.LoginPage,
  })),
)
export const RegisterBuyerPage = lazy(() =>
  import('@/features/auth/pages/RegisterBuyerPage').then((m) => ({
    default: m.RegisterBuyerPage,
  })),
)
export const RegisterHtxPage = lazy(() =>
  import('@/features/auth/pages/RegisterHtxPage').then((m) => ({
    default: m.RegisterHtxPage,
  })),
)

// Lazy-load Layout & các trang Seller (HTX)
export const SellerLayout = lazy(() =>
  import('@/layouts/seller/SellerLayout').then((m) => ({
    default: m.SellerLayout,
  })),
)
export const SellerApplicationPage = lazy(() =>
  import('@/features/producers/pages/SellerApplicationPage').then((m) => ({
    default: m.SellerApplicationPage,
  })),
)
export const SellerPage = lazy(() =>
  import('@/pages/seller/SellerPage').then((m) => ({ default: m.SellerPage })),
)
export const SellerDashboardPage = lazy(() =>
  import('@/features/analytics/pages/SellerDashboardPage').then((m) => ({
    default: m.SellerDashboardPage,
  })),
)
export const SellerProductsPage = lazy(() =>
  import('@/features/products/pages/SellerProductsPage').then((m) => ({
    default: m.SellerProductsPage,
  })),
)
export const SellerBatchesPage = lazy(() =>
  import('@/features/products/pages/SellerBatchesPage').then((m) => ({
    default: m.SellerBatchesPage,
  })),
)
export const SellerProductBatchesPage = lazy(() =>
  import('@/features/products/pages/SellerProductBatchesPage').then((m) => ({
    default: m.SellerProductBatchesPage,
  })),
)
export const SellerOrdersPage = lazy(() =>
  import('@/features/orders/pages/SellerOrdersPage').then((m) => ({
    default: m.SellerOrdersPage,
  })),
)
export const SellerStoriesPage = lazy(() =>
  import('@/features/stories/pages/SellerStoriesPage').then((m) => ({
    default: m.SellerStoriesPage,
  })),
)
export const SellerStoryEditorPage = lazy(() =>
  import('@/features/stories/pages/SellerStoryEditorPage').then((m) => ({
    default: m.SellerStoryEditorPage,
  })),
)
export const SellerCollectionsPage = lazy(() =>
  import('@/features/collections/pages/SellerCollectionsPage').then((m) => ({
    default: m.SellerCollectionsPage,
  })),
)
export const SellerMarketingPage = lazy(() =>
  import('@/features/collections/pages/SellerMarketingPage').then((m) => ({
    default: m.SellerMarketingPage,
  })),
)
export const SellerCollectionDetailPage = lazy(() =>
  import('@/features/collections/pages/SellerCollectionDetailPage').then(
    (m) => ({
      default: m.SellerCollectionDetailPage,
    }),
  ),
)
export const SellerWalletPage = lazy(() =>
  import('@/features/wallet/pages/SellerWalletPage').then((m) => ({
    default: m.SellerWalletPage,
  })),
)
export const SellerDisputesPage = lazy(() =>
  import('@/features/disputes/pages/SellerDisputesPage').then((m) => ({
    default: m.SellerDisputesPage,
  })),
)

// Lazy-load Layout & các trang Admin
export const AdminLayout = lazy(() =>
  import('@/layouts/admin/AdminLayout').then((m) => ({
    default: m.AdminLayout,
  })),
)
export const AdminPage = lazy(() =>
  import('@/pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })),
)
export const AdminDashboardPage = lazy(() =>
  import('@/features/analytics/pages/AdminDashboardPage').then((m) => ({
    default: m.AdminDashboardPage,
  })),
)
export const AdminUsersPage = lazy(() =>
  import('@/features/users/pages/AdminUsersPage').then((m) => ({
    default: m.AdminUsersPage,
  })),
)
export const AdminCooperativesPage = lazy(() =>
  import('@/features/producers/pages/AdminCooperativesPage').then((m) => ({
    default: m.AdminCooperativesPage,
  })),
)
export const AdminCertificatesPage = lazy(() =>
  import('@/features/producers/pages/AdminCertificatesPage').then((m) => ({
    default: m.AdminCertificatesPage,
  })),
)
export const AdminDisputesPage = lazy(() =>
  import('@/features/disputes/pages/AdminDisputesPage').then((m) => ({
    default: m.AdminDisputesPage,
  })),
)
export const AdminRefundsPage = lazy(() =>
  import('@/features/payments/pages/AdminRefundsPage').then((m) => ({
    default: m.AdminRefundsPage,
  })),
)
export const AdminPayoutBatchesPage = lazy(() =>
  import('@/features/wallet/pages/AdminPayoutBatchesPage').then((m) => ({
    default: m.AdminPayoutBatchesPage,
  })),
)
export const AdminPayoutBatchDetailPage = lazy(() =>
  import('@/features/wallet/pages/AdminPayoutBatchDetailPage').then((m) => ({
    default: m.AdminPayoutBatchDetailPage,
  })),
)
export const AdminShippingRoutesPage = lazy(() =>
  import('@/pages/admin/AdminShippingRoutesPage').then((m) => ({
    default: m.AdminShippingRoutesPage,
  })),
)
export const AdminStoriesPage = lazy(() =>
  import('@/features/stories/pages/AdminStoriesPage').then((m) => ({
    default: m.AdminStoriesPage,
  })),
)
export const AdminStoryReviewPage = lazy(() =>
  import('@/features/stories/pages/AdminStoryReviewPage').then((m) => ({
    default: m.AdminStoryReviewPage,
  })),
)
export const AdminMarketingPage = lazy(() =>
  import('@/features/collections/pages/AdminMarketingPage').then((m) => ({
    default: m.AdminMarketingPage,
  })),
)
export const AdminCollectionsPage = lazy(() =>
  import('@/features/collections/pages/AdminCollectionsPage').then((m) => ({
    default: m.AdminCollectionsPage,
  })),
)
export const AdminCollectionFormPage = lazy(() =>
  import('@/features/collections/pages/AdminCollectionFormPage').then((m) => ({
    default: m.AdminCollectionFormPage,
  })),
)
export const AdminCollectionSubmissionsPage = lazy(() =>
  import('@/features/collections/pages/AdminCollectionSubmissionsPage').then(
    (m) => ({
      default: m.AdminCollectionSubmissionsPage,
    }),
  ),
)
export const AdminEmailCampaignsPage = lazy(() =>
  import('@/features/email-campaigns/pages/AdminEmailCampaignsPage').then(
    (m) => ({
      default: m.AdminEmailCampaignsPage,
    }),
  ),
)
export const AdminEmailCampaignFormPage = lazy(() =>
  import('@/features/email-campaigns/pages/AdminEmailCampaignFormPage').then(
    (m) => ({
      default: m.AdminEmailCampaignFormPage,
    }),
  ),
)

