package reviews

import "time"

type Review struct {
	ID         string    `json:"id"`
	TutorialID string    `json:"tutorial_id"`
	UserID     int       `json:"user_id"`

	Firstname string `json:"firstname"`

	Rating  int    `json:"rating"`
	Comment string `json:"comment"`

	CreatedAt time.Time `json:"created_at"`
}