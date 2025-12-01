// Enhanced NFC Mobile App Frontend dengan semua fitur baru

// DOM Elements
const loginScreen = document.getElementById('loginScreen');
const registerScreen = document.getElementById('registerScreen');
const mainAppScreen = document.getElementById('mainAppScreen');
const showRegisterBtn = document.getElementById('showRegister');
const showLoginBtn = document.getElementById('showLogin');
const loginBtn = document.getElementById('loginBtn');
const registerBtn = document.getElementById('registerBtn');
const logoutBtn = document.getElementById('logoutBtn');
const togglePasswordBtns = document.querySelectorAll('.toggle-password');

// Modal Elements
const topupModal = document.getElementById('topupModal');
const promoModal = document.getElementById('promoModal');
const redeemModal = document.getElementById('redeemModal');
const analyticsModal = document.getElementById('analyticsModal');
const fraudAlertsModal = document.getElementById('fraudAlertsModal');
const topupBtn = document.getElementById('topupBtn');
const loyaltyBtn = document.getElementById('loyaltyBtn');
const redeemBtn = document.getElementById('redeemBtn');
const promoAction = document.getElementById('promoAction');
const analyticsBtn = document.getElementById('analyticsBtn');
const fraudAlertsBtn = document.getElementById('fraudAlertsBtn');
const closeModals = document.querySelectorAll('.close-modal');

// NFC Elements
const nfcCountdown = document.getElementById('nfcCountdown');
const nfcInstructions = document.getElementById('nfcInstructions');

// System Elements
const systemStatus = document.getElementById('systemStatus');

// Current user data
let currentUser = null;
let availablePromotions = [];
let nfcSession = null;
let nfcCountdownInterval = null;
let enhancedNFCManager = null;

// API Base URL
const API_BASE = 'http://localhost:3000/api';

// Enhanced NFC Manager Class
class EnhancedNFCManager {
    constructor() {
        this.maxRetries = 3;
        this.retryCount = 0;
        this.currentSession = null;
    }

