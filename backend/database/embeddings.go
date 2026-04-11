package database

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
	"time"

	"github.com/lib/pq"
	"github.com/pgvector/pgvector-go"
)

// EmbeddingResponse represents the structure of OpenAI embedding API response
type EmbeddingResponse struct {
	Data []struct {
		Embedding []float32 `json:"embedding"`
	} `json:"data"`
}

// generateCombinedEmbedding creates a combined embedding from aboutme and interests
func GenerateCombinedEmbedding(aboutme string, interests string) (string, error) {
	// Combine aboutme and interests into a single string
	var sb strings.Builder
	sb.WriteString("About me: ")
	sb.WriteString(strings.ToLower(aboutme))
	sb.WriteString(", Interests: ")

	// Join interests with commas
	//sb.WriteString(strings.Join(interests, ", "))

	sb.WriteString(strings.ToLower(interests))

	return sb.String(), nil
}

func GenerateEmbeddings(text string) ([]float32, error) {
	// Try primary host first, fall back to secondary
	hosts := []string{
		"http://localhost:11434",
		"http://192.168.240.1:11434",
	}

	requestBody := map[string]interface{}{
		"model": "qwen3-embedding:0.6b",
		"input": text,
	}

	jsonBody, err := json.Marshal(requestBody)
	if err != nil {
		return nil, fmt.Errorf("failed to marshal request body: %w", err)
	}

	client := &http.Client{Timeout: 30 * time.Second}

	var lastErr error
	for _, host := range hosts {
		req, err := http.NewRequest("POST", host+"/api/embed", strings.NewReader(string(jsonBody)))
		if err != nil {
			lastErr = err
			continue
		}
		req.Header.Set("Content-Type", "application/json")

		resp, err := client.Do(req)
		if err != nil {
			lastErr = fmt.Errorf("host %s unreachable: %w", host, err)
			continue
		}
		defer resp.Body.Close()

		if resp.StatusCode != http.StatusOK {
			bodyBytes, _ := io.ReadAll(resp.Body)
			lastErr = fmt.Errorf("host %s returned status %d: %s", host, resp.StatusCode, string(bodyBytes))
			continue
		}

		// Ollama /api/embed returns { "embeddings": [[...]] }
		var result struct {
			Embeddings [][]float32 `json:"embeddings"`
		}
		if err := json.NewDecoder(resp.Body).Decode(&result); err != nil {
			return nil, fmt.Errorf("failed to decode Ollama response: %w", err)
		}
		if len(result.Embeddings) == 0 || len(result.Embeddings[0]) == 0 {
			return nil, fmt.Errorf("no embeddings returned from Ollama")
		}

		return result.Embeddings[0], nil
	}

	return nil, fmt.Errorf("all Ollama hosts failed, last error: %w", lastErr)
}

// storeEmbeddings stores the combined embedding in the database
func StoreEmbeddings(db *sql.DB, userID int, embedding []float32) error {
	var count int
	err := db.QueryRow("SELECT COUNT(*) FROM user_embedding WHERE user_id = $1", userID).Scan(&count)
	if err != nil {
		return fmt.Errorf("failed to check existing embedding: %w", err)
	}

	if count == 0 {
		_, err = db.Exec(
			"INSERT INTO user_embedding (user_id, embedding, embedding_updated_at) VALUES ($1, $2, CURRENT_TIMESTAMP)",
			userID, pgvector.NewVector(embedding))
	} else {
		_, err = db.Exec(
			"UPDATE user_embedding SET embedding = $1, embedding_updated_at = CURRENT_TIMESTAMP WHERE user_id = $2",
			pgvector.NewVector(embedding), userID)
	}

	if err != nil {
		return fmt.Errorf("failed to store embedding in database: %w", err)
	}
	fmt.Println("Embeddings stored successfully!")
	return nil
}

func GetEmbedRecommendations(db *sql.DB, userID int) ([]int, error) {
	query := `
	WITH me AS (
		SELECT ue.embedding, u.local, u.online, u.city
		FROM users u
		JOIN user_embedding ue ON u.id = ue.user_id
		WHERE u.id = $1 AND ue.embedding IS NOT NULL
	),
	candidates AS (
		SELECT *
		FROM (
			SELECT 
				ue.user_id,
				(ue.embedding <=> me.embedding) AS distance
			FROM user_embedding ue
			CROSS JOIN me
			WHERE ue.user_id != $1
			AND ue.embedding IS NOT NULL
		) sub
		WHERE sub.distance < 0.35
		ORDER BY sub.distance
		LIMIT 100
	)
	SELECT u.id
	FROM candidates c
	JOIN users u ON u.id = c.user_id
	JOIN me ON true
	WHERE
		NOT EXISTS (
			SELECT 1 FROM dismisses d
			WHERE d.user_id = $1 AND d.dismissed_id = u.id
		)
		AND NOT EXISTS (
			SELECT 1 FROM connections c2
			WHERE (c2.user_id = $1 AND c2.connected_user_id = u.id)
			OR (c2.user_id = u.id AND c2.connected_user_id = $1)
		)
		AND NOT EXISTS (
			SELECT 1 FROM connection_requests cr
			WHERE (cr.requester_id = $1 AND cr.recipient_id = u.id)
			OR (cr.requester_id = u.id AND cr.recipient_id = $1)
		)
		AND EXISTS (
			SELECT 1
			FROM user_languages ul1
			JOIN user_languages ul2 ON ul1.language_id = ul2.language_id
			WHERE ul1.user_id = $1 AND ul2.user_id = u.id
		)
		AND (
			(u.local = TRUE AND me.local = TRUE AND LOWER(u.city) = LOWER(me.city))
			OR (u.online = TRUE AND me.online = TRUE)
		)
	ORDER BY c.distance ASC
	LIMIT 10;
	`

	rows, err := db.Query(query, userID)
	if err != nil {
		if pqErr, ok := err.(*pq.Error); ok {
			fmt.Printf("PG ERROR: %s\nDETAIL: %s\nHINT: %s\nPOSITION: %s\n",
				pqErr.Message,
				pqErr.Detail,
				pqErr.Hint,
				pqErr.Position,
			)
		}
		return nil, fmt.Errorf("failed to query recommendations: %w", err)
	}
	defer rows.Close()

	var recommendations []int

	count := 0
	for rows.Next() {
		count++
		var id int
		if err := rows.Scan(&id); err != nil {
			fmt.Println("SCAN ERROR:", err)
			return nil, err
		}
		recommendations = append(recommendations, id)
	}

	if err := rows.Err(); err != nil {
		fmt.Println("error 3")
		return nil, err
	}

	return recommendations, nil
}

