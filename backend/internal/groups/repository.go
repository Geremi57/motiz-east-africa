package groups

import (
	"database/sql"
	"errors"
	"strings"
	"time"
)

type Repository struct {
	db *sql.DB
}

func NewRepository(db *sql.DB) *Repository {
	return &Repository{db: db}
}

const groupSelect = `
	SELECT
		g.id, g.name, g.description, g.category, g.location,
		g.avatar, g.cover, g.owner_id, g.visibility, g.created_at, g.updated_at,
		(SELECT COUNT(*) FROM group_members m WHERE m.group_id = g.id) AS member_count,
		(SELECT COUNT(*) FROM posts p WHERE p.group_id = g.id) AS post_count,
		(SELECT MAX(p.created_at) FROM posts p WHERE p.group_id = g.id) AS last_post_at,
		u.id, u.firstname, u.lastname, u.avatar, u.role,
		COALESCE((SELECT role FROM group_members me WHERE me.group_id = g.id AND me.user_id = ?), '') AS my_role
	FROM groups g
	JOIN users u ON u.id = g.owner_id
`

func scanGroup(sc interface{ Scan(...any) error }) (*Group, error) {
	var g Group
	var lastPost sql.NullString
	if err := sc.Scan(
		&g.ID, &g.Name, &g.Description, &g.Category, &g.Location,
		&g.Avatar, &g.Cover, &g.OwnerID, &g.Visibility, &g.CreatedAt, &g.UpdatedAt,
		&g.MemberCount, &g.PostCount, &lastPost,
		&g.Owner.ID, &g.Owner.FirstName, &g.Owner.LastName, &g.Owner.Avatar, &g.Owner.Role,
		&g.MyRole,
	); err != nil {
		return nil, err
	}
	if lastPost.Valid {
		for _, layout := range []string{time.RFC3339Nano, "2006-01-02 15:04:05", "2006-01-02T15:04:05Z"} {
			if t, err := time.Parse(layout, lastPost.String); err == nil {
				g.LastPostAt = &t
				break
			}
		}
	}
	return &g, nil
}

// List returns groups visible to the viewer, optionally filtered by search,
// category, or only groups the viewer belongs to.
func (r *Repository) List(viewerID int, q, category string, mine bool) ([]Group, error) {
	where := []string{"(g.visibility = 'public' OR EXISTS (SELECT 1 FROM group_members v WHERE v.group_id = g.id AND v.user_id = ?))"}
	args := []any{viewerID, viewerID}

	if q = strings.TrimSpace(q); q != "" {
		where = append(where, "(g.name LIKE ? OR g.description LIKE ? OR g.location LIKE ?)")
		like := "%" + q + "%"
		args = append(args, like, like, like)
	}
	if category != "" {
		where = append(where, "g.category = ?")
		args = append(args, category)
	}
	if mine {
		where = append(where, "EXISTS (SELECT 1 FROM group_members mm WHERE mm.group_id = g.id AND mm.user_id = ?)")
		args = append(args, viewerID)
	}

	query := groupSelect + " WHERE " + strings.Join(where, " AND ") +
		" ORDER BY member_count DESC, g.created_at DESC LIMIT 100"

	rows, err := r.db.Query(query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []Group{}
	for rows.Next() {
		g, err := scanGroup(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, *g)
	}
	return out, rows.Err()
}

func (r *Repository) Get(viewerID, id int) (*Group, error) {
	g, err := scanGroup(r.db.QueryRow(groupSelect+" WHERE g.id = ?", viewerID, id))
	if errors.Is(err, sql.ErrNoRows) {
		return nil, ErrNotFound
	}
	return g, err
}

// Create inserts the group and its owner membership in one transaction.
func (r *Repository) Create(ownerID int, in GroupInput) (int, error) {
	tx, err := r.db.Begin()
	if err != nil {
		return 0, err
	}
	defer tx.Rollback()

	res, err := tx.Exec(`
		INSERT INTO groups (name, description, category, location, avatar, cover, owner_id, visibility)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?)
	`, in.Name, in.Description, in.Category, in.Location, in.Avatar, in.Cover, ownerID, in.Visibility)
	if err != nil {
		return 0, err
	}
	id, err := res.LastInsertId()
	if err != nil {
		return 0, err
	}
	if _, err := tx.Exec(`INSERT INTO group_members (group_id, user_id, role) VALUES (?, ?, 'owner')`, id, ownerID); err != nil {
		return 0, err
	}
	return int(id), tx.Commit()
}

func (r *Repository) Update(id int, in GroupInput) error {
	_, err := r.db.Exec(`
		UPDATE groups SET
			name = ?, description = ?, category = ?, location = ?, visibility = ?,
			avatar = COALESCE(?, avatar),
			cover = COALESCE(?, cover),
			updated_at = CURRENT_TIMESTAMP
		WHERE id = ?
	`, in.Name, in.Description, in.Category, in.Location, in.Visibility, in.Avatar, in.Cover, id)
	return err
}

func (r *Repository) Delete(id int) error {
	_, err := r.db.Exec(`DELETE FROM groups WHERE id = ?`, id)
	return err
}

func (r *Repository) Role(groupID, userID int) (string, error) {
	var role string
	err := r.db.QueryRow(`SELECT role FROM group_members WHERE group_id = ? AND user_id = ?`, groupID, userID).Scan(&role)
	if errors.Is(err, sql.ErrNoRows) {
		return "", nil
	}
	return role, err
}

func (r *Repository) AddMember(groupID, userID int, role string) error {
	_, err := r.db.Exec(`INSERT OR IGNORE INTO group_members (group_id, user_id, role) VALUES (?, ?, ?)`, groupID, userID, role)
	return err
}

func (r *Repository) RemoveMember(groupID, userID int) error {
	_, err := r.db.Exec(`DELETE FROM group_members WHERE group_id = ? AND user_id = ?`, groupID, userID)
	return err
}

func (r *Repository) SetRole(groupID, userID int, role string) error {
	_, err := r.db.Exec(`UPDATE group_members SET role = ? WHERE group_id = ? AND user_id = ?`, role, groupID, userID)
	return err
}

func (r *Repository) Members(groupID int) ([]Member, error) {
	rows, err := r.db.Query(`
		SELECT u.id, u.firstname, u.lastname, u.avatar, u.role, m.role, m.joined_at
		FROM group_members m
		JOIN users u ON u.id = m.user_id
		WHERE m.group_id = ?
		ORDER BY CASE m.role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, m.joined_at ASC
	`, groupID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []Member{}
	for rows.Next() {
		var m Member
		if err := rows.Scan(&m.UserID, &m.FirstName, &m.LastName, &m.Avatar, &m.UserRole, &m.Role, &m.JoinedAt); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}
