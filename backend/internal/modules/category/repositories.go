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

func (r *Repository) GetAllCategories(Page int, Limit int, FromDate *time.Time, ToDate *time.Time) ([]Category, int, error) {
	var categories []Category
	var total int
	err := r.DB.Raw("Select * from categories where created_at between ? and ? limit ? offset ? and deleted_at is null", FromDate, ToDate, Limit, (Page-1)*Limit).Scan(&categories).Error
	if err != nil {
		return nil, 0, err
	}
	err = r.DB.Raw(`
	Select count(*) from categories where deleted_at is null
	`).Scan(&total).Error
	if err != nil {
		return nil, 0, err
	}
	return categories, total, nil
}
