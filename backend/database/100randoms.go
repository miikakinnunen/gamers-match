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

	aboutMeList = []string{
		"Just a gamer looking for people to queue with. I main support but I can flex if needed.",
		"Competitive grinder by day, casual meme lord by night. Always down for a game.",
		"I've been gaming since I could hold a controller. Looking for chill people to play with.",
		"Mostly play in the evenings after work. Love strategy games and long sessions on weekends.",
		"New to online gaming but picking it up fast. Be patient with me and I'll carry you later.",
		"I take games seriously but keep it fun. No rage quitters please.",
		"Finnish guy who games way too much. Coffee and ranked matches are my daily routine.",
		"Looking for a solid squad. I communicate, I rotate, I don't steal kills. Usually.",
		"I play everything from MMOs to battle royales. Jack of all games, master of none.",
		"Retired from competitive, now just here for fun and good vibes.",
		"Night owl gamer. Most active after midnight. Time zones are just a concept.",
		"I'm that guy who reads patch notes for fun. Theorycrafting is my hobby.",
		"Friendly player who enjoys a good challenge. Toxicity-free zone in my lobbies.",
		"I started gaming to relax and somehow ended up in ranked. Send help.",
		"Looking for people who actually use their mic. Silence is not a strategy.",
		"Veteran gamer with terrible reflexes but great game sense. Balance.",
		"I play games to escape reality. Reality keeps finding me anyway.",
		"Weekend warrior gamer. Two kids, limited time, maximum intensity when I'm on.",
		"Casual on weekdays, try-hard on weekends. I contain multitudes.",
		"Big fan of co-op experiences. I believe games are better with friends.",
		"I main every character depending on the day. Variety is the spice of gaming.",
		"Streamer wannabe who just ends up alt-tabbing to watch others stream instead.",
		"I've uninstalled and reinstalled this game more times than I can count. Still here.",
		"Looking for a guild, a team, a squad, or just someone to suffer with.",
		"I type GG even when it wasn't. Positivity is a choice.",
		"My gaming setup took longer to build than my career. Worth it.",
		"I once played 14 hours straight. I am not proud. I am also not sorry.",
		"My ping is my nemesis. Everything else I've mastered.",
		"I believe every loss is a learning experience. I've learned a lot.",
		"Here to make friends and maybe win sometimes. Mostly make friends.",
		"I play support because someone has to and nobody else will.",
		"Former top 500 player turned casual dad. The skills are still there. Mostly.",
		"I talk a lot in-game. If that bothers you, adjust your settings.",
		"I only play games I can pause. Parenthood taught me that.",
		"Gaming is my cardio. Mentally exhausting, physically suspicious.",
		"I speedrun daily life to get more time for gaming. Efficiency matters.",
		"Collector of in-game skins I never use. Digital hoarder.",
		"I read every quest dialogue. Yes, all of it. No, I won't rush.",
		"My character always has the best cosmetics. My rank tells a different story.",
		"I've been in every beta worth joining since 2010. I am the early access king.",
		"I main the most annoying character in every game. Unintentionally. Mostly.",
		"I give callouts even in single player games. Habit.",
		"Looking for people who enjoy the journey, not just the destination.",
		"I'm the friend who always brings snacks to LAN parties. Virtual ones too, spiritually.",
		"Games are my therapy. My therapist agrees this is cheaper.",
		"I grind so my future self can be proud. Or at least not embarrassed.",
		"If a game has lore, I've read it all. Twice.",
		"I play every new release for exactly one week before returning to my main game.",
		"I have opinions about game balance. Many opinions. Very loud opinions.",
		"Looking for a duo who communicates and doesn't blame others. Rare breed.",
		"I take pride in my win rate but I'll never share it publicly.",
		"Every game is a new adventure. Even if it's the same map for the hundredth time.",
		"I've got more hours in games than sleep. This is not a complaint.",
		"I've fallen for every pre-order bonus since 2008. Eternal optimist.",
		"Competitive but not toxic. There's a difference and I live it.",
		"I play games with headphones loud enough that I can't hear my problems.",
		"RPG enthusiast who names every character John regardless of the setting.",
		"I min-max everything including my real life. It's going okay.",
		"I've been playing games long enough to have opinions about game opinions.",
		"Looking for teammates who know when to push and when to fall back.",
		"I once stayed up all night for a game update. The patch was 2GB. Worth it.",
		"My in-game name means something deep to me. I won't explain it.",
		"I play FPS games with a controller. The chaos is part of the experience.",
		"I'm not here to be the best. I'm here to be better than yesterday.",
		"I ghost lobbies when I'm on a losing streak. Self-care.",
		"I've watched every esports major since 2012. Living history.",
		"My mic quality is inversely proportional to my game sense. Working on both.",
		"I play every class before deciding I like the one I started with.",
		"I've created more characters than I've completed quests. Exploring is enough.",
		"My reaction time is average but my decision-making is elite. Usually.",
		"I believe in the power of the comeback. Never surrender.",
		"I've rage quit once. I'm still not over it. The game was wrong.",
		"Here for the community as much as the games.",
		"I write game reviews in my head while playing. Never publish them.",
		"I always play the villain in RPGs. It's liberating.",
		"My backlog grows faster than I can play. A beautiful problem.",
		"I still quote game dialogue in real life. Context optional.",
		"Looking for people who take objectives seriously but don't take themselves seriously.",
		"I've maxed every crafting system in every game that has one.",
		"I get emotionally attached to NPCs. No shame.",
		"I've been in the same gaming group for six years. Loyalty matters.",
		"My favorite game is the one I'm currently playing. Ask me again tomorrow.",
		"I always pick the hardest difficulty first. Regret is also part of gaming.",
		"I game across every platform. Console wars are silly.",
		"I've recommended more games than I've actually finished. Enthusiast.",
		"I believe good communication beats raw skill in every team game.",
		"I farm resources even when I don't need them. Instinct.",
		"I've played enough hours to have a genuine emotional arc with fictional characters.",
		"Looking for consistent session partners. Same time every week kind of people.",
		"My highlight reel would embarrass most players. In both directions.",
		"I play to have fun, but I also play to win. The overlap is real.",
		"I follow the meta but I also trust my instincts. Balance.",
		"I've deleted and redownloaded the same game seventeen times. No record.",
		"I only tilt slightly. Like a small angle. Very manageable.",
		"I narrate my own gameplay in my head like a sports commentator.",
		"I've tried every genre and kept coming back to the same three. Comfortable.",
		"I play games to connect with people. It keeps working.",
		"Late to every trend but committed once I arrive.",
		"I'm the reliable one. Never afk, always ready, usually winning.",
	}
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

		aboutMe := aboutMeList[r.Intn(len(aboutMeList))]
		_, err := db.Exec(`INSERT INTO users (email, password, profiledone, username, city, local, online, profile_pic, aboutme) 
                            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
			email, password, profiledone, username, city, local, online, "/profile-photo/placeholder.png", aboutMe)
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
		var interestsString string
		for _, interest := range interests {
			interestsString += interest + ","
			err := Addints(db, interestsString, userID)
			if err != nil {
				log.Fatalf("Error inserting interest: %v", err)
			}
		}

		languages := randomSlice(r, languagesList, r.Intn(5)+1) // Get 1 to 3 random languages
		var languagesString string
		for _, language := range languages {
			languagesString += language + ","
			err := AddLanguage(db, languagesString, userID)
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

		combinedEmbeddings, err := GenerateCombinedEmbedding(aboutMe, interestsString)
		if err != nil {
			log.Fatalf("Error generating combined embedding: %v", err)
		}
		embedding, err := GenerateEmbeddings(combinedEmbeddings)
		if err != nil {
			log.Fatalf("Error inserting embeddings for random user: %v", err)
		}
		err = StoreEmbeddings(db, userID, embedding)
		if err != nil {
			log.Fatalf("Error Storing dummy embeddings")
		}
	}

	fmt.Println("200 random users have been inserted successfully!")
}
