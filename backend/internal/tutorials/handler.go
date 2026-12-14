package tutorials

import (
	"encoding/json"
	"fmt"
	"ignition/internal/auth"
	"ignition/internal/database"
	"io"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"time"

	"github.com/gofrs/uuid/v5"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func (h *Handler) CreateTutorial(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	cookie, err := r.Cookie("session_id")
	if err != nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	var userID int
	var role string

	err = database.DB.QueryRow(`
	SELECT u.id, u.role
	FROM users u
	JOIN sessions s ON s.user_id = u.id
	WHERE s.id = ? AND s.expires_at > CURRENT_TIMESTAMP
`, cookie.Value).Scan(&userID, &role)
	if err != nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return
	}

	if role != "mechanic" {
		http.Error(w, "Only mechanics can upload tutorials", http.StatusForbidden)
		return
	}

	err = r.ParseMultipartForm(2 << 30)
	if err != nil {
		http.Error(w, "Invalid form", http.StatusBadRequest)
		return
	}

	file, header, err := r.FormFile("video")
	fmt.Println(err)
	if err != nil {
		http.Error(w, "Video is required", http.StatusBadRequest)
		return
	}

	defer file.Close()

	ext := filepath.Ext(header.Filename)
	id, err := uuid.NewV4()
	if err != nil {
		http.Error(w, "Failed to generate ID", http.StatusInternalServerError)
		return
	}

	filename := id.String() + ext

	title := r.FormValue("title")
	description := r.FormValue("description")
	make := r.FormValue("make")
	model := r.FormValue("model")
	difficulty := r.FormValue("difficulty")
	category := r.FormValue("category")
	contentType := r.FormValue("content_type")
	isSponsored := r.FormValue("is_sponsored") == "true"

	if contentType == "" {
		contentType = "tutorial"
	}

	year, _ := strconv.Atoi(r.FormValue("year"))
	estimatedTime, _ := strconv.Atoi(r.FormValue("estimated_time"))

	savedPath := filepath.Join("uploads", "videos", filename)

	err = os.MkdirAll(filepath.Join("uploads", "videos"), os.ModePerm)
	if err != nil {
		fmt.Println("failed to create directory")
		http.Error(w, "Failed to create upload directory", http.StatusInternalServerError)
		return
	}

	dst, err := os.Create(savedPath)
	if err != nil {
		log.Println("Os create error: ", err)
		http.Error(w, "Failed to save video", http.StatusInternalServerError)
		return
	}

	defer dst.Close()

	_, err = io.Copy(dst, file)
	if err != nil {
		http.Error(w, "Failed to write video", http.StatusInternalServerError)
		return
	}

	thumbnailURL := ""

	thumbnailFile, thumbnailHeader, thumbnailErr := r.FormFile("thumbnail")
	if thumbnailErr == nil {
		defer thumbnailFile.Close()

		if thumbnailHeader.Size > 10<<20 {
			os.Remove(savedPath)
			http.Error(w, "Thumbnail must be 10 MB or smaller", http.StatusBadRequest)
			return
		}

		thumbnailDir := filepath.Join("uploads", "thumbnails")
		if err := os.MkdirAll(thumbnailDir, os.ModePerm); err != nil {
			os.Remove(savedPath)
			http.Error(w, "Failed to create thumbnail directory", http.StatusInternalServerError)
			return
		}

		thumbnailFilename := id.String() + ".jpg"
		thumbnailPath := filepath.Join(thumbnailDir, thumbnailFilename)

		thumbnailDst, err := os.Create(thumbnailPath)
		if err != nil {
			os.Remove(savedPath)
			http.Error(w, "Failed to save thumbnail", http.StatusInternalServerError)
			return
		}

		_, copyErr := io.Copy(thumbnailDst, thumbnailFile)
		closeErr := thumbnailDst.Close()
		if copyErr != nil || closeErr != nil {
			os.Remove(savedPath)
			os.Remove(thumbnailPath)
			http.Error(w, "Failed to write thumbnail", http.StatusInternalServerError)
			return
		}

		thumbnailURL = "/uploads/thumbnails/" + thumbnailFilename
	}

	tutorial := &Tutorial{
		ID:            id.String(),
		MechanicID:    strconv.Itoa(userID),
		Title:         title,
		Description:   description,
		Make:          make,
		Model:         model,
		Year:          year,
		Difficulty:    difficulty,
		Category:      category,
		ContentType:   contentType,
		IsSponsored:   isSponsored,
		EstimatedTime: estimatedTime,
		Status:        "pending",
		VideoURL:      "/uploads/videos/" + filename,
		Thumbnail:     thumbnailURL,
		CreatedAt:     time.Now().Format(time.RFC3339),
		UpdatedAt:     time.Now().Format(time.RFC3339),
	}

	err = h.service.CreateTutorial(tutorial)
	if err != nil {
		os.Remove(savedPath)
		if thumbnailURL != "" {
			os.Remove(filepath.Join("uploads", "thumbnails", id.String()+".jpg"))
		}
		fmt.Println(err)
		http.Error(w, "Failed to create tutorial", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "Tutorial created successfully",
	})
}

