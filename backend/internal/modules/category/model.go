package category

import "magic/backend/pkg/base"

type Category struct {
	base.Model[int]
	Name     string            `json:"name"`
	ImageUrl map[string]string `json:"image_url" gorm:"type:jsonb;serializer:json" binding:"required"`
}

type CategoryRequest struct {
}
