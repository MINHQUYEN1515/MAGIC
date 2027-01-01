// Package di là nơi DUY NHẤT khởi tạo mọi thứ của backend: client, repository, service,
// handler và middleware. Các nơi khác (routes, main) chỉ lấy ra dùng, không tự new.
package di

import (
	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"gorm.io/gorm"

	"magic/backend/internal/config"
	"magic/backend/internal/middleware"
	"magic/backend/internal/modules/auth"
	"magic/backend/internal/modules/category"
	"magic/backend/internal/modules/health"
	"magic/backend/internal/modules/orders"
	"magic/backend/internal/modules/orders_item"
	"magic/backend/internal/modules/product"
	"magic/backend/internal/modules/service_spa"
	"magic/backend/internal/modules/user"
	"magic/backend/pkg/token"
)

type Container struct {
	DB    *gorm.DB
	Redis *redis.Client

	// Client dùng chung
	Tokens *token.Manager // tạo/kiểm tra JWT

	// Middleware
	RequireAuth gin.HandlerFunc // bắt buộc header "Authorization: Bearer <jwt>"

	// Module health
	HealthHandler *health.Handler

	// Module user
	UserRepo    *user.Repository
	UserHandler *user.Handler

	// Module auth
	AuthService *auth.Service
	AuthHandler *auth.Handler

	//Spa service module
	SpaService    *service_spa.Service
	SpaRepository *service_spa.Repository
	SpaHandler    *service_spa.Handler

	// Module category
	CategoryRepository *category.Repository
	CategoryService    *category.Service
	CategoryHandler    *category.Hanlder

	// Module product
	ProductRepository *product.Repository
	ProductService    *product.Service
	ProductHandler    *product.Handler

	//Module orders_item
	OrdersItemsRepository *orders_item.Repository
	OrdersItemsService    *orders_item.Service
	OrdersItemsHandler    *orders_item.Handler

	//Module order
	OrdersRepository *orders.Repository
	OrdersService    *orders.Service
	OrdersHandler    *orders.Handler
}

func NewContainer(cfg *config.Config, db *gorm.DB, redis *redis.Client) *Container {
	c := &Container{DB: db, Redis: redis}

	// Client dùng chung
	c.Tokens = token.NewManager(cfg.JWTSecret, cfg.JWTTTL)

	// Middleware
	c.RequireAuth = middleware.RequireAuth(c.Tokens)

	// Module health
	c.HealthHandler = health.NewHandler(db, redis)

	// Module user
	c.UserRepo = user.NewRepository(db)
	c.UserHandler = user.NewHandler(c.UserRepo)

	// Module auth (dùng UserRepo nên phải khởi tạo sau module user)
	c.AuthService = auth.NewService(c.UserRepo, c.Tokens)
	c.AuthHandler = auth.NewHandler(c.AuthService)

	// Module service_spa
	c.SpaRepository = service_spa.NewRepository(db)
	c.SpaService = service_spa.NewService(c.SpaRepository)
	c.SpaHandler = service_spa.NewHandler(c.SpaService)

	// Module category
	c.CategoryRepository = category.NewRepository(db)
	c.CategoryService = category.NewService(c.CategoryRepository)
	c.CategoryHandler = category.NewHandle(c.CategoryService)

	// Module product
	c.ProductRepository = product.NewRepository(db)
	c.ProductService = product.NewService(c.ProductRepository)
	c.ProductHandler = product.NewHandle(c.ProductService)

	// Module OrdersItems

	c.OrdersItemsRepository = orders_item.NewRepository(db)
	c.OrdersItemsService = orders_item.NewService(c.OrdersItemsRepository, c.ProductRepository)
	c.OrdersItemsHandler = orders_item.NewHandle(c.OrdersItemsService)

	return c
}
