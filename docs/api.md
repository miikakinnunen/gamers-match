# Gamers Match API

The local Go server listens on `http://localhost:8080`. See the [README](../README.md#getting-started) for setup. This reference covers REST, the chat WebSocket, and how to enable GraphQL.

## Authentication and errors

`POST /login` sets an HTTP-only `token` cookie containing a JWT that expires after 24 hours. Send the cookie with subsequent REST requests and when opening the chat WebSocket. In a browser, use `credentials: "include"` for cross-origin REST requests from the local frontend (`http://localhost:3000`). Registration, login, and logout are the public REST routes. Logout clears the browser cookie.

Send JSON bodies with `Content-Type: application/json`. Profile picture upload uses multipart form data. The tables describe successful responses unless otherwise stated. Error responses generally use plain text.

| Status | Meaning |
| --- | --- |
| `400 Bad Request` | Malformed request body, missing required login or registration fields, invalid user ID, or rejected upload or location input. |
| `401 Unauthorized` | Missing, invalid, or expired session cookie, or rejected login credentials. |
| `404 Not Found` | A user lookup could not find the requested user or the caller lacks permission to see their data. An unmatched route can also return 404. |
| `405 Method Not Allowed` | The handler rejects the HTTP method. |
| `500 Internal Server Error` | Server-side failure, such as a database error. |

## Quick start

These examples create a disposable local account. Use a different email if it already exists.

```sh
api=http://localhost:8080
cookies=$(mktemp)
credentials='{"email":"api-example@example.com","password":"local-example-password"}'

curl -fsS -H 'Content-Type: application/json' -d "$credentials" "$api/register"
curl -fsS -c "$cookies" -H 'Content-Type: application/json' -d "$credentials" "$api/login"

curl -fsS -b "$cookies" -H 'Content-Type: application/json' \
  -d '{"username":"api-example","city":"Kuopio","aboutme":"Looking for co-op teammates","local":true,"online":true,"languages":"english","interests":"minecraft","radius":25}' \
  "$api/update-profile"
curl -fsS -b "$cookies" "$api/profile"
curl -fsS -b "$cookies" "$api/recommendations"

curl -fsS -b "$cookies" -c "$cookies" -X POST "$api/logout"
rm -f "$cookies"
```

## REST endpoints

### Sessions

| Method | Path | Request body | Response |
| --- | --- | --- | --- |
| POST | `/register` | `email` and `password` strings | `201`, plain text |
| POST | `/login` | `email` and `password` strings | `200`, `{"message":"Login successful"}` and the session cookie |
| POST | `/logout` | None | `200`, `{"message":"Logout successful"}` and an expired session cookie |

### Profiles and location

| Method | Path | Input | Response |
| --- | --- | --- | --- |
| GET | `/profile` | None | `200`, the [signed-in profile](#signed-in-profile) |
| GET | `/my-id` | None | `200`, the signed-in user's numeric ID as a JSON number |
| GET | `/users/{id}` | Numeric user ID in the path | `200`, `username` and `profile_pic` |
| GET | `/users/{id}/profile` | Numeric user ID in the path | `200`, `username`, `aboutme`, and `profile_pic` |
| GET | `/users/{id}/bio` | Numeric user ID in the path | `200`, `city`, `languages`, `interests`, `local`, and `online` |
| GET | `/me` | None | `200`, `username` and `profile_pic` for the signed-in user |
| POST | `/update-profile` | Profile settings shown in the [quick start](#quick-start) | `200`, a JSON object with a `message` string |
| POST | `/update-profile-pic` | Multipart field named `file`, with a filename extension | `200`, a JSON object with a `message` string |
| POST | `/remove-profile-pic` | None | `200`, a JSON object with a `message` string. The profile uses the placeholder image afterward. |
| POST | `/update-location` | Numeric `latitude` and `longitude` in degrees | `200`, empty body |

Use `GET /profile` for your own profile or the `/users/{id}` routes for permitted lookups. The server also registers `/me/profile`, `/me/bio`, and `/access-check`, but their handlers and registered paths currently disagree. Use the routes in the table.

`POST /update-profile` is used for both initial setup and later edits. Send the full set of editable fields, since omitted scalar profile fields are saved as zero values. Use comma-separated strings for `languages` and `interests`, booleans for `local` and `online`, and an integer radius in kilometres. Empty language and interest strings preserve their existing selections. Profile updates also start background embedding generation.

#### Signed-in profile

```json
{
  "id": 42,
  "email": "api-example@example.com",
  "profiledone": true,
  "username": "api-example",
  "city": "Kuopio",
  "local": true,
  "online": true,
  "profile_pic": "/profile-photo/placeholder.png",
  "aboutme": "Looking for co-op teammates",
  "interests": "minecraft",
  "languages": "english",
  "radius": 25
}
```

### Recommendations and connections

ID lists contain numbers and can return JSON `null` when there are no results. Use the user lookup routes to fetch details for each ID.

| Method | Path | Input | Response |
| --- | --- | --- | --- |
| GET | `/recommendations` | Optional query parameter `nearby=true` | `200`, up to 10 recommended user IDs |
| GET | `/ai-recommendation` | Optional query parameter `nearby=true` | `200`, up to 10 user IDs ranked using profile embeddings |
| POST | `/dismiss-recommendation` | `{"senderId":42}` | `200`, plain text |
| GET | `/connections` | None | `200`, connected user IDs |
| GET | `/connection-requests` | None | `200`, IDs of users who sent incoming requests |
| POST | `/request-connection` | `{"recipientId":42}`, the target user's ID | `200`, plain text |
| POST | `/accept-request` | `{"recipientId":42}`, the incoming request sender's ID | `200`, plain text |
| POST | `/remove-request` | `{"recipientId":42}`, the incoming request sender's ID | `200`, plain text |
| POST | `/remove-connection` | `{"recipientId":42}`, the other user's ID | `200`, plain text |

For either recommendation endpoint, `nearby=true` limits matches to the signed-in user's configured radius. The filter uses saved coordinates.

### Chat history

| Method | Path | Request body | Response |
| --- | --- | --- | --- |
| GET | `/get-chat-histories` | None | `200`, an object keyed by the other user's ID, with up to 20 recent messages per conversation. Returns `{}` when there are no conversations. |
| POST | `/load-older-messages` | `{"otherUserID":42,"offset":20}` | `200`, up to 15 messages, or `null` when there are no more. `offset` skips that many of the newest messages. |
| POST | `/mark-seen` | `{"otherUserID":42}` | `200`, the other user's ID as a JSON number. Marks their messages to the signed-in user as read. |

Each history page is ordered oldest to newest. A stored message has this shape.

```json
{
  "sender": 17,
  "receiver": 42,
  "message": "Ready to play?",
  "timestamp": "2026-01-01T18:00:00Z",
  "is_read": false
}
```

## Chat WebSocket

Connect to `ws://localhost:8080/chat` with the `token` cookie from REST login. Messages are JSON. The server derives the sender ID from the session.

| Direction | Example | Meaning |
| --- | --- | --- |
| Client → server | `{"receiver":42,"message":"Ready to play?","timestamp":"2026-01-01T18:00:00Z"}` | Sends and stores a message. The timestamp uses RFC 3339. If it is missing or invalid, the stored timestamp is the server's current time. |
| Client → server | `{"receiver":42,"typing":true}` | Sends a transient typing indication to an online recipient. Omit `typing` for regular messages. |
| Server → client | `{"sender":17,"receiver":42,"message":"Ready to play?","timestamp":"2026-01-01T18:00:00Z","is_read":0,"typing":false}` | A stored message echoed to the sender and sent to the recipient if connected. The live frame uses an integer `is_read` and echoes the submitted timestamp. REST history provides the stored timestamp and a boolean `is_read`. |
| Server → client | `{"sender":17,"typing":true}` | Typing indication delivered to the recipient. |
| Server → client | `{"users":[17,42],"online":true}` | Snapshot of connected user IDs broadcast when a user connects. |

Use the REST history endpoints to load messages sent while disconnected and to mark messages as read.

## GraphQL

The main server enables GraphQL when `-d` is the first argument. With a configured database, run `go run main.go -d` from `backend/`. In an already started local Compose stack, run `docker compose run --rm --service-ports backend ./server -d` after stopping the regular backend with `docker compose stop backend`. The default Docker command starts in seed mode.

Open the Playground at `http://localhost:8080/`. Send operations as JSON POST requests to `/query`. For authenticated operations, send the JWT returned by the GraphQL `login` mutation as the raw value of the `Authorization` header. The chat WebSocket uses the REST session cookie.

See the [GraphQL schema](../backend/graph/schema.graphqls) for types and operations and the [GraphQL examples](../GraphQL-queries.md) for queries and mutations. For the `connectionRequestReceived` subscription, open a WebSocket at `ws://localhost:8080/query` with the REST session cookie. The separate `/subscriptions` route currently lacks the authenticated user context that its resolver requires.
