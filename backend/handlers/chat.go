package handlers

import (
	"database/sql"
	"encoding/json"
	"fmt"
	"match-me-web/database"
	"net/http"
	"sync"
	"time"

	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool {
		// Allow all origins for WebSocket connections
		return true
	},
}

// Map to store user connections
var userConnections = make(map[int]*websocket.Conn) // User ID -> WebSocket connection
var mu sync.Mutex                                   // For thread-safe access to the userConnections map

type MessageData struct {
	SenderID    int    `json:"sender"`
	RecipientID int    `json:"receiver"`
	Message     string `json:"message"`
	Timestamp   string `json:"timestamp"`
	Is_read     int    `json:"is_read"`
	Typing      bool   `json:"typing"`
}

type OtherUser struct {
	OtherUserID int `json:"otherUserID"`
	Offset      int `json:"offset"`
}

// Handles WebSocket connection for a user
func ChatCatcher(db *sql.DB) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		// Upgrade the HTTP connection to a WebSocket connection
		conn, err := upgrader.Upgrade(w, r, nil)
		if err != nil {
			fmt.Println("Error upgrading connection:", err)
			return
		}
		defer conn.Close()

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

		mu.Lock()
		userConnections[userID] = conn
		mu.Unlock()

		// Notify others about the online status
		broadcastOnlineStatus(true)

		// Handle incoming WebSocket messages
		for {
			var msg MessageData
			err := conn.ReadJSON(&msg)
			if err != nil {
				fmt.Println("Error reading message:", err)
				break
			}

			msg.SenderID = userID

			if msg.Typing {
				//fmt.Printf("User %d is typing to %d\n", msg.SenderID, msg.RecipientID)
				mu.Lock()
				if recipientConn, ok := userConnections[msg.RecipientID]; ok {
					err = recipientConn.WriteJSON(map[string]interface{}{
						"sender": msg.SenderID,
						"typing": true,
					})
					if err != nil {
						fmt.Println("Error sending typing status:", err)
					}
				}
				mu.Unlock()
				continue
			} else {

				sentAt, err := time.Parse(time.RFC3339, msg.Timestamp)
				if err != nil {
					sentAt = time.Now()
				}
				// Process and store the message in the database
				fmt.Printf("User %d sent: %s to %d\n", msg.SenderID, msg.Message, msg.RecipientID)
				err = database.RecordMessage(db, msg.SenderID, msg.RecipientID, msg.Message, sentAt)
				if err != nil {
					fmt.Println("Error saving message to DB:", err)
					continue
				}

				// Send the message to the recipient if they are connected
				mu.Lock()
				if recipientConn, ok := userConnections[msg.SenderID]; ok {
					err = recipientConn.WriteJSON(msg)
					if err != nil {
						fmt.Println("Error sending message:", err)
					}
				} else {
					fmt.Printf("User %d is not connected\n", msg.RecipientID)
				}
				if recipientConn, ok := userConnections[msg.RecipientID]; ok {
					err = recipientConn.WriteJSON(msg)
					if err != nil {
						fmt.Println("Error sending message:", err)
					}
				} else {
					fmt.Printf("User %d is not connected\n", msg.RecipientID)
				}
				mu.Unlock()
			}
		}

		// Cleanup when the connection is closed
		mu.Lock()
		delete(userConnections, userID)
		mu.Unlock()
	}
}

func broadcastOnlineStatus(isOnline bool) {
	mu.Lock()
	defer mu.Unlock()
	var onlineUsers []int
	for userID := range userConnections {
		onlineUsers = append(onlineUsers, userID)
	}
	statusMsg := map[string]interface{}{
		"users":  onlineUsers,
		"online": isOnline,
	}

	// Broadcast to all connected users
	for _, conn := range userConnections {
		err := conn.WriteJSON(statusMsg)
		if err != nil {
			fmt.Println("Error broadcasting online status:", err)
		}
	}
}

func GetChatHistories(db *sql.DB) http.HandlerFunc {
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
		chatHistories, err := database.GetAllUserChats(db, userID)
		if err != nil {
			http.Error(w, "Error fetching users chat histories", http.StatusInternalServerError)
			fmt.Println(err)
			return
		}

		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(chatHistories)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}

func LoadOlderMessages(db *sql.DB) http.HandlerFunc {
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
		var otherUser OtherUser

		if err := json.NewDecoder(r.Body).Decode(&otherUser); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}
		defer r.Body.Close()

		messages, err := database.GetChatHistory(db, userID, otherUser.OtherUserID, 15, otherUser.Offset)
		if err != nil {
			http.Error(w, "Error fetching older messages", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(messages)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}

func MarkAsSeen(db *sql.DB) http.HandlerFunc {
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
		var otherUser OtherUser

		if err := json.NewDecoder(r.Body).Decode(&otherUser); err != nil {
			http.Error(w, "Invalid request payload", http.StatusBadRequest)
			return
		}
		defer r.Body.Close()

		err = database.MarkAsSeen(db, userID, otherUser.OtherUserID)
		if err != nil {
			http.Error(w, "Error marking messages as seen", http.StatusInternalServerError)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		err = json.NewEncoder(w).Encode(otherUser.OtherUserID)
		if err != nil {
			http.Error(w, "Error encoding JSON", http.StatusInternalServerError)
			return
		}

	}
}
