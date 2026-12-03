/**
 * Sudoku: parse text board -> 2D array, solve, render result.
 *
 * Accepted input: any text that contains exactly 81 cells, read left-to-right,
 * top-to-bottom. Digits 1-9 are givens; "." or "0" are empty cells.
 * Every other character ("+", "-", "|", spaces, newlines) is ignored, so the
 * boxed format, a plain 9x9 grid or a single 81-char string all work.
 */

/** Convert text board to a 9x9 number array (0 = empty). */
function parseSudoku(text) {
  const cells = (text.match(/[0-9.]/g) || []).map((c) => (c === "." ? 0 : Number(c)));
  if (cells.length !== 81) {
    throw new Error(`Expected 81 cells but found ${cells.length}.`);
  }
  const grid = [];
  for (let r = 0; r < 9; r++) grid.push(cells.slice(r * 9, r * 9 + 9));
  return grid;
}

const boxOf = (r, c) => Math.floor(r / 3) * 3 + Math.floor(c / 3);
const ALL = 0x3fe; // bits 1..9

/**
 * Solve with backtracking + bitmasks, always filling the empty cell with the
 * fewest candidates first (MRV). Returns a new solved grid, or null.
 */
function solveSudoku(input) {
  const grid = input.map((row) => row.slice());
  const rows = new Array(9).fill(0);
  const cols = new Array(9).fill(0);
  const boxes = new Array(9).fill(0);
  const empties = [];

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const v = grid[r][c];
      if (v === 0) {
        empties.push([r, c]);
        continue;
      }
      const bit = 1 << v;
      const b = boxOf(r, c);
      if (rows[r] & bit || cols[c] & bit || boxes[b] & bit) {
        throw new Error(`Invalid puzzle: duplicate ${v} at row ${r + 1}, column ${c + 1}.`);
      }
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
    }
  }

  const popcount = (x) => {
    let n = 0;
    while (x) {
      x &= x - 1;
      n++;
    }
    return n;
  };

  function search(remaining) {
    if (remaining === 0) return true;

    // Pick the empty cell with the fewest candidates.
    let best = -1;
    let bestMask = 0;
    let bestCount = 10;
    for (let i = 0; i < remaining; i++) {
      const [r, c] = empties[i];
      const mask = ALL & ~(rows[r] | cols[c] | boxes[boxOf(r, c)]);
      const n = popcount(mask);
      if (n < bestCount) {
        best = i;
        bestMask = mask;
        bestCount = n;
        if (n <= 1) break;
      }
    }
    if (bestCount === 0) return false;

    // Move chosen cell to the end of the active range.
    const last = remaining - 1;
    [empties[best], empties[last]] = [empties[last], empties[best]];
    const [r, c] = empties[last];
    const b = boxOf(r, c);

    for (let v = 1; v <= 9; v++) {
      const bit = 1 << v;
      if (!(bestMask & bit)) continue;
      grid[r][c] = v;
      rows[r] |= bit;
      cols[c] |= bit;
      boxes[b] |= bit;
      if (search(last)) return true;
      rows[r] &= ~bit;
      cols[c] &= ~bit;
      boxes[b] &= ~bit;
    }
    grid[r][c] = 0;
    [empties[best], empties[last]] = [empties[last], empties[best]];
    return false;
  }

  return search(empties.length) ? grid : null;
}

/** Format grid back to the boxed text format. */
function formatSudoku(grid) {
  const sep = "+-------+-------+-------+";
  const lines = [sep];
  grid.forEach((row, r) => {
    const parts = [0, 3, 6].map((i) =>
      row.slice(i, i + 3).map((v) => (v === 0 ? "." : v)).join(" ")
    );
    lines.push(`| ${parts.join(" | ")} |`);
    if (r % 3 === 2) lines.push(sep);
  });
  return lines.join("\n");
}

/** Format grid as a JS/JSON-style 2D array, one row per line. */
function formatArray(grid) {
  return "[\n" + grid.map((row) => `  [${row.join(",")}]`).join(",\n") + "\n]";
}

function runSudoku() {
  const input = document.getElementById("sudoku-input").value;
  const arrayOut = document.getElementById("sudoku-array");
  const resultOut = document.getElementById("sudoku-result");
  const status = document.getElementById("sudoku-status");

  arrayOut.value = "";
  resultOut.value = "";
  status.className = "";
  status.textContent = "";

  try {
    const grid = parseSudoku(input);
    arrayOut.value = formatArray(grid);

    const start = performance.now();
    const solved = solveSudoku(grid);
    const ms = (performance.now() - start).toFixed(1);

    if (!solved) {
      status.className = "text-danger";
      status.textContent = "This puzzle has no solution.";
      return;
    }
    resultOut.value = formatSudoku(solved) + "\n\n" + formatArray(solved);
    status.className = "text-success";
    status.textContent = `Solved in ${ms} ms.`;
  } catch (e) {
    status.className = "text-danger";
    status.textContent = e.message;
  }
}

window.parseSudoku = parseSudoku;
window.solveSudoku = solveSudoku;
window.runSudoku = runSudoku;
