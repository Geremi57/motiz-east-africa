package auth

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"os"
	"strings"
	"time"

	"ignition/internal/database"

	"github.com/gofrs/uuid/v5"
	"golang.org/x/crypto/bcrypt"
)

type RegisterRequest struct {
	FirstName string         `json:"firstName"`
	LastName  string         `json:"lastName"`
	Avatar    sql.NullString `json:"avatar"`
	ShopName  string         `json:"shopName"`
	Email     string         `json:"email"`
	Password  string         `json:"password"`
	AboutMe   string         `json:"aboutMe"`
	Role      string         `json:"role"`
}

type LoginRequest struct {
	Email    string `json:"email"`
	Password string `json:"password"`
}

func isAdminEmail(email string) bool {
	email = strings.TrimSpace(email)
	if email == "" {
		return false
	}

	for _, adminEmail := range strings.Split(os.Getenv("ADMIN_EMAIL"), ",") {
		if strings.EqualFold(email, strings.TrimSpace(adminEmail)) {
			return true
		}
	}

	return false
}

func Register(w http.ResponseWriter, r *http.Request) {
	// username := r.FormValue("username")

	// email := r.FormValue("email")

	// password := r.FormValue("password")

	// confPassword := r.FormValue("confirmPassword")

	// if confPassword == "" || username == "" || password == "" || email == "" {
	// 	http.Error(w, "all fields are required", http.StatusBadRequest)
	// 	return
	// }
	w.Header().Set("Content-Type", "application/json")

	var req RegisterRequest

	err := json.NewDecoder(r.Body).Decode(&req)
	if err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": "something went wrong"})
		return
	}

	if isAdminEmail(req.Email) {
		req.Role = "admin"
	}

	_, err = database.DB.Exec(
		"INSERT INTO users (firstname, avatar, lastname, passwordhash, email, aboutme, shopName, role) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
		req.FirstName, req.Avatar, req.LastName, string(hash), req.Email, req.AboutMe, req.ShopName, req.Role,
	)
	if err != nil {
		w.WriteHeader(http.StatusConflict)
		json.NewEncoder(w).Encode(map[string]string{"error": "email is already taken"})
		log.Println(err)
		return
	}

	fmt.Println("saved")

	// w.WriteHeader(http.StatusCreated)
	// json.NewEncoder(w).Encode(map[string]string{"message": "registration successful"})

	var id int
	var username, role string

	err = database.DB.QueryRow(
		"SELECT id, firstname, role FROM users WHERE email = ?",
		req.Email).Scan(&id, &username, &role)
	if err != nil {
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "invalid email or password"})
		return
	}

	addUid, err := uuid.NewV4()
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": "Internal server breaked -v-"})
		return
	}

	sessionID := addUid.String()
	expiry := time.Now().Add(24 * time.Hour)

	_, err = database.DB.Exec("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
		sessionID, id, expiry)
	if err != nil {
		log.Println("session insert error:", err)
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": "something went wrong"})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		Expires:  expiry,
		HttpOnly: true,
		Path:     "/",

		SameSite: http.SameSiteNoneMode,
		Secure:   true,
	})

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "login successfull",
		"user": map[string]interface{}{
			"id":       id,
			"username": username,
			"email":    req.Email,
			"role":     role,
		},
	})

	// http.Redirect(w, r, "/", http.StatusSeeOther)

}

func Login(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var logReq LoginRequest

	if err := json.NewDecoder(r.Body).Decode(&logReq); err != nil {
		w.WriteHeader(http.StatusBadRequest)
		json.NewEncoder(w).Encode(map[string]string{"error": "invalid request body"})
		return
	}

	var id int
	var username, passwordHash, role string

	err := database.DB.QueryRow(
		"SELECT id, firstname, passwordhash, role FROM users WHERE email = ?",
		logReq.Email).Scan(&id, &username, &passwordHash, &role)
	if err != nil {
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "invalid email or password"})
		return
	}

	fmt.Println([]byte(passwordHash))
	fmt.Println([]byte(logReq.Password))

	if err := bcrypt.CompareHashAndPassword([]byte(passwordHash), []byte(logReq.Password)); err != nil {
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "invalid email or password"})
		return

	}

	addUid, err := uuid.NewV4()

	if err != nil {
		http.Error(w, "internal error", http.StatusInternalServerError)
		return
	}

	database.DB.Exec("DELETE FROM sessions WHERE user_id = ?", id)

	sessionID := addUid.String()
	expiry := time.Now().Add(24 * time.Hour)

	_, err = database.DB.Exec("INSERT INTO sessions (id, user_id, expires_at) VALUES (?, ?, ?)",
		sessionID, id, expiry)
	if err != nil {
		log.Println("session insert error:", err)
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": "something went wrong"})
		return
	}

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    sessionID,
		Expires:  expiry,
		HttpOnly: true,
		Path:     "/",

		SameSite: http.SameSiteNoneMode,
		Secure:   true,
	})

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "login successfull",
		"user": map[string]interface{}{
			"id":       id,
			"username": username,
			"email":    logReq.Email,
			"role":     role,
		},
	})

}

