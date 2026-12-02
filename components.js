
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: UI COMPONENTS
 * FILE: components.js
 * VERSION: 2.1.0
 * ============================================================
 *
 * PURPOSE:
 * Manages DOM elements and visual updates for Lucky Slot.
 *
 * RESPONSIBILITIES:
 * - Validate required HTML components.
 * - Manage player information displays.
 * - Update the 3x3 game board.
 * - Control falling symbol animations.
 * - Highlight matching symbols.
 * - Manage screen navigation.
 * - Update achievement indicators.
 *
 * ============================================================
 */


/* ============================================================
   1. DOM ELEMENT REFERENCES
   ============================================================ */

const elements = {
    balance: document.getElementById("balance"),
    totalScore: document.getElementById("totalScore"),

    result: document.getElementById("result"),
    roundScore: document.getElementById("roundScore"),

    spinButton: document.getElementById("spinButton"),
    resetButton: document.getElementById("resetButton"),
    startGameButton: document.getElementById("startGameButton"),

    gameBoard: document.getElementById("gameBoard"),

    cells: Array.from(
        document.querySelectorAll(".game-cell")
    ),

    menuButtons: Array.from(
        document.querySelectorAll(".menu-button")
    ),

    screens: {
        home: document.getElementById("homeScreen"),
        play: document.getElementById("playScreen"),
        collection: document.getElementById("collectionScreen"),
        achievements: document.getElementById("achievementsScreen")
    },

    achievements: {
        firstGame: document.getElementById("firstGameStatus"),
        scoreCollector: document.getElementById("scoreAchievementStatus"),
        dedicatedPlayer: document.getElementById("roundAchievementStatus")
    }
};


/* ============================================================
   2. COMPONENT VALIDATION
   ============================================================ */

/**
 * Validate all required interface elements.
 *
 * @returns {boolean}
 */
function validateComponents() {
    const requiredElements = [
        elements.balance,
        elements.totalScore,
        elements.result,
        elements.roundScore,
        elements.spinButton,
        elements.resetButton,
        elements.startGameButton,
        elements.gameBoard,
        ...Object.values(elements.screens),
        ...Object.values(elements.achievements)
    ];

    const missingElements = requiredElements.some(
        element => !element
    );

    if (missingElements) {
        console.error(
            "Lucky Slot: One or more required HTML elements are missing."
        );

        return false;
    }

    if (elements.cells.length !== 9) {
        console.error(
            "Lucky Slot requires exactly 9 game cells."
        );

        return false;
    }

    if (elements.menuButtons.length !== 4) {
        console.error(
            "Lucky Slot requires exactly 4 navigation buttons."
        );

        return false;
    }

    return true;
}


/* ============================================================
   3. PLAYER INFORMATION
   ============================================================ */

/**
 * Update virtual coin balance.
 *
 * @param {number} balance
 */
function updateBalanceDisplay(balance) {
    elements.balance.textContent =
        Math.max(0, balance).toLocaleString("id-ID");
}


/**
 * Update total player score.
 *
 * @param {number} score
 */
function updateScoreDisplay(score) {
    elements.totalScore.textContent =
        Math.max(0, score).toLocaleString("id-ID");
}


/**
 * Update current round score.
 *
 * @param {number} score
 */
function updateRoundScore(score) {
    elements.roundScore.textContent =
        Math.max(0, score).toLocaleString("id-ID");
}


/* ============================================================
   4. GAME BOARD MANAGEMENT
   ============================================================ */

/**
 * Update all nine board symbols.
 *
 * @param {string[]} symbols
 */
function updateBoard(symbols) {
    if (!Array.isArray(symbols) || symbols.length !== 9) {
        console.error(
            "Invalid game board data."
        );

        return;
    }

    elements.cells.forEach((cell, index) => {
        cell.textContent = symbols[index];
    });
}


/**
 * Start falling symbol animation.
 *
 * Adds the shuffling class to every game cell.
 */
