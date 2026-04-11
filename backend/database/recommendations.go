package database

import (
	"database/sql"
	"fmt"
)

func GetRecommendationsByRadius(db *sql.DB, user_id int) ([]int, error) {
	var recommendations []int

	usr, err := GetUserData(db, user_id)
	if err != nil {
		return nil, fmt.Errorf("error retrieving userdata: %w", err)
	}

	radius := usr.Radius * 1000
	////
	rows, err := db.Query(`
		SELECT u2.id
		FROM users u
		JOIN user_interests ui1 ON ui1.user_id = u.id
		JOIN user_interests ui2 ON ui1.interest_id = ui2.interest_id
		JOIN users u2 ON u2.id = ui2.user_id
		JOIN user_location ulo1 ON ulo1.user_id = u.id
		JOIN user_location ulo2 ON ulo2.user_id = u2.id
		LEFT JOIN dismisses d ON d.user_id = $1 AND d.dismissed_id = u2.id
		WHERE u.id = $1
		AND ui2.user_id != $1
		AND EXISTS (
			SELECT 1 FROM user_languages l1
			JOIN user_languages l2 ON l1.language_id = l2.language_id
			WHERE l1.user_id = u.id AND l2.user_id = u2.id
		)
		AND d.dismissed_id IS NULL
		AND ulo2.latitude IS NOT NULL
		AND earth_distance(ll_to_earth(ulo2.latitude, ulo2.longitude), ll_to_earth(ulo1.latitude, ulo1.longitude)) <= $2
		AND (
				(u.local = TRUE AND u2.local = TRUE) 
				OR (u.online = TRUE AND u2.online = TRUE)
		)
		GROUP BY u2.id
		ORDER BY COUNT(ui2.interest_id) DESC
		LIMIT 10
	`, user_id, radius)

	if err != nil {
		return nil, fmt.Errorf("unable to query recommendations: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var recommendedID int
		if err := rows.Scan(&recommendedID); err != nil {
			return nil, fmt.Errorf("error scanning recommendations: %w", err)
		}
		recommendations = append(recommendations, recommendedID)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over recommendations: %w", err)
	}

	return recommendations, nil
}

func GetRecommendations(db *sql.DB, user_id int) ([]int, error) {
	var recommendations []int

	rows, err := db.Query(`
		SELECT u2.id
		FROM users u
		JOIN user_interests ui1 ON ui1.user_id = u.id
		JOIN user_interests ui2 ON ui1.interest_id = ui2.interest_id
		JOIN users u2 ON u2.id = ui2.user_id
		LEFT JOIN dismisses d ON d.user_id = $1 AND d.dismissed_id = u2.id
		WHERE u.id = $1
		  AND EXISTS (
				SELECT 1 FROM user_languages l1
				JOIN user_languages l2 ON l1.language_id = l2.language_id
				WHERE l1.user_id = u.id AND l2.user_id = u2.id
			)
		  AND u2.id != $1
		  AND d.dismissed_id IS NULL
		  AND (
				(u.local = TRUE AND u2.local = TRUE AND LOWER(u.city) = LOWER(u2.city)) 
				OR (u.online = TRUE AND u2.online = TRUE)
		  )
		GROUP BY u2.id
		ORDER BY COUNT(DISTINCT ui2.interest_id) DESC
		LIMIT 10
	`, user_id)

	if err != nil {
		return nil, fmt.Errorf("unable to query recommendations: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var recommendedID int
		if err := rows.Scan(&recommendedID); err != nil {
			return nil, fmt.Errorf("error scanning recommendations: %w", err)
		}
		recommendations = append(recommendations, recommendedID)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over recommendations: %w", err)
	}

	return recommendations, nil
}

func DismissRecommendation(db *sql.DB, user_id, recommendation_id int) error {
	_, err := db.Exec(`
		INSERT INTO dismisses (user_id, dismissed_id)
		VALUES ($1, $2)
	`, user_id, recommendation_id)

	if err != nil {
		return fmt.Errorf("error dismissing recommendation: %w", err)
	}

	return nil
}

// Older not so efficient way
// func GetRecommendationsByRadius(db *sql.DB, user_id int) ([]int, error) {
// 	var recommendations []int

// 	rows, err := db.Query(`
// 		SELECT u2.id
// 		FROM users u
// 		JOIN user_interests ui1 ON ui1.user_id = u.id
// 		JOIN user_languages l1 ON l1.user_id = u.id
// 		JOIN user_interests ui2 ON ui1.interest_id = ui2.interest_id
// 		JOIN users u2 ON u2.id = ui2.user_id
// 		LEFT JOIN dismisses d ON d.user_id = $1 AND d.dismissed_id = u2.id
// 		JOIN user_languages l2 ON l2.user_id = u2.id
// 		WHERE u.id = $1
// 		  AND u2.id != $1
// 		  AND l2.language_id = l1.language_id
// 		  AND d.dismissed_id IS NULL
// 		  AND (
// 				(u.local = TRUE AND u2.local = TRUE)
// 				OR (u.online = TRUE AND u2.online = TRUE)
// 		  )
// 		GROUP BY u2.id
// 		ORDER BY COUNT(ui2.interest_id) DESC
// 	`, user_id)

// 	if err != nil {
// 		return nil, fmt.Errorf("unable to query recommendations: %w", err)
// 	}
// 	defer rows.Close()

// 	for rows.Next() {
// 		var recommendedID int
// 		if err := rows.Scan(&recommendedID); err != nil {
// 			return nil, fmt.Errorf("error scanning recommendations: %w", err)
// 		}
// 		recommendations = append(recommendations, recommendedID)
// 	}

// 	if err := rows.Err(); err != nil {
// 		return nil, fmt.Errorf("error iterating over recommendations: %w", err)
// 	}

// 	return recommendations, nil
// }
