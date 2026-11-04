package service_spa

import "context"

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{repo: repo}
}

func (s *Service) Create(ctx context.Context, service *ServiceSpaModel) error {
	return s.repo.Create(ctx, service)
}
