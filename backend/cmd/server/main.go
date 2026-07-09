package main

import (
	"bytes"
	"ignition/internal/auth"
	"ignition/internal/database"
	"ignition/internal/tutorials"
	"ignition/middlewares"
	"log"
	"net/http"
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

	mux.HandleFunc("/", ping)
	mux.HandleFunc("/register", auth.Register)
	mux.HandleFunc("/login", auth.Login)
	mux.HandleFunc("/me", auth.Me)
	mux.HandleFunc("/logout", auth.Logout)

	tutorialRepo := tutorials.NewRepository()

	tutorialService := tutorials.NewService(tutorialRepo)

	tutorialHandler := tutorials.NewHandler(tutorialService)

	mux.HandleFunc("/upload", tutorialHandler.CreateTutorial)
	mux.Handle(
		"/uploads/",
		http.StripPrefix("/uploads/",
			http.FileServer(http.Dir("uploads")),
		),
	)

	mux.HandleFunc("/tutorials/me", tutorialHandler.GetMechanicTutorials)
	mux.HandleFunc("/tutorials/", tutorialHandler.GetTutorial)
	mux.HandleFunc("/tutorials", tutorialHandler.GetAllPublishedTutorials)

	mux.HandleFunc("/admin/tutorials", tutorialHandler.GetAllTutorials)
	mux.HandleFunc("/admin/tutorials/{id}/status", tutorialHandler.UpdateTutorialStatus)
	mux.HandleFunc("admin/tutorials/{id}", tutorialHandler.GetTutorialByIDAdmin)

	mux.HandleFunc("/admin/dashboard/stats", tutorialHandler.GetDashboardStats)
	log.Fatal(http.ListenAndServe(":8080", middlewares.EnableCORS(mux)))
}
