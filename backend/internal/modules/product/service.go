package product

import (
	"magic/backend/pkg/base"
	"time"
)

type Service struct {
	base.Service[Product, int]
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{Service: base.NewService(repo),
		repo: repo,
	}
}

func (service *Service) GetAllProduct(page, limit int, from, to *time.Time, name *string, category *int) ([]Product, int, error) {
	return service.repo.GetAllProduct(page, limit, from, to, name, category)
}
