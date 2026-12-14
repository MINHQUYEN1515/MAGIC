package product

import (
	"magic/backend/pkg/base"
	"time"

	"gorm.io/gorm"
)

type Repository struct {
	base.Base[Product, int]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[Product, int](db)}
}

func (repo *Repository) GetAllProduct(page, limit int, from, to *time.Time, name *string, category *int) ([]Product, int, error) {
	var products []Product
	var total int64
	query := repo.DB.Model(&Product{}).Where("deleted_at is null")

	if category != nil {
		query = repo.DB.Model(&Product{}).Where("category_id = ? ", category)
	}
	if from != nil && to != nil {
		query = query.Where("created_at BETWEEN ? AND ?", from, to)
	}
	if name != nil {
		query = query.Where("name LIKE ?", "%"+*name+"%")
	}
	err := query.Debug().Limit(limit).Offset((page - 1) * limit).Find(&products).Error
	if err != nil {
		return nil, 0, err
	}

	err = query.Count(&total).Error
	if err != nil {
		return nil, 0, err
	}

	return products, int(total), nil
}
