package handlers

import (
	"bytes"
	"context"
	"database/sql"
	"encoding/json"
	"fmt"
	"io"
	"log"
	"match-me-web/database"
	"match-me-web/graph"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"
)

type ProfileData struct {
	Email     string `json:"email"`
	Username  string `json:"username"`
	Password  string `json:"password"`
	City      string `json:"city"`
	AboutMe   string `json:"aboutme"`
	Local     bool   `json:"local"`
	Online    bool   `json:"online"`
	Languages string `json:"languages"`
	Picture   string `json:"picture"`
	Interests string `json:"interests"`
	Radius    int    `json:"radius"`
}

func UpdateProfileHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Ensure the request method is POST
		if r.Method != http.MethodPost {
			http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
			return
		}

		var profileRequest ProfileData

		if err := json.NewDecoder(r.Body).Decode(&profileRequest); err != nil {
			fmt.Println(err)
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}
		fmt.Println(profileRequest)

		jwtmap := getJWTMap(w, r)
		if jwtmap == nil {
			http.Error(w, "Couldnt load jwt data", http.StatusUnauthorized)
			return
		}

		uid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))

		if err != nil {
			http.Error(w, "Couldnt load email from jwt data", http.StatusInternalServerError)
			return
		}

		rad := profileRequest.Radius

		dbErr := database.EditProfile(db, uid, profileRequest.Username, profileRequest.City, profileRequest.Local, profileRequest.Online, rad, profileRequest.AboutMe)
		if dbErr != nil {
			http.Error(w, dbErr.Error(), http.StatusInternalServerError)
			return
		}

		dbErr = database.AddLanguage(db, profileRequest.Languages, uid)
		if dbErr != nil {
			http.Error(w, dbErr.Error(), http.StatusInternalServerError)
			return
		}
		dbErr = database.Addints(db, profileRequest.Interests, uid)
		if dbErr != nil {
			http.Error(w, dbErr.Error(), http.StatusInternalServerError)
			return
		}

		// 2. Launch the embedding process in a Goroutine (Background)
		// We pass the data needed into the goroutine so it doesn't rely on the request context
		go func(userID int, aboutMe string, interests string) {
			combinedText, err := database.GenerateCombinedEmbedding(aboutMe, interests)
			if err != nil {
				log.Printf("Background Warning: Failed to generate combined text: %v\n", err)
				return
			}
			fmt.Println("COMBINED EMBEDDINGS: ", combinedText)
			embedding, err := database.GenerateEmbeddings(combinedText)
			if err != nil {
				log.Printf("Background Warning: Failed to generate embedding: %v\n", err)
				return
			}

			err = database.StoreEmbeddings(db, userID, embedding)
			if err != nil {
				log.Printf("Background Warning: Failed to store embedding: %v\n", err)
			}

			log.Printf("Background Success: Embedding updated for user %d", userID)
		}(uid, profileRequest.AboutMe, profileRequest.Interests)

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"message": "Updated profile succesfully"})
	}
}

// /update-profile-pic handler
func UpdateProfilePicHandler(db *sql.DB) http.HandlerFunc {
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

		// Parse the multipart form
		err := r.ParseMultipartForm(10 << 20) // Limit upload size to 10 MB
		if err != nil {
			http.Error(w, "Error parsing form", http.StatusBadRequest) // Respond with a bad request error if form parsing fails
			return
		}
		// Get the file from the form
		file, handler, err := r.FormFile("file")
		if err != nil {
			http.Error(w, "Error retrieving file", http.StatusBadRequest) // Respond with a bad request error if file retrieval fails
			return
		}
		defer file.Close()
		// Extract the file extension
		extension := filepath.Ext(handler.Filename)
		if extension == "" {
			http.Error(w, "Invalid file format", http.StatusBadRequest)
			return
		}
		// Create the destination directory
		frontendDir := filepath.Join("..", "frontend", "public", "profile-photo")
		err = os.MkdirAll(frontendDir, os.ModePerm)
		if err != nil {
			http.Error(w, "Error creating directory", http.StatusInternalServerError)
			return
		}
		userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}
		// Create the destination file with the user ID and original extension as the filename
		fileName := fmt.Sprintf("%d%s", userid, extension)
		dst, err := os.Create(filepath.Join(frontendDir, fileName))
		if err != nil {
			http.Error(w, "Error creating file", http.StatusInternalServerError) // Respond with an internal server error if file creation fails
			return
		}
		defer dst.Close()

		// Copy the uploaded file to the destination file
		if _, err := io.Copy(dst, file); err != nil {
			http.Error(w, "Error saving file", http.StatusInternalServerError) // Respond with an internal server error if file saving fails
			return
		}

		// Create the URL to the uploaded file
		fileURL := fmt.Sprintf("/profile-photo/%s", fileName)

		if err := database.UpdatePicture(db, userid, fileURL); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"message": "Updated profile picture succesfully"})
	}
}

// /remove-profile-pic handler
func RemoveProfilePicHandler(db *sql.DB) http.HandlerFunc {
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

		userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
		}

		if err := database.UpdatePicture(db, userid, "/profile-photo/placeholder.png"); err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(map[string]string{"message": "Removed profile picture succesfully"})
	}
}

