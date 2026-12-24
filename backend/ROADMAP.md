# Roadmap backend e-commerce

Các tính năng còn thiếu, cách làm và công nghệ cho từng phần, để tự code theo.
Code trong file này là **đoạn mẫu cho chỗ khó**; phần còn lại bạn tự viết.

Cỡ việc: **S** = một file hoặc vài hàm, **M** = một module, **L** = nhiều module, có giao dịch hoặc bất đồng bộ.

## 1. Hiện trạng

| Phần | Trạng thái |
|---|---|
| Đăng ký, đăng nhập, `/me` | Có |
| Category, Product | Chỉ có tạo và danh sách; thiếu chi tiết, sửa, xóa |
| Phân quyền | Có hằng `RoleAdmin`/`RoleUser` nhưng chưa dùng ở đâu |
| Orders, OrdersItem | Có model và bảng; chưa có service, handler, route |
| Tồn kho, giỏ hàng, thanh toán, địa chỉ | Chưa có |
| Test | Chỉ có `pkg/token` |

## 2. Thứ tự làm

| # | Tính năng | Cỡ | Cần xong trước | Go/khái niệm học được |
|---|---|---|---|---|
| 0 | Sửa lỗi nền | S | - | GORM query, `errors.Is`, pointer |
| 1 | Migration và kiểu tiền | M | 0 | `embed`, SQL DDL |
| 2 | Phân quyền admin | S | 0 | Closure, variadic, middleware |
| 3 | CRUD product/category, tồn kho | M | 1, 2 | DTO, con trỏ cho PATCH |
| 4 | Giỏ hàng | M | 3 | Upsert, khóa chính kép |
| 5 | Địa chỉ giao hàng | S | 1 | CRUD theo chủ sở hữu |
| 6 | **Đặt hàng** | L | 4, 5 | Transaction, interface, map |
| 7 | Thanh toán | L | 6 | HMAC, webhook, interface |
| 8 | Hủy đơn quá hạn | M | 6 | Goroutine, ticker, `select`, context |
| 9 | Refresh token, đăng xuất | M | 1 | `crypto/rand`, hash |
| 10 | Email và outbox | M | 6 | Worker, `SKIP LOCKED` |
| 11 | Tìm kiếm, lọc, cache | M | 3 | Index, Redis |
| 12 | Upload ảnh | M | 2 | `io.Reader`, presigned URL |
| 13 | Mã giảm giá, đánh giá | M | 6 | Ràng buộc nghiệp vụ |
| 14 | Vận hành | M | dần dần | `slog`, metrics, CI |

Mốc quan trọng nhất là **0 → 6**: xong là có một hệ thống bán hàng chạy được. Viết test ngay trong từng bước, đừng để dồn đến cuối.

## 3. Quy ước chung

- Giữ luồng `handler → service → repository`. Handler chỉ đọc request và trả response; luật nghiệp vụ nằm ở service.
- Khởi tạo trong `internal/di/container.go`, khai báo route trong `internal/routes/<tên>.go`.
- Mọi hàm repository nhận `ctx context.Context` và gọi `r.DB.WithContext(ctx)`.
- **Không bind JSON thẳng vào model.** Tạo struct request riêng, nếu không client gửi được cả `id`, `created_at`.
- Lấy user từ `middleware.UserID(c)`, không bao giờ lấy `user_id` từ body.
- Lỗi 500: log chi tiết bằng `slog`, trả cho client thông báo chung. Hiện nhiều handler trả `err.Error()`, làm lộ thông tin SQL.

Khai báo lỗi nghiệp vụ bằng biến để so sánh được:

```go
var ErrOutOfStock = errors.New("sản phẩm không đủ hàng")

// repository/service: bọc thêm ngữ cảnh
return fmt.Errorf("product %d: %w", productID, ErrOutOfStock)

// handler: vẫn nhận ra lỗi gốc
if errors.Is(err, ErrOutOfStock) { /* trả 409 */ }
```

`pkg/base/repository.go` đang tạo `errors.New(constants.ErrNotFound)` mới ở mỗi lần gọi nên `errors.Is` không bao giờ khớp. Đổi thành một biến `base.ErrNotFound` dùng chung.

---

## Bước 0: Sửa lỗi nền (S)

