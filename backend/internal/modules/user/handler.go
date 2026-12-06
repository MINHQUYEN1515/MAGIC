package user

import (
	"errors"
	"net/http"

	"github.com/gin-gonic/gin"

	"magic/backend/internal/middleware"
)

type Handler struct {
	repo *Repository
}

func NewHandler(repo *Repository) *Handler {
	return &Handler{repo: repo}
}

// Me trả về thông tin người dùng hiện tại.
//
//	@Summary		Thông tin cá nhân
//	@Description	Lấy thông tin người dùng đang đăng nhập (theo JWT)
//	@Tags			user
//	@Produce		json
//	@Security		BearerAuth
//	@Success		200	{object}	User
//	@Failure		404	{object}	map[string]any
//	@Router			/me [get]
func (h *Handler) Me(c *gin.Context) {
	u, err := h.repo.FindByID(c.Request.Context(), middleware.UserID(c))
	if errors.Is(err, ErrNotFound) {
		c.JSON(http.StatusNotFound, gin.H{"error": err.Error()})
		return
	}
	if err != nil {
		c.JSON(http.StatusInternalServerError, gin.H{"error": "lỗi máy chủ"})
		return
	}
	c.JSON(http.StatusOK, u)
}
