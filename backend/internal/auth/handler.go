package auth

import (
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"time"

	"ignition/internal/database"

	"github.com/gofrs/uuid/v5"
	"golang.org/x/crypto/bcrypt"
)

type RegisterRequest struct {
	FirstName string `json:"firstName"`
	LastName  string `json:"lastName"`
	ShopName string `json:"shopName"`
	Email    string `json:"email"`
	Password string `json:"password"`
	AboutMe  string `json:"aboutMe"`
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

	log.Printf("%+v\n", req)

	hash, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		w.WriteHeader(http.StatusInternalServerError)
		json.NewEncoder(w).Encode(map[string]string{"error": "something went wrong"})
		return
	}

	_, err = database.DB.Exec(
		"INSERT INTO users (firstname, lastname, passwordhash, email, aboutme, shopName) VALUES (?,?, ?, ?, ?, ?)",
		req.FirstName, req.LastName, string(hash), req.Email, req.AboutMe, req.ShopName,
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
	var username string

	err = database.DB.QueryRow(
		"SELECT id, firstname FROM users WHERE email = ?",
		req.Email).Scan(&id, &username)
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
		SameSite: http.SameSiteLaxMode,
		Path:     "/",
	})

	w.WriteHeader(http.StatusOK)
	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "login successfull",
		"user": map[string]interface{}{
			"id":       id,
			"username": username,
			"email":    req.Email,
		},
	})

	// http.Redirect(w, r, "/", http.StatusSeeOther)

	// fmt.Println(hashedPassword)
}
