package main

import (
	"context"
	"database/sql"
	"log"
	"match-me-web/database"
	"match-me-web/handlers"
	"net/http"
	"os"

	"match-me-web/graph"

	"github.com/99designs/gqlgen/graphql/handler"
	"github.com/99designs/gqlgen/graphql/handler/extension"
	"github.com/99designs/gqlgen/graphql/handler/lru"
	"github.com/99designs/gqlgen/graphql/handler/transport"
	"github.com/99designs/gqlgen/graphql/playground"
	"github.com/rs/cors"
	"github.com/vektah/gqlparser/v2/ast"
)

func main() {

	var db *sql.DB

	mux := http.NewServeMux()

	// go run main.go runs the server without clearing the database
	// go run main.go clear runs the server and clears all user data
	// go run main.go 200 runs the server without clearing data and inserts 200 random users
	if len(os.Args) > 1 {
		if os.Args[1] == "clear" {
			db = database.InitDB(true)
		}
		if os.Args[1] == "200" {
			db = database.InitDB(false)
			database.GenerateRandoms(db)
		}
	} else {
		db = database.InitDB(false)
	}

	graphqlSrv := handler.New(graph.NewExecutableSchema(graph.Config{Resolvers: &graph.Resolver{Db: db}}))

	graphqlSrv.AddTransport(transport.Options{})
	graphqlSrv.AddTransport(transport.GET{})
	graphqlSrv.AddTransport(transport.POST{})
	graphqlSrv.AddTransport(transport.Websocket{})

	graphqlSrv.SetQueryCache(lru.New[*ast.QueryDocument](1000))

	graphqlSrv.Use(extension.Introspection{})
	graphqlSrv.Use(extension.AutomaticPersistedQuery{
		Cache: lru.New[string](100),
	})

	if len(os.Args) > 1 && os.Args[1] == "-d" {
		db = database.InitDB(false)
		mux.Handle("/", playground.Handler("GraphQL Playground", "/query"))

		protectedGraphQLHandler := handlers.GraphQLMiddleware(db, func(w http.ResponseWriter, r *http.Request) {
			ctx := context.WithValue(r.Context(), "Db", db)
			graphqlSrv.ServeHTTP(w, r.WithContext(ctx))
		})

		mux.HandleFunc("/query", protectedGraphQLHandler)
		mux.Handle("/subscriptions", graphqlSrv)

		log.Println("GraphQL Playground available at http://localhost:8080")
	}

	mux.HandleFunc("/register", handlers.RegisterHandler(db))
	mux.HandleFunc("/login", handlers.LoginHandler(db))
	mux.HandleFunc("/logout", handlers.LogoutHandler(db))

	mux.HandleFunc("/profile", handlers.ValidateJWT(handlers.GetProfileHandler(db)))
	mux.HandleFunc("/update-profile", handlers.ValidateJWT(handlers.UpdateProfileHandler(db)))
	mux.HandleFunc("/update-profile-pic", handlers.ValidateJWT(handlers.UpdateProfilePicHandler(db)))
	mux.HandleFunc("/remove-profile-pic", handlers.ValidateJWT(handlers.RemoveProfilePicHandler(db)))

	// returns slice of ints, representing id's of people being recommended
	mux.HandleFunc("/recommendations", handlers.ValidateJWT(handlers.GetRecommendations(db)))
	mux.HandleFunc("/ai-recommendation", handlers.ValidateJWT(handlers.GetEmbedRecommendations(db)))

	// returns slice of ints, representing id's of users connections
	mux.HandleFunc("/connections", handlers.ValidateJWT(handlers.GetConnections(db)))

	// returns slice of ints, representing id's of people who has sent connection request to user
	mux.HandleFunc("/connection-requests", handlers.ValidateJWT(handlers.FetchRequests(db)))

	mux.HandleFunc("/dismiss-recommendation", handlers.ValidateJWT((handlers.DismissRecommendation(db))))
	mux.HandleFunc("/request-connection", handlers.ValidateJWT((handlers.RequestConnection(db))))
	mux.HandleFunc("/accept-request", handlers.ValidateJWT(handlers.CreateConnection(db)))
	mux.HandleFunc("/remove-request", handlers.ValidateJWT(handlers.RemoveRequest(db)))
	mux.HandleFunc("/remove-connection", handlers.ValidateJWT(handlers.RemoveConnection(db)))

	mux.HandleFunc("/users/{id}", handlers.ValidateJWT(handlers.UserHandler(db)))
	mux.HandleFunc("/my-id", handlers.ValidateJWT(handlers.MyID(db)))
	mux.HandleFunc("/users/{id}/profile", handlers.ValidateJWT(handlers.UserProfileHandler(db)))
	mux.HandleFunc("/users/{id}/bio", handlers.ValidateJWT(handlers.UserBioHandler(db)))

	mux.HandleFunc("/me", handlers.MeUserMiddleware(db, handlers.UserHandler(db)))
	mux.HandleFunc("/me/profile", handlers.MeUserMiddleware(db, handlers.UserProfileHandler(db)))
	mux.HandleFunc("/me/bio", handlers.MeUserMiddleware(db, handlers.UserBioHandler(db)))

	mux.HandleFunc("/chat", handlers.ValidateJWT(handlers.ChatCatcher(db)))

	// returns map[int][]models.Chat where map key, int represents the other users id
	mux.HandleFunc("/get-chat-histories", handlers.ValidateJWT(handlers.GetChatHistories(db)))
	mux.HandleFunc("/load-older-messages", handlers.ValidateJWT(handlers.LoadOlderMessages(db)))
	mux.HandleFunc("/mark-seen", handlers.ValidateJWT(handlers.MarkAsSeen(db)))

	//return true if user has permission to see the profile, otherwise 404 status code
	mux.HandleFunc("/access-check", handlers.ValidateJWT(handlers.AccessCheck(db)))

	mux.HandleFunc("/update-location", handlers.ValidateJWT(handlers.UpdateLocationHandler(db)))

	// Enable CORS
	handler := cors.New(cors.Options{
		AllowedOrigins:   []string{"http://localhost:3000"}, //  React frontend URL
		AllowCredentials: true,
	}).Handler(mux)

	log.Println("Server started at http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", handler))
}
