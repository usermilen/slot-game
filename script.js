
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: GAME ENGINE
 * FILE: script.js
 * VERSION: 2.0.0
 * ============================================================
 *
 * PURPOSE:
 * Controls the 3x3 symbol-matching arcade puzzle game.
 *
 * RESPONSIBILITIES:
 * - Manage virtual game coins and player scores.
 * - Generate random symbols for the game board.
 * - Detect matching lines horizontally, vertically, and diagonally.
 * - Award points for matching symbols.
 * - Manage board animations.
 * - Save game progress using LocalStorage.
 * - Manage navigation and achievement progress.
 * - Manage the custom reset confirmation modal.
 *
 * GAME RULES:
 * - The game uses a 3x3 board.
 * - Three identical symbols in a line earn points.
 * - Every matched cell is counted only once per round.
 * - Shuffling the board is always free.
 * - Virtual coins have no monetary value.
 *
 * ============================================================
 */


/* ============================================================
   1. COMPONENT IMPORTS
   ============================================================ */

import {
    validateComponents,
    initializeComponents,
    updateBalanceDisplay,
    updateScoreDisplay,
    updateRoundScore,
    updateBoard,
    startBoardAnimation,
    stopBoardAnimation,
    highlightMatchedCells,
    clearMatchedCells,
    showGameMessage,
    setSpinButtonDisabled,
    updateSpinButtonLabel,
    showScreen,
    updateAchievementStatus,
    elements
} from "./components.js";


/* ============================================================
   2. GAME CONFIGURATION
   ============================================================ */

// Initial virtual game coins
const INITIAL_COINS = 0;

// Points awarded for each matched cell
const POINTS_PER_CELL = 10;

// Virtual coins awarded for each matched cell
const COINS_PER_CELL = 1;

// LocalStorage key
const STORAGE_KEY = "lucky_slot_arcade_v1";

// Available game symbols
const SYMBOLS = [
    "🍒",
    "🍋",
    "🍇",
    "🍉",
    "⭐",
    "💎"
];

// Default 3x3 board
const DEFAULT_SYMBOLS = [
    "🍒", "🍋", "🍇",
    "⭐", "🍉", "💎",
    "🍇", "🍒", "⭐"
];

// Board animation configuration
const ANIMATION_INTERVAL = 100;
const ANIMATION_DURATION = 1200;


/* ============================================================
   3. GAME STATE
   ============================================================ */

// Player virtual coins
let gameCoins = INITIAL_COINS;

// Player total score
let totalScore = 0;

// Number of completed rounds
let roundsPlayed = 0;

// Prevent multiple simultaneous board operations
let isPlaying = false;


/* ============================================================
   4. MODAL ELEMENTS
   ============================================================ */

const resetModal = document.getElementById("resetModal");

const cancelResetButton = document.getElementById(
    "cancelResetButton"
);

const confirmResetButton = document.getElementById(
    "confirmResetButton"
);


/* ============================================================
   5. LOCAL STORAGE
   ============================================================ */

/**
 * Load saved game progress.
 *
 * @returns {Object}
 */
function loadGameProgress() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return {
                gameCoins: INITIAL_COINS,
                totalScore: 0,
                roundsPlayed: 0
            };
        }

        const data = JSON.parse(savedData);

        return {
            gameCoins: Number.isSafeInteger(data.gameCoins) &&
                data.gameCoins >= 0
                    ? data.gameCoins
                    : INITIAL_COINS,

            totalScore: Number.isSafeInteger(data.totalScore) &&
                data.totalScore >= 0
                    ? data.totalScore
                    : 0,

            roundsPlayed: Number.isSafeInteger(data.roundsPlayed) &&
                data.roundsPlayed >= 0
                    ? data.roundsPlayed
                    : 0
        };

    } catch (error) {
        console.error(
            "Failed to load game progress:",
            error
        );

        return {
            gameCoins: INITIAL_COINS,
            totalScore: 0,
            roundsPlayed: 0
        };
    }
}


/**
 * Save current game progress.
 */
function saveGameProgress() {
    try {
        const progress = {
            gameCoins,
            totalScore,
            roundsPlayed
        };

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(progress)
        );

    } catch (error) {
        console.error(
            "Failed to save game progress:",
            error
        );
    }
}


/* ============================================================
   6. PLAYER PROGRESS
   ============================================================ */

