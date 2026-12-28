package category

import (
	"magic/backend/pkg/base"
	"magic/backend/pkg/constants"
	"magic/backend/pkg/response"
	"net/http"

	"github.com/gin-gonic/gin"
)

type Hanlder struct {
	service *Service
}

func NewHandle(service *Service) *Hanlder {
	return &Hanlder{service: service}
}

type CreateCategoryRequest struct {
	Name     string            `json:"name" binding:"required,max=255"`
	ImageUrl map[string]string `json:"image_url" binding:"required,min=1,dive,required,url"`
}

// CreateCategory tạo mới một category.
//
//	@Summary		Tạo category
//	@Description	Tạo mới một category
//	@Tags			category
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		CreateCategoryRequest	true	"Thông tin category"
//	@Success		201		{object}	response.BaseResponse
//	@Failure		400		{object}	response.BaseResponse
//	@Router			/category/create [post]
func (h *Hanlder) CreateCategory(context *gin.Context) {
	var request CreateCategoryRequest
	if err := context.ShouldBindJSON(&request); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	category := request.ToModel()
	if err := h.service.Create(context, category); err != nil {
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
		Response: category, // đã có ID, created_at do GORM điền vào
	})

}

// GetAllCategory trả danh sách category có phân trang.
//
//	@Summary		Danh sách category
//	@Description	Lấy danh sách category có phân trang, lọc theo khoảng thời gian tạo
//	@Tags			category
//	@Produce		json
//	@Security		BearerAuth
//	@Param			page		query		int		false	"Trang"		default(1)
//	@Param			limit		query		int		false	"Số lượng"	default(10)
//	@Param			search		query		string	false	"Từ khoá"
//	@Param			form_date	query		string	false	"Từ ngày (2006-01-02 15:04:05)"
//	@Param			to_date		query		string	false	"Đến ngày (2006-01-02 15:04:05)"
//	@Success		200			{object}	response.BaseResponse
//	@Failure		400			{object}	response.BaseResponse
//	@Router			/category/categories [get]
func (h *Hanlder) GetAllCategory(context *gin.Context) {
	var queryParams base.QueryParams
	if err := context.ShouldBindQuery(&queryParams); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	categories, total, err := h.service.GetAllCategory(queryParams.Page, queryParams.Limit, queryParams.FromDate, queryParams.ToDate, &queryParams.Search)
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
