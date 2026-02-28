package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"match-me-web/database"
	"match-me-web/graph"
	"net/http"
)

type ConnectionRequest struct {
	RecipientID int `json:"recipientId"`
}

func GetConnections(db *sql.DB) http.HandlerFunc {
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
			http.Error(w, "Error retrieving user ID for connections", http.StatusInternalServerError)
		}
		connections, err := database.GetConnections(db, userid)
		if err != nil {
			http.Error(w, "Error fetching connections", http.StatusInternalServerError)
		}
		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(connections)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}

func RequestConnection(db *sql.DB) http.HandlerFunc {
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

		var req ConnectionRequest

		// Decode the request body into a ConnectionRequest struct
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}

		err = database.RequestConnection(db, userID, req.RecipientID)
		if err != nil {
			http.Error(w, "Error requesting connection", http.StatusInternalServerError)
			return
		}
		// adds dissmiss value between users, this prevents user seeing same recommendation after sending
		// connection request
		err = database.DismissRecommendation(db, userID, req.RecipientID)
		if err != nil {
			http.Error(w, "Error adding a dismiss value while creating connection", http.StatusInternalServerError)
			return
		}
		// adds a dissmiss value to the other person too, so the orginal request sender is removed from the receivers
		// recommendations
		err = database.DismissRecommendation(db, req.RecipientID, userID)
		if err != nil {
			http.Error(w, "Error adding a dismiss value while creating connection", http.StatusInternalServerError)
			return
		}

		// Publish event to subscribers
		graph.GlobalPubSub.Publish(graph.GraphConnectionRequest{
			FromUserID: userID,
			ToUserID:   req.RecipientID,
			Status:     "pending",
		})

		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "Connection request sent successfully")
	}
}

func FetchRequests(db *sql.DB) http.HandlerFunc {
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
			http.Error(w, "Error retrieving user ID for connection requests", http.StatusInternalServerError)
		}
		connectionRequests, err := database.FetchRequests(db, userid)
		if err != nil {
			http.Error(w, "Error fetching connection requests", http.StatusInternalServerError)
		}
		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(connectionRequests)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}
func RemoveRequest(db *sql.DB) http.HandlerFunc {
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

		var req ConnectionRequest

		// Decode the request body into a ConnectionRequest struct
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}
		fmt.Println(req.RecipientID)

		err = database.RemoveRequest(db, userID, req.RecipientID)
		if err != nil {
			http.Error(w, "Error removing connection request", http.StatusInternalServerError)
			return
		}

		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "Connection request removed successfully!")
	}
}
func CreateConnection(db *sql.DB) http.HandlerFunc {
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

		var req ConnectionRequest

		// Decode the request body into a ConnectionRequest struct
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}
		fmt.Println(req.RecipientID)

		err = database.CreateConnection(db, userID, req.RecipientID)
		if err != nil {
			http.Error(w, "Error creating connection", http.StatusInternalServerError)
			return
		}

		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "Connection created successfully!")
	}
}

func RemoveConnection(db *sql.DB) http.HandlerFunc {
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

		var req ConnectionRequest

		// Decode the request body into a ConnectionRequest struct
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}
		defer r.Body.Close()

		err = database.RemoveConnection(db, userID, req.RecipientID)
		if err != nil {
			http.Error(w, "Error removing connection", http.StatusInternalServerError)
			return
		}

		w.WriteHeader(http.StatusOK)
		fmt.Fprintf(w, "Connection removed successfully!")
	}
}
