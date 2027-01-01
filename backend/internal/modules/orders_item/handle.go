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

// CreateOrders thêm sản phẩm vào giỏ hàng của người dùng đang đăng nhập.
//
//	@Summary		Thêm sản phẩm vào giỏ hàng
//	@Description	Tạo một order item cho người dùng đang đăng nhập. Tên, giá, ảnh và tổng tiền do server lấy từ product.
//	@Tags			order
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		CreateOrderItemRequest	true	"Sản phẩm và số lượng"
//	@Success		201		{object}	response.BaseResponse
//	@Failure		400		{object}	response.BaseResponse
//	@Failure		401		{object}	response.BaseResponse
//	@Failure		500		{object}	response.BaseResponse
//	@Router			/order/addToCart [post]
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
