
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: GAME ENGINE
 * FILE: script.js
 * VERSION: 3.0.0
 * ============================================================
 *
 * PURPOSE:
 * Controls the main gameplay logic of the classic slot machine.
 *
 * RESPONSIBILITIES:
 * - Manage the player's virtual coin balance and score.
 * - Generate random slot reel symbols.
 * - Animate three reels independently.
 * - Stop reels sequentially.
 * - Detect winning combinations on the center payline.
 * - Award virtual points and coins.
 * - Manage achievements and saved game progress.
 * ============================================================
 */

import {
    validateComponents,
    initializeComponents,
    updateBalanceDisplay,
    updateScoreDisplay,
    updateRoundScore,
    updateReelSymbols,
    updateAllReels,
    getPaylineSymbols,
    startReelAnimation,
    stopReelAnimation,
    clearReelAnimations,
    clearWinningSymbols,
    highlightWinningSymbols,
    showGameMessage,
    setSpinButtonDisabled,
    updateSpinButtonLabel,
    showScreen,
    updateAchievementStatus,
    elements
} from "./components.js";

/* ============================================================
   1. GAME CONFIGURATION
   ============================================================ */

const GAME_CONFIG = {
    storageKey: "lucky_slot_arcade_v1",

    initialCoins: 0,

    spinStartDuration: 900,
    reelStopDelay: 550,

    symbolUpdateInterval: 85,

    symbols: [
        "🍒",
        "🍋",
        "🍇",
        "🍉",
        "⭐",
        "💎"
    ],

    rewards: {
        "🍒": {
            score: 30,
            coins: 3
        },

        "🍋": {
            score: 40,
            coins: 4
        },

        "🍇": {
            score: 50,
            coins: 5
        },

        "🍉": {
            score: 70,
            coins: 7
        },

        "⭐": {
            score: 100,
            coins: 10
        },

        "💎": {
            score: 200,
            coins: 20
        }
    }
};

/* ============================================================
   2. GAME STATE
   ============================================================ */

let gameState = {
    gameCoins: GAME_CONFIG.initialCoins,
    totalScore: 0,
    roundsPlayed: 0
};

let isSpinning = false;

const reelIntervals = [
    null,
    null,
    null
];

/* ============================================================
   3. GENERAL HELPERS
   ============================================================ */

/**
 * Waits for a specified duration.
 *
 * @param {number} duration
 * @returns {Promise<void>}
 */
function wait(duration) {
    return new Promise((resolve) => {
        setTimeout(resolve, duration);
    });
}

/**
 * Returns a random symbol.
 *
 * @returns {string}
 */
function getRandomSymbol() {
    const symbols = GAME_CONFIG.symbols;

    const randomIndex = Math.floor(
        Math.random() * symbols.length
    );

    return symbols[randomIndex];
}

/**
 * Generates three random symbols for one reel.
 *
 * @returns {string[]}
 */
function generateRandomReel() {
    return [
        getRandomSymbol(),
        getRandomSymbol(),
        getRandomSymbol()
    ];
}

/**
 * Generates the final symbols for all three reels.
 *
 * @returns {string[][]}
 */
function generateFinalReels() {
    return [
        generateRandomReel(),
        generateRandomReel(),
        generateRandomReel()
    ];
}

/* ============================================================
   4. LOCAL STORAGE
   ============================================================ */

/**
 * Loads saved game progress.
 */
function loadGameProgress() {
    try {
        const savedData = localStorage.getItem(
            GAME_CONFIG.storageKey
        );

        if (!savedData) {
            return;
        }

        const parsedData = JSON.parse(savedData);

        if (
            !parsedData ||
            typeof parsedData !== "object" ||
            Array.isArray(parsedData)
        ) {
            throw new Error("Invalid saved game data.");
        }

        gameState.gameCoins = Math.max(
            0,
            Number(parsedData.gameCoins) || 0
        );

        gameState.totalScore = Math.max(
            0,
            Number(parsedData.totalScore) || 0
        );

        gameState.roundsPlayed = Math.max(
            0,
            Number(parsedData.roundsPlayed) || 0
        );

    } catch (error) {
        console.error(
            "Lucky Slot: Failed to load saved progress.",
            error
        );

        gameState = {
            gameCoins: GAME_CONFIG.initialCoins,
            totalScore: 0,
            roundsPlayed: 0
        };
    }
}

/**
 * Saves current game progress.
 */
function saveGameProgress() {
    try {
        localStorage.setItem(
            GAME_CONFIG.storageKey,
            JSON.stringify(gameState)
        );

    } catch (error) {
        console.error(
            "Lucky Slot: Failed to save game progress.",
            error
        );

        showGameMessage(
            "Warning: Game progress could not be saved."
        );
    }
}

