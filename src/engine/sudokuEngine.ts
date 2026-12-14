import { Difficulty, DIFFICULTY_META, SmartHint } from '../types/sudoku';

export const GRID_SIZE = 9;
export const BOX_SIZE = 3;
export const TOTAL_CELLS = 81;

export function rowOf(index: number): number {
  return Math.floor(index / 9);
}

export function colOf(index: number): number {
  return index % 9;
}

export function boxOf(index: number): number {
  return Math.floor(rowOf(index) / 3) * 3 + Math.floor(colOf(index) / 3);
}

export function getRowIndices(row: number): number[] {
  const res: number[] = [];
  for (let c = 0; c < 9; c++) res.push(row * 9 + c);
  return res;
}

export function getColIndices(col: number): number[] {
  const res: number[] = [];
  for (let r = 0; r < 9; r++) res.push(r * 9 + col);
  return res;
}

export function getBoxIndices(box: number): number[] {
  const br = Math.floor(box / 3) * 3;
  const bc = (box % 3) * 3;
  const res: number[] = [];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      res.push((br + r) * 9 + (bc + c));
    }
  }
  return res;
}

export function getPeerIndices(index: number): number[] {
  const r = rowOf(index);
  const c = colOf(index);
  const b = boxOf(index);
  const set = new Set<number>([
    ...getRowIndices(r),
    ...getColIndices(c),
    ...getBoxIndices(b),
  ]);
  set.delete(index);
  return Array.from(set);
}

const PEERS_CACHE: number[][] = Array.from({ length: 81 }, (_, i) =>
  getPeerIndices(i)
);

