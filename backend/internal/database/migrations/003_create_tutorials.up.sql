CREATE TABLE tutorials (
    id TEXT PRIMARY KEY,
    mechanic_id TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT NOT NULL,

    video_url TEXT,
    thumbnail TEXT,

    make TEXT NOT NULL,
    model TEXT NOT NULL,
    
    year INTEGER,
    difficulty TEXT NOT NULL,
    category TEXT NOT NULL,
    
    estimated_time INTEGER,
    
    status TEXT NOT NULL DEFAULT 'pending',
    
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (mechanic_id) REFERENCES users(id)
)