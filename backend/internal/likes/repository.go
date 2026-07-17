package likes

import "ignition/internal/database"

type Repository interface {
	ToggleLike(tutorialID string, userID int) error
	GetLikeCount(tutorialID string) (int, error)
	HasLiked(tutorialID string, userID int) (bool, error)
}

type SQLiteRepository struct{}

func NewRepository() Repository {
	return &SQLiteRepository{}
}



func (r *SQLiteRepository) ToggleLike(tutorialID string, userID int) error {

	var exists int

	err := database.DB.QueryRow(`
	SELECT COUNT(*)
	FROM tutorial_likes
	WHERE tutorial_id=? AND user_id=?
	`, tutorialID, userID).Scan(&exists)

	if err != nil {
		return err
	}

	if exists > 0 {

		_, err = database.DB.Exec(`
		DELETE FROM tutorial_likes
		WHERE tutorial_id=? AND user_id=?
		`, tutorialID, userID)

		return err
	}

	_, err = database.DB.Exec(`
	INSERT INTO tutorial_likes(tutorial_id,user_id)
	VALUES(?,?)
	`, tutorialID, userID)

	return err
}

func (r *SQLiteRepository) GetLikeCount(id string) (int, error) {

	var count int

	err := database.DB.QueryRow(`
	SELECT COUNT(*)
	FROM tutorial_likes
	WHERE tutorial_id=?
	`, id).Scan(&count)

	return count, err
}

func (r *SQLiteRepository) HasLiked(id string, userID int) (bool, error) {

	var exists int

	err := database.DB.QueryRow(`
	SELECT COUNT(*)
	FROM tutorial_likes
	WHERE tutorial_id=? AND user_id=?
	`, id, userID).Scan(&exists)

	return exists > 0, err
}