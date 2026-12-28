package product

import (
	"magic/backend/pkg/base"
)

type Product struct {
	base.Model[int]
	Name        string            `json:"name"`
	Description string            `json:"description"`
	Price       float64           `json:"price"`
	ImageUrl    map[string]string `json:"image_url" gorm:"type:jsonb;serializer:json"`
	CategoryID  int               `json:"category_id" gorm:"foreignKey:CategoryID;references:ID"`
}

func (r CreateProductRequest) ToModel() *Product {
	return &Product{
		Name:        r.Name,
		Description: r.Description,
		Price:       r.Price,
		ImageUrl:    r.ImageUrl,
		CategoryID:  r.CategoryID,
	}
}
