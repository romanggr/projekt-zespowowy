CREATE TABLE orders (
  id         SERIAL PRIMARY KEY,
  user_id    INTEGER NOT NULL,
  product    VARCHAR(200) NOT NULL,
  quantity   INTEGER DEFAULT 1,
  status     VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT NOW()
);

INSERT INTO orders (user_id, product, quantity, status) VALUES
  (1, 'Laptop',   1, 'completed'),
  (1, 'Mouse',    2, 'pending'),
  (2, 'Keyboard', 1, 'shipped');
