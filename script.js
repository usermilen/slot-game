
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: GAME ENGINE
 * FILE: script.js
 * VERSION: 1.0.0
 * ============================================================
 *
 * PURPOSE:
 * Controls the main gameplay logic of the virtual slot machine.
 *
 * RESPONSIBILITIES:
 * - Manage the player's virtual coin balance.
 * - Generate random slot symbols.
 * - Run slot spinning animations.
 * - Calculate winning combinations.
 * - Award virtual coin rewards.
 * - Save game progress using LocalStorage.
 * - Reset the game to its initial state.
 *
 * NOTE:
 * This game uses virtual coins only.
 * No real-money betting or blockchain transactions.
 * ============================================================
 */


/* ============================================================
   1. GAME CONFIGURATION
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


/* ============================================================
   2. DOM ELEMENTS
   ============================================================ */

// Player balance display
const balanceElement = document.getElementById("balance");

// Game result display
const resultElement = document.getElementById("result");

// Game buttons
const spinButton = document.getElementById("spinButton");
const resetButton = document.getElementById("resetButton");

// Slot reels
const reels = [
    document.getElementById("reel1"),
    document.getElementById("reel2"),
    document.getElementById("reel3")
];


/* ============================================================
   3. GAME STATE
   ============================================================ */

// Current player balance
let balance = loadBalance();

// Prevent multiple simultaneous spins
let isSpinning = false;


/* ============================================================
   4. LOCAL STORAGE
   ============================================================ */

/**
 * Load the saved player balance.
 *
 * Returns the initial balance when no valid
 * saved balance exists.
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
        console.error("Failed to load game balance:", error);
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
        console.error("Failed to save game balance:", error);
    }
}


/* ============================================================
   5. BALANCE MANAGEMENT
   ============================================================ */

/**
 * Update the balance display and save progress.
 */
function updateBalance() {
    balanceElement.textContent =
        balance.toLocaleString("id-ID");

    saveBalance();
}


/**
 * Check whether the player has enough coins.
 */
function hasEnoughCoins() {
    return balance >= SPIN_COST;
}


/* ============================================================
   6. RANDOM SYMBOL GENERATOR
   ============================================================ */

/**
 * Generate a random slot symbol.
 */
function getRandomSymbol() {
    const index = Math.floor(
        Math.random() * SYMBOLS.length
    );

    return SYMBOLS[index];
}


/**
 * Generate the final symbols for all reels.
 */
function generateResult() {
    return [
        getRandomSymbol(),
        getRandomSymbol(),
        getRandomSymbol()
    ];
}


/* ============================================================
   7. WINNING SYSTEM
   ============================================================ */

/**
 * Calculate the reward based on matching symbols.
 *
 * Three matching symbols:
 * Award 100 virtual coins.
 *
 * Two matching symbols:
 * Award 20 virtual coins.
 *
 * No matching symbols:
 * Award zero coins.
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
   8. REEL ANIMATION
   ============================================================ */

/**
 * Start the spinning animation.
 */
function startReelAnimation() {
    reels.forEach(reel => {
        reel.classList.add("spinning");
    });
}


/**
 * Stop the spinning animation.
 */
function stopReelAnimation() {
    reels.forEach(reel => {
        reel.classList.remove("spinning");
    });
}


/**
 * Display temporary random symbols during spinning.
 */
function updateReelAnimation() {
    reels.forEach(reel => {
        reel.textContent = getRandomSymbol();
    });
}


/**
 * Display the final slot result.
 */
function displayResult(symbols) {
    reels.forEach((reel, index) => {
        reel.textContent = symbols[index];
    });
}


/* ============================================================
   9. GAME RESULT HANDLER
   ============================================================ */

/**
 * Process the final result and distribute rewards.
 */
function processResult(symbols) {
    const reward = calculateReward(symbols);

    if (reward > 0) {
        balance += reward;

        resultElement.textContent =
            `YOU WIN! +${reward} COINS`;

    } else {
        resultElement.textContent =
            "TRY AGAIN!";
    }

    updateBalance();
}


/* ============================================================
   10. SPIN GAME
   ============================================================ */

/**
 * Execute one complete slot spin.
 */
async function spin() {

    // Prevent simultaneous spins
    if (isSpinning) {
        return;
    }

    // Check player balance
    if (!hasEnoughCoins()) {
        resultElement.textContent =
            "NOT ENOUGH COINS!";

        return;
    }

    // Lock the game
    isSpinning = true;
    spinButton.disabled = true;

    // Deduct spin cost
    balance -= SPIN_COST;

    updateBalance();

    resultElement.textContent = "SPINNING...";

    // Start animation
    startReelAnimation();

    const animation = setInterval(() => {
        updateReelAnimation();
    }, 100);

    // Wait for animation
    await new Promise(resolve => {
        setTimeout(resolve, 1500);
    });

    // Stop animation
    clearInterval(animation);

    stopReelAnimation();

    // Generate final result
    const finalSymbols = generateResult();

    // Display final symbols
    displayResult(finalSymbols);

    // Calculate and distribute rewards
    processResult(finalSymbols);

    // Unlock the game
    isSpinning = false;
    spinButton.disabled = false;
}


/* ============================================================
   11. RESET GAME
   ============================================================ */

/**
 * Restore the initial balance and game state.
 */
function resetGame() {

    // Prevent reset during spinning
    if (isSpinning) {
        return;
    }

    const confirmed = confirm(
        "Are you sure you want to reset your game?"
    );

    if (!confirmed) {
        return;
    }

    // Restore initial balance
    balance = INITIAL_BALANCE;

    // Restore default symbols
    displayResult([
        "🍒",
        "🍋",
        "🍇"
    ]);

    // Reset result message
    resultElement.textContent = "GOOD LUCK!";

    // Save updated balance
    updateBalance();
}


/* ============================================================
   12. EVENT LISTENERS
   ============================================================ */

// Spin button
spinButton.addEventListener("click", spin);

// Reset button
resetButton.addEventListener("click", resetGame);


/* ============================================================
   13. GAME INITIALIZATION
   ============================================================ */

/**
 * Initialize the game interface.
 */
function initializeGame() {

    // Display saved balance
    updateBalance();

    // Restore default slot symbols
    displayResult([
        "🍒",
        "🍋",
        "🍇"
    ]);

    // Set initial result message
    resultElement.textContent = "GOOD LUCK!";

    // Enable spin button
    spinButton.disabled = false;

    console.log("Lucky Slot V1.0 initialized successfully.");
}


// Start the game
initializeGame();