    async startEnhancedSession(amount, promoCode = null) {
        try {
            const deviceFingerprint = this.getDeviceFingerprint();
            
            const response = await fetch(`${API_BASE}/nfc/session-enhanced`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    amount: amount,
                    promo_code: promoCode,
                    device_fingerprint: deviceFingerprint
                })
            });

            const data = await response.json();

            if (data.success) {
                this.currentSession = {
                    token: data.session_token,
                    expiresAt: new Date(data.expires_at),
                    amount: amount,
                    promoCode: promoCode,
                    traceId: data.trace_id,
                    fraudCheck: data.fraud_check
                };

                this.showFraudCheckStatus(data.fraud_check);
                this.startEnhancedCountdown();
                return true;
            } else {
                throw new Error(data.message);
            }
        } catch (error) {
            console.error('Enhanced NFC session error:', error);
            throw error;
        }
    }

    async completeEnhancedTopup() {
        if (!this.currentSession) {
            throw new Error('No active NFC session');
        }

        try {
            const deviceFingerprint = this.getDeviceFingerprint();
            
            const response = await fetch(`${API_BASE}/nfc/complete-enhanced`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    session_token: this.currentSession.token,
                    device_fingerprint: deviceFingerprint
                })
            });

            const data = await response.json();

            if (data.success) {
                this.retryCount = 0;
                this.showSuccessMessage(data);
                return data;
            } else {
                if (data.can_retry && this.retryCount < this.maxRetries) {
                    this.retryCount++;
                    this.updateRetryUI();
                    await this.delay(1000 * this.retryCount);
                    return this.completeEnhancedTopup();
                } else {
                    throw new Error(data.message);
                }
            }
        } catch (error) {
            console.error('Enhanced NFC complete error:', error);
            throw error;
        }
    }

    startEnhancedCountdown() {
        nfcCountdown.style.display = 'block';
        nfcInstructions.style.display = 'block';
        
        if (nfcCountdownInterval) clearInterval(nfcCountdownInterval);
        
        nfcCountdownInterval = setInterval(() => {
            if (!this.currentSession) {
                clearInterval(nfcCountdownInterval);
                return;
            }

            const now = new Date();
            const timeLeft = this.currentSession.expiresAt - now;
            
            if (timeLeft <= 0) {
                clearInterval(nfcCountdownInterval);
                this.handleNFCSessionExpired();
                return;
            }

            const secondsLeft = Math.floor(timeLeft / 1000);
            
            // Update countdown dengan status retry
            let statusText = `Tap NFC within ${secondsLeft}s`;
            if (this.retryCount > 0) {
                statusText += ` (Retry ${this.retryCount}/${this.maxRetries})`;
            }
            
            nfcCountdown.textContent = statusText;

            // Update UI berdasarkan waktu dan retry count
            if (secondsLeft < 10) {
                nfcCountdown.className = 'nfc-countdown final-attempt';
            } else if (this.retryCount > 0) {
                nfcCountdown.className = 'nfc-countdown retry';
            } else {
                nfcCountdown.className = 'nfc-countdown';
            }
        }, 1000);
    }

    updateRetryUI() {
        if (nfcCountdown) {
            nfcCountdown.textContent = `Retrying... (${this.retryCount}/${this.maxRetries})`;
            nfcCountdown.className = 'nfc-countdown retry';
        }
    }

    showFraudCheckStatus(fraudCheck) {
        if (fraudCheck.riskScore > 0.5) {
            this.showNotification('warning', 'Security Check', 
                `Risk score: ${fraudCheck.riskScore}. Transaction is being monitored.`);
        }
    }

    showSuccessMessage(data) {
        const message = `Top-up successful! 
Amount: Rp${data.data.amount.toLocaleString()}
Reference: ${data.data.nfc_reference}
Trace ID: ${data.data.trace_id}`;
        
        this.showNotification('success', 'Top-up Completed', message);
    }

    handleNFCSessionExpired() {
        this.showNotification('error', 'Session Expired', 'NFC session expired. Please try again.');
        this.reset();
    }

    getDeviceFingerprint() {
        const fingerprint = {
            userAgent: navigator.userAgent,
            language: navigator.language,
            platform: navigator.platform,
            cookies: navigator.cookieEnabled,
            timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
            screen: `${screen.width}x${screen.height}`,
            time: new Date().getTime()
        };
        return btoa(JSON.stringify(fingerprint));
    }

    delay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    showNotification(type, title, message) {
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification-toast ${type}`;
        notification.innerHTML = `
            <div class="notification-icon">
                <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'exclamation-circle'}"></i>
            </div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="close-notification">&times;</button>
        `;

        document.body.appendChild(notification);

        // Auto remove after 5 seconds
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 5000);

        // Close button
        notification.querySelector('.close-notification').addEventListener('click', () => {
            notification.parentNode.removeChild(notification);
        });
    }

    reset() {
        this.retryCount = 0;
        this.currentSession = null;
        if (nfcCountdownInterval) {
            clearInterval(nfcCountdownInterval);
            nfcCountdownInterval = null;
        }
        
        if (nfcCountdown) {
            nfcCountdown.style.display = 'none';
            nfcCountdown.className = 'nfc-countdown';
        }
        
        if (nfcInstructions) {
            nfcInstructions.style.display = 'none';
        }
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    console.log('🚀 Enhanced NFC Pay App Initialized');
    
    // Initialize Enhanced NFC Manager
    enhancedNFCManager = new EnhancedNFCManager();
    
    // Setup event listeners
    setupEventListeners();
    
    // Check system status
    checkSystemStatus();
    
    // Start periodic status checks
    setInterval(checkSystemStatus, 30000);
    
    // Setup network monitoring
    setupNetworkMonitoring();
}

function setupEventListeners() {
    // Auth events
    showRegisterBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        switchScreen(loginScreen, registerScreen);
    });

    showLoginBtn?.addEventListener('click', (e) => {
        e.preventDefault();
        switchScreen(registerScreen, loginScreen);
    });
    
    // Initialize new features after login
    if (mainAppScreen) {
        const observer = new MutationObserver((mutations) => {
            if (mainAppScreen.classList.contains('active')) {
                initializeNewFeatures();
                observer.disconnect();
            }
        });
        observer.observe(mainAppScreen, { attributes: true, attributeFilter: ['class'] });
    }

    loginBtn?.addEventListener('click', async () => {
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;
        
        if (!email || !password) {
            showNotification('error', 'Error', 'Please fill in all fields');
            return;
        }
        
        await loginUserEnhanced(email, password);
    });

    registerBtn?.addEventListener('click', async () => {
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('registerConfirmPassword').value;
        const acceptTerms = document.getElementById('acceptTerms').checked;
        
        if (!name || !email || !password || !confirmPassword) {
            showNotification('error', 'Error', 'Please fill in all fields');
            return;
        }
        
        if (password !== confirmPassword) {
            showNotification('error', 'Error', 'Passwords do not match');
            return;
        }
        
        if (!acceptTerms) {
            showNotification('error', 'Error', 'Please accept the terms and conditions');
            return;
        }
        
        await registerUserEnhanced(name, email, password);
    });

    logoutBtn?.addEventListener('click', () => {
        logoutUser();
    });

    // Modal events
    topupBtn?.addEventListener('click', () => {
        loadPromotionsForTopup();
        openModal(topupModal);
    });

    loyaltyBtn?.addEventListener('click', () => {
        loadLoyaltyInfo();
        openModal(redeemModal);
    });

    redeemBtn?.addEventListener('click', () => {
        loadLoyaltyInfo();
        openModal(redeemModal);
    });

    promoAction?.addEventListener('click', () => {
        loadPromotionsList();
        openModal(promoModal);
    });

    analyticsBtn?.addEventListener('click', () => {
        loadEnhancedAnalytics();
        openModal(analyticsModal);
    });

    fraudAlertsBtn?.addEventListener('click', () => {
        loadFraudAlerts();
        openModal(fraudAlertsModal);
    });

    // Improved modal close handler
    closeModals.forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.stopPropagation();
            const modal = btn.closest('.modal');
            if (modal) {
                closeModal(modal);
            }
        });
    });

    // Close modal when clicking outside
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                closeModal(modal);
            }
        });
    });
    
    // Prevent modal content click from closing modal
    document.querySelectorAll('.modal-content').forEach(content => {
        content.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });

    // Top-up functionality
    document.getElementById('topupAmount')?.addEventListener('input', updateTopupSummary);
    document.getElementById('promoSelect')?.addEventListener('change', updateTopupSummary);
    document.getElementById('confirmTopup')?.addEventListener('click', processEnhancedTopup);

    // Redeem functionality
    document.getElementById('redeemPoints')?.addEventListener('input', updateRedeemSummary);
    document.getElementById('confirmRedeem')?.addEventListener('click', processRedeem);

    // Toggle Password Visibility
    togglePasswordBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const type = input.getAttribute('type') === 'password' ? 'text' : 'password';
            input.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    });
}

function switchScreen(hideScreen, showScreen) {
    hideScreen.classList.remove('active');
    showScreen.classList.add('active');
}

// Enhanced Authentication
async function loginUserEnhanced(email, password) {
    try {
        loginBtn.textContent = 'Security Check...';
        loginBtn.disabled = true;

        const deviceFingerprint = enhancedNFCManager.getDeviceFingerprint();
        const deviceName = getDeviceName();

        const response = await fetch(`${API_BASE}/login-enhanced`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                email, 
                password,
                device_fingerprint: deviceFingerprint,
                device_name: deviceName
            })
        });

        const data = await response.json();

        if (data.success) {
            currentUser = data.user;
            await loadUserData();
            await loadPromotions();
            await loadNotifications(); // Load notifications after login
            
            // Show device info if new device
            if (data.device_info.is_new_device) {
                showNotification('info', 'New Device', 
                    `Logged in from new device: ${data.device_info.device_name}`);
            }
            
            switchScreen(loginScreen, mainAppScreen);
            showNotification('success', 'Welcome Back', `Hello ${currentUser.name}!`);
        } else {
            showNotification('error', 'Login Failed', data.message);
        }
    } catch (error) {
        console.error('Enhanced login error:', error);
        showNotification('error', 'Connection Error', 'Cannot connect to server');
    } finally {
        loginBtn.textContent = 'Sign In';
        loginBtn.disabled = false;
    }
}

async function registerUserEnhanced(name, email, password) {
    try {
        registerBtn.textContent = 'Creating Account...';
        registerBtn.disabled = true;

        const deviceFingerprint = enhancedNFCManager.getDeviceFingerprint();
        const deviceName = getDeviceName();

        const response = await fetch(`${API_BASE}/register-enhanced`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                name, 
                email, 
                password,
                device_fingerprint: deviceFingerprint,
                device_name: deviceName
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('success', 'Registration Successful', 'Please login with your new account');
            switchScreen(registerScreen, loginScreen);
            clearRegistrationForm();
        } else {
            showNotification('error', 'Registration Failed', data.message);
        }
    } catch (error) {
        console.error('Enhanced registration error:', error);
        showNotification('error', 'Connection Error', 'Cannot connect to server');
    } finally {
        registerBtn.textContent = 'Create Account';
        registerBtn.disabled = false;
    }
}

function getDeviceName() {
    const userAgent = navigator.userAgent;
    if (/iPhone|iPad|iPod/.test(userAgent)) return 'iOS Device';
    if (/Android/.test(userAgent)) return 'Android Device';
    if (/Windows/.test(userAgent)) return 'Windows PC';
    if (/Mac/.test(userAgent)) return 'Mac Computer';
    return 'Web Browser';
}

function logoutUser() {
    currentUser = null;
    enhancedNFCManager.reset();
    switchScreen(mainAppScreen, loginScreen);
    clearLoginForm();
    showNotification('info', 'Logged Out', 'You have been successfully logged out');
}

// Enhanced NFC Top-up Process
async function processEnhancedTopup() {
    const amount = parseFloat(document.getElementById('topupAmount').value);
    const promoCode = document.getElementById('promoSelect').value;

    // Validasi amount
    const amountValidation = validateTopupAmount(amount);
    if (!amountValidation.valid) {
        showNotification('error', 'Invalid Amount', amountValidation.message);
        return;
    }

    // Check offline status
    if (!navigator.onLine) {
        await queueOfflineTransaction(amount, promoCode);
        return;
    }

    try {
        document.getElementById('confirmTopup').textContent = 'Security Check...';
        document.getElementById('confirmTopup').disabled = true;

        // Start enhanced NFC session
        const sessionStarted = await enhancedNFCManager.startEnhancedSession(amount, promoCode || null);
        
        if (sessionStarted) {
            document.getElementById('confirmTopup').textContent = 'Tap NFC Card Now';
            document.getElementById('confirmTopup').onclick = completeEnhancedTopup;
        }
    } catch (error) {
        console.error('Enhanced top-up error:', error);
        showNotification('error', 'Top-up Failed', error.message);
        
        resetTopupUI();
    }
}

async function completeEnhancedTopup() {
    try {
        document.getElementById('confirmTopup').textContent = 'Processing...';
        document.getElementById('confirmTopup').disabled = true;

        const result = await enhancedNFCManager.completeEnhancedTopup();
        
        // Update UI dengan data terbaru
        currentUser = result.data.user;
        await loadUserData();
        
        showNotification('success', 'Success!', `Top-up of Rp${result.data.amount.toLocaleString()} completed`);
        
        closeModal(topupModal);
        resetTopupForm();
        enhancedNFCManager.reset();
        
    } catch (error) {
        showNotification('error', 'NFC Failed', error.message);
        resetTopupUI();
    }
}

function resetTopupUI() {
    document.getElementById('confirmTopup').textContent = 'Confirm Top-Up';
    document.getElementById('confirmTopup').disabled = false;
    document.getElementById('confirmTopup').onclick = processEnhancedTopup;
    enhancedNFCManager.reset();
}

function resetTopupForm() {
    document.getElementById('topupAmount').value = '';
    document.getElementById('promoSelect').value = '';
    updateTopupSummary();
}

// Offline Support
async function queueOfflineTransaction(amount, promoCode) {
    try {
        const deviceFingerprint = enhancedNFCManager.getDeviceFingerprint();
        
        const response = await fetch(`${API_BASE}/transactions/queue`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.id,
                amount: amount,
                type: 'income',
                category: 'topup',
                description: `Offline NFC top-up${promoCode ? ` with promo ${promoCode}` : ''}`,
                device_fingerprint: deviceFingerprint
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('info', 'Queued', 'Transaction queued for offline processing');
            storeOfflineTransaction(amount, data.queue_id);
            topupModal.classList.remove('active');
            resetTopupForm();
        }
    } catch (error) {
        showNotification('error', 'Queue Failed', 'Failed to queue offline transaction');
    }
}

function storeOfflineTransaction(amount, queueId) {
    const offlineTransactions = JSON.parse(localStorage.getItem('offlineTransactions') || '[]');
    offlineTransactions.push({
        id: queueId,
        amount: amount,
        timestamp: new Date().toISOString(),
        status: 'queued'
    });
    localStorage.setItem('offlineTransactions', JSON.stringify(offlineTransactions));
    updateOfflineBadge();
}

function updateOfflineBadge() {
    const offlineTransactions = JSON.parse(localStorage.getItem('offlineTransactions') || '[]');
    const badge = document.getElementById('offlineBadge') || createOfflineBadge();
    badge.textContent = offlineTransactions.length;
    badge.style.display = offlineTransactions.length > 0 ? 'flex' : 'none';
}

function createOfflineBadge() {
    const badge = document.createElement('div');
    badge.id = 'offlineBadge';
    badge.className = 'offline-badge';
    badge.style.display = 'none';
    document.querySelector('.header-actions').appendChild(badge);
    return badge;
}

// Enhanced Analytics
async function loadEnhancedAnalytics() {
    try {
        showLoading('analyticsContent', 'Loading analytics...');
        
        const response = await fetch(`${API_BASE}/analytics/transactions/${currentUser.id}?period=month`);
        const data = await response.json();
        
        if (data.success) {
            displayEnhancedAnalytics(data);
        } else {
            showError('analyticsContent', 'Failed to load analytics');
        }
    } catch (error) {
        console.error('Analytics error:', error);
        showError('analyticsContent', 'Cannot load analytics');
    }
}

function displayEnhancedAnalytics(analyticsData) {
    const container = document.getElementById('analyticsContent');
    
    container.innerHTML = `
        <div class="analytics-header">
            <h4>Transaction Analytics (${analyticsData.period})</h4>
        </div>
        
        <div class="analytics-grid">
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-chart-line"></i>
                </div>
                <div class="analytics-info">
                    <span>Total Transactions</span>
                    <strong>${analyticsData.summary.total_count}</strong>
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-money-bill-wave"></i>
                </div>
                <div class="analytics-info">
                    <span>Total Amount</span>
                    <strong>Rp${analyticsData.summary.total_amount?.toLocaleString() || '0'}</strong>
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-percentage"></i>
                </div>
                <div class="analytics-info">
                    <span>Success Rate</span>
                    <strong>${((1 - analyticsData.summary.failed_count / analyticsData.summary.total_count) * 100).toFixed(1)}%</strong>
                </div>
            </div>
            
            <div class="analytics-card">
                <div class="analytics-icon">
                    <i class="fas fa-shield-alt"></i>
                </div>
                <div class="analytics-info">
                    <span>Avg Risk Score</span>
                    <strong>${(analyticsData.risk_analysis.avg_risk_score || 0).toFixed(2)}</strong>
                </div>
            </div>
        </div>
        
        <div class="analytics-section">
            <h5>Categories Breakdown</h5>
            <div class="categories-list">
                ${analyticsData.categories.map(cat => `
                    <div class="category-item">
                        <span class="category-name">${cat.category}</span>
                        <span class="category-amount">Rp${cat.total?.toLocaleString() || '0'}</span>
                        <span class="category-count">${cat.count} transactions</span>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

// Fraud Alerts
async function loadFraudAlerts() {
    try {
        showLoading('fraudAlertsContent', 'Loading security alerts...');
        
        const response = await fetch(`${API_BASE}/fraud/alerts/${currentUser.id}`);
        const data = await response.json();
        
        if (data.success) {
            displayFraudAlerts(data.alerts);
        } else {
            showError('fraudAlertsContent', 'Failed to load alerts');
        }
    } catch (error) {
        console.error('Fraud alerts error:', error);
        showError('fraudAlertsContent', 'Cannot load security alerts');
    }
}

function displayFraudAlerts(alerts) {
    const container = document.getElementById('fraudAlertsContent');
    
    if (alerts.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-shield-check"></i>
                <p>No security alerts found</p>
                <small>Your account is secure</small>
            </div>
        `;
        return;
    }
    
    container.innerHTML = `
        <div class="alerts-list">
            ${alerts.map(alert => `
                <div class="alert-item ${alert.resolved ? 'resolved' : 'active'}">
                    <div class="alert-header">
                        <div class="alert-type">${alert.alert_type}</div>
                        <div class="alert-risk">Risk: ${alert.risk_score}</div>
                    </div>
                    <div class="alert-description">${alert.description}</div>
                    <div class="alert-date">${new Date(alert.created_at).toLocaleDateString()}</div>
                    <div class="alert-status">${alert.resolved ? 'Resolved' : 'Active'}</div>
                </div>
            `).join('')}
        </div>
    `;
}

