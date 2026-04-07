CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    profiledone BOOLEAN DEFAULT FALSE,
    username VARCHAR(25) UNIQUE,
    city VARCHAR(60),
    local BOOLEAN DEFAULT FALSE, --if user searches for real life gaming company, couch co-op etc
    online BOOLEAN DEFAULT FALSE, --if user searches for online gaming company
    profile_pic TEXT DEFAULT '/profile-photo/placeholder.png',
    radius INTEGER DEFAULT 0,
    aboutme VARCHAR(2500)
);

CREATE TABLE user_embedding (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    embedding vector(768),
    embedding_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE interests (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    trimmed_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE languages (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) NOT NULL,
    trimmed_name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE user_languages (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    language_id INT REFERENCES languages(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, language_id)
);

CREATE TABLE user_interests (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    interest_id INT REFERENCES interests(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, interest_id)
);

CREATE TABLE dismisses (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    dismissed_id INT REFERENCES users(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, dismissed_id)
);

CREATE TABLE connections (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    connected_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, connected_user_id)
);

CREATE TABLE chat_history (
    id SERIAL PRIMARY KEY,
    sender_id INT REFERENCES users(id) ON DELETE CASCADE,
    receiver_id INT REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    is_read BOOLEAN DEFAULT FALSE
);

CREATE TABLE connection_requests (
    id SERIAL PRIMARY KEY,
    requester_id INT REFERENCES users(id) ON DELETE CASCADE,
    recipient_id INT REFERENCES users(id) ON DELETE CASCADE, 
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (requester_id, recipient_id)  
);

CREATE TABLE user_location (
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    latitude FLOAT,
    longitude FLOAT,
    PRIMARY KEY (user_id)
);