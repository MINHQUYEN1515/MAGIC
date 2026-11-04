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

func (h *Handler) Create(context *gin.Context) {
	var req ServiceSpaModel
	if err := context.ShouldBindJSON(&req); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	if err := h.service.Create(context, &req); err != nil {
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
