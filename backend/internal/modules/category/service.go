package category

import (
	"magic/backend/pkg/base"
	"time"
)

type Service struct {
	base.Service[Category, int]
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{Service: base.NewService(repo),
		repo: repo,
	}
}

func (service *Service) GetAllCategory(Page int, Limit int, FromDate *time.Time, ToDate *time.Time, Name *string) ([]Category, int, error) {
	return service.repo.GetAllCategories(Page, Limit, FromDate, ToDate, Name)
}
