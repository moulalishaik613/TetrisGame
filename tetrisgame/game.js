const canvas = document.getElementById('tetris');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next');
const nextCtx = nextCanvas.getContext('2d');

const ROWS = 20;
const COLS = 12;
const BLOCK_SIZE = 20;

let board = [];
let score = 0;
let level = 1;
let lines = 0;
let gameRunning = false;
let gamePaused = false;
let currentPiece = null;
let nextPiece = null;
let dropInterval = 1000;
let lastDrop = Date.now();

// Tetromino shapes
const SHAPES = [
    [[1,1,1,1]], // I
    [[1,1],[1,1]], // O
    [[0,1,0],[1,1,1]], // T
    [[1,0,0],[1,1,1]], // L
    [[0,0,1],[1,1,1]], // J
    [[0,1,1],[1,1,0]], // S
    [[1,1,0],[0,1,1]]  // Z
];

const COLORS = [
    '#00f0f0', // I - cyan
    '#f0f000', // O - yellow
    '#a000f0', // T - purple
    '#f0a000', // L - orange
    '#0000f0', // J - blue
    '#00f000', // S - green
    '#f00000'  // Z - red
];

// Initialize board
function initBoard() {
    board = Array(ROWS).fill().map(() => Array(COLS).fill(0));
}

// Create a tetromino piece
function createPiece() {
    const idx = Math.floor(Math.random() * SHAPES.length);
    return {
        shape: SHAPES[idx],
        color: COLORS[idx],
        x: Math.floor(COLS / 2) - 1,
        y: 0
    };
}

// Draw a block
function drawBlock(x, y, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
    ctx.strokeStyle = '#000';
    ctx.strokeRect(x * BLOCK_SIZE, y * BLOCK_SIZE, BLOCK_SIZE, BLOCK_SIZE);
}

// Draw the board
function drawBoard() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            if (board[y][x]) {
                drawBlock(x, y, board[y][x]);
            }
        }
    }
}

// Draw current piece
function drawPiece(piece) {
    piece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                drawBlock(piece.x + x, piece.y + y, piece.color);
            }
        });
    });
}

// Draw next piece
function drawNextPiece() {
    nextCtx.fillStyle = '#000';
    nextCtx.fillRect(0, 0, nextCanvas.width, nextCanvas.height);
    
    if (nextPiece) {
        const offsetX = (4 - nextPiece.shape[0].length) / 2;
        const offsetY = (4 - nextPiece.shape.length) / 2;
        
        nextPiece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) {
                    nextCtx.fillStyle = nextPiece.color;
                    nextCtx.fillRect((offsetX + x) * BLOCK_SIZE, (offsetY + y) * BLOCK_SIZE, 
                                     BLOCK_SIZE, BLOCK_SIZE);
                    nextCtx.strokeStyle = '#000';
                    nextCtx.strokeRect((offsetX + x) * BLOCK_SIZE, (offsetY + y) * BLOCK_SIZE, 
                                       BLOCK_SIZE, BLOCK_SIZE);
                }
            });
        });
    }
}

// Check collision
function collide(piece, offsetX = 0, offsetY = 0) {
    for (let y = 0; y < piece.shape.length; y++) {
        for (let x = 0; x < piece.shape[y].length; x++) {
            if (piece.shape[y][x]) {
                const newX = piece.x + x + offsetX;
                const newY = piece.y + y + offsetY;
                
                if (newX < 0 || newX >= COLS || newY >= ROWS) {
                    return true;
                }
                
                if (newY >= 0 && board[newY][newX]) {
                    return true;
                }
            }
        }
    }
    return false;
}

// Merge piece to board
function mergePiece() {
    currentPiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value) {
                const boardY = currentPiece.y + y;
                const boardX = currentPiece.x + x;
                if (boardY >= 0) {
                    board[boardY][boardX] = currentPiece.color;
                }
            }
        });
    });
}

// Clear completed lines
function clearLines() {
    let linesCleared = 0;
    
    for (let y = ROWS - 1; y >= 0; y--) {
        if (board[y].every(cell => cell !== 0)) {
            board.splice(y, 1);
            board.unshift(Array(COLS).fill(0));
            linesCleared++;
            y++;
        }
    }
    
    if (linesCleared > 0) {
        lines += linesCleared;
        score += linesCleared * 100 * level;
        level = Math.floor(lines / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);
        updateScore();
    }
}

