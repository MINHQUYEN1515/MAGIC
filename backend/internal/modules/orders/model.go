package orders

import (
	"magic/backend/internal/modules/orders_item"
	"magic/backend/pkg/base"

	"github.com/google/uuid"
)

type Orders struct {
	base.Model[uuid.UUID]
	OrderItems []orders_item.OrdersItem `json:"orders_items" gorm:"foreignKey:OrderID"`
}