/* ============================================================
   5. PLAYER INFORMATION
   ============================================================ */

/**
 * Updates all player information displays.
 */
function updatePlayerInformation() {
    updateBalanceDisplay(gameState.gameCoins);
    updateScoreDisplay(gameState.totalScore);
}

/* ============================================================
   6. REEL SPINNING SYSTEM
   ============================================================ */

/**
 * Starts random symbol updates for one reel.
 *
 * @param {number} reelIndex
 */
function startRandomReelSymbols(reelIndex) {
    if (reelIntervals[reelIndex]) {
        clearInterval(reelIntervals[reelIndex]);
    }

    reelIntervals[reelIndex] = setInterval(() => {
        updateReelSymbols(
            reelIndex,
            generateRandomReel()
        );
    }, GAME_CONFIG.symbolUpdateInterval);
}

/**
 * Stops random symbol updates for one reel.
 *
 * @param {number} reelIndex
 * @param {string[]} finalSymbols
 */
function stopRandomReelSymbols(reelIndex, finalSymbols) {
    if (reelIntervals[reelIndex]) {
        clearInterval(reelIntervals[reelIndex]);
        reelIntervals[reelIndex] = null;
    }

    updateReelSymbols(
        reelIndex,
        finalSymbols
    );

    stopReelAnimation(reelIndex);
}

/**
 * Stops every active reel interval.
 */
function clearAllReelIntervals() {
    reelIntervals.forEach((interval, index) => {
        if (interval) {
            clearInterval(interval);
            reelIntervals[index] = null;
        }
    });
}

/**
 * Executes the complete three-reel animation.
 *
 * The reels stop one by one from left to right.
 *
 * @param {string[][]} finalReels
 * @returns {Promise<void>}
 */
async function spinReels(finalReels) {
    // Start all three reels.
    for (let index = 0; index < 3; index++) {
        startReelAnimation(index);
        startRandomReelSymbols(index);
    }

    // Allow all reels to spin before the first stop.
    await wait(GAME_CONFIG.spinStartDuration);

    // Stop the first reel.
    stopRandomReelSymbols(0, finalReels[0]);

    // Wait before stopping the second reel.
    await wait(GAME_CONFIG.reelStopDelay);

    stopRandomReelSymbols(1, finalReels[1]);

    // Wait before stopping the third reel.
    await wait(GAME_CONFIG.reelStopDelay);

    stopRandomReelSymbols(2, finalReels[2]);
}

/* ============================================================
   7. PAYLINE RESULT DETECTION
   ============================================================ */

/**
 * Checks whether all three center symbols match.
 *
 * @param {string[]} symbols
 * @returns {boolean}
 */
function isWinningCombination(symbols) {
    return (
        symbols.length === 3 &&
        symbols[0] === symbols[1] &&
        symbols[1] === symbols[2]
    );
}

/**
 * Gets the reward for a winning symbol.
 *
 * @param {string} symbol
 * @returns {{score: number, coins: number}}
 */
function getSymbolReward(symbol) {
    return GAME_CONFIG.rewards[symbol] || {
        score: 0,
        coins: 0
    };
}

/**
 * Processes the result of the completed spin.
 */
function processSpinResult() {
    const paylineSymbols = getPaylineSymbols();

    gameState.roundsPlayed++;

    clearWinningSymbols();

    if (isWinningCombination(paylineSymbols)) {
        const winningSymbol = paylineSymbols[0];

        const reward = getSymbolReward(winningSymbol);

        gameState.totalScore += reward.score;
        gameState.gameCoins += reward.coins;

        updateRoundScore(reward.score);

        highlightWinningSymbols();

        showGameMessage(
            `🎉 JACKPOT! ${winningSymbol} ${winningSymbol} ${winningSymbol} — +${reward.score} Points and +${reward.coins} Coins!`,
            "win"
        );

    } else {
        updateRoundScore(0);

        showGameMessage(
            `No match! Result: ${paylineSymbols.join(" | ")}. Try again!`,
            "lose"
        );
    }

    updatePlayerInformation();

    updateAchievements();

    saveGameProgress();
}

/* ============================================================
   8. ACHIEVEMENT SYSTEM
   ============================================================ */

/**
 * Updates achievement progress.
 */
function updateAchievements() {
    updateAchievementStatus(
        "firstGame",
        gameState.roundsPlayed >= 1
    );

    updateAchievementStatus(
        "scoreCollector",
        gameState.totalScore >= 100
    );

    updateAchievementStatus(
        "dedicatedPlayer",
        gameState.roundsPlayed >= 10
    );
}

