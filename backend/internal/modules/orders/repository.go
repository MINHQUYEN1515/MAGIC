package orders

import (
	"magic/backend/pkg/base"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type Repository struct {
	base.Base[Orders, uuid.UUID]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[Orders, uuid.UUID](db)}
}