// System Status Monitoring
async function checkSystemStatus() {
    try {
        const response = await fetch(`${API_BASE}/system/status`);
        const data = await response.json();
        
        if (data.success) {
            updateSystemStatusUI(data.system_status);
        }
    } catch (error) {
        updateSystemStatusUI({ 
            nfc_gateway: { isAvailable: false },
            database: 'disconnected',
            fraud_system: 'offline',
            notifications: 'offline'
        });
    }
}

// Update system status dengan timestamp
function updateSystemStatusUI(status) {
    const lastUpdated = document.getElementById('lastUpdated');
    if (lastUpdated) {
        lastUpdated.textContent = 'Just now';
    }
    
    // Update floating system status
    if (systemStatus) {
        const isHealthy = status.nfc_gateway.isAvailable && 
                         status.database === 'connected' &&
                         status.fraud_system === 'operational';
        
        systemStatus.className = `system-status ${isHealthy ? 'online' : 'offline'}`;
        systemStatus.innerHTML = `
            <i class="fas fa-${isHealthy ? 'check-circle' : 'exclamation-triangle'}"></i>
            <span>System ${isHealthy ? 'Online' : 'Degraded'}</span>
        `;
    }
    
    // Update NFC gateway status
    const nfcStatus = document.getElementById('nfcGatewayStatus');
    if (nfcStatus) {
        nfcStatus.textContent = status.nfc_gateway.isAvailable ? 'Available' : 'Unavailable';
        
        // Update indicator
        const nfcIndicator = nfcStatus.previousElementSibling;
        if (nfcIndicator) {
            nfcIndicator.className = `status-indicator ${status.nfc_gateway.isAvailable ? 'online' : 'offline'}`;
        }
    }
    
    // Update semua status indicators
    const indicators = document.querySelectorAll('.status-indicator');
    indicators.forEach((indicator, index) => {
        switch(index) {
            case 0: // NFC Gateway
                indicator.className = `status-indicator ${status.nfc_gateway.isAvailable ? 'online' : 'offline'}`;
                break;
            case 1: // Fraud System
                indicator.className = `status-indicator ${status.fraud_system === 'operational' ? 'online' : 'offline'}`;
                break;
            case 2: // Database
                indicator.className = `status-indicator ${status.database === 'connected' ? 'online' : 'offline'}`;
                break;
            case 3: // Notifications
                indicator.className = `status-indicator ${status.notifications === 'active' ? 'online' : 'offline'}`;
                break;
        }
    });
}

function setupNetworkMonitoring() {
    window.addEventListener('online', () => {
        showNotification('success', 'Online', 'Connection restored. Syncing data...');
        checkSystemStatus();
        processOfflineQueue();
    });

    window.addEventListener('offline', () => {
        showNotification('warning', 'Offline', 'You are currently offline. Transactions will be queued.');
        updateSystemStatusUI({ 
            nfc_gateway: { isAvailable: false },
            database: 'disconnected',
            fraud_system: 'offline'
        });
    });
}

async function processOfflineQueue() {
    const offlineTransactions = JSON.parse(localStorage.getItem('offlineTransactions') || '[]');
    if (offlineTransactions.length > 0) {
        showNotification('info', 'Sync', `Processing ${offlineTransactions.length} queued transactions...`);
        // Here you would typically sync with server
        localStorage.removeItem('offlineTransactions');
        updateOfflineBadge();
    }
}

// Utility Functions
function validateTopupAmount(amount) {
    const minAmount = 20000;
    const maxAmount = 1000000;
    const multiplier = 10000;

    if (amount < minAmount) {
        return { valid: false, message: `Minimum top-up amount is Rp${minAmount.toLocaleString()}` };
    }
    
    if (amount > maxAmount) {
        return { valid: false, message: `Maximum top-up amount is Rp${maxAmount.toLocaleString()}` };
    }
    
    if (amount % multiplier !== 0) {
        return { valid: false, message: `Amount must be in multiples of Rp${multiplier.toLocaleString()}` };
    }
    
    return { valid: true };
}

function showNotification(type, title, message) {
    const notification = document.createElement('div');
    notification.className = `notification-toast ${type}`;
    notification.innerHTML = `
        <div class="notification-icon">
            <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'warning' ? 'exclamation-triangle' : 'exclamation-circle'}"></i>
        </div>
        <div class="notification-content">
            <div class="notification-title">${title}</div>
            <div class="notification-message">${message}</div>
        </div>
        <button class="close-notification">&times;</button>
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
        if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
        }
    }, 5000);

    notification.querySelector('.close-notification').addEventListener('click', () => {
        notification.parentNode.removeChild(notification);
    });
}

function showLoading(containerId, message = 'Loading...') {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="loading-state">
                <div class="loading-spinner"></div>
                <p>${message}</p>
            </div>
        `;
    }
}

function showError(containerId, message) {
    const container = document.getElementById(containerId);
    if (container) {
        container.innerHTML = `
            <div class="error-state">
                <i class="fas fa-exclamation-circle"></i>
                <p>${message}</p>
            </div>
        `;
    }
}

function closeModal(modal) {
    modal.classList.remove('active');
    document.body.classList.remove('modal-open');
    document.body.style.overflow = ''; // Restore body scroll
    document.body.style.paddingRight = ''; // Restore padding if needed
    resetNFCState();
}

function openModal(modal) {
    modal.classList.add('active');
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden'; // Prevent body scroll
}

function resetNFCState() {
    if (enhancedNFCManager) {
        enhancedNFCManager.reset();
    }
}

function clearLoginForm() {
    document.getElementById('loginEmail').value = '';
    document.getElementById('loginPassword').value = '';
}

function clearRegistrationForm() {
    document.getElementById('registerName').value = '';
    document.getElementById('registerEmail').value = '';
    document.getElementById('registerPassword').value = '';
    document.getElementById('registerConfirmPassword').value = '';
    document.getElementById('acceptTerms').checked = false;
}

