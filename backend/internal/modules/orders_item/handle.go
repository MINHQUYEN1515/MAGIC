package orders_item

import "github.com/gin-gonic/gin"

type Handler struct {
	service *Service
}

func NewHandle(service *Service) *Handler {
	return &Handler{service: service}
}

func (h *Handler) CreateOrders(context *gin.Context) {

}
