const board = document.getElementById("game-board");
const boardCells = [];

if (board) {
  const grid = document.createDocumentFragment();

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const cell = document.createElement("div");

      cell.className = "board__cell";
      cell.dataset.row = row;
      cell.dataset.column = column;
      boardCells.push(cell);
      grid.append(cell);
    }
  }

  board.prepend(grid);
}

function startGame() {
  boardCells.forEach((cell) => {
    cell.textContent = "";
    delete cell.dataset.value;
  });

  const freeCells = [...boardCells];

  for (let tile = 0; tile < 2 && freeCells.length > 0; tile += 1) {
    const randomIndex = Math.floor(Math.random() * freeCells.length);
    const cell = freeCells.splice(randomIndex, 1)[0];

    cell.dataset.value = "2";
    cell.textContent = "2";
  }
}

startGame();

const arrowKeys = ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"];

document.addEventListener("keydown", (event) => {
  if (arrowKeys.includes(event.key)) {
    console.log("Arrow key event:", event);
  }
});

