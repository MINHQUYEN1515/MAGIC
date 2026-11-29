package product

import (
	"magic/backend/pkg/base"

	"gorm.io/gorm"
)

type Repository struct {
	base.Base[Product, int]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[Product, int](db)}
}
