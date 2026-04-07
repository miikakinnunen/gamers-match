package database

import (
	"database/sql"
	"fmt"
	"log"
	"math"
	"math/rand"
	"time"

	"golang.org/x/crypto/bcrypt"
)

const earthRadiusKm = 6371
const centerLat = 64.8675
const centerLon = 27.6752

var (
	cities = []string{"Kuopio", "Helsinki", "Paris", "Tokyo", "Joensuu", "Seinäjoki", "Munich"}

	interestsList = []string{
		"Overwatch", "World of Warcraft", "Fortnite", "League of Legends", "Dota 2", "Minecraft", "Call of Duty", "Valorant",
		"Apex Legends", "Among Us", "Counter-Strike", "PUBG"}

	languagesList = []string{
		"English", "Spanish", "Swedish", "French",
		"Russian", "Finnish"}
)

// randomSlice returns a slice of unique random elements from input
func randomSlice(r *rand.Rand, input []string, count int) []string {
	output := make(map[string]struct{})
	for len(output) < count {
		output[input[r.Intn(len(input))]] = struct{}{}
	}

	result := make([]string, 0, len(output))
	for key := range output {
		result = append(result, key)
	}
	return result
}

func randomLocationWithinRadius(r *rand.Rand, radiusKm float64) (float64, float64) {
	// Convert radius from km to radians
	radiusRad := radiusKm / earthRadiusKm

	// Generate a random angle and distance within the radius
	distance := radiusRad * math.Sqrt(r.Float64()) // Random distance within the radius
	angle := 2 * math.Pi * r.Float64()             // Random angle

	// Calculate new latitude and longitude
	newLat := math.Asin(math.Sin(centerLat*math.Pi/180)*math.Cos(distance) +
		math.Cos(centerLat*math.Pi/180)*math.Sin(distance)*math.Cos(angle))
	newLon := centerLon*math.Pi/180 + math.Atan2(math.Sin(angle)*math.Sin(distance)*math.Cos(centerLat*math.Pi/180),
		math.Cos(distance)-math.Sin(centerLat*math.Pi/180)*math.Sin(newLat))

	// Convert back to degrees
	return newLat * 180 / math.Pi, newLon * 180 / math.Pi
}

// generates and inserts random users into the database
func GenerateRandoms(db *sql.DB) {

	r := rand.New(rand.NewSource(time.Now().UnixNano())) // Use a new random source
	hashedPassword, _ := bcrypt.GenerateFromPassword([]byte("password123"), bcrypt.DefaultCost)
	for i := 0; i < 200; i++ {
		email := fmt.Sprintf("user%d@example.com", i)
		password := hashedPassword
		username := fmt.Sprintf("user%d", i)
		city := cities[r.Intn(len(cities))]
		local := r.Intn(2) == 1
		online := r.Intn(2) == 1
		if !local {
			online = true
		}
		profiledone := true

		// Generate random location within 4000 km radius
		latitude, longitude := randomLocationWithinRadius(r, 1000)

		if i == 0 {
			email = "john@john.com"
			username = "John"
			local = true
			online = true
		}

		_, err := db.Exec(`INSERT INTO users (email, password, profiledone, username, city, local, online, profile_pic, aboutme) 
                            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
			email, password, profiledone, username, city, local, online, "/profile-photo/placeholder.png", "Yeah")
		if err != nil {
			println("Database already has data, skipping user population...")
			println(err)
			return
		}

		var userID int
		err = db.QueryRow("SELECT id FROM users WHERE email = $1", email).Scan(&userID)
		if err != nil {
			log.Fatalf("Error getting user ID: %v", err)
		}

		interests := randomSlice(r, interestsList, 8) // number specifies number of interests ppl take
		for _, interest := range interests {
			err := Addints(db, interest, userID)
			if err != nil {
				log.Fatalf("Error inserting interest: %v", err)
			}
		}

		languages := randomSlice(r, languagesList, r.Intn(3)+1) // Get 1 to 3 random languages
		for _, language := range languages {
			err := AddLanguage(db, language, userID)
			if err != nil {
				log.Fatalf("Error inserting language: %v", err)
			}
		}

		_, err = db.Exec(`
		INSERT INTO user_location (user_id, latitude, longitude)
		VALUES ($1, $2, $3)
		ON CONFLICT (user_id) DO UPDATE 
		SET latitude = $2, longitude = $3
	`, userID, latitude, longitude)
		if err != nil {
			log.Fatalf("Error inserting location for random user: %v", err)
		}
	}

	fmt.Println("200 random users have been inserted successfully!")
}