// Existing functions (maintained for compatibility)
async function loadUserData() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/user/${currentUser.id}`);
        const data = await response.json();

        if (data.success) {
            currentUser = data.user;
            document.getElementById('balanceAmount').textContent = 
                `Rp${parseFloat(currentUser.balance).toLocaleString()}`;
            document.getElementById('loyaltyPoints').textContent = 
                `${currentUser.loyaltyPoints} Points`;

            // Update avatar
            const avatar = document.getElementById('userAvatar');
            if (avatar) {
                avatar.textContent = currentUser.name.split(' ').map(n => n[0]).join('').toUpperCase();
            }
        }

        await loadTransactions();
    } catch (error) {
        console.error('Load user data error:', error);
    }
}

// Function untuk update transactions dengan scroll behavior
async function loadTransactions() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/transactions/${currentUser.id}`);
        const data = await response.json();

        if (data.success && data.transactions.length > 0) {
            displayTransactions(data.transactions);
        } else {
            // Show empty state
            const transactionsContainer = document.getElementById('transactionsList');
            transactionsContainer.innerHTML = `
                <div class="empty-transactions">
                    <i class="fas fa-receipt"></i>
                    <p>No transactions yet</p>
                    <small>Your transactions will appear here</small>
                </div>
            `;
        }
    } catch (error) {
        console.error('Load transactions error:', error);
        const transactionsContainer = document.getElementById('transactionsList');
        transactionsContainer.innerHTML = `
            <div class="empty-transactions">
                <i class="fas fa-exclamation-circle"></i>
                <p>Failed to load transactions</p>
                <small>Please try again later</small>
            </div>
        `;
    }
}

// Smooth scroll to top function
function scrollToTop() {
    const mainContent = document.querySelector('.main-app-content');
    if (mainContent) {
        mainContent.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
}

// Refresh data and scroll to top
async function refreshAppData() {
    await loadUserData();
    await loadTransactions();
    scrollToTop();
}

// Add scroll event listener untuk hide/show elements berdasarkan scroll position
function setupScrollEffects() {
    const mainContent = document.querySelector('.main-app-content');
    const header = document.querySelector('.enhanced-header');
    
    if (mainContent && header) {
        let lastScrollTop = 0;
        
        mainContent.addEventListener('scroll', function() {
            const scrollTop = mainContent.scrollTop;
            
            // Hide/show header based on scroll direction
            if (scrollTop > lastScrollTop && scrollTop > 100) {
                header.style.transform = 'translateY(-100%)';
            } else {
                header.style.transform = 'translateY(0)';
            }
            
            lastScrollTop = scrollTop;
        });
    }
}

// Initialize scroll effects ketika app loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setTimeout(setupScrollEffects, 1000);
});

async function loadPromotions() {
    try {
        const response = await fetch(`${API_BASE}/promotions`);
        const data = await response.json();

        if (data.success) {
            availablePromotions = data.promotions;
            updatePromoBanner();
        }
    } catch (error) {
        console.error('Load promotions error:', error);
    }
}

function updatePromoBanner() {
    if (availablePromotions.length > 0) {
        const promo = availablePromotions[0];
        document.getElementById('promoTitle').textContent = promo.title;
        document.getElementById('promoDesc').textContent = promo.description;
    }
}

async function loadPromotionsForTopup() {
    const promoSelect = document.getElementById('promoSelect');
    if (!promoSelect) return;

    promoSelect.innerHTML = '<option value="">Select Promo</option>';

    availablePromotions.forEach(promo => {
        const option = document.createElement('option');
        option.value = promo.promo_code;
        option.textContent = `${promo.title} - ${promo.discount_percent}% cashback`;
        promoSelect.appendChild(option);
    });

    updateTopupSummary();
}

function updateTopupSummary() {
    const amount = parseFloat(document.getElementById('topupAmount')?.value) || 0;
    const promoCode = document.getElementById('promoSelect')?.value;
    
    const summaryAmount = document.getElementById('summaryAmount');
    const summaryCashback = document.getElementById('summaryCashback');
    const summaryNewUser = document.getElementById('summaryNewUser');
    const summaryTotal = document.getElementById('summaryTotal');
    const cashbackItem = document.getElementById('cashbackItem');
    const newUserItem = document.getElementById('newUserItem');

    if (!summaryAmount) return;

    summaryAmount.textContent = `Rp${amount.toLocaleString()}`;
    
    let cashback = 0;
    let newUserBonus = 0;
    
    if (promoCode && amount > 0) {
        const promo = availablePromotions.find(p => p.promo_code === promoCode);
        if (promo) {
            cashback = (amount * promo.discount_percent) / 100;
            if (promo.max_cashback > 0 && cashback > promo.max_cashback) {
                cashback = promo.max_cashback;
            }
        }
    }
    
    if (currentUser && !currentUser.has_used_nfc_topup && amount > 0) {
        newUserBonus = 10000;
    }
    
    const total = amount + cashback + newUserBonus;
    
    if (summaryCashback) summaryCashback.textContent = `+Rp${cashback.toLocaleString()}`;
    if (summaryNewUser) summaryNewUser.textContent = `+Rp${newUserBonus.toLocaleString()}`;
    if (summaryTotal) summaryTotal.textContent = `Rp${total.toLocaleString()}`;
    
    if (cashbackItem) cashbackItem.style.display = cashback > 0 ? 'flex' : 'none';
    if (newUserItem) newUserItem.style.display = newUserBonus > 0 ? 'flex' : 'none';
}

async function loadLoyaltyInfo() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/loyalty/${currentUser.id}`);
        const data = await response.json();

        if (data.success) {
            document.getElementById('availablePoints').textContent = data.points;
            document.getElementById('redeemPoints').max = data.points;
            updateRedeemSummary();
        }
    } catch (error) {
        console.error('Load loyalty info error:', error);
    }
}

function updateRedeemSummary() {
    const points = parseInt(document.getElementById('redeemPoints')?.value) || 0;
    const bonus = (points / 100) * 5000;
    
    const redeemBonus = document.getElementById('redeemBonus');
    if (redeemBonus) {
        redeemBonus.textContent = `+Rp${bonus.toLocaleString()}`;
    }
}

async function processRedeem() {
    const points = parseInt(document.getElementById('redeemPoints')?.value);

    if (!points || points < 100) {
        showNotification('error', 'Invalid Points', 'Minimum 100 points required for redemption');
        return;
    }

    try {
        document.getElementById('confirmRedeem').textContent = 'Processing...';
        document.getElementById('confirmRedeem').disabled = true;

        const response = await fetch(`${API_BASE}/loyalty/redeem`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                user_id: currentUser.id,
                points: points
            })
        });

        const data = await response.json();

        if (data.success) {
            showNotification('success', 'Points Redeemed', 
                `Successfully redeemed ${points} points for Rp${data.data.bonusAmount.toLocaleString()} bonus!`);
            currentUser.balance = data.data.newBalance;
            await loadUserData();
            redeemModal.classList.remove('active');
            document.getElementById('redeemPoints').value = '';
        } else {
            showNotification('error', 'Redemption Failed', data.message);
        }
    } catch (error) {
        console.error('Redeem error:', error);
        showNotification('error', 'Redemption Failed', 'Please try again');
    } finally {
        document.getElementById('confirmRedeem').textContent = 'Redeem Points';
        document.getElementById('confirmRedeem').disabled = false;
    }
}

function displayTransactions(transactions) {
    const transactionsContainer = document.getElementById('transactionsList');
    if (!transactionsContainer) return;

    transactionsContainer.innerHTML = '';

    transactions.forEach(transaction => {
        const transactionElement = document.createElement('div');
        transactionElement.className = 'transaction-item';
        transactionElement.setAttribute('data-transaction-id', transaction.id);
        
        const iconClass = getTransactionIcon(transaction.category);
        const amountClass = transaction.type === 'income' ? 'amount-positive' : 'amount-negative';
        const amountSign = transaction.type === 'income' ? '+' : '-';

        transactionElement.innerHTML = `
            <div class="transaction-icon">
                <i class="fas ${iconClass}"></i>
            </div>
            <div class="transaction-details">
                <div class="transaction-title">${transaction.title}</div>
                <div class="transaction-date">${formatDate(transaction.transaction_date)}</div>
                ${transaction.trace_id ? `<div class="trace-id">${transaction.trace_id}</div>` : ''}
            </div>
            <div class="transaction-right">
                <div class="transaction-amount ${amountClass}">
                    ${amountSign}Rp${Math.abs(parseFloat(transaction.amount)).toLocaleString()}
                </div>
                <button class="btn-receipt" data-transaction='${JSON.stringify(transaction)}' title="View Receipt">
                    <i class="fas fa-receipt"></i>
                </button>
            </div>
        `;

        transactionsContainer.appendChild(transactionElement);
    });
    
    // Add receipt button handlers
    document.querySelectorAll('.btn-receipt').forEach(btn => {
        btn.addEventListener('click', function() {
            const transaction = JSON.parse(this.getAttribute('data-transaction'));
            showTransactionReceipt(transaction);
        });
    });
}

function getTransactionIcon(category) {
    const icons = {
        'shopping': 'fa-shopping-bag',
        'food': 'fa-utensils',
        'salary': 'fa-money-bill-wave',
        'entertainment': 'fa-film',
        'freelance': 'fa-laptop-code',
        'transport': 'fa-car',
        'health': 'fa-heartbeat',
        'topup': 'fa-mobile-alt',
        'bonus': 'fa-gift',
        'default': 'fa-receipt'
    };
    return icons[category] || icons.default;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays - 1} days ago`;
    
    return date.toLocaleDateString('en-US', { 
        month: 'short', 
        day: 'numeric',
        year: 'numeric'
    });
}

