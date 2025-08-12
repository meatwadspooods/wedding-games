// Game Configuration
const GAME_DATA = {
    categories: [
        {
            title: "Their Favorite Date Spots",
            words: ["CENTRAL PARK", "BROOKLYN BRIDGE", "HIGH LINE", "DUMBO"],
            level: 0, // 0 = yellow (easiest)
            color: 'yellow'
        },
        {
            title: "How They Describe Each Other",
            words: ["FUNNY", "CARING", "ADVENTUROUS", "BRILLIANT"],
            level: 1, // 1 = green
            color: 'green'
        },
        {
            title: "Wedding Menu Items",
            words: ["SALMON", "FILET", "RISOTTO", "TIRAMISU"],
            level: 2, // 2 = blue
            color: 'blue'
        },
        {
            title: "Their Shared Hobbies",
            words: ["HIKING", "COOKING", "TRAVELING", "DANCING"],
            level: 3, // 3 = purple (hardest)
            color: 'purple'
        }
    ]
};

// Game State
let gameState = {
    board: [],
    selected: [],
    found: [],
    mistakes: 0,
    maxMistakes: 4,
    isAnimating: false,
    isShuffling: false
};

// Initialize Game
function initGame() {
    // Reset state
    gameState = {
        board: [],
        selected: [],
        found: [],
        mistakes: 0,
        maxMistakes: 4,
        isAnimating: false,
        isShuffling: false
    };
    
    // Populate board with all words
    gameState.board = GAME_DATA.categories.flatMap(cat => cat.words);
    shuffleArray(gameState.board);
    
    // Render initial state
    renderBoard();
    updateMistakes();
    updateControls();
    
    // Add event listeners
    setupEventListeners();
}

// Setup Event Listeners
function setupEventListeners() {
    const shuffleBtn = document.getElementById('shuffleBtn');
    const deselectBtn = document.getElementById('deselectBtn');
    const submitBtn = document.getElementById('submitBtn');
    
    shuffleBtn.addEventListener('click', animatedShuffle);
    deselectBtn.addEventListener('click', deselectAll);
    submitBtn.addEventListener('click', submitGuess);
    
    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && gameState.selected.length === 4) {
            submitGuess();
        } else if (e.key === 'Escape') {
            deselectAll();
        } else if (e.key === ' ' && e.shiftKey) {
            e.preventDefault();
            animatedShuffle();
        }
    });
}

// Fisher-Yates shuffle
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// Animated Shuffle
function animatedShuffle() {
    if (gameState.isAnimating || gameState.isShuffling) return;
    
    gameState.isShuffling = true;
    
    // Add shuffling animation to all tiles
    const tiles = document.querySelectorAll('.tile');
    tiles.forEach(tile => {
        tile.classList.add('shuffling');
    });
    
    // Wait for animation, then shuffle
    setTimeout(() => {
        shuffleArray(gameState.board);
        renderBoard();
        
        // Remove shuffling class after render
        setTimeout(() => {
            gameState.isShuffling = false;
        }, 400);
    }, 200);
}

// Render Board
function renderBoard() {
    const boardEl = document.getElementById('gameBoard');
    boardEl.innerHTML = '';
    
    gameState.board.forEach((word, index) => {
        const tile = document.createElement('button');
        tile.className = 'tile';
        tile.textContent = word;
        tile.dataset.index = index;
        tile.dataset.word = word;
        
        if (gameState.selected.includes(word)) {
            tile.classList.add('selected');
        }
        
        tile.addEventListener('click', () => toggleTile(word));
        boardEl.appendChild(tile);
    });
}

// Toggle Tile Selection with Animation
function toggleTile(word) {
    if (gameState.isAnimating || gameState.isShuffling) return;
    
    const tile = document.querySelector(`[data-word="${word}"]`);
    
    const index = gameState.selected.indexOf(word);
    if (index > -1) {
        // Deselect
        gameState.selected.splice(index, 1);
        tile.classList.remove('selected');
    } else if (gameState.selected.length < 4) {
        // Select
        gameState.selected.push(word);
        tile.classList.add('selected');
    } else {
        // Already 4 selected - wiggle animation
        const selectedTiles = document.querySelectorAll('.tile.selected');
        selectedTiles.forEach(t => {
            t.style.animation = 'none';
            setTimeout(() => {
                t.style.animation = 'shake 0.3s ease-in-out';
            }, 10);
        });
    }
    
    updateControls();
}

