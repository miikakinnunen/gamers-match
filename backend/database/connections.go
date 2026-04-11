package database

import (
	"database/sql"
	"fmt"
)

// used when person a sends connection request to person
func RequestConnection(db *sql.DB, requ_id, recip_id int) error {
	_, err := db.Exec(`
		INSERT INTO connection_requests (requester_id, recipient_id)
		VALUES ($1, $2)
		ON CONFLICT (requester_id, recipient_id) DO NOTHING
		`, requ_id, recip_id)
	if err != nil {
		return fmt.Errorf("unable to create connection request: %w", err)
	}

	return nil
}

// after user either accepts the connection or refuses it, this function is used to remove
// connection request from the database, user_id input order doesnt matter
func RemoveRequest(db *sql.DB, userA_id, userB_id int) error {
	_, err := db.Exec(`
		DELETE FROM connection_requests
		WHERE (requester_id = $1 AND recipient_id = $2)
		OR (requester_id = $2 AND recipient_id = $1)
		`, userA_id, userB_id)
	if err != nil {
		return fmt.Errorf("unable to delete connection between users %w", err)
	}
	return nil
}

// used to fetch pending connection requests for the user, like person a sends requ to b
// this is used on the b side to see the pending requ
func FetchRequests(db *sql.DB, user_id int) ([]int, error) {
	var requests []int
	rows, err := db.Query(`
		SELECT requester_id
		FROM connection_requests
		WHERE recipient_id = $1
		`, user_id)
	if err != nil {
		return nil, fmt.Errorf("error fetching connection requests: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var request int
		if err := rows.Scan(&request); err != nil {
			return nil, fmt.Errorf("error scanning requests: %w", err)
		}
		requests = append(requests, request)
	}
	return requests, nil
}

// creates connection between two users, input order on id's doesnt matter
func CreateConnection(db *sql.DB, userA_id, userB_id int) error {

	var smallerID int
	var largerID int

	if userA_id < userB_id {
		smallerID = userA_id
		largerID = userB_id
	} else {
		smallerID = userB_id
		largerID = userA_id
	}

	_, err := db.Exec(`
        INSERT INTO connections (user_id, connected_user_id)
        VALUES ($1, $2)
        ON CONFLICT (user_id, connected_user_id) DO NOTHING
    `, smallerID, largerID)

	if err != nil {
		return fmt.Errorf("unable to create connection for users: %w", err)
	}

	err = RemoveRequest(db, userA_id, userB_id)
	if err != nil {
		return fmt.Errorf("unable to remove connection request at connection creation: %w", err)
	}

	return nil
}

// this is used to fetch a slice of persons connections (id's only)
func GetConnections(db *sql.DB, user_id int) ([]int, error) {
	var connections []int

	rows, err := db.Query(`
        SELECT CASE 
            WHEN user_id = $1 THEN connected_user_id
            ELSE user_id
        END AS connected_user
        FROM connections
        WHERE user_id = $1 OR connected_user_id = $1
    `, user_id)

	if err != nil {
		return nil, fmt.Errorf("error fetching connections: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var connected_user int
		if err := rows.Scan(&connected_user); err != nil {
			return nil, fmt.Errorf("error scanning connected users: %w", err)
		}
		connections = append(connections, connected_user)
	}

	return connections, nil
}

// removes existing connection between two users, doesnt matter which order they are inputted
func RemoveConnection(db *sql.DB, userA_id, userB_id int) error {
	var smallerID int
	var largerID int

	if userA_id < userB_id {
		smallerID = userA_id
		largerID = userB_id
	} else {
		smallerID = userB_id
		largerID = userA_id
	}

	_, err := db.Exec(`
        DELETE FROM connections
        WHERE user_id = $1 AND connected_user_id = $2
    `, smallerID, largerID)

	if err != nil {
		return fmt.Errorf("unable to remove connection for users: %w", err)
	}

	return nil
}

func AccessCheck(db *sql.DB, userid, profileid int) (bool, error) {

	var found int

	err := db.QueryRow(`SELECT recipient_id
		FROM connection_requests
		WHERE requester_id = $1
		AND recipient_id = $2`, profileid, userid).Scan(&found)
	if err != nil && err != sql.ErrNoRows {
		return false, fmt.Errorf("query error: %w", err)
	} else if found > 0 {
		return true, nil
	}

	err = db.QueryRow(`SELECT user_id
		FROM connections
		WHERE user_id = $1 AND connected_user_id = $2
		OR user_id = $2 AND connected_user_id = $1`, profileid, userid).Scan(&found)
	if err != nil && err != sql.ErrNoRows {
		return false, fmt.Errorf("query error: %w", err)
	} else if found > 0 {
		return true, nil
	}

	recommendations, err := GetRecommendations(db, userid)
	if err != nil {
		return false, fmt.Errorf("error getting recommendations while checking access: %w", err)
	}
	for _, recommendation := range recommendations {
		if recommendation == profileid {
			return true, nil
		}
	}

	recommendations, err = GetRecommendationsByRadius(db, userid)
	if err != nil {
		return false, fmt.Errorf("error getting recommendations while checking access: %w", err)
	}
	for _, recommendation := range recommendations {
		if recommendation == profileid {
			return true, nil
		}
	}

	recommendations, err = GetEmbedRecommendations(db, userid)
	if err != nil {
		return false, fmt.Errorf("error getting embedded recommendations while checking access: %w", err)
	}
	for _, recommendation := range recommendations {
		if recommendation == profileid {
			return true, nil
		}
	}

	recommendations, err = GetEmbedRecommendationsByRadius(db, userid)
	if err != nil {
		return false, fmt.Errorf("error getting embedded recommendations by radius while checking access: %w", err)
	}
	for _, recommendation := range recommendations {
		if recommendation == profileid {
			return true, nil
		}
	}

	return false, nil
}
