// Основной JavaScript для RAYGAME

// Глобальные переменные
let currentUser = null;
let selectedDepositMethod = null;
let selectedDepositAmount = 0;

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    loadGames();
    updateStats();
    
    // Проверяем, есть ли сообщение в URL
    const urlParams = new URLSearchParams(window.location.search);
    const message = urlParams.get('message');
    if (message) {
        showNotification(decodeURIComponent(message));
    }
});

// Проверка авторизации
async function checkAuth() {
    try {
        const token = localStorage.getItem('raygame_token');
        if (token) {
            const response = await fetch('/api/auth/verify', {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            
            if (response.ok) {
                const user = await response.json();
                currentUser = user;
                updateUIForLoggedInUser(user);
            } else {
                localStorage.removeItem('raygame_token');
            }
        }
    } catch (error) {
        console.error('Ошибка проверки авторизации:', error);
    }
}

// Обновление UI для авторизованного пользователя
function updateUIForLoggedInUser(user) {
    document.getElementById('userBalance').textContent = `$${user.balance.toFixed(2)}`;
    
    const authButtons = document.querySelector('.auth-buttons');
    if (authButtons) {
        authButtons.innerHTML = `
            <div class="user-dropdown">
                <button class="btn-user" onclick="toggleUserMenu()">
                    <i class="fas fa-user"></i> ${user.username}
                </button>
                <div class="dropdown-menu" id="userMenu">
                    <a href="/profile"><i class="fas fa-user-circle"></i> Профиль</a>
                    <a href="/transactions"><i class="fas fa-history"></i> История</a>
                    <a href="/settings"><i class="fas fa-cog"></i> Настройки</a>
                    <a href="#" onclick="logout()"><i class="fas fa-sign-out-alt"></i> Выйти</a>
                </div>
            </div>
        `;
    }
}

// Загрузка игр
async function loadGames() {
    try {
        const response = await fetch('/api/games');
        const games = await response.json();
        
        const container = document.getElementById('gamesContainer');
        if (container) {
            container.innerHTML = games.map(game => `
                <div class="game-card" onclick="openGame('${game.id}')">
                    <div class="game-image">
                        <i class="${game.icon}"></i>
                    </div>
                    <div class="game-info">
                        <h3 class="game-title">${game.name}</h3>
                        <p class="game-desc">${game.description}</p>
                        <div class="game-meta">
                            <span>От $${game.min_bet}</span>
                            <span>RTP: ${game.rtp}%</span>
                        </div>
                    </div>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Ошибка загрузки игр:', error);
    }
}

// Обновление статистики
async function updateStats() {
    try {
        const response = await fetch('/api/stats');
        const stats = await response.json();
        
        document.getElementById('totalPlayers').textContent = stats.totalPlayers.toLocaleString();
        document.getElementById('totalWins').textContent = `$${stats.totalWins.toLocaleString()}`;
        document.getElementById('totalGames').textContent = stats.totalGames.toLocaleString();
    } catch (error) {
        console.error('Ошибка загрузки статистики:', error);
    }
}

// Модальные окна
function openLoginModal() {
    document.getElementById('loginModal').style.display = 'flex';
    document.getElementById('registerModal').style.display = 'none';
    document.getElementById('depositModal').style.display = 'none';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function openRegisterModal() {
    document.getElementById('registerModal').style.display = 'flex';
    document.getElementById('loginModal').style.display = 'none';
    document.getElementById('depositModal').style.display = 'none';
}

function closeRegisterModal() {
    document.getElementById('registerModal').style.display = 'none';
}

function openDepositModal() {
    if (!currentUser) {
        showNotification('Для пополнения баланса необходимо войти в систему');
        openLoginModal();
        return;
    }
    
    document.getElementById('depositModal').style.display = 'flex';
    document.getElementById('loginModal').style.display = 'none';
    document.getElementById('registerModal').style.display = 'none';
}

function closeDepositModal() {
    document.getElementById('depositModal').style.display = 'none';
}

// Переключение между логином и регистрацией
function switchToRegister() {
    closeLoginModal();
    openRegisterModal();
}

// Выбор метода оплаты
function selectMethod(method) {
    selectedDepositMethod = method;
    
    // Убираем активный класс у всех методов
    document.querySelectorAll('.method').forEach(el => {
        el.classList.remove('active');
    });
    
    // Добавляем активный класс выбранному
    event.currentTarget.classList.add('active');
}

// Выбор суммы
function selectAmount(amount) {
    selectedDepositAmount = amount;
    
    // Убираем активный класс у всех кнопок
    document.querySelectorAll('.amount-btn').forEach(el => {
        el.classList.remove('active');
    });
    
    // Добавляем активный класс выбранной
    event.currentTarget.classList.add('active');
    
    // Очищаем кастомное поле
    document.getElementById('customAmount').value = '';
}

// Обработка кастомной суммы
document.getElementById('customAmount')?.addEventListener('input', function(e) {
    selectedDepositAmount = parseFloat(e.target.value) || 0;
    
    // Убираем активный класс у кнопок фиксированных сумм
    document.querySelectorAll('.amount-btn').forEach(el => {
        el.classList.remove('active');
    });
});

// Процесс пополнения
async function processDeposit() {
    if (!selectedDepositMethod) {
        showNotification('Выберите метод оплаты');
        return;
    }
    
    if (selectedDepositAmount <= 0) {
        showNotification('Введите сумму пополнения');
        return;
    }
    
    try {
        const token = localStorage.getItem('raygame_token');
        const response = await fetch('/api/payment/create-deposit', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                method: selectedDepositMethod,
                amount: selectedDepositAmount,
                currency: 'USD'
            })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            if (result.paymentUrl) {
                // Перенаправляем на страницу оплаты
                window.location.href = result.paymentUrl;
            } else {
                showNotification('Платеж создан. Ожидайте подтверждения');
                closeDepositModal();
                // Обновляем баланс
                currentUser.balance += selectedDepositAmount;
                updateUIForLoggedInUser(currentUser);
            }
        } else {
            showNotification(result.error || 'Ошибка при создании платежа');
        }
    } catch (error) {
        console.error('Ошибка пополнения:', error);
        showNotification('Ошибка сети. Попробуйте позже');
    }
}

// Открытие игры
function openGame(gameId) {
    if (!currentUser) {
        showNotification('Для игры необходимо войти в систему');
        openLoginModal();
        return;
    }
    
    window.location.href = `/casino?game=${gameId}`;
}

// Уведомления
function showNotification(message, type = 'info') {
    // Удаляем старое уведомление
    const oldNotification = document.getElementById('notification');
    if (oldNotification) {
        oldNotification.remove();
    }
    
    // Создаем новое
    const notification = document.createElement('div');
    notification.id = 'notification';
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">&times;</button>
    `;
    
    // Стили для уведомления
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#00cc66' : type === 'error' ? '#ff3366' : '#0066ff'};
        color: white;
        padding: 15px 20px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-width: 300px;
        max-width: 500px;
        z-index: 3000;
        animation: slideIn 0.3s ease;
    `;
    
    document.body.appendChild(notification);
    
    // Автоматическое скрытие через 5 секунд
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

// Анимация появления
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    .user-dropdown {
        position: relative;
        display: inline-block;
    }
    
    .btn-user {
        background: rgba(0, 102, 255, 0.2);
        border: 1px solid var(--primary);
        color: white;
        padding: 10px 20px;
        border-radius: 8px;
        cursor: pointer;
        display: flex;
        align-items: center;
        gap: 8px;
    }
    
    .dropdown-menu {
        display: none;
        position: absolute;
        top: 100%;
        right: 0;
        background: var(--gray);
        min-width: 200px;
        border-radius: 8px;
        border: 1px solid var(--primary);
        margin-top: 5px;
        z-index: 1000;
    }
    
    .dropdown-menu a {
        display: block;
        padding: 12px 20px;
        color: white;
        text-decoration: none;
        border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }
    
    .dropdown-menu a:last-child {
        border-bottom: none;
    }
    
    .dropdown-menu a:hover {
        background: rgba(0, 102, 255, 0.1);
        color: var(--primary);
    }
`;
document.head.appendChild(style);

function toggleUserMenu() {
    const menu = document.getElementById('userMenu');
    if (menu) {
        menu.style.display = menu.style.display === 'block' ? 'none' : 'block';
    }
}

// Закрытие меню при клике вне его
document.addEventListener('click', function(event) {
    const userMenu = document.getElementById('userMenu');
    const userBtn = document.querySelector('.btn-user');
    
    if (userMenu && userBtn && !userBtn.contains(event.target) && !userMenu.contains(event.target)) {
        userMenu.style.display = 'none';
    }
});

// Выход из системы
function logout() {
    localStorage.removeItem('raygame_token');
    currentUser = null;
    location.reload();
}

// Обработчики форм
document.getElementById('loginForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const data = {
        login: formData.get('login'),
        password: formData.get('password')
    };
    
    try {
        const response = await fetch('/api/auth/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            localStorage.setItem('raygame_token', result.token);
            showNotification('Успешный вход!', 'success');
            closeLoginModal();
            location.reload();
        } else {
            showNotification(result.error || 'Ошибка входа', 'error');
        }
    } catch (error) {
        showNotification('Ошибка сети', 'error');
    }
});

document.getElementById('registerForm')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const formData = new FormData(this);
    const data = {
        username: formData.get('username'),
        email: formData.get('email'),
        password: formData.get('password')
    };
    
    try {
        const response = await fetch('/api/auth/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        });
        
        const result = await response.json();
        
        if (response.ok) {
            showNotification('Регистрация успешна! Войдите в систему', 'success');
            closeRegisterModal();
            openLoginModal();
        } else {
            showNotification(result.error || 'Ошибка регистрации', 'error');
        }
    } catch (error) {
        showNotification('Ошибка сети', 'error');
    }
});