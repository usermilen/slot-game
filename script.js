
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: GAME ENGINE
 * FILE: script.js
 * VERSION: 1.2.0
 * ============================================================
 *
 * PURPOSE:
 * Controls the main gameplay logic of the virtual slot machine.
 *
 * RESPONSIBILITIES:
 * - Manage the player's virtual coin balance.
 * - Generate random slot symbols.
 * - Execute slot spinning sequences.
 * - Calculate winning combinations.
 * - Distribute virtual coin rewards.
 * - Save game progress using LocalStorage.
 * - Manage the custom reset confirmation modal.
 *
 * ARCHITECTURE:
 * - Game logic is handled by this module.
 * - UI operations are delegated to components.js.
 * - Game state is maintained independently.
 *
 * NOTE:
 * This game uses virtual coins only.
 * No real-money betting or blockchain transactions.
 * ============================================================
 */


/* ============================================================
   1. COMPONENT IMPORTS
   ============================================================ */

import {
    validateComponents,
    initializeComponents,
    updateBalanceDisplay,
    updateReels,
    startReelAnimation,
    stopReelAnimation,
    updateSpinningReels,
    showGameMessage,
    setSpinButtonDisabled,
    updateSpinButtonLabel,
    elements
} from "./components.js";


/* ============================================================
   2. GAME CONFIGURATION
   ============================================================ */

// Initial player balance
const INITIAL_BALANCE = 1000;

// Cost of each spin
const SPIN_COST = 10;

// Reward for three matching symbols
const THREE_MATCH_REWARD = 100;

// Reward for two matching symbols
const TWO_MATCH_REWARD = 20;

// LocalStorage key
const STORAGE_KEY = "lucky_slot_balance";

// Available slot symbols
const SYMBOLS = [
    "🍒",
    "🍋",
    "🍇",
    "🍉",
    "⭐",
    "💎"
];

// Default slot symbols
const DEFAULT_SYMBOLS = [
    "🍒",
    "🍋",
    "🍇"
];

// Spin animation configuration
const SPIN_INTERVAL = 100;
const SPIN_DURATION = 1500;


/* ============================================================
   3. GAME STATE
   ============================================================ */

// Current player balance
let balance = INITIAL_BALANCE;

// Prevent multiple simultaneous spins
let isSpinning = false;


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
 * Load the saved player balance.
 *
 * @returns {number}
 */
function loadBalance() {
    try {
        const savedBalance = localStorage.getItem(STORAGE_KEY);

        if (savedBalance === null) {
            return INITIAL_BALANCE;
        }

        const parsedBalance = Number(savedBalance);

        if (
            !Number.isSafeInteger(parsedBalance) ||
            parsedBalance < 0
        ) {
            return INITIAL_BALANCE;
        }

        return parsedBalance;

    } catch (error) {
        console.error(
            "Failed to load game balance:",
            error
        );

        return INITIAL_BALANCE;
    }
}


/**
 * Save the current player balance.
 */
function saveBalance() {
    try {
        localStorage.setItem(
            STORAGE_KEY,
            String(balance)
        );

    } catch (error) {
        console.error(
            "Failed to save game balance:",
            error
        );
    }
}


/* ============================================================
   6. BALANCE MANAGEMENT
   ============================================================ */

/**
 * Update the player balance.
 */
function updateBalance() {
    updateBalanceDisplay(balance);
    saveBalance();
}


/**
 * Check whether the player has enough virtual coins.
 *
 * @returns {boolean}
 */
function hasEnoughCoins() {
    return balance >= SPIN_COST;
}


/* ============================================================
   7. RANDOM SYMBOL GENERATOR
   ============================================================ */

/**
 * Generate a random slot symbol.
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
 * Generate the final symbols for all reels.
 *
 * @returns {string[]}
 */
function generateResult() {
    return [
        getRandomSymbol(),
        getRandomSymbol(),
        getRandomSymbol()
    ];
}


/* ============================================================
   8. WINNING SYSTEM
   ============================================================ */

/**
 * Calculate the reward based on matching symbols.
 *
 * @param {string[]} symbols
 * @returns {number}
 */
