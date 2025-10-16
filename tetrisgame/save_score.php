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
    
    // Get POST data
    $playerName = $_POST['name'] ?? '';
    $score = $_POST['score'] ?? 0;
    
    // Validate input
    if (empty($playerName) || !is_numeric($score)) {
        echo json_encode(['success' => false, 'error' => 'Invalid input']);
        exit;
    }
    
    // Sanitize input
    $playerName = htmlspecialchars($playerName, ENT_QUOTES, 'UTF-8');
    $playerName = substr($playerName, 0, 50); // Limit name length
    $score = intval($score);
    
    // Insert score into database
    $stmt = $conn->prepare("INSERT INTO highscores (player_name, score, created_at) VALUES (:name, :score, NOW())");
    $stmt->bindParam(':name', $playerName);
    $stmt->bindParam(':score', $score);
    $stmt->execute();
    
    echo json_encode(['success' => true, 'message' => 'Score saved successfully']);
    
} catch(PDOException $e) {
    echo json_encode(['success' => false, 'error' => 'Database error: ' . $e->getMessage()]);
}

$conn = null;
?>