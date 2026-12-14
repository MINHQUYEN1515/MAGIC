package product

import (
	"magic/backend/pkg/base"
)

type Product struct {
	base.Model[int]
	Name        string            `json:"name" binding:"required" `
	Description string            `json:"description"`
	Price       float64           `json:"price" binding:"required"`
	ImageUrl    map[string]string `json:"image_url" gorm:"type:jsonb;serializer:json" binding:"required"`
	CategoryID  int               `json:"category_id" gorm:"foreignKey:CategoryID;references:ID"`
}
