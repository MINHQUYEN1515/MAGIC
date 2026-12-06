// Package server tạo engine HTTP: middleware chung (log, bắt panic, CORS) rồi gắn routes tổng.
package server

import (
	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	swaggerFiles "github.com/swaggo/files"
	ginSwagger "github.com/swaggo/gin-swagger"

	"magic/backend/internal/config"
	"magic/backend/internal/di"
	"magic/backend/internal/middleware"
	"magic/backend/internal/routes"
)

// New tạo engine HTTP. Được gọi một lần trong cmd/api/main.go.
func New(cfg *config.Config, c *di.Container) *gin.Engine {
	if !cfg.IsProduction() {
		gin.SetMode(gin.DebugMode) // tắt log debug của Gin
	}

	r := gin.New()
	r.Use(gin.Logger())                                     // in log mỗi request
	r.Use(gin.Recovery())                                   // handler bị panic thì trả 500 thay vì sập server
	r.Use(cors.New(middleware.CorsConfig(cfg.CORSOrigins))) // cho phép web (khác domain) gọi API
	r.Use(middleware.RateLimit())
	middleware.CleanupClients()
	if !cfg.IsProduction() {
		r.GET("/swagger/*any", ginSwagger.WrapHandler(swaggerFiles.Handler)) // http://localhost:8080/swagger/index.html
	}
	routes.Register(r, c)
	return r
}
