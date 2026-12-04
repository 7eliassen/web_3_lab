const board = document.getElementById("game-board");
const scoreDisplay = document.getElementById("score");
const newGameButton = document.getElementById("new-game");
const undoButton = document.getElementById("undo-move");
const gameOverModal = document.querySelector(".game-over");
const restartButton = document.querySelector(".game-over__button--secondary");
const recordForm = document.getElementById("record-form");
const recordButton = recordForm.querySelector("button[type='submit']");
const playerName = document.getElementById("player-name");
const gameOverMessage = document.querySelector(".game-over__message");
const boardCells = [];
let gameMatrix = [];
let score = 0;
let previousMove = null;
let gameOver = false;
let recordSaved = false;

if (board) {
  const grid = document.createDocumentFragment();

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const cell = document.createElement("div");
      cell.className = "board__cell";
      boardCells.push(cell);
      grid.append(cell);
    }
  }

  board.prepend(grid);
}

function addTile(value) {
  const emptyCells = [];

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      if (gameMatrix[row][column] === 0) emptyCells.push([row, column]);
    }
  }

  if (emptyCells.length === 0) return;

  const [row, column] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  gameMatrix[row][column] = value;
}

function updateBoard() {
  boardCells.forEach((cell, index) => {
    const row = Math.floor(index / 4);
    const column = index % 4;
    const value = gameMatrix[row][column];
    const progress = value ? Math.min(Math.log2(value / 2) / 10, 1) : 0;
    const channel = Math.round(219 * (1 - progress));

    cell.textContent = value || "";
    cell.style.backgroundColor = value ? `rgb(255, ${channel}, ${channel})` : "";
  });
}

function saveGame() {
  localStorage.setItem("2048-game", JSON.stringify({ gameMatrix, score, previousMove, recordSaved }));
}

function loadGame() {
  const game = JSON.parse(localStorage.getItem("2048-game"));
  if (!game) return false;

  gameMatrix = game.gameMatrix;
  score = game.score;
  previousMove = game.previousMove || null;
  recordSaved = game.recordSaved || false;
  undoButton.disabled = !previousMove;
  return true;
}

function startGame() {
  gameMatrix = Array.from({ length: 4 }, () => Array(4).fill(0));
  score = 0;
  previousMove = null;
  gameOver = false;
  recordSaved = false;
  gameOverModal.classList.remove("game-over--visible");
  recordForm.hidden = false;
  recordButton.disabled = false;
  playerName.value = "";
  undoButton.disabled = true;
  scoreDisplay.textContent = score;
  const tilesCount = Math.floor(Math.random() * 3) + 1;
  for (let i = 0; i < tilesCount; i += 1) {
    addTile(Math.random() < 0.9 ? 2 : 4);
  }
  updateBoard();
}

function hasMoves() {
  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      if (gameMatrix[row][column] === 0) return true;
      if (column < 3 && gameMatrix[row][column] === gameMatrix[row][column + 1]) return true;
      if (row < 3 && gameMatrix[row][column] === gameMatrix[row + 1][column]) return true;
    }
  }

  return false;
}

function checkGameOver() {
  if (hasMoves()) return;

  gameOver = true;
  undoButton.disabled = true;
  gameOverMessage.textContent = recordSaved ? "Ваш рекорд сохранен" : "Игра окончена";
  recordForm.hidden = recordSaved;
  recordButton.disabled = recordSaved;
  gameOverModal.classList.add("game-over--visible");
}

function saveRecord(name) {
  const records = JSON.parse(localStorage.getItem("2048-records") || "[]");
  records.push({ name, score, date: new Date().toLocaleDateString("ru-RU") });
  records.sort((a, b) => b.score - a.score);
  localStorage.setItem("2048-records", JSON.stringify(records.slice(0, 10)));
}

recordForm.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!gameOver || recordSaved) return;

  saveRecord(playerName.value.trim());
  recordSaved = true;
  recordButton.disabled = true;
  recordForm.hidden = true;
  gameOverMessage.textContent = "Ваш рекорд сохранен";
  saveGame();
});

function moveLine(line) {
  const tiles = line.filter((value) => value !== 0);
  const result = [];
  let points = 0;

  for (let i = 0; i < tiles.length; i += 1) {
    if (tiles[i] === tiles[i + 1]) {
      const mergedTile = tiles[i] * 2;
      result.push(mergedTile);
      points += mergedTile;
      i += 1;
    } else {
      result.push(tiles[i]);
    }
  }

  while (result.length < 4) result.push(0);
  return { result, points };
}

function move(direction) {
  if (gameOver) return;

  const nextMatrix = gameMatrix.map((row) => row.slice());
  let points = 0;

  for (let line = 0; line < 4; line += 1) {
    const values = [];

    for (let i = 0; i < 4; i += 1) {
      if (direction === "left") values.push(gameMatrix[line][i]);
      if (direction === "right") values.push(gameMatrix[line][3 - i]);
      if (direction === "up") values.push(gameMatrix[i][line]);
      if (direction === "down") values.push(gameMatrix[3 - i][line]);
    }

    const lineMove = moveLine(values);
    points += lineMove.points;

    for (let i = 0; i < 4; i += 1) {
      if (direction === "left") nextMatrix[line][i] = lineMove.result[i];
      if (direction === "right") nextMatrix[line][3 - i] = lineMove.result[i];
      if (direction === "up") nextMatrix[i][line] = lineMove.result[i];
      if (direction === "down") nextMatrix[3 - i][line] = lineMove.result[i];
    }
  }

  if (JSON.stringify(nextMatrix) === JSON.stringify(gameMatrix)) return;

  previousMove = { gameMatrix: gameMatrix.map((row) => row.slice()), score };
  undoButton.disabled = false;
  gameMatrix = nextMatrix;
  score += points;
  scoreDisplay.textContent = score;
  addTile(Math.random() < 0.9 ? 2 : 4);
  updateBoard();
  checkGameOver();
  saveGame();
}

function undoMove() {
  if (!previousMove || gameOver) return;

  gameMatrix = previousMove.gameMatrix;
  score = previousMove.score;
  previousMove = null;
  undoButton.disabled = true;
  scoreDisplay.textContent = score;
  updateBoard();
  saveGame();
}

if (loadGame()) {
  scoreDisplay.textContent = score;
  updateBoard();
  checkGameOver();
} else {
  startGame();
}

function newGame() {
  localStorage.removeItem("2048-game");
  startGame();
}

newGameButton.addEventListener("click", newGame);
restartButton.addEventListener("click", newGame);

undoButton.addEventListener("click", undoMove);

const directions = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

document.addEventListener("keydown", (event) => {
  if (!directions[event.key]) return;

  event.preventDefault();
  move(directions[event.key]);
});