function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function createRng(seed?: string): () => number {
  if (!seed) {
    return () => Math.random();
  }
  let a = hashString(seed) || 1;
  return function () {
    let t = (a += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getCandidates(board: number[], index: number): number[] {
  if (board[index] !== 0) return [];
  let usedMask = 0;
  const peers = PEERS_CACHE[index];
  for (let i = 0; i < peers.length; i++) {
    const val = board[peers[i]];
    if (val !== 0) usedMask |= 1 << val;
  }
  const candidates: number[] = [];
  for (let d = 1; d <= 9; d++) {
    if ((usedMask & (1 << d)) === 0) candidates.push(d);
  }
  return candidates;
}

export function hasConflicts(board: number[]): Set<number> {
  const conflicts = new Set<number>();
  for (let i = 0; i < 81; i++) {
    const val = board[i];
    if (val === 0) continue;
    const peers = PEERS_CACHE[i];
    for (let p = 0; p < peers.length; p++) {
      if (board[peers[p]] === val) {
        conflicts.add(i);
        conflicts.add(peers[p]);
      }
    }
  }
  return conflicts;
}

export function isBoardValid(board: number[]): boolean {
  return hasConflicts(board).size === 0;
}

export function solveSudoku(
  inputBoard: number[],
  rng: () => number = Math.random
): number[] | null {
  if (!isBoardValid(inputBoard)) return null;
  const board = [...inputBoard];

  function backtrack(): boolean {
    let bestIdx = -1;
    let bestCands: number[] | null = null;

    for (let i = 0; i < 81; i++) {
      if (board[i] === 0) {
        const cands = getCandidates(board, i);
        if (cands.length === 0) return false;
        if (bestCands === null || cands.length < bestCands.length) {
          bestIdx = i;
          bestCands = cands;
          if (cands.length === 1) break;
        }
      }
    }

    if (bestIdx === -1) return true;
    const ordered = bestCands!.length > 1 ? shuffle(bestCands!, rng) : bestCands!;
    for (let k = 0; k < ordered.length; k++) {
      board[bestIdx] = ordered[k];
      if (backtrack()) return true;
      board[bestIdx] = 0;
    }
    return false;
  }

  return backtrack() ? board : null;
}

export function countSolutions(inputBoard: number[], limit = 2): number {
  if (!isBoardValid(inputBoard)) return 0;
  const board = [...inputBoard];
  let count = 0;

  function backtrack(): void {
    if (count >= limit) return;

    let bestIdx = -1;
    let bestCands: number[] | null = null;

    for (let i = 0; i < 81; i++) {
      if (board[i] === 0) {
        const cands = getCandidates(board, i);
        if (cands.length === 0) return;
        if (bestCands === null || cands.length < bestCands.length) {
          bestIdx = i;
          bestCands = cands;
          if (cands.length === 1) break;
        }
      }
    }

    if (bestIdx === -1) {
      count++;
      return;
    }

    for (let k = 0; k < bestCands!.length; k++) {
      board[bestIdx] = bestCands![k];
      backtrack();
      board[bestIdx] = 0;
      if (count >= limit) return;
    }
  }

  backtrack();
  return count;
}

export function generatePuzzle(
  difficulty: Difficulty,
  seed?: string
): { initialBoard: number[]; solution: number[] } {
  const rng = createRng(seed);
  const empty = new Array(81).fill(0);

  // Fill diagonal 3x3 boxes randomly first for super-fast generation
  for (let b = 0; b < 9; b += 4) {
    const digits = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
    const cells = getBoxIndices(b);
    for (let i = 0; i < 9; i++) {
      empty[cells[i]] = digits[i];
    }
  }

  const solution = solveSudoku(empty, rng)!;
  const puzzle = [...solution];

  const targetClues = DIFFICULTY_META[difficulty].cluesTarget;
  let currentClues = 81;

  // Symmetric pair removal first for aesthetic balance, then single removal for tight counts
  const halfIndices = shuffle(
    Array.from({ length: 41 }, (_, i) => i),
    rng
  );

  for (const idx of halfIndices) {
    if (currentClues <= targetClues) break;
    const mirror = 80 - idx;
    const backupA = puzzle[idx];
    const backupB = puzzle[mirror];
    if (backupA === 0) continue;

    if (idx === mirror) {
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[idx] = backupA;
      } else {
        currentClues -= 1;
      }
    } else if (currentClues - 2 >= targetClues - 1) {
      puzzle[idx] = 0;
      puzzle[mirror] = 0;
      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[idx] = backupA;
        puzzle[mirror] = backupB;
      } else {
        currentClues -= 2;
      }
    }
  }

  // If still above target clues, try individual cells
  if (currentClues > targetClues) {
    const allIndices = shuffle(
      Array.from({ length: 81 }, (_, i) => i),
      rng
    );
    for (const idx of allIndices) {
      if (currentClues <= targetClues) break;
      if (puzzle[idx] === 0) continue;
      const backup = puzzle[idx];
      puzzle[idx] = 0;
      if (countSolutions(puzzle, 2) !== 1) {
        puzzle[idx] = backup;
      } else {
        currentClues -= 1;
      }
    }
  }

  return { initialBoard: puzzle, solution };
}

export function getDailyDifficulty(dateStr: string): Difficulty {
  const date = new Date(dateStr + 'T12:00:00');
  const day = date.getDay(); // 0=Sun..6=Sat
  const schedule: Difficulty[] = [
    'dificil', // Sun
    'facil', // Mon
    'medio', // Tue
    'medio', // Wed
    'dificil', // Thu
    'especialista', // Fri
    'mestre', // Sat
  ];
  return schedule[day] || 'medio';
}

export function generateDailyPuzzle(dateStr: string): {
  initialBoard: number[];
  solution: number[];
  difficulty: Difficulty;
} {
  const difficulty = getDailyDifficulty(dateStr);
  const { initialBoard, solution } = generatePuzzle(
    difficulty,
    `sudoku-atelier-daily-${dateStr}`
  );
  return { initialBoard, solution, difficulty };
}

export function getCompletedUnits(board: number[]): {
  rows: number[];
  cols: number[];
  boxes: number[];
} {
  const rows: number[] = [];
  const cols: number[] = [];
  const boxes: number[] = [];

  for (let i = 0; i < 9; i++) {
    const rCells = getRowIndices(i);
    if (rCells.every((idx) => board[idx] !== 0) && new Set(rCells.map((idx) => board[idx])).size === 9) {
      rows.push(i);
    }
    const cCells = getColIndices(i);
    if (cCells.every((idx) => board[idx] !== 0) && new Set(cCells.map((idx) => board[idx])).size === 9) {
      cols.push(i);
    }
    const bCells = getBoxIndices(i);
    if (bCells.every((idx) => board[idx] !== 0) && new Set(bCells.map((idx) => board[idx])).size === 9) {
      boxes.push(i);
    }
  }

  return { rows, cols, boxes };
}

export function getDigitCounts(board: number[]): Record<number, number> {
  const counts: Record<number, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
    6: 0,
    7: 0,
    8: 0,
    9: 0,
  };
  for (let i = 0; i < 81; i++) {
    const v = board[i];
    if (v >= 1 && v <= 9) counts[v]++;
  }
  return counts;
}

