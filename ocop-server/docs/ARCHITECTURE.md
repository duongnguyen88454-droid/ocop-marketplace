# TÀI LIỆU KIẾN TRÚC & CÔNG NGHỆ BACKEND (`ocop-server`)

> Tài liệu này cập nhật công nghệ thực tế của dự án **Sàn TMĐT B2B Đặc sản vùng miền & Sản phẩm OCOP** (phần Backend API tách riêng) và mô tả chi tiết cấu trúc thư mục theo kiến trúc **Modular Monolith + Pragmatic Clean Architecture**.

---

## 1. Công nghệ sử dụng (Tech Stack cập nhật)

| Thành phần | Công nghệ / Thư viện | Vai trò trong dự án |
|---|---|---|
| **Runtime & Ngôn ngữ** | Node.js + **TypeScript** (ESM / `NodeNext`) | Phát triển Backend an toàn kiểu dữ liệu, cấu trúc rõ ràng. |
| **Backend Framework** | **NestJS v12** (Express) | Tổ chức mã nguồn theo Module, Dependency Injection, Guard, Pipe, Filter. |
| **Cơ sở dữ liệu** | **Neon PostgreSQL** (Serverless Postgres) | Lưu trữ dữ liệu quan hệ, hỗ trợ Transaction ACID cho đăng ký, đơn hàng, tồn kho FIFO/FEFO và SplitLedger. |
| **ORM** | **TypeORM** + driver `pg` | Ánh xạ Entity ↔ Bảng PostgreSQL, quản lý quan hệ và transaction. |
| **Xác thực & Bảo mật** | `@nestjs/jwt`, `bcryptjs`, `cookie-parser`, `node:crypto` (SHA-256) | Access Token JWT (10 phút, Bearer header), Refresh Token JWT (60 phút, HttpOnly Cookie, lưu bản băm SHA-256 trong `auth_tokens`), phân quyền RBAC (`BUYER`, `HTX`, `ADMIN`). |
| **Validation & Error** | `class-validator`, `class-transformer` | Tự động kiểm tra DTO đầu vào qua `ValidationPipe` và chuẩn hóa lỗi `{ code, message }` qua `HttpExceptionFilter`. |
| **Cấu hình môi trường** | `@nestjs/config` | Tách cấu hình đọc từ `.env` theo namespace (`database`, `jwt`...). |
| **Testing & Lint** | **Vitest**, **Oxlint** (`--type-aware`), **Prettier** | Chạy Unit Test cho Use Case / Service, kiểm tra lỗi tĩnh và định dạng code. |
| **Tích hợp mở rộng** *(giai đoạn sau)* | Goong Map / Mapbox / OSRM, VNPay Sandbox / VietQR, QR/Bar Code, Resend / Nodemailer | Tính khoảng cách vận chuyển (3PL vs Xe lạnh), thanh toán hợp nhất, truy xuất lô hàng `/trace/[batchCode]` và gửi email thông báo. |

---

## 2. Kiến trúc Backend

Hệ thống Backend áp dụng kiến trúc **Modular Monolith + Pragmatic Clean Architecture (Use Case + Repository Pattern)**:

- **Modular Monolith**: Toàn bộ hệ thống nằm trong 1 codebase duy nhất nhưng chia tách rõ ràng theo từng miền nghiệp vụ (`users`, `auth`, `products`, `orders`, `payments`...).
- **Use Case Pattern (Application Layer)**: Mỗi API / hành động nghiệp vụ là 1 class độc lập trong `use-cases/` (ngắn gọn, chỉ làm đúng 1 việc, không phình to).
- **Repository Pattern (Data Access Layer)**: Toàn bộ câu truy vấn TypeORM và transaction được gom vào `repositories/`, tách biệt khỏi logic nghiệp vụ.

### Luồng xử lý 1 HTTP Request

```text
Client (Frontend / Postman)
  │
  ▼
main.ts (Global Prefix /api/v1 → CORS → cookieParser)
  │
  ▼
Guards (JwtAuthGuard xác thực token → RolesGuard kiểm tra @Roles)
  │
  ▼
ValidationPipe (kiểm tra DTO đầu vào bằng class-validator)
  │
  ▼
Controller (nhận @Body, @Param, @CurrentUser, xử lý Cookie/HTTP)
  │
  ▼
Use Case (điều phối logic nghiệp vụ của đúng 1 API)
  │
  ├──▶ Repository (truy vấn / transaction xuống Neon PostgreSQL qua TypeORM)
  └──▶ Service (xử lý kỹ thuật chuyên biệt: JWT, Mail, Map, VNPay...)
  │
  ▼
Response JSON / 204 No Content
(Nếu phát sinh HttpException ở bất kỳ bước nào → HttpExceptionFilter trả về { code, message })
```

---

