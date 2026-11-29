package category

import (
	"magic/backend/pkg/base"

	"gorm.io/gorm"
)

type Repository struct {
	base.Base[Category, int]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[Category, int](db)}
}
