package community

import (
	"database/sql"
	"fmt"
	"ignition/internal/database"
	"strconv"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{
		db: db,
	}
}

func (r *Repository) CreatePost(post *Post) error {
	result, err := r.db.Exec(`
		INSERT INTO posts (user_id, content)
		VALUES (?, ?)
	`, post.UserID, post.Content)

	if err != nil {
		return err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return err
	}

	post.ID = int(id)

	return nil
}
func (r *Repository) GetPosts(userID int) ([]Post, error) {
	rows, err := r.db.Query(`
		SELECT
			p.id,
			p.user_id,
			p.content,
			p.created_at,

			COUNT(DISTINCT pl.user_id) AS likes,

			EXISTS (
				SELECT 1
				FROM post_likes my_like
				WHERE my_like.post_id = p.id
				AND my_like.user_id = ?
			) AS liked,

			u.id,
			u.firstname,
			u.lastname,
			u.role,
			u.avatar,
			u.shopname

		FROM posts p

		JOIN users u
			ON u.id = p.user_id

		LEFT JOIN post_likes pl
			ON p.id = pl.post_id

		GROUP BY
			p.id,
			p.user_id,
			p.content,
			p.created_at,
			u.id,
			u.firstname,
			u.lastname,
			u.role,
			u.avatar,
			u.shopname

		ORDER BY p.created_at DESC
	`, userID)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	var posts []Post

	for rows.Next() {
		var p Post

		err := rows.Scan(
			&p.ID,
			&p.UserID,
			&p.Content,
			&p.CreatedAt,
			&p.Likes,
			&p.Liked,

			&p.User.ID,
			&p.User.FirstName,
			&p.User.LastName,
			&p.User.Role,
			&p.User.Avatar,
			&p.User.ShopName,
		)

		if err != nil {
			return nil, err
		}

		images, err := r.GetPostImages(p.ID)
		if err != nil {
			return nil, err
		}

		p.Images = images

		posts = append(posts, p)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return posts, nil
}


func (r *Repository) GetPost(id int) (*Post, error) {

	post := &Post{}

	err := r.db.QueryRow(`
		SELECT
    p.id,
    p.user_id,
    p.content,
    p.created_at,

    u.firstname,
    u.lastname,
    u.role,

    COUNT(DISTINCT pl.user_id) AS likes,
    COUNT(DISTINCT c.id) AS comments

FROM posts p

JOIN users u
ON p.user_id = u.id

LEFT JOIN post_likes pl
ON p.id = pl.post_id

LEFT JOIN comments c
ON p.id = c.post_id

GROUP BY p.id

ORDER BY p.created_at DESC
		WHERE id = ?
	`, id).Scan(
		&post.ID,
		&post.UserID,
		&post.Content,
		&post.CreatedAt,

		&post.User.FirstName,
		&post.User.LastName,
		&post.User.Role,

		&post.Likes,
		&post.Comments,
	)

	if err != nil {
		return nil, err
	}

	return post, nil
}

func (r *Repository) DeletePost(id int) error {

	_, err := r.db.Exec(`
		DELETE FROM posts
		WHERE id = ?
	`, id)

	return err
}

func (r *Repository) GetPostImages(postID int) ([]Image, error) {
	rows, err := r.db.Query(`
		SELECT
			id,
			post_id,
			comment_id,
			file_path,
			mime_type
		FROM post_images
		WHERE post_id = ?
		ORDER BY id ASC
	`, postID)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	var images []Image

	for rows.Next() {
		var image Image

		if err := rows.Scan(
			&image.ID,
			&image.PostID,
			&image.CommentID,
			&image.FilePath,
			&image.MimeType,
		); err != nil {
			return nil, err
		}

		images = append(images, image)
	}

	if err := rows.Err(); err != nil {
		return nil, err
	}

	return images, nil
}

func (r *Repository) CreateComment(comment *Comment) error {

	result, err := r.db.Exec(`
INSERT INTO comments(post_id,parent_comment_id,user_id,content)
VALUES(?,?,?,?)
`,
		comment.PostID,
		comment.ParentCommentID,
		comment.UserID,
		comment.Content,
	)
	if err != nil {
		return err
	}

	id, err := result.LastInsertId()
	if err != nil {
		return err
	}

	comment.ID = int(id)

	return nil
}

func (r *Repository) GetComments(postID int) ([]Comment, error) {

	rows, err := database.DB.Query(`
SELECT
c.id,
c.post_id,
c.user_id,
c.content,
c.parent_comment_id,
c.created_at,

u.firstname,
u.lastname,
u.role,

COUNT(cl.user_id) as likes

FROM comments c

JOIN users u
ON c.user_id=u.id

LEFT JOIN comment_likes cl
ON c.id=cl.comment_id

WHERE c.post_id=?

GROUP BY c.id

ORDER BY c.created_at ASC
`, postID)

	if err != nil {
		return nil, err
	}

	defer rows.Close()

	var comments []Comment

	for rows.Next() {

		var c Comment

		if err := rows.Scan(
			&c.ID,
			&c.PostID,
			&c.UserID,
			&c.Content,
			&c.ParentCommentID,
			&c.CreatedAt,

			&c.User.FirstName,
			&c.User.LastName,
			&c.User.Role,

			&c.Likes,
		); err != nil {
			return nil, err
		}

		comments = append(comments, c)
	}

	for _, c := range comments {
		parent := "nil"
		if c.ParentCommentID != nil {
			parent = strconv.Itoa(*c.ParentCommentID)
		}

		fmt.Printf("Comment %d -> Parent %s\n", c.ID, parent)
	}

	return comments, nil
}

func (r *Repository) AddPostImage(image *Image) error {

	_, err := r.db.Exec(`
		INSERT INTO post_images (
			post_id,
			file_path,
			mime_type
		)
		VALUES (?, ?, ?)
	`,
		image.PostID,
		image.FilePath,
		image.MimeType,
	)

	return err
}

func (r *Repository) LikePost(postID, userID int) error {
	_, err := database.DB.Exec(`
	INSERT OR IGNORE INTO post_likes(post_id,user_id)
	VALUES(?,?)
	`, postID, userID)

	return err
}

func (r *Repository) UnlikePost(postID, userID int) error {

	_, err := database.DB.Exec(`
	DELETE FROM post_likes
	WHERE post_id=? AND user_id=?
	`, postID, userID)

	return err
}

func (r *Repository) LikeComment(commentID, userID int) error {

	_, err := database.DB.Exec(`
	INSERT OR IGNORE INTO comment_likes(comment_id,user_id)
	VALUES(?,?)
	`, commentID, userID)

	return err
}
func (r *Repository) BuildCommentTree(comments []Comment) []Comment {

	nodes := map[int]*Comment{}

	for i := range comments {
		nodes[comments[i].ID] = &comments[i]
	}

	var roots []Comment

	for i := range comments {

		c := &comments[i]

		if c.ParentCommentID == nil {

			roots = append(roots, *c)

			continue
		}

		parent, ok := nodes[*c.ParentCommentID]
		if !ok {
			continue
		}

		parent.Replies = append(parent.Replies, *c)

	}

	return roots

}

func (r *Repository) UnlikeComment(commentID, userID int) error {

	_, err := database.DB.Exec(`
	DELETE FROM comment_likes
	WHERE comment_id=? AND user_id=?
	`, commentID, userID)

	return err
}

func (r *Repository) AddCommentImage(image *Image) error {

	_, err := r.db.Exec(`
	INSERT INTO post_images(
		comment_id,
		file_path,
		mime_type
	)
	VALUES(?,?,?)
	`,
		image.CommentID,
		image.FilePath,
		image.MimeType,
	)

	return err
}
