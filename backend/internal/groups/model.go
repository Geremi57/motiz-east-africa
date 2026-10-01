package groups

import (
	"errors"
	"time"
)

const (
	RoleOwner  = "owner"
	RoleAdmin  = "admin"
	RoleMember = "member"
)

var (
	ErrNotFound     = errors.New("group not found")
	ErrForbidden    = errors.New("you do not have permission to do that")
	ErrInvalid      = errors.New("invalid group details")
	ErrOwnerLeave   = errors.New("owners cannot leave their own group; delete it or hand it over first")
	ErrPrivateGroup = errors.New("this group is private")
)

// Categories a group can belong to. Kept small on purpose.
var Categories = map[string]bool{
	"scene":       true, // city / regional scenes
	"marque":      true, // brands & models
	"offroad":     true, // 4x4 & overlanding
	"motorsport":  true,
	"classics":    true,
	"builds":      true,
	"photography": true,
	"roadtrips":   true,
}

type Owner struct {
	ID        int     `json:"id"`
	FirstName string  `json:"firstName"`
	LastName  string  `json:"lastName"`
	Avatar    *string `json:"avatar"`
	Role      string  `json:"role"`
}

type Group struct {
	ID          int       `json:"id"`
	Name        string    `json:"name"`
	Description string    `json:"description"`
	Category    string    `json:"category"`
	Location    string    `json:"location"`
	Avatar      *string   `json:"avatar"`
	Cover       *string   `json:"cover"`
	OwnerID     int       `json:"owner_id"`
	Visibility  string    `json:"visibility"`
	CreatedAt   time.Time `json:"created_at"`
	UpdatedAt   time.Time `json:"updated_at"`

	MemberCount int        `json:"member_count"`
	PostCount   int        `json:"post_count"`
	LastPostAt  *time.Time `json:"last_post_at"`
	Owner       Owner      `json:"owner"`
	// Role of the requesting user in this group, empty when not a member.
	MyRole string `json:"my_role"`
}

type Member struct {
	UserID    int       `json:"user_id"`
	FirstName string    `json:"firstName"`
	LastName  string    `json:"lastName"`
	Avatar    *string   `json:"avatar"`
	UserRole  string    `json:"user_role"`
	Role      string    `json:"role"`
	JoinedAt  time.Time `json:"joined_at"`
}

type GroupInput struct {
	Name        string
	Description string
	Category    string
	Location    string
	Visibility  string
	Avatar      *string
	Cover       *string
}
