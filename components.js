
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: UI COMPONENTS
 * FILE: components.js
 * VERSION: 2.0.0
 * ============================================================
 *
 * PURPOSE:
 * Manages reusable user interface components for the
 * Lucky Slot arcade puzzle game.
 *
 * RESPONSIBILITIES:
 * - Manage application screens and navigation references.
 * - Manage the player game coins display.
 * - Manage the total score and round score displays.
 * - Update the 3x3 game board.
 * - Manage board animations and matched symbols.
 * - Display game messages.
 * - Manage game button states.
 * - Update achievement status displays.
 *
 * ARCHITECTURE:
 * This module handles presentation only.
 * Game rules, symbol matching, scoring, and game progress
 * belong in script.js.
 * ============================================================
 */


/* ============================================================
   1. DOM ELEMENT REFERENCES
   ============================================================ */

/**
 * Store references to the application interface elements.
 */
const elements = {

    // Player information
    balance: document.getElementById("balance"),
    totalScore: document.getElementById("totalScore"),

    // Game information
    result: document.getElementById("result"),
    roundScore: document.getElementById("roundScore"),

    // Game controls
    spinButton: document.getElementById("spinButton"),
    resetButton: document.getElementById("resetButton"),
    startGameButton: document.getElementById("startGameButton"),

    // Game board
    gameBoard: document.getElementById("gameBoard"),

    cells: Array.from(
        document.querySelectorAll(".game-cell")
    ),

    // Navigation buttons
    menuButtons: Array.from(
        document.querySelectorAll(".menu-button")
    ),

    // Application screens
    screens: {
        home: document.getElementById("homeScreen"),
        play: document.getElementById("playScreen"),
        collection: document.getElementById("collectionScreen"),
        achievements: document.getElementById("achievementsScreen")
    },

    // Achievement status elements
    achievements: {
        firstGame: document.getElementById("firstGameStatus"),
        scoreCollector: document.getElementById("scoreAchievementStatus"),
        dedicatedPlayer: document.getElementById("roundAchievementStatus")
    }
};


/* ============================================================
   2. DOM VALIDATION
   ============================================================ */

/**
 * Validate required game interface elements.
 *
 * @returns {boolean}
 */
export function validateComponents() {

    const requiredElements = [
        elements.balance,
        elements.totalScore,
        elements.result,
        elements.roundScore,
        elements.spinButton,
        elements.resetButton,
        elements.startGameButton,
        elements.gameBoard,
        ...elements.cells,
        ...elements.menuButtons,
        ...Object.values(elements.screens),
        ...Object.values(elements.achievements)
    ];

    const missingElements = requiredElements.filter(
        element => !element
    );

    if (
        missingElements.length > 0 ||
        elements.cells.length !== 9 ||
        elements.menuButtons.length !== 4
    ) {
        console.error(
            "Lucky Slot UI initialization failed: Missing or invalid DOM elements."
        );

        return false;
    }

    return true;
}


/* ============================================================
   3. PLAYER INFORMATION COMPONENTS
   ============================================================ */

/**
 * Update the player's virtual game coins display.
 *
 * @param {number} balance
 */
export function updateBalanceDisplay(balance) {

    if (!elements.balance) {
        console.error("Balance element not found.");
        return;
    }

    if (!Number.isSafeInteger(balance) || balance < 0) {
        console.error("Invalid game coins value.");
        return;
    }

    elements.balance.textContent =
        balance.toLocaleString("id-ID");
}


/**
 * Update the player's total score display.
 *
 * @param {number} score
 */
export function updateScoreDisplay(score) {

    if (!elements.totalScore) {
        console.error("Total score element not found.");
        return;
    }

    if (!Number.isSafeInteger(score) || score < 0) {
        console.error("Invalid total score value.");
        return;
    }

    elements.totalScore.textContent =
        score.toLocaleString("id-ID");
}


/**
 * Update the current round score display.
 *
 * @param {number} score
 */
export function updateRoundScore(score) {

    if (!elements.roundScore) {
        console.error("Round score element not found.");
        return;
    }

    if (!Number.isSafeInteger(score) || score < 0) {
        console.error("Invalid round score value.");
        return;
    }

    elements.roundScore.textContent =
        score.toLocaleString("id-ID");
}


/* ============================================================
   4. GAME BOARD COMPONENT
   ============================================================ */

/**
 * Update all nine game board cells.
 *
 * @param {string[]} symbols
 */
export function updateBoard(symbols) {

    if (elements.cells.length !== 9) {
        console.error("Game board cells are missing.");
        return;
    }

    if (
        !Array.isArray(symbols) ||
        symbols.length !== 9 ||
        !symbols.every(symbol => typeof symbol === "string")
    ) {
        console.error("Invalid game board symbols.");
        return;
    }

    elements.cells.forEach((cell, index) => {
        cell.textContent = symbols[index];
    });
}