func nullStringValue(value sql.NullString) interface{} {
	if !value.Valid {
		return nil
	}

	return value.String
}

func Me(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	cookie, err := r.Cookie("session_id")
	if err != nil {
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "not logged in"})
		return
	}

	var userID int

	var aboutme, location, website, createdat sql.NullString
	var firstname, lastname, email, role, shopName string
	var avatar sql.NullString
	err = database.DB.QueryRow(`
        SELECT u.id, u.firstname, u.lastname, u.email, u.avatar, u.aboutme, u.location, u.website, u.role, u.shopname, u.createdat
        FROM users u 
        JOIN sessions s ON s.user_id = u.id 
        WHERE s.id = ? AND s.expires_at > CURRENT_TIMESTAMP
    `, cookie.Value).Scan(
		&userID,
		&firstname,
		&lastname,
		&email,
		&avatar,
		&aboutme,
		&location,
		&website,
		&role,
		&shopName,
		&createdat,
	)
	if err != nil {
		w.WriteHeader(http.StatusUnauthorized)
		fmt.Println(err)
		json.NewEncoder(w).Encode(map[string]string{"error": "session expired"})
		return
	}

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"id":        userID,
		"firstname": firstname,
		"lastname":  lastname,
		"username":  strings.ToLower(strings.ReplaceAll(firstname+lastname, " ", "")),
		"email":     email,
		"avatar":    nullStringValue(avatar),
		"aboutme":   nullStringValue(aboutme),
		"location":  nullStringValue(location),
		"website":   nullStringValue(website),
		"role":      role,
		"shopname":  shopName,
		"createdat": createdat,
	})
}

func Logout(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("content-Type", "application/json")

	cookie, err := r.Cookie("session_id")
	if err != nil {
		w.WriteHeader(http.StatusUnauthorized)
		json.NewEncoder(w).Encode(map[string]string{"error": "not logged in"})
		return
	}

	database.DB.Exec("DELETE FROM sessions WHERE id = ?", cookie.Value)

	http.SetCookie(w, &http.Cookie{
		Name:     "session_id",
		Value:    "",
		Expires:  time.Unix(0, 0),
		HttpOnly: true,
		Path:     "/",
	})

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]string{"message": "logged out"})

}

func MakeAdminHandler(w http.ResponseWriter, r *http.Request) {

	fmt.Println("Method inferred")

	fmt.Println("ADMIN_SECRET loaded:", os.Getenv("ADMIN_SECRET") != "")
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	secret := r.Header.Get("X-Admin-Secret")
	if secret != os.Getenv("ADMIN_SECRET") {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	email := r.URL.Query().Get("email")

	if email == "" {
		http.Error(w, "missing email", http.StatusBadRequest)
		return
	}

	if !isAdminEmail(email) {
		http.Error(w, "forbidden", http.StatusForbidden)
		return
	}

	result, err := database.DB.Exec(
		"UPDATE users SET role = 'admin' WHERE LOWER(email) = LOWER(?)",
		email,
	)

	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	rows, err := result.RowsAffected()
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	if rows == 0 {
		http.Error(w, "user not found", http.StatusNotFound)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "user promoted to admin",
	})
}

func GetUserID(r *http.Request) (int, error) {
	cookie, err := r.Cookie("session_id")
	if err != nil {
		return 0, err
	}

	var userID int

	err = database.DB.QueryRow(`
		SELECT u.id
		FROM users u
		JOIN sessions s
			ON s.user_id = u.id
		WHERE s.id = ?
		  AND s.expires_at > CURRENT_TIMESTAMP
	`, cookie.Value).Scan(&userID)

	if err != nil {
		return 0, err
	}

	return userID, nil
}