export function computeAllCandidates(board: number[]): number[][] {
  return board.map((val, idx) => (val === 0 ? getCandidates(board, idx) : []));
}

function formatCellCoord(index: number): string {
  return `L${rowOf(index) + 1}·C${colOf(index) + 1}`;
}

export function findSmartHint(
  board: number[],
  solution: number[],
  selectedCell: number | null
): SmartHint | null {
  // 1. Check if there is any wrong digit currently placed by the player
  for (let i = 0; i < 81; i++) {
    if (board[i] !== 0 && board[i] !== solution[i]) {
      return {
        technique: 'CORRECTION',
        title: 'Correção Necessária',
        explanation: `O número ${board[i]} na célula ${formatCellCoord(i)} contradiz a solução única. Corrija para ${solution[i]} antes de continuar.`,
        targetIndex: i,
        value: solution[i],
        relatedIndices: PEERS_CACHE[i].filter((p) => board[p] !== 0),
      };
    }
  }

  // Build candidate map
  const candsMap = computeAllCandidates(board);

  // Helper to prioritize selectedCell if it matches
  const order = Array.from({ length: 81 }, (_, i) => i);
  if (selectedCell !== null && board[selectedCell] === 0) {
    const pos = order.indexOf(selectedCell);
    if (pos > -1) {
      order.splice(pos, 1);
      order.unshift(selectedCell);
    }
  }

  // 2. Naked Single
  for (const idx of order) {
    if (board[idx] === 0 && candsMap[idx].length === 1) {
      const val = candsMap[idx][0];
      const peersWithValues = PEERS_CACHE[idx].filter((p) => board[p] !== 0);
      return {
        technique: 'NAKED_SINGLE',
        title: 'Único Candidato (Naked Single)',
        explanation: `Na célula ${formatCellCoord(idx)}, todos os outros dígitos de 1 a 9 já aparecem na mesma linha, coluna ou bloco 3×3. Resta apenas o ${val}.`,
        targetIndex: idx,
        value: val,
        relatedIndices: peersWithValues,
      };
    }
  }

  // 3. Hidden Single in Boxes, Rows, and Columns
  const unitChecks: Array<{
    type: 'Bloco' | 'Linha' | 'Coluna';
    getCells: (u: number) => number[];
    label: (u: number) => string;
  }> = [
    { type: 'Bloco', getCells: getBoxIndices, label: (u) => `Bloco ${u + 1}` },
    { type: 'Linha', getCells: getRowIndices, label: (u) => `Linha ${u + 1}` },
    { type: 'Coluna', getCells: getColIndices, label: (u) => `Coluna ${u + 1}` },
  ];

  for (const check of unitChecks) {
    for (let u = 0; u < 9; u++) {
      const cells = check.getCells(u);
      for (let d = 1; d <= 9; d++) {
        if (cells.some((c) => board[c] === d)) continue;
        const possible = cells.filter(
          (c) => board[c] === 0 && candsMap[c].includes(d)
        );
        if (possible.length === 1) {
          const target = possible[0];
          return {
            technique: 'HIDDEN_SINGLE',
            title: `Único Oculto em ${check.type}`,
            explanation: `No ${check.label(u)}, o dígito ${d} não pode entrar em nenhuma outra célula vazia porque já está bloqueado pelas linhas/colunas cruzadas. Portanto, ${formatCellCoord(target)} deve ser ${d}.`,
            targetIndex: target,
            value: d,
            relatedIndices: cells.filter((c) => c !== target),
            unitLabel: check.label(u),
          };
        }
      }
    }
  }

  // 4. Pointing Pair / Box-Line Reduction that directly unlocks a placement
  for (let b = 0; b < 9; b++) {
    const boxCells = getBoxIndices(b);
    for (let d = 1; d <= 9; d++) {
      const possibleInBox = boxCells.filter(
        (c) => board[c] === 0 && candsMap[c].includes(d)
      );
      if (possibleInBox.length >= 2 && possibleInBox.length <= 3) {
        const sameRow = possibleInBox.every(
          (c) => rowOf(c) === rowOf(possibleInBox[0])
        );
        if (sameRow) {
          const r = rowOf(possibleInBox[0]);
          const rowCells = getRowIndices(r);
          const outside = rowCells.filter(
            (c) => boxOf(c) !== b && board[c] === 0 && candsMap[c].includes(d)
          );
          if (outside.length > 0) {
            // See if eliminating d from outside cells leaves a naked single
            for (const oc of outside) {
              const remaining = candsMap[oc].filter((x) => x !== d);
              if (remaining.length === 1) {
                return {
                  technique: 'POINTING_PAIR',
                  title: 'Par Apontador (Pointing Pair)',
                  explanation: `No Bloco ${b + 1}, o ${d} só pode ficar na Linha ${r + 1}. Isso elimina o ${d} das demais casas dessa linha, deixando apenas o ${remaining[0]} disponível em ${formatCellCoord(oc)}.`,
                  targetIndex: oc,
                  value: remaining[0],
                  relatedIndices: [...possibleInBox, ...rowCells],
                };
              }
            }
          }
        }
        const sameCol = possibleInBox.every(
          (c) => colOf(c) === colOf(possibleInBox[0])
        );
        if (sameCol) {
          const cIdx = colOf(possibleInBox[0]);
          const colCells = getColIndices(cIdx);
          const outside = colCells.filter(
            (c) => boxOf(c) !== b && board[c] === 0 && candsMap[c].includes(d)
          );
          if (outside.length > 0) {
            for (const oc of outside) {
              const remaining = candsMap[oc].filter((x) => x !== d);
              if (remaining.length === 1) {
                return {
                  technique: 'POINTING_PAIR',
                  title: 'Par Apontador (Pointing Pair)',
                  explanation: `No Bloco ${b + 1}, o ${d} está restrito à Coluna ${cIdx + 1}, bloqueando o ${d} no restante da coluna. Assim, ${formatCellCoord(oc)} só pode receber o ${remaining[0]}.`,
                  targetIndex: oc,
                  value: remaining[0],
                  relatedIndices: [...possibleInBox, ...colCells],
                };
              }
            }
          }
        }
      }
    }
  }

  // 5. Strategic fallback: pick the empty cell with fewest candidates (or selected cell)
  let bestTarget = -1;
  let minCands = 10;
  for (const idx of order) {
    if (board[idx] === 0) {
      const len = candsMap[idx].length;
      if (len < minCands) {
        minCands = len;
        bestTarget = idx;
      }
    }
  }

  if (bestTarget === -1) return null;

  return {
    technique: 'STRATEGIC',
    title: 'Dedução Estratégica',
    explanation: `Pelas interseções avançadas de candidatos no tabuleiro (com apenas ${minCands} opções iniciais em ${formatCellCoord(bestTarget)}), o valor exato desta casa é ${solution[bestTarget]}.`,
    targetIndex: bestTarget,
    value: solution[bestTarget],
    relatedIndices: PEERS_CACHE[bestTarget].filter((p) => board[p] === 0),
  };
}

export function parseSudokuString(raw: string): number[] | null {
  const cleaned = raw.replace(/[^0-9.]/g, '').replace(/\./g, '0');
  if (cleaned.length !== 81) return null;
  return cleaned.split('').map((ch) => Number(ch));
}

export function exportSudokuString(board: number[]): string {
  return board.map((n) => (n === 0 ? '.' : String(n))).join('');
}
