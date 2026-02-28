package database

import (
	"database/sql"
	"fmt"
	"match-me-web/models"
	"time"
)

func RecordMessage(db *sql.DB, sender_id, receiver_id int, message string, sent_at time.Time) error {
	_, err := db.Exec(`
		INSERT INTO chat_history (sender_id, receiver_id, message, sent_at)
		VALUES ($1, $2, $3, $4)
		`, sender_id, receiver_id, message, sent_at)
	if err != nil {
		return fmt.Errorf("unable to record chat message: %w", err)
	}
	return nil
}

func GetChatHistory(db *sql.DB, user1_id, user2_id, limit, offset int) ([]models.Chat, error) {
	var chatHistory []models.Chat

	rows, err := db.Query(`
        SELECT u1.id AS sender_username,
               u2.id AS receiver_username,
               ch.message, ch.sent_at, ch.is_read
        FROM chat_history ch
        JOIN users u1 ON u1.id = ch.sender_id
        JOIN users u2 ON u2.id = ch.receiver_id
        WHERE (ch.sender_id = $1 AND ch.receiver_id = $2)
           OR (ch.sender_id = $2 AND ch.receiver_id = $1)
        ORDER BY ch.sent_at DESC
		LIMIT $3 OFFSET $4
    `, user1_id, user2_id, limit, offset)

	if err != nil {
		return nil, fmt.Errorf("unable to query chat history: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var msg models.Chat
		if err := rows.Scan(&msg.SenderID, &msg.ReceiverID, &msg.Message, &msg.Timestamp, &msg.Is_read); err != nil {
			return nil, fmt.Errorf("error scanning chat history: %w", err)
		}
		chatHistory = append(chatHistory, msg)
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over chat history: %w", err)
	}
	for i, j := 0, len(chatHistory)-1; i < j; i, j = i+1, j-1 {
		chatHistory[i], chatHistory[j] = chatHistory[j], chatHistory[i]
	}

	return chatHistory, nil
}

func GetAllUserChats(db *sql.DB, userID int) (map[int][]models.Chat, error) {

	allChats := make(map[int][]models.Chat)

	rows, err := db.Query(`
        SELECT other_user_id FROM (
            SELECT DISTINCT CASE 
                WHEN sender_id = $1 THEN receiver_id 
                ELSE sender_id 
            END AS other_user_id, MIN(sent_at) AS last_message_time
            FROM chat_history
            WHERE sender_id = $1 OR receiver_id = $1
            GROUP BY other_user_id
        ) AS subquery
        ORDER BY last_message_time DESC
    `, userID)

	if err != nil {
		return nil, fmt.Errorf("unable to query distinct user IDs: %w", err)
	}
	defer rows.Close()

	for rows.Next() {
		var otherUserID int
		if err := rows.Scan(&otherUserID); err != nil {
			return nil, fmt.Errorf("error scanning user IDs: %w", err)
		}

		chatHistory, err := GetChatHistory(db, userID, otherUserID, 20, 0)
		if err != nil {
			return nil, fmt.Errorf("error fetching chat history with user %d: %w", otherUserID, err)
		}

		allChats[otherUserID] = chatHistory
	}

	if err := rows.Err(); err != nil {
		return nil, fmt.Errorf("error iterating over user IDs: %w", err)
	}

	return allChats, nil
}

func MarkAsSeen(db *sql.DB, userID, otherUserID int) error {

	_, err := db.Exec(`
		UPDATE chat_history
		SET is_read = TRUE
		WHERE receiver_id = $1
		AND sender_id = $2
		`, userID, otherUserID)

	if err != nil {
		return fmt.Errorf("error while marking messages as seen: %w", err)
	}

	return nil
}
