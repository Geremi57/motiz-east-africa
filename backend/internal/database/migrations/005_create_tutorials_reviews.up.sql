CREATE TABLE tutorial_reviews (
    id TEXT PRIMARY KEY,
    tutorial_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,

    rating INTEGER NOT NULL,
    comment TEXT NOT NULL,

    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY(tutorial_id) REFERENCES tutorials(id),
    FOREIGN KEY(user_id) REFERENCES users(id)
);