function startBoardAnimation() {
    elements.cells.forEach(cell => {
        cell.classList.remove("matched");
        cell.classList.add("shuffling");
    });
}


/**
 * Stop falling symbol animation.
 *
 * Removes the shuffling class from every game cell.
 */
function stopBoardAnimation() {
    elements.cells.forEach(cell => {
        cell.classList.remove("shuffling");
    });
}


/**
 * Highlight matching game cells.
 *
 * @param {number[]} matchedIndexes
 */
function highlightMatchedCells(matchedIndexes) {
    if (!Array.isArray(matchedIndexes)) {
        return;
    }

    matchedIndexes.forEach(index => {
        if (
            Number.isInteger(index) &&
            index >= 0 &&
            index < elements.cells.length
        ) {
            elements.cells[index].classList.add("matched");
        }
    });
}


/**
 * Remove all matching highlights.
 */
function clearMatchedCells() {
    elements.cells.forEach(cell => {
        cell.classList.remove("matched");
    });
}


/* ============================================================
   5. GAME MESSAGE
   ============================================================ */

/**
 * Display a game status message.
 *
 * @param {string} message
 * @param {string} type
 */
function showGameMessage(message, type = "default") {
    const allowedTypes = [
        "default",
        "win",
        "lose",
        "warning"
    ];

    const messageType = allowedTypes.includes(type)
        ? type
        : "default";

    elements.result.textContent = message;
    elements.result.dataset.status = messageType;
}


/* ============================================================
   6. GAME BUTTON CONTROLS
   ============================================================ */

/**
 * Enable or disable the shuffle button.
 *
 * @param {boolean} disabled
 */
function setSpinButtonDisabled(disabled) {
    elements.spinButton.disabled = disabled;
}


/**
 * Update shuffle button label.
 *
 * @param {string} label
 */
function updateSpinButtonLabel(label) {
    elements.spinButton.textContent = label;
}


/* ============================================================
   7. SCREEN NAVIGATION
   ============================================================ */

/**
 * Display the selected application screen.
 *
 * @param {string} screenName
 */
function showScreen(screenName) {
    const selectedScreen = elements.screens[screenName];

    if (!selectedScreen) {
        console.error(
            `Unknown screen: ${screenName}`
        );

        return;
    }

    Object.values(elements.screens).forEach(screen => {
        screen.classList.remove("active");
    });

    selectedScreen.classList.add("active");

    elements.menuButtons.forEach(button => {
        const isActive =
            button.dataset.menu === screenName;

        button.classList.toggle("active", isActive);

        if (isActive) {
            button.setAttribute("aria-current", "page");
        } else {
            button.removeAttribute("aria-current");
        }
    });
}


/* ============================================================
   8. ACHIEVEMENT MANAGEMENT
   ============================================================ */

/**
 * Update achievement status.
 *
 * @param {string} achievementName
 * @param {boolean} unlocked
 */
function updateAchievementStatus(achievementName, unlocked) {
    const achievement =
        elements.achievements[achievementName];

    if (!achievement) {
        console.error(
            `Unknown achievement: ${achievementName}`
        );

        return;
    }

    achievement.textContent = unlocked
        ? "UNLOCKED"
        : "LOCKED";

    achievement.classList.toggle(
        "unlocked",
        unlocked
    );
}


/* ============================================================
   9. COMPONENT INITIALIZATION
   ============================================================ */

/**
 * Initialize all interface components.
 *
 * @param {number} initialBalance
 * @returns {boolean}
 */
function initializeComponents(initialBalance) {
    if (!validateComponents()) {
        return false;
    }

    updateBalanceDisplay(initialBalance);

    updateScoreDisplay(0);
    updateRoundScore(0);

    const defaultSymbols = [
        "🍒", "🍋", "🍇",
        "⭐", "🍉", "💎",
        "🍇", "🍒", "⭐"
    ];

    updateBoard(defaultSymbols);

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

    return true;
}


/* ============================================================
   10. MODULE EXPORTS
   ============================================================ */

export {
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
};
