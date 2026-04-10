# Gamers Match

A full-stack social matching platform for gamers — find local or online gaming friends based on shared interests, languages, and proximity.

---

## Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React
| Backend | Go |
| Database | PostgreSQL with `cube`, `earthdistance`, and `pgvector` extensions |
| Auth | JWT + bcrypt |
| Real-time | WebSocket (native Go `gorilla/websocket`) |
| GraphQL | `gqlgen` (queries, mutations, subscriptions) |
| Containerisation | Docker + Docker Compose |
| AI Matching | Ollama embeddings + PostgreSQL `pgvector` search |

---

## Features

### Auth
- Email/password registration with bcrypt-hashed passwords
- JWT session management — tokens stored securely, validated on every protected route
- Logout available from any page

### User Profiles
- Username, bio, languages, city, interests, proximity radius, local/online preferences
- Profile picture upload and removal (placeholder avatar if none set)
- Profiles are private — only visible to recommended users, pending connections, or existing connections
- Email address never exposed to other users

### Recommendations
- Algorithm scores matches across **5+ biographical data points**: shared languages, interests, looking-for preferences (local/online), proximity radius, and city
- Proximity filtering uses PostgreSQL's `earthdistance` extension for efficient GPS-based distance calculation — users set a max radius, only matches within it are surfaced
- Results ranked by match score, strongest first — up to 10 recommendations at a time
- Dismissed matches never re-appear
- Matches page supports switching between the classic rule-based feed and AI-powered recommendations
- Nearby-only filtering works with either recommendation mode

### Location
- Browser Geolocation API captures GPS coordinates
- City-based fallback via autocomplete picker
- Radius-based filtering: users specify how far away a match can be

### AI Matching
- Profile updates trigger background embedding generation from the user's bio and interests
- Semantic recommendations are stored and queried with PostgreSQL `pgvector`
- AI recommendations use vector similarity first, then still respect product rules like shared language, local/online compatibility, dismissed users, pending requests, and existing connections
- Embedding failures degrade gracefully, so normal profile updates still succeed

### Connections
- Send, accept, or dismiss connection requests
- Incoming requests page with one-tap accept/dismiss
- Remove existing connections at any time

### Real-time Chat
- WebSocket-powered messaging — no polling
- Typing indicator: recipients see "typing…" while the other user is composing
- Online/offline presence indicators on connection list and chat view
- Unread message badge on sidebar
- Conversations sorted by most recent message
- Paginated chat history — scroll to top loads older messages
- Full message timestamps

### Accessibility

Accessibility practices applied consistently throughout the UI. Semantic HTML landmarks (<main>, <aside>, <article>, <dl>) allow screen reader users to navigate by region. All icon-only buttons have descriptive `aria-label` attributes. Keyboard navigation is supported on all interactive elements including modals, connection list items, and profile cards. Focus rings use `:focus-visible` so they appear for keyboard users only.

The chat view has specific screen reader support: when opening a conversation, a visually hidden element announces a summary count of total messages plus the last 4 messages. It uses a React `key` tied to the selected conversation so the announcement fires exactly once on open and stays silent when new messages arrive. Individual bubbles include hidden sender labels ("You:" / "Them:") so screen reader users know who said what. The message container uses `aria-live="off"` during initial load to prevent bulk-reading history, switching to `aria-live="polite"` once settled so only new incoming messages are announced.

### Developer Experience
- Seed script: pass a number as a CLI argument to populate the database with that many fictitious users (`./server 200`)
- Docker Compose setup — single command to run the entire stack including PostgreSQL
- Database can be wiped and reseeded cleanly with `docker compose down -v && docker compose up`

---

## Getting Started

```bash
git clone https://github.com/miikakinnunen/gamers-match
cd match-me
docker compose up --build
```

* App available at **http://localhost:3000**
* Docker automatically populates the database with 200 dummy users
* PostgreSQL is initialised with `cube`, `earthdistance`, and `vector` extensions
* If you want to use dummy user, easiest is:
  * Email: `john@john.com`
  * Password: `password123`
  * Rest of the dummy users have same password, but email in format of **user`id`@example.com**
    * Replace `id` with `1-200` number

For the AI recommendation flow, the backend expects an Ollama embedding endpoint to be available. If Ollama is not running, profile updates still work and the standard recommendation algorithm remains available.

If you prefer to register yourself, you should be aware of the data that was used in pre-populating database with users, by using combination of data points mentioned below, you can quarantee database has suitable matches for you.

<details>
<summary><b>Supported Cities</b></summary>

* Kuopio
* Helsinki
* Paris
* Tokyo
* Joensuu
* Seinäjoki
* Munich
</details>

<details>
<summary><b>Gaming Interests</b></summary>

* Overwatch
* World of Warcraft
* Fortnite
* League of Legends
* Dota 2
* Minecraft
* Call of Duty
* Valorant
* Apex Legends
* Among Us
* Counter-Strike
* PUBG
</details>

<details>
<summary><b>Languages</b></summary>

* English
* Spanish
* Swedish
* French
* Russian
* Finnish
</details>

---

## API

The backend exposes **both a REST API and a GraphQL API** simultaneously from the same Go server.

### REST
Designed to be intentionally generic and unopinionated — each endpoint returns a focused slice of data (user, profile, bio), so clients combine only what they need. Unauthorised or not-found requests always return `HTTP 404` rather than `HTTP 403` to avoid leaking whether a profile exists.

### GraphQL
Added as a second interface optimised for mobile clients, where reducing the number of requests and payload size matters. The REST API is intentionally split across `/recommendations` (IDs only), `/users/{id}` (name + picture), `/users/{id}/bio`, and `/users/{id}/profile` — meaning a recommendations screen requires fetching IDs first, then at least 2 more requests per user. GraphQL collapses this into a single query:

```graphql
query {
  recommendations {
    name
    profilepic
    bio { languages interests city }
    profile { aboutme }
  }
}
```

Supports queries for `user`, `bio`, `profile`, `me`, `myBio`, `myProfile`, `recommendations`, and `connections`.

Real-time functionality is partially implemented via GraphQL subscriptions — specifically connectionRequestReceived, which pushes an event with the sender's details and status when a connection request is received. Chat real-time functionality remains on the WebSocket REST endpoint.

The GraphQL playground can be accessed at **http://localhost:8080**, if you want to test GraphQL functionality, check `GraphQL-queries.md` for more information.

---
