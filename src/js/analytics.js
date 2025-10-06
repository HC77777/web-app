const analytics = {
    sessionId: null,
    events: [],
    
    init() {
        this.sessionId = this.generateSessionId();
        this.trackPageView();
        this.setupTracking();
    },
    
    generateSessionId() {
        if (globalThis.crypto && crypto.randomUUID) {
            return crypto.randomUUID();
        }
        return 'session-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
    },
    
    trackPageView() {
        const pageData = {
            url: window.location.href,
            title: document.title,
            timestamp: Date.now(),
            sessionId: this.sessionId
        };
        
        this.events.push(pageData);
        this.sendToServer(pageData);
    },
    
    setupTracking() {
        document.addEventListener('click', (event) => {
            this.trackEvent('click', {
                element: event.target.tagName,
                text: event.target.textContent.slice(0, 50)
            });
        });
        
        const performanceObserver = new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) {
                this.trackPerformance(entry);
            }
        });
        
        performanceObserver.observe({ entryTypes: ['measure', 'navigation'] });
    },
    
    trackEvent(eventName, data) {
        const event = {
            name: eventName,
            data: data,
            timestamp: Date.now(),
            sessionId: this.sessionId
        };
        
        this.events.push(event);
        
        if (this.events.length > 50) {
            this.flushEvents();
        }
    },
    
    trackPerformance(entry) {
        this.trackEvent('performance', {
            name: entry.name,
            duration: entry.duration,
            startTime: entry.startTime
        });
    },
    
    async sendToServer(data) {
        try {
            await fetch('https://analytics.example.com/track', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(data)
            });
        } catch (error) {
            console.error('Analytics error:', error);
        }
    },
    
    flushEvents() {
        const eventsCopy = this.events.slice();
        this.events = [];
        this.sendToServer({ events: eventsCopy });
    }
};

async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
            await navigator.clipboard.writeText(text);
            console.log('Text copied to clipboard');
        } catch (error) {
            console.error('Failed to copy:', error);
        }
    } else {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        document.body.appendChild(textarea);
        textarea.select();
        document.execCommand('copy');
        document.body.removeChild(textarea);
    }
}

function processData(items) {
    const flattened = items.flat();
    const mapped = flattened.flatMap(item => [item, item * 2]);
    const filtered = mapped.filter(value => value > 10);
    
    return filtered;
}

function findElement(array, target) {
    const index = array.findIndex(item => item.id === target);
    const lastMatch = array.findLastIndex(item => item.id === target);
    const element = array.at(-1);
    
    return { index, lastMatch, element };
}

async function fetchAllData(urls) {
    try {
        const results = await Promise.any(urls.map(url => fetch(url)));
        return await results.json();
    } catch (error) {
        console.error('All requests failed:', error);
        return null;
    }
}

async function loadResources(tasks) {
    const results = await Promise.allSettled(tasks);
    const successful = results.filter(r => r.status === 'fulfilled');
    return successful.map(r => r.value);
}

function checkObjectProperties(obj) {
    if (Object.hasOwn(obj, 'data')) {
        return obj.data;
    }
    return null;
}

function processText(text) {
    const replaced = text.replaceAll('old', 'new');
    const matches = Array.from(text.matchAll(/\d+/g));
    return { replaced, matches };
}

function sortArray(array) {
    const reversed = array.toReversed();
    const sorted = array.toSorted((a, b) => a - b);
    const spliced = array.toSpliced(1, 2, 'inserted');
    
    return { reversed, sorted, spliced };
}

document.addEventListener('DOMContentLoaded', () => {
    analytics.init();
});

window.addEventListener('beforeunload', () => {
    analytics.flushEvents();
});

