package base

import "time"

type QueryParams struct {
	Search   string     `form:"search"`
	Page     int        `form:"page,default=1" binding:"min=1"`
	Limit    int        `form:"limit,default=10" binding:"min=1,max=100"`
	FromDate *time.Time `form:"form_date" time_format:"2006-01-02 15:04:05" time_location:"Asia/Ho_Chi_Minh"`
	ToDate   *time.Time `form:"to_date" time_format:"2006-01-02 15:04:05" time_location:"Asia/Ho_Chi_Minh"`
}
