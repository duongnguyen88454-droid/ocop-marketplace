---
description: Bản đồ kiến trúc thư mục và danh mục định vị component, hook, layout, tiện ích cho Frontend (ocop-client) giúp Agent tra cứu tức thì khi tìm hoặc tái sử dụng mã nguồn.
---

# Bản đồ Kiến trúc & Định vị Component (`ocop-client`)

> Tài liệu tham chiếu nhanh cho Agent. Quy chuẩn code, UI/UX và quy trình làm việc chung xem tại `../AGENTS.md`.
> **Stack:** React 19, Vite 8, TypeScript 7, Tailwind CSS v4, shadcn/ui (Base UI), Redux Toolkit, React Router, `@tanstack/react-table`, `@puckeditor/core`, Oxlint.

---

## 1. Cấu trúc tầng gốc `src/`

| Thư mục | Nhiệm vụ duy nhất |
|---|---|
| `src/app/` | Khởi tạo app: `providers/AppProviders.tsx`, `routes/` (`AppRouter`, `lazyPages`, `GuestRoute`, `RoleRoute`, `HomeEntryRoute`), `store/` (Redux store + `hooks.ts`). |
| `src/assets/` | Ảnh tĩnh, hình nền (`images/`). |
| `src/components/` | Toàn bộ UI dùng chung toàn app (7 nhóm chuẩn ở mục 2). |
| `src/config/` | Hằng cấu hình app: `brand.ts` (`BRAND`), `env.ts`. |
| `src/constants/` | Hằng dữ liệu tĩnh toàn cục: `vietnamProvinces.ts`. |
| `src/features/` | 15 module nghiệp vụ độc lập (chi tiết ở mục 4). |
| `src/hooks/` | Hook dùng chung toàn app (export qua `@/hooks`). |
| `src/layouts/` | 4 khung layout: `main/` (Public/Buyer), `admin/`, `seller/`, `auth/`. |
| `src/lib/` | Tích hợp hạ tầng: `axios/`, `cache/` (`queryCache`, `cacheKeys`), `geoapify.ts`, `uploadApi.ts`, `utils.ts` (`cn`). |
| `src/mocks/` | 100% dữ liệu mock tạm (export qua `@/mocks`). |
| `src/pages/` | **Chỉ** giữ `NotFoundPage` và các trang placeholder chưa tách feature (`Articles`, `ShippingRoutes`, `AdminPage`, `SellerPage`). |
| `src/types/` | Type dùng chung toàn app (export qua `@/types`). |
| `src/utils/` | Helper thuần toàn app (export qua `@/utils`). |

---

## 2. Cần UI gì → Tìm & Import ở đâu? (`src/components/`)

| Nhóm | Đường dẫn import | Các component hiện có |
|---|---|---|
| **Primitive shadcn/ui** *(chỉ primitive gốc, kebab-case)* | `@/components/ui/<name>` | `alert`, `avatar`, `badge`, `button`, `card`, `carousel`, `chart`, `dialog`, `drawer`, `dropdown-menu`, `field`, `input`, `item`, `label`, `popover`, `resizable`, `select`, `separator`, `sheet`, `sidebar`, `skeleton`, `spinner`, `table`, `tabs`, `textarea`, `tooltip` |
| **Component dùng chung toàn app** *(tự viết, PascalCase)* | `@/components/common` | `CloudImageUpload`, `CollapsibleSection`, `HeroSliderCarousel` (`HeroSliderItem`), `PageLoader`, `PaginationBar`, `ProductCard` (`ProductCardData`), `ProductCardSkeleton`, `ProvinceSelect`, `RelatedProductsBlock`, `SearchBar` |
| **Hệ bảng dữ liệu** *(TanStack Table)* | `@/components/data-table` | `DataTableShell` + `ResponsiveDataTable` + `DataTableToolbar` + `TablePagination` (bảng server-side Admin/Seller); `DataTable` + `DataTableColumnHeader` + `DataTablePagination` + `DataTableViewOptions` (bảng client-side Buyer Orders) |
| **Khối duyệt hồ sơ / chứng nhận** | `@/components/approval` | `ApprovalDialogActions`, `ApprovalDialogLoading`, `ApprovalDocumentPreview`, `ApprovalRejectSection`, `ApprovalStatusIcon` |
| **Bản đồ & chọn tọa độ** *(Leaflet + Geoapify)* | `@/components/map` | `AddressLocationPicker`, `MiniMapCanvas` |
| **Khung Sidebar quản trị** | `@/components/sidebar` | `DashboardShell` (gồm `AppSidebarHeader`, `AppSidebarNav`, `AppSidebarFooter`) |
| **Skeleton dùng chung** | `@/components/skeletons` | `CooperativeDetailSkeleton`, `DashboardContentSkeleton`, `ListRowsSkeleton`, `ProductDetailSkeleton`, `ProductCardSkeleton` |