## 3. Cấu trúc thư mục & Nhiệm vụ từng folder

### 3.1. Tổng quan cấp dự án (`ocop-server/`)

```text
ocop-server/
├── docs/                  # Tài liệu thiết kế dự án
├── src/                   # Toàn bộ mã nguồn Backend
├── dist/                  # Mã JavaScript sau khi build (tự sinh, không sửa tay)
├── .env                   # Biến môi trường thật (bị gitignore, KHÔNG commit)
├── .env.example           # File mẫu biến môi trường (commit lên Git)
├── package.json           # Danh sách thư viện và các lệnh npm scripts
├── tsconfig.json          # Cấu hình trình biên dịch TypeScript
└── vitest.config.ts       # Cấu hình chạy Unit Test
```

- **`docs/`**: Chứa tài liệu đặc tả (`MoTaHeThong.docx`), sơ đồ lớp (`TMDT_OCOP.drawio.png`), tài liệu API (`openapi.yaml`), bộ test Postman (`postman-auth.collection.json`) và tài liệu kiến trúc này (`ARCHITECTURE.md`).

---

### 3.2. Chi tiết bên trong `src/`

```text
src/
├── main.ts                # Điểm khởi chạy ứng dụng
├── app.module.ts          # Root Module gom cấu hình và các module nghiệp vụ
│
├── config/                # Cấu hình hệ thống đọc từ .env
│   ├── database.config.ts
│   └── jwt.config.ts
│
├── common/                # Thành phần dùng chung toàn dự án
│   ├── decorators/        # @Roles(), @CurrentUser()
│   ├── dto/               # DTO dùng chung (vd: PaginationDto)
│   ├── enums/             # Role, AccountStatus, ApprovalStatus...
│   ├── filters/           # HttpExceptionFilter (chuẩn hóa lỗi { code, message })
│   ├── guards/            # JwtAuthGuard, RolesGuard
│   └── interceptors/      # Interceptor dùng chung (logging, transform...)
│
├── database/              # Script thao tác CSDL chạy độc lập ngoài luồng API
│   ├── seeds/             # Dữ liệu khởi tạo / dữ liệu mẫu (vd: seed-admin.ts)
│   └── migrations/        # Lịch sử thay đổi cấu trúc bảng cho môi trường production
│
└── modules/               # Các module nghiệp vụ chính
    ├── users/
    └── auth/
```

#### Nhiệm vụ từng thư mục cấp `src/`:
1. **`src/main.ts`**: Khởi tạo NestJS app, gắn prefix `/api/v1`, bật `cookieParser()`, cấu hình CORS (`credentials: true`), bật `ValidationPipe` và `HttpExceptionFilter` toàn cục.
2. **`src/app.module.ts`**: Module gốc nạp `ConfigModule` (đọc `.env` + `databaseConfig`, `jwtConfig`), kết nối `TypeOrmModule.forRootAsync` và import các module nghiệp vụ.
3. **`src/config/`**: Gom toàn bộ biến môi trường vào từng file cấu hình riêng (`database.config.ts`, `jwt.config.ts`, sau này có thể thêm `vnpay.config.ts`, `mail.config.ts`...). Giúp không viết `process.env.XXX` rải rác trong code.
4. **`src/common/`**: Chứa những thành phần dùng lại ở nhiều module khác nhau:
   - **`decorators/`**: Các decorator rút gọn gắn ở Controller (`@Roles(...)` để khai báo vai trò được phép; `@CurrentUser()` để lấy user đang đăng nhập).
   - **`guards/`**: Lớp bảo vệ chạy trước Controller (`JwtAuthGuard` kiểm tra Access Token & trạng thái `ACTIVE`; `RolesGuard` kiểm tra phân quyền RBAC).
   - **`filters/`**: Bắt lỗi toàn cục (`HttpExceptionFilter` ép mọi lỗi HTTP về đúng format `{ code, message }`).
   - **`enums/`**: Định nghĩa tập giá trị cố định dùng chung cho Entity, DTO, Guard (`Role`, `AccountStatus`, `ApprovalStatus`...).
   - **`dto/`**: Các DTO dùng chung nhiều nơi (phân trang, tìm kiếm...).
   - **`interceptors/`**: Xử lý trước/sau response nếu cần (log thời gian xử lý, biến đổi dữ liệu...).
5. **`src/database/`**: Chứa các script chạy chủ động qua CLI (không phải endpoint API):
   - **`seeds/`**: Script tạo dữ liệu khởi tạo (như `seed-admin.ts` chạy qua `npm run seed:admin`).
   - **`migrations/`**: Lưu các file migration nâng cấp bảng có kiểm soát khi tắt `DB_SYNCHRONIZE=false` trên production.

---

### 3.3. Cấu trúc chuẩn bên trong mỗi Module (`src/modules/<ten-module>/`)

