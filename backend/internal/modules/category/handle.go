package category

import (
	"magic/backend/pkg/base"
	"magic/backend/pkg/constants"
	"magic/backend/pkg/response"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Hanlde struct {
	service *Service
}

func NewHandle(service *Service) *Hanlde {
	return &Hanlde{service: service}
}

func (h *Hanlde) CreateCategory(context *gin.Context) {
	var request Category
	if err := context.ShouldBindJSON(&request); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	if err := h.service.Create(context, &request); err != nil {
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
		Response: request, // đã có ID, created_at do GORM điền vào
	})

}

func (h *Hanlde) GetAllCategory(context *gin.Context) {
	var queryParams base.QueryParams
	if err := context.ShouldBindQuery(&queryParams); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	categories, total, err := h.service.GetAllCategory(queryParams.Page, queryParams.Limit, queryParams.FromDate, queryParams.ToDate)
	if err != nil {
		context.JSON(http.StatusInternalServerError, response.BaseResponse{
			Status:   http.StatusInternalServerError,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	context.JSON(http.StatusOK, response.BaseResponse{
		Status:  http.StatusOK,
		Message: constants.SuccessMessage,
		Response: base.Page[Category]{
			Items: categories,
			Page:  queryParams.Page,
			Limit: queryParams.Limit,
			Total: total,
		},
	})

}