// Demo functionality
document.querySelectorAll('.btn-action').forEach(btn => {
    if (btn.id !== 'topupBtn' && btn.id !== 'loyaltyBtn' && btn.id !== 'analyticsBtn' && btn.id !== 'fraudAlertsBtn') {
        btn.addEventListener('click', function() {
            const action = this.textContent.trim();
            showNotification('info', 'Feature Preview', `${action} feature would open here in a real app!`);
        });
    }
});

document.querySelectorAll('.action-item').forEach(item => {
    if (item.id !== 'promoAction') {
        item.addEventListener('click', function() {
            const action = this.querySelector('span').textContent;
            showNotification('info', 'Feature Preview', `${action} feature would open here!`);
        });
    }
});

document.querySelectorAll('.social-item').forEach(item => {
    item.addEventListener('click', function() {
        const platform = this.classList[1];
        showNotification('info', 'Social Login', `Continue with ${platform.charAt(0).toUpperCase() + platform.slice(1)}`);
    });
});

// ========== BOTTOM NAVIGATION ==========
function setupBottomNavigation() {
    const navItems = document.querySelectorAll('.nav-item-compact[data-page]');
    navItems.forEach(item => {
        item.addEventListener('click', function() {
            const page = this.getAttribute('data-page');
            navigateToPage(page);
        });
    });
}

function navigateToPage(page) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });

    // Remove active class from all nav items
    document.querySelectorAll('.nav-item-compact').forEach(item => {
        item.classList.remove('active');
    });

    // Show target screen and set active nav
    switch(page) {
        case 'home':
            mainAppScreen.classList.add('active');
            document.querySelector('.nav-item-compact[data-page="home"]')?.classList.add('active');
            break;
        case 'stats':
            const statsScreen = document.getElementById('statsScreen');
            if (statsScreen) {
                statsScreen.classList.add('active');
                document.querySelector('#statsScreen .nav-item-compact[data-page="stats"]')?.classList.add('active');
                loadStatsPage();
            }
            break;
        case 'cards':
            const cardsScreen = document.getElementById('cardsScreen');
            if (cardsScreen) {
                cardsScreen.classList.add('active');
                document.querySelector('#cardsScreen .nav-item-compact[data-page="cards"]')?.classList.add('active');
                loadCardsPage();
            }
            break;
        case 'settings':
            const settingsScreen = document.getElementById('settingsScreen');
            if (settingsScreen) {
                settingsScreen.classList.add('active');
                document.querySelector('#settingsScreen .nav-item-compact[data-page="settings"]')?.classList.add('active');
                loadSettingsPage();
            }
            break;
        case 'add':
            openModal(topupModal);
            loadPromotionsForTopup();
            break;
    }
}

// ========== STATS PAGE ==========
async function loadStatsPage() {
    if (!currentUser) return;
    
    const statsContent = document.getElementById('statsContent');
    if (!statsContent) return;

    try {
        showLoading('statsContent', 'Loading statistics...');
        
        const response = await fetch(`${API_BASE}/analytics/transactions/${currentUser.id}?period=month`);
        const data = await response.json();

        if (data.success) {
            displayStatsPage(data);
        } else {
            showError('statsContent', 'Failed to load statistics');
        }
    } catch (error) {
        console.error('Stats error:', error);
        showError('statsContent', 'Cannot load statistics');
    }
}

