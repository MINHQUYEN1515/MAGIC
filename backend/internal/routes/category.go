package routes

import (
	"magic/backend/internal/di"

	"github.com/gin-gonic/gin"
)

func categoryRoutes(api *gin.RouterGroup, c *di.Container) {
	routes := api.Group("/category")
	routes.POST("/create", c.RequireAuth, c.CategoryHandler.CreateCategory)
	routes.GET("/categories", c.RequireAuth, c.CategoryHandler.GetAllCategory)
}
