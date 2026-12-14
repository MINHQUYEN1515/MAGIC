package product

import (
	"magic/backend/pkg/base"
	"magic/backend/pkg/constants"
	"magic/backend/pkg/response"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
)

type Handler struct {
	service *Service
}

func NewHandle(service *Service) *Handler {
	return &Handler{service: service}
}

// CreateProduct tạo mới một product.
//
//	@Summary		Tạo product
//	@Description	Tạo mới một product
//	@Tags			product
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		Product	true	"Thông tin product"
//	@Success		201		{object}	response.BaseResponse
//	@Failure		400		{object}	response.BaseResponse
//	@Router			/product/create [post]
func (h *Handler) CreateProduct(context *gin.Context) {
	var request Product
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

// GetAllProduct trả danh sách product có phân trang.
//
//	@Summary		Danh sách product
//	@Description	Lấy danh sách product có phân trang, lọc theo khoảng thời gian tạo
//	@Tags			product
//	@Produce		json
//	@Security		BearerAuth
//	@Param			page		query		int		false	"Trang"		default(1)
//	@Param			limit		query		int		false	"Số lượng"	default(10)
//	@Param			search		query		string	false	"Từ khoá"
//	@Param			form_date	query		string	false	"Từ ngày (2006-01-02 15:04:05)"
//	@Param			to_date		query		string	false	"Đến ngày (2006-01-02 15:04:05)"
//	@Success		200			{object}	response.BaseResponse
//	@Failure		400			{object}	response.BaseResponse
//	@Router			/product/products [get]
func (h *Handler) GetAllProduct(context *gin.Context) {
	var queryParams base.QueryParams
	var categoryId *int
	if err := context.ShouldBindQuery(&queryParams); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	if value := context.Query("category_id"); value != "" {
		id, err := strconv.Atoi(value)
		if err != nil {
			context.JSON(http.StatusBadRequest, response.BaseResponse{
				Status:   http.StatusBadRequest,
				Message:  "category_id phải là số nguyên",
				Response: nil,
			})
			return
		}

		categoryId = &id
	}

	products, total, err := h.service.GetAllProduct(queryParams.Page, queryParams.Limit, queryParams.FromDate, queryParams.ToDate, &queryParams.Search, categoryId)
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
		Response: base.Page[Product]{
			Items: products,
			Page:  queryParams.Page,
			Limit: queryParams.Limit,
			Total: total,
		},
	})
}