func GetEmbedRecommendationsByRadius(db *sql.DB, userID int) ([]int, error) {

	usr, err := GetUserData(db, userID)
	if err != nil {
		return nil, fmt.Errorf("error retrieving userdata: %w", err)
	}

	radius := usr.Radius * 1000

	query := `
	WITH me AS (
		SELECT ue.embedding, u.local, u.online, u.city, ul.latitude, ul.longitude
		FROM users u
		JOIN user_embedding ue ON u.id = ue.user_id
		JOIN user_location ul ON ul.user_id = u.id
		WHERE u.id = $1 AND ue.embedding IS NOT NULL
	),
	candidates AS (
		SELECT *
		FROM (
			SELECT 
				ue.user_id,
				(ue.embedding <=> me.embedding) AS distance,
				ul2.latitude, ul2.longitude
			FROM user_embedding ue
			JOIN user_location ul2 ON ul2.user_id = ue.user_id
			CROSS JOIN me
			WHERE ue.user_id != $1
			AND ue.embedding IS NOT NULL
			AND ul2.latitude IS NOT NULL
			AND ul2.longitude IS NOT NULL
			AND (
			earth_distance(ll_to_earth(ul2.latitude, ul2.longitude), ll_to_earth(me.latitude, me.longitude)) <= $2
		)
		) sub
		WHERE sub.distance < 0.35
		ORDER BY sub.distance
		LIMIT 100
	)
	SELECT u.id
	FROM candidates c
	JOIN users u ON u.id = c.user_id
	JOIN me ON true
	WHERE
		NOT EXISTS (
			SELECT 1 FROM dismisses d
			WHERE d.user_id = $1 AND d.dismissed_id = u.id
		)
		AND NOT EXISTS (
			SELECT 1 FROM connections c2
			WHERE (c2.user_id = $1 AND c2.connected_user_id = u.id)
			OR (c2.user_id = u.id AND c2.connected_user_id = $1)
		)
		AND NOT EXISTS (
			SELECT 1 FROM connection_requests cr
			WHERE (cr.requester_id = $1 AND cr.recipient_id = u.id)
			OR (cr.requester_id = u.id AND cr.recipient_id = $1)
		)
		AND EXISTS (
			SELECT 1
			FROM user_languages ul1
			JOIN user_languages ul2 ON ul1.language_id = ul2.language_id
			WHERE ul1.user_id = $1 AND ul2.user_id = u.id
		)
		AND (
			(u.local = TRUE AND me.local = TRUE)
			OR (u.online = TRUE AND me.online = TRUE)
		)
	ORDER BY c.distance ASC
	LIMIT 10;
	`

	rows, err := db.Query(query, userID, radius)
	if err != nil {
		if pqErr, ok := err.(*pq.Error); ok {
			fmt.Printf("PG ERROR: %s\nDETAIL: %s\nHINT: %s\nPOSITION: %s\n",
				pqErr.Message,
				pqErr.Detail,
				pqErr.Hint,
				pqErr.Position,
			)
		}
		return nil, fmt.Errorf("failed to query recommendations: %w", err)
	}
	defer rows.Close()

	var recommendations []int

	for rows.Next() {
		var id int
		if err := rows.Scan(&id); err != nil {
			fmt.Println("SCAN ERROR:", err)
			return nil, err
		}
		recommendations = append(recommendations, id)
	}
	if err := rows.Err(); err != nil {
		fmt.Println("error 3")
		return nil, err
	}

	return recommendations, nil
}

// Debug helper - Currently not in use
func GetVectorDistance(db *sql.DB, me_id, target_id int) (float64, error) {
	var distance float64

	query := `
        SELECT (ue1.embedding <=> ue2.embedding) AS distance
        FROM user_embedding ue1, user_embedding ue2
        WHERE ue1.user_id = $1 
        AND ue2.user_id = $2
    `

	err := db.QueryRow(query, me_id, target_id).Scan(&distance)
	if err != nil {
		return 0, fmt.Errorf("error retrieving userdata: %w", err)
	}

	return distance, nil
}

// Debug helper - Currently not in use
func GetLocationDistance(db *sql.DB, me_id, target_id int) (float64, error) {
	var distance float64

	query := `
        SELECT (earth_distance(ll_to_earth(ul2.latitude, ul2.longitude), ll_to_earth(ul1.latitude, ul1.longitude))) AS distance
        FROM user_location ul1, user_location ul2
        WHERE ul1.user_id = $1 
        AND ul2.user_id = $2
    `

	err := db.QueryRow(query, me_id, target_id).Scan(&distance)
	if err != nil {
		return 0, fmt.Errorf("error retrieving userdata: %w", err)
	}

	return distance, nil
}
