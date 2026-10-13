package community

import (
	"errors"
	"fmt"
)

type Service struct {
	repo *Repository
}

func NewService(repo *Repository) *Service {
	return &Service{
		repo: repo,
	}
}

func (s *Service) CreatePost(userID int, content string) (*Post, error) {

	post := &Post{
		UserID:  userID,
		Content: content,
	}

	err := s.repo.CreatePost(post)
	if err != nil {
		return nil, err
	}

	return post, nil
}

func (s *Service) CreatePostWithImages(
	userID int,
	content string,
	images []Image,
	groupID *int,
) (*Post, error) {

	if groupID != nil {
		member, err := s.repo.IsGroupMember(*groupID, userID)
		if err != nil {
			return nil, err
		}
		if !member {
			return nil, ErrNotGroupMember
		}
	}

	post := &Post{
		UserID:  userID,
		Content: content,
		Images:  images,
		GroupID: groupID,
	}

	if err := s.repo.CreatePost(post); err != nil {
		return nil, err
	}

	for i := range images {
		images[i].PostID = &post.ID

		if err := s.repo.AddPostImage(&images[i]); err != nil {
			// Clean up the post if image metadata insertion fails.
			_ = s.repo.DeletePost(post.ID)

			return nil, err
		}
	}

	post.Images = images

	return post, nil
}

func (s *Service) GetPosts(userID int) ([]Post, error) {
	return s.repo.GetPosts(userID)
}

var ErrNotGroupMember = errors.New("you must join this group to post or view it")

// GetGroupPosts returns a group's posts; private groups require membership.
func (s *Service) GetGroupPosts(userID, groupID int, private bool) ([]Post, error) {
	if private {
		member, err := s.repo.IsGroupMember(groupID, userID)
		if err != nil {
			return nil, err
		}
		if !member {
			return nil, ErrNotGroupMember
		}
	}
	return s.repo.GetGroupPosts(userID, groupID)
}

func (s *Service) GetPost(id int) (*Post, error) {
	return s.repo.GetPost(id)
}

func (s *Service) DeletePost(id int) error {
	return s.repo.DeletePost(id)
}

func (s *Service) CreateComment(
	postID int,
	parentCommentID *int,
	userID int,
	content string,
) (*Comment, error) {

	comment := &Comment{
		PostID:          postID,
		ParentCommentID: parentCommentID,
		UserID:          userID,
		Content:         content,
	}

	err := s.repo.CreateComment(comment)
	if err != nil {
		return nil, err
	}

	return comment, nil
}

func BuildCommentTree(comments []Comment) []Comment {
    lookup := make(map[int]*Comment)

    // Create lookup
    for i := range comments {
        comments[i].Replies = []Comment{}
        lookup[comments[i].ID] = &comments[i]
    }

    // Attach children
    for i := range comments {
        c := &comments[i]

        if c.ParentCommentID != nil {
            if parent, ok := lookup[*c.ParentCommentID]; ok {
                parent.Replies = append(parent.Replies, *c)
            }
        }
    }

    // Build roots AFTER replies are attached
    roots := []Comment{}
    for i := range comments {
        if comments[i].ParentCommentID == nil {
            roots = append(roots, comments[i])
        }
    }

    return roots
}

func (s *Service) GetComments(postID int) ([]Comment, error) {
	// return s.repo.GetComments(postID)
	comments, err := s.repo.GetComments(postID)

	if err != nil {
		return nil, err
	}

	tree := BuildCommentTree(comments)

	for _, c := range tree {
		fmt.Printf("Comment %d has %d replies\n", c.ID, len(c.Replies))
	}

	return BuildCommentTree(comments), nil
}

func (s *Service) AddPostImage(
	postID int,
	path string,
	mime string,
) error {

	image := &Image{
		PostID:   &postID,
		FilePath: path,
		MimeType: mime,
	}

	return s.repo.AddPostImage(image)
}

func (s *Service) LikePost(postID, userID int) error {
	return s.repo.LikePost(postID, userID)
}

func (s *Service) UnlikePost(postID, userID int) error {
	return s.repo.UnlikePost(postID, userID)
}

func (s *Service) LikeComment(commentID, userID int) error {
	return s.repo.LikeComment(commentID, userID)
}

func (s *Service) UnlikeComment(commentID, userID int) error {
	return s.repo.UnlikeComment(commentID, userID)
}

// func (s *Service) AddCommentImage(
// 	commentID int,
// 	path string,
// 	mime string,
// ) error {

// 	image := &Image{
// 		CommentID: &commentID,
// 		FilePath:  path,
// 		MimeType:  mime,
// 	}

// 	return s.repo.AddCommentImage(image)
// }

func (s *Service) AddCommentImage(
	commentID int,
	path string,
	mime string,
) error {

	image := &Image{
		CommentID: &commentID,
		FilePath:  path,
		MimeType:  mime,
	}

	return s.repo.AddCommentImage(image)
}
