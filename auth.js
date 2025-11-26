// auth.js - Complete Yandex OAuth Integration
class Auth {
    constructor() {
        this.CLIENT_ID = 'e90411e68af24c83aba97d8c1aa2a020'; // ЗАМЕНИТЕ на ваш Client ID
        this.REDIRECT_URI = window.location.origin + window.location.pathname;
        this.isAuthenticated = false;
        this.currentUser = null;
        this.accessToken = null;
        
        console.log('🔐 Auth system initializing...');
        this.init();
    }

    init() {
        this.handleOAuthCallback();
        this.loadAuthState();
        this.setupEventListeners();
        this.updateUI();
    }

    // Обработка callback от Яндекс OAuth
    handleOAuthCallback() {
        const hash = window.location.hash.substring(1);
        const params = new URLSearchParams(hash);
        
        const accessToken = params.get('access_token');
        const tokenType = params.get('token_type');
        const expiresIn = params.get('expires_in');
        const state = params.get('state');
        
        if (accessToken) {
            this.accessToken = accessToken;
            
            // Убираем токен из URL
            window.history.replaceState({}, document.title, window.location.pathname);
            
            this.loadUserInfo();
        }
    }

    // Полная Яндекс OAuth авторизация
    async yandexAuth() {
        const state = this.generateState();
        localStorage.setItem('yandex_oauth_state', state);
        
        const authUrl = new URL('https://oauth.yandex.ru/authorize');
        authUrl.searchParams.set('response_type', 'token');
        authUrl.searchParams.set('client_id', this.CLIENT_ID);
        authUrl.searchParams.set('redirect_uri', this.REDIRECT_URI);
        authUrl.searchParams.set('scope', 'login:info login:email');
        authUrl.searchParams.set('state', state);
        
        console.log('🔐 Redirecting to Yandex OAuth...');
        window.location.href = authUrl.toString();
    }

    // Загрузка информации о пользователе
    async loadUserInfo() {
        if (!this.accessToken) return;

        this.showLoading('Загрузка информации...');

        try {
            const response = await fetch('https://login.yandex.ru/info', {
                headers: {
                    'Authorization': `OAuth ${this.accessToken}`
                }
            });
            
            if (response.ok) {
                const userInfo = await response.json();
                
                this.isAuthenticated = true;
                this.currentUser = {
                    id: userInfo.id,
                    name: userInfo.real_name || userInfo.display_name || userInfo.login,
                    email: userInfo.default_email,
                    avatar: userInfo.default_avatar_id ? 
                        `https://avatars.yandex.net/get-yapic/${userInfo.default_avatar_id}/islands-200` : '👤'
                };

                this.saveAuthState();
                this.showNotification(`✅ Добро пожаловать, ${this.currentUser.name}!`, 'success');
                this.updateUI();
                this.closeModal();
                
            } else {
                throw new Error('Failed to load user info');
            }
        } catch (error) {
            console.error('Error loading user info:', error);
            this.showErrorMessage('Ошибка загрузки информации пользователя');
            this.fallbackToDemo();
        } finally {
            this.hideLoading();
        }
    }

    // Демо-режим как fallback
    demoAuth() {
        console.log('🚀 Activating demo mode...');
        
        this.isAuthenticated = true;
        this.currentUser = {
            name: 'Демо Пользователь',
            email: 'demo@synccalendar.com',
            avatar: '👤'
        };
        
        this.saveAuthState();
        this.showNotification('🎮 Демо-режим активирован!', 'success');
        this.updateUI();
        this.closeModal();
        
        this.redirectToCalendarIfNeeded();
    }

    fallbackToDemo() {
        console.warn('🔄 Falling back to demo mode');
        this.demoAuth();
    }

    // Выход из системы
    async signOut() {
        this.isAuthenticated = false;
        this.currentUser = null;
        this.accessToken = null;
        this.clearAuth();
        this.showNotification('👋 Вы вышли из системы', 'info');
        this.updateUI();
        
        // Перенаправляем на Яндекс для полного выхода
        setTimeout(() => {
            window.location.href = 'https://yandex.ru';
        }, 1000);
    }

    // Управление состоянием
    loadAuthState() {
        const savedAuth = localStorage.getItem('yandexAuth');
        const savedDemo = localStorage.getItem('demoAuth');
        
        if (savedAuth) {
            try {
                const authData = JSON.parse(savedAuth);
                this.isAuthenticated = true;
                this.currentUser = authData.user;
                this.accessToken = authData.accessToken;
                console.log('✅ Loaded authenticated user:', this.currentUser.name);
            } catch (e) {
                console.error('Error loading auth:', e);
                this.clearAuth();
            }
        } else if (savedDemo) {
            try {
                const demoData = JSON.parse(savedDemo);
                this.isAuthenticated = true;
                this.currentUser = demoData.user;
                console.log('✅ Loaded demo user:', this.currentUser.name);
            } catch (e) {
                console.error('Error loading demo:', e);
                this.clearAuth();
            }
        }
    }

