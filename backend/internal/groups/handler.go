package groups

import (
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"errors"
	"ignition/internal/auth"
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
	return &Handler{service: service}
}

func writeJSON(w http.ResponseWriter, status int, v any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(v)
}

func writeErr(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, ErrNotFound):
		http.Error(w, err.Error(), http.StatusNotFound)
	case errors.Is(err, ErrForbidden), errors.Is(err, ErrPrivateGroup):
		http.Error(w, err.Error(), http.StatusForbidden)
	case errors.Is(err, ErrInvalid), errors.Is(err, ErrOwnerLeave):
		http.Error(w, err.Error(), http.StatusBadRequest)
	default:
		http.Error(w, "something went wrong", http.StatusInternalServerError)
	}
}

func pathID(r *http.Request, name string) (int, bool) {
	id, err := strconv.Atoi(r.PathValue(name))
	return id, err == nil && id > 0
}

func requireUser(w http.ResponseWriter, r *http.Request) (int, bool) {
	id, err := auth.GetUserID(r)
	if err != nil {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return 0, false
	}
	return id, true
}

// saveImage stores an optional uploaded image field under uploads/groups and
// returns its public path relative to /uploads.
func saveImage(r *http.Request, field string) (*string, error) {
	file, header, err := r.FormFile(field)
	if errors.Is(err, http.ErrMissingFile) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	defer file.Close()

	if header.Size > 8<<20 {
		return nil, errors.New("images must be smaller than 8 MB")
	}

	buf := make([]byte, 512)
	n, _ := io.ReadFull(file, buf)
	mime := http.DetectContentType(buf[:n])
	ext := map[string]string{"image/jpeg": ".jpg", "image/png": ".png", "image/gif": ".gif", "image/webp": ".webp"}[mime]
	if ext == "" {
		return nil, errors.New("only JPG, PNG, GIF or WEBP images are allowed")
	}
	if _, err := file.Seek(0, io.SeekStart); err != nil {
		return nil, err
	}

	rb := make([]byte, 16)
	if _, err := rand.Read(rb); err != nil {
		return nil, err
	}
	name := hex.EncodeToString(rb) + ext

	dir := filepath.Join("uploads", "groups")
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	dst, err := os.Create(filepath.Join(dir, name))
	if err != nil {
		return nil, err
	}
	defer dst.Close()
	if _, err := io.Copy(dst, file); err != nil {
		return nil, err
	}
	rel := "groups/" + name
	return &rel, nil
}

func readInput(w http.ResponseWriter, r *http.Request) (GroupInput, bool) {
	r.Body = http.MaxBytesReader(w, r.Body, 20<<20)
	if err := r.ParseMultipartForm(20 << 20); err != nil {
		http.Error(w, "invalid form", http.StatusBadRequest)
		return GroupInput{}, false
	}
	in := GroupInput{
		Name:        r.FormValue("name"),
		Description: r.FormValue("description"),
		Category:    strings.TrimSpace(r.FormValue("category")),
		Location:    r.FormValue("location"),
		Visibility:  r.FormValue("visibility"),
	}
	var err error
	if in.Avatar, err = saveImage(r, "avatar"); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return in, false
	}
	if in.Cover, err = saveImage(r, "cover"); err != nil {
		http.Error(w, err.Error(), http.StatusBadRequest)
		return in, false
	}
	return in, true
}

// GET /groups?q=&category=&mine=1
func (h *Handler) List(w http.ResponseWriter, r *http.Request) {
	viewerID, _ := auth.GetUserID(r)
	q := r.URL.Query()
	mine := q.Get("mine") == "1"
	if mine && viewerID == 0 {
		http.Error(w, "unauthorized", http.StatusUnauthorized)
		return
	}
	groups, err := h.service.List(viewerID, q.Get("q"), q.Get("category"), mine)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, groups)
}

// POST /groups (multipart)
func (h *Handler) Create(w http.ResponseWriter, r *http.Request) {
	userID, ok := requireUser(w, r)
	if !ok {
		return
	}
	in, ok := readInput(w, r)
	if !ok {
		return
	}
	g, err := h.service.Create(userID, in)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, g)
}

// GET /groups/{id}
func (h *Handler) Get(w http.ResponseWriter, r *http.Request) {
	id, ok := pathID(r, "id")
	if !ok {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}
	viewerID, _ := auth.GetUserID(r)
	g, err := h.service.Get(viewerID, id)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, g)
}

// PATCH /groups/{id} (multipart)
func (h *Handler) Update(w http.ResponseWriter, r *http.Request) {
	userID, ok := requireUser(w, r)
	if !ok {
		return
	}
	id, ok := pathID(r, "id")
	if !ok {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}
	in, ok := readInput(w, r)
	if !ok {
		return
	}
	g, err := h.service.Update(userID, id, in)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, g)
}

// DELETE /groups/{id}
func (h *Handler) Delete(w http.ResponseWriter, r *http.Request) {
	userID, ok := requireUser(w, r)
	if !ok {
		return
	}
	id, ok := pathID(r, "id")
	if !ok {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}
	if err := h.service.Delete(userID, id); err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"message": "group deleted"})
}

// POST /groups/{id}/join
func (h *Handler) Join(w http.ResponseWriter, r *http.Request) {
	userID, ok := requireUser(w, r)
	if !ok {
		return
	}
	id, ok := pathID(r, "id")
	if !ok {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}
	g, err := h.service.Join(userID, id)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, g)
}

// DELETE /groups/{id}/join
func (h *Handler) Leave(w http.ResponseWriter, r *http.Request) {
	userID, ok := requireUser(w, r)
	if !ok {
		return
	}
	id, ok := pathID(r, "id")
	if !ok {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}
	g, err := h.service.Leave(userID, id)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, g)
}

// GET /groups/{id}/members
func (h *Handler) Members(w http.ResponseWriter, r *http.Request) {
	id, ok := pathID(r, "id")
	if !ok {
		http.Error(w, "invalid group id", http.StatusBadRequest)
		return
	}
	viewerID, _ := auth.GetUserID(r)
	members, err := h.service.Members(viewerID, id)
	if err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, members)
}

// DELETE /groups/{id}/members/{userId}
func (h *Handler) RemoveMember(w http.ResponseWriter, r *http.Request) {
	actorID, ok := requireUser(w, r)
	if !ok {
		return
	}
	id, ok1 := pathID(r, "id")
	target, ok2 := pathID(r, "userId")
	if !ok1 || !ok2 {
		http.Error(w, "invalid id", http.StatusBadRequest)
		return
	}
	if err := h.service.RemoveMember(actorID, id, target); err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"message": "member removed"})
}

// PATCH /groups/{id}/members/{userId}  body: {"role":"admin"|"member"}
func (h *Handler) SetRole(w http.ResponseWriter, r *http.Request) {
	actorID, ok := requireUser(w, r)
	if !ok {
		return
	}
	id, ok1 := pathID(r, "id")
	target, ok2 := pathID(r, "userId")
	if !ok1 || !ok2 {
		http.Error(w, "invalid id", http.StatusBadRequest)
		return
	}
	var body struct {
		Role string `json:"role"`
	}
	if err := json.NewDecoder(r.Body).Decode(&body); err != nil {
		http.Error(w, "invalid request body", http.StatusBadRequest)
		return
	}
	if err := h.service.SetRole(actorID, id, target, body.Role); err != nil {
		writeErr(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"message": "role updated"})
}
