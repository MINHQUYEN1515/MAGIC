package orders_item

import (
	"magic/backend/pkg/base"

	"github.com/google/uuid"
)

type Service struct {
	base.Service[OrdersItem, uuid.UUID]
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{Service: base.NewService(repo),
		repo: repo,
	}
}
