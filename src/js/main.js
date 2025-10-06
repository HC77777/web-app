document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    loadUserData();
});

function initializeApp() {
    console.log('Application initialized');
    checkBrowserSupport();
    setupTheme();
}

function checkBrowserSupport() {
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('/sw.js');
    }
    
    if (window.ResizeObserver) {
        const resizeObserver = new ResizeObserver(entries => {
            for (let entry of entries) {
                console.log('Element resized:', entry.contentRect);
            }
        });
        
        const cards = document.querySelectorAll('.stat-card');
        cards.forEach(card => resizeObserver.observe(card));
    }
    
    if (window.IntersectionObserver) {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('fade-in');
                }
            });
        });
        
        document.querySelectorAll('.stat-card').forEach(card => {
            observer.observe(card);
        });
    }
}

function setupEventListeners() {
    const form = document.querySelector('.data-form');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    }
    
    document.querySelectorAll('nav a').forEach(link => {
        link.addEventListener('click', handleNavigation);
    });
    
    const dialog = document.getElementById('notification-dialog');
    if (dialog) {
        setTimeout(() => {
            dialog.showModal();
        }, 3000);
    }
}

function handleFormSubmit(event) {
    event.preventDefault();
    
    const formData = new FormData(event.target);
    const data = Object.fromEntries(formData.entries());
    
    saveToLocalStorage('formData', data);
    showNotification('Form submitted successfully!');
}

function handleNavigation(event) {
    event.preventDefault();
    const targetId = event.target.getAttribute('href').slice(1);
    
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
        targetElement.scrollIntoView({ behavior: 'smooth' });
    }
}

async function loadUserData() {
    try {
        const response = await fetch('https://api.example.com/user/data');
        const userData = await response.json();
        
        displayUserStats(userData);
        cacheUserData(userData);
    } catch (error) {
        console.error('Failed to load user data:', error);
        loadCachedData();
    }
}

function displayUserStats(data) {
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 3 && data) {
        statCards[0].querySelector('.stat-number').textContent = data.activeUsers || '0';
        statCards[1].querySelector('.stat-number').textContent = '$' + (data.revenue || '0');
        statCards[2].querySelector('.stat-number').textContent = data.conversionRate + '%' || '0%';
    }
}

function saveToLocalStorage(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        console.error('LocalStorage error:', error);
    }
}

function loadFromLocalStorage(key) {
    try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : null;
    } catch (error) {
        console.error('LocalStorage error:', error);
        return null;
    }
}

function cacheUserData(data) {
    if ('caches' in window) {
        caches.open('user-data-v1').then(cache => {
            cache.put('/api/user', new Response(JSON.stringify(data)));
        });
    }
}

function loadCachedData() {
    const cachedData = loadFromLocalStorage('formData');
    if (cachedData) {
        displayUserStats(cachedData);
    }
}

function showNotification(message) {
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Dashboard Update', {
            body: message,
            icon: '/icon.png'
        });
    } else {
        alert(message);
    }
}

function setupTheme() {
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    document.body.classList.toggle('dark-theme', prefersDark);
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

const handleResize = debounce(() => {
    console.log('Window resized');
}, 250);

window.addEventListener('resize', handleResize);

