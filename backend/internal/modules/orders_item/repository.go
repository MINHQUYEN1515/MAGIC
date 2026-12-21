package orders_item

import (
	"magic/backend/pkg/base"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Repository struct {
	base.Base[OrdersItem, uuid.UUID]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[OrdersItem, uuid.UUID](db)}
}
