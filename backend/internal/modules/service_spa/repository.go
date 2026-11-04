package service_spa

import (
	"context"

	"magic/backend/pkg/base"

	"gorm.io/gorm"
)

// Repository có sẵn Create/FindByID/FindAll/Update/UpdateFields/Delete từ repository.Base.
type Repository struct {
	base.Base[ServiceSpaModel, int]
}

func NewRepository(db *gorm.DB) *Repository {
	return &Repository{Base: base.NewBase[ServiceSpaModel, int](db)}
}

func (r *Repository) FindActive(ctx context.Context) ([]ServiceSpaModel, error) {
	var services []ServiceSpaModel
	if err := r.DB.WithContext(ctx).Where("active = ?", true).Find(&services).Error; err != nil {
		return nil, err
	}
	return services, nil
}