/**
 * Update player information on the interface.
 */
function updatePlayerProgress() {
    updateBalanceDisplay(gameCoins);
    updateScoreDisplay(totalScore);

    saveGameProgress();
}


/**
 * Update achievement progress.
 */
function updateAchievements() {
    updateAchievementStatus(
        "firstGame",
        roundsPlayed >= 1
    );

    updateAchievementStatus(
        "scoreCollector",
        totalScore >= 100
    );

    updateAchievementStatus(
        "dedicatedPlayer",
        roundsPlayed >= 10
    );
}


/* ============================================================
   7. RANDOM SYMBOL GENERATOR
   ============================================================ */

/**
 * Generate one random symbol.
 *
 * @returns {string}
 */
function getRandomSymbol() {
    const index = Math.floor(
        Math.random() * SYMBOLS.length
    );

    return SYMBOLS[index];
}


/**
 * Generate a complete 3x3 board.
 *
 * @returns {string[]}
 */
function generateBoard() {
    return Array.from(
        { length: 9 },
        () => getRandomSymbol()
    );
}


/* ============================================================
   8. MATCH DETECTION
   ============================================================ */

// All possible matching lines on a 3x3 board
const MATCH_LINES = [
    // Horizontal lines
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],

    // Vertical lines
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],

    // Diagonal lines
    [0, 4, 8],
    [2, 4, 6]
];


/**
 * Find all matching cells on the board.
 *
 * @param {string[]} board
 * @returns {number[]}
 */
function findMatchedCells(board) {
    const matchedCells = new Set();

    MATCH_LINES.forEach(line => {
        const [first, second, third] = line;

        const symbol = board[first];

        if (
            symbol &&
            symbol === board[second] &&
            symbol === board[third]
        ) {
            line.forEach(index => {
                matchedCells.add(index);
            });
        }
    });

    return Array.from(matchedCells);
}


/* ============================================================
   9. SCORE CALCULATION
   ============================================================ */

/**
 * Calculate points based on unique matched cells.
 *
 * @param {number[]} matchedCells
 * @returns {number}
 */
function calculateRoundScore(matchedCells) {
    return matchedCells.length * POINTS_PER_CELL;
}


/**
 * Calculate virtual coin rewards.
 *
 * @param {number[]} matchedCells
 * @returns {number}
 */
function calculateCoinReward(matchedCells) {
    return matchedCells.length * COINS_PER_CELL;
}


/* ============================================================
   10. BOARD ANIMATION
   ============================================================ */

/**
 * Display temporary random symbols.
 */
function animateBoard() {
    updateBoard(generateBoard());
}


/**
 * Run the board animation.
 *
 * @returns {Promise<void>}
 */
function runBoardAnimation() {
    return new Promise(resolve => {
        startBoardAnimation();

        const animation = setInterval(
            animateBoard,
            ANIMATION_INTERVAL
        );

        setTimeout(() => {
            clearInterval(animation);

            stopBoardAnimation();

            resolve();
        }, ANIMATION_DURATION);
    });
}


/* ============================================================
   11. ROUND RESULT HANDLER
   ============================================================ */

/**
 * Process the final board and award progress.
 *
 * @param {string[]} board
 */
function processRoundResult(board) {
    const matchedCells = findMatchedCells(board);

    const roundPoints = calculateRoundScore(
        matchedCells
    );

    const coinReward = calculateCoinReward(
        matchedCells
    );

    roundsPlayed++;

    updateBoard(board);

    clearMatchedCells();

    if (matchedCells.length > 0) {
        highlightMatchedCells(matchedCells);

        totalScore += roundPoints;
        gameCoins += coinReward;

        updateRoundScore(roundPoints);

        showGameMessage(
            `GREAT MATCH! +${roundPoints} POINTS`,
            "win"
        );

    } else {
        updateRoundScore(0);

        showGameMessage(
            "NO MATCH! TRY AGAIN!",
            "default"
        );
    }

    updatePlayerProgress();

    updateAchievements();
}


/* ============================================================
   12. MAIN GAME ACTION
   ============================================================ */

/**
 * Shuffle the board and process the result.
 *
 * Shuffling is always free.
 */
