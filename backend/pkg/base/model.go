package base

import (
	"time"

	"gorm.io/gorm"
)

// Model gom các cột chung: khoá chính kiểu K, thời gian tạo/sửa và xoá mềm.
// Nhúng vào model của module (giống gorm.Model nhưng có json snake_case và chọn được kiểu ID):
//
//	type Product struct {
//		base.Model[int]
//		Name string `gorm:"size:255" json:"name"`
//	}
type Model[K ID] struct {
	ID        K              `gorm:"primaryKey;autoIncrement" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"deleted_at"`
}

type Page[T any] struct {
	Items []T `json:"items"`
	Page  int `json:"page"`
	Limit int `json:"limit"`
	Total int `json:"total"`
}