---

## 3. Hooks, Layouts, Utils & Types toàn cục

| Tầng | Đường dẫn import | Nội dung chính |
|---|---|---|
| **Hooks** | `@/hooks` | `useIsMobileDevice` (chuyển Desktop/Mobile ở Page), `usePaginatedFilterState` (bộ lọc + phân trang bảng Admin/Seller), `useCloudImageUpload` (validate & upload ảnh Cloudinary), `src/hooks/use-mobile.ts` (nội bộ shadcn Sidebar). |
| **Layouts** | `@/layouts/<role>` | `MainLayout` (`Navbar`, `SubNavbar`, `Footer` bản Desktop/Mobile), `AdminLayout`, `SellerLayout` (tự kiểm tra duyệt HTX), `AuthLayout` (`AuthHeader`, `AuthFooter`, `AuthBannerPanel`). |
| **Utils** | `@/utils` | `getApiErrorMessage` (`apiError.ts`), `ApprovalStatus` / `APPROVAL_STATUS_LABELS` / `APPROVAL_STATUS_BADGE_MAP` (`approvalStatus.ts`), `formatDate*` (`formatDate.ts`), helper phân trang (`pagination.ts`). |
| **Types** | `@/types` | `Coordinates` (`geo.types.ts`), `SidebarNavItem` (`navigation.types.ts`), `RelatedProduct*` (`relatedProducts.types.ts`). |
| **Lib** | `@/lib/...` | `axios/customizeAxios`, `cache/queryCache` + `cacheKeys`, `geoapify.ts`, `uploadApi.ts` (`UploadImageFolder`), `utils.ts` (`cn`). |

---

## 4. Bản đồ 15 Feature (`src/features/`)

Mỗi feature tuân thủ khuôn: `api/`, `components/<role>/<screen>/`, `hooks/<role>/`, `pages/`, `types/`, `utils/`, `index.ts`.
Phân vai thống nhất: `admin/` (Quản trị), `seller/` (HTX), `public/` (Trang công khai), `buyer/` (Khu vực cần đăng nhập Buyer), `shared/` (Dùng chung nhiều vai trò trong feature).

