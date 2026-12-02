
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: UI COMPONENT MANAGER
 * FILE: components.js
 * VERSION: 3.0.0
 * ============================================================
 *
 * PURPOSE:
 * Manages the user interface components of the slot machine.
 *
 * RESPONSIBILITIES:
 * - Manage the three slot reels.
 * - Update symbols displayed on each reel.
 * - Control reel spinning and stopping animations.
 * - Highlight winning symbols on the center payline.
 * - Manage navigation, scores, coins, and achievements.
 * - Validate required HTML components.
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

    gameBoard: document.getElementById("slotMachine"),

    reels: [
        document.getElementById("reel0"),
        document.getElementById("reel1"),
        document.getElementById("reel2")
    ],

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
   2. REEL SYMBOL REFERENCES
   ============================================================ */

const reelSymbols = elements.reels.map((reel) => {
    if (!reel) {
        return [];
    }

    return Array.from(
        reel.querySelectorAll(".reel-symbol")
    );
});

/* ============================================================
   3. COMPONENT VALIDATION
   ============================================================ */

/**
 * Checks whether all required interface elements exist.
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
        elements.gameBoard
    ];

    const missingElements = requiredElements.some(
        (element) => !element
    );

    if (missingElements) {
        console.error(
            "Lucky Slot: One or more required HTML elements are missing."
        );

        return false;
    }

    if (elements.reels.length !== 3) {
        console.error(
            "Lucky Slot: Exactly three reels are required."
        );

        return false;
    }

    for (let index = 0; index < 3; index++) {
        if (!elements.reels[index]) {
            console.error(
                `Lucky Slot: Reel ${index + 1} was not found.`
            );

            return false;
        }

        if (reelSymbols[index].length !== 3) {
            console.error(
                `Lucky Slot: Reel ${index + 1} must contain three symbols.`
            );

            return false;
        }
    }

    if (elements.menuButtons.length !== 4) {
        console.error(
            "Lucky Slot: Four navigation buttons are required."
        );

        return false;
    }

    const missingScreens = Object.values(
        elements.screens
    ).some((screen) => !screen);

    if (missingScreens) {
        console.error(
            "Lucky Slot: One or more application screens are missing."
        );

        return false;
    }

    const missingAchievements = Object.values(
        elements.achievements
    ).some((achievement) => !achievement);

    if (missingAchievements) {
        console.error(
            "Lucky Slot: Achievement elements are missing."
        );

        return false;
    }

    return true;
}

/* ============================================================
   4. PLAYER INFORMATION
   ============================================================ */

/**
 * Updates the virtual coin balance.
 *
 * @param {number} balance
 */
export function updateBalanceDisplay(balance) {
    elements.balance.textContent = Number(balance).toLocaleString(
        "en-US"
    );
}

/**
 * Updates the player's total score.
 *
 * @param {number} score
 */
export function updateScoreDisplay(score) {
    elements.totalScore.textContent = Number(score).toLocaleString(
        "en-US"
    );
}

/**
 * Updates the current round score.
 *
 * @param {number} score
 */
export function updateRoundScore(score) {
    elements.roundScore.textContent = Number(score).toLocaleString(
        "en-US"
    );
}

/* ============================================================
   5. REEL SYMBOL MANAGEMENT
   ============================================================ */

/**
 * Updates all three visible symbols in a reel.
 *
 * @param {number} reelIndex
 * @param {string[]} symbols
 */
export function updateReelSymbols(reelIndex, symbols) {
    const reel = reelSymbols[reelIndex];

    if (!reel || !Array.isArray(symbols)) {
        console.error(
            "Lucky Slot: Invalid reel index or symbol data."
        );

        return;
    }

    if (symbols.length !== 3) {
        console.error(
            "Lucky Slot: Each reel requires exactly three symbols."
        );

        return;
    }

    reel.forEach((element, index) => {
        element.textContent = symbols[index];
    });
}

/**
 * Updates all three reels.
 *
 * @param {string[][]} reels
 */
export function updateAllReels(reels) {
    if (!Array.isArray(reels) || reels.length !== 3) {
        console.error(
            "Lucky Slot: Invalid reel configuration."
        );

        return;
    }

    reels.forEach((symbols, index) => {
        updateReelSymbols(index, symbols);
    });
}

/**
 * Returns the three symbols currently displayed
 * on the center payline.
 *
 * @returns {string[]}
 */
export function getPaylineSymbols() {
    return reelSymbols.map((reel) => {
        return reel[1]?.textContent || "";
    });
}

/* ============================================================
   6. REEL ANIMATION CONTROL
   ============================================================ */

