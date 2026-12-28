package service_spa

import "magic/backend/pkg/base"

type ServiceSpaModel struct {
	base.Model[int]
	ServiceType string  `gorm:"size:255" json:"service_type"`
	ServiceName string  `gorm:"size:255" json:"service_name"`
	Url         string  `gorm:"size:250" json:"url"`
	Active      bool    `gorm:"default:true" json:"active"`
	Price       float64 `gorm:"type:decimal(10,2)" json:"price"`
}

func (r CreateServiceSpaRequest) ToModel() *ServiceSpaModel {
	active := true
	if r.Active != nil {
		active = *r.Active
	}
	return &ServiceSpaModel{
		ServiceType: r.ServiceType,
		ServiceName: r.ServiceName,
		Url:         r.Url,
		Active:      active,
		Price:       r.Price,
	}
}
