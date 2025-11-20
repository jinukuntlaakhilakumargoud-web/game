const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const startBtn = document.getElementById('start-btn');

// Game settings
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;
const GAME_SPEED = 100; // ms

// Game state
let score = 0;
let snake = [];
let food = { x: 0, y: 0 };
let dx = 0;
let dy = 0;
let gameLoopId = null;
let isGameRunning = false;

// Initialize game
function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 9, y: 10 },
        { x: 8, y: 10 }
    ];
    score = 0;
    dx = 1;
    dy = 0;
    scoreElement.textContent = score;
    placeFood();
    isGameRunning = true;
    overlay.classList.add('hidden');
    
    if (gameLoopId) clearInterval(gameLoopId);
    gameLoopId = setInterval(gameLoop, GAME_SPEED);
}

function placeFood() {
    food.x = Math.floor(Math.random() * TILE_COUNT);
    food.y = Math.floor(Math.random() * TILE_COUNT);
    
    // Don't place food on snake
    for (let segment of snake) {
        if (segment.x === food.x && segment.y === food.y) {
            placeFood();
            return;
        }
    }
}

function gameOver() {
    isGameRunning = false;
    clearInterval(gameLoopId);
    overlayTitle.textContent = 'Game Over';
    startBtn.textContent = 'Try Again';
    overlay.classList.remove('hidden');
}

function gameLoop() {
    update();
    draw();
}

function update() {
    // Move snake
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Wall collision
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        gameOver();
        return;
    }

    // Self collision
    for (let i = 0; i < snake.length; i++) {
        if (head.x === snake[i].x && head.y === snake[i].y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    // Check food collision
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        scoreElement.textContent = score;
        placeFood();
        // Don't pop tail, so snake grows
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#1e1e1e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw grid (optional, for premium feel maybe subtle)
    /*
    ctx.strokeStyle = '#2c2c2c';
    for(let i=0; i<TILE_COUNT; i++) {
        ctx.beginPath();
        ctx.moveTo(i*GRID_SIZE, 0);
        ctx.lineTo(i*GRID_SIZE, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i*GRID_SIZE);
        ctx.lineTo(canvas.width, i*GRID_SIZE);
        ctx.stroke();
    }
    */

    // Draw Food
    ctx.fillStyle = '#f44336'; // Red
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#f44336';
    ctx.beginPath();
    ctx.arc(
        food.x * GRID_SIZE + GRID_SIZE/2, 
        food.y * GRID_SIZE + GRID_SIZE/2, 
        GRID_SIZE/2 - 2, 
        0, 
        Math.PI * 2
    );
    ctx.fill();
    ctx.shadowBlur = 0;

    // Draw Snake
    ctx.fillStyle = '#4caf50'; // Green
    snake.forEach((segment, index) => {
        // Head is slightly different or brighter?
        if (index === 0) {
            ctx.fillStyle = '#66bb6a';
            ctx.shadowBlur = 10;
            ctx.shadowColor = '#4caf50';
        } else {
            ctx.fillStyle = '#4caf50';
            ctx.shadowBlur = 0;
        }
        
        // Rounded rectangles for snake segments
        const x = segment.x * GRID_SIZE;
        const y = segment.y * GRID_SIZE;
        const size = GRID_SIZE - 2;
        
        ctx.fillRect(x + 1, y + 1, size, size);
    });
    ctx.shadowBlur = 0;
}

// Input handling
document.addEventListener('keydown', (e) => {
    if (!isGameRunning) return;

    switch(e.key) {
        case 'ArrowUp':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
});

startBtn.addEventListener('click', initGame);

// Initial draw
draw();