| Feature | Vai trò | Trang (`pages/`) | Cấu trúc `components/` & khối đáng tái sử dụng |
|---|---|---|---|
| **`analytics`** | Toàn app | *(không có)* | Không có UI; gồm `usePageTracking`, `analyticsApi`, `analyticsSession`, `analyticsTracker`. |
| **`auth`** | Guest | `LoginPage`, `RegisterBuyerPage`, `RegisterHtxPage` | `buyer-register/` (`BuyerRegisterForm`, `*Fields`), `htx-register/` (`HtxRegisterForm`, `*Fields`), `login/` (`LoginForm`, `LoginFields`); Redux `authSlice`. |
| **`cart`** | Buyer *(1 vai trò)* | `CartPage`, `CheckoutPage` | `desktop/`, `mobile/`, `shared/` (`CartProgressHeader`, `items/`, `checkout/`, `confirmed/`); Redux `cartSlice`; `hooks/` (`useCartItems`, `useCartMutations`, `useCartSelection`, `useCheckoutFlow`, `useCheckoutQuote`). |
| **`collections`** | Admin, Seller, Public | `AdminMarketingPage`, `AdminCollectionsPage`, `AdminCollectionFormPage`, `AdminCollectionSubmissionsPage`, `SellerMarketingPage`, `SellerCollectionsPage`, `SellerCollectionDetailPage`, `PublicCollectionPage` | `admin/` (`marketing-hub/`, `collection-list/`, `collection-form/`, `collection-submissions/{workspace,moderation,dialogs,builder}`), `seller/` (`marketing-hub/`, `collection-list/`, `collection-detail/`), `public/` (`PublicCollectionView`, `PublicCollectionBlocksRenderer`), **`shared/`** (`marketing-hub/MarketingToolCard`, `page-builder/` chứa 5 block Puck: Hero, Spotlight, ProductGrid, PromoBanner, StoryCallout). |
| **`disputes`** | Admin, Seller, Buyer | `AdminDisputesPage`, `SellerDisputesPage`, `BuyerDisputesPage` | `admin/` (`DisputeReviewActions`, `ResolveDisputeForm`), `buyer/` (`OpenDisputeDialog`, `DisputeImagePicker`), `shared/` (`DisputesView`, `DisputeStatusBadge`, `DisputeStatsBar`, `DisputeFilterBar`, `DisputeTable`, `DisputeDetailSheet`, `DisputeOrderSummary`, `DisputeProgressStepper`, `EvidenceGallery`); `utils/buildDisputeColumns.tsx`. |
| **`home`** | Public *(1 vai trò)* | `HomePage` | `desktop/` (`HomeDesktop`), `mobile/` (`HomeMobile*`), `shared/` (`HomeHeroCarousel`, `HomeRegionShowcase`, `HomeRelatedProducts`, `HomeStoriesShowcase`); `hooks/` (`useHomeHeroSlides`, `useHomeProductTabs`). |
| **`orders`** | Buyer, Seller | `BuyerOrdersPage`, `BuyerOrderDetailPage`, `SellerOrdersPage` | `buyer/{desktop,mobile,shared}` (`CancelOrderDialog`, `ConfirmReceiptDialog`, `OrderStatusFilterBar`, `SubOrderCard`, `SubOrderStepper`), `seller/order-management/` (`SellerOrdersView`, `SellerOrdersTable`, `SellerOrderDetailDialog`, `RejectSubOrderDialog`), `shared/` (`SubOrderItemRow`, `DeliveryCountdown`); `utils/buildBuyerOrderColumns.tsx`, `buildSellerOrderColumns.tsx`. |
| **`payments`** | Admin, Buyer | `AdminRefundsPage`, `BuyerPaymentPage` | `admin/refund-management/` (`AdminRefundsView`, `RefundFilterBar`, `RefundTable`, `CompleteRefundDialog`, `RefundStatusBadge`), `buyer/` (`PaidOrderView`, `PendingPaymentView`); `hooks/admin/`, `hooks/usePaymentStatus`, `utils/buildAdminRefundColumns.tsx`, `utils/startPayment`. |
| **`producers`** | Admin, Seller, Public | `AdminCooperativesPage`, `AdminCertificatesPage`, `SellerApplicationPage`, `CooperativeDetailPage` | `admin/` (`cooperative-management/`, `certificate-management/`), `seller/application/` (`HtxApplicationStatus`, `HtxResubmitForm`...), `public/{desktop,mobile,shared}` (trang hồ sơ HTX công khai). |
| **`products`** | Seller, Public | `ProductsPage`, `ProductDetailPage`, `BatchTracePage`, `SellerProductsPage`, `SellerBatchesPage`, `SellerProductBatchesPage` | `public/{desktop,mobile,shared/{product-detail,product-filters},trace}`, `seller/` (`product-management/{create-dialog,detail-edit-dialog,resubmit-dialog,form-fields}`, `batch-management/`); `utils/buildSellerProductColumns.tsx`, `buildInventoryColumns.tsx`, `buildProductBatchColumns.tsx`. |
| **`reviews`** | Public *(1 vai trò)* | *(nhúng trong ProductDetail)* | `shared/` (`ProductReviewsSection`, `ReviewSummaryHeader`, `ReviewItemCard`, `ReviewAuthorColumn`, `ReviewStars`, `ReviewEmptyState`). |
| **`search`** | Public *(1 vai trò)* | *(nhúng trong Navbar)* | `shared/` (`GlobalSearchBar`, `SearchSuggestDropdown`, `SearchSuggestProductRow`); `hooks/` (`useSearchSuggest`, `useRecentSearches`). |
| **`stories`** | Admin, Seller, Public | `AdminStoriesPage`, `AdminStoryReviewPage`, `SellerStoriesPage`, `SellerStoryEditorPage`, `PublicStoriesPage`, `PublicStoryDetailPage` | `admin/` (`story-review/`, `story-editor/`), `seller/` (`story-management/`, `story-editor/`), `public/{desktop,mobile,shared}`, **`shared/`** (`StoryMarkdownRenderer`, `editor/` với MDXEditor + `StoryLivePreview`). |
| **`users`** | Admin *(1 vai trò)* | `AdminUsersPage` | `admin/user-management/` (`AdminUsersView`, `UserStatsBar`, `UserFilterBar`, `UserTable`, `UserStatusBadge`); `utils/buildAdminUserColumns.tsx`. |
| **`wallet`** | Admin, Seller | `AdminPayoutBatchesPage`, `AdminPayoutBatchDetailPage`, `SellerWalletPage` | `admin/payout-management/` (`AdminPayoutBatchesView`, `AdminPayoutDetailView`, `PayoutBatchFilterBar`, `PayoutBatchTable`, `GeneratePayoutDialog`, `MarkPayoutPaidDialog`, `CancelPayoutBatchDialog`, `AdminPayoutBankCard`, `AdminPayoutLedgerTable`), `seller/` (`SellerWalletView`, `WalletDashboardView`, `WalletFilterBar`, `WalletEmptyState`, `WalletQueryState`, `overview/`, `bank-account/`, `payout-batches/`, `transactions/`), `shared/PayoutStatusBadge`; `utils/buildAdminPayoutColumns.tsx`. |

