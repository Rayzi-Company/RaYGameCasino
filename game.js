// ========== ИГРОВОЙ ДВИЖОК RAYGAME ==========

let gameBalance = 1000; // Стартовый баланс
let currentGame = null;
let isPlaying = false;

// Инициализация
document.addEventListener('DOMContentLoaded', function() {
    updateBalance();
    setupGames();
});

// Обновление баланса
function updateBalance() {
    const balanceElements = document.querySelectorAll('#balance, #gameBalance, #casinoBalance');
    balanceElements.forEach(el => {
        if (el) el.textContent = gameBalance.toFixed(2);
    });
}

// Настройка игр
function setupGames() {
    // Создаем игровые элементы если их нет
    if (!document.getElementById('gameContainer')) {
        createGameContainer();
    }
}

// Контейнер для игр
function createGameContainer() {
    const container = document.createElement('div');
    container.id = 'gameContainer';
    container.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: none;
        justify-content: center;
        align-items: center;
        z-index: 9999;
    `;
    document.body.appendChild(container);
}

// ========== ИГРА: СЛОТЫ ==========
function playSlots(bet = 10) {
    if (!checkBalance(bet)) return;
    
    showGameWindow('🎰 Слоты', createSlotsUI(bet));
    
    // Ставка
    gameBalance -= bet;
    updateBalance();
    
    // Запуск вращения
    const reels = document.querySelectorAll('.reel');
    reels.forEach((reel, index) => {
        spinReel(reel, index, bet);
    });
}

// Создание UI для слотов
function createSlotsUI(bet) {
    return `
        <div class="slot-machine">
            <div class="reels">
                <div class="reel" id="reel1">🎰</div>
                <div class="reel" id="reel2">🎰</div>
                <div class="reel" id="reel3">🎰</div>
            </div>
            
            <div class="slot-controls">
                <div class="bet-control">
                    <label>Ставка:</label>
                    <input type="range" id="betSlider" min="1" max="100" value="${bet}" 
                           oninput="document.getElementById('betValue').textContent = this.value + '$'">
                    <span id="betValue">${bet}$</span>
                </div>
                
                <button class="btn btn-primary" onclick="spinSlots()">
                    <i class="fas fa-redo"></i> Крутить
                </button>
                
                <button class="btn btn-secondary" onclick="closeGame()">
                    <i class="fas fa-times"></i> Выход
                </button>
            </div>
            
            <div class="slot-result" id="slotResult"></div>
        </div>
    `;
}

// Вращение барабана
function spinReel(reel, index, bet) {
    const symbols = ['🍒', '🍋', '🍊', '⭐', '🔔', '7️⃣', '💎'];
    
    // Анимация вращения
    let spins = 0;
    const spinInterval = setInterval(() => {
        reel.textContent = symbols[Math.floor(Math.random() * symbols.length)];
        spins++;
        
        if (spins > 20 + index * 5) { // Каждый следующий барабан останавливается позже
            clearInterval(spinInterval);
            
            // Проверяем все ли барабаны остановились
            const allStopped = document.querySelectorAll('.reel:not([data-spinning])').length === 3;
            if (allStopped) {
                checkSlotsResult(bet);
            }
        }
    }, 50);
}

// Проверка результата слотов
function checkSlotsResult(bet) {
    const reels = document.querySelectorAll('.reel');
    const results = Array.from(reels).map(reel => reel.textContent);
    
    let winMultiplier = 0;
    let winMessage = '😔 Попробуйте еще раз!';
    
    // Проверка комбинаций
    if (results[0] === '7️⃣' && results[1] === '7️⃣' && results[2] === '7️⃣') {
        winMultiplier = 100; // ДЖЕКПОТ
        winMessage = '🎉 ДЖЕКПОТ! x100!';
    } else if (results[0] === '💎' && results[1] === '💎' && results[2] === '💎') {
        winMultiplier = 50; // 3 алмаза
        winMessage = '💎 Бриллиантовая комбинация! x50';
    } else if (results[0] === results[1] && results[1] === results[2]) {
        winMultiplier = 10; // 3 одинаковых
        winMessage = '🎊 Три в ряд! x10';
    } else if (results[0] === results[1] || results[1] === results[2]) {
        winMultiplier = 2; // 2 одинаковых
        winMessage = '🎯 Две одинаковые! x2';
    }
    
    const winAmount = bet * winMultiplier;
    
    // Добавляем выигрыш
    if (winAmount > 0) {
        gameBalance += winAmount;
        updateBalance();
        
        // Анимация выигрыша
        showWinAnimation(winAmount);
    }
    
    // Показываем результат
    const resultDiv = document.getElementById('slotResult');
    if (resultDiv) {
        resultDiv.innerHTML = `
            <h3>Результат: ${results.join(' ')}</h3>
            <p>Ставка: $${bet}</p>
            <p>Выигрыш: $${winAmount}</p>
            <p class="${winAmount > 0 ? 'win-text' : 'lose-text'}">${winMessage}</p>
        `;
    }
    
    // Звук
    playSound(winAmount > 0 ? 'win' : 'lose');
}

// Вращение слотов
function spinSlots() {
    const bet = parseInt(document.getElementById('betSlider').value);
    if (!checkBalance(bet)) return;
    
    gameBalance -= bet;
    updateBalance();
    
    document.getElementById('slotResult').innerHTML = '<p>🎰 Вращение...</p>';
    
    const reels = document.querySelectorAll('.reel');
    reels.forEach((reel, index) => {
        spinReel(reel, index, bet);
    });
}

// ========== ИГРА: КОСТИ ==========
function playDice(bet = 5) {
    if (!checkBalance(bet)) return;
    
    showGameWindow('🎲 Кости', createDiceUI(bet));
}

// Создание UI для костей
function createDiceUI(bet) {
    return `
        <div class="dice-game">
            <div class="dice-container">
                <div class="dice" id="dice1">⚄</div>
                <div class="dice" id="dice2">⚃</div>
            </div>
            
            <div class="dice-controls">
                <div class="bet-selection">
                    <h4>Выберите ставку:</h4>
                    <div class="bet-buttons">
                        <button class="bet-btn" onclick="setDiceBet(1)">$1</button>
                        <button class="bet-btn" onclick="setDiceBet(5)">$5</button>
                        <button class="bet-btn" onclick="setDiceBet(10)">$10</button>
                        <button class="bet-btn" onclick="setDiceBet(25)">$25</button>
                    </div>
                </div>
                
                <div class="prediction">
                    <h4>Предскажите результат:</h4>
                    <select id="dicePrediction">
                        <option value="over">Больше 7</option>
                        <option value="under">Меньше 7</option>
                        <option value="7">Ровно 7</option>
                        <option value="doubles">Дубль</option>
                    </select>
                </div>
                
                <div class="game-buttons">
                    <button class="btn btn-primary" onclick="rollDice()">
                        <i class="fas fa-dice"></i> Бросить кости
                    </button>
                    <button class="btn btn-secondary" onclick="closeGame()">
                        <i class="fas fa-times"></i> Выход
                    </button>
                </div>
            </div>
            
            <div class="dice-result" id="diceResult">
                <p>Сделайте ставку и бросьте кости!</p>
            </div>
        </div>
    `;
}

// Бросок костей
function rollDice() {
    const bet = parseInt(document.getElementById('diceBet')?.value || 5);
    const prediction = document.getElementById('dicePrediction').value;
    
    if (!checkBalance(bet)) return;
    
    // Вычитаем ставку
    gameBalance -= bet;
    updateBalance();
    
    // Анимация броска
    const dice1 = document.getElementById('dice1');
    const dice2 = document.getElementById('dice2');
    const resultDiv = document.getElementById('diceResult');
    
    resultDiv.innerHTML = '<p>🎲 Бросок...</p>';
    
    let rollCount = 0;
    const rollInterval = setInterval(() => {
        dice1.textContent = getRandomDice();
        dice2.textContent = getRandomDice();
        rollCount++;
        
        if (rollCount > 15) {
            clearInterval(rollInterval);
            
            // Финальные значения
            const diceValue1 = parseInt(dice1.textContent);
            const diceValue2 = parseInt(dice2.textContent);
            const total = diceValue1 + diceValue2;
            
            // Проверка выигрыша
            let winMultiplier = 0;
            let isWin = false;
            
            switch(prediction) {
                case 'over':
                    isWin = total > 7;
                    winMultiplier = isWin ? 1.95 : 0;
                    break;
                case 'under':
                    isWin = total < 7;
                    winMultiplier = isWin ? 1.95 : 0;
                    break;
                case '7':
                    isWin = total === 7;
                    winMultiplier = isWin ? 4 : 0;
                    break;
                case 'doubles':
                    isWin = diceValue1 === diceValue2;
                    winMultiplier = isWin ? 6 : 0;
                    break;
            }
            
            const winAmount = bet * winMultiplier;
            
            // Добавляем выигрыш
            if (winAmount > 0) {
                gameBalance += winAmount;
                updateBalance();
                showWinAnimation(winAmount);
            }
            
            // Показываем результат
            resultDiv.innerHTML = `
                <h3>Результат: ${diceValue1} + ${diceValue2} = ${total}</h3>
                <p>Ставка: $${bet}</p>
                <p>Прогноз: ${getPredictionText(prediction)}</p>
                <p>Выигрыш: $${winAmount}</p>
                <p class="${isWin ? 'win-text' : 'lose-text'}">
                    ${isWin ? '🎉 Вы выиграли!' : '😔 Вы проиграли'}
                </p>
            `;
            
            playSound(isWin ? 'win' : 'lose');
        }
    }, 100);
}

// Получить случайную кость
function getRandomDice() {
    const diceValues = ['⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];
    return diceValues[Math.floor(Math.random() * diceValues.length)];
}

// Текст для прогноза
function getPredictionText(prediction) {
    const texts = {
        'over': 'Больше 7',
        'under': 'Меньше 7',
        '7': 'Ровно 7',
        'doubles': 'Дубль'
    };
    return texts[prediction] || prediction;
}

// Установить ставку для костей
function setDiceBet(amount) {
    const betInput = document.getElementById('diceBet');
    if (betInput) betInput.value = amount;
}

// ========== ИГРА: CRASH ==========
function playCrash(bet = 1) {
    if (!checkBalance(bet)) return;
    
    showGameWindow('🚀 Crash', createCrashUI(bet));
}

// Создание UI для Crash
function createCrashUI(bet) {
    return `
        <div class="crash-game">
            <div class="crash-graph">
                <div class="graph-line" id="crashLine">
                    <div class="multiplier-display" id="multiplier">1.00x</div>
                </div>
            </div>
            
            <div class="crash-controls">
                <div class="bet-input">
                    <label>Ставка:</label>
                    <input type="number" id="crashBet" value="${bet}" min="1" max="1000">
                </div>
                
                <div class="auto-cashout">
                    <label>Авто-выход:</label>
                    <input type="number" id="autoCashout" value="2.00" step="0.1" min="1.1" max="100">
                </div>
                
                <div class="crash-buttons">
                    <button class="btn btn-success" id="placeBetBtn" onclick="placeCrashBet()">
                        <i class="fas fa-rocket"></i> Сделать ставку
                    </button>
                    <button class="btn btn-warning" id="cashoutBtn" onclick="cashout()" disabled>
                        <i class="fas fa-money-bill-wave"></i> Забрать
                    </button>
                    <button class="btn btn-secondary" onclick="closeGame()">
                        <i class="fas fa-times"></i> Выход
                    </button>
                </div>
            </div>
            
            <div class="crash-result" id="crashResult">
                <p>Сделайте ставку перед запуском!</p>
            </div>
            
            <div class="crash-history">
                <h4>Последние игры:</h4>
                <div class="history-list" id="crashHistory">
                    <div class="history-item">1.25x</div>
                    <div class="history-item crash">0.85x</div>
                    <div class="history-item">3.42x</div>
                </div>
            </div>
        </div>
    `;
}

// Ставка в Crash
function placeCrashBet() {
    const betInput = document.getElementById('crashBet');
    const bet = parseFloat(betInput.value);
    
    if (!checkBalance(bet)) return;
    
    // Блокируем кнопки
    document.getElementById('placeBetBtn').disabled = true;
    document.getElementById('cashoutBtn').disabled = false;
    
    // Вычитаем ставку
    gameBalance -= bet;
    updateBalance();
    
    // Запускаем игру
    startCrashGame(bet);
}

// Запуск игры Crash
function startCrashGame(bet) {
    const multiplierDisplay = document.getElementById('multiplier');
    const resultDiv = document.getElementById('crashResult');
    const cashoutBtn = document.getElementById('cashoutBtn');
    
    let multiplier = 1.0;
    let gameActive = true;
    
    resultDiv.innerHTML = '<p>🚀 Игра началась...</p>';
    
    // Анимация роста множителя
    const gameInterval = setInterval(() => {
        if (!gameActive) return;
        
        // Увеличиваем множитель
        multiplier += 0.01;
        multiplierDisplay.textContent = multiplier.toFixed(2) + 'x';
        
        // Анимация линии
        const line = document.getElementById('crashLine');
        const progress = Math.min((multiplier - 1) / 10, 1); // Максимум 10x для отображения
        line.style.width = (progress * 100) + '%';
        
        // Случайный краш
        const crashChance = 0.01 * multiplier; // Чем выше множитель, тем выше шанс краша
        if (Math.random() < crashChance) {
            gameActive = false;
            clearInterval(gameInterval);
            crashGame(bet, multiplier);
        }
    }, 50); // Обновляем каждые 50мс
}

// Краш игры
function crashGame(bet, finalMultiplier) {
    const resultDiv = document.getElementById('crashResult');
    const cashoutBtn = document.getElementById('cashoutBtn');
    
    cashoutBtn.disabled = true;
    
    if (finalMultiplier >= 1.0) {
        // Игрок выиграл если успел вывести
        const winAmount = bet * finalMultiplier;
        gameBalance += winAmount;
        updateBalance();
        
        resultDiv.innerHTML = `
            <h3 class="win-text">💥 Краш на ${finalMultiplier.toFixed(2)}x!</h3>
            <p>Ставка: $${bet}</p>
            <p>Выигрыш: $${winAmount.toFixed(2)}</p>
        `;
        
        playSound('win');
    } else {
        resultDiv.innerHTML = `
            <h3 class="lose-text">💥 Ранний краш!</h3>
            <p>Ставка: $${bet} потеряна</p>
        `;
        
        playSound('lose');
    }
    
    // Разблокируем кнопку ставки
    setTimeout(() => {
        document.getElementById('placeBetBtn').disabled = false;
    }, 2000);
}

// Забрать выигрыш в Crash
function cashout() {
    const betInput = document.getElementById('crashBet');
    const bet = parseFloat(betInput.value);
    const multiplier = parseFloat(document.getElementById('multiplier').textContent);
    
    const winAmount = bet * multiplier;
    gameBalance += winAmount;
    updateBalance();
    
    document.getElementById('crashResult').innerHTML = `
        <h3 class="win-text">✅ Выведено на ${multiplier}x!</h3>
        <p>Выигрыш: $${winAmount.toFixed(2)}</p>
    `;
    
    document.getElementById('cashoutBtn').disabled = true;
    playSound('win');
}

// ========== ОБЩИЕ ФУНКЦИИ ==========

// Проверить баланс
function checkBalance(amount) {
    if (gameBalance < amount) {
        showNotification('Недостаточно средств!', 'error');
        return false;
    }
    return true;
}

// Показать игровое окно
function showGameWindow(title, content) {
    const container = document.getElementById('gameContainer');
    if (!container) return;
    
    container.innerHTML = `
        <div class="game-window">
            <div class="game-header">
                <h2>${title}</h2>
                <button class="close-game" onclick="closeGame()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="game-content">
                ${content}
            </div>
            <div class="game-balance">
                <span>Баланс: $${gameBalance.toFixed(2)}</span>
            </div>
        </div>
    `;
    
    container.style.display = 'flex';
    
    // Добавляем стили для игрового окна
    const style = document.createElement('style');
    style.textContent = `
        .game-window {
            background: #1e293b;
            border-radius: 20px;
            width: 90%;
            max-width: 800px;
            max-height: 90vh;
            overflow-y: auto;
            border: 2px solid #6d28d9;
            box-shadow: 0 20px 60px rgba(0,0,0,0.5);
        }
        
        .game-header {
            background: linear-gradient(135deg, #6d28d9, #0ea5e9);
            padding: 20px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-radius: 18px 18px 0 0;
        }
        
        .game-header h2 {
            color: white;
            margin: 0;
            font-size: 1.8rem;
        }
        
        .close-game {
            background: rgba(255,255,255,0.2);
            border: none;
            color: white;
            width: 40px;
            height: 40px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 1.2rem;
            transition: 0.3s;
        }
        
        .close-game:hover {
            background: rgba(255,255,255,0.3);
            transform: rotate(90deg);
        }
        
        .game-content {
            padding: 30px;
        }
        
        .game-balance {
            background: rgba(0,0,0,0.2);
            padding: 15px 30px;
            text-align: center;
            font-size: 1.2rem;
            font-weight: bold;
            color: #f59e0b;
            border-radius: 0 0 18px 18px;
        }
        
        /* Стили для слотов */
        .slot-machine {
            text-align: center;
        }
        
        .reels {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin: 30px 0;
        }
        
        .reel {
            width: 100px;
            height: 100px;
            background: #0f172a;
            border: 3px solid #6d28d9;
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            transition: transform 0.3s;
        }
        
        .slot-controls {
            margin: 30px 0;
        }
        
        .bet-control {
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 15px;
            margin-bottom: 20px;
        }
        
        #betSlider {
            width: 200px;
        }
        
        /* Стили для костей */
        .dice-game {
            text-align: center;
        }
        
        .dice-container {
            display: flex;
            justify-content: center;
            gap: 40px;
            margin: 30px 0;
        }
        
        .dice {
            width: 80px;
            height: 80px;
            background: linear-gradient(135deg, #6d28d9, #0ea5e9);
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 3rem;
            color: white;
            animation: pulse 1s infinite;
        }
        
        /* Стили для Crash */
        .crash-game {
            text-align: center;
        }
        
        .crash-graph {
            background: #0f172a;
            border-radius: 10px;
            padding: 20px;
            margin: 20px 0;
            position: relative;
            height: 100px;
        }
        
        .graph-line {
            height: 4px;
            background: linear-gradient(90deg, #10b981, #f59e0b, #ef4444);
            width: 0%;
            transition: width 0.1s;
            position: relative;
        }
        
        .multiplier-display {
            position: absolute;
            right: -40px;
            top: -25px;
            background: #1e293b;
            padding: 5px 10px;
            border-radius: 5px;
            border: 1px solid #6d28d9;
            font-weight: bold;
        }
        
        /* Результаты */
        .win-text {
            color: #10b981;
            font-weight: bold;
            font-size: 1.2rem;
        }
        
        .lose-text {
            color: #ef4444;
            font-weight: bold;
            font-size: 1.2rem;
        }
        
        @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
        }
    `;
    document.head.appendChild(style);
}

// Закрыть игру
function closeGame() {
    const container = document.getElementById('gameContainer');
    if (container) {
        container.style.display = 'none';
    }
}

// Анимация выигрыша
function showWinAnimation(amount) {
    const animation = document.createElement('div');
    animation.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        font-size: 3rem;
        font-weight: bold;
        color: #10b981;
        z-index: 10000;
        pointer-events: none;
        animation: floatUp 2s ease-out forwards;
    `;
    
    animation.innerHTML = `+$${amount.toFixed(2)}`;
    
    // Добавляем анимацию
    const style = document.createElement('style');
    style.textContent = `
        @keyframes floatUp {
            0% {
                opacity: 1;
                transform: translate(-50%, -50%) scale(0.5);
            }
            100% {
                opacity: 0;
                transform: translate(-50%, -200%) scale(1.5);
            }
        }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(animation);
    
    // Удаляем через 2 секунды
    setTimeout(() => {
        animation.remove();
        style.remove();
    }, 2000);
}

// Проигрывание звуков
function playSound(type) {
    // В реальном проекте здесь будут звуковые файлы
    console.log(`Playing ${type} sound`);
}

// Уведомления
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;
    
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        display: flex;
        align-items: center;
        gap: 10px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Пополнить баланс
function addBalance(amount) {
    gameBalance += amount;
    updateBalance();
    showNotification(`Баланс пополнен на $${amount}`, 'success');
}

// Сброс игры (для тестов)
function resetGame() {
    gameBalance = 1000;
    updateBalance();
    showNotification('Игра сброшена', 'info');
}

// Экспортируем функции
window.playSlots = playSlots;
window.playDice = playDice;
window.playCrash = playCrash;
window.closeGame = closeGame;
window.addBalance = addBalance;
window.resetGame = resetGame;