// /profile handler
func GetProfileHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodGet {
			http.Error(w, "Invalid request method", http.StatusMethodNotAllowed)
			return
		}
		// Get user's email from jwt token in request cookie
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
		userData, err := database.GetUserData(db, userid)
		if err != nil {
			fmt.Println(err.Error())
		}
		userInterests, err := database.GetUserInterests(db, userid)
		if err != nil {
			fmt.Println(err.Error())
		}
		userLanguages, err := database.GetUserlanguages(db, userid)
		if err != nil {
			fmt.Println(err.Error())
		}
		//struct for response
		profileResponse := struct {
			ID          int    `json:"id"`
			Email       string `json:"email"`
			Profiledone bool   `json:"profiledone"`
			Username    string `json:"username"`
			City        string `json:"city"`
			Local       bool   `json:"local"`
			Online      bool   `json:"online"`
			Profile_pic string `json:"profile_pic"`
			Aboutme     string `json:"aboutme"`
			Interests   string `json:"interests"`
			Languages   string `json:"languages"`
			Radius      int    `json:"radius"`
		}{
			ID:          userid,
			Email:       jwtmap["email"].(string),
			Profiledone: userData.Profiledone,
			Username:    userData.Username,
			City:        userData.City,
			Local:       userData.Local,
			Online:      userData.Online,
			Profile_pic: userData.Profile_pic,
			Aboutme:     userData.Aboutme,
			Interests:   strings.Join(userInterests, ", "),
			Languages:   strings.Join(userLanguages, ", "),
			Radius:      userData.Radius,
		}
		// Set the content type to JSON and write the response
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(profileResponse)
	}
}

func UserHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		meUserID, ok := r.Context().Value("meUserID").(int)
		if !ok {
			jwtmap := getJWTMap(w, r)
			if jwtmap == nil {
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}
			var err error
			meUserID, err = database.GetUserIDByEmail(db, jwtmap["email"].(string))
			if err != nil {
				http.Error(w, "error retrieving user ID", http.StatusInternalServerError)
				return
			}
		}

		pathParts := strings.Split(r.URL.Path, "/")
		var profileID int
		var err error

		if len(pathParts) > 2 {
			profileID, err = strconv.Atoi(pathParts[2])
			if err != nil {
				http.Error(w, "Invalid user ID", http.StatusBadRequest)
				return
			}
		} else {
			profileID = meUserID
		}

		if profileID != meUserID {
			accesspass, err := database.AccessCheck(db, meUserID, profileID)
			if err != nil || !accesspass {
				http.Error(w, "", http.StatusNotFound)
				return
			}
		}

		data, err := database.GetUserData(db, profileID)
		if err != nil {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		response := struct {
			Username    string `json:"username"`
			Profile_pic string `json:"profile_pic"`
		}{
			Username:    data.Username,
			Profile_pic: data.Profile_pic,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(response)
	}
}

func UserProfileHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {

		meUserID, ok := r.Context().Value("meUserID").(int)
		if !ok {
			jwtmap := getJWTMap(w, r)
			if jwtmap == nil {
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}
			var err error
			meUserID, err = database.GetUserIDByEmail(db, jwtmap["email"].(string))
			if err != nil {
				http.Error(w, "error retrieving user ID", http.StatusInternalServerError)
				return
			}
		}

		pathParts := strings.Split(r.URL.Path, "/")
		var profileID int
		var err error
		fmt.Println("Profile ID: ", profileID)

		if len(pathParts) > 2 {
			profileID, err = strconv.Atoi(pathParts[2])
			if err != nil {
				fmt.Println("Invalid user ID")
				http.Error(w, "Invalid user ID", http.StatusBadRequest)
				return
			}
		} else {
			profileID = meUserID
		}

		if profileID != meUserID {
			accesspass, err := database.AccessCheck(db, meUserID, profileID)
			if err != nil || !accesspass {
				http.Error(w, "", http.StatusNotFound)
				return
			}
		}

		data, err := database.GetUserData(db, profileID)
		if err != nil {
			http.Error(w, "", http.StatusNotFound)
			return
		}

		response := struct {
			Username    string `json:"username"`
			Aboutme     string `json:"aboutme"`
			Profile_pic string `json:"profile_pic"`
		}{
			Username:    data.Username,
			Aboutme:     data.Aboutme,
			Profile_pic: data.Profile_pic,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(response)
	}
}

