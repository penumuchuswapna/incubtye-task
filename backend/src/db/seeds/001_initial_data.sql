-- Seed admin user (password: admin123)
INSERT INTO users (username, password, is_admin)
VALUES (
        'admin',
        '$2a$10$YMX5wFxz3zGRqEfkU3VbJeoVozrX0RH6NQVLmKKP0uIHm8xJ0Emhe',
        true
    ) ON CONFLICT (username) DO NOTHING;
-- Seed initial sweets
INSERT INTO sweets (name, category, price, quantity)
VALUES ('Gulab Jamun', 'Indian', 10.99, 100),
    ('Rasgulla', 'Indian', 8.99, 80),
    ('Chocolate Barfi', 'Indian', 12.99, 50),
    ('Jalebi', 'Indian', 7.99, 75),
    ('Kaju Katli', 'Indian', 15.99, 60),
    ('Chocolate Truffle', 'Western', 18.99, 40),
    ('Vanilla Fudge', 'Western', 14.99, 45),
    ('Tiramisu', 'Italian', 20.99, 30),
    ('Baklava', 'Middle Eastern', 16.99, 55),
    ('Mochi', 'Japanese', 13.99, 70) ON CONFLICT (id) DO NOTHING;