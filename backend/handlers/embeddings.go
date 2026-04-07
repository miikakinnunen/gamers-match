package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/pgvector/pgvector-go"
)

// EmbeddingResponse represents the structure of OpenAI embedding API response
type EmbeddingResponse struct {
	Data []struct {
		Embedding []float32 `json:"embedding"`
	} `json:"data"`
}

// generateCombinedEmbedding creates a combined embedding from aboutme and interests
func generateCombinedEmbedding(aboutme string, interests string) (string, error) {
	// Combine aboutme and interests into a single string
	var sb strings.Builder
	sb.WriteString("About me: ")
	sb.WriteString(aboutme)
	sb.WriteString(", Interests: ")

	// Join interests with commas
	//sb.WriteString(strings.Join(interests, ", "))

	sb.WriteString(interests)

	return sb.String(), nil
}

func generateEmbeddings(text string) ([]float32, error) {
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
			lastErr = fmt.Errorf("host %s returned status: %d", host, resp.StatusCode)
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
		fmt.Println("Printing embeddings: ", result.Embeddings[0])
		return result.Embeddings[0], nil
	}

	return nil, fmt.Errorf("all Ollama hosts failed, last error: %w", lastErr)
}

// storeEmbeddings stores the combined embedding in the database
func storeEmbeddings(db *sql.DB, userID int, embedding []float32) error {
	// Check if user already has an embedding
	var existingEmbedding []float32
	err := db.QueryRow("SELECT embedding FROM user_embedding WHERE user_id = $1", userID).Scan(&existingEmbedding)
	if err != nil && err != sql.ErrNoRows {
		return fmt.Errorf("failed to check existing embedding: %w", err)
	}

	// If embedding exists, update it; otherwise insert new
	if err == sql.ErrNoRows {
		// Insert new embedding
		_, err = db.Exec(
			"INSERT INTO user_embedding (user_id, embedding, embedding_updated_at) VALUES ($1, $2, CURRENT_TIMESTAMP)",
			userID, pgvector.NewVector(embedding))
	} else {
		// Update existing embedding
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

// // UpdateProfileHandler handles updating user profile including embedding generation
// func UpdateProfileHandler(db *sql.DB) http.HandlerFunc {
// 	return func(w http.ResponseWriter, r *http.Request) {
// 		// Parse multipart form (including file uploads)
// 		err := r.ParseMultipartForm(32 << 20) // 32MB max memory
// 		if err != nil {
// 			http.Error(w, "Failed to parse form", http.StatusBadRequest)
// 			return
// 		}

// 		// Extract user ID from JWT token
// 		tokenString := r.Header.Get("Authorization")
// 		if tokenString == "" {
// 			http.Error(w, "Authorization token required", http.StatusUnauthorized)
// 			return
// 		}

// 		// Remove "Bearer " prefix if present
// 		if strings.HasPrefix(tokenString, "Bearer ") {
// 			tokenString = tokenString[7:]
// 		}

// 		// Parse JWT token
// 		token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
// 			return []byte(os.Getenv("JWT_SECRET")), nil
// 		})
// 		if err != nil || !token.Valid {
// 			http.Error(w, "Invalid token", http.StatusUnauthorized)
// 			return
// 		}

// 		// Extract user ID from token claims
// 		claims, ok := token.Claims.(jwt.MapClaims)
// 		if !ok {
// 			http.Error(w, "Invalid token claims", http.StatusUnauthorized)
// 			return
// 		}

// 		userIDStr, ok := claims["user_id"].(string)
// 		if !ok {
// 			http.Error(w, "Invalid user ID in token", http.StatusUnauthorized)
// 			return
// 		}

// 		userID, err := strconv.Atoi(userIDStr)
// 		if err != nil {
// 			http.Error(w, "Invalid user ID", http.StatusUnauthorized)
// 			return
// 		}

// 		// Extract form values
// 		aboutme := r.FormValue("aboutme")
// 		username := r.FormValue("username")
// 		city := r.FormValue("city")
// 		local := r.FormValue("local") == "true"
// 		online := r.FormValue("online") == "true"
// 		radiusStr := r.FormValue("radius")
// 		profilePic := r.FormValue("profile_pic")

// 		// Handle radius conversion
// 		radius := 0
// 		if radiusStr != "" {
// 			radius, err = strconv.Atoi(radiusStr)
// 			if err != nil {
// 				http.Error(w, "Invalid radius value", http.StatusBadRequest)
// 				return
// 			}
// 		}

// 		// Handle interests (array of interest IDs)
// 		interestIDs := r.Form["interests"]
// 		if len(interestIDs) == 0 {
// 			interestIDs = []string{}
// 		}

// 		// Handle languages (array of language IDs)
// 		languageIDs := r.Form["languages"]
// 		if len(languageIDs) == 0 {
// 			languageIDs = []string{}
// 		}

// 		// Update user profile in database
// 		_, err = db.Exec(`
// 			UPDATE users
// 			SET aboutme = $1, username = $2, city = $3, local = $4, online = $5, radius = $6, profile_pic = $7, profiledone = $8
// 			WHERE id = $9`,
// 			aboutme, username, city, local, online, radius, profilePic, true, userID)
// 		if err != nil {
// 			http.Error(w, "Failed to update profile", http.StatusInternalServerError)
// 			return
// 		}

// 		// Update user interests
// 		_, err = db.Exec("DELETE FROM user_interests WHERE user_id = $1", userID)
// 		if err != nil {
// 			http.Error(w, "Failed to clear existing interests", http.StatusInternalServerError)
// 			return
// 		}

// 		for _, interestID := range interestIDs {
// 			id, err := strconv.Atoi(interestID)
// 			if err != nil {
// 				continue // Skip invalid interest IDs
// 			}
// 			_, err = db.Exec("INSERT INTO user_interests (user_id, interest_id) VALUES ($1, $2)", userID, id)
// 			if err != nil {
// 				// Log error but continue processing
// 				fmt.Printf("Warning: Failed to insert interest %d for user %d: %v\n", id, userID, err)
// 			}
// 		}

// 		// Update user languages
// 		_, err = db.Exec("DELETE FROM user_languages WHERE user_id = $1", userID)
// 		if err != nil {
// 			http.Error(w, "Failed to clear existing languages", http.StatusInternalServerError)
// 			return
// 		}

// 		for _, languageID := range languageIDs {
// 			id, err := strconv.Atoi(languageID)
// 			if err != nil {
// 				continue // Skip invalid language IDs
// 			}
// 			_, err = db.Exec("INSERT INTO user_languages (user_id, language_id) VALUES ($1, $2)", userID, id)
// 			if err != nil {
// 				// Log error but continue processing
// 				fmt.Printf("Warning: Failed to insert language %d for user %d: %v\n", id, userID, err)
// 			}
// 		}

// 		// Generate combined embedding from aboutme and interests
// 		// First, get the current interests for the user
// 		interestNames, err := database.GetUserInterests(db, userID)
// 		if err != nil {
// 			// Log error but continue - embedding is not critical for profile update
// 			fmt.Printf("Warning: Failed to get user interests for embedding: %v\n", err)
// 		}

// 		// Create combined text for embedding
// 		combinedText, err := generateCombinedEmbedding(aboutme, interestNames)
// 		if err != nil {
// 			// Log error but continue - embedding is not critical for profile update
// 			fmt.Printf("Warning: Failed to generate combined text for embedding: %v\n", err)
// 		} else {
// 			// Generate embedding vector
// 			embedding, err := generateEmbeddings(combinedText)
// 			if err != nil {
// 				// Log error but continue - embedding is not critical for profile update
// 				fmt.Printf("Warning: Failed to generate embedding: %v\n", err)
// 			} else {
// 				// Store embedding in database
// 				err = storeEmbeddings(db, userID, embedding)
// 				if err != nil {
// 					// Log error but continue - embedding is not critical for profile update
// 					fmt.Printf("Warning: Failed to store embedding: %v\n", err)
// 				}
// 			}
// 		}

// 		// Return success response
// 		w.Header().Set("Content-Type", "application/json")
// 		json.NewEncoder(w).Encode(map[string]interface{}{
// 			"message": "Profile updated successfully",
// 			"success": true,
// 		})
// 	}
// }