/* ============================================================
   9. MAIN SPIN ACTION
   ============================================================ */

/**
 * Executes one complete slot machine spin.
 */
async function handleSpin() {
    if (isSpinning) {
        return;
    }

    isSpinning = true;

    setSpinButtonDisabled(true);
    updateSpinButtonLabel("SPINNING...");

    updateRoundScore(0);

    clearWinningSymbols();

    showGameMessage("🎰 Reels are spinning...");

    const finalReels = generateFinalReels();

    try {
        await spinReels(finalReels);

        processSpinResult();

    } catch (error) {
        console.error(
            "Lucky Slot: Spin execution failed.",
            error
        );

        showGameMessage(
            "Something went wrong. Please try again."
        );

    } finally {
        clearAllReelIntervals();
        clearReelAnimations();

        isSpinning = false;

        updateSpinButtonLabel("🎰 SPIN");
        setSpinButtonDisabled(false);
    }
}

/* ============================================================
   10. RESET GAME SYSTEM
   ============================================================ */

/**
 * Opens the reset confirmation modal.
 */
function openResetModal() {
    const modal = document.getElementById("resetModal");

    if (!modal || isSpinning) {
        return;
    }

    modal.classList.add("active");
    modal.setAttribute("aria-hidden", "false");
}

/**
 * Closes the reset confirmation modal.
 */
function closeResetModal() {
    const modal = document.getElementById("resetModal");

    if (!modal) {
        return;
    }

    modal.classList.remove("active");
    modal.setAttribute("aria-hidden", "true");
}

/**
 * Resets all game progress.
 */
function resetGameProgress() {
    if (isSpinning) {
        return;
    }

    gameState = {
        gameCoins: GAME_CONFIG.initialCoins,
        totalScore: 0,
        roundsPlayed: 0
    };

    clearAllReelIntervals();
    clearReelAnimations();
    clearWinningSymbols();

    updateAllReels([
        ["🍒", "🍋", "🍇"],
        ["⭐", "🍒", "🍉"],
        ["💎", "🍋", "⭐"]
    ]);

    updatePlayerInformation();

    updateRoundScore(0);

    updateAchievements();

    showGameMessage("Game progress has been reset!");

    saveGameProgress();

    closeResetModal();

    showScreen("home");
}

/* ============================================================
   11. NAVIGATION SYSTEM
   ============================================================ */

/**
 * Registers navigation button events.
 */
function initializeNavigation() {
    elements.menuButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const screenName = button.dataset.menu;

            if (screenName) {
                showScreen(screenName);
            }
        });
    });

    elements.startGameButton.addEventListener("click", () => {
        showScreen("play");
    });
}

/* ============================================================
   12. EVENT LISTENERS
   ============================================================ */

/**
 * Registers all game event listeners.
 */
function initializeEventListeners() {
    elements.spinButton.addEventListener(
        "click",
        handleSpin
    );

    elements.resetButton.addEventListener(
        "click",
        openResetModal
    );

    const cancelResetButton = document.getElementById(
        "cancelResetButton"
    );

    const confirmResetButton = document.getElementById(
        "confirmResetButton"
    );

    if (cancelResetButton) {
        cancelResetButton.addEventListener(
            "click",
            closeResetModal
        );
    }

    if (confirmResetButton) {
        confirmResetButton.addEventListener(
            "click",
            resetGameProgress
        );
    }

    const resetModal = document.getElementById("resetModal");

    if (resetModal) {
        resetModal.addEventListener("click", (event) => {
            if (event.target === resetModal) {
                closeResetModal();
            }
        });
    }

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeResetModal();
        }
    });
}

/* ============================================================
   13. GAME INITIALIZATION
   ============================================================ */

/**
 * Initializes the Lucky Slot application.
 */
function initializeGame() {
    try {
        if (!validateComponents()) {
            throw new Error(
                "Required game components are missing."
            );
        }

        loadGameProgress();

        initializeComponents(gameState.gameCoins);

        updateAllReels([
            ["🍒", "🍋", "🍇"],
            ["⭐", "🍒", "🍉"],
            ["💎", "🍋", "⭐"]
        ]);

        updatePlayerInformation();

        updateAchievements();

        initializeNavigation();

        initializeEventListeners();

        saveGameProgress();

        console.log(
            "Lucky Slot v3.0.0 initialized successfully."
        );

    } catch (error) {
        console.error(
            "Lucky Slot initialization failed:",
            error
        );

        showGameMessage(
            "Game initialization failed. Please refresh the page."
        );

        setSpinButtonDisabled(true);
    }
}

/* ============================================================
   14. APPLICATION STARTUP
   ============================================================ */

initializeGame();
