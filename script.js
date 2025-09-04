// ===================== PUZZLES =====================
const puzzles = {
  easy: [
    [5,3,0,0,7,0,0,0,0],
    [6,0,0,1,9,5,0,0,0],
    [0,9,8,0,0,0,0,6,0],
    [8,0,0,0,6,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,1,9,0,0,5],
    [0,0,0,0,8,0,0,7,9]
  ],
  medium: [
    [0,0,0,0,6,0,0,0,0],
    [0,0,0,1,0,0,0,9,0],
    [0,0,8,0,0,0,0,6,0],
    [8,0,0,0,0,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,0,9,0,0,5],
    [0,0,0,0,8,0,0,7,0]
  ],
  hard: [
    [0,0,0,0,0,0,0,0,0],
    [0,0,0,1,0,0,0,0,0],
    [0,9,0,0,0,0,0,6,0],
    [8,0,0,0,0,0,0,0,3],
    [4,0,0,8,0,3,0,0,1],
    [7,0,0,0,2,0,0,0,6],
    [0,6,0,0,0,0,2,8,0],
    [0,0,0,4,0,9,0,0,5],
    [0,0,0,0,8,0,0,7,0]
  ]
};

// ===================== GLOBAL VARIABLES =====================
let currentPuzzle = puzzles.easy;
let solutionBoard = []; // solved puzzle
let boardInputs = []; // references to input elements
let selectedNumber = null;
let timerInterval;
let timeElapsed = 0;
let score = 0;

// ===================== CREATE BOARD =====================
function createBoard(puzzle) {
  const board = document.getElementById("sudoku-board");
  board.innerHTML = "";
  boardInputs = [];

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const input = document.createElement("input");
      input.type = "text";
      input.maxLength = 1;

      if (puzzle[row][col] !== 0) {
        input.value = puzzle[row][col];
        input.disabled = true;
      }

      // Click cell to deploy selected number
      input.addEventListener("click", () => {
        if (input.disabled || selectedNumber === null) return;
        input.value = selectedNumber;
        updateHighlightsAndConflicts();
      });

      board.appendChild(input);
      boardInputs.push(input);
    }
  }

  // Solve internally for solution
  solutionBoard = JSON.parse(JSON.stringify(puzzle));
  solveSudoku(solutionBoard);

  resetTimer();
}

// ===================== DIFFICULTY CHANGE =====================
function changeDifficulty(level) {
  currentPuzzle = puzzles[level];
  createBoard(currentPuzzle);
  score = 0;
  document.getElementById("score").textContent = `⭐ Score: ${score}`;
}

// ===================== TIMER =====================
function startTimer() {
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    timeElapsed++;
    document.getElementById("timer").textContent = `⏱ Time: ${timeElapsed}s`;
  }, 1000);
}

function resetTimer() {
  clearInterval(timerInterval);
  timeElapsed = 0;
  document.getElementById("timer").textContent = "⏱ Time: 0s";
  startTimer();
}

// ===================== SCORE =====================
function updateScore(points) {
  score += points;
  document.getElementById("score").textContent = `⭐ Score: ${score}`;
}

// ===================== VALIDATE NUMBER =====================
function isValid(board, row, col, num) {
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num || board[x][col] === num) return false;
  }
  const startRow = row - (row % 3), startCol = col - (col % 3);
  for (let i = 0; i < 3; i++) {
    for (let j = 0; j < 3; j++) {
      if (board[startRow + i][startCol + j] === num) return false;
    }
  }
  return true;
}

// ===================== SOLVE SUDOKU =====================
function solveSudoku(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solveSudoku(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// ===================== SOLVE BUTTON =====================
function solvePuzzle() {
  boardInputs.forEach((cell, idx) => {
    const row = Math.floor(idx / 9);
    const col = idx % 9;
    cell.value = solutionBoard[row][col];
  });
  clearInterval(timerInterval);
  alert("Puzzle solved!");
  updateHighlightsAndConflicts();
}

// ===================== CHECK SOLUTION =====================
function checkSolution() {
  let correct = true;
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 9; j++) {
      const val = parseInt(boardInputs[i*9 + j].value) || 0;
      if (val !== solutionBoard[i][j]) correct = false;
    }
  }

  if (correct) {
    clearInterval(timerInterval);
    alert(`🎉 Congrats! You solved it in ${timeElapsed}s`);
    updateScore(1000 - timeElapsed);
  } else {
    alert("❌ Wrong or incomplete solution");
    updateScore(-50);
  }
}

