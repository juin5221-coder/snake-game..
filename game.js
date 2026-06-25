const canvas = document.getElementById("board");
const ctx = canvas.getContext("2d");
const scoreEl = document.getElementById("score");
const bestEl = document.getElementById("best");
const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlayTitle");
const overlayText = document.getElementById("overlayText");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const restartBtn = document.getElementById("restartBtn");

const gridSize = 24;
const tileCount = canvas.width / gridSize;
const directions = {
  ArrowUp: { x: 0, y: -1 },
  KeyW: { x: 0, y: -1 },
  ArrowDown: { x: 0, y: 1 },
  KeyS: { x: 0, y: 1 },
  ArrowLeft: { x: -1, y: 0 },
  KeyA: { x: -1, y: 0 },
  ArrowRight: { x: 1, y: 0 },
  KeyD: { x: 1, y: 0 },
};

let snake;
let food;
let direction;
let nextDirection;
let score;
let best = Number(localStorage.getItem("snake-best") || 0);
let speed;
let timer = null;
let state = "ready";

function resetGame() {
  snake = [
    { x: 12, y: 12 },
    { x: 11, y: 12 },
    { x: 10, y: 12 },
  ];
  direction = { x: 1, y: 0 };
  nextDirection = { x: 1, y: 0 };
  score = 0;
  speed = 145;
  food = makeFood();
  state = "ready";
  updateScore();
  showOverlay("\u51c6\u5907\u5f00\u59cb", "\u6309\u7a7a\u683c\u6216\u70b9\u51fb\u5f00\u59cb");
  draw();
}

function startGame() {
  if (state === "playing") return;
  state = "playing";
  hideOverlay();
  runLoop();
}

function pauseGame() {
  if (state !== "playing") return;
  state = "paused";
  clearTimeout(timer);
  showOverlay("\u5df2\u6682\u505c", "\u6309\u7a7a\u683c\u7ee7\u7eed");
}

function restartGame() {
  clearTimeout(timer);
  resetGame();
  startGame();
}

function runLoop() {
  clearTimeout(timer);
  if (state !== "playing") return;
  timer = setTimeout(() => {
    step();
    draw();
    runLoop();
  }, speed);
}

function step() {
  direction = nextDirection;
  const head = snake[0];
  const nextHead = {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };

  if (hitWall(nextHead) || hitSnake(nextHead)) {
    endGame();
    return;
  }

  snake.unshift(nextHead);

  if (nextHead.x === food.x && nextHead.y === food.y) {
    score += 10;
    speed = Math.max(72, speed - 4);
    food = makeFood();
    updateScore();
  } else {
    snake.pop();
  }
}

function endGame() {
  clearTimeout(timer);
  state = "ended";
  best = Math.max(best, score);
  localStorage.setItem("snake-best", String(best));
  updateScore();
  draw();
  showOverlay("\u6e38\u620f\u7ed3\u675f", "\u6309\u7a7a\u683c\u6216\u70b9\u51fb\u91cd\u5f00");
}

function makeFood() {
  let item;
  do {
    item = {
      x: Math.floor(Math.random() * tileCount),
      y: Math.floor(Math.random() * tileCount),
    };
  } while (snake?.some((part) => part.x === item.x && part.y === item.y));
  return item;
}

function hitWall(point) {
  return point.x < 0 || point.y < 0 || point.x >= tileCount || point.y >= tileCount;
}

function hitSnake(point) {
  return snake.some((part) => part.x === point.x && part.y === point.y);
}

function setDirection(next) {
  if (state === "ended") return;
  const isReverse = next.x + direction.x === 0 && next.y + direction.y === 0;
  if (!isReverse) nextDirection = next;
}

function updateScore() {
  scoreEl.textContent = score;
  bestEl.textContent = best;
}

function showOverlay(title, text) {
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlay.classList.remove("hidden");
}

function hideOverlay() {
  overlay.classList.add("hidden");
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawBoard();
  drawFood();
  snake.forEach((part, index) => drawSnakePart(part, index));
}

function drawBoard() {
  ctx.fillStyle = "#11171a";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "rgba(255,255,255,0.035)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= tileCount; i += 1) {
    const pos = i * gridSize + 0.5;
    ctx.beginPath();
    ctx.moveTo(pos, 0);
    ctx.lineTo(pos, canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, pos);
    ctx.lineTo(canvas.width, pos);
    ctx.stroke();
  }
}

function drawFood() {
  const centerX = food.x * gridSize + gridSize / 2;
  const centerY = food.y * gridSize + gridSize / 2;
  ctx.fillStyle = "#f05f5f";
  ctx.beginPath();
  ctx.arc(centerX, centerY, gridSize * 0.34, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f2c94c";
  ctx.beginPath();
  ctx.arc(centerX - 3, centerY - 4, gridSize * 0.12, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnakePart(part, index) {
  const inset = index === 0 ? 3 : 4;
  const x = part.x * gridSize + inset;
  const y = part.y * gridSize + inset;
  const size = gridSize - inset * 2;

  ctx.fillStyle = index === 0 ? "#72d06a" : "#4ead67";
  roundRect(ctx, x, y, size, size, 6);
  ctx.fill();

  if (index === 0) {
    ctx.fillStyle = "#101317";
    const eyeOffsetX = direction.x === 0 ? 5 : direction.x > 0 ? 11 : 5;
    const eyeOffsetY = direction.y === 0 ? 5 : direction.y > 0 ? 11 : 5;
    ctx.beginPath();
    ctx.arc(x + eyeOffsetX, y + eyeOffsetY, 2, 0, Math.PI * 2);
    ctx.arc(x + size - eyeOffsetX, y + size - eyeOffsetY, 2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

document.addEventListener("keydown", (event) => {
  if (directions[event.code]) {
    event.preventDefault();
    setDirection(directions[event.code]);
    if (state === "ready") startGame();
  }

  if (event.code === "Space") {
    event.preventDefault();
    if (state === "playing") pauseGame();
    else if (state === "ended") restartGame();
    else startGame();
  }
});

startBtn.addEventListener("click", startGame);
pauseBtn.addEventListener("click", () => {
  if (state === "playing") pauseGame();
  else startGame();
});
restartBtn.addEventListener("click", restartGame);
overlay.addEventListener("click", () => {
  if (state === "ended") restartGame();
  else startGame();
});

document.querySelectorAll("[data-dir]").forEach((button) => {
  button.addEventListener("click", () => {
    const map = {
      up: directions.ArrowUp,
      down: directions.ArrowDown,
      left: directions.ArrowLeft,
      right: directions.ArrowRight,
    };
    setDirection(map[button.dataset.dir]);
    if (state === "ready") startGame();
  });
});

resetGame();
