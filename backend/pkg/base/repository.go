package base

import (
	"context"
	"errors"
	"magic/backend/pkg/constants"
	"time"

	"github.com/google/uuid"
	"gorm.io/gorm"
)

type ID interface {
	~int | ~int32 | ~int64 | ~uint | ~uint32 | ~uint64 | uuid.UUID
}

// Base cài sẵn CRUD cho model T có khoá chính kiểu K.
type Base[T any, K ID] struct {
	DB *gorm.DB
}

func NewBase[T any, K ID](db *gorm.DB) Base[T, K] {
	return Base[T, K]{DB: db}
}

func (r Base[T, K]) Create(ctx context.Context, entity *T) error {
	return r.DB.WithContext(ctx).Create(entity).Error
}

func (r Base[T, K]) FindByID(ctx context.Context, id K) (*T, error) {
	var entity T
	err := r.DB.WithContext(ctx).First(&entity, id).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, errors.New(constants.ErrNotFound)
	}
	if err != nil {
		return nil, err
	}
	return &entity, nil
}

func (r Base[T, K]) FindAll(ctx context.Context) ([]T, error) {
	var entities []T
	if err := r.DB.WithContext(ctx).Find(&entities).Error; err != nil {
		return nil, err
	}
	return entities, nil
}

// Update cập nhật theo khoá chính có trong entity. Giống Updates của GORM:
// field mang giá trị zero (false, 0, "") bị BỎ QUA — cần ghi zero thì dùng UpdateFields.
func (r Base[T, K]) Update(ctx context.Context, entity *T) error {
	res := r.DB.WithContext(ctx).Model(entity).Updates(entity)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return errors.New(constants.ErrNotFound)
	}
	return nil
}

// UpdateFields cập nhật các cột chỉ định, kể cả giá trị zero. Ví dụ: {"active": false}.
func (r Base[T, K]) UpdateFields(ctx context.Context, id K, fields map[string]any) error {
	res := r.DB.WithContext(ctx).Model(new(T)).Where("id = ?", id).Updates(fields)
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return errors.New(constants.ErrNotFound)
	}
	return nil
}

// Delete xoá theo id. Model có field gorm.DeletedAt thì GORM tự xoá mềm (set deleted_at).
func (r Base[T, K]) Delete(ctx context.Context, id K) error {
	res := r.DB.WithContext(ctx).Model(new(T)).Where("id = ?", id).Update("deleted_at", gorm.DeletedAt{Time: time.Now(), Valid: true})
	if res.Error != nil {
		return res.Error
	}
	if res.RowsAffected == 0 {
		return errors.New(constants.ErrNotFound)
	}
	return nil
}
