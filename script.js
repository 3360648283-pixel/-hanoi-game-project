// Game state data
const gameState = {
    diskCount: 5,
    pegs: [[], [], []],
    moves: 0,
    isAutoSolving: false,
    selectedPegIndex: null,
    selectedDiskSize: null
};

// Get DOM elements
const diskCountInput = document.getElementById('diskCount');
const moveCounterEl = document.getElementById('moveCounter');
const resetBtn = document.getElementById('resetBtn');
const autoSolveBtn = document.getElementById('autoSolveBtn');
const warningEl = document.getElementById('warning');
const pegsEls = document.querySelectorAll('.peg');

// Disk color list
const diskColors = [
    '#FF6B6B', '#FFA07A', '#FFD700', '#98FB98',
    '#87CEEB', '#9370DB', '#DDA0DD', '#F0E68C'
];

// Initialize game
function initGame() {
    gameState.pegs.forEach(peg => peg.length = 0);
    pegsEls.forEach(pegEl => pegEl.innerHTML = '');

    for (let i = gameState.diskCount; i >= 1; i--) {
        gameState.pegs[0].push(i);
    }

    gameState.moves = 0;
    moveCounterEl.textContent = gameState.moves;
    gameState.selectedPegIndex = null;
    gameState.selectedDiskSize = null;

    renderDisks();
}

// Render all disks on pegs
function renderDisks() {
    pegsEls.forEach((pegEl, pegIndex) => {
        pegEl.innerHTML = '';
        const disks = gameState.pegs[pegIndex];

        disks.forEach((diskSize, position) => {
            const diskEl = document.createElement('div');
            diskEl.classList.add('disk');
            diskEl.dataset.size = diskSize;

            const width = 60 + (diskSize - 1) * (120 / (gameState.diskCount - 1));
            diskEl.style.width = `${width}px`;
            diskEl.style.backgroundColor = diskColors[diskSize - 1];

            if (position === disks.length - 1) {
                diskEl.addEventListener('click', () => selectDisk(pegIndex, diskSize));
            }

            pegEl.appendChild(diskEl);
        });
    });
}

// Select disk from a peg
function selectDisk(pegIndex, diskSize) {
    if (gameState.isAutoSolving) return;

    if (gameState.selectedPegIndex !== null && gameState.selectedDiskSize !== null) {
        tryMove(gameState.selectedPegIndex, pegIndex);
        gameState.selectedPegIndex = null;
        gameState.selectedDiskSize = null;
        renderDisks();
        return;
    }

    const topDisk = gameState.pegs[pegIndex].at(-1);
    if (topDisk === diskSize) {
        gameState.selectedPegIndex = pegIndex;
        gameState.selectedDiskSize = diskSize;
    }
}

// Check if the move is valid
function isValidMove(fromPegIndex, toPegIndex) {
    const fromPeg = gameState.pegs[fromPegIndex];
    const toPeg = gameState.pegs[toPegIndex];

    if (toPeg.length === 0) return true;
    const topDiskTo = toPeg.at(-1);
    const movingDisk = fromPeg.at(-1);
    return movingDisk < topDiskTo;
}

// Execute disk movement
function executeMove(fromPegIndex, toPegIndex) {
    const movingDisk = gameState.pegs[fromPegIndex].pop();
    gameState.pegs[toPegIndex].push(movingDisk);
    gameState.moves++;
    moveCounterEl.textContent = gameState.moves;
}

// Try to move disk between two pegs
function tryMove(fromPegIndex, toPegIndex) {
    if (fromPegIndex === toPegIndex) return;

    if (!isValidMove(fromPegIndex, toPegIndex)) {
        showWarning("Cannot place larger disk on smaller one!");
        return;
    }

    executeMove(fromPegIndex, toPegIndex);
    renderDisks();
    checkWin();
}

// Show warning message
function showWarning(text) {
    warningEl.textContent = text;
    warningEl.classList.add('show');
    setTimeout(() => warningEl.classList.remove('show'), 1500);
}

// Check if player wins the game
function checkWin() {
    if (gameState.pegs[2].length === gameState.diskCount) {
        setTimeout(() => {
            alert(`You won in ${gameState.moves} moves!`);
        }, 300);
    }
}

// Set time delay
function delay(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Recursive Hanoi algorithm
async function hanoiRecursive(n, from, to, aux) {
    if (n === 0) return;

    await hanoiRecursive(n - 1, from, aux, to);

    await delay(600);
    executeMove(from, to);
    renderDisks();
    const diskEl = pegsEls[to].lastElementChild;
    if (diskEl) diskEl.classList.add('auto-move');
    setTimeout(() => diskEl?.classList.remove('auto-move'), 500);

    await hanoiRecursive(n - 1, aux, to, from);
}

// Auto solve the game
async function autoSolve() {
    if (gameState.isAutoSolving) return;
    gameState.isAutoSolving = true;
    autoSolveBtn.disabled = true;
    resetBtn.disabled = true;
    diskCountInput.disabled = true;

    await hanoiRecursive(gameState.diskCount, 0, 2, 1);

    gameState.isAutoSolving = false;
    autoSolveBtn.disabled = false;
    resetBtn.disabled = false;
    diskCountInput.disabled = false;
}

// Add event listeners
diskCountInput.addEventListener('change', () => {
    let count = parseInt(diskCountInput.value);
    if (count < 3 || count > 8) count = 5;
    gameState.diskCount = count;
    initGame();
});

resetBtn.addEventListener('click', initGame);
autoSolveBtn.addEventListener('click', autoSolve);

// Start game when page loads
initGame();