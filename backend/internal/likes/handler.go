package likes


import (
	"encoding/json"
	// "fmt"
	"ignition/internal/database"
	"net/http"

	// "github.com/google/uuid"
)

type Handler struct {
	service *Service
}

func NewHandler(service *Service) *Handler {
	return &Handler{
		service: service,
	}
}

func (h *Handler) ToggleLike(w http.ResponseWriter,r *http.Request){

    cookie,_:=r.Cookie("session_id")

    var userID int

    database.DB.QueryRow(`
    SELECT u.id
    FROM users u
    JOIN sessions s
    ON s.user_id=u.id
    WHERE s.id=?
    `,cookie.Value).Scan(&userID)

    id:=r.PathValue("id")

    h.service.ToggleLike(id,userID)

    likes,_:=h.service.GetLikeCount(id)
    liked,_:=h.service.HasLiked(id,userID)

    json.NewEncoder(w).Encode(map[string]any{
        "likes":likes,
        "liked":liked,
    })
}

func (h *Handler) GetLikes(w http.ResponseWriter,r *http.Request){

    id:=r.PathValue("id")

    likes,_:=h.service.GetLikeCount(id)

    liked:=false

    if cookie,err:=r.Cookie("session_id");err==nil{

        var userID int

        database.DB.QueryRow(`
        SELECT user_id
        FROM sessions
        WHERE id=?
        `,cookie.Value).Scan(&userID)

        liked,_=h.service.HasLiked(id,userID)
    }
	json.NewEncoder(w).Encode(LikeResponse{
    	Likes: likes,
    	Liked: liked,
	})
}