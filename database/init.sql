-- database/init.sql

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(50) DEFAULT 'citizen', -- citizen, volunteer, admin
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS volunteers (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    skills TEXT[],
    assets TEXT[], -- bike, boat, truck
    reputation_score INTEGER DEFAULT 100,
    is_available BOOLEAN DEFAULT TRUE,
    current_lat DOUBLE PRECISION,
    current_lng DOUBLE PRECISION,
    last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS incidents (
    id SERIAL PRIMARY KEY,
    type VARCHAR(100) NOT NULL, -- Flood, Fire, Earthquake, Medical, etc.
    lat DOUBLE PRECISION NOT NULL,
    lng DOUBLE PRECISION NOT NULL,
    urgency_level VARCHAR(50) NOT NULL, -- Low, Medium, High, Critical
    people_affected INTEGER DEFAULT 0,
    resources_needed TEXT[],
    status VARCHAR(50) DEFAULT 'open', -- open, in_progress, resolved
    priority_score FLOAT DEFAULT 0.0,
    master_incident_id INTEGER REFERENCES incidents(id), -- For clustering
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS incident_reports (
    id SERIAL PRIMARY KEY,
    incident_id INTEGER REFERENCES incidents(id) ON DELETE CASCADE,
    reporter_id INTEGER REFERENCES users(id), -- Nullable if anonymous
    raw_text TEXT,
    media_url TEXT,
    gemini_extracted_data JSONB,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    incident_id INTEGER REFERENCES incidents(id) ON DELETE CASCADE,
    volunteer_id INTEGER REFERENCES volunteers(id) ON DELETE CASCADE,
    description TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'assigned', -- assigned, completed, verified
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

CREATE TABLE IF NOT EXISTS verification_logs (
    id SERIAL PRIMARY KEY,
    task_id INTEGER REFERENCES tasks(id) ON DELETE CASCADE,
    proof_image_url TEXT,
    ai_verification_score FLOAT,
    ai_feedback TEXT,
    verified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample users
INSERT INTO users (name, email, role) VALUES 
('Alice Admin', 'admin@crisissync.com', 'admin'),
('Bob Builder', 'bob@example.com', 'volunteer'),
('Charlie Citizen', 'charlie@example.com', 'citizen');

-- Insert sample volunteers
INSERT INTO volunteers (user_id, skills, assets, current_lat, current_lng) VALUES
((SELECT id FROM users WHERE email='bob@example.com'), ARRAY['first_aid', 'search_rescue'], ARRAY['truck', 'boat'], 28.6139, 77.2090);

-- Insert sample incidents
INSERT INTO incidents (type, lat, lng, urgency_level, people_affected, resources_needed, priority_score) VALUES
('Flood', 28.6149, 77.2100, 'High', 50, ARRAY['boats', 'food', 'medical'], 85.5),
('Fire', 28.6200, 77.2150, 'Critical', 10, ARRAY['firetruck', 'ambulances'], 95.0);
