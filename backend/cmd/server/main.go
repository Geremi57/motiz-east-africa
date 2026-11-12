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

	"github.com/gin-gonic/gin"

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

func adapt(h http.HandlerFunc) gin.HandlerFunc {
	return func(c *gin.Context) {
		for _, p := range c.Params {
			c.Request.SetPathValue(p.Key, p.Value)
		}
		h(c.Writer, c.Request)
	}
}

func alias(h http.HandlerFunc, newName, from string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		r.SetPathValue(newName, r.PathValue(from))
		h(w, r)
	}
}

func main() {
	if err := godotenv.Load(); err != nil {
		log.Println("warning: .env file not loaded")
	}

	if err := database.Open(); err != nil {
		log.Fatalf("failed to open db: %v", err)
	}
	if err := database.RunMigrations(); err != nil {
		log.Fatalf("failed to run migrations: %v", err)
	}

	r := gin.Default()
	r.HandleMethodNotAllowed = true 

	tutorialHandler := tutorials.NewHandler(tutorials.NewService(tutorials.NewRepository()))
	reviewHandler := reviews.NewHandler(reviews.NewService(reviews.NewRepository()))
	likeHandler := likes.NewHandler(likes.NewService(likes.NewRepository()))
	communityHandler := community.NewHandler(community.NewService(community.NewRepository(database.DB)))
	groupHandler := groups.NewHandler(groups.NewService(groups.NewRepository(database.DB)))

	r.Any("/", adapt(ping))
	r.Any("/register", adapt(auth.Register))
	r.Any("/login", adapt(auth.Login))
	r.Any("/me", adapt(auth.Me))
	r.Any("/me/avatar", adapt(auth.UploadAvatar))
	r.Any("/logout", adapt(auth.Logout))
	r.Any("/debug/make-admin", adapt(auth.MakeAdminHandler))

	
	r.GET("/users/:id/profile", adapt(alias(auth.PublicProfile, "username", "id")))
	r.GET("/users/:id/posts", adapt(communityHandler.GetUserPosts))

	r.StaticFS("/uploads", http.Dir("uploads"))
	r.StaticFS("/community", http.Dir("uploads/community"))

	// --- tutorials ---
	r.Any("/upload", adapt(tutorialHandler.CreateTutorial))
	r.Any("/tutorials", adapt(tutorialHandler.GetAllPublishedTutorials))
	r.Any("/tutorials/me", adapt(tutorialHandler.GetMechanicTutorials))
	r.Any("/tutorials/:id", adapt(tutorialHandler.GetTutorial))

	r.POST("/tutorials/:id/reviews", adapt(reviewHandler.CreateReview))
	r.GET("/tutorials/:id/reviews", adapt(reviewHandler.GetTutorialReviews))
	r.GET("/tutorials/:id/rating", adapt(reviewHandler.GetTutorialRating))
	r.POST("/tutorials/:id/like", adapt(likeHandler.ToggleLike))
	r.GET("/tutorials/:id/likes", adapt(likeHandler.GetLikes))

	// --- admin ---
	r.Any("/admin/tutorials", adapt(tutorialHandler.GetAllTutorials))
	r.GET("/admin/tutorials/:id", adapt(tutorialHandler.GetTutorialByIDAdmin))
	r.Any("/admin/tutorials/:id/status", adapt(tutorialHandler.UpdateTutorialStatus))
	r.Any("/admin/dashboard/stats", adapt(tutorialHandler.GetDashboardStats))

	// --- community ---
	r.GET("/posts", adapt(communityHandler.GetPosts))
	r.POST("/posts", adapt(communityHandler.CreatePostWithImages))
	r.GET("/comments", adapt(communityHandler.GetComments))
	r.POST("/comments", adapt(communityHandler.CreateComment))

	r.POST("/posts/:id/like", adapt(communityHandler.LikePost))
	r.DELETE("/posts/:id/like", adapt(communityHandler.UnlikePost))
	r.POST("/comments/:id/like", adapt(communityHandler.LikeComment))
	r.DELETE("/comments/:id/like", adapt(communityHandler.UnlikeComment))

	// --- groups ---
	r.GET("/groups", adapt(groupHandler.List))
	r.POST("/groups", adapt(groupHandler.Create))
	r.GET("/groups/:id", adapt(groupHandler.Get))
	r.PATCH("/groups/:id", adapt(groupHandler.Update))
	r.DELETE("/groups/:id", adapt(groupHandler.Delete))
	r.GET("/groups/:id/posts", adapt(communityHandler.GetGroupPosts))
	r.POST("/groups/:id/join", adapt(groupHandler.Join))
	r.DELETE("/groups/:id/join", adapt(groupHandler.Leave))
	r.GET("/groups/:id/members", adapt(groupHandler.Members))
	r.DELETE("/groups/:id/members/:userId", adapt(groupHandler.RemoveMember))
	r.PATCH("/groups/:id/members/:userId", adapt(groupHandler.SetRole))

	port := os.Getenv("PORT")
	if port == "" {
		port = "8080"
	}

	log.Printf("Server running on port %s\n", port)
	
	log.Fatal(http.ListenAndServe(":"+port, middlewares.EnableCORS(r)))
}