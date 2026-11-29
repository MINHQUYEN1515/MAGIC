package user

import (
	"magic/backend/pkg/constants"
	"time"
)

type User struct {
	ID          uint           `gorm:"primaryKey" json:"id"`
	Email       *string        `gorm:"uniqueIndex;size:255" json:"email"`
	Password    string         `gorm:"size:255" json:"-"`
	Name        string         `gorm:"size:255" json:"name"`
	Avatar      string         `gorm:"size:1024" json:"avatar"`
	Role        constants.Role `gorm:"size:32" json:"role"`
	Permissions []string       `gorm:"type:text[]" json:"permissions"`
	CreatedAt   time.Time      `json:"created_at"`
	UpdatedAt   time.Time      `json:"updated_at"`
}
