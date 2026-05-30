/**
 * AI Chatbot - JavaScript Functionality
 * Handles: messaging, theme toggle, settings, animations, and API calls
 */

// ================================================
// STATE MANAGEMENT
// ================================================

const state = {
    isLoading: false,
    isDarkMode: true,
    chatHistory: [],
    currentTheme: 'dark',
    messageCount: 0
};

// ================================================
// DOM ELEMENTS
// ================================================

const elements = {
    // Chat Elements
    messageForm: document.getElementById('messageForm'),
    messageInput: document.getElementById('messageInput'),
    messagesContainer: document.getElementById('messagesContainer'),
    characterCount: document.getElementById('characterCount'),
    sendBtn: document.getElementById('sendBtn'),

    // Sidebar Elements
    newChatBtn: document.getElementById('newChatBtn'),
    historyList: document.getElementById('historyList'),
    sidebarHeaderActions: document.querySelector('.sidebar-header'),

    // Theme Elements
    themeToggle: document.getElementById('themeToggle'),
    darkTheme: document.getElementById('darkTheme'),
    lightTheme: document.getElementById('lightTheme'),

    // Settings Modal
    settingsBtn: document.getElementById('settingsBtn'),
    settingsModal: document.getElementById('settingsModal'),
    settingsOverlay: document.getElementById('settingsOverlay'),
    closeSettingsBtn: document.getElementById('closeSettingsBtn'),
    closeSettingsBtnFooter: document.getElementById('closeSettingsBtnFooter'),
    exportBtn: document.getElementById('exportBtn'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    // Stats Elements
    totalMessages: document.getElementById('totalMessages'),
    totalConversations: document.getElementById('totalConversations')
};

// ================================================
// INITIALIZATION
// ================================================

document.addEventListener('DOMContentLoaded', () => {
    console.log('🤖 AI Chatbot initialized');
    
    // Initialize theme
    initializeTheme();
    
    // Load chat history
    loadChatHistory();
    
    // Load statistics
    loadStatistics();
    
    // Set up event listeners
    setupEventListeners();
    
    // Focus on input
    elements.messageInput.focus();
});

// ================================================
// THEME MANAGEMENT
// ================================================

/**
 * Initialize theme based on saved preference
 */
function initializeTheme() {
    // Fetch theme from backend
    fetch('/api/settings/theme')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                state.currentTheme = data.theme;
                applyTheme(data.theme);
            }
        })
        .catch(error => console.error('Error loading theme:', error));
}

/**
 * Apply theme to the application
 * @param {string} theme - 'dark' or 'light'
 */
function applyTheme(theme) {
    state.currentTheme = theme;
    
    if (theme === 'light') {
        document.body.classList.add('light-mode');
        elements.lightTheme.checked = true;
        elements.darkTheme.checked = false;
    } else {
        document.body.classList.remove('light-mode');
        elements.darkTheme.checked = true;
        elements.lightTheme.checked = false;
    }
    
    // Save theme preference
    saveThemePreference(theme);
}

/**
 * Save theme preference to backend
 * @param {string} theme - Theme to save
 */
function saveThemePreference(theme) {
    fetch('/api/settings/theme', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ theme: theme })
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                console.log('✅ Theme preference saved:', theme);
            }
        })
        .catch(error => console.error('Error saving theme:', error));
}

// ================================================
// EVENT LISTENERS SETUP
// ================================================

/**
 * Set up all event listeners for the application
 */
function setupEventListeners() {
    // Message form submission
    elements.messageForm.addEventListener('submit', handleSendMessage);
    
    // Character count update
    elements.messageInput.addEventListener('input', updateCharacterCount);
    
    // Theme toggle
    elements.themeToggle.addEventListener('click', toggleTheme);
    elements.darkTheme.addEventListener('change', () => applyTheme('dark'));
    elements.lightTheme.addEventListener('change', () => applyTheme('light'));
    
    // Settings modal
    elements.settingsBtn.addEventListener('click', openSettingsModal);
    elements.closeSettingsBtn.addEventListener('click', closeSettingsModal);
    elements.closeSettingsBtnFooter.addEventListener('click', closeSettingsModal);
    elements.settingsOverlay.addEventListener('click', closeSettingsModal);
    
    // Clear history
    elements.clearHistoryBtn.addEventListener('click', clearChatHistory);
    
    // Export chat
    elements.exportBtn.addEventListener('click', exportChatHistory);
    
    // New chat
    elements.newChatBtn.addEventListener('click', startNewChat);
    
    // Enter key to send message
    elements.messageInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    });
}

// ================================================
// MESSAGE HANDLING
// ================================================

/**
 * Handle sending a message
 * @param {Event} event - Form submit event
 */
