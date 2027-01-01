package health

import (
	"magic/backend/pkg/constants"
	"magic/backend/pkg/response"
	"net/http"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"
)

type Handler struct {
	db     *gorm.DB
	client *redis.Client
}

func NewHandler(db *gorm.DB, client *redis.Client) *Handler {
	return &Handler{db: db,
		client: client,
	}
}

func (h *Handler) Check(c *gin.Context) {
	sqlDB, err := h.db.DB()
	if err == nil {
		err = sqlDB.PingContext(c.Request.Context())
	}
	if err := h.client.Ping(c.Request.Context()).Err(); err != nil {
		c.JSON(http.StatusInternalServerError, response.BaseResponse{
			Status:   http.StatusInternalServerError,
			Message:  constants.ErrorMessage,
			Response: nil,
		})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, response.BaseResponse{
			Status:   http.StatusInternalServerError,
			Message:  constants.ErrorMessage,
			Response: nil,
		})
		return
	}
	c.JSON(http.StatusOK, response.BaseResponse{
		Status:   http.StatusOK,
		Message:  "ok",
		Response: nil,
	})
}
