package category

import "magic/backend/pkg/base"

type Category struct {
	base.Model[int]
	Name     string            `json:"name"`
	ImageUrl map[string]string `json:"image_url" gorm:"type:jsonb;serializer:json"`
}

func (r CreateCategoryRequest) ToModel() *Category {
	return &Category{
		Name:     r.Name,
		ImageUrl: r.ImageUrl,
	}
}
