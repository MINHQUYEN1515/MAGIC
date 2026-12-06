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

func (repo *Repository) GetAllProduct(page, limit int, from, to *time.Time) ([]Product, int, error) {
	var products []Product
	var total int64

	err := repo.DB.Raw(`SELECT * FROM products
	 WHERE created_at BETWEEN ? AND ? LIMIT ? OFFSET ? and deleted_at IS NULL`,
		from, to, limit, (page-1)*limit).Scan(&products).Error
	if err != nil {
		return nil, 0, err
	}

	err = repo.DB.Raw(`SELECT COUNT(*) FROM products WHERE created_at BETWEEN ? AND ?`, from, to).Scan(&total).Error
	if err != nil {
		return nil, 0, err
	}

	return products, int(total), nil
}