| Lỗi | Ở đâu | Cách sửa |
|---|---|---|
| `total` bằng 0 từ trang 2 | `product/repository.go`, `category/repositories.go` | `Count` **trước** `Limit/Offset` |
| Thứ tự phân trang không ổn định | Như trên | Thêm `Order("id DESC")` |
| Danh sách không dùng `ctx` | Như trên | Truyền `ctx` từ handler xuống |
| Còn sót `.Debug()` | `product/repository.go` | Xóa |
| Tìm kiếm phân biệt hoa thường | Như trên | `ILIKE`, chỉ thêm khi từ khóa khác rỗng |
| User đăng ký có `role` rỗng | `auth/service.go` | Gán `constants.RoleUser` |
| Repository dùng khóa `int`, model dùng `uuid.UUID` | `orders/repository.go` | Đổi sang `uuid.UUID` |
| UUID không có nơi sinh giá trị | `orders`, `orders_item` | Hook `BeforeCreate` gọi `uuid.New()` |
| File seed dùng `text[]`, model dùng `jsonb` cho `image_url` | `fptshop_products.sql` | Thống nhất một kiểu, xử lý ở bước 1 |

```go
var total int64
if err := query.Count(&total).Error; err != nil {
	return nil, 0, err
}
err := query.Order("id DESC").Limit(limit).Offset((page - 1) * limit).Find(&products).Error
```

**Vì sao lỗi:** `query` dùng chung một `Statement`, nên `Limit/Offset` gọi trước vẫn còn khi `Count` chạy. `COUNT(*)` chỉ trả một dòng, `OFFSET 10` bỏ qua luôn dòng đó.

**Xong khi:** trang 1 và trang 2 trả cùng một `total`; đăng ký mới có `role = "user"`.

## Bước 1: Migration và kiểu tiền (M)

**Công nghệ:** `pressly/goose` với file SQL, thay cho `AutoMigrate`. `AutoMigrate` không xóa cột, không chuyển đổi dữ liệu và không quay lui được.

1. Tạo `internal/database/migrations/00001_init.sql` đúng với schema hiện tại. Database đang có dữ liệu nên dùng `CREATE TABLE IF NOT EXISTS`.
2. Nhúng bằng `//go:embed migrations/*.sql` để binary tự chứa file.
3. Migration tiếp theo đổi tiền sang `bigint`:

```sql
-- +goose Up
ALTER TABLE products ALTER COLUMN price TYPE bigint USING round(price)::bigint;
ALTER TABLE products ADD CONSTRAINT products_price_check CHECK (price >= 0);
CREATE INDEX idx_products_category_id ON products (category_id);
```

Trong Go, đổi `Price float64` thành `int64`. VND không có phần lẻ, còn `float64` gây sai số khi cộng tiền. JSON vẫn là số nên web không bị ảnh hưởng.

**Bẫy:** backup bằng `pg_dump` trước khi chạy trên dữ liệu thật. Kiểm tra category mồ côi trước khi thêm khóa ngoại. Tag `foreignKey` đang đặt trên `CategoryID` không tạo ra khóa ngoại nào.

**Xong khi:** chạy được từ database trống và từ database hiện tại.

## Bước 2: Phân quyền admin (S)

Hiện **mọi user đã đăng nhập đều tạo được sản phẩm**, vì route chỉ có `RequireAuth`.

```go
// RoleFinder do middleware khai báo để không import module user (tránh vòng lặp import).
type RoleFinder func(ctx context.Context, userID uint) (constants.Role, error)

func RequireRole(find RoleFinder, allowed ...constants.Role) gin.HandlerFunc {
	return func(c *gin.Context) {
		role, err := find(c.Request.Context(), UserID(c))
		if err != nil || !slices.Contains(allowed, role) {
			c.AbortWithStatusJSON(http.StatusForbidden, response.BaseResponse{
				Status: http.StatusForbidden, Message: "Bạn không có quyền",
			})
			return
		}
		c.Next()
	}
}
```

- Đọc role từ database: thu hồi quyền có hiệu lực ngay. Nhét role vào JWT nhanh hơn nhưng quyền cũ còn sống đến khi token hết hạn.
- Tạo admin đầu tiên bằng SQL hoặc lệnh CLI riêng. Không nhận `role` từ API đăng ký.
- `401` là chưa đăng nhập, `403` là đã đăng nhập nhưng thiếu quyền.

**Xong khi:** có table-driven test cho ba trường hợp: không token (401), user (403), admin (được phép).

## Bước 3: CRUD sản phẩm và tồn kho (M)