Lấy `users/` và `auth/` hiện tại làm chuẩn mẫu cho mọi module tiếp theo:

```text
src/modules/
├── users/
│   ├── entities/                      # Bảng CSDL (User, BuyerBusiness, Cooperative)
│   ├── mappers/                       # Chuyển Entity → dữ liệu trả về an toàn (ẩn passwordHash)
│   ├── repositories/                  # Toàn bộ truy vấn TypeORM & Transaction của Users
│   └── users.module.ts                # Khai báo và export UsersRepository
│
└── auth/
    ├── dto/                           # Class kiểm tra dữ liệu đầu vào API (class-validator)
    ├── entities/                      # Bảng auth_tokens
    ├── interfaces/                    # Kiểu dữ liệu TypeScript nội bộ & output (TokenResponse, JwtPayload...)
    ├── repositories/                  # Truy vấn bảng auth_tokens (save, findByHash, revoke...)
    ├── services/                      # Dịch vụ kỹ thuật thuần (TokenService: ký/verify JWT, hash, Cookie)
    ├── use-cases/                     # Mỗi API = 1 file nghiệp vụ riêng + unit test
    │   ├── register-buyer.use-case.ts
    │   ├── register-htx.use-case.ts
    │   ├── login.use-case.ts
    │   ├── refresh-token.use-case.ts
    │   ├── logout.use-case.ts
    │   └── get-me.use-case.ts
    ├── auth.controller.ts             # Khai báo route HTTP, gắn Guard, đọc/ghi Cookie, gọi UseCase
    └── auth.module.ts                 # Gom và liên kết toàn bộ thành phần của module Auth
```

#### Tóm tắt vai trò từng thư mục con trong module:
| Thư mục / File | Nhiệm vụ chính | Chứa gì bên trong? |
|---|---|---|
| **`entities/`** | Ánh xạ bảng trong PostgreSQL | Class gắn `@Entity()`, `@Column()`, quan hệ `@OneToOne`/`@ManyToOne`/`@OneToMany`. |
| **`dto/`** | Kiểm tra dữ liệu **đầu vào** (runtime) | Class gắn decorator `@IsEmail()`, `@MinLength()`, `@IsNotEmpty()`... |
| **`interfaces/`** | Định nghĩa kiểu dữ liệu nội bộ & **đầu ra** (compile-time) | `interface` / `type` TypeScript (`TokenResponse`, `JwtPayload`, `LoginMeta`...). |
| **`mappers/`** | Chuẩn hóa dữ liệu trước khi trả ra ngoài | Hàm chuyển đổi Entity → Response sạch (loại bỏ trường nhạy cảm như `passwordHash`). |
| **`repositories/`** | Giao tiếp trực tiếp với Database | Câu query TypeORM (`findOne`, `save`, `update`, `transaction`). Không chứa logic HTTP. |
| **`services/`** | Tác vụ kỹ thuật tái sử dụng | Logic hạ tầng không gắn với 1 API cụ thể (JWT, hash, Cookie, gửi mail, gọi API bản đồ/VNPay). |
| **`use-cases/`** | Xử lý **nghiệp vụ của đúng 1 API** | Mỗi hành động 1 file (`LoginUseCase`, `LogoutUseCase`...) có hàm `execute(...)`. |
| **`*.controller.ts`** | Tiếp nhận HTTP Request & trả Response | Route (`@Get`, `@Post`...), `@UseGuards()`, `@Roles()`, đọc `@Body`/`@CurrentUser`/Cookie và gọi UseCase. |
| **`*.module.ts`** | Đóng gói module | Khai báo `imports`, `controllers`, `providers`, `exports` cho NestJS DI container. |

---

## 4. Quy trình chuẩn khi phát triển thêm Module mới

Khi mở rộng sang các phân hệ tiếp theo (ví dụ: `cooperatives`, `products`, `batches`, `orders`, `payments`), thực hiện theo đúng 5 bước thống nhất:

1. **Entity & Enum**: Tạo entity trong `modules/<name>/entities/` (và enum dùng chung trong `common/enums/` nếu cần), đăng ký `TypeOrmModule.forFeature([...])` để đồng bộ xuống Neon.
2. **Repository**: Tạo `repositories/<name>.repository.ts` chứa các hàm truy vấn / transaction.
3. **DTO & Interface/Mapper**: Tạo DTO validate đầu vào trong `dto/` và kiểu trả về trong `interfaces/` / `mappers/`.
4. **Use Cases**: Viết mỗi API thành 1 file trong `use-cases/` (kèm unit test `*.spec.ts`).
5. **Controller & Module**: Gắn route, `@UseGuards(JwtAuthGuard, RolesGuard)`, `@Roles(...)` trong Controller, khai báo Module và import vào `AppModule`.

