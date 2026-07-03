CREATE TABLE tutorial_views (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tutorial_id TEXT NOT NULL,
    user_id INTEGER NOT NULL,
    viewed_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (tutorial_id) REFERENCES tutorials(id),
    FOREIGN KEY (user_id) REFERENCES users(id),

    UNIQUE (tutorial_id, user_id)
);