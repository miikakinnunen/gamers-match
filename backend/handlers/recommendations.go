package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"match-me-web/database"
	"net/http"
)

type RecommendationRequest struct {
	SenderId int `json:"senderId"`
}

func GetRecommendations(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
			return
		}
		jwtmap := getJWTMap(w, r)
		if jwtmap == nil {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}
		userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, "Error retrieving user ID for recommendations", http.StatusInternalServerError)
		}

		nearby := r.URL.Query().Get("nearby") == "true"

		// commonElements := func(arr1, arr2 []int) []int {
		// 	elementsToKeep := make(map[int]bool)
		// 	for _, val := range arr2 {
		// 		elementsToKeep[val] = true
		// 	}

		// 	var result []int
		// 	for _, val := range arr1 {
		// 		if elementsToKeep[val] {
		// 			result = append(result, val)
		// 			if len(result) == 10 {
		// 				break
		// 			}
		// 		}
		// 	}
		// 	return result
		// }

		var recommendations []int

		if nearby {
			recommendations, err = database.GetRecommendationsByRadius(db, userid)
			if err != nil {
				fmt.Println("Error: ", err)
				http.Error(w, "Error fetching recommendations", http.StatusInternalServerError)
			}
		} else {
			recommendations, err = database.GetRecommendations(db, userid)
			if err != nil {
				http.Error(w, "Error fetching recommendations", http.StatusInternalServerError)
			}
		}

		// Prints vector and location distance for the recommendation
		// fmt.Println("Sending Normal Distance data:")
		// for _, targetID := range recommendations {
		// 	vectordistance, err := database.GetVectorDistance(db, userid, targetID)
		// 	if err != nil {
		// 		fmt.Printf("Vector Distance error for User %d: %v\n", targetID, err)
		// 		continue
		// 	}
		// 	locationdistance, err := database.GetLocationDistance(db, userid, targetID)
		// 	if err != nil {
		// 		fmt.Printf("Location Distance error for User %d: %v\n", targetID, err)
		// 		continue
		// 	}
		// 	locationdistance = locationdistance / 1000
		// 	fmt.Printf("Vector Distance %f between user %d\n", vectordistance, targetID)
		// 	fmt.Printf("Location Distance %f between user %d\n", locationdistance, targetID)
		// 	fmt.Println()
		// }
		// fmt.Println()

		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(recommendations)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}

func GetEmbedRecommendations(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
			return
		}
		jwtmap := getJWTMap(w, r)
		if jwtmap == nil {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}
		userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, "Error retrieving user ID for recommendations", http.StatusInternalServerError)
		}

		nearby := r.URL.Query().Get("nearby") == "true"

		var recommendations []int

		if nearby {
			recommendations, err = database.GetEmbedRecommendationsByRadius(db, userid)
			if err != nil {
				http.Error(w, "Error fetching recommendations", http.StatusInternalServerError)
			}
		} else {
			recommendations, err = database.GetEmbedRecommendations(db, userid)
			if err != nil {
				http.Error(w, "Error fetching recommendations", http.StatusInternalServerError)
			}
		}

		// Prints vector and earth distance for the recommendation
		// fmt.Println("Sending Embed Distance data:")
		// for _, targetID := range recommendations {
		// 	vectordistance, err := database.GetVectorDistance(db, userid, targetID)
		// 	if err != nil {
		// 		fmt.Printf("Vector Distance error for User %d: %v\n", targetID, err)
		// 		continue
		// 	}
		// 	locationdistance, err := database.GetLocationDistance(db, userid, targetID)
		// 	if err != nil {
		// 		fmt.Printf("Location Distance error for User %d: %v\n", targetID, err)
		// 		continue
		// 	}
		// 	locationdistance = locationdistance / 1000
		// 	fmt.Printf("Vector Distance %f between user %d\n", vectordistance, targetID)
		// 	fmt.Printf("Location Distance %f between user %d\n", locationdistance, targetID)
		// 	fmt.Println()
		// }
		// fmt.Println()

		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(recommendations)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}

func DismissRecommendation(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
			return
		}

		jwtmap := getJWTMap(w, r)
		if jwtmap == nil {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		userID, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, "Error retrieving user ID", http.StatusInternalServerError)
			return
		}

		var req RecommendationRequest

		// Decode the request body into a ConnectionRequest struct
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}

		err = database.DismissRecommendation(db, userID, req.SenderId)
		if err != nil {
			http.Error(w, "Error dismissing recommendation", http.StatusInternalServerError)
			return
		}

		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "Request Dismissed!")
	}
}
