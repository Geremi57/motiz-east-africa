package community

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"ignition/internal/auth"
	"ignition/internal/database"
	"io"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func detectImageMime(file io.Reader) (string, error) {
	buffer := make([]byte, 512)

	n, err := io.ReadFull(file, buffer)

	if err != nil && err != io.EOF && err != io.ErrUnexpectedEOF {
		return "", err
	}

	return http.DetectContentType(buffer[:n]), nil
}

func generateImageFilename(originalName string, mime string) (string, error) {
	randomBytes := make([]byte, 16)

	if _, err := rand.Read(randomBytes); err != nil {
		return "", err
	}

	id := hex.EncodeToString(randomBytes)

	extension := filepath.Ext(originalName)

	if extension == "" {
		switch mime {
		case "image/jpeg":
			extension = ".jpg"
		case "image/png":
			extension = ".png"
		case "image/gif":
			extension = ".gif"
		case "image/webp":
			extension = ".webp"
		default:
			extension = ".img"
		}
	}

	extension = strings.ToLower(extension)

	switch extension {
	case ".jpg", ".jpeg", ".png", ".gif", ".webp":
	default:
		return "", fmt.Errorf("unsupported image format")
	}

	return id + extension, nil
}

// POST /posts
func (h *Handler) CreatePost(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req CreatePostRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	post, err := h.service.CreatePost(userID, req.Content)
	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	json.NewEncoder(w).Encode(post)
}

func (h *Handler) CreatePostWithImages(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	// Limit the entire multipart request to 50 MB.
	r.Body = http.MaxBytesReader(w, r.Body, 50<<20)

	if err := r.ParseMultipartForm(50 << 20); err != nil {
		http.Error(w, "invalid multipart form", http.StatusBadRequest)
		return
	}

	content := strings.TrimSpace(r.FormValue("content"))

	files := r.MultipartForm.File["images"]

	if content == "" && len(files) == 0 {
		http.Error(w, "post must contain content or images", http.StatusBadRequest)
		return
	}

	if len(files) > 5 {
		http.Error(w, "maximum of 5 images allowed", http.StatusBadRequest)
		return
	}

	images := make([]Image, 0, len(files))
	savedFiles := make([]string, 0, len(files))

	for _, header := range files {

		if header.Size > 10<<20 {
			// Remove anything we already saved.
			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "each image must be smaller than 10 MB", http.StatusBadRequest)
			return
		}

		file, err := header.Open()
		if err != nil {
			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "failed to open image", http.StatusBadRequest)
			return
		}

		mime, err := detectImageMime(file)
		if err != nil {
			file.Close()

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "invalid image file", http.StatusBadRequest)
			return
		}

		if !strings.HasPrefix(mime, "image/") {
			file.Close()

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "only image files are allowed", http.StatusBadRequest)
			return
		}

		if _, err := file.Seek(0, io.SeekStart); err != nil {
			file.Close()

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "failed to read image", http.StatusInternalServerError)
			return
		}

		filename, err := generateImageFilename(header.Filename, mime)
		if err != nil {
			file.Close()

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "failed to generate image filename", http.StatusInternalServerError)
			return
		}

		uploadDir := "uploads/community"

		if err := os.MkdirAll(uploadDir, 0755); err != nil {
			file.Close()

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "failed to create upload directory", http.StatusInternalServerError)
			return
		}

		fullPath := filepath.Join(uploadDir, filename)

		destination, err := os.Create(fullPath)
		if err != nil {
			file.Close()

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "failed to create image", http.StatusInternalServerError)
			return
		}

		_, copyErr := io.Copy(destination, file)

		file.Close()
		destination.Close()

		if copyErr != nil {
			_ = os.Remove(fullPath)

			for _, path := range savedFiles {
				_ = os.Remove(path)
			}

			http.Error(w, "failed to save image", http.StatusInternalServerError)
			return
		}

		savedFiles = append(savedFiles, fullPath)

		images = append(images, Image{
			FilePath: filepath.ToSlash(
				filepath.Join("community", filename),
			),
			MimeType: mime,
		})
	}

	var groupID *int
	if raw := strings.TrimSpace(r.FormValue("group_id")); raw != "" {
		id, convErr := strconv.Atoi(raw)
		if convErr != nil {
			for _, path := range savedFiles {
				_ = os.Remove(path)
			}
			http.Error(w, "invalid group id", http.StatusBadRequest)
			return
		}
		groupID = &id
	}

	post, err := h.service.CreatePostWithImages(
		userID,
		content,
		images,
		groupID,
	)

	if errors.Is(err, ErrNotGroupMember) {
		for _, path := range savedFiles {
			_ = os.Remove(path)
		}
		http.Error(w, err.Error(), http.StatusForbidden)
		return
	}

	if err != nil {
		for _, path := range savedFiles {
			_ = os.Remove(path)
		}

		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(post)
}

