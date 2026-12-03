package category

import "magic/backend/pkg/base"

type Category struct {
	base.Model[int]
	Name     string   `json:"name"`
	ImageUrl []string `json:"image_url" gorm:"type:text[]"`
}

type CategoryRequest struct {
}
