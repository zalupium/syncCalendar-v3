// app.js - Main Page Functionality
class App {
    constructor() {
        this.init();
    }

    init() {
        console.log('🚀 Main app initializing...');
        this.renderCalendarPreview();
        this.setupEventListeners();
        console.log('✅ Main app initialized');
    }

    renderCalendarPreview() {
        const calendarDays = document.getElementById('previewCalendarDays');
        const monthElement = document.getElementById('currentPreviewMonth');
        
        if (!calendarDays || !monthElement) return;

        const today = new Date();
        const year = today.getFullYear();
        const month = today.getMonth();
        
        const monthNames = [
            'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
            'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'
        ];
        
        monthElement.textContent = `${monthNames[month]} ${year}`;

        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const startDate = new Date(firstDay);
        startDate.setDate(startDate.getDate() - firstDay.getDay() + 1);
        
        let html = '';
        let currentDate = new Date(startDate);
        
        for (let i = 0; i < 42; i++) {
            const isCurrentMonth = currentDate.getMonth() === month;
            const isToday = currentDate.toDateString() === today.toDateString();
            const hasEvent = Math.random() > 0.7;
            
            html += `
                <div class="day ${!isCurrentMonth ? 'empty' : ''} ${isToday ? 'today' : ''}">
                    ${isCurrentMonth ? currentDate.getDate() : ''}
                    ${hasEvent && isCurrentMonth ? '<div class="event-dot"></div>' : ''}
                </div>
            `;
            currentDate.setDate(currentDate.getDate() + 1);
        }
        
        calendarDays.innerHTML = html;
    }

    setupEventListeners() {
        // Smooth scrolling for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ 
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }
}

// Global functions
function scrollToFeatures() {
    document.getElementById('features').scrollIntoView({ 
        behavior: 'smooth' 
    });
}

function showSupport() {
    auth.showHelp();
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🌐 Main page loaded');
    window.app = new App();
});