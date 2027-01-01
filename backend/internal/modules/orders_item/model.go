package orders_item

import (
	"magic/backend/internal/modules/product"
	"magic/backend/pkg/base"

	"github.com/google/uuid"
)

type OrdersItem struct {
	base.Model[uuid.UUID]
	OrderID     uuid.UUID         `json:"orders_id" gorm:"index;"`
	ProductID   int               `json:"product_id" gorm:"index; not null;"`
	Product     *product.Product  `json:"product,omitempty" gorm:"foreignKey:ProductID;references:ID"`
	Name        string            `json:"name"`
	Description string            `json:"description"`
	Price       float64           `json:"price"`
	ImageUrl    map[string]string `json:"image_url" gorm:"type:jsonb;serializer:json"`
	UserID      uint              `json:"user_id" gorm:"index; not null"`
	Quantity    int               `json:"quantity" gorm:"default:0; check:quantity>0"`
	Total       float64           `json:"total" gorm:"default:0"`
}