// GET /posts
func (h *Handler) GetPosts(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	posts, err := h.service.GetPosts(userID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(posts)
}

// POST /comments
func (h *Handler) CreateComment(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	var req CreateCommentRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}

	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	comment, err := h.service.CreateComment(
		req.PostID,
		req.ParentCommentID,
		userID,
		req.Content,
	)

	if err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return
	}

	json.NewEncoder(w).Encode(comment)
}

// GET /comments?post_id=1
func (h *Handler) GetComments(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	postID, err := strconv.Atoi(r.URL.Query().Get("post_id"))
	if err != nil {
		http.Error(w, "invalid post id", http.StatusBadRequest)
		return
	}

	comments, err := h.service.GetComments(postID)
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(comments)
}

func (h *Handler) LikePost(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	postID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid post id", http.StatusBadRequest)
		return
	}

	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	if err := h.service.LikePost(postID, userID); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "post liked",
	})
}

func (h *Handler) UnlikePost(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	postID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid post id", http.StatusBadRequest)
		return
	}

	userID, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}

	if err := h.service.UnlikePost(postID, userID); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "post unliked",
	})
}
func (h *Handler) LikeComment(w http.ResponseWriter, r *http.Request) {
	commentID, err := strconv.Atoi(r.URL.Query().Get("comment_id"))
	if err != nil {
		http.Error(w, "invalid comment id", http.StatusBadRequest)
		return
	}

	userID, err := strconv.Atoi(r.URL.Query().Get("user_id"))
	if err != nil {
		http.Error(w, "invalid user id", http.StatusBadRequest)
		return
	}

	if err := h.service.LikeComment(commentID, userID); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "comment liked",
	})
}

func (h *Handler) UnlikeComment(w http.ResponseWriter, r *http.Request) {
	commentID, err := strconv.Atoi(r.URL.Query().Get("comment_id"))
	if err != nil {
		http.Error(w, "invalid comment id", http.StatusBadRequest)
		return
	}

	userID, err := strconv.Atoi(r.URL.Query().Get("user_id"))
	if err != nil {
		http.Error(w, "invalid user id", http.StatusBadRequest)
		return
	}

	if err := h.service.UnlikeComment(commentID, userID); err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(map[string]string{
		"message": "comment unliked",
	})
}

// GET /groups/{id}/posts
func (h *Handler) GetGroupPosts(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	groupID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}

	// Signed-out visitors can still read public groups.
	userID, _ := auth.GetUserID(r)

	var visibility string
	if err := database.DB.QueryRow(`SELECT visibility FROM groups WHERE id = ?`, groupID).Scan(&visibility); err != nil {
		http.Error(w, "group not found", http.StatusNotFound)
		return
	}

	posts, err := h.service.GetGroupPosts(userID, groupID, visibility == "private")
	if errors.Is(err, ErrNotGroupMember) {
		http.Error(w, err.Error(), http.StatusForbidden)
		return
	}
	if err != nil {
		http.Error(w, err.Error(), http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(posts)
}

func (h *Handler) GetUserPosts(w http.ResponseWriter, r *http.Request) {
	w.Header().Set("Content-Type", "application/json")

	profileUserID, err := strconv.Atoi(r.PathValue("id"))
	if err != nil || profileUserID < 1 {
		http.Error(w, "invalid user ID", http.StatusBadRequest)
		return
	}

	posts, err := h.service.GetUserPosts(profileUserID)
	if err != nil {
		http.Error(w, "failed to retrieve user posts", http.StatusInternalServerError)
		return
	}

	json.NewEncoder(w).Encode(posts)
}
