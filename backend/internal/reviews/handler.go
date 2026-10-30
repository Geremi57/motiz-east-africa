package reviews

import (
	"encoding/json"
	"fmt"
	"ignition/internal/database"
	"net/http"

	"github.com/google/uuid"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func (h *Handler) CreateReview(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	tutorialID := r.PathValue("id")

	var req struct {
		Rating  int    `json:"rating"`
		Comment string `json:"comment"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid request body", http.StatusBadRequest)
		return
	}

	if req.Rating < 1 || req.Rating > 5 {
		http.Error(w, "Rating must be between 1 and 5", http.StatusBadRequest)
		return
	}

	cookie, err := r.Cookie("session_id")
	if err != nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var userID int

	err = database.DB.QueryRow(`
		SELECT u.id
		FROM users u
		JOIN sessions s ON s.user_id = u.id
		WHERE s.id = ? AND s.expires_at > CURRENT_TIMESTAMP
	`, cookie.Value).Scan(&userID)

	if err != nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	review := &Review{
		ID:         uuid.NewString(),
		TutorialID: tutorialID,
		UserID:     userID,
		Rating:     req.Rating,
		Comment:    req.Comment,
	}

	// fmt.Println(req.Comment)
	if err := h.service.CreateReview(review); err != nil {
		fmt.Println(err)
		http.Error(w, "Failed to save review", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "Review created successfully",
	})
}

func (h *Handler) GetTutorialReviews(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodGet {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	tutorialID := r.PathValue("id")

	reviews, err := h.service.GetTutorialReviews(tutorialID)
	if err != nil {
		http.Error(w, "Failed to load reviews", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(reviews)
}

func (h *Handler) GetTutorialRating(w http.ResponseWriter, r *http.Request) {
	tutorialID := r.PathValue("id")

	average, count, err := h.service.GetTutorialRating(tutorialID)
	if err != nil {
		http.Error(w, "Failed to load rating", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]any{
		"rating":  average,
		"reviews": count,
	})
}
