package orders_item

import (
	"magic/backend/pkg/base"

	"github.com/google/uuid"
)

type OrdersItem struct {
	base.Model[uuid.UUID]
	OrderID     uuid.UUID         `json:"orders_id" gorm:"index; not null"`
	ProductID   int               `json:"product_id" binding:"required" gorm:"index; not null"`
	Name        string            `json:"name" binding:"required" `
	Description string            `json:"description"`
	Price       float64           `json:"price" binding:"required"`
	ImageUrl    map[string]string `json:"image_url" gorm:"type:jsonb;serializer:json" binding:"required"`
	UserID      uint              `json:"user_id" binding:"required" gorm:"index; not null"`
	Quantity    int               `json:"quantity" binding:"required" gorm:"default:0; check:quantity>0"`
	Total       float64           `json:"total" gorm:"default:0"`
}
