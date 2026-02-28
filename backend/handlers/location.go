package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"match-me-web/database"
	"net/http"
)

func UpdateLocationHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		jwtmap := getJWTMap(w, r)
		if jwtmap == nil {
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}
		userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		var req struct {
			Latitude  float64 `json:"latitude"`
			Longitude float64 `json:"longitude"`
		}
		if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
			http.Error(w, "Invalid request body", http.StatusBadRequest)
			return
		}

		err = database.SetUserLocation(db, userid, req.Latitude, req.Longitude)
		if err != nil {
			http.Error(w, "Error setting user location", http.StatusBadRequest)
		}

		fmt.Printf("Succesfully set user location to lat:%f lon:%f\n", req.Latitude, req.Longitude)
	}
}
