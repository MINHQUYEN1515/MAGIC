package routes

import (
	"magic/backend/internal/di"

	"github.com/gin-gonic/gin"
)

func ProductRoutes(api *gin.RouterGroup, c *di.Container) {
	routes := api.Group("/product")
	routes.POST("/create", c.RequireAuth, c.ProductHandler.CreateProduct)
	routes.GET("/products", c.RequireAuth, c.ProductHandler.GetAllProduct)
}
