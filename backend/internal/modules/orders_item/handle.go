package orders_item

import (
	"magic/backend/pkg/constants"
	"magic/backend/pkg/response"
	"net/http"

	"github.com/gin-gonic/gin"
)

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
	var request CreateOrderItemRequest
	userID := context.GetUint(constants.UserIDKey)

	if err := context.ShouldBindJSON(&request); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}

	ordersItems, err := h.service.CreateOrderItems(context, userID, request)
	if err != nil {
		context.JSON(http.StatusInternalServerError, response.BaseResponse{
			Status:   http.StatusInternalServerError,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	context.JSON(http.StatusCreated, response.BaseResponse{
		Status:   http.StatusCreated,
		Message:  constants.SuccessMessage,
		Response: ordersItems,
	})

}