func UserBioHandler(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		meUserID, ok := r.Context().Value("meUserID").(int)
		if !ok {
			jwtmap := getJWTMap(w, r)
			if jwtmap == nil {
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}
			var err error
			meUserID, err = database.GetUserIDByEmail(db, jwtmap["email"].(string))
			if err != nil {
				http.Error(w, "error retrieving user ID", http.StatusInternalServerError)
				return
			}
		}

		pathParts := strings.Split(r.URL.Path, "/")
		var profileID int
		var err error

		if len(pathParts) > 2 {
			profileID, err = strconv.Atoi(pathParts[2])
			if err != nil {
				http.Error(w, "Invalid user ID", http.StatusBadRequest)
				return
			}
		} else {
			profileID = meUserID
		}

		if profileID != meUserID {
			accesspass, err := database.AccessCheck(db, meUserID, profileID)
			if err != nil || !accesspass {
				http.Error(w, "", http.StatusNotFound)
				return
			}
		}

		data, err := database.GetUserData(db, profileID)
		if err != nil {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		langs, err := database.GetUserlanguages(db, profileID)
		if err != nil {
			http.Error(w, "Error retrieving user languages", http.StatusInternalServerError)
			return
		}

		interests, err := database.GetUserInterests(db, profileID)
		if err != nil {
			http.Error(w, "Error retrieving user interests", http.StatusInternalServerError)
			return
		}

		response := struct {
			City      string `json:"city"`
			Languages string `json:"languages"`
			Interests string `json:"interests"`
			Local     bool   `json:"local"`
			Online    bool   `json:"online"`
		}{
			City:      data.City,
			Languages: strings.Join(langs, ","),
			Interests: strings.Join(interests, ","),
			Local:     data.Local,
			Online:    data.Online,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(response)
	}
}

func MeUserMiddleware(db *sql.DB, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("MeUserMiddleware triggered for:", r.URL.Path)

		jwtmap := getJWTMap(w, r)
		if jwtmap == nil {
			log.Println("Unauthorized access:", r.URL.Path)
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}

		userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			fmt.Println("Error fetching user ID:", err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		ctx := context.WithValue(r.Context(), "meUserID", userid)
		next.ServeHTTP(w, r.WithContext(ctx))
	}
}

func GraphQLMiddleware(db *sql.DB, next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		fmt.Println("GraphQLMiddleware triggered for:", r.URL.Path)

		if strings.EqualFold(r.Header.Get("Upgrade"), "websocket") {
			fmt.Println("Skipping JWT authentication for WebSocket connection")
			jwtmap := getJWTMap(w, r)
			if jwtmap == nil {
				log.Println("Unauthorized access:", r.URL.Path)
				http.Error(w, "Unauthorized", http.StatusUnauthorized)
				return
			}

			userid, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
			if err != nil {
				fmt.Println("Error fetching user ID:", err)
				http.Error(w, err.Error(), http.StatusInternalServerError)
				return
			}
			ctx := context.WithValue(r.Context(), "meUserID", userid)
			next.ServeHTTP(w, r.WithContext(ctx))
			return
		}

		bodyBytes, err := io.ReadAll(r.Body)
		if err != nil {
			http.Error(w, "Unable to read request body", http.StatusBadRequest)
			return
		}
		defer r.Body.Close()

		r.Body = io.NopCloser(bytes.NewBuffer(bodyBytes))

		var gqlRequest struct {
			Query string `json:"query"`
		}

		if err := json.Unmarshal(bodyBytes, &gqlRequest); err == nil {
			if strings.Contains(gqlRequest.Query, "mutation") &&
				(strings.Contains(gqlRequest.Query, "register") || strings.Contains(gqlRequest.Query, "login")) {
				fmt.Println("Skipping JWT authentication for:", gqlRequest.Query)
				next.ServeHTTP(w, r)
				return
			}
		} else {
			fmt.Println("Invalid JSON request:", string(bodyBytes))
			http.Error(w, "Invalid JSON request", http.StatusBadRequest)
			return
		}

		claims, err := graph.ValidateJWT(r)
		if err != nil {
			log.Println("Unauthorized access:", r.URL.Path)
			http.Error(w, "Unauthorized", http.StatusUnauthorized)
			return
		}
		fmt.Println(claims)
		fmt.Println(claims["email"].(string))

		userid, err := database.GetUserIDByEmail(db, claims["email"].(string))
		if err != nil {
			fmt.Println("Error fetching user ID:", err)
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}

		ctx := context.WithValue(r.Context(), "meUserID", userid)

		fmt.Println("all pass on graphql middleware")
		next.ServeHTTP(w, r.WithContext(ctx))
	}
}

// dead func for now, probably wont need it.
func MyID(db *sql.DB) http.HandlerFunc {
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

		userID, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, "Error retrieving user ID", http.StatusInternalServerError)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(userID)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}
	}
}

func AccessCheck(db *sql.DB) http.HandlerFunc {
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

		userID, err := database.GetUserIDByEmail(db, jwtmap["email"].(string))
		if err != nil {
			http.Error(w, "Error retrieving user ID", http.StatusInternalServerError)
			return
		}

		pathParts := strings.Split(r.URL.Path, "/")
		profileID, err := strconv.Atoi(pathParts[2])
		if err != nil {
			http.Error(w, "Invalid user ID", http.StatusBadRequest)
			return
		}

		accesspass, err := database.AccessCheck(db, userID, profileID)
		if err != nil {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		if !accesspass {
			http.Error(w, "User not found", http.StatusNotFound)
			return
		}

		response := struct {
			Accesspass bool `json:"accesspass"`
		}{
			Accesspass: accesspass,
		}

		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(response)
	}
}