| Method | Đường dẫn | Quyền |
|---|---|---|
| GET | `/api/v1/product/:id` | Công khai |
| PATCH, DELETE | `/api/v1/product/:id` | Admin |
| POST | `/api/v1/product/:id/stock` | Admin |
| GET, PATCH, DELETE | `/api/v1/category/:id` | Như product |

PATCH dùng con trỏ để phân biệt "không gửi" với "gửi giá trị 0":

```go
type updateProductRequest struct {
	Name  *string `json:"name" binding:"omitempty,min=1,max=255"`
	Price *int64  `json:"price" binding:"omitempty,min=0"`
}

fields := map[string]any{}
if req.Price != nil {
	fields["price"] = *req.Price
}
```

Sau đó gọi `UpdateFields` đã có sẵn trong `pkg/base`.

**Tồn kho:** thêm `stock int NOT NULL DEFAULT 0 CHECK (stock >= 0)` và bảng nhật ký:

```text
stock_movements(id, product_id, delta, reason, order_id NULL, created_by NULL, created_at)
```

Sản phẩm cũ sẽ có `stock = 0`, nên cần script nhập số lượng ban đầu. Mỗi lần đổi `stock` phải ghi `stock_movements` trong cùng transaction.

**Để sau:** biến thể (màu, dung lượng) nên là bảng `product_variants` có SKU, giá và tồn kho riêng. Nếu chắc chắn bán hàng nhiều biến thể, hãy làm ngay ở bước này, vì giỏ hàng và đơn hàng sẽ tham chiếu `variant_id`.

## Bước 4: Giỏ hàng (M)

Web đang giữ giỏ trong localStorage. Backend cần lưu để đồng bộ giữa các thiết bị.

```text
cart_items(user_id, product_id, quantity CHECK > 0, created_at, updated_at)
PRIMARY KEY (user_id, product_id)
```

API: `GET /cart`, `POST /cart/items`, `PATCH /cart/items/:productId`, `DELETE /cart/items/:productId`, `POST /cart/merge` (gộp giỏ localStorage sau khi đăng nhập).

```go
err := r.DB.WithContext(ctx).Clauses(clause.OnConflict{
	Columns: []clause.Column{{Name: "user_id"}, {Name: "product_id"}},
	DoUpdates: clause.Assignments(map[string]any{
		"quantity":   gorm.Expr("cart_items.quantity + EXCLUDED.quantity"),
		"updated_at": time.Now(),
	}),
}).Create(&item).Error
```

**Quyết định:** không lưu giá trong giỏ. `GET /cart` JOIN `products` để luôn lấy giá mới. Giỏ hàng không giữ tồn kho.

**Xong khi:** hai request thêm cùng sản phẩm chạy song song vẫn cộng đúng số lượng.

## Bước 5: Địa chỉ giao hàng (S)

Bảng `addresses(id, user_id, receiver, phone, province, ward, detail, is_default)`.

- Luôn truy vấn `WHERE id = ? AND user_id = ?`. Không khớp thì trả 404. Thiếu điều kiện `user_id` là lỗi **IDOR**: user A đọc được địa chỉ của user B.
- Chỉ cho một địa chỉ mặc định:

```sql
CREATE UNIQUE INDEX uq_default_address ON addresses (user_id) WHERE is_default;
```

## Bước 6: Đặt hàng (L), phần quan trọng nhất

### Dữ liệu

```text
orders(id uuid, user_id, code UNIQUE, status, payment_method,
       subtotal, discount, shipping_fee, total,      -- bigint
       receiver, phone, address,                     -- chụp lại lúc đặt
       idempotency_key, expires_at, created_at, updated_at)
UNIQUE (user_id, idempotency_key)
INDEX (user_id, created_at DESC), INDEX (status, expires_at)

order_items(id uuid, order_id, product_id, name, image_url, unit_price, quantity, line_total)
order_status_history(id, order_id, from_status, to_status, changed_by, note, created_at)
```

- `order_items` lưu **bản chụp** tên và giá, vì sản phẩm đổi giá không được làm đổi đơn cũ.
- Model `OrdersItem` hiện có `UserID` và bắt client gửi `price`. Chuyển `user_id` sang `orders`, còn giá do server tự đọc.

### Trạng thái

```text
pending_payment ──► paid ──► shipping ──► completed
       │             │
       └► cancelled ◄┘ (hoàn tiền)

COD: pending_confirm ──► shipping ──► completed, hoặc ──► cancelled
```

