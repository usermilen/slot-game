
/**
 * ============================================================
 * PROJECT: LUCKY SLOT
 * MODULE: UI COMPONENTS
 * FILE: components.js
 * VERSION: 1.0.0
 * ============================================================
 *
 * PURPOSE:
 * Manages reusable user interface components for Lucky Slot.
 *
 * RESPONSIBILITIES:
 * - Manage the game interface elements.
 * - Update player balance display.
 * - Update slot reel symbols.
 * - Display game messages.
 * - Manage spin button states.
 * - Provide reusable UI functions.
 *
 * ARCHITECTURE:
 * This module handles presentation only.
 * Game rules and reward calculations belong in script.js.
 * ============================================================
 */


/* ============================================================
   1. DOM ELEMENT REFERENCES
   ============================================================ */

/**
 * Store references to the main game elements.
 */
const elements = {
    balance: document.getElementById("balance"),

    result: document.getElementById("result"),

    spinButton: document.getElementById("spinButton"),

    resetButton: document.getElementById("resetButton"),

    reels: [
        document.getElementById("reel1"),
        document.getElementById("reel2"),
        document.getElementById("reel3")
    ]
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
        elements.result,
        elements.spinButton,
        elements.resetButton,
        ...elements.reels
    ];

    const missingElements = requiredElements.filter(
        element => !element
    );

    if (missingElements.length > 0) {
        console.error(
            "Lucky Slot UI initialization failed: Missing DOM elements."
        );

        return false;
    }

    return true;
}


/* ============================================================
   3. BALANCE COMPONENT
   ============================================================ */

/**
 * Update the player's balance display.
 *
 * @param {number} balance
 */
export function updateBalanceDisplay(balance) {
    if (!elements.balance) {
        console.error("Balance element not found.");
        return;
    }

    if (!Number.isSafeInteger(balance) || balance < 0) {
        console.error("Invalid balance value.");
        return;
    }

    elements.balance.textContent =
        balance.toLocaleString("id-ID");
}


/* ============================================================
   4. SLOT REEL COMPONENT
   ============================================================ */

/**
 * Update all three slot reels.
 *
 * @param {string[]} symbols
 */
export function updateReels(symbols) {
    if (!elements.reels.every(Boolean)) {
        console.error("Slot reel elements are missing.");
        return;
    }

    if (!Array.isArray(symbols) || symbols.length !== 3) {
        console.error("Invalid slot symbols.");
        return;
    }

    elements.reels.forEach((reel, index) => {
        reel.textContent = symbols[index];
    });
}


/**
 * Add spinning animation to all reels.
 */
export function startReelAnimation() {
    elements.reels.forEach(reel => {
        if (reel) {
            reel.classList.add("spinning");
        }
    });
}


/**
 * Remove spinning animation from all reels.
 */
export function stopReelAnimation() {
    elements.reels.forEach(reel => {
        if (reel) {
            reel.classList.remove("spinning");
        }
    });
}


/**
 * Display random symbols during spinning.
 *
 * @param {string[]} symbols
 */
export function updateSpinningReels(symbols) {
    updateReels(symbols);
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
   6. BUTTON COMPONENT
   ============================================================ */

/**
 * Update the spin button state.
 *
 * @param {boolean} disabled
 */
export function setSpinButtonDisabled(disabled) {
    if (!elements.spinButton) {
        console.error("Spin button not found.");
        return;
    }

    elements.spinButton.disabled = Boolean(disabled);
}


/**
 * Update the spin button label.
 *
 * @param {string} label
 */
export function updateSpinButtonLabel(label) {
    if (!elements.spinButton) {
        console.error("Spin button not found.");
        return;
    }

    elements.spinButton.textContent = label;
}


/* ============================================================
   7. GAME INTERFACE INITIALIZATION
   ============================================================ */

/**
 * Initialize the game interface with default values.
 *
 * @param {number} initialBalance
 */
export function initializeComponents(initialBalance) {
    if (!validateComponents()) {
        return false;
    }

    updateBalanceDisplay(initialBalance);

    updateReels([
        "🍒",
        "🍋",
        "🍇"
    ]);

    showGameMessage("GOOD LUCK!", "default");

    setSpinButtonDisabled(false);

    updateSpinButtonLabel("SPIN");

    console.log(
        "Lucky Slot UI components initialized successfully."
    );

    return true;
}


/* ============================================================
   8. COMPONENT EXPORTS
   ============================================================ */

/**
 * Export the component element references.
 */
export { elements };
