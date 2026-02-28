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

- To test this, login to an account that is expecting the connection request and execute the following query in Playground tab which sets up a subscription for the incoming connection requests from other users:

subscription {
  connectionRequestReceived {
    fromUser {
      id
      name
    }
    status
  }
}

- Now open up another browser tab, navigate to playground and here login to one of the other accounts and send connection request to the user that is expecting it on subscription OR open a incognito tab, login to other accounts from http://localhost:3000 and send a connection request from there. If done right, the user subscriping for connection requests should receive an notification on the playground tab that is listening it.

