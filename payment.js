// Payment Management System for SnapFull Pro
// Handles ExtensionPay integration and premium feature gating

class PaymentManager {
    constructor() {
        this.isPro = false;
        this.extensionPay = null;
        this.init();
    }

    async init() {
        try {
            // Initialize ExtensionPay
            this.extensionPay = new ExtensionPay({
                appId: 'snapfull-pro', // You'll need to register this with ExtensionPay
                sandbox: true // Set to false for production
            });

            // Check payment status
            await this.checkPaymentStatus();
            
            // Set up event listeners
            this.setupEventListeners();
            
        } catch (error) {
            console.error('Payment initialization failed:', error);
            this.isPro = false;
        }
    }

    async checkPaymentStatus() {
        try {
            // Check if user has active subscription
            const payment = await this.extensionPay.getPaymentStatus();
            this.isPro = payment.paid;
            
            // Update UI based on payment status
            this.updateUI();
            
            console.log('Payment status:', payment);
            return this.isPro;
            
        } catch (error) {
            console.error('Error checking payment status:', error);
            this.isPro = false;
            this.updateUI();
            return false;
        }
    }

    updateUI() {
        const proBadge = document.getElementById('pro-badge');
        const upgradeSection = document.getElementById('upgrade-section');
        const batchModeBtn = document.getElementById('batch-mode-btn');
        
        if (this.isPro) {
            // User is Pro - show Pro badge, hide upgrade section, enable batch mode
            if (proBadge) proBadge.style.display = 'inline-block';
            if (upgradeSection) upgradeSection.style.display = 'none';
            if (batchModeBtn) {
                batchModeBtn.classList.remove('premium-locked');
                batchModeBtn.textContent = 'Batch Capture';
                batchModeBtn.style.pointerEvents = 'auto';
            }
        } else {
            // User is Free - hide Pro badge, show upgrade section, lock batch mode
            if (proBadge) proBadge.style.display = 'none';
            if (upgradeSection) upgradeSection.style.display = 'block';
            if (batchModeBtn) {
                batchModeBtn.classList.add('premium-locked');
                batchModeBtn.textContent = 'Batch Capture 🔒';
                batchModeBtn.style.pointerEvents = 'none';
            }
        }
    }

    setupEventListeners() {
        // Upgrade button click handler
        const upgradeBtn = document.getElementById('upgrade-btn');
        if (upgradeBtn) {
            upgradeBtn.addEventListener('click', () => {
                this.initiatePayment();
            });
        }
    }

    async initiatePayment() {
        try {
            // Show loading state
            const upgradeBtn = document.getElementById('upgrade-btn');
            if (upgradeBtn) {
                upgradeBtn.textContent = 'Processing...';
                upgradeBtn.disabled = true;
            }

            // Initiate payment flow
            const payment = await this.extensionPay.pay({
                price: 1.00,
                currency: 'USD',
                interval: 'month',
                name: 'SnapFull Pro Monthly'
            });

            if (payment.paid) {
                this.isPro = true;
                this.updateUI();
                
                // Show success message
                this.showMessage('🎉 Welcome to SnapFull Pro! Premium features are now unlocked.', 'success');
                
                // Update the batch mode button to show it's unlocked
                const batchModeBtn = document.getElementById('batch-mode-btn');
                if (batchModeBtn) {
                    batchModeBtn.textContent = '📦 Batch Capture';
                    batchModeBtn.classList.remove('premium-locked');
                    batchModeBtn.style.pointerEvents = 'auto';
                }
                
                // Don't reload the page, just update the UI
                console.log('Pro features unlocked!');
            }

        } catch (error) {
            console.error('Payment failed:', error);
            this.showMessage('Payment failed. Please try again.', 'error');
            
            // Reset button
            const upgradeBtn = document.getElementById('upgrade-btn');
            if (upgradeBtn) {
                upgradeBtn.textContent = 'Upgrade to Pro - $1/month';
                upgradeBtn.disabled = false;
            }
        }
    }

    showMessage(text, type = 'info') {
        // Create temporary message element
        const message = document.createElement('div');
        message.textContent = text;
        message.style.cssText = `
            position: fixed;
            top: 10px;
            left: 50%;
            transform: translateX(-50%);
            background: ${type === 'success' ? '#4CAF50' : type === 'error' ? '#f44336' : '#2196F3'};
            color: white;
            padding: 8px 16px;
            border-radius: 4px;
            font-size: 12px;
            z-index: 1000;
            box-shadow: 0 2px 8px rgba(0,0,0,0.2);
        `;
        
        document.body.appendChild(message);
        
        // Remove after 3 seconds
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 3000);
    }

    // Check if user can access premium features
    canAccessPremium() {
        return this.isPro;
    }

    // Show paywall for premium features
    showPaywall(featureName) {
        const message = `🔒 ${featureName} is a Pro feature. Upgrade to unlock it!`;
        this.showMessage(message, 'error');
        
        // Show upgrade section
        const upgradeSection = document.getElementById('upgrade-section');
        if (upgradeSection) {
            upgradeSection.style.display = 'block';
        }
    }

    // Get user email for cloud storage (if Pro)
    getUserEmail() {
        return this.extensionPay ? this.extensionPay.userEmail : null;
    }
}

// Global payment manager instance
window.paymentManager = new PaymentManager();