func (h *Handler) GetMechanicTutorials(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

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

	tutorials, err := h.service.GetTutorialsByMechanic(strconv.Itoa(userID))
	if err != nil {
		http.Error(w, "Failed to fetch tutorials", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(tutorials)
}

func (h *Handler) GetTutorial(w http.ResponseWriter, r *http.Request) {
	id := r.PathValue("id")

	tutorial, err := h.service.GetTutorialByID(id)
	if err != nil {
		log.Printf("GetTutorial failed: id=%q path=%q error=%v", id, r.URL.Path, err)
		http.Error(w, "Tutorial not found", http.StatusNotFound)
		return
	}
	// Try to identify the user, but don't fail if they aren't logged in.
	if cookie, err := r.Cookie("session_id"); err == nil {

		var userID int

		err = database.DB.QueryRow(`
        SELECT u.id
        FROM users u
        JOIN sessions s ON s.user_id = u.id
        WHERE s.id = ?
          AND s.expires_at > CURRENT_TIMESTAMP
    `, cookie.Value).Scan(&userID)

		if err == nil {
			// Only logged-in users count as views
			if err := h.service.AddView(id, userID); err != nil {
				log.Println("failed to record view:", err)
			}
		}
	}

	views, err := h.service.GetViewCount(id)
	if err == nil {
		tutorial.Views = views
	}

	json.NewEncoder(w).Encode(tutorial)
}

func (h *Handler) requireAdmin(w http.ResponseWriter, r *http.Request) bool {
	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "Unauthorized", http.StatusUnauthorized)
		return false
	}

	var role string
	err = database.DB.QueryRow(
		"SELECT role FROM users WHERE id = ?",
		userID,
	).Scan(&role)
	if err != nil {
		http.Error(w, "Failed to verify permissions", http.StatusInternalServerError)
		return false
	}

	if role != "admin" {
		http.Error(w, "Forbidden", http.StatusForbidden)
		return false
	}

	return true
}

func (h *Handler) GetAllTutorials(w http.ResponseWriter, r *http.Request) {
	if !h.requireAdmin(w, r) {
		return
	}
	w.Header().Set("Content-Type", "application/json")

	tutorials, err := h.service.GetAllTutorials()
	if err != nil {
		http.Error(w, "Failed to load tutorials", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(tutorials)
}

func (h *Handler) UpdateTutorialStatus(w http.ResponseWriter, r *http.Request) {
	if !h.requireAdmin(w, r) {
		return
	}
	if r.Method != http.MethodPatch {
		http.Error(w, "Method not allowed", http.StatusMethodNotAllowed)
		return
	}

	id := r.PathValue("id")

	var req struct {
		Status string `json:"status"`
	}

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "Invalid body", http.StatusBadRequest)
		return
	}

	if req.Status != "published" && req.Status != "rejected" {
		http.Error(w, "Invalid status", http.StatusBadRequest)
		return
	}

	err := h.service.UpdateTutorialStatus(id, req.Status)
	if err != nil {
		http.Error(w, "Failed to update tutorial", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "Tutorial updated successfully",
	})
}

func (h *Handler) GetDashboardStats(w http.ResponseWriter, r *http.Request) {
	if !h.requireAdmin(w, r) {
		return
	}
	stats, err := h.service.GetDashboardStats()
	if err != nil {
		http.Error(w, "Failed to load stats", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(stats)
}

func (h *Handler) GetAllPublishedTutorials(w http.ResponseWriter, r *http.Request) {
	tutorials, err := h.service.GetPublishedTutorials()
	if err != nil {
		http.Error(w, "Failed to load tutorials", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(tutorials)
}

func (h *Handler) GetTutorialByIDAdmin(w http.ResponseWriter, r *http.Request) {
	if !h.requireAdmin(w, r) {
		return
	}
	id := r.PathValue("id")

	tutorial, err := h.service.GetTutorialByIDAdmin(id)
	if err != nil {
		http.Error(w, "Tutorial not found", http.StatusNotFound)
		return
	}

	json.NewEncoder(w).Encode(tutorial)
}