// Deselect All with Animation
function deselectAll() {
    if (gameState.isAnimating || gameState.isShuffling) return;
    
    const selectedTiles = document.querySelectorAll('.tile.selected');
    selectedTiles.forEach((tile, index) => {
        setTimeout(() => {
            tile.classList.remove('selected');
        }, index * 50);
    });
    
    gameState.selected = [];
    updateControls();
}

// Update Controls
function updateControls() {
    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = gameState.selected.length !== 4 || gameState.isAnimating;
}

// Submit Guess
function submitGuess() {
    if (gameState.selected.length !== 4 || gameState.isAnimating) return;
    
    gameState.isAnimating = true;
    
    // Check if selected words form a category
    const foundCategory = GAME_DATA.categories.find(cat => {
        const categoryWords = cat.words;
        return gameState.selected.every(word => categoryWords.includes(word)) &&
               categoryWords.every(word => gameState.selected.includes(word));
    });
    
    if (foundCategory) {
        handleCorrectGuess(foundCategory);
    } else {
        handleIncorrectGuess();
    }
}

// Handle Correct Guess with Animation
function handleCorrectGuess(category) {
    // Add to found categories
    gameState.found.push(category);
    
    // Animate tiles flying away
    const tilesToRemove = [];
    category.words.forEach((word, index) => {
        const tile = document.querySelector(`[data-word="${word}"]`);
        if (tile) {
            tilesToRemove.push(tile);
            setTimeout(() => {
                tile.classList.add('correct');
            }, index * 100);
        }
    });
    
    // Show success message
    setTimeout(() => {
        showMessage('Correct!', 'success');
    }, 200);
    
    // Wait for animation, then update board
    setTimeout(() => {
        // Remove words from board
        gameState.board = gameState.board.filter(word => !category.words.includes(word));
        gameState.selected = [];
        
        // Add found category to display with animation
        displayFoundCategory(category);
        
        // Re-render board
        renderBoard();
        updateControls();
        
        // Check for win
        if (gameState.found.length === 4) {
            setTimeout(() => {
                showWinMessage();
            }, 500);
        } else {
            gameState.isAnimating = false;
        }
    }, 800);
}

// Handle Incorrect Guess with Animation
function handleIncorrectGuess() {
    // Check if one away
    let oneAway = false;
    for (const cat of GAME_DATA.categories) {
        if (gameState.found.includes(cat)) continue;
        
        const overlap = gameState.selected.filter(word => cat.words.includes(word));
        if (overlap.length === 3) {
            oneAway = true;
            break;
        }
    }
    
    // Shake animation for selected tiles
    const tiles = document.querySelectorAll('.tile.selected');
    tiles.forEach(tile => {
        tile.classList.add('shake');
    });
    
    // Increment mistakes
    gameState.mistakes++;
    updateMistakes();
    
    // Show appropriate message
    setTimeout(() => {
        if (oneAway) {
            showMessage('One away...', 'warning');
        } else {
            showMessage('Incorrect', 'error');
        }
    }, 100);
    
    // Clear selection after animation
    setTimeout(() => {
        tiles.forEach(tile => {
            tile.classList.remove('shake');
            tile.classList.remove('selected');
        });
        
        gameState.selected = [];
        updateControls();
        gameState.isAnimating = false;
        
        // Check for game over
        if (gameState.mistakes >= gameState.maxMistakes) {
            setTimeout(() => {
                showGameOver();
            }, 500);
        }
    }, 600);
}

// Update Mistakes Display with Animation
function updateMistakes() {
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, index) => {
        if (index < gameState.mistakes) {
            setTimeout(() => {
                dot.classList.add('used');
            }, index * 100);
        } else {
            dot.classList.remove('used');
        }
    });
}

