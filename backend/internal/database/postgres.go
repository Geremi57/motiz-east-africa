package database

import (
	"database/sql"
	"log"

	_ "github.com/jackc/pgx/v5/stdlib"
)

// var DB *sql.DB

func Connect() {
	var err error

	DB, err = sql.Open(
		"pgx",
		"postgres://username:password@localhost:5432/ignition",
	)

	if err != nil {
		log.Fatal(err)
	}

	err = DB.Ping()

	if err != nil {
		log.Fatal("Database connection failed:", err)
	}

	log.Println("Database connected")
}
