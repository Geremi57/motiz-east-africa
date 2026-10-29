package auth

import (
	"database/sql"
	"encoding/json"
	"net/http"
	"strings"

	"ignition/internal/database"
)

func PublicProfile(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	username := strings.ToLower(
		strings.ReplaceAll(strings.TrimSpace(r.PathValue("username")), " ", ""),
	)

	if username == "" {
		http.Error(w, `{"error":"username is required"}`, http.StatusBadRequest)
		return
	}

	var (
		id                           int
		firstname, lastname, role    string
		shopname                     string
		avatar, aboutme              sql.NullString
		location, website, createdat sql.NullString
		postCount                    int
	)

	err := database.DB.QueryRow(`
		SELECT
			u.id,
			u.firstname,
			u.lastname,
			u.avatar,
			u.aboutme,
			u.location,
			u.website,
			u.role,
			u.shopname,
			u.createdat,
			(SELECT COUNT(*) FROM posts p WHERE p.user_id = u.id)
		FROM users u
		WHERE LOWER(REPLACE(u.firstname || u.lastname, ' ', '')) = ?
		LIMIT 1
	`, username).Scan(
		&id,
		&firstname,
		&lastname,
		&avatar,
		&aboutme,
		&location,
		&website,
		&role,
		&shopname,
		&createdat,
		&postCount,
	)

	if err != nil {
		if err == sql.ErrNoRows {
			http.Error(w, `{"error":"user not found"}`, http.StatusNotFound)
			return
		}

		http.Error(w, `{"error":"failed to retrieve profile"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")

	json.NewEncoder(w).Encode(map[string]interface{}{
		"id":          id,
		"username":    strings.ToLower(strings.ReplaceAll(firstname+lastname, " ", "")),
		"firstname":   firstname,
		"lastname":    lastname,
		"displayName": strings.TrimSpace(firstname + " " + lastname),
		"avatar":      nullStringValue(avatar),
		"aboutme":     nullStringValue(aboutme),
		"location":    nullStringValue(location),
		"website":     nullStringValue(website),
		"role":        role,
		"shopname":    shopname,
		"createdat":   nullStringValue(createdat),
		"postCount":   postCount,
	})
}
