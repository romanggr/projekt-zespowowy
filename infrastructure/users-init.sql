CREATE TABLE users (
  id         SERIAL PRIMARY KEY,
  name       VARCHAR(100),
  email      VARCHAR(100) UNIQUE NOT NULL,
  password   VARCHAR(255),
  role       VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO users (name, email, role) VALUES
  ('Jan Kowalski', 'jan@example.com', 'user'),
  ('Anna Nowak',   'anna@example.com', 'admin');