/**
 * Starts the spinning animation for one reel.
 *
 * @param {number} reelIndex
 */
export function startReelAnimation(reelIndex) {
    const reel = elements.reels[reelIndex];

    if (!reel) {
        return;
    }

    reel.classList.remove("stopped");
    reel.classList.add("spinning");
}

/**
 * Stops the animation for one reel.
 *
 * @param {number} reelIndex
 */
export function stopReelAnimation(reelIndex) {
    const reel = elements.reels[reelIndex];

    if (!reel) {
        return;
    }

    reel.classList.remove("spinning");

    // Restart the stop animation.
    reel.classList.remove("stopped");

    void reel.offsetWidth;

    reel.classList.add("stopped");
}

/**
 * Starts all three reels.
 */
export function startAllReels() {
    elements.reels.forEach((reel, index) => {
        startReelAnimation(index);
    });
}

/**
 * Stops all three reels.
 */
export function stopAllReels() {
    elements.reels.forEach((reel, index) => {
        stopReelAnimation(index);
    });
}

/**
 * Removes all reel animation classes.
 */
export function clearReelAnimations() {
    elements.reels.forEach((reel) => {
        if (!reel) {
            return;
        }

        reel.classList.remove("spinning", "stopped");
    });
}

/* ============================================================
   7. WINNING SYMBOL HIGHLIGHT
   ============================================================ */

/**
 * Highlights the three center payline symbols.
 */
export function highlightWinningSymbols() {
    reelSymbols.forEach((reel) => {
        const centerSymbol = reel[1];

        if (centerSymbol) {
            centerSymbol.classList.add("winning");
        }
    });
}

/**
 * Removes winning highlights from all symbols.
 */
export function clearWinningSymbols() {
    reelSymbols.forEach((reel) => {
        reel.forEach((symbol) => {
            symbol.classList.remove("winning");
        });
    });
}

/* ============================================================
   8. GAME MESSAGES
   ============================================================ */

/**
 * Displays a game message.
 *
 * @param {string} message
 * @param {string} type
 */
export function showGameMessage(message, type = "normal") {
    elements.result.textContent = message;

    elements.result.classList.remove(
        "win",
        "lose"
    );

    if (type === "win") {
        elements.result.classList.add("win");
    }

    if (type === "lose") {
        elements.result.classList.add("lose");
    }
}

/* ============================================================
   9. SPIN BUTTON MANAGEMENT
   ============================================================ */

/**
 * Enables or disables the spin button.
 *
 * @param {boolean} disabled
 */
export function setSpinButtonDisabled(disabled) {
    elements.spinButton.disabled = disabled;
}

/**
 * Changes the spin button label.
 *
 * @param {string} label
 */
export function updateSpinButtonLabel(label) {
    elements.spinButton.textContent = label;
}

/* ============================================================
   10. NAVIGATION MANAGEMENT
   ============================================================ */

/**
 * Displays the selected application screen.
 *
 * @param {string} screenName
 */
export function showScreen(screenName) {
    const selectedScreen = elements.screens[screenName];

    if (!selectedScreen) {
        console.error(
            `Lucky Slot: Screen "${screenName}" was not found.`
        );

        return;
    }

    Object.values(elements.screens).forEach((screen) => {
        screen.classList.remove("active");
    });

    selectedScreen.classList.add("active");

    elements.menuButtons.forEach((button) => {
        const isActive =
            button.dataset.menu === screenName;

        button.classList.toggle("active", isActive);
    });
}

/* ============================================================
   11. ACHIEVEMENT MANAGEMENT
   ============================================================ */

/**
 * Updates an achievement status.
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
            `Lucky Slot: Achievement "${achievementName}" was not found.`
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
   12. COMPONENT INITIALIZATION
   ============================================================ */

/**
 * Initializes all interface components.
 *
 * @param {number} initialBalance
 */
export function initializeComponents(initialBalance = 0) {
    if (!validateComponents()) {
        throw new Error(
            "Lucky Slot initialization failed. Check the HTML structure."
        );
    }

    updateBalanceDisplay(initialBalance);
    updateScoreDisplay(0);
    updateRoundScore(0);

    clearReelAnimations();
    clearWinningSymbols();

    showGameMessage("Ready to spin!");

    updateSpinButtonLabel("🎰 SPIN");
    setSpinButtonDisabled(false);

    updateAchievementStatus("firstGame", false);
    updateAchievementStatus("scoreCollector", false);
    updateAchievementStatus("dedicatedPlayer", false);

    showScreen("home");
}

/* ============================================================
   13. MODULE EXPORTS
   ============================================================ */

export {
    elements
};
