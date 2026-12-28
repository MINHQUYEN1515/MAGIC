package service_spa

import (
	"magic/backend/pkg/constants"
	"magic/backend/pkg/response"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{service: service}
}

type CreateServiceSpaRequest struct {
	ServiceType string  `json:"service_type" binding:"required,max=255"`
	ServiceName string  `json:"service_name" binding:"required,max=255"`
	Url         string  `json:"url" binding:"max=250"`
	Active      *bool   `json:"active"`
	Price       float64 `json:"price" binding:"gte=0,lte=99999999.99"`
}

// Create tạo mới một dịch vụ spa.
//
//	@Summary		Tạo dịch vụ spa
//	@Description	Tạo mới một dịch vụ spa
//	@Tags			spa
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		CreateServiceSpaRequest	true	"Thông tin dịch vụ"
//	@Success		200		{object}	response.BaseResponse
//	@Failure		400		{object}	response.BaseResponse
//	@Router			/spa/create [post]
func (h *Handler) Create(context *gin.Context) {
	var req CreateServiceSpaRequest
	if err := context.ShouldBindJSON(&req); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	if err := h.service.Create(context, req.ToModel()); err != nil {
		context.JSON(http.StatusInternalServerError, response.BaseResponse{
			Status:   http.StatusInternalServerError,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	context.JSON(http.StatusOK, response.BaseResponse{
		Status:   http.StatusOK,
		Message:  constants.SuccessMessage,
		Response: nil,
	})
}