function displayStatsPage(analyticsData) {
    const container = document.getElementById('statsContent');
    
    const totalIncome = analyticsData.summary.successful_amount || 0;
    const totalExpense = analyticsData.summary.total_amount - totalIncome;
    
    container.innerHTML = `
        <div class="stats-summary-cards">
            <div class="stat-card income">
                <div class="stat-icon">
                    <i class="fas fa-arrow-down"></i>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Total Income</span>
                    <strong class="stat-value">Rp${totalIncome.toLocaleString()}</strong>
                </div>
            </div>
            <div class="stat-card expense">
                <div class="stat-icon">
                    <i class="fas fa-arrow-up"></i>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Total Expense</span>
                    <strong class="stat-value">Rp${totalExpense.toLocaleString()}</strong>
                </div>
            </div>
            <div class="stat-card transactions">
                <div class="stat-icon">
                    <i class="fas fa-receipt"></i>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Transactions</span>
                    <strong class="stat-value">${analyticsData.summary.total_count || 0}</strong>
                </div>
            </div>
            <div class="stat-card success">
                <div class="stat-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <div class="stat-info">
                    <span class="stat-label">Success Rate</span>
                    <strong class="stat-value">${((1 - (analyticsData.summary.failed_count / analyticsData.summary.total_count)) * 100).toFixed(1)}%</strong>
                </div>
            </div>
        </div>

        <div class="stats-section">
            <h3>Category Breakdown</h3>
            <div class="category-chart">
                ${analyticsData.categories.map(cat => `
                    <div class="category-bar-item">
                        <div class="category-bar-header">
                            <span>${cat.category || 'Other'}</span>
                            <strong>Rp${(cat.total || 0).toLocaleString()}</strong>
                        </div>
                        <div class="category-bar">
                            <div class="category-bar-fill" style="width: ${((cat.total || 0) / totalIncome * 100)}%"></div>
                        </div>
                        <small>${cat.count} transactions</small>
                    </div>
                `).join('')}
            </div>
        </div>

        <div class="stats-section">
            <h3>Recent Activity</h3>
            <div class="activity-list">
                ${analyticsData.categories.slice(0, 5).map(cat => `
                    <div class="activity-item">
                        <div class="activity-icon">
                            <i class="fas fa-${getCategoryIcon(cat.category)}"></i>
                        </div>
                        <div class="activity-details">
                            <span>${cat.category || 'Other'}</span>
                            <small>${cat.count} transactions</small>
                        </div>
                        <div class="activity-amount">Rp${(cat.total || 0).toLocaleString()}</div>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function getCategoryIcon(category) {
    const icons = {
        'topup': 'fa-mobile-alt',
        'shopping': 'fa-shopping-bag',
        'food': 'fa-utensils',
        'transport': 'fa-car',
        'entertainment': 'fa-film',
        'default': 'fa-receipt'
    };
    return icons[category] || icons.default;
}

// ========== CARDS PAGE ==========
async function loadCardsPage() {
    if (!currentUser) return;
    
    const cardsContent = document.getElementById('cardsContent');
    if (!cardsContent) return;

    try {
        // In a real app, this would fetch from API
        const cards = [
            { id: 1, name: 'Primary NFC Card', number: '**** **** **** 1234', type: 'primary', balance: currentUser.balance },
            { id: 2, name: 'Backup Card', number: '**** **** **** 5678', type: 'backup', balance: 0 }
        ];
        
        displayCardsPage(cards);
    } catch (error) {
        console.error('Cards error:', error);
        showError('cardsContent', 'Cannot load cards');
    }
}

function displayCardsPage(cards) {
    const container = document.getElementById('cardsContent');
    
    if (cards.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-credit-card"></i>
                <p>No cards yet</p>
                <small>Add your first NFC card to get started</small>
                <button class="btn btn-primary" id="addFirstCard" style="margin-top: 20px;">Add Card</button>
            </div>
        `;
        document.getElementById('addFirstCard')?.addEventListener('click', () => {
            document.getElementById('addCardModal').classList.add('active');
        });
        return;
    }
    
    container.innerHTML = `
        <div class="cards-list">
            ${cards.map(card => `
                <div class="card-item ${card.type}">
                    <div class="card-header">
                        <div class="card-info">
                            <h3>${card.name}</h3>
                            <p>${card.number}</p>
                        </div>
                        <div class="card-actions">
                            <button class="btn-icon-small" data-card-id="${card.id}">
                                <i class="fas fa-ellipsis-v"></i>
                            </button>
                        </div>
                    </div>
                    <div class="card-balance">
                        <span>Balance</span>
                        <strong>Rp${parseFloat(card.balance).toLocaleString()}</strong>
                    </div>
                    <div class="card-footer">
                        <span class="card-type-badge">${card.type.toUpperCase()}</span>
                        <button class="btn-card-action" data-card-id="${card.id}">Manage</button>
                    </div>
                </div>
            `).join('')}
        </div>
    `;
}

// ========== SETTINGS PAGE ==========
function loadSettingsPage() {
    if (!currentUser) return;
    
    const settingsContent = document.getElementById('settingsContent');
    if (!settingsContent) return;

    const settings = [
        { icon: 'fa-user', title: 'Profile', subtitle: 'Manage your account', action: 'profile' },
        { icon: 'fa-bell', title: 'Notifications', subtitle: 'Push & SMS settings', action: 'notifications' },
        { icon: 'fa-shield-alt', title: 'Security', subtitle: 'Password & 2FA', action: 'security' },
        { icon: 'fa-fingerprint', title: 'Biometric Auth', subtitle: 'Face ID / Fingerprint', action: 'biometric' },
        { icon: 'fa-moon', title: 'Dark Mode', subtitle: 'Toggle dark theme', action: 'darkmode', toggle: true },
        { icon: 'fa-language', title: 'Language', subtitle: 'English', action: 'language' },
        { icon: 'fa-credit-card', title: 'Payment Methods', subtitle: 'Cards & accounts', action: 'payments' },
        { icon: 'fa-chart-line', title: 'Budget Tracking', subtitle: 'Set spending limits', action: 'budget' },
        { icon: 'fa-piggy-bank', title: 'Savings Goals', subtitle: 'Track your goals', action: 'savings' },
        { icon: 'fa-users', title: 'Referral Program', subtitle: 'Invite friends & earn', action: 'referral' },
        { icon: 'fa-file-export', title: 'Export Data', subtitle: 'Download transactions', action: 'export' },
        { icon: 'fa-question-circle', title: 'Help & Support', subtitle: 'FAQ & contact', action: 'help' },
        { icon: 'fa-info-circle', title: 'About', subtitle: 'Version 2.0.0', action: 'about' }
    ];
    
    displaySettingsPage(settings);
}

function displaySettingsPage(settings) {
    const container = document.getElementById('settingsContent');
    const isDarkMode = localStorage.getItem('darkMode') === 'true';
    
    container.innerHTML = `
        <div class="settings-list">
            ${settings.map(setting => `
                <div class="setting-item" data-action="${setting.action}">
                    <div class="setting-icon">
                        <i class="fas ${setting.icon}"></i>
                    </div>
                    <div class="setting-info">
                        <span class="setting-title">${setting.title}</span>
                        <small class="setting-subtitle">${setting.subtitle}</small>
                    </div>
                    ${setting.toggle ? `
                        <label class="toggle-switch">
                            <input type="checkbox" ${isDarkMode ? 'checked' : ''} id="darkModeToggle">
                            <span class="toggle-slider"></span>
                        </label>
                    ` : '<i class="fas fa-chevron-right setting-arrow"></i>'}
                </div>
            `).join('')}
        </div>
        <div class="settings-footer">
            <button class="btn btn-secondary btn-block" id="logoutBtnSettings">Logout</button>
        </div>
    `;
    
    // Setup settings actions
    document.querySelectorAll('.setting-item').forEach(item => {
        item.addEventListener('click', function() {
            const action = this.getAttribute('data-action');
            handleSettingAction(action);
        });
    });
    
    // Dark mode toggle
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            toggleDarkMode(this.checked);
        });
    }
    
    // Logout button
    document.getElementById('logoutBtnSettings')?.addEventListener('click', logoutUser);
}

function handleSettingAction(action) {
    switch(action) {
        case 'profile':
            showNotification('info', 'Profile', 'Profile settings coming soon!');
            break;
        case 'notifications':
            showNotification('info', 'Notifications', 'Notification settings coming soon!');
            break;
        case 'security':
            openModal(document.getElementById('changePasswordModal'));
            break;
        case 'biometric':
            openModal(document.getElementById('biometricModal'));
            break;
        case 'language':
            showNotification('info', 'Language', 'Language selection coming soon!');
            break;
        case 'payments':
            navigateToPage('cards');
            break;
        case 'budget':
            openModal(document.getElementById('budgetModal'));
            loadBudgetData();
            break;
        case 'savings':
            openModal(document.getElementById('savingsGoalsModal'));
            loadSavingsGoals();
            break;
        case 'referral':
            openModal(document.getElementById('referralModal'));
            loadReferralData();
            break;
        case 'export':
            openModal(document.getElementById('exportModal'));
            break;
        case 'help':
            openModal(document.getElementById('helpModal'));
            break;
        case 'about':
            showNotification('info', 'About', 'NFC Pay Enhanced v2.0.0\nBuilt with ❤️ for secure payments');
            break;
    }
}

function toggleDarkMode(enabled) {
    localStorage.setItem('darkMode', enabled);
    if (enabled) {
        document.body.classList.add('dark-mode');
    } else {
        document.body.classList.remove('dark-mode');
    }
}

// ========== SCAN QR CODE ==========
function setupScanQR() {
    document.getElementById('scanQRBtn')?.addEventListener('click', () => {
        openModal(document.getElementById('scanQRModal'));
    });
    
    document.getElementById('processQRCode')?.addEventListener('click', () => {
        const qrCode = document.getElementById('qrCodeInput').value;
        if (qrCode) {
            processQRCode(qrCode);
        } else {
            showNotification('error', 'Error', 'Please enter a QR code');
        }
    });
}

function processQRCode(qrCode) {
    // Simulate QR code processing
    showNotification('info', 'QR Code', `Processing QR code: ${qrCode}`);
        // In real app, this would parse QR and show transfer/payment options
        closeModal(document.getElementById('scanQRModal'));
}

// ========== SEND MONEY ==========
function setupSendMoney() {
    document.getElementById('sendMoneyBtn')?.addEventListener('click', () => {
        openModal(document.getElementById('sendMoneyModal'));
    });
    
    document.getElementById('sendAmount')?.addEventListener('input', updateSendSummary);
    document.getElementById('confirmSend')?.addEventListener('click', processSendMoney);
}

function updateSendSummary() {
    const amount = parseFloat(document.getElementById('sendAmount')?.value) || 0;
    const fee = amount * 0.01; // 1% fee
    const total = amount + fee;
    
    document.getElementById('sendSummaryAmount').textContent = `Rp${amount.toLocaleString()}`;
    document.getElementById('sendFee').textContent = `Rp${fee.toLocaleString()}`;
    document.getElementById('sendTotal').textContent = `Rp${total.toLocaleString()}`;
}

async function processSendMoney() {
    const toEmail = document.getElementById('sendToEmail').value;
    const amount = parseFloat(document.getElementById('sendAmount').value);
    const note = document.getElementById('sendNote').value;
    
    if (!toEmail || !amount || amount < 10000) {
        showNotification('error', 'Error', 'Please fill in all fields correctly');
        return;
    }
    
    try {
        // In real app, this would call API
        showNotification('success', 'Success', `Sent Rp${amount.toLocaleString()} to ${toEmail}`);
        closeModal(document.getElementById('sendMoneyModal'));
        resetSendForm();
    } catch (error) {
        showNotification('error', 'Error', 'Failed to send money');
    }
}

function resetSendForm() {
    document.getElementById('sendToEmail').value = '';
    document.getElementById('sendAmount').value = '';
    document.getElementById('sendNote').value = '';
    updateSendSummary();
}

// ========== REQUEST MONEY ==========
function setupRequestMoney() {
    document.getElementById('requestMoneyBtn')?.addEventListener('click', () => {
        openModal(document.getElementById('requestMoneyModal'));
    });
    
    document.getElementById('confirmRequest')?.addEventListener('click', processRequestMoney);
}

async function processRequestMoney() {
    const fromEmail = document.getElementById('requestFromEmail').value;
    const amount = parseFloat(document.getElementById('requestAmount').value);
    const note = document.getElementById('requestNote').value;
    
    if (!fromEmail || !amount || amount < 10000) {
        showNotification('error', 'Error', 'Please fill in all fields correctly');
        return;
    }
    
    try {
        // In real app, this would call API
        showNotification('success', 'Request Sent', `Money request sent to ${fromEmail}`);
        closeModal(document.getElementById('requestMoneyModal'));
        resetRequestForm();
    } catch (error) {
        showNotification('error', 'Error', 'Failed to send request');
    }
}

function resetRequestForm() {
    document.getElementById('requestFromEmail').value = '';
    document.getElementById('requestAmount').value = '';
    document.getElementById('requestNote').value = '';
}

// ========== ADD CARD ==========
function setupAddCard() {
    document.getElementById('addCardBtn')?.addEventListener('click', () => {
        openModal(document.getElementById('addCardModal'));
    });
    
    document.getElementById('confirmAddCard')?.addEventListener('click', processAddCard);
}

async function processAddCard() {
    const cardName = document.getElementById('cardName').value;
    const cardNumber = document.getElementById('cardNumber').value;
    
    if (!cardName) {
        showNotification('error', 'Error', 'Please enter card name');
        return;
    }
    
    try {
        // In real app, this would call API
        showNotification('success', 'Success', `Card "${cardName}" added successfully`);
        closeModal(document.getElementById('addCardModal'));
        resetAddCardForm();
        if (document.getElementById('cardsScreen').classList.contains('active')) {
            loadCardsPage();
        }
    } catch (error) {
        showNotification('error', 'Error', 'Failed to add card');
    }
}

function resetAddCardForm() {
    document.getElementById('cardName').value = '';
    document.getElementById('cardNumber').value = '';
}

// ========== FILTER & SEARCH TRANSACTIONS ==========
function setupTransactionFilters() {
    const searchInput = document.getElementById('searchTransactions');
    const filterSelect = document.getElementById('filterCategory');
    
    if (searchInput) {
        searchInput.addEventListener('input', filterTransactions);
    }
    
    if (filterSelect) {
        filterSelect.addEventListener('change', filterTransactions);
    }
}

let allTransactions = [];

async function filterTransactions() {
    const searchTerm = document.getElementById('searchTransactions')?.value.toLowerCase() || '';
    const categoryFilter = document.getElementById('filterCategory')?.value || '';
    
    let filtered = allTransactions;
    
    if (searchTerm) {
        filtered = filtered.filter(t => 
            t.title.toLowerCase().includes(searchTerm) ||
            t.description?.toLowerCase().includes(searchTerm)
        );
    }
    
    if (categoryFilter) {
        filtered = filtered.filter(t => t.category === categoryFilter);
    }
    
    displayTransactions(filtered);
}

// Override loadTransactions to store all transactions for filtering
const originalLoadTransactions = loadTransactions;
loadTransactions = async function() {
    if (!currentUser) return;

    try {
        const response = await fetch(`${API_BASE}/transactions/${currentUser.id}`);
        const data = await response.json();

        if (data.success && data.transactions.length > 0) {
            allTransactions = data.transactions;
            filterTransactions();
        } else {
            allTransactions = [];
            const transactionsContainer = document.getElementById('transactionsList');
            if (transactionsContainer) {
                transactionsContainer.innerHTML = `
                    <div class="empty-transactions">
                        <i class="fas fa-receipt"></i>
                        <p>No transactions yet</p>
                        <small>Your transactions will appear here</small>
                    </div>
                `;
            }
        }
    } catch (error) {
        console.error('Load transactions error:', error);
        allTransactions = [];
        const transactionsContainer = document.getElementById('transactionsList');
        if (transactionsContainer) {
            transactionsContainer.innerHTML = `
                <div class="empty-transactions">
                    <i class="fas fa-exclamation-circle"></i>
                    <p>Failed to load transactions</p>
                    <small>Please try again later</small>
                </div>
            `;
        }
    }
};

// ========== NOTIFICATIONS ==========
async function loadNotifications() {
    if (!currentUser) return;
    
    try {
        // In real app, this would fetch from API
        const notifications = [
            { id: 1, title: 'Top-up Successful', message: 'Your NFC top-up of Rp100.000 was completed', type: 'success', time: '2 min ago', unread: true },
            { id: 2, title: 'New Promo Available', message: 'Weekend Special 15% cashback is now active', type: 'info', time: '1 hour ago', unread: true },
            { id: 3, title: 'Transaction Completed', message: 'Payment to John Smith was successful', type: 'success', time: '3 hours ago', unread: false }
        ];
        
        displayNotifications(notifications);
    } catch (error) {
        console.error('Load notifications error:', error);
    }
}

function displayNotifications(notifications) {
    const container = document.getElementById('notificationsList');
    const section = document.getElementById('notificationsSection');
    
    if (!container || !section) return;
    
    if (notifications.length === 0) {
        section.style.display = 'none';
        return;
    }
    
    section.style.display = 'block';
    
    const unreadCount = notifications.filter(n => n.unread).length;
    
    container.innerHTML = notifications.map(notif => `
        <div class="notification-item-compact ${notif.type} ${notif.unread ? 'unread' : ''}" data-id="${notif.id}">
            <div class="notification-icon-compact">
                <i class="fas fa-${notif.type === 'success' ? 'check-circle' : notif.type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
            </div>
            <div class="notification-content-compact">
                <div class="notification-title-compact">${notif.title}</div>
                <div class="notification-message-compact">${notif.message}</div>
                <div class="notification-time-compact">${notif.time}</div>
            </div>
        </div>
    `).join('');
    
    // Add click handlers
    container.querySelectorAll('.notification-item-compact').forEach(item => {
        item.addEventListener('click', function() {
            const id = this.getAttribute('data-id');
            markNotificationAsRead(id);
            this.classList.remove('unread');
        });
    });
}

function markNotificationAsRead(id) {
    // In real app, this would call API
    console.log('Mark notification as read:', id);
}

// ========== RECENT CONTACTS ==========
function setupRecentContacts() {
    document.querySelectorAll('.contact-item').forEach(item => {
        item.addEventListener('click', function() {
            const contact = this.getAttribute('data-contact');
            if (contact === 'add') {
                showNotification('info', 'Add Contact', 'Add new contact feature coming soon!');
            } else {
                // Quick send to contact
                document.getElementById('sendToEmail').value = contact;
                openModal(document.getElementById('sendMoneyModal'));
            }
        });
    });
}

// ========== BIOMETRIC AUTHENTICATION ==========
function setupBiometricAuth() {
    document.getElementById('confirmBiometric')?.addEventListener('click', async () => {
        try {
            // Simulate biometric authentication
            showNotification('info', 'Authenticating', 'Please use your fingerprint or face...');
            
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            showNotification('success', 'Success', 'Biometric authentication successful!');
            closeModal(document.getElementById('biometricModal'));
        } catch (error) {
            showNotification('error', 'Failed', 'Biometric authentication failed');
        }
    });
    
    document.getElementById('usePassword')?.addEventListener('click', () => {
        closeModal(document.getElementById('biometricModal'));
        openModal(document.getElementById('changePasswordModal'));
    });
}

// ========== EXPORT TRANSACTIONS ==========
function setupExportTransactions() {
    document.querySelectorAll('.btn-export-option').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.btn-export-option').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
        });
    });
    
    document.getElementById('confirmExport')?.addEventListener('click', async () => {
        const dateRange = document.getElementById('exportDateRange').value;
        const format = document.querySelector('.btn-export-option.active')?.getAttribute('data-format') || 'pdf';
        
        try {
            showNotification('info', 'Exporting', `Generating ${format.toUpperCase()} file...`);
            
            // Simulate export
            await new Promise(resolve => setTimeout(resolve, 2000));
            
            showNotification('success', 'Exported', `Transactions exported as ${format.toUpperCase()} successfully!`);
            closeModal(document.getElementById('exportModal'));
        } catch (error) {
            showNotification('error', 'Failed', 'Export failed. Please try again.');
        }
    });
}

// ========== BUDGET TRACKING ==========
async function loadBudgetData() {
    if (!currentUser) return;
    
    try {
        // In real app, fetch from API
        const budget = {
            monthly: 5000000,
            spent: 2500000,
            remaining: 2500000
        };
        
        document.getElementById('monthlyBudget').textContent = `Rp${budget.monthly.toLocaleString()}`;
        document.getElementById('spentThisMonth').textContent = `Rp${budget.spent.toLocaleString()}`;
        document.getElementById('remainingBudget').textContent = `Rp${budget.remaining.toLocaleString()}`;
        
        const progress = (budget.spent / budget.monthly) * 100;
        document.getElementById('budgetProgress').style.width = `${progress}%`;
    } catch (error) {
        console.error('Budget error:', error);
    }
}

function setupBudgetTracking() {
    document.getElementById('saveBudget')?.addEventListener('click', async () => {
        const amount = parseFloat(document.getElementById('setBudgetAmount').value);
        
        if (!amount || amount < 100000) {
            showNotification('error', 'Error', 'Minimum budget is Rp100.000');
            return;
        }
        
        try {
            // In real app, save to API
            showNotification('success', 'Saved', `Monthly budget set to Rp${amount.toLocaleString()}`);
            closeModal(document.getElementById('budgetModal'));
            loadBudgetData();
        } catch (error) {
            showNotification('error', 'Failed', 'Failed to save budget');
        }
    });
}

// ========== SPLIT BILL ==========
function setupSplitBill() {
    document.getElementById('splitTotalAmount')?.addEventListener('input', updateSplitSummary);
    document.getElementById('splitPeople')?.addEventListener('input', updateSplitSummary);
    
    document.getElementById('confirmSplit')?.addEventListener('click', () => {
        const total = parseFloat(document.getElementById('splitTotalAmount').value);
        const people = parseInt(document.getElementById('splitPeople').value);
        
        if (!total || !people || people < 2) {
            showNotification('error', 'Error', 'Please fill in all fields correctly');
            return;
        }
        
        const perPerson = total / people;
        showNotification('success', 'Split Calculated', `Each person pays: Rp${perPerson.toLocaleString()}`);
        closeModal(document.getElementById('splitBillModal'));
    });
}

function updateSplitSummary() {
    const total = parseFloat(document.getElementById('splitTotalAmount')?.value) || 0;
    const people = parseInt(document.getElementById('splitPeople')?.value) || 0;
    
    if (total > 0 && people > 0) {
        const perPerson = total / people;
        document.getElementById('splitPerPerson').textContent = `Rp${perPerson.toLocaleString()}`;
        document.getElementById('splitSummary').style.display = 'block';
    } else {
        document.getElementById('splitSummary').style.display = 'none';
    }
}

// ========== PAYMENT LINKS ==========
function setupPaymentLinks() {
    document.getElementById('generateLink')?.addEventListener('click', () => {
        const amount = parseFloat(document.getElementById('linkAmount').value);
        const description = document.getElementById('linkDescription').value;
        
        if (!amount || amount < 10000) {
            showNotification('error', 'Error', 'Minimum amount is Rp10.000');
            return;
        }
        
        // Generate payment link
        const link = `https://nfcpay.app/pay/${generatePaymentLinkId()}`;
        document.getElementById('generatedLink').value = link;
        document.getElementById('paymentLinkResult').style.display = 'block';
    });
    
    document.getElementById('copyLinkBtn')?.addEventListener('click', () => {
        const link = document.getElementById('generatedLink').value;
        navigator.clipboard.writeText(link).then(() => {
            showNotification('success', 'Copied', 'Payment link copied to clipboard!');
        });
    });
    
    document.querySelectorAll('.btn-share').forEach(btn => {
        btn.addEventListener('click', function() {
            const platform = this.getAttribute('data-platform');
            const link = document.getElementById('generatedLink').value;
            sharePaymentLink(platform, link);
        });
    });
}

