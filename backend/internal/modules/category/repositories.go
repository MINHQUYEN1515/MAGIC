package category

import (
	"magic/backend/pkg/base"
	"time"

	"gorm.io/gorm"
)

type Repository struct {
	base.Base[Category, int]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[Category, int](db)}
}

func (repo *Repository) GetAllCategories(page, limit int, from, to *time.Time, name *string) ([]Category, int, error) {
	var categories []Category
	var total int64
	query := repo.DB.Model(&Category{}).Where("deleted_at is null")
	if from != nil && to != nil {
		query = query.Where("created_at BETWEEN ? AND ?", from, to)
	}
	if name != nil {
		query = query.Where("name LIKE ?", "%"+*name+"%")
	}
	err := query.Limit(limit).Offset((page - 1) * limit).Find(&categories).Error
	if err != nil {
		return nil, 0, err
	}

	err = query.Count(&total).Error
	if err != nil {
		return nil, 0, err
	}
	return categories, int(total), nil
}
