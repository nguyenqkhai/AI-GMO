# 📋 Tài Liệu Phân Tích Nghiệp Vụ — Màn Hình Login & Sign Up

> **Dự án:** Authentication Module  
> **Phiên bản:** 1.0  
> **Ngày tạo:** 07/04/2026  
> **Tham chiếu UI:** Login 5 Design (1440 × 900)

---

## Mục Lục

1. [Tổng Quan](#1-tổng-quan)
2. [Màn Hình 1: Sign In (Login)](#2-màn-hình-1-sign-in-login)
3. [Màn Hình 2: Sign Up (Register)](#3-màn-hình-2-sign-up-register)
4. [Quy Tắc Validation Chung](#4-quy-tắc-validation-chung)
5. [Unit Test Specification](#5-unit-test-specification)
6. [Phụ Lục](#6-phụ-lục)

---

## 1. Tổng Quan

### 1.1. Mục đích
Tài liệu này phân tích chi tiết nghiệp vụ, thiết kế UI/UX, quy tắc validation và danh sách unit test cho 2 màn hình xác thực người dùng:

| # | Màn hình | Chức năng chính |
|---|----------|----------------|
| 1 | **Sign In (Login)** | Đăng nhập hệ thống bằng tài khoản hoặc mạng xã hội |
| 2 | **Sign Up (Register)** | Đăng ký tài khoản mới |

### 1.2. Các Actor liên quan

| Actor | Mô tả |
|-------|-------|
| **Guest (Khách)** | Người dùng chưa đăng nhập, truy cập trang Login/Sign Up |
| **System** | Hệ thống backend xử lý xác thực |
| **OAuth Provider** | Google, Facebook, Instagram — cung cấp đăng nhập bên thứ ba |

### 1.3. Luồng nghiệp vụ tổng quan

```mermaid
flowchart TD
    A[Người dùng truy cập ứng dụng] --> B{Đã đăng nhập?}
    B -- Có --> C[Chuyển đến Dashboard]
    B -- Không --> D[Hiển thị màn hình Sign In]
    D --> E{Có tài khoản?}
    E -- Có --> F[Nhập thông tin đăng nhập]
    E -- Không --> G[Nhấn Sign Up → Chuyển màn hình Sign Up]
    F --> H{Validation OK?}
    H -- Không --> I[Hiển thị lỗi validation]
    H -- Có --> J[Gọi API đăng nhập]
    J --> K{Xác thực thành công?}
    K -- Có --> C
    K -- Không --> L[Hiển thị lỗi: sai tài khoản/mật khẩu]
    G --> M[Nhập thông tin đăng ký]
    M --> N{Validation OK?}
    N -- Không --> O[Hiển thị lỗi validation]
    N -- Có --> P[Gọi API đăng ký]
    P --> Q{Đăng ký thành công?}
    Q -- Có --> R[Chuyển về Sign In + thông báo thành công]
    Q -- Không --> S[Hiển thị lỗi: email đã tồn tại, v.v.]
```

---

## 2. Màn Hình 1: Sign In (Login)

### 2.1. Mô tả nghiệp vụ

Màn hình cho phép người dùng đăng nhập vào hệ thống thông qua:
- **Đăng nhập bằng tài khoản:** sử dụng username/email + password
- **Đăng nhập bằng mạng xã hội:** Google, Facebook, Instagram (OAuth 2.0)

### 2.2. Phân tích UI/UX

#### 2.2.1. Layout

| Thành phần | Vị trí | Mô tả |
|------------|--------|--------|
| **Logo** | Trên cùng, bên trái | Logo thương hiệu, kèm đường kẻ dọc phân cách |
| **Hero Image** | Nửa trái (50%) | Hình ảnh trang trí (ghế, cây cảnh…) tạo cảm giác premium |
| **Form Panel** | Nửa phải (50%) | Card trắng với bo góc, chứa form đăng nhập |

> [!TIP]
> **Responsive Design:** Trên mobile (< 768px), ẩn Hero Image, form chiếm 100% chiều rộng.

#### 2.2.2. Các thành phần UI chi tiết

| ID | Element | Type | Label / Placeholder | Ghi chú |
|----|---------|------|---------------------|---------|
| `txt-welcome` | Text | Heading | "Welcome to **LOREM**" | Tên thương hiệu in đậm |
| `txt-signin-title` | Text | Heading (H1) | "Sign in" | Tiêu đề chính |
| `lnk-signup` | Link | Text link | "No Account? **Sign up**" | Góc trên phải, chuyển sang màn Sign Up |
| `btn-google` | Button | Social login | "Sign in with Google" | Icon Google bên trái |
| `btn-facebook` | Button | Social login (icon) | — | Icon Facebook |
| `btn-instagram` | Button | Social login (icon) | — | Icon Instagram |
| `lbl-username` | Label | Text | "Enter your username or email address" | Label phía trên input |
| `inp-username` | Input | Text | "Username or email address" | Placeholder text |
| `lbl-password` | Label | Text | "Enter your Password" | Label phía trên input |
| `inp-password` | Input | Password | "Password" | Mặc định ẩn mật khẩu |
| `lnk-forgot` | Link | Text link | "Forgot Password" | Dưới input password, căn phải |
| `btn-signin` | Button | Submit | "Sign in" | Nút chính, màu xanh olive/xám đậm |

#### 2.2.3. Phân tích UX

| Khía cạnh | Chi tiết |
|-----------|---------|
| **Visual Hierarchy** | Title "Sign in" lớn nhất → Social buttons → Form inputs → CTA button |
| **Color Scheme** | Nền xám nhạt, card trắng, CTA màu olive (#6B7F4E hoặc tương tự) |
| **Typography** | Font sans-serif hiện đại (Inter/Roboto), trọng lượng đa dạng |
| **Spacing** | Khoảng cách đồng đều giữa các elements, padding đủ cho card |
| **Accessibility** | Labels rõ ràng cho mọi input, contrast ratio đạt WCAG AA |
| **Micro-interactions** | Hover effect trên buttons, focus state trên inputs |
| **Error States** | Hiển thị inline dưới input tương ứng, text đỏ + icon cảnh báo |

### 2.3. Luồng nghiệp vụ chi tiết — Sign In

#### 2.3.1. Đăng nhập bằng tài khoản

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant BE as Backend API
    participant DB as Database

    U->>FE: Nhập username/email + password
    U->>FE: Nhấn "Sign in"
    FE->>FE: Client-side validation
    alt Validation thất bại
        FE-->>U: Hiển thị lỗi validation
    else Validation thành công
        FE->>BE: POST /api/auth/login {username, password}
        BE->>DB: Tìm user theo username/email
        alt User không tồn tại
            BE-->>FE: 401 - Invalid credentials
            FE-->>U: "Username or password is incorrect"
        else User tồn tại
            BE->>BE: So sánh password hash
            alt Password sai
                BE->>BE: Tăng failed_attempts
                alt failed_attempts >= 5
                    BE->>DB: Lock account 15 phút
                    BE-->>FE: 423 - Account locked
                    FE-->>U: "Account locked. Try again after 15 minutes"
                else failed_attempts < 5
                    BE-->>FE: 401 - Invalid credentials
                    FE-->>U: "Username or password is incorrect"
                end
            else Password đúng
                BE->>BE: Reset failed_attempts = 0
                BE->>BE: Tạo JWT token (access + refresh)
                BE-->>FE: 200 - {accessToken, refreshToken, user}
                FE->>FE: Lưu token vào localStorage/cookie
                FE-->>U: Redirect → Dashboard
            end
        end
    end
```

#### 2.3.2. Đăng nhập bằng Social (OAuth 2.0)

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant OAuth as OAuth Provider
    participant BE as Backend API

    U->>FE: Nhấn "Sign in with Google/Facebook/Instagram"
    FE->>OAuth: Redirect sang OAuth consent screen
    OAuth-->>U: Hiển thị yêu cầu xác nhận
    U->>OAuth: Cho phép truy cập
    OAuth-->>FE: Redirect callback với authorization_code
    FE->>BE: POST /api/auth/social-login {provider, code}
    BE->>OAuth: Đổi code lấy access_token
    OAuth-->>BE: {access_token, user_info}
    BE->>BE: Tìm/tạo user trong DB
    BE->>BE: Tạo JWT token
    BE-->>FE: 200 - {accessToken, refreshToken, user}
    FE-->>U: Redirect → Dashboard
```

#### 2.3.3. Forgot Password

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant BE as Backend API

    U->>FE: Nhấn "Forgot Password"
    FE-->>U: Hiển thị form nhập email
    U->>FE: Nhập email → Submit
    FE->>BE: POST /api/auth/forgot-password {email}
    BE->>BE: Tạo reset token (hết hạn 30 phút)
    BE->>BE: Gửi email chứa link reset
    BE-->>FE: 200 - "Reset email sent"
    FE-->>U: "Check your email for reset instructions"
```

### 2.4. Validation — Màn hình Sign In

| Field | Rule ID | Quy tắc | Error Message | Loại |
|-------|---------|---------|---------------|------|
| Username/Email | `SI-V01` | Bắt buộc nhập | "Username or email is required" | Client + Server |
| Username/Email | `SI-V02` | Tối thiểu 3 ký tự | "Must be at least 3 characters" | Client |
| Username/Email | `SI-V03` | Tối đa 255 ký tự | "Must not exceed 255 characters" | Client |
| Username/Email | `SI-V04` | Nếu chứa `@`, phải đúng format email (RFC 5322) | "Please enter a valid email address" | Client |
| Username/Email | `SI-V05` | Không chứa ký tự đặc biệt ngoại trừ `@`, `.`, `_`, `-` | "Contains invalid characters" | Client |
| Password | `SI-V06` | Bắt buộc nhập | "Password is required" | Client + Server |
| Password | `SI-V07` | Tối thiểu 8 ký tự | "Password must be at least 8 characters" | Client |
| Password | `SI-V08` | Tối đa 128 ký tự | "Password must not exceed 128 characters" | Client |

> [!IMPORTANT]
> **Bảo mật:** Khi đăng nhập thất bại, KHÔNG phân biệt lỗi "username không tồn tại" hay "sai password" — luôn trả về message chung: **"Username or password is incorrect"** để tránh enumeration attack.

### 2.5. Business Rules — Sign In

| Rule ID | Mô tả | Chi tiết |
|---------|-------|----------|
| `SI-BR01` | Khóa tài khoản sau N lần sai | Sau 5 lần nhập sai password liên tiếp, khóa tài khoản 15 phút |
| `SI-BR02` | Reset counter khi đăng nhập thành công | `failed_attempts` được reset về 0 khi đăng nhập đúng |
| `SI-BR03` | Thời gian hết hạn token | Access token: 15 phút, Refresh token: 7 ngày |
| `SI-BR04` | Nhớ phiên đăng nhập | Nếu có "Remember me", refresh token: 30 ngày |
| `SI-BR05` | Giới hạn request | Rate limiting: tối đa 10 request/phút cho mỗi IP |
| `SI-BR06` | Social login auto-link | Nếu email từ OAuth trùng khớp user hiện tại, tự động liên kết |

---

## 3. Màn Hình 2: Sign Up (Register)

### 3.1. Mô tả nghiệp vụ

Màn hình cho phép người dùng tạo tài khoản mới. Sau khi đăng ký thành công, hệ thống gửi email xác thực và chuyển về màn hình Sign In.

### 3.2. Phân tích UI/UX

#### 3.2.1. Layout

> [!NOTE]
> Layout tương tự màn hình Sign In: Hero Image bên trái + Form Panel bên phải, giữ tính nhất quán thiết kế.

#### 3.2.2. Các thành phần UI chi tiết

| ID | Element | Type | Label / Placeholder | Ghi chú |
|----|---------|------|---------------------|---------|
| `txt-signup-title` | Text | Heading (H1) | "Create Account" | Tiêu đề chính |
| `lnk-signin` | Link | Text link | "Already have an account? **Sign in**" | Chuyển về màn Sign In |
| `btn-google-reg` | Button | Social register | "Sign up with Google" | Đăng ký bằng Google |
| `btn-facebook-reg` | Button | Social register (icon) | — | Icon Facebook |
| `btn-instagram-reg` | Button | Social register (icon) | — | Icon Instagram |
| `lbl-fullname` | Label | Text | "Full Name" | Label input |
| `inp-fullname` | Input | Text | "Enter your full name" | — |
| `lbl-email` | Label | Text | "Email Address" | Label input |
| `inp-email` | Input | Email | "Enter your email address" | — |
| `lbl-password-reg` | Label | Text | "Password" | Label input |
| `inp-password-reg` | Input | Password | "Create a password" | Kèm toggle show/hide |
| `lbl-confirm-password` | Label | Text | "Confirm Password" | Label input |
| `inp-confirm-password` | Input | Password | "Confirm your password" | — |
| `chk-terms` | Checkbox | Checkbox | "I agree to the **Terms of Service** and **Privacy Policy**" | Bắt buộc tick |
| `btn-signup` | Button | Submit | "Create Account" | Nút chính, cùng style với Sign In |

#### 3.2.3. Phân tích UX

| Khía cạnh | Chi tiết |
|-----------|---------|
| **Consistency** | Giữ nguyên layout, color scheme, typography với màn Sign In |
| **Progressive Disclosure** | Password strength indicator hiện khi user bắt đầu nhập password |
| **Inline Validation** | Validate realtime khi user rời khỏi field (onBlur) |
| **Success Feedback** | Animation check ✓ xanh khi field hợp lệ |
| **Password Strength** | Thanh strength bar: Weak (đỏ) → Fair (cam) → Good (vàng) → Strong (xanh) |
| **Error Prevention** | Nút "Create Account" disabled cho đến khi tất cả fields hợp lệ |

### 3.3. Luồng nghiệp vụ chi tiết — Sign Up

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Frontend
    participant BE as Backend API
    participant DB as Database
    participant Mail as Email Service

    U->>FE: Nhập thông tin đăng ký
    U->>FE: Tick đồng ý Terms & Privacy
    U->>FE: Nhấn "Create Account"
    FE->>FE: Client-side validation (tất cả fields)
    alt Validation thất bại
        FE-->>U: Hiển thị lỗi inline các fields
    else Validation thành công
        FE->>BE: POST /api/auth/register {fullName, email, password}
        BE->>BE: Server-side validation
        BE->>DB: Kiểm tra email đã tồn tại?
        alt Email đã tồn tại
            BE-->>FE: 409 - "Email already registered"
            FE-->>U: Hiển thị lỗi tại field email
        else Email chưa tồn tại
            BE->>BE: Hash password (bcrypt, cost=12)
            BE->>DB: INSERT user (status=PENDING)
            BE->>BE: Tạo verification token (hết hạn 24h)
            BE->>Mail: Gửi email xác thực
            BE-->>FE: 201 - "Registration successful"
            FE-->>U: Hiển thị thông báo "Check your email"
            FE-->>U: Redirect → Sign In (sau 3 giây)
        end
    end
```

### 3.4. Validation — Màn hình Sign Up

| Field | Rule ID | Quy tắc | Error Message | Loại |
|-------|---------|---------|---------------|------|
| Full Name | `SU-V01` | Bắt buộc nhập | "Full name is required" | Client + Server |
| Full Name | `SU-V02` | Tối thiểu 2 ký tự | "Name must be at least 2 characters" | Client |
| Full Name | `SU-V03` | Tối đa 100 ký tự | "Name must not exceed 100 characters" | Client |
| Full Name | `SU-V04` | Chỉ chấp nhận chữ cái, khoảng trắng, dấu `-` | "Name contains invalid characters" | Client |
| Full Name | `SU-V05` | Không chứa số | "Name should not contain numbers" | Client |
| Email | `SU-V06` | Bắt buộc nhập | "Email is required" | Client + Server |
| Email | `SU-V07` | Đúng format email (RFC 5322) | "Please enter a valid email address" | Client + Server |
| Email | `SU-V08` | Tối đa 255 ký tự | "Email must not exceed 255 characters" | Client |
| Email | `SU-V09` | Chưa được đăng ký trong hệ thống | "This email is already registered" | Server |
| Email | `SU-V10` | Không chấp nhận email dùng một lần (disposable) | "Disposable email addresses are not allowed" | Server |
| Password | `SU-V11` | Bắt buộc nhập | "Password is required" | Client + Server |
| Password | `SU-V12` | Tối thiểu 8 ký tự | "Password must be at least 8 characters" | Client |
| Password | `SU-V13` | Tối đa 128 ký tự | "Password must not exceed 128 characters" | Client |
| Password | `SU-V14` | Chứa ít nhất 1 chữ hoa | "Must contain at least one uppercase letter" | Client |
| Password | `SU-V15` | Chứa ít nhất 1 chữ thường | "Must contain at least one lowercase letter" | Client |
| Password | `SU-V16` | Chứa ít nhất 1 số | "Must contain at least one number" | Client |
| Password | `SU-V17` | Chứa ít nhất 1 ký tự đặc biệt (`!@#$%^&*`) | "Must contain at least one special character" | Client |
| Password | `SU-V18` | Không chứa khoảng trắng | "Password must not contain spaces" | Client |
| Password | `SU-V19` | Không trùng username/email | "Password must not be same as username or email" | Client |
| Confirm Password | `SU-V20` | Bắt buộc nhập | "Please confirm your password" | Client |
| Confirm Password | `SU-V21` | Phải khớp với Password | "Passwords do not match" | Client |
| Terms Checkbox | `SU-V22` | Bắt buộc tick | "You must agree to the Terms of Service" | Client |

### 3.5. Password Strength Indicator

| Level | Điều kiện | Màu | Label |
|-------|-----------|-----|-------|
| **Weak** | < 8 ký tự HOẶC chỉ chứa 1 loại ký tự | 🔴 Đỏ `#E53E3E` | "Weak" |
| **Fair** | ≥ 8 ký tự + 2 loại ký tự | 🟠 Cam `#DD6B20` | "Fair" |
| **Good** | ≥ 8 ký tự + 3 loại ký tự | 🟡 Vàng `#D69E2E` | "Good" |
| **Strong** | ≥ 12 ký tự + 4 loại ký tự | 🟢 Xanh `#38A169` | "Strong" |

### 3.6. Business Rules — Sign Up

| Rule ID | Mô tả | Chi tiết |
|---------|-------|----------|
| `SU-BR01` | Email xác thực bắt buộc | Tài khoản ở trạng thái PENDING cho đến khi xác thực email |
| `SU-BR02` | Token xác thực hết hạn | Verification token hết hạn sau 24 giờ, cho phép gửi lại |
| `SU-BR03` | Giới hạn gửi lại email | Tối đa 3 lần gửi lại email xác thực / giờ |
| `SU-BR04` | Mã hóa password | Sử dụng bcrypt với cost factor = 12 |
| `SU-BR05` | Social sign-up | Nếu đăng ký bằng OAuth, bỏ qua password, email tự động verified |
| `SU-BR06` | Rate limiting | Tối đa 5 request đăng ký / IP / giờ |
| `SU-BR07` | Xóa tài khoản chưa verify | Tài khoản PENDING quá 7 ngày sẽ tự động bị xóa |

---

## 4. Quy Tắc Validation Chung

### 4.1. Nguyên tắc xử lý validation

| Nguyên tắc | Mô tả |
|------------|-------|
| **Client-first** | Validate ở client trước khi gửi request lên server |
| **Server-always** | Server LUÔN validate lại tất cả, không tin client |
| **Inline errors** | Hiển thị lỗi ngay dưới field tương ứng, không dùng alert/popup |
| **Real-time feedback** | Validate khi user blur ra khỏi field (onBlur event) |
| **Debounce** | Debounce 300ms cho validation cần gọi API (vd: check email trùng) |
| **First error focus** | Khi submit, tự động focus vào field lỗi đầu tiên |

### 4.2. Error Display Standards

```
┌─────────────────────────────────────────┐
│  Enter your email address               │
│ ┌─────────────────────────────────────┐ │
│ │ invalid-email                    ⚠️ │ │
│ └─────────────────────────────────────┘ │
│ ❌ Please enter a valid email address   │
└─────────────────────────────────────────┘
```

| State | Border Color | Icon | Text Color |
|-------|-------------|------|------------|
| Default | `#E2E8F0` | — | — |
| Focus | `#4299E1` (blue) | — | — |
| Valid | `#38A169` (green) | ✓ | — |
| Error | `#E53E3E` (red) | ⚠️ | `#E53E3E` |

### 4.3. Sanitization Rules

| Rule | Mô tả |
|------|--------|
| Trim whitespace | Xóa khoảng trắng đầu/cuối cho tất cả fields (trừ password) |
| HTML encode | Encode ký tự đặc biệt HTML (`<`, `>`, `&`, `"`, `'`) |
| SQL injection prevention | Sử dụng parameterized queries, KHÔNG concat string |
| XSS prevention | Escape output khi render user data |

---

## 5. Unit Test Specification

### 5.1. Màn hình Sign In — Test Cases

#### 5.1.1. UI Rendering Tests

| Test ID | Mô tả | Expected Result |
|---------|--------|-----------------|
| `SI-UI-01` | Render đầy đủ các elements | Tất cả elements trong bảng UI component đều hiển thị |
| `SI-UI-02` | Logo hiển thị đúng vị trí | Logo ở góc trên bên trái |
| `SI-UI-03` | Password input mặc định ẩn | `type="password"` |
| `SI-UI-04` | Nút Sign In có style đúng | Background olive, text trắng, bo góc |
| `SI-UI-05` | Link "Sign up" hoạt động | Click → chuyển sang màn Sign Up |
| `SI-UI-06` | Link "Forgot Password" hoạt động | Click → chuyển sang màn Forgot Password |
| `SI-UI-07` | Social buttons hiển thị đúng icon | Google (text + icon), Facebook (icon), Instagram (icon) |
| `SI-UI-08` | Responsive mobile | < 768px: ẩn hero image, form full width |

#### 5.1.2. Validation Tests

| Test ID | Rule Ref | Input | Expected Result |
|---------|----------|-------|-----------------|
| `SI-VT-01` | SI-V01 | Username = "" (rỗng) | Error: "Username or email is required" |
| `SI-VT-02` | SI-V02 | Username = "ab" | Error: "Must be at least 3 characters" |
| `SI-VT-03` | SI-V03 | Username = "a" × 256 | Error: "Must not exceed 255 characters" |
| `SI-VT-04` | SI-V04 | Username = "user@" | Error: "Please enter a valid email address" |
| `SI-VT-05` | SI-V04 | Username = "user@example.com" | Validation pass ✓ |
| `SI-VT-06` | SI-V04 | Username = "john_doe" | Validation pass ✓ (username mode) |
| `SI-VT-07` | SI-V05 | Username = "user<script>" | Error: "Contains invalid characters" |
| `SI-VT-08` | SI-V06 | Password = "" (rỗng) | Error: "Password is required" |
| `SI-VT-09` | SI-V07 | Password = "1234567" | Error: "Password must be at least 8 characters" |
| `SI-VT-10` | SI-V08 | Password = "a" × 129 | Error: "Password must not exceed 128 characters" |
| `SI-VT-11` | — | Cả 2 fields hợp lệ | Form submit thành công |

#### 5.1.3. Authentication Logic Tests

| Test ID | Mô tả | Input | Expected Result |
|---------|--------|-------|-----------------|
| `SI-AT-01` | Đăng nhập thành công | Valid credentials | 200, JWT returned, redirect to Dashboard |
| `SI-AT-02` | Sai password | Valid user, wrong pass | 401, "Username or password is incorrect" |
| `SI-AT-03` | User không tồn tại | Non-existent user | 401, "Username or password is incorrect" |
| `SI-AT-04` | Account bị lock | User bị lock | 423, "Account locked. Try again after 15 minutes" |
| `SI-AT-05` | Lock sau 5 lần sai | 5 lần nhập sai liên tiếp | Lần 5: account bị lock |
| `SI-AT-06` | Reset counter sau login đúng | 3 lần sai → 1 lần đúng | `failed_attempts` = 0 |
| `SI-AT-07` | Token có thời hạn đúng | Login thành công | Access token expires in 15 min |
| `SI-AT-08` | Rate limiting | 11 requests/phút | Request thứ 11: 429 Too Many Requests |
| `SI-AT-09` | Social login Google | Valid Google OAuth code | 200, user created/linked, JWT returned |
| `SI-AT-10` | Social login - email trùng | OAuth email = existing user | Auto-link account, login success |

#### 5.1.4. Security Tests

| Test ID | Mô tả | Expected Result |
|---------|--------|-----------------|
| `SI-ST-01` | SQL injection trong username | Input bị sanitize, không lỗi SQL |
| `SI-ST-02` | XSS trong username | Input bị encode, không execute script |
| `SI-ST-03` | Brute force protection | Lock account sau 5 lần sai |
| `SI-ST-04` | Password không log ra console/server | Password KHÔNG xuất hiện trong log |
| `SI-ST-05` | HTTPS bắt buộc | HTTP request bị redirect sang HTTPS |
| `SI-ST-06` | CSRF protection | Request không có CSRF token → 403 |

---

### 5.2. Màn hình Sign Up — Test Cases

#### 5.2.1. UI Rendering Tests

| Test ID | Mô tả | Expected Result |
|---------|--------|-----------------|
| `SU-UI-01` | Render đầy đủ form Sign Up | Tất cả fields: fullname, email, password, confirm, terms |
| `SU-UI-02` | Link "Sign in" hoạt động | Click → chuyển về màn Sign In |
| `SU-UI-03` | Password toggle show/hide | Click icon → chuyển type password ↔ text |
| `SU-UI-04` | Password strength indicator | Hiện thanh strength khi bắt đầu nhập password |
| `SU-UI-05` | Nút "Create Account" disabled ban đầu | Button disabled khi form chưa đầy đủ |
| `SU-UI-06` | Terms & Privacy links | Click → mở trang Terms/Privacy tương ứng |
| `SU-UI-07` | Responsive mobile | < 768px: ẩn hero image, form full width |

#### 5.2.2. Validation Tests

| Test ID | Rule Ref | Input | Expected Result |
|---------|----------|-------|-----------------|
| `SU-VT-01` | SU-V01 | Full Name = "" | Error: "Full name is required" |
| `SU-VT-02` | SU-V02 | Full Name = "A" | Error: "Name must be at least 2 characters" |
| `SU-VT-03` | SU-V03 | Full Name = "a" × 101 | Error: "Name must not exceed 100 characters" |
| `SU-VT-04` | SU-V04 | Full Name = "John@Doe" | Error: "Name contains invalid characters" |
| `SU-VT-05` | SU-V05 | Full Name = "John123" | Error: "Name should not contain numbers" |
| `SU-VT-06` | SU-V04 | Full Name = "Nguyễn Văn A" | Validation pass ✓ (hỗ trợ Unicode) |
| `SU-VT-07` | SU-V06 | Email = "" | Error: "Email is required" |
| `SU-VT-08` | SU-V07 | Email = "notanemail" | Error: "Please enter a valid email address" |
| `SU-VT-09` | SU-V07 | Email = "user@example.com" | Validation pass ✓ |
| `SU-VT-10` | SU-V09 | Email = existing email | Error: "This email is already registered" |
| `SU-VT-11` | SU-V10 | Email = "test@tempmail.com" | Error: "Disposable email addresses are not allowed" |
| `SU-VT-12` | SU-V11 | Password = "" | Error: "Password is required" |
| `SU-VT-13` | SU-V12 | Password = "Ab1!xyz" (7 ký tự) | Error: "Password must be at least 8 characters" |
| `SU-VT-14` | SU-V14 | Password = "abcd1234!" | Error: "Must contain at least one uppercase letter" |
| `SU-VT-15` | SU-V15 | Password = "ABCD1234!" | Error: "Must contain at least one lowercase letter" |
| `SU-VT-16` | SU-V16 | Password = "AbcdEfgh!" | Error: "Must contain at least one number" |
| `SU-VT-17` | SU-V17 | Password = "Abcd1234" | Error: "Must contain at least one special character" |
| `SU-VT-18` | SU-V18 | Password = "Ab 1234!" | Error: "Password must not contain spaces" |
| `SU-VT-19` | SU-V19 | Password = email value | Error: "Password must not be same as username or email" |
| `SU-VT-20` | — | Password = "Strong@Pass1" | Validation pass ✓ |
| `SU-VT-21` | SU-V20 | Confirm = "" | Error: "Please confirm your password" |
| `SU-VT-22` | SU-V21 | Confirm ≠ Password | Error: "Passwords do not match" |
| `SU-VT-23` | SU-V21 | Confirm = Password | Validation pass ✓ |
| `SU-VT-24` | SU-V22 | Terms checkbox unchecked | Error: "You must agree to the Terms of Service" |

#### 5.2.3. Password Strength Tests

| Test ID | Input | Expected Strength |
|---------|-------|-------------------|
| `SU-PS-01` | "abc" | Weak (< 8 chars) |
| `SU-PS-02` | "abcdefgh" | Weak (1 loại ký tự) |
| `SU-PS-03` | "Abcdefgh" | Fair (2 loại: upper + lower) |
| `SU-PS-04` | "Abcdef1!" | Good (4 loại nhưng 8 chars) |
| `SU-PS-05` | "MyStr0ng!Pass" | Strong (≥ 12 chars + 4 loại) |

#### 5.2.4. Registration Logic Tests

| Test ID | Mô tả | Input | Expected Result |
|---------|--------|-------|-----------------|
| `SU-RT-01` | Đăng ký thành công | All valid fields | 201, user created (PENDING), email sent |
| `SU-RT-02` | Email trùng | Existing email | 409, "Email already registered" |
| `SU-RT-03` | Disposable email | Temp email domain | 400, "Disposable email not allowed" |
| `SU-RT-04` | Password được hash | Đăng ký xong | DB chứa bcrypt hash, không phải plain text |
| `SU-RT-05` | Verification email gửi đi | Đăng ký thành công | Email service được gọi với đúng params |
| `SU-RT-06` | Rate limiting | 6 đăng ký / IP / giờ | Request thứ 6: 429 Too Many Requests |
| `SU-RT-07` | Social sign-up | Valid Google OAuth | User created, email auto-verified, no password |
| `SU-RT-08` | Verification token | Đăng ký thành công | Token hết hạn trong 24 giờ |
| `SU-RT-09` | Auto-cleanup | Account PENDING > 7 ngày | Account tự động bị xóa |

#### 5.2.5. Security Tests

| Test ID | Mô tả | Expected Result |
|---------|--------|-----------------|
| `SU-ST-01` | SQL injection trong fields | Input bị sanitize |
| `SU-ST-02` | XSS trong full name | Input bị encode |
| `SU-ST-03` | Password hash algorithm | Sử dụng bcrypt cost=12 |
| `SU-ST-04` | Confirm password không lưu DB | Chỉ lưu password hash, không lưu confirm |
| `SU-ST-05` | HTTPS enforcement | HTTP → redirect HTTPS |

---

## 6. Phụ Lục

### 6.1. API Endpoints Summary

| Method | Endpoint | Mô tả | Request Body | Response |
|--------|----------|--------|-------------|----------|
| `POST` | `/api/auth/login` | Đăng nhập | `{username, password}` | `{accessToken, refreshToken, user}` |
| `POST` | `/api/auth/register` | Đăng ký | `{fullName, email, password}` | `{message, userId}` |
| `POST` | `/api/auth/social-login` | Social login | `{provider, code}` | `{accessToken, refreshToken, user}` |
| `POST` | `/api/auth/forgot-password` | Quên mật khẩu | `{email}` | `{message}` |
| `POST` | `/api/auth/verify-email` | Xác thực email | `{token}` | `{message}` |
| `POST` | `/api/auth/resend-verification` | Gửi lại email | `{email}` | `{message}` |
| `POST` | `/api/auth/refresh-token` | Làm mới token | `{refreshToken}` | `{accessToken}` |

### 6.2. HTTP Status Codes

| Code | Ý nghĩa | Sử dụng khi |
|------|---------|-------------|
| `200` | OK | Login/Social login thành công |
| `201` | Created | Đăng ký thành công |
| `400` | Bad Request | Validation thất bại |
| `401` | Unauthorized | Sai credentials |
| `403` | Forbidden | Thiếu CSRF token |
| `409` | Conflict | Email đã tồn tại |
| `423` | Locked | Account bị khóa |
| `429` | Too Many Requests | Rate limit exceeded |
| `500` | Internal Server Error | Lỗi server |

### 6.3. Data Model

```mermaid
erDiagram
    USER {
        uuid id PK
        string full_name
        string email UK
        string username UK
        string password_hash
        enum status "PENDING | ACTIVE | LOCKED | DISABLED"
        int failed_attempts
        datetime locked_until
        datetime email_verified_at
        datetime created_at
        datetime updated_at
    }

    SOCIAL_ACCOUNT {
        uuid id PK
        uuid user_id FK
        enum provider "GOOGLE | FACEBOOK | INSTAGRAM"
        string provider_user_id
        string provider_email
        datetime created_at
    }

    VERIFICATION_TOKEN {
        uuid id PK
        uuid user_id FK
        string token UK
        enum type "EMAIL_VERIFY | PASSWORD_RESET"
        datetime expires_at
        datetime used_at
        datetime created_at
    }

    USER ||--o{ SOCIAL_ACCOUNT : "has"
    USER ||--o{ VERIFICATION_TOKEN : "has"
```

### 6.4. Test Coverage Target

| Category | Target Coverage |
|----------|----------------|
| UI Rendering | ≥ 90% |
| Validation Logic | 100% |
| Authentication Logic | ≥ 95% |
| Security | ≥ 95% |
| Integration | ≥ 85% |

---

> [!CAUTION]
> Tài liệu này cần được review và cập nhật khi có thay đổi nghiệp vụ. Mọi thay đổi về validation rules hoặc business rules cần được phản ánh đồng thời trong cả tài liệu và source code.
