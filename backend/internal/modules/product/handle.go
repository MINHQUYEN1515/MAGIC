package product

import (
	"magic/backend/pkg/base"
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

type CreateProductRequest struct {
	Name        string            `json:"name" binding:"required,max=255"`
	Description string            `json:"description"`
	Price       float64           `json:"price" binding:"required,gt=0"`
	ImageUrl    map[string]string `json:"image_url" binding:"required,min=1,dive,required,url"`
	CategoryID  int               `json:"category_id" binding:"required,min=1"`
}

type ListProductsRequest struct {
	base.QueryParams
	CategoryID int `form:"category_id" binding:"omitempty,min=1"`
}

func (r ListProductsRequest) CategoryFilter() *int {
	if r.CategoryID == 0 {
		return nil
	}
	return &r.CategoryID
}

// CreateProduct tạo mới một product.
//
//	@Summary		Tạo product
//	@Description	Tạo mới một product
//	@Tags			product
//	@Accept			json
//	@Produce		json
//	@Security		BearerAuth
//	@Param			body	body		CreateProductRequest	true	"Thông tin product"
//	@Success		201		{object}	response.BaseResponse
//	@Failure		400		{object}	response.BaseResponse
//	@Router			/product/create [post]
func (h *Handler) CreateProduct(context *gin.Context) {
	var request CreateProductRequest
	if err := context.ShouldBindJSON(&request); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}
	product := request.ToModel()
	if err := h.service.Create(context, product); err != nil {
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
		Response: product, // đã có ID, created_at do GORM điền vào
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
//	@Param			category_id	query		int		false	"Lọc theo category"	minimum(1)
//	@Success		200			{object}	response.BaseResponse
//	@Failure		400			{object}	response.BaseResponse
//	@Router			/product/products [get]
func (h *Handler) GetAllProduct(context *gin.Context) {
	var request ListProductsRequest
	if err := context.ShouldBindQuery(&request); err != nil {
		context.JSON(http.StatusBadRequest, response.BaseResponse{
			Status:   http.StatusBadRequest,
			Message:  err.Error(),
			Response: nil,
		})
		return
	}

	products, total, err := h.service.GetAllProduct(request.Page, request.Limit, request.FromDate, request.ToDate, &request.Search, request.CategoryFilter())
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
			Page:  request.Page,
			Limit: request.Limit,
			Total: total,
		},
	})
}
