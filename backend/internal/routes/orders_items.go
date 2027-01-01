package routes

import (
	"magic/backend/internal/di"

	"github.com/gin-gonic/gin"
)

func OrdersItemsRoutes(api *gin.RouterGroup, c *di.Container) {
	routers := api.Group("/order")
	routers.POST("/addToCart", c.RequireAuth, c.OrdersItemsHandler.CreateOrders)
}
