package orders_item

import (
	"context"
	"errors"
	"magic/backend/internal/modules/product"
	"magic/backend/pkg/base"
	"magic/backend/pkg/constants"

	"github.com/google/uuid"
)

type Service struct {
	base.Service[OrdersItem, uuid.UUID]
	repo       *Repository
	producRepo *product.Repository
}

func NewService(repo *Repository, producRepo *product.Repository) *Service {
	return &Service{Service: base.NewService(repo),
		repo:       repo,
		producRepo: producRepo,
	}
}

func (s *Service) CreateOrderItems(ctx context.Context, userID uint, request CreateOrderItemRequest) (*OrdersItem, error) {
	product, err := s.producRepo.FindByID(ctx, request.ProductID)
	if err != nil {
		return nil, errors.New(constants.ErrNotFoundProduct)
	}
	ordersItems := &OrdersItem{
		Model:       base.Model[uuid.UUID]{ID: uuid.New()},
		ProductID:   product.ID,
		Name:        product.Name,
		Description: product.Description,
		Price:       product.Price,
		ImageUrl:    product.ImageUrl,
		UserID:      userID,
		Quantity:    request.Quantity,
		Total:       product.Price * float64(request.Quantity),
	}
	if err := s.repo.Create(ctx, ordersItems); err != nil {
		return nil, err
	}
	return ordersItems, nil
}
