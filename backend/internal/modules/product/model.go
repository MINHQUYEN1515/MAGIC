package product

import "magic/backend/pkg/base"

type Product struct {
	base.Model[int]
	Name        string   `json:"name"`
	Description string   `json:"description"`
	Price       float64  `json:"price"`
	ImageUrl    []string `json:"image_url" gorm:"type:text[]"`
	CategoryID  int      `json:"category_id" gorm:"foreignKey:CategoryID;references:ID"`
}