async function shuffleBoard() {
    if (isPlaying) {
        return;
    }

    isPlaying = true;

    setSpinButtonDisabled(true);
    updateSpinButtonLabel("SHUFFLING...");

    clearMatchedCells();

    updateRoundScore(0);

    showGameMessage(
        "SHUFFLING SYMBOLS...",
        "default"
    );

    try {
        await runBoardAnimation();

        const finalBoard = generateBoard();

        processRoundResult(finalBoard);

    } catch (error) {
        console.error(
            "Board operation failed:",
            error
        );

        showGameMessage(
            "GAME ERROR! PLEASE TRY AGAIN.",
            "warning"
        );

    } finally {
        isPlaying = false;

        setSpinButtonDisabled(false);
        updateSpinButtonLabel("SHUFFLE");
    }
}


/* ============================================================
   13. RESET CONFIRMATION MODAL
   ============================================================ */

/**
 * Open the reset confirmation modal.
 */
function openResetModal() {
    if (isPlaying || !resetModal) {
        return;
    }

    resetModal.classList.add("active");

    resetModal.setAttribute(
        "aria-hidden",
        "false"
    );

    if (cancelResetButton) {
        cancelResetButton.focus();
    }
}


/**
 * Close the reset confirmation modal.
 */
function closeResetModal() {
    if (!resetModal) {
        return;
    }

    resetModal.classList.remove("active");

    resetModal.setAttribute(
        "aria-hidden",
        "true"
    );

    if (elements.resetButton) {
        elements.resetButton.focus();
    }
}


/**
 * Reset all player progress.
 */
function confirmReset() {
    if (isPlaying) {
        closeResetModal();
        return;
    }

    gameCoins = INITIAL_COINS;
    totalScore = 0;
    roundsPlayed = 0;

    clearMatchedCells();

    updateBoard(DEFAULT_SYMBOLS);

    updateRoundScore(0);

    updatePlayerProgress();

    updateAchievements();

    showGameMessage(
        "PROGRESS RESET! READY TO PLAY!",
        "default"
    );

    closeResetModal();

    showScreen("home");

    console.log(
        "Lucky Slot progress has been reset."
    );
}


/* ============================================================
   14. NAVIGATION
   ============================================================ */

/**
 * Register navigation menu events.
 */
function registerNavigationEvents() {
    elements.menuButtons.forEach(button => {
        button.addEventListener("click", () => {
            if (isPlaying) {
                return;
            }

            const screenName = button.dataset.menu;

            showScreen(screenName);
        });
    });

    elements.startGameButton.addEventListener(
        "click",
        () => {
            showScreen("play");
        }
    );
}


/* ============================================================
   15. EVENT LISTENERS
   ============================================================ */

/**
 * Register all game event listeners.
 */
function registerEventListeners() {
    elements.spinButton.addEventListener(
        "click",
        shuffleBoard
    );

    elements.resetButton.addEventListener(
        "click",
        openResetModal
    );

    cancelResetButton.addEventListener(
        "click",
        closeResetModal
    );

    confirmResetButton.addEventListener(
        "click",
        confirmReset
    );

    resetModal.addEventListener(
        "click",
        event => {
            if (event.target === resetModal) {
                closeResetModal();
            }
        }
    );

    document.addEventListener(
        "keydown",
        event => {
            if (
                event.key === "Escape" &&
                resetModal.classList.contains("active")
            ) {
                closeResetModal();
            }
        }
    );
}


/* ============================================================
   16. GAME INITIALIZATION
   ============================================================ */

/**
 * Initialize the Lucky Slot game.
 */
function initializeGame() {
    if (!validateComponents()) {
        console.error(
            "Lucky Slot initialization aborted."
        );

        return;
    }

    if (
        !resetModal ||
        !cancelResetButton ||
        !confirmResetButton
    ) {
        console.error(
            "Reset modal components are missing."
        );

        return;
    }

    const progress = loadGameProgress();

    gameCoins = progress.gameCoins;
    totalScore = progress.totalScore;
    roundsPlayed = progress.roundsPlayed;

    const initialized = initializeComponents(
        gameCoins
    );

    if (!initialized) {
        console.error(
            "Failed to initialize Lucky Slot components."
        );

        return;
    }

    updateBoard(DEFAULT_SYMBOLS);

    updateRoundScore(0);

    updatePlayerProgress();

    updateAchievements();

    registerNavigationEvents();

    registerEventListeners();

    showScreen("home");

    console.log(
        "Lucky Slot V2.0.0 initialized successfully."
    );
}


// Start the game
initializeGame();
