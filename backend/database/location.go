package database

import (
	"database/sql"
	"fmt"
)

func SetUserLocation(db *sql.DB, userID int, latitude, longitude float64) error {
	_, err := db.Exec(`
		INSERT INTO user_location (user_id, latitude, longitude)
		VALUES ($1, $2, $3)
		ON CONFLICT (user_id) DO UPDATE 
		SET latitude = $2, longitude = $3
	`, userID, latitude, longitude)
	if err != nil {
		return fmt.Errorf("unable to set user location: %w", err)
	}
	return nil
}

func GetUserLocation(db *sql.DB, userID int) (float64, float64, float64, error) {
	var radius, latitude, longitude float64
	err := db.QueryRow(`
		SELECT latitude, longitude
		FROM user_location
		WHERE user_id = $1
	`, userID).Scan(&latitude, &longitude)
	if err != nil {
		return 0, 0, 0, fmt.Errorf("error fetching user location: %w", err)
	}
	return radius, latitude, longitude, nil
}

func GetNearbyUsers(db *sql.DB, userID int) ([]int, error) {

	usr, err := GetUserData(db, userID)
	if err != nil {
		return nil, fmt.Errorf("error retrieving userdata: %w", err)
	}

	radius := usr.Radius * 1000

	if radius <= 0 {
		return nil, fmt.Errorf("radius smaller or equal than 0")
	}

	var latitude, longitude float64
	err = db.QueryRow(`
		SELECT latitude, longitude
		FROM user_location
		WHERE user_id = $1
	`, userID).Scan(&latitude, &longitude)
	if err != nil {
		return nil, fmt.Errorf("error retrieving users own location: %w", err)
	}

	rows, err := db.Query(`
		SELECT user_id
		FROM user_location
		WHERE user_id != $1 AND
			earth_distance(ll_to_earth(latitude, longitude), ll_to_earth($2, $3)) <= $4
	`, userID, latitude, longitude, radius)

	if err != nil {
		return nil, fmt.Errorf("error querying nearby users: %w", err)
	}
	defer rows.Close()

	var nearbyUsers []int
	for rows.Next() {
		var nearbyUserID int
		if err := rows.Scan(&nearbyUserID); err != nil {
			return nil, fmt.Errorf("error scanning nearby user ID: %w", err)
		}
		nearbyUsers = append(nearbyUsers, nearbyUserID)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over nearby users: %w", err)
	}

	return nearbyUsers, nil
}