// Display Found Category with Animation
function displayFoundCategory(category) {
    const container = document.getElementById('foundCategories');
    const categoryEl = document.createElement('div');
    categoryEl.className = `category ${category.color}`;
    categoryEl.style.animationDelay = `${gameState.found.length * 0.1}s`;
    categoryEl.innerHTML = `
        <div class="category-title">${category.title}</div>
        <div class="category-words">${category.words.join(', ')}</div>
    `;
    container.appendChild(categoryEl);
}

// Show Message with Animation
function showMessage(text, type) {
    const messageArea = document.getElementById('messageArea');
    messageArea.innerHTML = `<div class="message ${type}">${text}</div>`;
    
    setTimeout(() => {
        const message = messageArea.querySelector('.message');
        if (message) {
            message.style.opacity = '0';
            message.style.transform = 'translateY(-10px)';
            setTimeout(() => {
                messageArea.innerHTML = '';
            }, 300);
        }
    }, 2000);
}

// Show Win Message with Animation
function showWinMessage() {
    const messageArea = document.getElementById('messageArea');
    messageArea.innerHTML = `
        <div class="message success victory-animation">
            🎉 Congratulations! You found all the connections! 🎉<br>
            Wishing Yousuf & Rushmia a lifetime of happiness! 💕
        </div>
    `;
    
    // Show view results button
    const resultsContainer = document.getElementById('resultsContainer');
    if (resultsContainer) {
        resultsContainer.style.display = 'block';
        
        const viewResultsBtn = document.getElementById('viewResultsBtn');
        if (viewResultsBtn) {
            viewResultsBtn.addEventListener('click', showResults);
        }
    }
    
    // Confetti effect (visual only)
    createConfetti();
}

// Show Game Over with Animation
function showGameOver() {
    gameState.isAnimating = true;
    
    // Show remaining categories
    const remaining = GAME_DATA.categories.filter(cat => !gameState.found.includes(cat));
    remaining.forEach((cat, index) => {
        setTimeout(() => {
            displayFoundCategory(cat);
        }, index * 200);
    });
    
    setTimeout(() => {
        const messageArea = document.getElementById('messageArea');
        messageArea.innerHTML = `
            <div class="message error">
                Game Over! You found ${gameState.found.length} out of 4 groups.<br>
                Better luck next time! 💜
            </div>
        `;
        
        // Show view results button
        const resultsContainer = document.getElementById('resultsContainer');
        if (resultsContainer) {
            resultsContainer.style.display = 'block';
            
            const viewResultsBtn = document.getElementById('viewResultsBtn');
            if (viewResultsBtn) {
                viewResultsBtn.addEventListener('click', showResults);
            }
        }
    }, remaining.length * 200 + 500);
}

// Show Results Summary
function showResults() {
    const messageArea = document.getElementById('messageArea');
    const mistakesText = gameState.mistakes === 0 ? 'Perfect game!' : 
                        gameState.mistakes === 1 ? '1 mistake' : 
                        `${gameState.mistakes} mistakes`;
    
    messageArea.innerHTML = `
        <div class="message success">
            Game Complete!<br>
            Groups found: ${gameState.found.length}/4<br>
            ${mistakesText}<br><br>
            Thanks for playing! 💑
        </div>
    `;
}

// Create Confetti Effect
function createConfetti() {
    const colors = ['#f9df6d', '#a0c35a', '#b0c4ef', '#ba81c5'];
    const container = document.querySelector('.game-wrapper');
    
    for (let i = 0; i < 50; i++) {
        const confetti = document.createElement('div');
        confetti.style.position = 'fixed';
        confetti.style.width = '10px';
        confetti.style.height = '10px';
        confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        confetti.style.left = Math.random() * 100 + '%';
        confetti.style.top = '-10px';
        confetti.style.opacity = '0.8';
        confetti.style.pointerEvents = 'none';
        confetti.style.animation = `fall ${2 + Math.random() * 2}s linear`;
        confetti.style.animationDelay = `${Math.random() * 0.5}s`;
        container.appendChild(confetti);
        
        setTimeout(() => {
            confetti.remove();
        }, 4000);
    }
    
    // Add falling animation
    const style = document.createElement('style');
    style.textContent = `
        @keyframes fall {
            to {
                transform: translateY(100vh) rotate(360deg);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
}

// Start game when DOM is loaded
document.addEventListener('DOMContentLoaded', initGame);