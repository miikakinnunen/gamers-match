-- Required extension
CREATE EXTENSION IF NOT EXISTS vector;

CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    profiledone BOOLEAN DEFAULT FALSE,
    username VARCHAR(25) UNIQUE,
    city VARCHAR(60),
    local BOOLEAN DEFAULT FALSE,
    online BOOLEAN DEFAULT FALSE,
    profile_pic TEXT DEFAULT '/profile-photo/placeholder.png',
    radius INTEGER DEFAULT 0,
    aboutme VARCHAR(2500)
);

CREATE TABLE user_embedding (
    user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    embedding vector(1024),
    embedding_updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 🔥 pgvector index (cosine distance)
CREATE INDEX user_embedding_embedding_idx
ON user_embedding
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);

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

-- 🔥 indexes for joins
CREATE INDEX idx_user_languages_user_id ON user_languages(user_id);
CREATE INDEX idx_user_languages_language_id ON user_languages(language_id);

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

CREATE INDEX idx_dismisses_user_id ON dismisses(user_id);

CREATE TABLE connections (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id) ON DELETE CASCADE,
    connected_user_id INT REFERENCES users(id) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (user_id, connected_user_id)
);

CREATE INDEX idx_connections_user_id ON connections(user_id);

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
    user_id INT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    latitude FLOAT,
    longitude FLOAT
);

ANALYZE;