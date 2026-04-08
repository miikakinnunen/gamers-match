package database

import (
	"database/sql"
	"fmt"
	"log"
	"os"

	_ "github.com/lib/pq" // Importing the pq package for PostgreSQL driver
)

var db *sql.DB

// initializes PostgresQL connection
func InitDB(clear bool) *sql.DB {
	host := os.Getenv("DB_HOST")
	port := os.Getenv("DB_PORT")
	user := os.Getenv("DB_USER")
	password := os.Getenv("DB_PASSWORD")
	dbname := os.Getenv("DB_NAME")

	if host == "" {
		host = "localhost" // allows running locally without Docker
	}
	if port == "" {
		port = "5432"
	}

	connStr := fmt.Sprintf(
		"host=%s port=%s user=%s password=%s dbname=%s sslmode=disable",
		host, port, user, password, dbname,
	)
	var err error
	db, err = sql.Open("postgres", connStr)
	if err != nil {
		log.Fatalf("error while opening database: %v", err)
	}

	if err = db.Ping(); err != nil {
		log.Fatalf("error pinging the database %v", err)
	}

	// clears the database from data
	if clear {
		err := dropTables(db)
		if err != nil {
			log.Fatalf("error dropping existing tables: %v", err)
			return nil
		}
		fmt.Println("Database cleared successfully")
	}

	schema, err := os.ReadFile("./database/schema.sql")
	if err != nil {
		log.Fatalf("error reading the database schema: %v", err)
	}

	if _, err = db.Exec(string(schema)); err != nil {
		log.Printf("possible error: %v", err)
	}

	return db
}

func dropTables(db *sql.DB) error {
	dropTablesSQL := `
        -- Drop tables in order of dependency (or use CASCADE)
        DROP TABLE IF EXISTS user_location CASCADE;
        DROP TABLE IF EXISTS connection_requests CASCADE;
        DROP TABLE IF EXISTS chat_history CASCADE;
        DROP TABLE IF EXISTS connections CASCADE;
        DROP TABLE IF EXISTS dismisses CASCADE;
        DROP TABLE IF EXISTS user_interests CASCADE;
        DROP TABLE IF EXISTS user_languages CASCADE;
        DROP TABLE IF EXISTS user_embedding CASCADE;
        DROP TABLE IF EXISTS languages CASCADE;
        DROP TABLE IF EXISTS interests CASCADE;
        DROP TABLE IF EXISTS users CASCADE;
    `
	_, err := db.Exec(dropTablesSQL)
	return err
}

func GetDB() *sql.DB {
	return db
}

// ListTablesAndColumns retrieves the names of tables and their columns in the current database
func ListTablesAndColumns(db *sql.DB) error {
	// Get the list of tables
	tablesRows, err := db.Query("SELECT table_name FROM information_schema.tables WHERE table_schema='public'")
	if err != nil {
		return fmt.Errorf("error querying table names: %w", err)
	}
	defer tablesRows.Close()

	fmt.Println("Tables and their columns in the database:")
	for tablesRows.Next() {
		var tableName string
		if err := tablesRows.Scan(&tableName); err != nil {
			return fmt.Errorf("error scanning table name: %w", err)
		}

		// Print the table name
		fmt.Printf("Table: %s\n", tableName)

		// Get the columns for this table
		columnsRows, err := db.Query("SELECT column_name FROM information_schema.columns WHERE table_name=$1", tableName)
		if err != nil {
			return fmt.Errorf("error querying columns for table %s: %w", tableName, err)
		}
		defer columnsRows.Close()

		// Print the columns for this table
		fmt.Print("Columns: ")
		for columnsRows.Next() {
			var columnName string
			if err := columnsRows.Scan(&columnName); err != nil {
				return fmt.Errorf("error scanning column name: %w", err)
			}
			fmt.Printf("%s ", columnName)
		}
		fmt.Println()
	}

	if err := tablesRows.Err(); err != nil {
		return fmt.Errorf("error iterating over tables: %w", err)
	}

	return nil
}
