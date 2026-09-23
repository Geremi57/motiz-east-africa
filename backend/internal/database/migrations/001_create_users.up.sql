CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,

    avatar TEXT,

    firstname TEXT NOT NULL,

    lastname TEXT NOT NULL,

    email TEXT NOT NULL UNIQUE,

    passwordhash TEXT NOT NULL,

    aboutme TEXT,

    shopName TEXT,

    location TEXT,

    website TEXT,

    role TEXT NOT NULL DEFAULT 'customer',

    createdat DATETIME DEFAULT CURRENT_TIMESTAMP
);