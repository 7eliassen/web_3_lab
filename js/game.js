const board = document.getElementById("game-board");

if (board) {
  const cells = document.createDocumentFragment();

  for (let row = 0; row < 4; row += 1) {
    for (let column = 0; column < 4; column += 1) {
      const cell = document.createElement("div");

      cell.className = "board__cell";
      cell.dataset.row = row;
      cell.dataset.column = column;
      cells.append(cell);
    }
  }

  board.prepend(cells);
}
