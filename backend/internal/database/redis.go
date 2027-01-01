package database

import (
	"context"
	"fmt"
	"log"
	"magic/backend/internal/config"
	"time"

	"github.com/redis/go-redis/v9"
)

func ConnectRedis(config *config.Config) (*redis.Client, error) {
	client := redis.NewClient(&redis.Options{
		Addr:         config.REDIS_URL,
		Password:     config.REDIS_PASSWORD,
		DB:           config.REDIS_NAME,
		PoolSize:     10,
		MinIdleConns: 2,
		DialTimeout:  5 * time.Second,
		ReadTimeout:  3 * time.Second,
		WriteTimeout: 3 * time.Second,
		// Retry
		MaxRetries:      3,
		MinRetryBackoff: 100 * time.Millisecond,
		MaxRetryBackoff: 1 * time.Second,

		ContextTimeoutEnabled: true,
	})
	ctx, cancel := context.WithTimeout(
		context.Background(),
		5*time.Second,
	)

	defer cancel()
	if err := client.Ping(ctx).Err(); err != nil {
		client.Close()
		return nil, fmt.Errorf("redis connection failed: %w", err)
	}

	log.Println("Redis connected successfully")

	return client, nil
}
