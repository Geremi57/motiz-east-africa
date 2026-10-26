package auth

import (
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"time"
	"strconv"

	"ignition/internal/database"
)

const (
	maxAvatarSize = 5 << 20 // 5 MB
	avatarDir     = "uploads/avatars"
)

func UploadAvatar(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	// Get the authenticated user from the existing session.
	cookie, err := r.Cookie("session_id")
	if err != nil {
		http.Error(w, "not logged in", http.StatusUnauthorized)
		return
	}

	var userID int
	err = database.DB.QueryRow(`
		SELECT user_id
		FROM sessions
		WHERE id = ? AND expires_at > CURRENT_TIMESTAMP
	`, cookie.Value).Scan(&userID)

	if err != nil {
		http.Error(w, "session expired", http.StatusUnauthorized)
		return
	}

	// Limit the request size before parsing the multipart form.
	r.Body = http.MaxBytesReader(w, r.Body, maxAvatarSize)

	if err := r.ParseMultipartForm(maxAvatarSize); err != nil {
		http.Error(w, "avatar is too large or invalid", http.StatusBadRequest)
		return
	}

	file, header, err := r.FormFile("avatar")
	if err != nil {
		http.Error(w, "avatar file is required", http.StatusBadRequest)
		return
	}
	defer file.Close()

	// Read enough bytes to detect the actual content type.
	buffer := make([]byte, 512)
	n, err := file.Read(buffer)
	if err != nil {
		http.Error(w, "failed to read avatar", http.StatusBadRequest)
		return
	}

	contentType := http.DetectContentType(buffer[:n])

	allowedTypes := map[string]string{
		"image/jpeg": ".jpg",
		"image/png":  ".png",
		"image/webp": ".webp",
	}

	extension, ok := allowedTypes[contentType]
	if !ok {
		http.Error(w, "avatar must be JPEG, PNG, or WebP", http.StatusBadRequest)
		return
	}

	// Make sure the file has not been disguised with a strange filename.
	originalExt := strings.ToLower(filepath.Ext(header.Filename))
	if originalExt != "" && originalExt != extension {
		// Allow .jpeg for JPEG uploads.
		if !(contentType == "image/jpeg" && originalExt == ".jpeg") {
			http.Error(w, "file extension does not match image type", http.StatusBadRequest)
			return
		}
	}

	// Rewind the uploaded file after content-type detection.
	if seeker, ok := file.(interface{ Seek(int64, int) (int64, error) }); ok {
		if _, err := seeker.Seek(0, 0); err != nil {
			http.Error(w, "failed to process avatar", http.StatusInternalServerError)
			return
		}
	}

	if err := os.MkdirAll(avatarDir, 0755); err != nil {
		http.Error(w, "failed to create avatar directory", http.StatusInternalServerError)
		return
	}

	filename := fmt.Sprintf(
		"%d-%d%s",
		userID,
		time.Now().UnixNano(),
		extension,
	)

	path := filepath.Join(avatarDir, filename)

	dst, err := os.Create(path)
	if err != nil {
		http.Error(w, "failed to save avatar", http.StatusInternalServerError)
		return
	}
	defer dst.Close()

	// Copy the uploaded file into the final destination.
	if _, err := file.Seek(0, 0); err != nil {
		http.Error(w, "failed to process avatar", http.StatusInternalServerError)
		return
	}

	if _, err := dst.ReadFrom(file); err != nil {
		http.Error(w, "failed to save avatar", http.StatusInternalServerError)
		return
	}

	avatarPath := "/uploads/avatars/" + filename

	_, err = database.DB.Exec(
	"UPDATE users SET avatar = ? WHERE id = ?",
	avatarPath,
	userID,
)

	if err != nil {
		os.Remove(path)
		http.Error(w, "failed to update profile", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]interface{}{
		"message": "avatar updated",
		"avatar":  avatarPath,
		"userId":  strconv.Itoa(userID),
	})
}