function generatePaymentLinkId() {
    return `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
}

function sharePaymentLink(platform, link) {
    const message = `Pay me via NFC Pay: ${link}`;
    
    switch(platform) {
        case 'whatsapp':
            window.open(`https://wa.me/?text=${encodeURIComponent(message)}`);
            break;
        case 'email':
            window.location.href = `mailto:?subject=Payment Request&body=${encodeURIComponent(message)}`;
            break;
        case 'sms':
            window.location.href = `sms:?body=${encodeURIComponent(message)}`;
            break;
    }
}

// ========== TRANSACTION RECEIPT ==========
function showTransactionReceipt(transaction) {
    const receiptContent = document.getElementById('receiptContent');
    
    receiptContent.innerHTML = `
        <div class="receipt-header">
            <h3>NFC Pay</h3>
            <p>Transaction Receipt</p>
        </div>
        <div class="receipt-details">
            <div class="receipt-item">
                <span>Transaction ID</span>
                <strong>${transaction.trace_id || 'N/A'}</strong>
            </div>
            <div class="receipt-item">
                <span>Date</span>
                <strong>${new Date(transaction.transaction_date).toLocaleString()}</strong>
            </div>
            <div class="receipt-item">
                <span>Type</span>
                <strong>${transaction.type.toUpperCase()}</strong>
            </div>
            <div class="receipt-item">
                <span>Amount</span>
                <strong>Rp${parseFloat(transaction.amount).toLocaleString()}</strong>
            </div>
            <div class="receipt-item">
                <span>Status</span>
                <strong class="status-${transaction.status}">${transaction.status.toUpperCase()}</strong>
            </div>
            <div class="receipt-item">
                <span>Description</span>
                <strong>${transaction.description || transaction.title}</strong>
            </div>
        </div>
        <div class="receipt-footer">
            <p>Thank you for using NFC Pay</p>
        </div>
    `;
    
    openModal(document.getElementById('receiptModal'));
}