    saveAuthState() {
        if (this.isAuthenticated && this.currentUser) {
            const authData = {
                user: this.currentUser,
                accessToken: this.accessToken,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('yandexAuth', JSON.stringify(authData));
            localStorage.removeItem('demoAuth');
        }
    }

    saveDemoState() {
        if (this.isAuthenticated && this.currentUser) {
            const demoData = {
                user: this.currentUser,
                timestamp: new Date().toISOString()
            };
            localStorage.setItem('demoAuth', JSON.stringify(demoData));
            localStorage.removeItem('yandexAuth');
        }
    }

    clearAuth() {
        localStorage.removeItem('yandexAuth');
        localStorage.removeItem('demoAuth');
    }

    // Навигация
    redirectToCalendar() {
        if (this.isAuthenticated) {
            window.location.href = 'calendar.html';
        } else {
            this.showAuthModal();
        }
    }

    redirectToCalendarIfNeeded() {
        if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
            setTimeout(() => {
                this.redirectToCalendar();
            }, 1500);
        }
    }

    redirectToHome() {
        window.location.href = 'index.html';
    }

    redirectToAccount() {
        this.showAccountMenu();
    }

    // UI Methods
    showAuthModal() {
        const modal = document.getElementById('authModal');
        const modalBody = document.getElementById('modalBody');
        
        modalBody.innerHTML = `
            <div class="auth-modal">
                <div class="auth-header">
                    <h3>🔐 Подключение Яндекс Календаря</h3>
                    <p>Безопасное подключение через официальный Яндекс OAuth</p>
                </div>
                
                <div class="auth-content">
                    <button class="btn-auth-yandex" onclick="auth.yandexAuth()">
                        <span class="auth-icon">Я</span>
                        Войти через Яндекс
                    </button>
                    
                    <div class="auth-demo" onclick="auth.demoAuth()">
                        <div class="demo-header">
                            <span>🚀 Демо-режим</span>
                            <small>Попробовать без входа</small>
                        </div>
                        <p>Ознакомьтесь с функциями в демо-режиме. Все данные сохраняются локально.</p>
                    </div>
                </div>

                <div class="auth-features">
                    <div class="auth-feature">
                        <span class="feature-icon">✓</span>
                        <span>Полная синхронизация</span>
                    </div>
                    <div class="auth-feature">
                        <span class="feature-icon">✓</span>
                        <span>Безопасность Яндекс</span>
                    </div>
                    <div class="auth-feature">
                        <span class="feature-icon">✓</span>
                        <span>Бесплатно навсегда</span>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    showAccountMenu() {
        const modal = document.getElementById('authModal');
        const modalBody = document.getElementById('modalBody');
        
        const isYandexUser = this.accessToken !== null;
        
        modalBody.innerHTML = `
            <div class="account-modal">
                <div class="account-header">
                    <div class="user-avatar">${this.currentUser?.avatar || '👤'}</div>
                    <div class="user-info">
                        <h4>${this.currentUser?.name || 'Пользователь'}</h4>
                        <p>${this.currentUser?.email || 'Не авторизован'}</p>
                        <small>${isYandexUser ? '🔐 Яндекс ID' : '🚀 Демо-режим'}</small>
                    </div>
                </div>
                
                <div class="account-actions">
                    <button class="account-btn" onclick="auth.redirectToCalendar()">
                        <span class="btn-icon">📅</span>
                        Мой календарь
                    </button>
                    <button class="account-btn" onclick="auth.syncCalendar()">
                        <span class="btn-icon">🔄</span>
                        Синхронизировать
                    </button>
                    <button class="account-btn" onclick="auth.showHelp()">
                        <span class="btn-icon">❓</span>
                        Помощь
                    </button>
                </div>
                
                <div class="account-footer">
                    <button class="btn-logout" onclick="auth.signOut()">
                        🚪 Выйти из аккаунта
                    </button>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    syncCalendar() {
        if (window.calendar) {
            window.calendar.syncWithYandex();
        }
        this.closeModal();
    }

    showHelp() {
        const modal = document.getElementById('authModal');
        const modalBody = document.getElementById('modalBody');
        
        modalBody.innerHTML = `
            <div class="help-modal">
                <div class="modal-header">
                    <h3>❓ Помощь и поддержка</h3>
                    <button class="btn-back" onclick="auth.showAccountMenu()">← Назад</button>
                </div>
                
                <div class="help-content">
                    <div class="help-item">
                        <h4>📞 Техническая поддержка</h4>
                        <p>support@synccalendar.com</p>
                    </div>
                    
                    <div class="help-item">
                        <h4>💬 Чат поддержки</h4>
                        <p>Telegram: @synccalendar_support</p>
                    </div>
                    
                    <div class="help-item">
                        <h4>🔧 Настройка Яндекс OAuth</h4>
                        <p>Для работы с Яндекс Календарем необходимо настроить OAuth в Яндекс ID</p>
                        <small>Client ID: ${this.CLIENT_ID || 'не настроен'}</small>
                    </div>
                </div>
            </div>
        `;
        
        modal.style.display = 'block';
    }

    closeModal() {
        const modal = document.getElementById('authModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    updateUI() {
        this.updateNavigation();
        this.updateHeroSection();
    }

    updateNavigation() {
        const navAuthBtn = document.getElementById('navAuthBtn');
        const calendarBtn = document.getElementById('calendarBtn');
        const mainAuthBtn = document.getElementById('mainAuthBtn');
        const ctaAuthBtn = document.getElementById('ctaAuthBtn');
        
        if (navAuthBtn) {
            if (this.isAuthenticated) {
                navAuthBtn.textContent = this.currentUser?.name?.split(' ')[0] || 'Календарь';
                navAuthBtn.onclick = () => this.redirectToCalendar();
            } else {
                navAuthBtn.textContent = 'Подключить календарь';
                navAuthBtn.onclick = () => this.showAuthModal();
            }
        }
        
        if (calendarBtn) {
            calendarBtn.style.display = this.isAuthenticated ? 'flex' : 'none';
            calendarBtn.onclick = () => this.redirectToCalendar();
        }
        
        if (mainAuthBtn) {
            mainAuthBtn.onclick = () => this.showAuthModal();
        }
        
        if (ctaAuthBtn) {
            ctaAuthBtn.onclick = () => this.showAuthModal();
        }
    }

    updateHeroSection() {
        if (!this.isAuthenticated) return;

        const heroTitle = document.querySelector('.hero-title');
        const heroDescription = document.querySelector('.hero-description');
        const heroActions = document.querySelector('.hero-actions');
        
        if (heroTitle && this.currentUser) {
            heroTitle.innerHTML = `Добро пожаловать, <span class="gradient-text">${this.currentUser.name.split(' ')[0]}!</span>`;
        }
        
        if (heroDescription) {
            if (this.accessToken) {
                heroDescription.textContent = 'Ваш Яндекс Календарь успешно подключен. Все события синхронизированы и готовы к использованию.';
            } else {
                heroDescription.textContent = 'Демо-режим активирован. Для полной синхронизации войдите через Яндекс.';
            }
        }
        
        if (heroActions) {
            heroActions.innerHTML = `
                <button class="btn-hero-primary" onclick="auth.redirectToCalendar()">
                    <span class="btn-icon">📅</span>
                    Перейти в календарь
                </button>
                <button class="btn-hero-secondary" onclick="auth.showAccountMenu()">
                    Настройки аккаунта
                </button>
            `;
        }
    }

    // Utility methods
    generateState() {
        return Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    }

    showLoading(message = 'Загрузка...') {
        let loader = document.getElementById('loadingOverlay');
        if (!loader) {
            loader = document.createElement('div');
            loader.id = 'loadingOverlay';
            loader.className = 'loading-overlay';
            loader.innerHTML = `
                <div class="loading-content">
                    <div class="loading-spinner"></div>
                    <p class="loading-text">${message}</p>
                </div>
            `;
            document.body.appendChild(loader);
        }
        loader.style.display = 'flex';
    }

    hideLoading() {
        const loader = document.getElementById('loadingOverlay');
        if (loader) {
            loader.style.display = 'none';
        }
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.innerHTML = `
            <span>${message}</span>
            <button onclick="this.parentElement.remove()">×</button>
        `;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            if (notification.parentElement) {
                notification.remove();
            }
        }, 4000);
    }

    showSuccessMessage(message) {
        this.showNotification(message, 'success');
    }

    showErrorMessage(message) {
        this.showNotification(message, 'error');
    }

    setupEventListeners() {
        // Close modal when clicking outside
        document.addEventListener('click', (e) => {
            const modal = document.getElementById('authModal');
            if (e.target === modal) {
                this.closeModal();
            }
        });

        // Close modal with ESC key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeModal();
            }
        });
    }
}

// Initialize
const auth = new Auth();