---

## 5. Quy tắc tra cứu & đặt tên khi thêm file mới

1. **Khi cần tìm component để tái sử dụng:** Quét theo thứ tự `src/components/ui/` → `src/components/common/` → nhóm chuyên biệt (`data-table/`, `approval/`, `map/`, `sidebar/`, `skeletons/`) → `src/features/<feature>/components/shared/`.
2. **Hậu tố tên file chuẩn (bắt buộc):**
   - Trang gắn Router: `features/<feature>/pages/<Role><Screen>Page.tsx` (đăng ký lazy tại `src/app/routes/lazyPages.ts`).
   - Điều phối chính của màn hình: `<Scope>View.tsx` *(không dùng `*Management` / `*Container`)*.
   - Thanh lọc / tab: `<Scope>FilterBar.tsx` *(không dùng `*FiltersBar` / `*TabsBar`)*.
   - Thanh thống kê: `<Scope>StatsBar.tsx` *(không dùng `*StatsCards`)*.
   - Bảng & cột: `<Scope>Table.tsx`, `<Scope>RowActions.tsx`, cột đặt tại `utils/build<Scope>Columns.tsx`.
   - Popup / Form / Thẻ / Trạng thái: `<Action><Entity>Dialog.tsx`, `<Scope>Form.tsx` + `<Group>Fields.tsx`, `<Entity>Card.tsx` / `<Entity>Row.tsx`, `<Scope>Skeleton.tsx` / `<Scope>EmptyState.tsx`.
   - Toàn bộ React component dùng **`PascalCase.tsx`** (trừ `src/components/ui/`). Types chỉ đặt ở `types/`, tuyệt đối không đặt trong `components/`.