```go
var transitions = map[Status][]Status{
	StatusPendingPayment: {StatusPaid, StatusCancelled},
	StatusPendingConfirm: {StatusShipping, StatusCancelled},
	StatusPaid:           {StatusShipping, StatusCancelled},
	StatusShipping:       {StatusCompleted},
}

func (s Status) CanMoveTo(next Status) bool {
	return slices.Contains(transitions[s], next)
}
```

### API

| Method | Đường dẫn | Ghi chú |
|---|---|---|
| POST | `/orders` | Header `Idempotency-Key`; body: `address_id`, `payment_method` |
| GET | `/orders`, `/orders/:id` | Chỉ đơn của mình |
| POST | `/orders/:id/cancel` | Trước khi giao |
| GET, PATCH | `/admin/orders`, `/admin/orders/:id/status` | Admin |

Thêm `Idempotency-Key` vào `AllowHeaders` trong `middleware/cors.go`, nếu không trình duyệt sẽ chặn request.

### Luồng đặt hàng, tất cả trong một transaction

1. Đọc giỏ hàng, giá hiện tại và địa chỉ của user.
2. Tính tiền ở server.
3. Tạo `orders` trước, để trùng `idempotency_key` thì dừng ngay.
4. Trừ kho từng sản phẩm, **theo thứ tự `product_id` tăng dần**.
5. Tạo `order_items`, `stock_movements`, `order_status_history`.
6. Xóa các món đã đặt khỏi giỏ.

```go
// WithTx trả về repository chạy trên transaction đang mở.
func (r *Repository) WithTx(tx *gorm.DB) *Repository { return NewRepository(tx) }

// DecreaseStock trừ kho nguyên tử: kiểm tra và trừ trong cùng một câu lệnh.
func (r *Repository) DecreaseStock(ctx context.Context, productID, qty int) error {
	res := r.DB.WithContext(ctx).Model(&Product{}).
		Where("id = ? AND stock >= ?", productID, qty).
		Update("stock", gorm.Expr("stock - ?", qty))
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return fmt.Errorf("product %d: %w", productID, ErrOutOfStock)
	}
	return nil
}
```

```go
err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
	if err := s.orders.WithTx(tx).Create(ctx, order); err != nil {
		return err // return lỗi = rollback toàn bộ
	}
	slices.SortFunc(items, func(a, b CartLine) int { return cmp.Compare(a.ProductID, b.ProductID) })
	for _, it := range items {
		if err := s.products.WithTx(tx).DecreaseStock(ctx, it.ProductID, it.Quantity); err != nil {
			return err
		}
	}
	return nil // commit
})
```

### Bẫy

- **Đọc `stock` ra Go rồi mới trừ** sẽ bán quá số lượng khi hai người mua cùng lúc. Dùng câu `UPDATE` có điều kiện như trên.
- **Không sắp xếp sản phẩm** thì hai đơn mua A+B và B+A có thể deadlock.
- **Trùng `idempotency_key`:** Postgres hủy cả transaction sau khi có lỗi. Để transaction rollback, bắt `gorm.ErrDuplicatedKey` ở **bên ngoài**, rồi đọc lại đơn cũ và trả về.
- **Không gọi HTTP ra ngoài trong transaction**, vì khóa database bị giữ suốt thời gian chờ.
- Hủy đơn phải cộng lại kho đúng một lần: đổi trạng thái bằng `UPDATE ... WHERE id = ? AND status = ?`, chỉ cộng kho khi `RowsAffected == 1`.

### Xong khi

- Kho còn 1, chạy 20 goroutine cùng đặt: đúng 1 đơn thành công, `stock = 0`.
- Gửi hai lần cùng `Idempotency-Key`: chỉ có một đơn.
- Một món hết hàng: không có gì thay đổi trong database.

Test bằng Postgres thật qua `testcontainers-go`. SQLite khóa khác Postgres nên không chứng minh được gì ở đây.

## Bước 7: Thanh toán (L)

**Công nghệ:** làm COD trước, sau đó VNPay hoặc MoMo sandbox. Đặt cổng thanh toán sau interface để test không cần mạng:

```go
type Gateway interface {
	CreatePayment(ctx context.Context, p PaymentRequest) (payURL string, err error)
	VerifyCallback(values url.Values) (CallbackResult, error)
}
```

