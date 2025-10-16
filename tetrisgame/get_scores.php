<?php
header('Content-Type: application/json');

// Database configuration
$host = 'localhost';
$dbname = 'tetris_game';
$username = 'root';
$password = '';

try {
    // Create connection
    $conn = new PDO("mysql:host=$host;dbname=$dbname", $username, $password);
    $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
    
    // Get top 10 high scores
    $stmt = $conn->prepare("SELECT player_name, score, created_at FROM highscores ORDER BY score DESC LIMIT 10");
    $stmt->execute();
    
    $highscores = $stmt->fetchAll(PDO::FETCH_ASSOC);
    
    echo json_encode($highscores);
    
} catch(PDOException $e) {
    echo json_encode(['error' => 'Database error: ' . $e->getMessage()]);
}

$conn = null;
?>