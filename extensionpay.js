// Mock ExtensionPay for development
// This is a simplified version for testing - replace with real ExtensionPay in production

class ExtensionPay {
    constructor(options) {
        this.appId = options.appId;
        this.sandbox = options.sandbox || false;
        this.userEmail = 'test@example.com'; // Mock email for testing
        console.log('ExtensionPay initialized (mock version)');
    }

    async getPaymentStatus() {
        // Mock payment status - always returns unpaid for testing
        return {
            paid: false,
            email: this.userEmail,
            subscription: null
        };
    }

    async pay(options) {
        // Mock payment flow - simulate successful payment for testing
        console.log('Mock payment initiated:', options);
        
        // Simulate payment processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        // For testing, we'll simulate a successful payment
        // In production, this would integrate with real payment processing
        const result = {
            paid: true,
            email: this.userEmail,
            subscription: {
                id: 'mock-sub-' + Date.now(),
                status: 'active',
                price: options.price,
                currency: options.currency,
                interval: options.interval
            }
        };
        
        // Update the payment status
        this.isPro = true;
        
        // Update the UI through the payment manager
        if (window.paymentManager) {
            window.paymentManager.isPro = true;
            window.paymentManager.updateUI();
        }
        
        return result;
    }
}

// Make ExtensionPay available globally
window.ExtensionPay = ExtensionPay;