Bảng `payments(id, order_id, provider, provider_txn_id, amount, status, raw_payload jsonb, created_at)`, với `UNIQUE (provider, provider_txn_id)`.

**Xử lý webhook (IPN), theo thứ tự:**

1. Kiểm tra chữ ký HMAC bằng `hmac.Equal`, không dùng `==`.
2. Tìm đơn và so **số tiền** với database.
3. Nếu giao dịch đã xử lý thì trả thành công, không làm lại.
4. Trong một transaction: ghi `payments`, đổi `pending_payment → paid`, ghi lịch sử.

**Bẫy:**
- Chỉ webhook server-to-server mới được đổi đơn sang `paid`. Trang redirect về web chỉ để hiển thị, người dùng có thể sửa URL.
- Tiền có thể về sau khi đơn đã bị hủy. Lưu lại và đánh dấu cần hoàn tiền, đừng bỏ qua.
- Webhook có thể mất, nên cần job đối soát hỏi lại cổng thanh toán.
- Định dạng tham số và mã phản hồi: đọc tài liệu sandbox hiện hành của nhà cung cấp.

**Xong khi:** gửi cùng webhook 3 lần chỉ ghi nhận một lần; sai chữ ký hoặc sai số tiền bị từ chối.

## Bước 8: Tự hủy đơn quá hạn (M)

Đơn `pending_payment` quá `expires_at` (ví dụ 15 phút) thì hủy và cộng lại kho.

```go
func (w *ExpireWorker) Run(ctx context.Context) {
	ticker := time.NewTicker(time.Minute)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			if err := w.svc.CancelExpired(ctx); err != nil {
				slog.Error("hủy đơn quá hạn", "err", err)
			}
		}
	}
}
```

- Xử lý theo lô 100 đơn, mỗi đơn một transaction.
- Đổi trạng thái có điều kiện `status = 'pending_payment'`, để không hủy nhầm đơn vừa được thanh toán.

Làm luôn **graceful shutdown** trong `cmd/api/main.go`: tạo context bằng `signal.NotifyContext`, chạy `ListenAndServe` trong goroutine, nhận tín hiệu thì gọi `srv.Shutdown` và chờ worker bằng `sync.WaitGroup`.

## Bước 9: Refresh token và đăng xuất (M)

JWT hiện sống 72 giờ và không thu hồi được.

- Access token 15 phút, refresh token 30 ngày.
- Refresh token là 32 byte từ `crypto/rand`. Database chỉ lưu SHA-256 của nó, không cần bcrypt vì chuỗi đã ngẫu nhiên.
- Bảng `refresh_tokens(id, user_id, family_id, token_hash UNIQUE, expires_at, revoked_at)`.
- **Xoay vòng:** mỗi lần refresh thì thu hồi token cũ, cấp token mới. Token cũ bị dùng lại là dấu hiệu bị đánh cắp, thu hồi cả `family_id`.
- API: `POST /auth/refresh`, `POST /auth/logout`, `POST /auth/logout-all`.
- Sau đó thêm quên mật khẩu: token dùng một lần, hết hạn sau 15 phút. Luôn trả cùng một thông báo dù email có tồn tại hay không.

Rate limit riêng cho login, khoảng 5 lần/phút theo IP và email. Gin mặc định tin mọi proxy, nên header `X-Forwarded-For` giả có thể vượt giới hạn hiện tại. Gọi `r.SetTrustedProxies(nil)` hoặc truyền đúng IP proxy của bạn.

**Lưu ý:** web phải hỗ trợ refresh trước khi rút ngắn access token, nếu không user bị đăng xuất sau 15 phút.

## Bước 10: Email và outbox (M)

Gửi email ngay sau commit có thể mất nếu server sập đúng lúc đó. Dùng **outbox**: ghi sự kiện vào database trong cùng transaction với đơn hàng, worker gửi sau.

```text
outbox_events(id, type, payload jsonb, attempts, next_run_at, processed_at, created_at)
```

```sql
SELECT * FROM outbox_events
WHERE processed_at IS NULL AND next_run_at <= now()
ORDER BY id LIMIT 20
FOR UPDATE SKIP LOCKED;
```

- `SKIP LOCKED` cho nhiều worker chạy song song mà không lấy trùng việc.
- Lỗi thì tăng `attempts` và lùi `next_run_at` theo cấp số nhân.
- Outbox có thể gửi trùng, nên người nhận sự kiện phải chịu được việc xử lý lặp.
- **Công nghệ:** Mailpit khi dev, SMTP hoặc Resend khi chạy thật. Chưa cần Kafka hay RabbitMQ, Postgres là đủ ở quy mô này.

