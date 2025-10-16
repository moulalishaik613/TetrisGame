-- Create database
CREATE DATABASE IF NOT EXISTS tetris_game;

-- Use the database
USE tetris_game;

-- Create highscores table
CREATE TABLE IF NOT EXISTS highscores (
    id INT AUTO_INCREMENT PRIMARY KEY,
    player_name VARCHAR(50) NOT NULL,
    score INT NOT NULL,
    created_at DATETIME NOT NULL,
    INDEX idx_score (score DESC),
    INDEX idx_created (created_at DESC)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Optional: Insert some sample data
INSERT INTO highscores (player_name, score, created_at) VALUES
('Player1', 5000, NOW()),
('Player2', 4500, NOW()),
('Player3', 4000, NOW()),
('Player4', 3500, NOW()),
('Player5', 3000, NOW());