async function handleSendMessage(event) {
    event.preventDefault();
    
    const userMessage = elements.messageInput.value.trim();
    
    // Validation
    if (!userMessage) {
        showNotification('Please enter a message', 'error');
        return;
    }
    
    if (userMessage.length > 500) {
        showNotification('Message is too long (max 500 characters)', 'error');
        return;
    }
    
    if (state.isLoading) {
        return;
    }
    
    // Disable input
    state.isLoading = true;
    elements.sendBtn.disabled = true;
    elements.messageInput.disabled = true;
    
    try {
        // Display user message
        displayMessage(userMessage, 'user');
        elements.messageInput.value = '';
        updateCharacterCount();
        
        // Show typing animation
        showTypingAnimation();
        
        // Send message to backend
        const response = await fetch('/api/chat', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ user_message: userMessage })
        });
        
        const data = await response.json();
        
        // Remove typing animation
        removeTypingAnimation();
        
        if (data.success) {
            // Display bot response
            displayMessage(data.bot_response, 'bot', data.timestamp);
            
            // Update chat history
            loadChatHistory();
            
            // Update statistics
            loadStatistics();
            
            // Auto-scroll to bottom
            scrollToBottom();
        } else {
            showNotification(data.error || 'Error sending message', 'error');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        removeTypingAnimation();
        showNotification('An error occurred. Please try again.', 'error');
    } finally {
        // Re-enable input
        state.isLoading = false;
        elements.sendBtn.disabled = false;
        elements.messageInput.disabled = false;
        elements.messageInput.focus();
    }
}

/**
 * Display a message in the chat
 * @param {string} content - Message content
 * @param {string} type - 'user' or 'bot'
 * @param {string} timestamp - Message timestamp
 */
function displayMessage(content, type, timestamp = null) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}-message`;
    
    // Create avatar
    const avatar = document.createElement('div');
    avatar.className = 'message-avatar';
    
    if (type === 'user') {
        avatar.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"/>
            </svg>
        `;
    } else {
        avatar.innerHTML = `
            <svg viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
            </svg>
        `;
    }
    
    // Create message content
    const contentDiv = document.createElement('div');
    contentDiv.className = 'message-content';
    const p = document.createElement('p');
    p.textContent = content;
    contentDiv.appendChild(p);
    
    messageDiv.appendChild(avatar);
    messageDiv.appendChild(contentDiv);
    
    // Add timestamp if provided
    if (timestamp) {
        const timeSpan = document.createElement('span');
        timeSpan.className = 'message-time';
        timeSpan.textContent = formatTime(timestamp);
        messageDiv.appendChild(timeSpan);
    }
    
    elements.messagesContainer.appendChild(messageDiv);
    
    // Auto-scroll
    scrollToBottom();
    
    state.messageCount++;
}

/**
 * Show typing animation
 */
function showTypingAnimation() {
    const template = document.getElementById('typingTemplate');
    const typingDiv = template.content.cloneNode(true);
    elements.messagesContainer.appendChild(typingDiv);
    scrollToBottom();
}

/**
 * Remove typing animation
 */
function removeTypingAnimation() {
    const typingDiv = document.querySelector('.typing-animation');
    if (typingDiv) {
        typingDiv.closest('.message').remove();
    }
}

/**
 * Scroll to bottom of messages
 */
function scrollToBottom() {
    setTimeout(() => {
        elements.messagesContainer.scrollTop = elements.messagesContainer.scrollHeight;
    }, 0);
}

// ================================================
// CHAT HISTORY
// ================================================

/**
 * Load chat history from backend
 */
function loadChatHistory() {
    fetch('/api/history?limit=100')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                state.chatHistory = data.messages;
                updateHistoryList();
            }
        })
        .catch(error => console.error('Error loading history:', error));
}

/**
 * Update history list in sidebar
 */
function updateHistoryList() {
    const historyList = elements.historyList;
    historyList.innerHTML = '';
    
    if (state.chatHistory.length === 0) {
        historyList.innerHTML = '<p class="empty-history">No chat history yet</p>';
        return;
    }
    
    // Display only user messages
    state.chatHistory.forEach(msg => {
        const item = document.createElement('button');
        item.className = 'history-item';
        item.textContent = msg.user_message.substring(0, 40) + (msg.user_message.length > 40 ? '...' : '');
        item.title = msg.user_message;
        
        item.addEventListener('click', () => {
            console.log('Clicked history item:', msg.user_message);
        });
        
        historyList.appendChild(item);
    });
}

/**
 * Clear chat history
 */
function clearChatHistory() {
    if (!confirm('Are you sure you want to clear all chat history? This cannot be undone.')) {
        return;
    }
    
    fetch('/api/history', {
        method: 'DELETE'
    })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                elements.messagesContainer.innerHTML = `
                    <div class="message bot-message welcome-message">
                        <div class="message-avatar">
                            <svg viewBox="0 0 24 24" fill="currentColor">
                                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
                            </svg>
                        </div>
                        <div class="message-content">
                            <p>👋 Hello! I'm your AI Assistant. How can I help you today?</p>
                        </div>
                        <span class="message-time">Just now</span>
                    </div>
                `;
                state.chatHistory = [];
                updateHistoryList();
                loadStatistics();
                showNotification('Chat history cleared', 'success');
            }
        })
        .catch(error => {
            console.error('Error clearing history:', error);
            showNotification('Error clearing history', 'error');
        });
}

