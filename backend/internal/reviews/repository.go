package reviews

import "ignition/internal/database"

type Repository interface {
	CreateReview(review *Review) error
	GetTutorialReviews(tutorialID string) ([]Review, error)
	GetTutorialRating(tutorialID string) (float64, int, error)
}

type SQLiteRepository struct{}

func NewRepository() Repository {
	return &SQLiteRepository{}
}

func (r *SQLiteRepository) CreateReview(review *Review) error {
	_, err := database.DB.Exec(`
	INSERT INTO tutorial_reviews(
		id,
		tutorial_id,
		user_id,
		rating,
		comment
	)
	VALUES(?,?,?,?,?)
	`,
		review.ID,
		review.TutorialID,
		review.UserID,
		review.Rating,
		review.Comment,
	)

	return err
}

func (r *SQLiteRepository) GetTutorialReviews(tutorialID string) ([]Review, error) {

	rows, err := database.DB.Query(`
	SELECT
		r.id,
		r.tutorial_id,
		r.user_id,
		u.firstname,
		r.rating,
		r.comment,
		r.created_at
	FROM tutorial_reviews r
	JOIN users u
	ON u.id = r.user_id
	WHERE r.tutorial_id=?
	ORDER BY r.created_at DESC
	`, tutorialID)

	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var reviews []Review

	for rows.Next() {

		var review Review

		err := rows.Scan(
			&review.ID,
			&review.TutorialID,
			&review.UserID,
			&review.Firstname,
			&review.Rating,
			&review.Comment,
			&review.CreatedAt,
		)

		if err != nil {
			return nil, err
		}

		reviews = append(reviews, review)
	}

	return reviews, nil
}

func (r *SQLiteRepository) GetTutorialRating(tutorialID string) (float64, int, error) {

	var avg float64
	var count int

	err := database.DB.QueryRow(`
	SELECT
		COALESCE(AVG(rating),0),
		COUNT(*)
	FROM tutorial_reviews
	WHERE tutorial_id=?
	`, tutorialID).Scan(&avg, &count)

	return avg, count, err
}
