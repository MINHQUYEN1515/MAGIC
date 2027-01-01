package main

import (
	"log/slog"
	"net/http"
	"os"
	"time"

	"magic/backend/internal/config"
	"magic/backend/internal/database"
	"magic/backend/internal/di"
	"magic/backend/internal/server"

	_ "magic/backend/docs" // swagger generated docs
)

// @title						Magic API
// @version						1.0
// @description					API backend cho hệ thống Magic (auth, spa, category, product).
// @BasePath					/api/v1
// @securityDefinitions.apikey	BearerAuth
// @in							header
// @name						Authorization
// @description					Nhập "Bearer <token>"
func main() {
	if err := run(); err != nil {
		slog.Error("server dừng do lỗi", "err", err)
		os.Exit(1)
	}
}

func run() error {
	cfg, err := config.Load()
	if err != nil {
		return err
	}

	db, err := database.Connect(cfg)
	if err != nil {
		return err
	}
	if err := database.Migrate(db); err != nil {
		return err
	}

	redis, err := database.ConnectRedis(cfg)
	if err != nil {
		return err
	}

	srv := &http.Server{
		Addr:              ":" + cfg.HTTPPort,
		Handler:           server.New(cfg, di.NewContainer(cfg, db, redis)),
		ReadHeaderTimeout: 10 * time.Second,
	}

	if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
		return err
	}
	return nil
}