/**
 * Add shuffle animation to all game board cells.
 */
export function startBoardAnimation() {

    elements.cells.forEach(cell => {
        cell.classList.add("shuffling");
    });
}


/**
 * Remove shuffle animation from all game board cells.
 */
export function stopBoardAnimation() {

    elements.cells.forEach(cell => {
        cell.classList.remove("shuffling");
    });
}


/**
 * Highlight matched game board cells.
 *
 * @param {number[]} matchedIndexes
 */
export function highlightMatchedCells(matchedIndexes) {

    elements.cells.forEach((cell, index) => {

        cell.classList.toggle(
            "matched",
            Array.isArray(matchedIndexes) &&
            matchedIndexes.includes(index)
        );

    });
}


/**
 * Clear all matched cell highlights.
 */
export function clearMatchedCells() {

    elements.cells.forEach(cell => {
        cell.classList.remove("matched");
    });
}


/* ============================================================
   5. GAME MESSAGE COMPONENT
   ============================================================ */

/**
 * Display a game message.
 *
 * @param {string} message
 * @param {"default"|"win"|"lose"|"warning"} type
 */
export function showGameMessage(message, type = "default") {

    if (!elements.result) {
        console.error("Game result element not found.");
        return;
    }

    const allowedTypes = [
        "default",
        "win",
        "lose",
        "warning"
    ];

    if (!allowedTypes.includes(type)) {
        type = "default";
    }

    elements.result.textContent = message;
    elements.result.dataset.status = type;
}


/* ============================================================
   6. BUTTON COMPONENTS
   ============================================================ */

/**
 * Update the shuffle button state.
 *
 * @param {boolean} disabled
 */
export function setSpinButtonDisabled(disabled) {

    if (!elements.spinButton) {
        console.error("Shuffle button not found.");
        return;
    }

    elements.spinButton.disabled = Boolean(disabled);
}


/**
 * Update the shuffle button label.
 *
 * @param {string} label
 */
export function updateSpinButtonLabel(label) {

    if (!elements.spinButton) {
        console.error("Shuffle button not found.");
        return;
    }

    elements.spinButton.textContent = label;
}


/* ============================================================
   7. SCREEN NAVIGATION COMPONENT
   ============================================================ */

/**
 * Display the selected application screen.
 *
 * @param {"home"|"play"|"collection"|"achievements"} screenName
 */
export function showScreen(screenName) {

    const selectedScreen = elements.screens[screenName];

    if (!selectedScreen) {
        console.error("Invalid application screen:", screenName);
        return false;
    }

    Object.entries(elements.screens).forEach(
        ([name, screen]) => {

            const isActive = name === screenName;

            screen.classList.toggle("active", isActive);
        }
    );

    elements.menuButtons.forEach(button => {

        const isActive =
            button.dataset.menu === screenName;

        button.classList.toggle("active", isActive);

        button.setAttribute(
            "aria-current",
            isActive ? "page" : "false"
        );
    });

    return true;
}


/* ============================================================
   8. ACHIEVEMENT COMPONENT
   ============================================================ */

/**
 * Update an achievement status display.
 *
 * @param {string} achievementName
 * @param {boolean} unlocked
 */
export function updateAchievementStatus(
    achievementName,
    unlocked
) {

    const achievement =
        elements.achievements[achievementName];

    if (!achievement) {
        console.error(
            "Achievement element not found:",
            achievementName
        );

        return;
    }

    const isUnlocked = Boolean(unlocked);

    achievement.textContent =
        isUnlocked ? "UNLOCKED" : "LOCKED";

    achievement.classList.toggle(
        "unlocked",
        isUnlocked
    );
}


/* ============================================================
   9. GAME INTERFACE INITIALIZATION
   ============================================================ */

/**
 * Initialize the game interface with default values.
 *
 * @param {number} initialBalance
 * @returns {boolean}
 */
export function initializeComponents(initialBalance) {

    if (!validateComponents()) {
        return false;
    }

    updateBalanceDisplay(initialBalance);

    updateScoreDisplay(0);

    updateRoundScore(0);

    updateBoard([
        "🍒", "🍋", "🍇",
        "⭐", "🍉", "💎",
        "🍇", "🍒", "⭐"
    ]);

    clearMatchedCells();

    stopBoardAnimation();

    showGameMessage(
        "READY TO PLAY!",
        "default"
    );

    updateSpinButtonLabel("SHUFFLE");

    setSpinButtonDisabled(false);

    updateAchievementStatus("firstGame", false);

    updateAchievementStatus("scoreCollector", false);

    updateAchievementStatus("dedicatedPlayer", false);

    showScreen("home");

    console.log(
        "Lucky Slot UI components initialized successfully."
    );

    return true;
}


/* ============================================================
   10. COMPONENT EXPORTS
   ============================================================ */

/**
 * Export the component element references.
 */
export { elements };
