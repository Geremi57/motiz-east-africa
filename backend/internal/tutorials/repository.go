package tutorials

import (
	"ignition/internal/database"
)

type Repository interface {
	CreateTutorial(tutorial *Tutorial) error
}


type SQLiteRepository struct{}

func NewRepository() Repository {
    return &SQLiteRepository{}
}


func (r *SQLiteRepository) CreateTutorial(t *Tutorial) error {
	query := `
	INSERT INTO tutorials (
		id,
		mechanic_id,
		title,
		description,
		video_url,
		thumbnail,
		make,
		model,
		year,
		difficulty,
		estimated_time,
		created_at,
		updated_at
	)
	VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
	`

	_, err := database.DB.Exec(
		query,
		t.ID,
		t.MechanicID,
		t.Title,
		t.Description,
		t.VideoURL,
		t.Thumbnail,
		t.Make,
		t.Model,
		t.Year,
		t.Difficulty,
		t.EstimatedTime,
		t.CreatedAt,
		t.UpdatedAt,
	)

	return err
}