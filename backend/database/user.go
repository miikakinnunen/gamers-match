package database

import (
	"database/sql"
	"fmt"
	"match-me-web/models"

	"golang.org/x/crypto/bcrypt"
)

// insert a new user into the database
func CreateUser(db *sql.DB, email, password string) error {
	_, err := db.Exec("INSERT INTO users (email, password) VALUES ($1, $2)", email, password)
	return err
}

func EditEmail(db *sql.DB, user_id int, password, new_email string) error {

	var hashedpassword string

	err := db.QueryRow(`SELECT password FROM users WHERE id = $1`, user_id).Scan(&hashedpassword)
	if err != nil {
		return fmt.Errorf("unable to fetch current password: %w", err)
	}

	err = bcrypt.CompareHashAndPassword([]byte(hashedpassword), []byte(password))
	if err != nil {
		return fmt.Errorf("wrong password")
	}

	_, err = db.Exec(`UPDATE users SET email = $1 WHERE id = $2`, new_email, user_id)
	if err != nil {
		if err.Error() == "UNIQUE constraint failed: users.email" {
			return fmt.Errorf("email already in use")
		}
		return fmt.Errorf("error while trying to change email")
	}
	return nil

}

func EditPassword(db *sql.DB, user_id int, password, new_password string) error {

	var hashedpassword string

	err := db.QueryRow(`SELECT password FROM users WHERE id = $1`, user_id).Scan(&hashedpassword)
	if err != nil {
		return fmt.Errorf("unable to fetch current password: %w", err)
	}

	err = bcrypt.CompareHashAndPassword([]byte(hashedpassword), []byte(password))
	if err != nil {
		return fmt.Errorf("wrong password")
	}

	_, err = db.Exec(`UPDATE users SET password = $1 WHERE id = $2`, new_password, user_id)
	if err != nil {
		return fmt.Errorf("error while trying to change password")
	}
	return nil

}

func EditProfile(db *sql.DB, user_id int, username, city string, local, online bool, radius int, aboutme string) error {

	_, err := db.Exec(`
        UPDATE users
        SET city = $1,
            local = $2,
            online = $3,
			profiledone = $4,
            aboutme = $5,
			username=$6,
			radius=$7
        WHERE id = $8
    `, city, local, online, true, aboutme, username, radius, user_id)

	if err != nil {
		return fmt.Errorf("error while updating other user fields: %w", err)
	}

	return nil
}

// takes user id and path to profile picture
func UpdatePicture(db *sql.DB, user_id int, picture string) error {
	_, err := db.Exec(`
		UPDATE users
		SET profile_pic = $1
		WHERE id = $2
		`, picture, user_id)
	if err != nil {
		return fmt.Errorf("unable to update profile picture: %w", err)
	}
	return nil
}

// fetch the user's password from the database
func GetUserPassword(db *sql.DB, email string) (string, error) {
	var password string
	err := db.QueryRow("SELECT password FROM users WHERE email = $1", email).Scan(&password)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", nil
		}
		return "", err
	}
	return password, nil
}

// fetch the user's email from the database
func GetUserByEmail(db *sql.DB, email string) (string, error) {
	var userEmail string
	err := db.QueryRow("SELECT email FROM users WHERE email = $1", email).Scan(&userEmail)
	if err != nil {
		return "", err
	}
	return userEmail, nil
}

// fetch user id from the database using email
func GetUserIDByEmail(db *sql.DB, email string) (int, error) {
	var userId int

	err := db.QueryRow("SELECT id FROM users WHERE email = $1", email).Scan(&userId)
	if err != nil {
		return 0, err
	}
	return userId, nil
}

func GetUserData(db *sql.DB, user_id int) (models.User, error) {

	var user models.User

	err := db.QueryRow(`
		SELECT *
		FROM users
		WHERE id = $1
		`, user_id).Scan(
		&user.ID,
		&user.Email,
		&user.Password,
		&user.Profiledone,
		&user.Username,
		&user.City,
		&user.Local,
		&user.Online,
		&user.Profile_pic,
		&user.Radius,
		&user.Aboutme,
	)
	if err != nil {
		return models.User{}, fmt.Errorf("unable to get user data: %w", err)
	}

	return user, nil
}