// Rotate piece
function rotate(piece) {
    const newShape = piece.shape[0].map((_, i) =>
        piece.shape.map(row => row[i]).reverse()
    );
    
    const rotated = { ...piece, shape: newShape };
    
    if (!collide(rotated)) {
        return rotated;
    }
    return piece;
}

// Move piece
function movePiece(dir) {
    if (!collide(currentPiece, dir, 0)) {
        currentPiece.x += dir;
        draw();
    }
}

// Drop piece
function dropPiece() {
    if (!collide(currentPiece, 0, 1)) {
        currentPiece.y++;
        draw();
    } else {
        mergePiece();
        clearLines();
        currentPiece = nextPiece;
        nextPiece = createPiece();
        drawNextPiece();
        
        if (collide(currentPiece)) {
            gameOver();
        }
    }
}

// Hard drop
function hardDrop() {
    while (!collide(currentPiece, 0, 1)) {
        currentPiece.y++;
        score += 2;
    }
    updateScore();
    dropPiece();
}

// Draw everything
function draw() {
    drawBoard();
    if (currentPiece) {
        drawPiece(currentPiece);
    }
}

// Update score display
function updateScore() {
    document.getElementById('score').textContent = score;
    document.getElementById('level').textContent = level;
    document.getElementById('lines').textContent = lines;
}

// Game loop
function gameLoop() {
    if (!gameRunning || gamePaused) return;
    
    const now = Date.now();
    if (now - lastDrop > dropInterval) {
        dropPiece();
        lastDrop = now;
    }
    
    requestAnimationFrame(gameLoop);
}

// Start game
function startGame() {
    initBoard();
    score = 0;
    level = 1;
    lines = 0;
    dropInterval = 1000;
    gameRunning = true;
    gamePaused = false;
    
    currentPiece = createPiece();
    nextPiece = createPiece();
    
    updateScore();
    drawNextPiece();
    draw();
    
    document.getElementById('startBtn').disabled = true;
    document.getElementById('pauseBtn').disabled = false;
    
    lastDrop = Date.now();
    gameLoop();
}

// Toggle pause
function togglePause() {
    if (!gameRunning) return;
    
    gamePaused = !gamePaused;
    document.getElementById('pauseBtn').textContent = gamePaused ? 'Resume' : 'Pause';
    
    if (!gamePaused) {
        lastDrop = Date.now();
        gameLoop();
    }
}

// Game over
function gameOver() {
    gameRunning = false;
    document.getElementById('startBtn').disabled = false;
    document.getElementById('pauseBtn').disabled = true;
    
    const playerName = prompt('Game Over! Your score: ' + score + '\nEnter your name:');
    if (playerName) {
        saveScore(playerName, score);
    } else {
        alert('Game Over! Your score: ' + score);
    }
}

// Save score to database
function saveScore(name, score) {
    fetch('save_score.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: `name=${encodeURIComponent(name)}&score=${score}`
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadHighScores();
        }
    })
    .catch(error => console.error('Error:', error));
}

// Load high scores
function loadHighScores() {
    fetch('get_scores.php')
    .then(response => response.json())
    .then(data => {
        const container = document.getElementById('highscores');
        container.innerHTML = '';
        
        data.forEach((entry, index) => {
            const div = document.createElement('div');
            div.className = 'score-entry';
            div.innerHTML = `
                <span>${index + 1}. ${entry.player_name}</span>
                <span>${entry.score}</span>
            `;
            container.appendChild(div);
        });
    })
    .catch(error => console.error('Error:', error));
}

// Keyboard controls
document.addEventListener('keydown', e => {
    if (!gameRunning || gamePaused) return;
    
    switch(e.key) {
        case 'ArrowLeft':
            movePiece(-1);
            break;
        case 'ArrowRight':
            movePiece(1);
            break;
        case 'ArrowDown':
            dropPiece();
            lastDrop = Date.now();
            break;
        case 'ArrowUp':
            currentPiece = rotate(currentPiece);
            draw();
            break;
        case ' ':
            e.preventDefault();
            hardDrop();
            break;
    }
});

// Load high scores on page load
loadHighScores();