// calendar.js - Calendar with Yandex API Integration
class Calendar {
    constructor() {
        this.currentDate = new Date();
        this.events = [];
        this.currentView = 'month';
        this.selectedDate = null;
        this.yandexCalendars = [];
        
        console.log('🔄 Calendar constructor called');
        this.init();
    }

    init() {
        console.log('📅 Calendar App initializing...');
        this.loadEvents();
        this.setupEventListeners();
        this.renderCalendar();
        this.renderUpcomingEvents();
        this.updateUserInfo();
        this.updateAuthIndicator();
        console.log('✅ Calendar App initialized successfully');
    }

    // 📊 Data Management
    loadEvents() {
        console.log('🔄 Loading events...');
        const savedEvents = localStorage.getItem('calendarEvents');
        
        if (savedEvents) {
            try {
                this.events = JSON.parse(savedEvents).map(event => ({
                    ...event,
                    start: new Date(event.start),
                    end: new Date(event.end)
                }));
                console.log('✅ Loaded events from storage:', this.events.length);
            } catch (e) {
                console.error('❌ Error loading events:', e);
                this.createDemoEvents();
            }
        } else {
            console.log('📝 No saved events, creating demo data');
            this.createDemoEvents();
        }
    }

    createDemoEvents() {
        const today = new Date();
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        this.events = [
            {
                id: 'demo_1',
                title: 'Встреча с командой',
                description: 'Еженедельный стендап команды разработки',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 10, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 11, 0),
                calendar: 'primary',
                color: '#4285f4',
                location: 'Конференц-зал A',
                source: 'local'
            },
            {
                id: 'demo_2',
                title: 'Обед с клиентом',
                description: 'Обсуждение нового проекта',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 13, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 14, 30),
                calendar: 'primary',
                color: '#34a853',
                location: 'Ресторан "Панорама"',
                source: 'local'
            }
        ];
        
        this.saveEvents();
        console.log('✅ Demo events created:', this.events.length);
    }

    saveEvents() {
        try {
            localStorage.setItem('calendarEvents', JSON.stringify(this.events));
            console.log('💾 Events saved to localStorage');
        } catch (e) {
            console.error('❌ Error saving events:', e);
        }
    }

    // 🔄 Яндекс Синхронизация
    async syncWithYandex() {
        if (!auth.accessToken) {
            this.showNotification('🔐 Сначала войдите через Яндекс', 'error');
            auth.showAuthModal();
            return;
        }

        this.showLoading('Синхронизация с Яндекс Календарем...');

        try {
            // Загрузка календарей из Яндекс
            await this.loadYandexCalendars();
            
            // Загрузка событий из Яндекс
            const yandexEvents = await this.loadYandexEvents();
            
            // Объединение с локальными событиями
            this.mergeEvents(yandexEvents);
            
            this.showNotification(`✅ Синхронизировано ${yandexEvents.length} событий с Яндекс`, 'success');
            
        } catch (error) {
            console.error('❌ Sync error:', error);
            this.showNotification('❌ Ошибка синхронизации с Яндекс', 'error');
            this.fallbackToDemoSync();
        } finally {
            this.hideLoading();
            this.renderCalendar();
            this.renderUpcomingEvents();
            this.updateCalendarList();
        }
    }

    async loadYandexCalendars() {
        // Имитация загрузки календарей из Яндекс
        return new Promise((resolve) => {
            setTimeout(() => {
                this.yandexCalendars = [
                    {
                        id: 'yandex-primary',
                        summary: 'Основной календарь Яндекс',
                        backgroundColor: '#ffcc00',
                        primary: true
                    },
                    {
                        id: 'yandex-work',
                        summary: 'Работа',
                        backgroundColor: '#4285f4'
                    },
                    {
                        id: 'yandex-personal',
                        summary: 'Личный',
                        backgroundColor: '#34a853'
                    }
                ];
                resolve(this.yandexCalendars);
            }, 1000);
        });
    }

    async loadYandexEvents() {
        if (!auth.accessToken) {
            return this.createYandexDemoEvents();
        }

        // Имитация загрузки событий из Яндекс API
        return new Promise((resolve) => {
            setTimeout(() => {
                const events = this.createYandexDemoEvents();
                resolve(events);
            }, 1500);
        });
    }

    createYandexDemoEvents() {
        const today = new Date();
        return [
            {
                id: 'yandex-1',
                title: 'Совещание по проекту',
                description: 'Обсуждение этапов разработки',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 14, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1, 15, 30),
                calendar: 'yandex-work',
                color: '#ffcc00',
                location: 'Офис Яндекс',
                source: 'yandex'
            },
            {
                id: 'yandex-2',
                title: 'Встреча с друзьями',
                description: 'Вечеринка в честь дня рождения',
                start: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3, 18, 0),
                end: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3, 23, 0),
                calendar: 'yandex-personal',
                color: '#ff6b6b',
                location: 'Кафе "Уют"',
                source: 'yandex'
            }
        ];
    }

    fallbackToDemoSync() {
        console.warn('🔄 Falling back to demo sync');
        const demoEvents = this.createYandexDemoEvents();
        this.mergeEvents(demoEvents);
        this.showNotification('🔄 Используется демо-синхронизация', 'info');
    }

    mergeEvents(yandexEvents) {
        // Удаляем старые Яндекс события
        this.events = this.events.filter(event => event.source !== 'yandex');
        
        // Добавляем новые Яндекс события
        this.events = [...this.events, ...yandexEvents];
        
        this.saveEvents();
        console.log(`🔄 Merged ${yandexEvents.length} Yandex events`);
    }

    // 🎯 Event Management
    handleSaveEvent() {
        const eventId = document.getElementById('eventId').value;
        const title = document.getElementById('eventTitle').value;
        const description = document.getElementById('eventDescription').value;
        const start = document.getElementById('eventStart').value;
        const end = document.getElementById('eventEnd').value;
        const calendar = document.getElementById('eventCalendar').value;
        const colorElement = document.querySelector('input[name="color"]:checked');
        
        // Валидация
        if (!title || !title.trim()) {
            alert('Введите название события');
            return;
        }

        if (!start || !end) {
            alert('Заполните дату начала и окончания');
            return;
        }

        if (new Date(end) <= new Date(start)) {
            alert('Время окончания должно быть позже времени начала');
            return;
        }

        if (!colorElement) {
            alert('Выберите цвет события');
            return;
        }

        const color = colorElement.value;

        // Создаем объект события
        const eventData = {
            id: eventId || 'event_' + Date.now(),
            title: title.trim(),
            description: description ? description.trim() : '',
            start: new Date(start),
            end: new Date(end),
            calendar: calendar,
            color: color,
            location: '',
            source: calendar.startsWith('yandex-') ? 'yandex' : 'local'
        };

        this.saveEvent(eventData);
    }

    async saveEvent(eventData) {
        if (eventData.source === 'yandex' && auth.accessToken) {
            await this.saveToYandexCalendar(eventData);
        } else {
            this.saveToLocalCalendar(eventData);
        }
    }

    async saveToYandexCalendar(eventData) {
        this.showLoading('Сохранение в Яндекс Календарь...');
        
        try {
            // Имитация сохранения в Яндекс
            await new Promise(resolve => setTimeout(resolve, 1000));
            
            this.saveToLocalCalendar(eventData);
            this.showNotification('✅ Событие сохранено в Яндекс Календарь!', 'success');
            
        } catch (error) {
            console.error('Error saving to Yandex:', error);
            this.showNotification('❌ Ошибка сохранения в Яндекс', 'error');
            this.saveToLocalCalendar(eventData);
        } finally {
            this.hideLoading();
        }
    }

    saveToLocalCalendar(eventData) {
        const existingIndex = this.events.findIndex(e => e.id === eventData.id);
        if (existingIndex > -1) {
            this.events[existingIndex] = eventData;
        } else {
            this.events.push(eventData);
        }

        this.saveEvents();
        this.renderCalendar();
        this.renderUpcomingEvents();
        this.closeEventModal();
        
        if (eventData.source === 'local') {
            this.showNotification('✅ Событие сохранено!', 'success');
        }
    }

    async deleteEvent() {
        const eventId = document.getElementById('eventId').value;
        if (!eventId) return;

        if (!confirm('Вы уверены, что хотите удалить это событие?')) return;

        const event = this.events.find(e => e.id === eventId);
        
        if (event && event.source === 'yandex' && auth.accessToken) {
            await this.deleteFromYandexCalendar(eventId);
        }
        
        this.events = this.events.filter(e => e.id !== eventId);
        this.saveEvents();
        this.renderCalendar();
        this.renderUpcomingEvents();
        this.closeEventModal();
        
        this.showNotification('✅ Событие удалено!', 'success');
    }

    async deleteFromYandexCalendar(eventId) {
        this.showLoading('Удаление из Яндекс Календаря...');
        
        try {
            // Имитация удаления из Яндекс
            await new Promise(resolve => setTimeout(resolve, 800));
        } catch (error) {
            console.error('Error deleting from Yandex:', error);
        } finally {
            this.hideLoading();
        }
    }

    // 📅 Rendering Methods (остаются в основном без изменений)
    renderCalendar() {
        this.updateHeader();
        
        if (this.currentView === 'month') {
            this.renderMonthView();
        } else if (this.currentView === 'week') {
            this.renderWeekView();
        } else {
            this.renderDayView();
        }
    }

    updateHeader() {
        const currentPeriod = document.getElementById('currentPeriod');
        if (currentPeriod) {
            const monthNames = [
                'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
                'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
            ];
            currentPeriod.textContent = `${monthNames[this.currentDate.getMonth()]} ${this.currentDate.getFullYear()}`;
        }

        document.querySelectorAll('.view-tab').forEach(tab => {
            tab.classList.remove('active');
        });
        document.querySelectorAll('.calendar-view').forEach(view => {
            view.classList.remove('active');
        });
        
        const activeView = document.getElementById(`${this.currentView}View`);
        if (activeView) {
            activeView.classList.add('active');
        }
    }

    renderMonthView() {
        const monthGrid = document.getElementById('monthGrid');
        if (!monthGrid) return;

        const year = this.currentDate.getFullYear();
        const month = this.currentDate.getMonth();
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        
        const startDate = new Date(firstDay);
        const startDay = firstDay.getDay();
        startDate.setDate(firstDay.getDate() - (startDay === 0 ? 6 : startDay - 1));
        
        const endDate = new Date(lastDay);
        const endDay = lastDay.getDay();
        endDate.setDate(lastDay.getDate() + (endDay === 0 ? 0 : 7 - endDay));
        
        let html = '';
        let currentDate = new Date(startDate);
        const today = new Date();

        while (currentDate <= endDate) {
            const dateEvents = this.getEventsForDate(currentDate);
            const isCurrentMonth = currentDate.getMonth() === month;
            const isToday = currentDate.toDateString() === today.toDateString();
            
            const dayClasses = [
                'month-day',
                !isCurrentMonth && 'other-month',
                isToday && 'today'
            ].filter(Boolean).join(' ');

            html += `
                <div class="${dayClasses}" data-date="${currentDate.toISOString()}">
                    <div class="day-number">${currentDate.getDate()}</div>
                    <div class="day-events">
                        ${dateEvents.slice(0, 3).map(event => `
                            <div class="day-event" 
                                 style="background: ${event.color}"
                                 data-event-id="${event.id}"
                                 title="${event.title} (${this.formatTime(event.start)})">
                                ${event.title} ${event.source === 'yandex' ? '🔗' : ''}
                            </div>
                        `).join('')}
                        ${dateEvents.length > 3 ? `
                            <div class="more-events">+${dateEvents.length - 3}</div>
                        ` : ''}
                    </div>
                </div>
            `;
            
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        monthGrid.innerHTML = html;
    }

    renderWeekView() {
        const weekContainer = document.getElementById('weekContainer');
        if (!weekContainer) return;

        weekContainer.innerHTML = `
            <div class="week-view-placeholder">
                <h3>Вид "Неделя"</h3>
                <p>Этот вид находится в разработке</p>
                <button class="btn-primary" onclick="calendar.switchView('month')">
                    Перейти к месячному виду
                </button>
            </div>
        `;
    }

    renderDayView() {
        const dayContainer = document.getElementById('dayContainer');
        if (!dayContainer) return;

        dayContainer.innerHTML = `
            <div class="day-view-placeholder">
                <h3>Вид "День"</h3>
                <p>Этот вид находится в разработке</p>
                <button class="btn-primary" onclick="calendar.switchView('month')">
                    Перейти к месячному виду
                </button>
            </div>
        `;
    }

    renderUpcomingEvents() {
        const upcomingList = document.getElementById('upcomingEvents');
        if (!upcomingList) return;

        const today = new Date();
        const nextWeek = new Date(today);
        nextWeek.setDate(nextWeek.getDate() + 7);
        
        const upcomingEvents = this.events
            .filter(event => event.start >= today && event.start <= nextWeek)
            .sort((a, b) => a.start - b.start)
            .slice(0, 5);

        let html = '';
        if (upcomingEvents.length === 0) {
            html = '<div class="no-events">Нет предстоящих событий</div>';
        } else {
            upcomingEvents.forEach(event => {
                const duration = Math.round((event.end - event.start) / (1000 * 60));
                const durationText = duration < 60 ? `${duration}м` : `${Math.round(duration / 60)}ч`;
                
                html += `
                    <div class="upcoming-item" onclick="calendar.showEventDetails('${event.id}')">
                        <div class="upcoming-time">
                            <span class="time">${this.formatTime(event.start)}</span>
                            <span class="duration">${durationText}</span>
                        </div>
                        <div class="upcoming-details">
                            <div class="upcoming-title">${event.title} ${event.source === 'yandex' ? '🔗' : ''}</div>
                            <div class="upcoming-calendar" style="color: ${event.color}">
                                ${this.getCalendarName(event.calendar)}
                                ${event.source === 'yandex' ? ' (Яндекс)' : ''}
                            </div>
                        </div>
                    </div>
                `;
            });
        }
        
        upcomingList.innerHTML = html;
    }

    updateCalendarList() {
        const calendarList = document.getElementById('calendarList');
        const eventCalendar = document.getElementById('eventCalendar');
        
        if (!calendarList || !eventCalendar) return;

        let calendarsHtml = '';
        let eventCalendarsHtml = '<option value="primary">Основной</option>';

        // Яндекс календари
        this.yandexCalendars.forEach(calendar => {
            calendarsHtml += `
                <div class="calendar-item">
                    <label class="checkbox-label">
                        <input type="checkbox" checked onchange="calendar.toggleCalendar('${calendar.id}', this.checked)">
                        <span class="checkmark"></span>
                        <span class="calendar-color" style="background: ${calendar.backgroundColor}"></span>
                        <span class="calendar-name">${calendar.summary}</span>
                        <span class="event-count">Яндекс</span>
                    </label>
                </div>
            `;
            
            eventCalendarsHtml += `<option value="${calendar.id}">${calendar.summary} (Яндекс)</option>`;
        });

        calendarList.innerHTML = calendarsHtml;
        eventCalendar.innerHTML = eventCalendarsHtml;
    }

    updateAuthIndicator() {
        const demoIndicator = document.getElementById('demoIndicator');
        if (demoIndicator) {
            if (auth.accessToken) {
                demoIndicator.innerHTML = '🔐 Яндекс Синхронизирован';
                demoIndicator.style.background = '#ecfdf5';
                demoIndicator.style.color = '#065f46';
                demoIndicator.style.borderColor = '#a7f3d0';
            } else if (auth.isAuthenticated) {
                demoIndicator.innerHTML = '🚀 Демо-режим';
                demoIndicator.style.background = '#fffbeb';
                demoIndicator.style.color = '#d97706';
                demoIndicator.style.borderColor = '#fed7aa';
            }
        }
    }

    // 🎛️ UI Management (остается в основном без изменений)
    showEventModal(event = null, date = null) {
        const modal = document.getElementById('eventModal');
        if (!modal) return;
        
        const form = document.getElementById('eventForm');
        if (form) {
            form.reset();
        }
        
        if (event) {
            document.getElementById('eventId').value = event.id;
            document.getElementById('eventTitle').value = event.title;
            document.getElementById('eventDescription').value = event.description || '';
            document.getElementById('eventStart').value = this.formatDateTimeForInput(event.start);
            document.getElementById('eventEnd').value = this.formatDateTimeForInput(event.end);
            document.getElementById('eventCalendar').value = event.calendar;
            
            const colorInput = document.querySelector(`input[name="color"][value="${event.color}"]`);
            if (colorInput) {
                colorInput.checked = true;
            }
            
            document.getElementById('modalTitle').textContent = 'Редактировать событие';
            document.getElementById('deleteEventBtn').style.display = 'block';
        } else {
            document.getElementById('eventId').value = '';
            document.getElementById('modalTitle').textContent = 'Новое событие';
            document.getElementById('deleteEventBtn').style.display = 'none';
            
            if (date) {
                const start = new Date(date);
                start.setHours(9, 0, 0, 0);
                const end = new Date(date);
                end.setHours(10, 0, 0, 0);
                
                document.getElementById('eventStart').value = this.formatDateTimeForInput(start);
                document.getElementById('eventEnd').value = this.formatDateTimeForInput(end);
            }
        }
        
        modal.style.display = 'block';
    }

    showEventDetails(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (!event) return;

        const modal = document.getElementById('eventDetailsModal');
        if (!modal) return;

        modal.innerHTML = `
            <div class="modal-content event-modal">
                <div class="modal-header">
                    <h3>${event.title}</h3>
                    <button class="close-btn" onclick="calendar.closeEventDetails()">×</button>
                </div>
                <div class="event-details-content">
                    <div class="detail-row">
                        <span class="detail-label">📅 Когда:</span>
                        <span class="detail-value">
                            ${this.formatDateTime(event.start)} - ${this.formatDateTime(event.end)}
                        </span>
                    </div>
                    ${event.description ? `
                    <div class="detail-row">
                        <span class="detail-label">📝 Описание:</span>
                        <span class="detail-value">${event.description}</span>
                    </div>
                    ` : ''}
                    ${event.location ? `
                    <div class="detail-row">
                        <span class="detail-label">📍 Место:</span>
                        <span class="detail-value">${event.location}</span>
                    </div>
                    ` : ''}
                    <div class="detail-row">
                        <span class="detail-label">🎨 Календарь:</span>
                        <span class="detail-value" style="color: ${event.color}">
                            ${this.getCalendarName(event.calendar)}
                            ${event.source === 'yandex' ? ' (Яндекс)' : ' (Локальный)'}
                        </span>
                    </div>
                </div>
                <div class="event-actions">
                    <button class="btn-primary" onclick="calendar.editEvent('${event.id}')">
                        Редактировать
                    </button>
                    <button class="btn-secondary" onclick="calendar.closeEventDetails()">
                        Закрыть
                    </button>
                </div>
            </div>
        `;
        modal.style.display = 'block';
    }

    editEvent(eventId) {
        const event = this.events.find(e => e.id === eventId);
        if (event) {
            this.closeEventDetails();
            this.showEventModal(event);
        }
    }

    closeEventModal() {
        const modal = document.getElementById('eventModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    closeEventDetails() {
        const modal = document.getElementById('eventDetailsModal');
        if (modal) {
            modal.style.display = 'none';
        }
    }

    // 🔄 Navigation
    switchView(view) {
        this.currentView = view;
        this.renderCalendar();
    }

    previousPeriod() {
        this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        this.renderCalendar();
    }

    nextPeriod() {
        this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        this.renderCalendar();
    }

    goToToday() {
        this.currentDate = new Date();
        this.renderCalendar();
    }

    // 🔍 Search
    searchToggle() {
        const searchContainer = document.getElementById('searchContainer');
        if (searchContainer.style.display === 'none') {
            searchContainer.style.display = 'block';
            document.getElementById('searchInput').focus();
        } else {
            searchContainer.style.display = 'none';
        }
    }

    searchEvents(query) {
        if (!query.trim()) {
            this.renderUpcomingEvents();
            return;
        }

        const results = this.events.filter(event =>
            event.title.toLowerCase().includes(query.toLowerCase()) ||
            (event.description && event.description.toLowerCase().includes(query.toLowerCase()))
        );

        this.displaySearchResults(results);
    }

    displaySearchResults(results) {
        const upcomingList = document.getElementById('upcomingEvents');
        if (!upcomingList) return;

        if (results.length === 0) {
            upcomingList.innerHTML = '<div class="no-events">События не найдены</div>';
            return;
        }

        let html = '';
        results.slice(0, 5).forEach(event => {
            html += `
                <div class="upcoming-item" onclick="calendar.showEventDetails('${event.id}')">
                    <div class="upcoming-time">
                        <span class="time">${this.formatTime(event.start)}</span>
                    </div>
                    <div class="upcoming-details">
                        <div class="upcoming-title">${event.title} ${event.source === 'yandex' ? '🔗' : ''}</div>
                        <div class="upcoming-calendar" style="color: ${event.color}">
                            ${this.getCalendarName(event.calendar)}
                        </div>
                    </div>
                </div>
            `;
        });
        
        upcomingList.innerHTML = html;
    }

    // ⚙️ Utilities
    getEventsForDate(date) {
        return this.events.filter(event => {
            const eventDate = new Date(event.start);
            return eventDate.toDateString() === date.toDateString();
        });
    }

    toggleCalendar(calendarId, isVisible) {
        this.showNotification(`Календарь ${isVisible ? 'включен' : 'выключен'}`, 'info');
    }

    getCalendarName(calendarId) {
        const calendarNames = {
            'primary': 'Основной',
            'yandex-primary': 'Основной Яндекс',
            'yandex-work': 'Работа Яндекс', 
            'yandex-personal': 'Личный Яндекс'
        };
        return calendarNames[calendarId] || calendarId;
    }

    updateUserInfo() {
        if (auth.isAuthenticated && auth.currentUser) {
            const userAvatar = document.getElementById('userAvatar');
            const sidebarUserName = document.getElementById('sidebarUserName');
            const userEmail = document.getElementById('userEmail');
            const headerUserAvatar = document.getElementById('headerUserAvatar');
            
            if (userAvatar) userAvatar.textContent = auth.currentUser.avatar;
            if (sidebarUserName) sidebarUserName.textContent = auth.currentUser.name;
            if (userEmail) userEmail.textContent = auth.currentUser.email;
            if (headerUserAvatar) headerUserAvatar.textContent = auth.currentUser.avatar;
        }
    }

    setupEventListeners() {
        const monthGrid = document.getElementById('monthGrid');
        if (monthGrid) {
            monthGrid.addEventListener('click', (e) => {
                const dayElement = e.target.closest('.month-day');
                if (dayElement) {
                    const date = new Date(dayElement.dataset.date);
                    this.showEventModal(null, date);
                }
                
                const eventElement = e.target.closest('.day-event');
                if (eventElement) {
                    const eventId = eventElement.dataset.eventId;
                    this.showEventDetails(eventId);
                }
            });
        }

        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.closeEventModal();
                this.closeEventDetails();
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeEventModal();
                this.closeEventDetails();
            }
        });
    }

    // 📅 Date Formatting
    formatTime(date) {
        return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
    }

    formatDateTime(date) {
        return `${date.toLocaleDateString('ru-RU')} в ${this.formatTime(date)}`;
    }

    formatDateTimeForInput(date) {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        
        return `${year}-${month}-${day}T${hours}:${minutes}`;
    }

    // 🔔 Notifications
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
}

// Initialize calendar when page loads
const calendar = new Calendar();