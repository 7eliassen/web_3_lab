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
let isAnimating = false;
let animationTimer;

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

function getEmptyCells() {
  const emptyCells = [];

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      if (gameMatrix[row][column] === 0) emptyCells.push([row, column]);
    }
  }

  return emptyCells;
}

function addTile(value) {
  const emptyCells = getEmptyCells();
  if (emptyCells.length === 0) return;

  const [row, column] = emptyCells[Math.floor(Math.random() * emptyCells.length)];
  gameMatrix[row][column] = value;
  return row * 4 + column;
}

function addRandomTiles() {
  const count = Math.min(getEmptyCells().length, Math.floor(Math.random() * 2) + 1);
  const addedTiles = [];

  for (let i = 0; i < count; i += 1) {
    addedTiles.push(addTile(Math.random() < 0.9 ? 2 : 4));
  }

  return addedTiles;
}

function updateCell(index, moves = []) {
  const cell = boardCells[index];
  const row = Math.floor(index / 4);
  const column = index % 4;
  const value = gameMatrix[row][column];
  const progress = value ? Math.min(Math.log2(value / 2) / 10, 1) : 0;
  const channel = Math.round(219 * (1 - progress));
  cell.replaceChildren();
  cell.style.backgroundColor = "";

  if (!value) return;

  const tile = document.createElement("div");
  tile.className = "board__tile";
  tile.textContent = value;
  tile.style.backgroundColor = `rgb(255, ${channel}, ${channel})`;
  cell.append(tile);

  const move = moves.find((item) => item.to === index);
  if (move) {
    const from = move.from.map((position) => boardCells[position].getBoundingClientRect());
    const to = cell.getBoundingClientRect();
    const x = from.reduce((sum, rect) => sum + rect.left + rect.width / 2, 0) / from.length - to.left - to.width / 2;
    const y = from.reduce((sum, rect) => sum + rect.top + rect.height / 2, 0) / from.length - to.top - to.height / 2;

    tile.animate(
      [{ transform: `translate(${x}px, ${y}px)` }, { transform: "translate(0, 0)" }],
      { duration: 180, easing: "ease-out" },
    );
  }
}

function updateBoard(moves = []) {
  boardCells.forEach((_, index) => updateCell(index, moves));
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
  clearTimeout(animationTimer);
  isAnimating = false;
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
  saveGame();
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
  const tiles = line.map((value, index) => ({ value, index })).filter((tile) => tile.value);
  const result = [];
  const sources = [];
  let points = 0;

  tiles.forEach((tile) => {
    result.push(tile.value);
    sources.push([tile.index]);

    while (result.length > 1 && result[result.length - 1] === result[result.length - 2]) {
      const mergedTile = result.pop() * 2;
      result.pop();
      const currentSources = sources.pop();
      const previousSources = sources.pop();

      result.push(mergedTile);
      sources.push(previousSources.concat(currentSources));
      points += mergedTile;
    }
  });

  while (result.length < 4) result.push(0);
  return { result, sources, points };
}

function cellIndex(direction, line, index) {
  if (direction === "left") return line * 4 + index;
  if (direction === "right") return line * 4 + 3 - index;
  if (direction === "up") return index * 4 + line;
  return (3 - index) * 4 + line;
}

function move(direction) {
  if (gameOver || isAnimating) return;

  const nextMatrix = gameMatrix.map((row) => row.slice());
  const moves = [];
  let points = 0;

  for (let line = 0; line < 4; line += 1) {
    const values = [];

    for (let i = 0; i < 4; i += 1) {
      const position = cellIndex(direction, line, i);
      values.push(gameMatrix[Math.floor(position / 4)][position % 4]);
    }

    const lineMove = moveLine(values);
    points += lineMove.points;

    for (let i = 0; i < 4; i += 1) {
      const position = cellIndex(direction, line, i);
      const row = Math.floor(position / 4);
      const column = position % 4;
      nextMatrix[row][column] = lineMove.result[i];

      if (lineMove.result[i]) {
        moves.push({
          from: lineMove.sources[i].map((source) => cellIndex(direction, line, source)),
          to: position,
        });
      }
    }
  }

  if (JSON.stringify(nextMatrix) === JSON.stringify(gameMatrix)) return;

  previousMove = { gameMatrix: gameMatrix.map((row) => row.slice()), score };
  gameMatrix = nextMatrix;
  score += points;
  scoreDisplay.textContent = score;
  isAnimating = true;
  undoButton.disabled = true;
  updateBoard(moves);

  animationTimer = setTimeout(() => {
    addRandomTiles().forEach((index) => updateCell(index));
    checkGameOver();
    saveGame();
    isAnimating = false;
    undoButton.disabled = gameOver;
  }, 200);
}

function undoMove() {
  if (!previousMove || gameOver || isAnimating) return;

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

let swipeStart;

board.addEventListener("pointerdown", (event) => {
  if (event.pointerType !== "touch") return;
  swipeStart = [event.clientX, event.clientY];
});

board.addEventListener("pointerup", (event) => {
  if (!swipeStart) return;

  const dx = event.clientX - swipeStart[0];
  const dy = event.clientY - swipeStart[1];
  swipeStart = null;

  if (Math.max(Math.abs(dx), Math.abs(dy)) < 30) return;
  move(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
});

board.addEventListener("pointercancel", () => {
  swipeStart = null;
});
