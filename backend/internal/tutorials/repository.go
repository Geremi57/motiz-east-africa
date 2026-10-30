package tutorials

import (
	"ignition/internal/database"
)

type Repository interface {
	CreateTutorial(tutorial *Tutorial) error
	GetTutorialsByMechanic(mechanicID string) ([]Tutorial, error)
	GetTutorialByID(id string) (*Tutorial, error)
	AddView(tutorialID string, userID int) error
	GetViewCount(tutorialID string) (int, error)
	GetAllTutorials() ([]Tutorial, error)
	UpdateTutorialStatus(id string, status string) error
	GetDashboardStats() (*DashboardStats, error)
	GetAllPublishedTutorials() ([]Tutorial, error)
	GetTutorialByIDAdmin(id string) (*Tutorial, error)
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
		category,
		content_type, is_sponsored, estimated_time,
		created_at,
		updated_at
	)
	VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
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
		t.Category,
		t.ContentType, t.IsSponsored, t.EstimatedTime,
		t.CreatedAt,
		t.UpdatedAt,
	)

	return err
}

func (r *SQLiteRepository) GetTutorialsByMechanic(mechanicID string) ([]Tutorial, error) {
	query := `
	SELECT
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
		category,
                content_type,
                is_sponsored,
		estimated_time,
		status,
		created_at,
		updated_at
	FROM tutorials
	WHERE mechanic_id = ?
	ORDER BY created_at DESC
	`

	rows, err := database.DB.Query(query, mechanicID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tutorials []Tutorial

	for rows.Next() {
		var t Tutorial

		err := rows.Scan(
			&t.ID,
			&t.MechanicID,
			&t.Title,
			&t.Description,
			&t.VideoURL,
			&t.Thumbnail,
			&t.Make,
			&t.Model,
			&t.Year,
			&t.Difficulty,
			&t.Category,
			&t.ContentType,
			&t.IsSponsored,
			&t.EstimatedTime,
			&t.Status,
			&t.CreatedAt,
			&t.UpdatedAt,
		)
		if err != nil {
			return nil, err
		}

		tutorials = append(tutorials, t)
	}

	return tutorials, nil
}

func (r *SQLiteRepository) GetTutorialByID(id string) (*Tutorial, error) {
	var tutorial Tutorial

	err := database.DB.QueryRow(`
		SELECT
			t.id,
			t.mechanic_id,
			u.firstname,
			u.lastname,
			u.shopname,
                        u.avatar,
			t.title,
			t.description,
			t.video_url,
			t.thumbnail,
			t.make,
			t.model,
			t.year,
			t.difficulty,
			t.category,
			t.content_type,
                    t.is_sponsored,
                    t.estimated_time,
			t.status,
			t.created_at,
			t.updated_at
		FROM tutorials t
		JOIN users u ON t.mechanic_id = u.id
		WHERE t.id = ?
		AND t.status = 'published'
	`, id).Scan(
		&tutorial.ID,
		&tutorial.MechanicID,
		&tutorial.Firstname,
		&tutorial.Lastname,
		&tutorial.ShopName,
		&tutorial.Avatar,
		&tutorial.Title,
		&tutorial.Description,
		&tutorial.VideoURL,
		&tutorial.Thumbnail,
		&tutorial.Make,
		&tutorial.Model,
		&tutorial.Year,
		&tutorial.Difficulty,
		&tutorial.Category,
		&tutorial.ContentType,
		&tutorial.IsSponsored,
		&tutorial.EstimatedTime,
		&tutorial.Status,
		&tutorial.CreatedAt,
		&tutorial.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &tutorial, nil
}

func (r *SQLiteRepository) AddView(tutorialID string, userID int) error {
	_, err := database.DB.Exec(`
		INSERT OR IGNORE INTO tutorial_views (tutorial_id, user_id)
		VALUES (?, ?)
	`, tutorialID, userID)

	return err
}

func (r *SQLiteRepository) GetViewCount(tutorialID string) (int, error) {
	var count int

	err := database.DB.QueryRow(`
		SELECT COUNT(*)
		FROM tutorial_views
		WHERE tutorial_id = ?
	`, tutorialID).Scan(&count)

	return count, err
}

func (r *SQLiteRepository) GetAllTutorials() ([]Tutorial, error) {
	rows, err := database.DB.Query(`
		SELECT
			t.id,
			t.mechanic_id,
			u.firstname,
			t.title,
			t.description,
			t.video_url,
			t.thumbnail,
			t.make,
			t.model,
			t.year,
			t.difficulty,
			t.category,
			t.content_type,
                    t.is_sponsored,
                    t.estimated_time,
			t.status,
			t.created_at,
			t.updated_at
		FROM tutorials t
		JOIN users u ON t.mechanic_id = u.id
		ORDER BY t.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tutorials []Tutorial

	for rows.Next() {
		var t Tutorial

		err := rows.Scan(
			&t.ID,
			&t.MechanicID,
			&t.Firstname,
			&t.Title,
			&t.Description,
			&t.VideoURL,
			&t.Thumbnail,
			&t.Make,
			&t.Model,
			&t.Year,
			&t.Difficulty,
			&t.Category,
			&t.ContentType,
			&t.IsSponsored,
			&t.EstimatedTime,
			&t.Status,
			&t.CreatedAt,
			&t.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		t.Views, _ = r.GetViewCount(t.ID)
		tutorials = append(tutorials, t)
	}

	return tutorials, nil
}

func (r *SQLiteRepository) UpdateTutorialStatus(id, status string) error {
	query := `
	UPDATE tutorials
	SET status = ?, updated_at = CURRENT_TIMESTAMP
	WHERE id = ?
	`

	_, err := database.DB.Exec(query, status, id)
	return err
}

func (r *SQLiteRepository) GetDashboardStats() (*DashboardStats, error) {
	stats := &DashboardStats{}

	database.DB.QueryRow(`
        SELECT COUNT(*)
        FROM users
        WHERE role='mechanic'
    `).Scan(&stats.Mechanics)

	database.DB.QueryRow(`
        SELECT COUNT(*)
        FROM tutorials
        WHERE status='pending'
    `).Scan(&stats.Pending)

	database.DB.QueryRow(`
        SELECT COUNT(*)
        FROM tutorials
        WHERE status='published'
    `).Scan(&stats.Published)

	database.DB.QueryRow(`
        SELECT COUNT(*)
        FROM tutorials
        WHERE status='rejected'
    `).Scan(&stats.Rejected)

	return stats, nil
}

func (r *SQLiteRepository) GetAllPublishedTutorials() ([]Tutorial, error) {
	rows, err := database.DB.Query(`
		SELECT
			t.id,
			t.mechanic_id,
			u.firstname,
			t.title,
			t.description,
			t.video_url,
			t.thumbnail,
			t.make,
			t.model,
			t.year,
			t.difficulty,
			t.category,
			t.content_type,
                    t.is_sponsored,
                    t.estimated_time,
			t.status,
			t.created_at,
			t.updated_at
		FROM tutorials t
		JOIN users u ON t.mechanic_id = u.id
		WHERE t.status='published'
		ORDER BY t.created_at DESC
	`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var tutorials []Tutorial

	for rows.Next() {
		var t Tutorial

		err := rows.Scan(
			&t.ID,
			&t.MechanicID,
			&t.Firstname,
			&t.Title,
			&t.Description,
			&t.VideoURL,
			&t.Thumbnail,
			&t.Make,
			&t.Model,
			&t.Year,
			&t.Difficulty,
			&t.Category,
			&t.ContentType,
			&t.IsSponsored,
			&t.EstimatedTime,
			&t.Status,
			&t.CreatedAt,
			&t.UpdatedAt,
		)

		if err != nil {
			return nil, err
		}

		t.Views, _ = r.GetViewCount(t.ID)
		tutorials = append(tutorials, t)
	}

	return tutorials, nil
}

func (r *SQLiteRepository) GetTutorialByIDAdmin(id string) (*Tutorial, error) {
	var tutorial Tutorial

	err := database.DB.QueryRow(`
		SELECT
			t.id,
			t.mechanic_id,
			u.firstname,
			u.lastname,
			u.shopname,
                        u.avatar,
			t.title,
			t.description,
			t.video_url,
			t.thumbnail,
			t.make,
			t.model,
			t.year,
			t.difficulty,
			t.category,
			t.content_type,
                    t.is_sponsored,
                    t.estimated_time,
			t.status,
			t.created_at,
			t.updated_at
		FROM tutorials t
		JOIN users u ON t.mechanic_id = u.id
		WHERE t.id = ?
	`, id).Scan(
		&tutorial.ID,
		&tutorial.MechanicID,
		&tutorial.Firstname,
		&tutorial.Lastname,
		&tutorial.ShopName,
		&tutorial.Avatar,
		&tutorial.Title,
		&tutorial.Description,
		&tutorial.VideoURL,
		&tutorial.Thumbnail,
		&tutorial.Make,
		&tutorial.Model,
		&tutorial.Year,
		&tutorial.Difficulty,
		&tutorial.Category,
		&tutorial.ContentType,
		&tutorial.IsSponsored,
		&tutorial.EstimatedTime,
		&tutorial.Status,
		&tutorial.CreatedAt,
		&tutorial.UpdatedAt,
	)

	if err != nil {
		return nil, err
	}

	return &tutorial, nil
}