function setupTransactionReceipt() {
    document.getElementById('downloadReceipt')?.addEventListener('click', () => {
        showNotification('info', 'Downloading', 'Generating PDF receipt...');
        // In real app, generate and download PDF
    });
    
    document.getElementById('shareReceipt')?.addEventListener('click', () => {
        showNotification('info', 'Sharing', 'Share receipt feature coming soon!');
    });
}

// ========== HELP CENTER ==========
function setupHelpCenter() {
    document.querySelectorAll('.help-item').forEach(item => {
        item.addEventListener('click', function() {
            const topic = this.getAttribute('data-topic');
            showHelpTopic(topic);
        });
    });
    
    document.getElementById('contactSupportBtn')?.addEventListener('click', () => {
        showNotification('info', 'Contact Support', 'Support: support@nfcpay.app\nPhone: +62-800-1234-5678');
    });
}

function showHelpTopic(topic) {
    const topics = {
        nfc: 'NFC Top-up: Tap your NFC card on your phone to top-up. Make sure NFC is enabled.',
        transactions: 'Transactions: View all your transaction history in the Home screen.',
        security: 'Security: Use biometric authentication and strong passwords to protect your account.',
        promo: 'Promotions: Apply promo codes during top-up to get cashback and bonuses.'
    };
    
    showNotification('info', 'Help', topics[topic] || 'Help topic information');
}

// ========== CHANGE PASSWORD ==========
function setupChangePassword() {
    document.getElementById('confirmChangePassword')?.addEventListener('click', async () => {
        const current = document.getElementById('currentPassword').value;
        const newPass = document.getElementById('newPassword').value;
        const confirm = document.getElementById('confirmNewPassword').value;
        
        if (!current || !newPass || !confirm) {
            showNotification('error', 'Error', 'Please fill in all fields');
            return;
        }
        
        if (newPass.length < 8) {
            showNotification('error', 'Error', 'Password must be at least 8 characters');
            return;
        }
        
        if (newPass !== confirm) {
            showNotification('error', 'Error', 'New passwords do not match');
            return;
        }
        
        try {
            // In real app, call API
            showNotification('success', 'Success', 'Password changed successfully!');
            closeModal(document.getElementById('changePasswordModal'));
            document.getElementById('currentPassword').value = '';
            document.getElementById('newPassword').value = '';
            document.getElementById('confirmNewPassword').value = '';
        } catch (error) {
            showNotification('error', 'Failed', 'Failed to change password');
        }
    });
}

// ========== SAVINGS GOALS ==========
async function loadSavingsGoals() {
    if (!currentUser) return;
    
    try {
        // In real app, fetch from API
        const goals = [
            { id: 1, name: 'Vacation', target: 5000000, current: 2500000, deadline: '2024-12-31' },
            { id: 2, name: 'New Phone', target: 10000000, current: 3000000, deadline: '2024-11-30' }
        ];
        
        displaySavingsGoals(goals);
    } catch (error) {
        console.error('Savings goals error:', error);
    }
}

function displaySavingsGoals(goals) {
    const container = document.getElementById('savingsGoalsList');
    
    if (goals.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-piggy-bank"></i>
                <p>No savings goals yet</p>
                <small>Create your first savings goal</small>
            </div>
        `;
        return;
    }
    
    container.innerHTML = goals.map(goal => {
        const progress = (goal.current / goal.target) * 100;
        return `
            <div class="savings-goal-item">
                <div class="goal-header">
                    <h4>${goal.name}</h4>
                    <span class="goal-deadline">${new Date(goal.deadline).toLocaleDateString()}</span>
                </div>
                <div class="goal-progress">
                    <div class="progress-bar">
                        <div class="progress-fill" style="width: ${progress}%"></div>
                    </div>
                    <div class="goal-amounts">
                        <span>Rp${goal.current.toLocaleString()} / Rp${goal.target.toLocaleString()}</span>
                        <strong>${progress.toFixed(0)}%</strong>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// ========== REFERRAL PROGRAM ==========
async function loadReferralData() {
    if (!currentUser) return;
    
    try {
        // In real app, fetch from API
        const referralData = {
            code: `NFC2024-${currentUser.id.toString().padStart(6, '0')}`,
            total: 5,
            bonus: 250000
        };
        
        document.getElementById('referralCode').textContent = referralData.code;
        document.getElementById('totalReferrals').textContent = referralData.total;
        document.getElementById('referralBonus').textContent = `Rp${referralData.bonus.toLocaleString()}`;
    } catch (error) {
        console.error('Referral error:', error);
    }
}

function setupReferralProgram() {
    document.getElementById('copyReferralCode')?.addEventListener('click', () => {
        const code = document.getElementById('referralCode').textContent;
        navigator.clipboard.writeText(code).then(() => {
            showNotification('success', 'Copied', 'Referral code copied!');
        });
    });
    
    document.getElementById('shareReferralBtn')?.addEventListener('click', () => {
        const code = document.getElementById('referralCode').textContent;
        const message = `Join NFC Pay and get Rp25.000 welcome bonus! Use my code: ${code}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(message)}`);
    });
}

// ========== INITIALIZE NEW FEATURES ==========
function initializeNewFeatures() {
    setupBottomNavigation();
    setupScanQR();
    setupSendMoney();
    setupRequestMoney();
    setupAddCard();
    setupTransactionFilters();
    setupRecentContacts();
    setupBiometricAuth();
    setupExportTransactions();
    setupBudgetTracking();
    setupSplitBill();
    setupPaymentLinks();
    setupTransactionReceipt();
    setupHelpCenter();
    setupChangePassword();
    setupReferralProgram();
    
    // Payment link action
    document.getElementById('paymentLinkAction')?.addEventListener('click', () => {
        openModal(document.getElementById('paymentLinkModal'));
    });
    
    // Split bill action
    document.getElementById('splitBillAction')?.addEventListener('click', () => {
        openModal(document.getElementById('splitBillModal'));
    });
    
    // Load notifications
    if (currentUser) {
        loadNotifications();
    }
    
    // Clear all notifications
    document.getElementById('clearAllNotifications')?.addEventListener('click', () => {
        document.getElementById('notificationsList').innerHTML = '';
        document.getElementById('notificationsSection').style.display = 'none';
        showNotification('info', 'Cleared', 'All notifications cleared');
    });
    
    // Back to home button
    document.getElementById('backToHome')?.addEventListener('click', () => {
        navigateToPage('home');
    });
    
    // Check dark mode on load
    if (localStorage.getItem('darkMode') === 'true') {
        toggleDarkMode(true);
    }
}

// Test connection on load
async function testConnection() {
    try {
        const response = await fetch(`${API_BASE}/health`);
        const data = await response.json();
        console.log('Server status:', data.status);
    } catch (error) {
        console.error('Cannot connect to server:', error);
        showNotification('error', 'Server Offline', 'Cannot connect to server. Please make sure the server is running on port 3000.');
    }
}

// Initialize enhanced app
testConnection();

// Initialize new features when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        initializeNewFeatures();
    });
} else {
    initializeNewFeatures();
}