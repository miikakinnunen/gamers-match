package database

import (
	"database/sql"
	"fmt"
	"strings"
)

func AddLanguage(db *sql.DB, languages string, user_id int) error {
	if languages == "" {
		return nil
	}
	fmt.Println("languages ", languages)

	languages = strings.Join(strings.Fields(languages), ",")
	languageslist := strings.Split(languages, ",")

	// Delete all existing languages for this user before inserting new ones
	_, err := db.Exec(`DELETE FROM user_languages WHERE user_id = $1`, user_id)
	if err != nil {
		return fmt.Errorf("unable to delete existing languages: %w", err)
	}

	for _, language := range languageslist {
		language = strings.TrimSpace(language)
		if language == "" {
			continue
		}

		trimmed_language := strings.ToLower(strings.ReplaceAll(language, " ", ""))

		_, err := db.Exec(`INSERT INTO languages (name, trimmed_name) VALUES ($1, $2)
            ON CONFLICT (trimmed_name) DO NOTHING`, language, trimmed_language)
		if err != nil {
			return fmt.Errorf("unable to create language: %w", err)
		}

		var language_id int64
		err = db.QueryRow(`SELECT id FROM languages WHERE trimmed_name = $1`, trimmed_language).Scan(&language_id)
		if err != nil {
			return fmt.Errorf("error while fetching language id: %w", err)
		}

		_, err = db.Exec(`INSERT INTO user_languages (user_id, language_id) VALUES ($1, $2)
			ON CONFLICT (user_id, language_id) DO NOTHING`, user_id, language_id)
		if err != nil {
			return fmt.Errorf("error while creating user_languages: %w", err)
		}
	}

	return nil
}

func GetUserlanguages(db *sql.DB, user_id int) ([]string, error) {
	var languages []string
	rows, err := db.Query(`SELECT l.name FROM languages l
                            JOIN user_languages ul ON ul.language_id = l.id
                            WHERE ul.user_id = $1`, user_id)
	if err != nil {
		return nil, fmt.Errorf("error fetching languages: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var language string
		if err := rows.Scan(&language); err != nil {
			return nil, fmt.Errorf("error scanning language: %w", err)
		}
		languages = append(languages, language)
	}

	return languages, nil
}
