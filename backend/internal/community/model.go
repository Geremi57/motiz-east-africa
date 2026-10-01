package community

import (
	"database/sql"
	"time"
)

type Post struct {
	ID        int       `json:"id"`
	UserID    int       `json:"user_id"`
	Content   string    `json:"content"`
	CreatedAt time.Time `json:"created_at"`

	Likes    int `json:"likes"`
	Comments int `json:"comments"`
	Liked bool `json:"liked"`
	User   User    `json:"user"`
	Images []Image `json:"images"`

	GroupID   *int    `json:"group_id"`
	GroupName *string `json:"group_name"`
}

type User struct {
	ID        string         `json:"ID"`
	FirstName string         `json:"firstName"`
	LastName  string         `json:"lastName"`
	ShopName  string         `json:"shopName"`
	Avatar    sql.NullString `json:"avatar"`
	Email     string         `json:"email"`
	Password  string         `json:"password"`
	AboutMe   string         `json:"aboutMe"`
	Role      string         `json:"role"`
}

type Comment struct {
	ID              int       `json:"id"`
	PostID          int       `json:"post_id"`
	UserID          int       `json:"user_id"`
	ParentCommentID *int      `json:"parent_comment_id"`
	Content         string    `json:"content"`
	CreatedAt       time.Time `json:"created_at"`

	User    User      `json:"user"`
	Likes   int       `json:"likes"`
	Replies []Comment `json:"replies"`
}

type Image struct {
	ID        int    `json:"id"`
	PostID    *int   `json:"post_id,omitempty"`
	CommentID *int   `json:"comment_id,omitempty"`
	FilePath  string `json:"file_path"`
	MimeType  string `json:"mime_type"`
}

type CreatePostRequest struct {
	Content string `json:"content"`
	// UserID  int    `json:"user_id"`
}

type CreateCommentRequest struct {
	PostID          int    `json:"post_id"`
	UserID          int    `json:"user_id"`
	Content         string `json:"content"`
	ParentCommentID *int   `json:"parent_comment_id"`
}

type PostLike struct {
	PostID int `json:"post_id"`
	UserID int `json:"user_id"`
}

type CommentLike struct {
	CommentID int `json:"comment_id"`
	UserID    int `json:"user_id"`
}
