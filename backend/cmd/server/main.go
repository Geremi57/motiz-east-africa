package main

import (
	"bytes"
	"ignition/internal/auth"
	"ignition/internal/community"
	"ignition/internal/database"
	"ignition/internal/groups"
	"ignition/internal/likes"
	"ignition/internal/reviews"
	"ignition/internal/tutorials"
	"ignition/middlewares"
	"log"
	"net/http"
	"os"

	"github.com/joho/godotenv"
)

func ping(w http.ResponseWriter, r *http.Request) {
	params := r.URL.Query()

	userList := params["user"]

	var output bytes.Buffer

	user := "user"

	output.WriteString("Hello ")

	if len(userList) > 0 {
		user = userList[0]
	}

	output.WriteString(user)
	output.WriteString("\n")

	_, err := w.Write(output.Bytes())

	if err != nil {
		http.Error(w, "something went wrong", http.StatusInternalServerError)
	}

}

func main() {
	// database.Connect()
	mux := http.NewServeMux()

	if err := database.Open(); err != nil {
		log.Fatalf("failed to open db: %v", err)
	}

	if err := database.RunMigrations(); err != nil {
		log.Fatalf("failed to run migrations: %v", err)
	}

	if err := godotenv.Load(); err != nil {
		log.Println("warning: .env file not loaded")
	}

	mux.HandleFunc("/{$}", ping)
	mux.HandleFunc("/register", auth.Register)
	mux.HandleFunc("/login", auth.Login)
	mux.HandleFunc("/me", auth.Me)
	mux.HandleFunc("GET /users/{username}/profile", auth.PublicProfile)

	// mux.HandleFunc("/me", auth.Me)

	mux.HandleFunc("/me/avatar", auth.UploadAvatar)
	mux.HandleFunc("/logout", auth.Logout)

	tutorialRepo := tutorials.NewRepository()

	tutorialService := tutorials.NewService(tutorialRepo)

	tutorialHandler := tutorials.NewHandler(tutorialService)

	reviewRepo := reviews.NewRepository()

	reviewService := reviews.NewService(reviewRepo)

	reviewHandler := reviews.NewHandler(reviewService)

	likeRepo := likes.NewRepository()

	likeService := likes.NewService(likeRepo)

	likeHandler := likes.NewHandler(likeService)

	mux.HandleFunc("/upload", tutorialHandler.CreateTutorial)
	mux.Handle(
		"/uploads/",
		http.StripPrefix("/uploads/",
			http.FileServer(http.Dir("uploads")),
		),
	)

	mux.Handle(
		"/community/",
		http.StripPrefix("/community/",
			http.FileServer(http.Dir("uploads/community")),
		),
	)

	mux.HandleFunc("/tutorials/me", tutorialHandler.GetMechanicTutorials)
	mux.HandleFunc("/tutorials/", tutorialHandler.GetTutorial)
	mux.HandleFunc("/tutorials", tutorialHandler.GetAllPublishedTutorials)

	mux.HandleFunc("/admin/tutorials", tutorialHandler.GetAllTutorials)
	mux.HandleFunc("/admin/tutorials/{id}/status", tutorialHandler.UpdateTutorialStatus)
	mux.HandleFunc("GET /admin/tutorials/{id}", tutorialHandler.GetTutorialByIDAdmin)

	mux.HandleFunc("POST /tutorials/{id}/reviews", reviewHandler.CreateReview)
	mux.HandleFunc("GET /tutorials/{id}/reviews", reviewHandler.GetTutorialReviews)
	mux.HandleFunc("GET /tutorials/{id}/rating", reviewHandler.GetTutorialRating)

	mux.HandleFunc("/admin/dashboard/stats", tutorialHandler.GetDashboardStats)

	mux.HandleFunc("POST /tutorials/{id}/like", likeHandler.ToggleLike)
	mux.HandleFunc("GET /tutorials/{id}/likes", likeHandler.GetLikes)

	mux.HandleFunc("/debug/make-admin", auth.MakeAdminHandler)

	communityRepo := community.NewRepository(database.DB)
	communityService := community.NewService(communityRepo)
	communityHandler := community.NewHandler(communityService)

	mux.HandleFunc("/posts", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			communityHandler.GetPosts(w, r)

		case http.MethodPost:
			communityHandler.CreatePostWithImages(w, r)

		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})

	// mux.HandleFunc("GET /posts/{id}", communityHandler.GetPost)

	mux.HandleFunc("/comments", func(w http.ResponseWriter, r *http.Request) {
		switch r.Method {
		case http.MethodGet:
			communityHandler.GetComments(w, r)
		case http.MethodPost:
			communityHandler.CreateComment(w, r)
		default:
			http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		}
	})

	mux.HandleFunc("POST /posts/{id}/like", communityHandler.LikePost)
	mux.HandleFunc("DELETE /posts/{id}/like", communityHandler.UnlikePost)

	mux.HandleFunc("POST /comments/{id}/like", communityHandler.LikeComment)
	mux.HandleFunc("DELETE /comments/{id}/like", communityHandler.UnlikeComment)

	mux.HandleFunc("GET /groups/{id}/posts", communityHandler.GetGroupPosts)

	groupRepo := groups.NewRepository(database.DB)
	groupService := groups.NewService(groupRepo)
	groupHandler := groups.NewHandler(groupService)

	mux.HandleFunc("GET /groups", groupHandler.List)
	mux.HandleFunc("POST /groups", groupHandler.Create)
	mux.HandleFunc("GET /groups/{id}", groupHandler.Get)
	mux.HandleFunc("PATCH /groups/{id}", groupHandler.Update)
	mux.HandleFunc("DELETE /groups/{id}", groupHandler.Delete)
	mux.HandleFunc("POST /groups/{id}/join", groupHandler.Join)
	mux.HandleFunc("DELETE /groups/{id}/join", groupHandler.Leave)
	mux.HandleFunc("GET /groups/{id}/members", groupHandler.Members)
	mux.HandleFunc("DELETE /groups/{id}/members/{userId}", groupHandler.RemoveMember)
	mux.HandleFunc("PATCH /groups/{id}/members/{userId}", groupHandler.SetRole)

	mux.HandleFunc("GET /users/{id}/posts", communityHandler.GetUserPosts)

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running on port %s\n", port)
	log.Fatal(http.ListenAndServe(":"+port, middlewares.EnableCORS(mux)))
	// log.Fatal(http.ListenAndServe(":8080", middlewares.EnableCORS(mux)))
}
