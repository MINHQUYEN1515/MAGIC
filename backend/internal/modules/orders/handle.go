package orders

import "magic/backend/internal/modules/orders_item"

type CreateOrderRequest struct {
	Items []orders_item.CreateOrderItemRequest `json:"items" binding:"required,min=1,max=50,unique=ProductID,dive"`
}

type Handler struct {
	service *Service
}

func NewHandle(service *Service) *Handler {
	return &Handler{service: service}
}
