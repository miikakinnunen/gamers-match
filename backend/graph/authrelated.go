package graph

import (
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt"
	"golang.org/x/crypto/bcrypt"
)

const jwtTokenExpLen = 24

var jwtSecret = []byte("verysecretjwtKEY123456789!!%&/")

func HashPassword(password string) (string, error) {
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return "", err
	}
	return string(hashedPassword), nil
}

func CheckPasswordHash(password, hashedPassword string) error {
	return bcrypt.CompareHashAndPassword([]byte(hashedPassword), []byte(password))
}

func GenerateJWT(email string) (string, error) {
	claims := jwt.MapClaims{
		"email": email,
		"exp":   time.Now().Add(time.Hour * jwtTokenExpLen).Unix(),
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)

	tokenString, err := token.SignedString(jwtSecret)
	if err != nil {
		return "", err
	}

	return tokenString, nil
}

func ValidateJWT(r *http.Request) (jwt.MapClaims, error) {
	authHeader := r.Header.Get("Authorization")
	fmt.Println("authheader: ", authHeader)
	if authHeader == "" {
		return nil, fmt.Errorf("Missing token")
	}

	// Split the Authorization header into "Bearer <token>"
	parts := strings.Split(authHeader, " ")
	fmt.Println("parts: ", parts)
	/*if len(parts) != 2 || parts[0] != "Bearer" {
		return nil, fmt.Errorf("Invalid token format")
	}*/

	tokenString := parts[0]
	claims, err := parseJWTToken(tokenString)
	fmt.Println("claims: ", claims)
	if err != nil {
		return nil, fmt.Errorf("Invalid token")
	}
	fmt.Println(claims)
	return claims, nil
}

// Parse the JWT token and return claims
func parseJWTToken(tokenString string) (jwt.MapClaims, error) {
	token, err := jwt.Parse(tokenString, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method")
		}
		return jwtSecret, nil
	})
	if err != nil {
		return nil, err
	}

	claims, ok := token.Claims.(jwt.MapClaims)
	if !ok {
		return nil, fmt.Errorf("invalid claims")
	}

	return claims, nil
}
