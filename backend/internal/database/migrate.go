package database

import (
	"gorm.io/gorm"

	"magic/backend/internal/modules/category"
	"magic/backend/internal/modules/orders"
	"magic/backend/internal/modules/orders_item"
	"magic/backend/internal/modules/product"
	"magic/backend/internal/modules/service_spa"
	"magic/backend/internal/modules/user"
)

// Migrate tạo/cập nhật bảng cho các model. Module mới có bảng thì thêm model vào đây.
func Migrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&user.User{},
		&service_spa.ServiceSpaModel{},
		&category.Category{},
		&product.Product{},
		&orders.Orders{},
		&orders_item.OrdersItem{},
	)
}