/**
 * Start a new chat
 */
function startNewChat() {
    if (state.messageCount === 0) {
        showNotification('Already on a new chat', 'info');
        return;
    }
    
    if (confirm('Start a new chat? Current chat will be saved.')) {
        elements.messagesContainer.innerHTML = `
            <div class="message bot-message welcome-message">
                <div class="message-avatar">
                    <svg viewBox="0 0 24 24" fill="currentColor">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm3.5-9c.83 0 1.5-.67 1.5-1.5S16.33 8 15.5 8 14 8.67 14 9.5s.67 1.5 1.5 1.5zm-7 0c.83 0 1.5-.67 1.5-1.5S9.33 8 8.5 8 7 8.67 7 9.5 7.67 11 8.5 11zm3.5 6.5c2.33 0 4.31-1.46 5.11-3.5H6.89c.8 2.04 2.78 3.5 5.11 3.5z"/>
                    </svg>
                </div>
                <div class="message-content">
                    <p>👋 Hello! I'm your AI Assistant. How can I help you today?</p>
                </div>
                <span class="message-time">Just now</span>
            </div>
        `;
        state.messageCount = 0;
        elements.messageInput.focus();
        showNotification('New chat started', 'success');
    }
}

// ================================================
// STATISTICS
// ================================================

/**
 * Load and display statistics
 */
function loadStatistics() {
    fetch('/api/stats')
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                elements.totalMessages.textContent = data.total_messages;
                elements.totalConversations.textContent = data.total_conversations;
            }
        })
        .catch(error => console.error('Error loading statistics:', error));
}

// ================================================
// THEME TOGGLE
// ================================================

/**
 * Toggle between dark and light mode
 */
function toggleTheme() {
    const newTheme = state.currentTheme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

// ================================================
// SETTINGS MODAL
// ================================================

/**
 * Open settings modal
 */
function openSettingsModal() {
    elements.settingsModal.classList.add('active');
    elements.settingsOverlay.classList.add('active');
    
    // Load current settings
    loadStatistics();
}

/**
 * Close settings modal
 */
function closeSettingsModal() {
    elements.settingsModal.classList.remove('active');
    elements.settingsOverlay.classList.remove('active');
}

// ================================================
// EXPORT FUNCTIONALITY
// ================================================

/**
 * Export chat history as JSON
 */
function exportChatHistory() {
    fetch('/api/export')
        .then(response => response.json())
        .then(data => {
            // Create blob from data
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            
            // Create download link
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `chat-history-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            
            showNotification('Chat history exported', 'success');
        })
        .catch(error => {
            console.error('Error exporting history:', error);
            showNotification('Error exporting chat history', 'error');
        });
}

// ================================================
// UTILITY FUNCTIONS
// ================================================

/**
 * Update character count display
 */
function updateCharacterCount() {
    const length = elements.messageInput.value.length;
    elements.characterCount.textContent = `${length}/500`;
    
    // Visual feedback for near limit
    if (length > 450) {
        elements.characterCount.style.color = '#dc2626';
    } else {
        elements.characterCount.style.color = 'var(--text-secondary)';
    }
}

/**
 * Format timestamp
 * @param {string} timestamp - ISO timestamp string
 * @returns {string} Formatted time
 */
function formatTime(timestamp) {
    try {
        const date = new Date(timestamp);
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) return 'Just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h ago`;
        
        return date.toLocaleDateString();
    } catch {
        return 'Unknown';
    }
}

/**
 * Show notification/toast message
 * @param {string} message - Notification message
 * @param {string} type - 'success', 'error', or 'info'
 */
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        bottom: 20px;
        left: 20px;
        padding: 12px 20px;
        border-radius: 8px;
        font-size: 14px;
        font-weight: 500;
        z-index: 2000;
        animation: slideInUp 300ms ease;
        max-width: 300px;
    `;
    
    // Set color based on type
    const colors = {
        success: { bg: '#10a37f', color: 'white' },
        error: { bg: '#dc2626', color: 'white' },
        info: { bg: '#3b82f6', color: 'white' }
    };
    
    const theme = colors[type] || colors.info;
    notification.style.backgroundColor = theme.bg;
    notification.style.color = theme.color;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideInUp 300ms ease reverse';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// ================================================
// DEBUG & LOGGING
// ================================================

console.log('✅ AI Chatbot script loaded successfully');
console.log('🎨 Theme System: Dark/Light mode toggle available');
console.log('💾 Database: SQLite with chat history storage');
console.log('🚀 Ready to chat!');
