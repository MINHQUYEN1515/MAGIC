package routes

import (
	"magic/backend/internal/di"

	"github.com/gin-gonic/gin"
)

func spaRoutes(api *gin.RouterGroup, d *di.Container) {
	g := api.Group("/spa", d.RequireAuth)  // /api/v1/spa/...
	g.POST("/create", d.SpaHandler.Create) // POST /api/v1/spa/create
}
