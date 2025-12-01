const express = require('express');
const path = require('path');
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname)));

// Database configuration
const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'nfc_app_enhanced',
    port: 3306
};

// Create database connection pool
const pool = mysql.createPool({
    ...dbConfig,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// ========== ENHANCED CLASSES ==========

class EnhancedNFCIssuerGateway {
    constructor() {
        this.successRate = 0.98;
        this.circuitBreaker = {
            state: 'CLOSED',
            failureCount: 0,
            threshold: 3,
            nextAttempt: null,
            resetTimeout: 30000
        };
        this.retryConfig = {
            maxRetries: 3,
            retryDelay: 1000,
            backoffMultiplier: 2
        };
    }

    async processTopUp(amount, traceId, retryCount = 0) {
        if (this.circuitBreaker.state === 'OPEN') {
            if (Date.now() < this.circuitBreaker.nextAttempt) {
                throw new Error('NFC service temporarily unavailable. Please try again later.');
            }
            this.circuitBreaker.state = 'HALF_OPEN';
        }

        try {
            if (Math.random() > this.successRate && retryCount < 2) {
                throw new Error(`NFC communication failed (Attempt ${retryCount + 1})`);
            }

            await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

            if (this.circuitBreaker.state === 'HALF_OPEN') {
                this.circuitBreaker.state = 'CLOSED';
                this.circuitBreaker.failureCount = 0;
            }

            return {
                success: true,
                issuer_reference: `ISS_${uuidv4()}`,
                timestamp: new Date().toISOString(),
                message: 'NFC chip updated successfully',
                retry_count: retryCount
            };
        } catch (error) {
            this.circuitBreaker.failureCount++;
            
            if (this.circuitBreaker.failureCount >= this.circuitBreaker.threshold) {
                this.circuitBreaker.state = 'OPEN';
                this.circuitBreaker.nextAttempt = Date.now() + this.circuitBreaker.resetTimeout;
            }

            if (retryCount < this.retryConfig.maxRetries) {
                const delay = this.retryConfig.retryDelay * Math.pow(this.retryConfig.backoffMultiplier, retryCount);
                await new Promise(resolve => setTimeout(resolve, delay));
                return this.processTopUp(amount, traceId, retryCount + 1);
            }

            throw error;
        }
    }

    getCircuitBreakerStatus() {
        return {
            state: this.circuitBreaker.state,
            failureCount: this.circuitBreaker.failureCount,
            nextAttempt: this.circuitBreaker.nextAttempt,
            isAvailable: this.circuitBreaker.state === 'CLOSED' || this.circuitBreaker.state === 'HALF_OPEN'
        };
    }
}

class FraudDetectionSystem {
    constructor() {
        this.velocityLimits = {
            maxTransactionsPerHour: 10,
            maxAmountPerDay: 5000000
        };
    }

    async checkTransaction(userId, amount, deviceFingerprint) {
        const checks = {
            velocity: await this.checkVelocity(userId),
            amount: this.checkAmount(amount),
            device: await this.checkDevice(userId, deviceFingerprint),
            pattern: await this.checkPattern(userId, amount)
        };

        const riskScore = this.calculateRiskScore(checks);
        const isBlocked = riskScore > 0.7;

        return {
            allowed: !isBlocked,
            riskScore: riskScore,
            checks: checks,
            reasons: isBlocked ? this.getRejectionReasons(checks) : []
        };
    }

    async checkVelocity(userId) {
        const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
        const [transactions] = await pool.execute(
            'SELECT COUNT(*) as count FROM transactions WHERE user_id = ? AND created_at > ?',
            [userId, oneHourAgo]
        );
        return transactions[0].count < this.velocityLimits.maxTransactionsPerHour;
    }

    checkAmount(amount) {
        return amount <= 1000000;
    }

    async checkDevice(userId, deviceFingerprint) {
        const [knownDevices] = await pool.execute(
            'SELECT COUNT(*) as count FROM user_devices WHERE user_id = ? AND device_fingerprint = ?',
            [userId, deviceFingerprint]
        );
        return knownDevices[0].count > 0 || Math.random() > 0.1;
    }

    async checkPattern(userId, amount) {
        const [avgResult] = await pool.execute(
            'SELECT AVG(amount) as avg_amount FROM transactions WHERE user_id = ? AND type = "income"',
            [userId]
        );
        const avgAmount = avgResult[0].avg_amount || 0;
        return amount <= (avgAmount * 3);
    }

    calculateRiskScore(checks) {
        let score = 0;
        if (!checks.velocity) score += 0.4;
        if (!checks.amount) score += 0.3;
        if (!checks.device) score += 0.2;
        if (!checks.pattern) score += 0.1;
        return score;
    }

    getRejectionReasons(checks) {
        const reasons = [];
        if (!checks.velocity) reasons.push('Too many transactions in short period');
        if (!checks.amount) reasons.push('Transaction amount exceeds limits');
        if (!checks.device) reasons.push('Unrecognized device');
        if (!checks.pattern) reasons.push('Unusual transaction pattern');
        return reasons;
    }
}

class PushNotificationService {
    constructor() {
        this.notifications = [];
    }

    async sendNotification(userId, title, message, type = 'info') {
        const notification = {
            id: uuidv4(),
            user_id: userId,
            title,
            message,
            type,
            is_read: false,
            created_at: new Date().toISOString()
        };

        this.notifications.push(notification);
        await new Promise(resolve => setTimeout(resolve, 500));
        
        console.log(`📱 Push Notification to user ${userId}: ${title}`);
        return notification;
    }

    async getUnreadNotifications(userId) {
        return this.notifications.filter(n => n.user_id === userId && !n.is_read);
    }

    async markAsRead(notificationId) {
        const notification = this.notifications.find(n => n.id === notificationId);
        if (notification) notification.is_read = true;
        return notification;
    }

    async sendSMS(phoneNumber, message) {
        console.log(`📞 SMS to ${phoneNumber}: ${message}`);
        return { success: true, message: 'SMS sent successfully' };
    }
}

class OfflineQueueManager {
    constructor() {
        this.pendingTransactions = new Map();
        this.isOnline = true;
    }

    async queueTransaction(userId, transactionData) {
        const queueId = uuidv4();
        const queuedTransaction = {
            id: queueId,
            user_id: userId,
            data: transactionData,
            status: 'queued',
            created_at: new Date().toISOString(),
            retry_count: 0
        };

        this.pendingTransactions.set(queueId, queuedTransaction);
        return queueId;
    }

    async processQueue() {
        if (!this.isOnline) return;
        const queue = Array.from(this.pendingTransactions.values())
            .filter(t => t.status === 'queued')
            .slice(0, 5);

        for (const transaction of queue) {
            try {
                await new Promise(resolve => setTimeout(resolve, 1000));
                transaction.status = 'completed';
                this.pendingTransactions.set(transaction.id, transaction);
                console.log(`✅ Processed queued transaction: ${transaction.id}`);
            } catch (error) {
                transaction.retry_count++;
                if (transaction.retry_count >= 3) {
                    transaction.status = 'failed';
                }
                this.pendingTransactions.set(transaction.id, transaction);
            }
        }
    }

    setOnlineStatus(online) {
        this.isOnline = online;
        if (online) this.processQueue();
    }
}

// Initialize enhanced services
const enhancedNfcGateway = new EnhancedNFCIssuerGateway();
const fraudDetectionSystem = new FraudDetectionSystem();
const notificationService = new PushNotificationService();
const offlineQueueManager = new OfflineQueueManager();

// ========== HELPER FUNCTIONS ==========

function generateTraceId() {
    return `TRX_${uuidv4()}_${Date.now()}`;
}

function validateAmount(amount) {
    const minAmount = 20000;
    const maxAmount = 1000000;
    const multiplier = 10000;
    
    if (amount < minAmount || amount > maxAmount) {
        return { valid: false, message: `Amount must be between Rp${minAmount.toLocaleString()} and Rp${maxAmount.toLocaleString()}` };
    }
    
    if (amount % multiplier !== 0) {
        return { valid: false, message: `Amount must be in multiples of Rp${multiplier.toLocaleString()}` };
    }
    
    return { valid: true };
}

async function logAudit(traceId, step, status, requestData = null, responseData = null, errorMessage = null, transactionId = null) {
    try {
        await pool.execute(
            `INSERT INTO transaction_audit (transaction_id, trace_id, step, status, request_data, response_data, error_message) 
             VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [transactionId, traceId, step, status, 
             requestData ? JSON.stringify(requestData) : null, 
             responseData ? JSON.stringify(responseData) : null, 
             errorMessage]
        );
    } catch (error) {
        console.error('Audit logging error:', error);
    }
}

// ========== DATABASE INITIALIZATION ==========

async function initializeDatabase() {
    try {
        const connection = await pool.getConnection();
        console.log('✅ Connected to MySQL database');
        
        await createEnhancedTables();
        await insertSampleData();
        
        connection.release();
        console.log('✅ Enhanced database initialization completed');
    } catch (error) {
        console.log('❌ Database initialization failed:', error.message);
    }
}

async function createEnhancedTables() {
    const tables = [
        `CREATE TABLE IF NOT EXISTS users (
            id INT AUTO_INCREMENT PRIMARY KEY,
            name VARCHAR(100) NOT NULL,
            email VARCHAR(100) UNIQUE NOT NULL,
            password VARCHAR(255) NOT NULL,
            balance DECIMAL(10,2) DEFAULT 0.00,
            has_used_nfc_topup BOOLEAN DEFAULT FALSE,
            daily_limit DECIMAL(10,2) DEFAULT 5000000,
            monthly_limit DECIMAL(10,2) DEFAULT 10000000,
            phone_number VARCHAR(20),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
        )`,
        `CREATE TABLE IF NOT EXISTS transactions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            title VARCHAR(100) NOT NULL,
            amount DECIMAL(10,2) NOT NULL,
            type ENUM('income', 'expense') NOT NULL,
            category VARCHAR(50),
            description TEXT,
            transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            status ENUM('pending', 'completed', 'failed', 'rolled_back', 'queued') DEFAULT 'pending',
            trace_id VARCHAR(100) UNIQUE,
            device_fingerprint VARCHAR(255),
            risk_score DECIMAL(3,2) DEFAULT 0.00,
            fraud_checked BOOLEAN DEFAULT FALSE,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS transaction_audit (
            id INT AUTO_INCREMENT PRIMARY KEY,
            transaction_id INT,
            trace_id VARCHAR(100),
            step VARCHAR(50) NOT NULL,
            status VARCHAR(50) NOT NULL,
            request_data JSON,
            response_data JSON,
            error_message TEXT,
            timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (transaction_id) REFERENCES transactions(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS user_devices (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            device_fingerprint VARCHAR(255) NOT NULL,
            device_name VARCHAR(100),
            last_used TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            is_trusted BOOLEAN DEFAULT TRUE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS fraud_alerts (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            transaction_id INT,
            risk_score DECIMAL(3,2),
            alert_type VARCHAR(50),
            description TEXT,
            resolved BOOLEAN DEFAULT FALSE,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id),
            FOREIGN KEY (transaction_id) REFERENCES transactions(id)
        )`,
        `CREATE TABLE IF NOT EXISTS nfc_sessions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            session_token VARCHAR(100) UNIQUE,
            amount DECIMAL(10,2),
            promo_code VARCHAR(50),
            status ENUM('active', 'completed', 'expired', 'failed') DEFAULT 'active',
            expires_at TIMESTAMP,
            retry_count INT DEFAULT 0,
            device_fingerprint VARCHAR(255),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS loyalty_points (
            id INT AUTO_INCREMENT PRIMARY KEY,
            user_id INT,
            points INT DEFAULT 0,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
        )`,
        `CREATE TABLE IF NOT EXISTS promotions (
            id INT AUTO_INCREMENT PRIMARY KEY,
            title VARCHAR(100),
            description TEXT,
            promo_code VARCHAR(50) UNIQUE,
            discount_percent DECIMAL(5,2),
            max_cashback DECIMAL(10,2),
            valid_days VARCHAR(100),
            valid_until DATE,
            is_active BOOLEAN DEFAULT TRUE,
            min_amount DECIMAL(10,2) DEFAULT 0,
            max_uses_per_user INT DEFAULT 1,
            global_usage_limit INT DEFAULT 1000,
            current_usage INT DEFAULT 0,
            applicable_categories JSON,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )`
    ];

    for (const tableSQL of tables) {
        try {
            await pool.execute(tableSQL);
        } catch (error) {
            console.log('Table creation error:', error.message);
        }
    }

    // Create indexes
    const indexes = [
        'CREATE INDEX idx_transactions_user_id ON transactions(user_id)',
        'CREATE INDEX idx_transactions_trace_id ON transactions(trace_id)',
        'CREATE INDEX idx_transactions_device ON transactions(device_fingerprint)',
        'CREATE INDEX idx_transactions_risk ON transactions(risk_score)',
        'CREATE INDEX idx_fraud_alerts_user ON fraud_alerts(user_id, created_at)',
        'CREATE INDEX idx_user_devices_fingerprint ON user_devices(device_fingerprint)',
        'CREATE INDEX idx_nfc_sessions_token ON nfc_sessions(session_token)',
        'CREATE INDEX idx_nfc_sessions_expires ON nfc_sessions(expires_at)'
    ];

    for (const indexSQL of indexes) {
        try {
            await pool.execute(indexSQL);
        } catch (error) {
            // Index might already exist
        }
    }
}

async function insertSampleData() {
    try {
        const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', ['john@example.com']);
        
        if (existingUsers.length === 0) {
            const hashedPassword = await bcrypt.hash('password123', 10);
            
            // Insert users
            await pool.execute(
                'INSERT INTO users (name, email, password, balance, phone_number) VALUES (?, ?, ?, ?, ?)',
                ['John Smith', 'john@example.com', hashedPassword, 2548.00, '+6281234567890']
            );

            await pool.execute(
                'INSERT INTO users (name, email, password, balance, phone_number) VALUES (?, ?, ?, ?, ?)',
                ['Jane Doe', 'jane@example.com', hashedPassword, 1500.00, '+6289876543210']
            );

            // Insert sample devices
            await pool.execute(
                'INSERT INTO user_devices (user_id, device_fingerprint, device_name) VALUES (?, ?, ?)',
                [1, 'device_john_iphone', 'John\'s iPhone']
            );

            await pool.execute(
                'INSERT INTO user_devices (user_id, device_fingerprint, device_name) VALUES (?, ?, ?)',
                [2, 'device_jane_android', 'Jane\'s Android']
            );

            // Insert loyalty points
            await pool.execute('INSERT INTO loyalty_points (user_id, points) VALUES (?, ?)', [1, 150]);
            await pool.execute('INSERT INTO loyalty_points (user_id, points) VALUES (?, ?)', [2, 75]);

            // Insert promotions
            const promotions = [
                ['Cashback NFC 10%', 'Dapatkan cashback 10% untuk setiap top-up via NFC', 'NFC10', 10.00, 50000, 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday', '2024-12-31', 50000, 3, 10000],
                ['New User Bonus', 'Bonus untuk pengguna baru NFC top-up', 'NEWUSER', 0.00, 10000, 'Monday,Tuesday,Wednesday,Thursday,Friday,Saturday,Sunday', '2024-12-31', 0, 1, 100000],
                ['Weekend Special 15%', 'Bonus spesial 15% setiap weekend', 'WEEKEND15', 15.00, 75000, 'Saturday,Sunday', '2024-12-31', 100000, 2, 5000]
            ];

            for (const promo of promotions) {
                await pool.execute(
                    'INSERT INTO promotions (title, description, promo_code, discount_percent, max_cashback, valid_days, valid_until, min_amount, max_uses_per_user, global_usage_limit) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                    promo
                );
            }

            // Insert sample transactions
            const transactions = [
                [1, 'Amazon Purchase', 42.50, 'expense', 'shopping', 'Online shopping purchase', 'completed'],
                [1, 'Starbucks', 5.75, 'expense', 'food', 'Coffee purchase', 'completed'],
                [1, 'Salary Deposit', 2500.00, 'income', 'salary', 'Monthly salary', 'completed'],
                [1, 'NFC Top-Up', 100000, 'income', 'topup', 'Top-up via NFC', 'completed']
            ];

            for (const transaction of transactions) {
                await pool.execute(
                    'INSERT INTO transactions (user_id, title, amount, type, category, description, status, trace_id) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
                    [...transaction, generateTraceId()]
                );
            }

            console.log('✅ Enhanced sample data created');
        }
    } catch (error) {
        console.log('Sample data error:', error.message);
    }
}

// ========== ENHANCED ROUTES ==========

// 1. Health Check with Enhanced Status
app.get('/api/health', async (req, res) => {
    try {
        const [result] = await pool.execute('SELECT 1 as health');
        const nfcStatus = enhancedNfcGateway.getCircuitBreakerStatus();
        
        const health = {
            status: 'healthy',
            database: 'connected',
            nfc_gateway: nfcStatus,
            fraud_system: 'active',
            notification_service: 'active',
            offline_queue: 'active',
            timestamp: new Date().toISOString(),
            uptime: process.uptime()
        };
        res.json(health);
    } catch (error) {
        res.status(500).json({ 
            status: 'unhealthy', 
            database: 'disconnected',
            error: error.message 
        });
    }
});

// 2. Enhanced NFC Session with Fraud Detection
app.post('/api/nfc/session-enhanced', async (req, res) => {
    const connection = await pool.getConnection();
    const traceId = generateTraceId();
    
    try {
        await connection.beginTransaction();

        const { user_id, amount, promo_code, device_fingerprint = 'unknown_device' } = req.body;

        // Amount validation
        const amountValidation = validateAmount(amount);
        if (!amountValidation.valid) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: amountValidation.message
            });
        }

        // Fraud detection check
        const fraudCheck = await fraudDetectionSystem.checkTransaction(user_id, amount, device_fingerprint);
        if (!fraudCheck.allowed) {
            await connection.rollback();
            
            // Log fraud alert
            await connection.execute(
                'INSERT INTO fraud_alerts (user_id, risk_score, alert_type, description) VALUES (?, ?, ?, ?)',
                [user_id, fraudCheck.riskScore, 'transaction_blocked', `Blocked transaction: ${fraudCheck.reasons.join(', ')}`]
            );

            await notificationService.sendNotification(
                user_id,
                'Suspicious Activity Detected',
                `Transaction blocked due to: ${fraudCheck.reasons.join(', ')}`,
                'warning'
            );

            return res.status(400).json({
                success: false,
                message: 'Transaction blocked due to security reasons',
                fraud_check: fraudCheck
            });
        }

        const sessionToken = `NFC_${uuidv4()}`;
        const expiresAt = new Date(Date.now() + 60000);

        await connection.execute(
            'INSERT INTO nfc_sessions (user_id, session_token, amount, promo_code, expires_at, device_fingerprint) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, sessionToken, amount, promo_code, expiresAt, device_fingerprint]
        );

        await connection.commit();

        await notificationService.sendNotification(
            user_id,
            'NFC Session Started',
            `Tap your NFC card within 60 seconds to complete Rp${amount.toLocaleString()} top-up`,
            'info'
        );

        res.json({
            success: true,
            session_token: sessionToken,
            expires_at: expiresAt,
            timeout: 60000,
            fraud_check: fraudCheck,
            trace_id: traceId
        });

    } catch (error) {
        await connection.rollback();
        console.error('Enhanced NFC session error:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to create NFC session'
        });
    } finally {
        connection.release();
    }
});

// 3. Enhanced NFC Complete with Comprehensive Error Handling
app.post('/api/nfc/complete-enhanced', async (req, res) => {
    const connection = await pool.getConnection();
    const traceId = generateTraceId();
    
    try {
        await connection.beginTransaction();

        const { session_token, device_fingerprint = 'unknown_device' } = req.body;

        const [sessions] = await connection.execute(
            'SELECT * FROM nfc_sessions WHERE session_token = ? AND status = "active"',
            [session_token]
        );

        if (sessions.length === 0) {
            await connection.rollback();
            return res.status(400).json({
                success: false,
                message: 'Invalid or expired NFC session'
            });
        }

        const session = sessions[0];
        
        if (new Date() > new Date(session.expires_at)) {
            await connection.execute(
                'UPDATE nfc_sessions SET status = "expired" WHERE session_token = ?',
                [session_token]
            );
            await connection.rollback();
            
            await notificationService.sendNotification(
                session.user_id,
                'Session Expired',
                'Your NFC top-up session has expired. Please start again.',
                'warning'
            );
            
            return res.status(400).json({
                success: false,
                message: 'NFC session expired. Please start again.',
                session_expired: true
            });
        }

        const { user_id, amount, promo_code } = session;

        await logAudit(traceId, 'SESSION_VALIDATION', 'SUCCESS', { session_token }, null, null, null);

        // Process dengan enhanced NFC gateway
        let nfcResult;
        try {
            nfcResult = await enhancedNfcGateway.processTopUp(amount, traceId);
            await logAudit(traceId, 'NFC_ISSUER', 'SUCCESS', { amount }, nfcResult, null, null);
            
        } catch (error) {
            await logAudit(traceId, 'NFC_ISSUER', 'FAILED', { amount }, null, error.message, null);
            
            // Rollback mechanism
            await new Promise(resolve => setTimeout(resolve, 500));
            await logAudit(traceId, 'BANK_ROLLBACK', 'SUCCESS', { amount }, { rollback_status: 'completed' }, null, null);
            
            await connection.execute(
                'UPDATE nfc_sessions SET status = "failed" WHERE session_token = ?',
                [session_token]
            );

            await connection.commit();
            
            await notificationService.sendNotification(
                user_id,
                'Top-up Failed',
                `NFC top-up of Rp${amount.toLocaleString()} failed. Amount has been refunded.`,
                'error'
            );
            
            // Send SMS notification for important failures
            const [user] = await connection.execute('SELECT phone_number FROM users WHERE id = ?', [user_id]);
            if (user[0]?.phone_number) {
                await notificationService.sendSMS(user[0].phone_number, 
                    `NFC Top-up failed. Rp${amount} refunded. Reference: ${traceId}`
                );
            }
            
            return res.status(400).json({
                success: false,
                message: 'NFC update failed. Amount has been refunded to your account.',
                can_retry: true,
                trace_id: traceId
            });
        }

        // Success flow
        const totalAmount = parseFloat(amount);
        
        await connection.execute(
            'UPDATE users SET balance = balance + ? WHERE id = ?',
            [totalAmount, user_id]
        );

        const [transactionResult] = await connection.execute(
            `INSERT INTO transactions (user_id, title, amount, type, category, description, status, trace_id, device_fingerprint, risk_score, fraud_checked) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [user_id, 'NFC Top-Up', totalAmount, 'income', 'topup', 
             `Top-up via NFC - ${nfcResult.issuer_reference}`, 'completed', traceId, device_fingerprint, 0.1, true]
        );

        const transactionId = transactionResult.insertId;

        // Update user's first NFC usage flag
        const [user] = await connection.execute('SELECT has_used_nfc_topup FROM users WHERE id = ?', [user_id]);
        if (!user[0].has_used_nfc_topup) {
            await connection.execute(
                'UPDATE users SET has_used_nfc_topup = TRUE WHERE id = ?',
                [user_id]
            );
        }

        // Add loyalty points
        const pointsEarned = Math.floor(amount / 10000);
        if (pointsEarned > 0) {
            await connection.execute(
                'UPDATE loyalty_points SET points = points + ? WHERE user_id = ?',
                [pointsEarned, user_id]
            );
        }

        await connection.execute(
            'UPDATE nfc_sessions SET status = "completed" WHERE session_token = ?',
            [session_token]
        );

        await connection.commit();

        // Send success notifications
        await notificationService.sendNotification(
            user_id,
            'Top-up Successful! 🎉',
            `Your NFC top-up of Rp${amount.toLocaleString()} was completed successfully.`,
            'success'
        );

        const [userPhone] = await connection.execute('SELECT phone_number FROM users WHERE id = ?', [user_id]);
        if (userPhone[0]?.phone_number) {
            await notificationService.sendSMS(userPhone[0].phone_number,
                `Top-up success! Rp${amount} added. Reference: ${nfcResult.issuer_reference}`
            );
        }

        const [updatedUsers] = await connection.execute(
            'SELECT id, name, email, balance, has_used_nfc_topup FROM users WHERE id = ?',
            [user_id]
        );

        const [loyaltyPoints] = await connection.execute(
            'SELECT points FROM loyalty_points WHERE user_id = ?',
            [user_id]
        );

        res.json({ 
            success: true, 
            message: 'Top-up successful',
            data: {
                amount: totalAmount,
                totalAdded: totalAmount,
                user: updatedUsers[0],
                loyaltyPoints: loyaltyPoints[0]?.points || 0,
                nfc_reference: nfcResult.issuer_reference,
                trace_id: traceId,
                fraud_check: { allowed: true, riskScore: 0.1 }
            }
        });

    } catch (error) {
        await connection.rollback();
        console.error('Enhanced NFC complete error:', error);
        
        await logAudit(traceId, 'TRANSACTION_FAILED', 'ERROR', null, null, error.message, null);
        
        res.status(500).json({
            success: false, 
            message: 'Transaction failed: ' + error.message 
        });
    } finally {
        connection.release();
    }
});

// 4. Enhanced User Registration dengan Device Fingerprinting
app.post('/api/register-enhanced', async (req, res) => {
    try {
        const { name, email, password, device_fingerprint = 'new_device', device_name = 'Unknown Device' } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);

        if (existingUsers.length > 0) {
            return res.status(400).json({ success: false, message: 'User already exists with this email' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, balance) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, 0.00]
        );

        const userId = result.insertId;

        // Register device
        await pool.execute(
            'INSERT INTO user_devices (user_id, device_fingerprint, device_name) VALUES (?, ?, ?)',
            [userId, device_fingerprint, device_name]
        );

        // Initialize loyalty points
        await pool.execute('INSERT INTO loyalty_points (user_id, points) VALUES (?, ?)', [userId, 0]);

        // Send welcome notification
        await notificationService.sendNotification(
            userId,
            'Welcome to NFC Pay! 🎉',
            `Hi ${name}! Your account has been created successfully. Start using NFC top-up now!`,
            'success'
        );

        res.json({ 
            success: true, 
            message: 'User registered successfully', 
            user_id: userId,
            device_registered: true
        });

    } catch (error) {
        console.error('Enhanced registration error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// 5. Enhanced Login dengan Device Management
app.post('/api/login-enhanced', async (req, res) => {
    try {
        const { email, password, device_fingerprint = 'unknown_device', device_name = 'Unknown Device' } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const user = users[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        // Check if device is recognized
        const [knownDevices] = await pool.execute(
            'SELECT id FROM user_devices WHERE user_id = ? AND device_fingerprint = ?',
            [user.id, device_fingerprint]
        );

        let isNewDevice = false;
        if (knownDevices.length === 0) {
            // Register new device
            await pool.execute(
                'INSERT INTO user_devices (user_id, device_fingerprint, device_name) VALUES (?, ?, ?)',
                [user.id, device_fingerprint, device_name]
            );
            isNewDevice = true;
        } else {
            // Update last used
            await pool.execute(
                'UPDATE user_devices SET last_used = CURRENT_TIMESTAMP WHERE user_id = ? AND device_fingerprint = ?',
                [user.id, device_fingerprint]
            );
        }

        const userData = {
            id: user.id,
            name: user.name,
            email: user.email,
            balance: user.balance,
            has_used_nfc_topup: user.has_used_nfc_topup
        };

        // Send appropriate notification
        if (isNewDevice) {
            await notificationService.sendNotification(
                user.id,
                'New Device Detected',
                `A new device (${device_name}) was used to access your account.`,
                'info'
            );
        }

        await notificationService.sendNotification(
            user.id,
            'Welcome Back! 👋',
            `Good to see you again, ${user.name}!`,
            'info'
        );

        res.json({ 
            success: true, 
            message: 'Login successful', 
            user: userData,
            device_info: {
                is_new_device: isNewDevice,
                device_name: device_name
            }
        });

    } catch (error) {
        console.error('Enhanced login error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// 6. Offline Transaction Queue
app.post('/api/transactions/queue', async (req, res) => {
    try {
        const { user_id, amount, type, category, description, device_fingerprint } = req.body;
        
        const queueId = await offlineQueueManager.queueTransaction(user_id, {
            amount, type, category, description, device_fingerprint
        });

        await notificationService.sendNotification(
            user_id,
            'Transaction Queued',
            'Your transaction has been queued and will be processed when you are back online.',
            'info'
        );

        res.json({
            success: true,
            queue_id: queueId,
            message: 'Transaction queued for offline processing'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to queue transaction'
        });
    }
});

// 7. Fraud Alerts API
app.get('/api/fraud/alerts/:user_id', async (req, res) => {
    try {
        const userId = req.params.user_id;
        
        const [alerts] = await pool.execute(
            'SELECT * FROM fraud_alerts WHERE user_id = ? ORDER BY created_at DESC LIMIT 10',
            [userId]
        );

        res.json({
            success: true,
            alerts: alerts
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch fraud alerts'
        });
    }
});

// 8. Transaction Analytics
app.get('/api/analytics/transactions/:user_id', async (req, res) => {
    try {
        const userId = req.params.user_id;
        const { period = 'month' } = req.query;
        
        let dateFilter = '';
        switch (period) {
            case 'week': dateFilter = 'AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)'; break;
            case 'month': dateFilter = 'AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 30 DAY)'; break;
            case 'year': dateFilter = 'AND transaction_date >= DATE_SUB(CURDATE(), INTERVAL 1 YEAR)'; break;
        }

        const [stats] = await pool.execute(
            `SELECT 
                COUNT(*) as total_count,
                SUM(amount) as total_amount,
                AVG(amount) as average_amount,
                MAX(amount) as largest_transaction,
                SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed_count,
                SUM(CASE WHEN status = 'completed' THEN amount ELSE 0 END) as successful_amount
             FROM transactions 
             WHERE user_id = ? ${dateFilter}`,
            [userId]
        );

        const [categoryBreakdown] = await pool.execute(
            `SELECT 
                category,
                COUNT(*) as count,
                SUM(amount) as total
             FROM transactions 
             WHERE user_id = ? ${dateFilter}
             GROUP BY category
             ORDER BY total DESC`,
            [userId]
        );

        const [riskAnalysis] = await pool.execute(
            `SELECT 
                AVG(risk_score) as avg_risk_score,
                MAX(risk_score) as max_risk_score,
                COUNT(*) as high_risk_count
             FROM transactions 
             WHERE user_id = ? AND risk_score > 0.5 ${dateFilter}`,
            [userId]
        );

        res.json({
            success: true,
            period: period,
            summary: stats[0],
            categories: categoryBreakdown,
            risk_analysis: riskAnalysis[0]
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch analytics'
        });
    }
});

// 9. System Status API
app.get('/api/system/status', (req, res) => {
    const status = {
        nfc_gateway: enhancedNfcGateway.getCircuitBreakerStatus(),
        fraud_system: 'operational',
        database: 'connected',
        notifications: 'active',
        offline_queue: offlineQueueManager.isOnline ? 'online' : 'offline',
        timestamp: new Date().toISOString()
    };

    res.json({
        success: true,
        system_status: status
    });
});

// 10. User Devices Management
app.get('/api/user/:user_id/devices', async (req, res) => {
    try {
        const userId = req.params.user_id;
        
        const [devices] = await pool.execute(
            'SELECT * FROM user_devices WHERE user_id = ? ORDER BY last_used DESC',
            [userId]
        );

        res.json({
            success: true,
            devices: devices
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: 'Failed to fetch user devices'
        });
    }
});

// ========== COMPATIBILITY ROUTES ==========

app.post('/api/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ success: false, message: 'Email and password are required' });
        }

        const [users] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);

        if (users.length === 0) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const user = users[0];
        const isPasswordValid = await bcrypt.compare(password, user.password);
        
        if (!isPasswordValid) {
            return res.status(400).json({ success: false, message: 'Invalid email or password' });
        }

        const userData = {
            id: user.id,
            name: user.name,
            email: user.email,
            balance: user.balance,
            has_used_nfc_topup: user.has_used_nfc_topup
        };

        await notificationService.sendNotification(
            user.id,
            'Welcome Back! 👋',
            `Good to see you again, ${user.name}!`,
            'info'
        );

        res.json({ success: true, message: 'Login successful', user: userData });

    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.post('/api/register', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ success: false, message: 'All fields are required' });
        }

        if (password.length < 6) {
            return res.status(400).json({ success: false, message: 'Password must be at least 6 characters' });
        }

        const [existingUsers] = await pool.execute('SELECT id FROM users WHERE email = ?', [email]);

        if (existingUsers.length > 0) {
            return res.status(400).json({ success: false, message: 'User already exists with this email' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.execute(
            'INSERT INTO users (name, email, password, balance) VALUES (?, ?, ?, ?)',
            [name, email, hashedPassword, 0.00]
        );

        await pool.execute('INSERT INTO loyalty_points (user_id, points) VALUES (?, ?)', [result.insertId, 0]);

        await notificationService.sendNotification(
            result.insertId,
            'Welcome to NFC Pay! 🎉',
            `Hi ${name}! Your account has been created successfully.`,
            'success'
        );

        res.json({ success: true, message: 'User registered successfully', userId: result.insertId });

    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/api/user/:id', async (req, res) => {
    try {
        const userId = req.params.id;
        const [users] = await pool.execute('SELECT id, name, email, balance, has_used_nfc_topup FROM users WHERE id = ?', [userId]);
        if (users.length === 0) return res.status(404).json({ success: false, message: 'User not found' });

        const [loyaltyPoints] = await pool.execute('SELECT points FROM loyalty_points WHERE user_id = ?', [userId]);
        const userData = { ...users[0], loyaltyPoints: loyaltyPoints[0]?.points || 0 };

        res.json({ success: true, user: userData });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/api/transactions/:userId', async (req, res) => {
    try {
        const userId = req.params.userId;
        const [transactions] = await pool.execute(
            `SELECT t.* FROM transactions t WHERE t.user_id = ? ORDER BY t.transaction_date DESC LIMIT 10`,
            [userId]
        );
        res.json({ success: true, transactions });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.get('/api/loyalty/:user_id', async (req, res) => {
    try {
        const userId = req.params.user_id;
        const [loyaltyPoints] = await pool.execute('SELECT points FROM loyalty_points WHERE user_id = ?', [userId]);
        if (loyaltyPoints.length === 0) return res.status(404).json({ success: false, message: 'Loyalty points not found' });
        res.json({ success: true, points: loyaltyPoints[0].points });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

app.post('/api/loyalty/redeem', async (req, res) => {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const { user_id, points } = req.body;

        if (!user_id || !points || points < 100) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Minimum 100 points required' });
        }

        const [loyaltyPoints] = await connection.execute('SELECT points FROM loyalty_points WHERE user_id = ?', [user_id]);
        if (loyaltyPoints.length === 0 || loyaltyPoints[0].points < points) {
            await connection.rollback();
            return res.status(400).json({ success: false, message: 'Insufficient points' });
        }

        const bonusAmount = (points / 100) * 5000;
        await connection.execute('UPDATE loyalty_points SET points = points - ? WHERE user_id = ?', [points, user_id]);
        await connection.execute('UPDATE users SET balance = balance + ? WHERE id = ?', [bonusAmount, user_id]);
        await connection.execute(
            'INSERT INTO transactions (user_id, title, amount, type, category, description) VALUES (?, ?, ?, ?, ?, ?)',
            [user_id, 'Loyalty Points Redemption', bonusAmount, 'income', 'bonus', `Redeemed ${points} points`]
        );

        await connection.commit();

        await notificationService.sendNotification(
            user_id,
            'Points Redeemed! 🎁',
            `You successfully redeemed ${points} points for Rp${bonusAmount.toLocaleString()} bonus.`,
            'success'
        );

        const [updatedUsers] = await connection.execute('SELECT balance FROM users WHERE id = ?', [user_id]);
        const [updatedPoints] = await connection.execute('SELECT points FROM loyalty_points WHERE user_id = ?', [user_id]);

        res.json({ 
            success: true, 
            message: 'Points redeemed successfully',
            data: {
                pointsRedeemed: points,
                bonusAmount: bonusAmount,
                newBalance: updatedUsers[0].balance,
                remainingPoints: updatedPoints[0].points
            }
        });
    } catch (error) {
        await connection.rollback();
        res.status(500).json({ success: false, message: 'Internal server error' });
    } finally {
        connection.release();
    }
});

app.get('/api/promotions', async (req, res) => {
    try {
        const [promotions] = await pool.execute(
            `SELECT * FROM promotions WHERE is_active = TRUE ORDER BY discount_percent DESC`
        );
        res.json({ success: true, promotions });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Internal server error' });
    }
});

// Home route
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Initialize database and start server
initializeDatabase().then(() => {
    app.listen(PORT, () => {
        console.log(`\n🚀 ENHANCED NFC MOBILE APP v2.0`);
        console.log(`📍 Running on http://localhost:${PORT}`);
        console.log(`\n✨ ENHANCED FEATURES:`);
        console.log(`✅ Circuit Breaker Pattern with Retry Mechanism`);
        console.log(`✅ Real-time Fraud Detection System`);
        console.log(`✅ Multi-channel Notifications (Push + SMS)`);
        console.log(`✅ Offline Transaction Queue`);
        console.log(`✅ Comprehensive Analytics Dashboard`);
        console.log(`✅ Device Fingerprinting & Management`);
        console.log(`✅ Enhanced Audit Trail & Logging`);
        console.log(`\n🔐 TEST CREDENTIALS:`);
        console.log(`👤 Email: john@example.com`);
        console.log(`🔑 Password: password123`);
        console.log(`\n📊 ACCESS ENHANCED APIs:`);
        console.log(`GET  /api/health - System health check`);
        console.log(`POST /api/nfc/session-enhanced - Enhanced NFC session`);
        console.log(`POST /api/nfc/complete-enhanced - Enhanced NFC complete`);
        console.log(`GET  /api/analytics/transactions/:user_id - Transaction analytics`);
        console.log(`GET  /api/fraud/alerts/:user_id - Fraud alerts`);
        console.log(`GET  /api/system/status - System status`);
    });
});