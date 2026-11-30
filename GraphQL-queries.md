### Registering user: 
mutation {
  register(email: "peter@peter.fi", password:"peter123")
}

### Logging in 
mutation {
  login(email: "peter@peter.fi", password:"peter123")
}

- Logging in returns a jwt token string, in playground you need to copy this and insert authorization header at the bottom (you can find the field under the query/mutation field), like this:

{
  "Authorization": "copy paste the token string here"
}

### Creating profile: 
mutation {
  createProfile(
    username:"peter", 
  	city:"kuopio", 
    local: true, 
    online: true, 
    radius:"0", 
    aboutMe:"I like gaming", 
    languages:"english, spanish, russian, finnish", 
    interests:"overwatch, pubg, dota2, apex legends" )
}

### Updating profile: 
mutation {
  updateProfile(
    city:"joensuu"
    aboutMe:"I REALLY like gaming"
  )
}

### user(id) -> User 
query {
  user(id: "1") {
    id
    name
    profilepic
    profile {
      aboutme
    }
    bio {
      city
      languages
      interests
      local
      Online
    }
  }
}

### bio(id) -> Bio 
query {
  bio(id: "1") {
      city
      languages
      interests
      local
      Online
    	user {
        id
        name
        profilepic
      }
  }
}

### profile(id) -> Profile 
query {
  profile(id:"1") {
    aboutme
    user {
      id
      name
      profilepic
    }
  }
}

### me -> User 
query {
  me {id
  name
  profilepic
  bio{
    city
    languages
    interests
    local
    Online
  }
  profile{
    aboutme
  }}
}

### myBio -> Bio 
query {
  myBio{
    city
    languages
    interests
    local
    Online
    user{
      id
      name
      profilepic
    }  
  }
}

### myProfile -> Profile 
query {
  myProfile{
    aboutme
    user{id
    name
    profilepic}
  }
}

### recommendations -> User 
query {
  recommendations{
    name
    profilepic
    bio {city
    languages
    interests
    local
    Online
    }
    profile{
      aboutme
    }
  }
}

## Replace the id with the id you want to query, if its someone else than the account that is doing the queries, it only returns data if the account is eligible to see any data from the target id.

### Dismissing recommendation: 
mutation {
  dismissRecommendation(id:"id-number-here")
}

### Sending connection request: 
mutation {
  requestConnection(id:"id-number-here")
}

### Fetching connection requests -> User 
query {
  connectionRequests{
    id
    name
  }
}

### Accepting connection request: 
mutation {
  acceptRequest(id:"id-number-here")
}

### Declining connection request: 
mutation {
  removeRequest(id:"id-number-here")
}

### connections -> User 
query {
  connections{
    name
    profilepic
    profile{
      aboutme
    }
    bio{
      interests
      languages
      city
    }
  }
}

### Sending a message to a user: 
mutation {
  sendMessage(id:"id-number-here", message:"message-you-want-to-send")
}

### Fetching chat history between users: 
query {
  chatHistory(id:"id-number-here") {
    chats {
      sender
      receiver
      message
      timestamp
    	is_read
    }
  }
}

### Removing existing connection: 
mutation{
  removeConnection(id:"id-number-here")
}


### Connection request

Log in to the receiving account through the REST API so the browser has the session cookie. Run this subscription in the Playground, which connects to `/query`. A separate WebSocket client must include the REST session cookie in its upgrade request. See the [API reference](docs/api.md#graphql).

subscription {
  connectionRequestReceived {
    fromUser {
      id
      name
    }
    status
  }
}

From a separate browser session, sign in as another user at `http://localhost:3000` and send the receiving account a connection request. The subscription should receive the sender's details and request status.