// ===================== RESET GAME =====================
function resetGame() {
  createBoard(currentPuzzle);
  score = 0;
  document.getElementById("score").textContent = `⭐ Score: ${score}`;
}

// ===================== NUMBER PALETTE =====================
const paletteBtns = document.querySelectorAll(".num-btn");
paletteBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    paletteBtns.forEach(b => b.classList.remove("selected"));
    btn.classList.add("selected");
    selectedNumber = parseInt(btn.dataset.num);
    updateHighlightsAndConflicts();
  });
});

// ===================== HIGHLIGHT & CONFLICTS =====================
function updateHighlightsAndConflicts() {
  boardInputs.forEach(cell => cell.classList.remove("highlight", "conflict"));

  // Highlight same numbers
  if (selectedNumber !== null) {
    boardInputs.forEach(cell => {
      if (parseInt(cell.value) === selectedNumber) {
        cell.classList.add("highlight");
      }
    });
  }

  // Conflict detection
  const boardArr = [];
  for (let i = 0; i < 9; i++) {
    boardArr[i] = [];
    for (let j = 0; j < 9; j++) {
      boardArr[i][j] = parseInt(boardInputs[i*9 + j].value) || 0;
    }
  }

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const val = boardArr[row][col];
      if (val === 0) continue;

      // Row conflicts
      for (let c = 0; c < 9; c++) {
        if (c !== col && boardArr[row][c] === val) {
          boardInputs[row*9 + col].classList.add("conflict");
          boardInputs[row*9 + c].classList.add("conflict");
        }
      }

      // Column conflicts
      for (let r = 0; r < 9; r++) {
        if (r !== row && boardArr[r][col] === val) {
          boardInputs[row*9 + col].classList.add("conflict");
          boardInputs[r*9 + col].classList.add("conflict");
        }
      }

      // Box conflicts
      const startRow = row - (row % 3), startCol = col - (col % 3);
      for (let r = startRow; r < startRow + 3; r++) {
        for (let c = startCol; c < startCol + 3; c++) {
          if ((r !== row || c !== col) && boardArr[r][c] === val) {
            boardInputs[row*9 + col].classList.add("conflict");
            boardInputs[r*9 + c].classList.add("conflict");
          }
        }
      }
    }
  }
}

// ===================== INITIALIZE =====================
window.onload = () => createBoard(currentPuzzle);

function createBoard(puzzle) {
  const board = document.getElementById("sudoku-board");
  board.innerHTML = "";
  boardInputs = [];

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const input = document.createElement("input");
      input.readOnly = true;

      if (puzzle[row][col] !== 0) {
        input.value = puzzle[row][col];
        input.disabled = true;
      }

      // Click cell to deploy selected number
      input.addEventListener("click", () => {
        if (input.disabled || selectedNumber === null) return;
        input.value = selectedNumber;
        updateHighlightsAndConflicts();
      });

      // Double-click to remove number
      input.addEventListener("dblclick", () => {
        if (input.disabled) return;
        input.value = "";
        updateHighlightsAndConflicts();
      });

      board.appendChild(input);
      boardInputs.push(input);
    }
  }

  // Solve internally for solution
  solutionBoard = JSON.parse(JSON.stringify(puzzle));
  solveSudoku(solutionBoard);

  resetTimer();
}

window.onload = () => {
  createBoard(currentPuzzle);

  const modal = document.getElementById("instructions-modal");
  const startBtn = document.getElementById("start-game-btn");

  // Show modal at the beginning
  modal.style.display = "flex";

  // Close modal when start button clicked
  startBtn.addEventListener("click", () => {
    modal.style.display = "none";
    startTimer(); // start the game timer
  });
};