## Bước 11: Tìm kiếm, lọc và cache (M)

Làm theo thứ tự, đo rồi mới tối ưu:

1. Lọc `min_price`, `max_price`, `category_id`; sắp xếp theo **danh sách cho phép**. Không ghép `sort` của client vào SQL, vì `Order()` không tự chống injection.
2. Tìm kiếm tiếng Việt: `pg_trgm` và `unaccent`, index GIN. `unaccent` không phải hàm `IMMUTABLE`, nên muốn đánh index cần hàm bọc hoặc cột chứa tên đã bỏ dấu.
3. Dùng `EXPLAIN ANALYZE` trước và sau khi thêm index.
4. Redis (`go-redis`) cho danh mục và chi tiết sản phẩm: cache-aside, TTL 5 phút, xóa key khi admin sửa. Redis lỗi thì đọc thẳng Postgres.

Chưa cần Elasticsearch với vài nghìn sản phẩm. Không dùng tồn kho trong cache để quyết định bán hàng.

## Bước 12: Upload ảnh (M)

**Công nghệ:** MinIO khi dev, S3 hoặc Cloudflare R2 khi chạy thật.

1. Admin gọi `POST /admin/uploads`, server trả presigned URL.
2. Web tải ảnh thẳng lên storage, không đi qua API.
3. Lưu object key vào database.

Tự sinh tên file bằng UUID, chỉ cho JPEG/PNG/WebP, giới hạn dung lượng. Không nhận SVG, vì SVG chứa được JavaScript.

## Bước 13: Mã giảm giá và đánh giá (M)

**Mã giảm giá:** `coupons(code UNIQUE, type, value, min_order, max_discount, usage_limit, used_count, starts_at, ends_at)` và `coupon_usages` với `UNIQUE (coupon_id, order_id)`. Tăng `used_count` bằng `UPDATE` có điều kiện trong transaction đặt hàng, giống cách trừ kho. Hủy đơn thì trả lại lượt.

**Đánh giá:** `reviews` với `UNIQUE (user_id, product_id)`, chỉ user có đơn `completed` chứa sản phẩm mới được viết.

## Bước 14: Vận hành (M)

- **Log:** `slog` dạng JSON kèm `request_id`. Không log mật khẩu, token hay địa chỉ.
- **HTTP server:** thêm `ReadTimeout`, `WriteTimeout`, `IdleTimeout`; giới hạn kích thước body.
- **CORS:** production khai báo domain cụ thể, không dùng `*`.
- **Health:** tách `/health/live` và `/health/ready` (có kiểm tra database).
- **CI (GitHub Actions):** `go vet`, `golangci-lint`, `go test -race ./...`, `govulncheck`.
- **Metrics:** Prometheus: số request, độ trễ, tỷ lệ lỗi, số đơn tạo thành công. OpenTelemetry để sau.
- **Swagger:** chạy `make swagger` sau mỗi API mới. Schema `Product` và `Category` hiện đang trống.
- **Response:** auth trả `{"error": ...}`, module khác trả `BaseResponse`. Thống nhất, nhưng phải sửa web cùng lúc.

## 4. Chưa nên làm

| Công nghệ | Lý do |
|---|---|
| Microservice | Tách ra thì mất transaction chung giữa đơn hàng và kho |
| Kafka, RabbitMQ | Outbox trên Postgres đã đủ |
| Kubernetes | Docker Compose đủ cho một server |
| Elasticsearch | `pg_trgm` đủ cho catalog hiện tại |

Giữ **monolith chia module** như hiện tại và chỉ tách khi có số liệu chứng minh cần.

## 5. Checklist mỗi tính năng

- [ ] Có migration, ràng buộc và index
- [ ] DTO riêng, có validate
- [ ] Kiểm tra quyền và chủ sở hữu dữ liệu
- [ ] Lỗi nghiệp vụ trả đúng 400/401/403/404/409
- [ ] Nhiều lệnh ghi liên quan nằm trong một transaction
- [ ] Đã nghĩ đến: hai request cùng lúc, request gửi lại, server sập giữa chừng
- [ ] Có test cho trường hợp đúng và trường hợp lỗi
- [ ] `go vet ./... && go test -race ./...` pass
- [ ] Đã chạy `make swagger`
