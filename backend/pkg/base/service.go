package base

import "context"

type Repository[T any, K ID] interface {
	Create(ctx context.Context, entity *T) error
	FindByID(ctx context.Context, id K) (*T, error)
	FindAll(ctx context.Context) ([]T, error)
	Update(ctx context.Context, entity *T) error
	UpdateFields(ctx context.Context, id K, fields map[string]any) error
	Delete(ctx context.Context, id K) error
}

type Service[T any, K ID] struct {
	Repo Repository[T, K]
}

func NewService[T any, K ID](repo Repository[T, K]) Service[T, K] {
	return Service[T, K]{Repo: repo}
}

func (s Service[T, K]) Create(ctx context.Context, entity *T) error {
	return s.Repo.Create(ctx, entity)
}

func (s Service[T, K]) FindByID(ctx context.Context, id K) (*T, error) {
	return s.Repo.FindByID(ctx, id)
}

func (s Service[T, K]) FindAll(ctx context.Context) ([]T, error) {
	return s.Repo.FindAll(ctx)
}

// Update bỏ qua field mang giá trị zero (xem Base.Update), cần ghi zero thì dùng UpdateFields.
func (s Service[T, K]) Update(ctx context.Context, entity *T) error {
	return s.Repo.Update(ctx, entity)
}

func (s Service[T, K]) UpdateFields(ctx context.Context, id K, fields map[string]any) error {
	return s.Repo.UpdateFields(ctx, id, fields)
}

func (s Service[T, K]) Delete(ctx context.Context, id K) error {
	return s.Repo.Delete(ctx, id)
}
