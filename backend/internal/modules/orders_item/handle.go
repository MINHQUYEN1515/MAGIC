package orders_item

import "github.com/gin-gonic/gin"

type Handler struct {
	service *Service
}

func NewHandle(service *Service) *Handler {
	return &Handler{service: service}
}

type CreateOrderItemRequest struct {
	ProductID int `json:"product_id" binding:"required,min=1"`
	Quantity  int `json:"quantity" binding:"required,min=1,max=999"`
}

func (h *Handler) CreateOrders(context *gin.Context) {

}
