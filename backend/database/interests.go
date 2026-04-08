package database

import (
	"database/sql"
	"fmt"
	"strings"
)

func Addints(db *sql.DB, ints string, user_id int) error {
	if ints == "" {
		return nil
	}

	//ints = strings.Join(strings.Fields(ints), ",")
	intslist := strings.Split(ints, ",")

	_, err := db.Exec(`DELETE FROM user_interests WHERE user_id = $1`, user_id)
	if err != nil {
		return fmt.Errorf("unable to delete existing interests: %w", err)
	}

	for _, interest := range intslist {
		interest = strings.TrimSpace(interest)
		if interest == "" {
			continue
		}

		trimmed_interest := strings.ToLower(strings.ReplaceAll(interest, " ", ""))

		_, err := db.Exec(`INSERT INTO interests (name, trimmed_name) VALUES ($1, $2)
            ON CONFLICT (trimmed_name) DO NOTHING`, interest, trimmed_interest)
		if err != nil {
			return fmt.Errorf("unable to create interest: %w", err)
		}

		var i_id int64
		err = db.QueryRow(`SELECT id FROM interests WHERE trimmed_name = $1`, trimmed_interest).Scan(&i_id)
		if err != nil {
			return fmt.Errorf("error while fetching interest id: %w", err)
		}

		_, err = db.Exec(`INSERT INTO user_interests (user_id, interest_id) VALUES ($1, $2)
			ON CONFLICT (user_id, interest_id) DO NOTHING`, user_id, i_id)
		if err != nil {
			return fmt.Errorf("error while creating user_interests: %w", err)
		}
	}

	return nil
}

func GetUserInterests(db *sql.DB, user_id int) ([]string, error) {
	var interests []string
	rows, err := db.Query(`SELECT i.name FROM interests i
                            JOIN user_interests ui ON ui.interest_id = i.id
                            WHERE ui.user_id = $1`, user_id)
	if err != nil {
		return nil, fmt.Errorf("error fetching interests: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var interest string
		if err := rows.Scan(&interest); err != nil {
			return nil, fmt.Errorf("error scanning interest: %w", err)
		}
		interests = append(interests, interest)
	}

	return interests, nil
}
