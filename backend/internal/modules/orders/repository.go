package orders

import (
	"magic/backend/pkg/base"

	"gorm.io/gorm"
)

type Repository struct {
	base.Base[Orders, int]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[Orders, int](db)}
}
