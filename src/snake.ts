const board = document.getElementById("game-board") as HTMLDivElement;
const score = document.getElementById("score") as HTMLHeadingElement;
const highScoreText = document.getElementById("highScore") as HTMLHeadingElement;
const instructionText = document.getElementById("instruction-text") as HTMLHeadingElement;
const logo = document.getElementById("logo") as HTMLImageElement;

const gridSize = 20;
let snake: { x: number; y: number }[] = [{ x: 10, y: 10 }];
let food: { x: number; y: number } = generateFoodPosition();
let currectDirection: "up" | "down" | "left" | "right" = "right";
let nextDirection: "up" | "down" | "left" | "right" = "right";
let gameInterval: number;
let gameSpeedDelay: number; // Initial speed
let gameStarted = false;
let highScore = 0;

// Draw game map, snake, food
function draw() {
    board.innerHTML = "";
    if (gameStarted) {
        drawSnake();
        drawFood();
    }
}

// Draw snake on the board
function drawSnake() {
    snake.forEach((segment) => {
        const snakeElement = createGameElement("div", "snake");
        setPosition(snakeElement, segment);
        board.appendChild(snakeElement);
    });
}

// Create a snake or food cube/div
function createGameElement(type: string, className: string): HTMLElement {
    const element = document.createElement(type);
    element.className = className;
    return element;
}

// Set position of the element on the board
function setPosition(element: HTMLElement, position: { x: number; y: number }) {
    element.style.gridRow = position.y.toString();
    element.style.gridColumnStart = position.x.toString();
    board.appendChild(element);
}

function drawFood() {
    const foodElement = createGameElement("div", "food");
    setPosition(foodElement, food);
    board.appendChild(foodElement);
}

function generateFoodPosition(): { x: number; y: number } {
    let newPosition: { x: number; y: number };

    const x = Math.floor(Math.random() * gridSize) + 1;
    const y = Math.floor(Math.random() * gridSize) + 1;
    newPosition = { x, y };

    return newPosition;
}

function moveSnake() {
    const currentHead = snake[0];

    if (!currentHead) return;

    const head = { x: currentHead.x, y: currentHead.y };

    switch (nextDirection) {
        case "up":
            head.y--;
            break;
        case "down":
            head.y++;
            break;
        case "left":
            head.x--;
            break;
        case "right":
            head.x++;
            break;
    }
    currectDirection = nextDirection;
    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {
        food = generateFoodPosition();
        increaseSpeed();
        clearInterval(gameInterval);
        gameInterval = window.setInterval(() => {
            moveSnake();
            checkCollision();
            updateScore();
            draw();
        }, gameSpeedDelay);

    } else {
        snake.pop();
    }
}

function startGame() {
    gameStarted = true;
    gameSpeedDelay = 200; // Reset speed to initial value
    instructionText.style.display = "none";
    logo.style.display = "none";
    gameInterval = window.setInterval(() => {
        moveSnake();
        checkCollision();
        updateScore();
        draw();
    } , gameSpeedDelay);
}

function resetGame() {
    updateHighScore();
    endGame();
    snake = [{ x: 10, y: 10 }];
    food = generateFoodPosition();
    currectDirection = "right";
    nextDirection = "right";
    gameSpeedDelay = 200; // Reset speed to initial value
    updateScore();
}

function endGame() {
    gameStarted = false;
    clearInterval(gameInterval);
    instructionText.style.display = "block";
    logo.style.display = "block";
}

function checkCollision() {
    const currentHead = snake[0];
    if (!currentHead) return;
    const head = { x: currentHead.x, y: currentHead.y };

    if (head.x < 1 || head.x > gridSize || head.y < 1 || head.y > gridSize) {
        resetGame();
    }

    for (let i = 1; i < snake.length; i++) {
        const segment = snake[i];
        if (!segment) continue;
        
        const segmentPosition = { x: segment.x, y: segment.y };

        if (head.x === segmentPosition.x && head.y === segmentPosition.y) {
            resetGame(); 
        }
    }
}

function handleKeyPress(event: KeyboardEvent) {
    if ((!gameStarted && event.code === 'Space') ||
        (!gameStarted && event.key === ' ')) {
        startGame();
    } else {
        switch (event.key) {
            case "ArrowUp":
                if (currectDirection !== "down") nextDirection = "up";
                break;
            case "ArrowDown":
                if (currectDirection !== "up") nextDirection = "down";
                break;
            case "ArrowLeft":
                if (currectDirection !== "right") nextDirection = "left";
                break;
            case "ArrowRight":
                if (currectDirection !== "left") nextDirection = "right";
                break;
        }
    }
}

document.addEventListener("keydown", handleKeyPress);

function increaseSpeed() {
    if (gameSpeedDelay > 150) {
        gameSpeedDelay -= 5;
    } else if (gameSpeedDelay > 100) {
        gameSpeedDelay -= 3;
    } else if (gameSpeedDelay > 50) {
        gameSpeedDelay -= 2;
    } else if (gameSpeedDelay > 25) {
        gameSpeedDelay -= 1;
    }
}

function updateScore() {
    const currentScore = snake.length - 1;
    score.textContent = currentScore.toString().padStart(3, '0');
}

function updateHighScore() {
    const currentScore = snake.length - 1;
    if (currentScore > highScore) {
        highScore = currentScore;
        highScoreText.textContent = highScore.toString().padStart(3, '0');
    }
    highScoreText.style.display = "block";
}