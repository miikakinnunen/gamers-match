package models

import "time"

type User struct {
	ID          int    `json:"id"`
	Email       string `json:"email"`
	Password    string `json:"password"`
	Profiledone bool
	Username    string
	City        string
	Language    string
	Local       bool
	Online      bool
	Profile_pic string
	Radius      int
	Aboutme     string
}

type Chat struct {
	SenderID   int       `json:"sender"`
	ReceiverID int       `json:"receiver"`
	Message    string    `json:"message"`
	Timestamp  time.Time `json:"timestamp"`
	Is_read    bool      `json:"is_read"`
}