function calculateReward(symbols) {
    const counts = {};

    symbols.forEach(symbol => {
        counts[symbol] = (counts[symbol] || 0) + 1;
    });

    const highestMatch = Math.max(
        ...Object.values(counts)
    );

    if (highestMatch === 3) {
        return THREE_MATCH_REWARD;
    }

    if (highestMatch === 2) {
        return TWO_MATCH_REWARD;
    }

    return 0;
}


/* ============================================================
   9. REEL ANIMATION
   ============================================================ */

/**
 * Display temporary random symbols during spinning.
 */
function animateReels() {
    const temporarySymbols = [
        getRandomSymbol(),
        getRandomSymbol(),
        getRandomSymbol()
    ];

    updateSpinningReels(temporarySymbols);
}


/**
 * Run the slot animation.
 *
 * @returns {Promise<void>}
 */
function runSpinAnimation() {
    return new Promise(resolve => {
        startReelAnimation();

        const animation = setInterval(
            animateReels,
            SPIN_INTERVAL
        );

        setTimeout(() => {
            clearInterval(animation);
            stopReelAnimation();

            resolve();
        }, SPIN_DURATION);
    });
}


/* ============================================================
   10. GAME RESULT HANDLER
   ============================================================ */

/**
 * Process the final result and distribute rewards.
 *
 * @param {string[]} symbols
 */
function processResult(symbols) {
    const reward = calculateReward(symbols);

    updateReels(symbols);

    if (reward > 0) {
        balance += reward;

        showGameMessage(
            `YOU WIN! +${reward} COINS`,
            "win"
        );

    } else {
        showGameMessage(
            "TRY AGAIN!",
            "lose"
        );
    }

    updateBalance();
}


/* ============================================================
   11. SPIN GAME
   ============================================================ */

/**
 * Execute one complete slot spin.
 */
async function spin() {

    if (isSpinning) {
        return;
    }

    if (!hasEnoughCoins()) {
        showGameMessage(
            "NOT ENOUGH COINS!",
            "warning"
        );

        return;
    }

    isSpinning = true;

    setSpinButtonDisabled(true);
    updateSpinButtonLabel("SPINNING...");

    balance -= SPIN_COST;

    updateBalance();

    showGameMessage(
        "SPINNING...",
        "default"
    );

    try {
        await runSpinAnimation();

        const finalSymbols = generateResult();

        processResult(finalSymbols);

    } catch (error) {
        console.error(
            "Spin operation failed:",
            error
        );

        balance += SPIN_COST;

        updateBalance();

        showGameMessage(
            "GAME ERROR! PLEASE TRY AGAIN.",
            "warning"
        );

    } finally {
        isSpinning = false;

        setSpinButtonDisabled(false);
        updateSpinButtonLabel("SPIN");
    }
}


/* ============================================================
   12. RESET CONFIRMATION MODAL
   ============================================================ */

/**
 * Open the reset confirmation modal.
 */
function openResetModal() {

    if (isSpinning || !resetModal) {
        return;
    }

    resetModal.classList.add("active");
    resetModal.setAttribute("aria-hidden", "false");

    cancelResetButton.focus();
}


/**
 * Close the reset confirmation modal.
 */
function closeResetModal() {

    if (!resetModal) {
        return;
    }

    resetModal.classList.remove("active");
    resetModal.setAttribute("aria-hidden", "true");

    elements.resetButton.focus();
}


/**
 * Confirm and execute the game reset.
 */
function confirmReset() {

    if (isSpinning) {
        closeResetModal();
        return;
    }

    balance = INITIAL_BALANCE;

    updateReels(DEFAULT_SYMBOLS);

    showGameMessage(
        "GOOD LUCK!",
        "default"
    );

    updateBalance();

    closeResetModal();

    console.log(
        "Lucky Slot game has been reset."
    );
}


/* ============================================================
   13. EVENT LISTENERS
   ============================================================ */

/**
 * Register game interface event listeners.
 */
function registerEventListeners() {

    elements.spinButton.addEventListener(
        "click",
        spin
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
   14. GAME INITIALIZATION
   ============================================================ */

/**
 * Initialize the game engine.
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

    balance = loadBalance();

    const initialized = initializeComponents(balance);

    if (!initialized) {
        console.error(
            "Failed to initialize Lucky Slot components."
        );

        return;
    }

    registerEventListeners();

    updateBalance();

    console.log(
        "Lucky Slot V1.2.0 initialized successfully."
    );
}


// Start the game
initializeGame();
