(Authentication & Verification)

// Authentication and verification functions
class AuthService {
    constructor() {
        this.verificationState = {
            buyerPhone: '',
            farmerPhone: '',
            buyerOTP: '',
            farmerOTP: '',
            resendTimer: 0,
            farmerResendTimer: 0
        };
    }

    // Validate form inputs
    validateInput(type, value) {
        const errors = [];
        
        switch (type) {
            case 'name':
                if (!value || value.trim().length < CONFIG.VALIDATION.NAME.MIN_LENGTH) {
                    errors.push('Name must be at least 2 characters long');
                }
                if (value && value.length > CONFIG.VALIDATION.NAME.MAX_LENGTH) {
                    errors.push('Name must be less than 50 characters');
                }
                break;
                
            case 'phone':
                const cleanPhone = value.replace(/\D/g, '');
                if (!CONFIG.VALIDATION.PHONE.PATTERN.test(cleanPhone)) {
                    errors.push('Please enter a valid 10-digit Indian mobile number');
                }
                break;
                
            case 'email':
                if (!CONFIG.VALIDATION.EMAIL.PATTERN.test(value)) {
                    errors.push('Please enter a valid email address');
                }
                break;
                
            case 'otp':
                if (!CONFIG.VALIDATION.OTP.PATTERN.test(value)) {
                    errors.push('Please enter a valid 6-digit OTP');
                }
                break;
                
            case 'address':
                if (!value || value.trim().length < 10) {
                    errors.push('Please enter a complete address');
                }
                break;
        }
        
        return errors;
    }

    // Show input validation errors
    showInputError(inputId, errors) {
        const input = document.getElementById(inputId);
        const existingError = input.parentNode.querySelector('.error-message');
        
        // Remove existing error
        if (existingError) {
            existingError.remove();
        }
        
        if (errors.length > 0) {
            input.classList.add('input-error');
            input.classList.remove('input-success');
            
            const errorDiv = document.createElement('div');
            errorDiv.className = 'error-message';
            errorDiv.textContent = errors[0];
            input.parentNode.appendChild(errorDiv);
        } else {
            input.classList.remove('input-error');
            input.classList.add('input-success');
        }
    }

    // Clear input validation
    clearInputValidation(inputId) {
        const input = document.getElementById(inputId);
        const existingError = input.parentNode.querySelector('.error-message');
        
        if (existingError) {
            existingError.remove();
        }
        
        input.classList.remove('input-error', 'input-success');
    }

    // Validate checkout form
    validateCheckoutForm() {
        const name = document.getElementById('checkout-name').value.trim();
        const phone = document.getElementById('checkout-phone').value.trim();
        const email = document.getElementById('checkout-email').value.trim();
        const address = document.getElementById('checkout-address').value.trim();
        
        let isValid = true;
        
        // Validate name
        const nameErrors = this.validateInput('name', name);
        this.showInputError('checkout-name', nameErrors);
        if (nameErrors.length > 0) isValid = false;
        
        // Validate phone
        const phoneErrors = this.validateInput('phone', phone);
        this.showInputError('checkout-phone', phoneErrors);
        if (phoneErrors.length > 0) isValid = false;
        
        // Validate email
        const emailErrors = this.validateInput('email', email);
        this.showInputError('checkout-email', emailErrors);
        if (emailErrors.length > 0) isValid = false;
        
        // Validate address
        const addressErrors = this.validateInput('address', address);
        this.showInputError('checkout-address', addressErrors);
        if (addressErrors.length > 0) isValid = false;
        
        return isValid;
    }

    // Proceed to phone verification
    async proceedToVerification() {
        // Clear previous validations
        ['checkout-name', 'checkout-phone', 'checkout-email', 'checkout-address'].forEach(id => {
            this.clearInputValidation(id);
        });
        
        if (!this.validateCheckoutForm()) {
            return;
        }
        
        const phone = document.getElementById('checkout-phone').value.trim();
        this.verificationState.buyerPhone = '+91' + phone;
        
        // Show loading state
        const verifyBtn = document.querySelector('[onclick="proceedToVerification()"]');
        const originalText = verifyBtn.textContent;
        verifyBtn.innerHTML = '<span class="loading-spinner"></span>Sending OTP...';
        verifyBtn.disabled = true;
        
        try {
            // Send OTP
            const result = await smsService.sendOTP(this.verificationState.buyerPhone, 'checkout');
            
            if (result.success) {
                // Show verification step
                document.getElementById('checkout-step-1').classList.add('hidden');
                document.getElementById('checkout-step-2').classList.remove('hidden');
                
                // Update phone display
                document.getElementById('verification-phone-display').textContent = 
                    smsService.formatPhoneDisplay(this.verificationState.buyerPhone);
                
                // Start resend timer
                this.startResendTimer();
                
                showNotification('OTP sent successfully!');
                
                // Store OTP for demo mode
                if (CONFIG.SMS.DEMO_MODE && result.otp) {
                    console.log(`Demo OTP for ${this.verificationState.buyerPhone}: ${result.otp}`);
                }
            } else {
                showNotification(result.message || 'Failed to send OTP. Please try again.');
            }
        } catch (error) {
            console.error('Error sending OTP:', error);
            showNotification('Failed to send OTP. Please try again.');
        } finally {
            // Restore button state
            verifyBtn.textContent = originalText;
            verifyBtn.disabled = false;
        }
    }

    // Verify OTP and complete order
    async verifyOTPAndOrder() {
        const enteredOTP = document.getElementById('verification-code').value.trim();
        
        // Clear previous validation
        this.clearInputValidation('verification-code');
        
        // Validate OTP format
        const otpErrors = this.validateInput('otp', enteredOTP);
        if (otpErrors.length > 0) {
            this.showInputError('verification-code', otpErrors);
            return;
        }
        
        // Show loading state
        const verifyBtn = document.querySelector('[onclick="verifyOTPAndOrder()"]');
        const originalText = verifyBtn.textContent;
        verifyBtn.innerHTML = '<span class="loading-spinner"></span>Verifying...';
        verifyBtn.disabled = true;
        
        try {
            // Verify OTP
            const result = smsService.verifyOTP(this.verificationState.buyerPhone, enteredOTP);
            
            if (result.success) {
                showNotification('Phone verified successfully!');
                
                // Complete the order
                await this.completeOrder();
            } else {
                this.showInputError('verification-code', [result.message]);
                showNotification(result.message);
            }
        } catch (error) {
            console.error('Error verifying OTP:', error);
            showNotification('Verification failed. Please try again.');
        } finally {
            // Restore button state
            verifyBtn.textContent = originalText;
            verifyBtn.disabled = false;
        }
    }

    // Complete order after verification
    async completeOrder() {
        const orderData = {
            customer: document.getElementById('checkout-name').value.trim(),
            phone: this.verificationState.buyerPhone,
            email: document.getElementById('checkout-email').value.trim(),
            address: document.getElementById('checkout-address').value.trim(),
            items: [...cart],
            total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
            status: 'pending',
            date: new Date().toISOString().split('T')[0],
            tracking: 'TRK' + Math.random().toString().substr(2, 6),
            verified: true
        };
        
        const newOrder = {
            id: 'ORD-' + String(orders.length + 1).padStart(3, '0'),
            ...orderData
        };
        
        orders.unshift(newOrder);
        
        // Send confirmation email
        try {
            await emailService.sendOrderConfirmation({
                customer: orderData.customer,
                email: orderData.email,
                orderId: newOrder.id,
                items: orderData.items,
                total: orderData.total
            });
        } catch (error) {
            console.error('Failed to send confirmation email:', error);
        }
        
        // Notify farmer
        await this.notifyFarmerNewOrder(newOrder);
        
        // Clear cart and update UI
        cart.length = 0;
        updateCartUI();
        renderOrders();
        closeCheckout();
        toggleCart();
        
        showNotification('Order placed successfully! Confirmation email sent.');
    }

    // Resend OTP
    async resendOTP() {
        if (this.verificationState.resendTimer > 0) {
            showNotification(`Please wait ${this.verificationState.resendTimer} seconds before resending`);
            return;
        }
        
        const resendBtn = document.getElementById('resend-btn');
        const originalText = resendBtn.textContent;
        resendBtn.innerHTML = '<span class="loading-spinner"></span>Sending...';
        resendBtn.disabled = true;
        
        try {
            const result = await smsService.sendOTP(this.verificationState.buyerPhone, 'checkout');
            
            if (result.success) {
                this.startResendTimer();
                showNotification('OTP resent successfully!');
                
                if (CONFIG.SMS.DEMO_MODE && result.otp) {
                    console.log(`Demo OTP for ${this.verificationState.buyerPhone}: ${result.otp}`);
                }
            } else {
                showNotification(result.message || 'Failed to resend OTP');
            }
        } catch (error) {
            console.error('Error resending OTP:', error);
            showNotification('Failed to resend OTP');
        } finally {
            resendBtn.textContent = originalText;
            resendBtn.disabled = false;
        }
    }

    // Start resend timer
    startResendTimer() {
        this.verificationState.resendTimer = CONFIG.SMS.RESEND_COOLDOWN;
        const timerElement = document.getElementById('resend-timer');
        const resendBtn = document.getElementById('resend-btn');
        
        resendBtn.classList.add('btn-disabled');
        
        const countdown = setInterval(() => {
            this.verificationState.resendTimer--;
            timerElement.textContent = this.verificationState.resendTimer;
            
            if (this.verificationState.resendTimer <= 0) {
                clearInterval(countdown);
                resendBtn.classList.remove('btn-disabled');
            }
        }, 1000);
    }

    // Farmer verification functions
    async sendFarmerOTP() {
        const phone = document.getElementById('farmer-phone').value.trim();
        
        // Clear previous validation
        this.clearInputValidation('farmer-phone');
        
        // Validate phone
        const phoneErrors = this.validateInput('phone', phone);
        if (phoneErrors.length > 0) {
            this.showInputError('farmer-phone', phoneErrors);
            return;
        }
        
        this.verificationState.farmerPhone = '+91' + phone;
        
        // Show loading state
        const sendBtn = document.getElementById('farmer-verify-btn');
        const originalText = sendBtn.textContent;
        sendBtn.innerHTML = '<span class="loading-spinner"></span>Sending OTP...';
        sendBtn.disabled = true;
        
        try {
            const result = await smsService.sendOTP(this.verificationState.farmerPhone, 'farmer verification');
            
            if (result.success) {
                // Show OTP input section
                document.getElementById('farmer-otp-section').classList.remove('hidden');
                sendBtn.textContent = 'Verify OTP';
                sendBtn.onclick = () => this.verifyFarmerOTP();
                
                showNotification('OTP sent to farmer phone!');
                
                if (CONFIG.SMS.DEMO_MODE && result.otp) {
                    console.log(`Demo Farmer OTP for ${this.verificationState.farmerPhone}: ${result.otp}`);
                }
            } else {
                showNotification(result.message || 'Failed to send OTP');
            }
        } catch (error) {
            console.error('Error sending farmer OTP:', error);
            showNotification('Failed to send OTP');
        } finally {
            sendBtn.disabled = false;
            if (sendBtn.textContent.includes('Sending')) {
                sendBtn.textContent = originalText;
            }
        }
    }

    async verifyFarmerOTP() {
        const enteredOTP = document.getElementById('farmer-otp').value.trim();
        
        // Clear previous validation
        this.clearInputValidation('farmer-otp');
        
        // Validate OTP
        const otpErrors = this.validateInput('otp', enteredOTP);
        if (otpErrors.length > 0) {
            this.showInputError('farmer-otp', otpErrors);
            return;
        }
        
        // Show loading state
        const verifyBtn = document.getElementById('farmer-verify-btn');
        const originalText = verifyBtn.textContent;
        verifyBtn.innerHTML = '<span class="loading-spinner"></span>Verifying...';
        verifyBtn.disabled = true;
        
        try {
            const result = smsService.verifyOTP(this.verificationState.farmerPhone, enteredOTP);
            
            if (result.success) {
                // Mark farmer as verified
                localStorage.setItem('farmerVerified', 'true');
                localStorage.setItem('farmerPhone', this.verificationState.farmerPhone);
                
                closeFarmerVerification();
                showNotification('Farmer verification successful! You can now add products.');
                
                // Trigger the add product function again
                setTimeout(() => {
                    const form = document.querySelector('#farmer-add-product form');
                    if (form) {
                        const event = new Event('submit', { bubbles: true, cancelable: true });
                        form.dispatchEvent(event);
                    }
                }, 1000);
            } else {
                this.showInputError('farmer-otp', [result.message]);
                showNotification(result.message);
            }
        } catch (error) {
            console.error('Error verifying farmer OTP:', error);
            showNotification('Verification failed');
        } finally {
            verifyBtn.textContent = originalText;
            verifyBtn.disabled = false;
        }
    }

    async resendFarmerOTP() {
        if (this.verificationState.farmerResendTimer > 0) {
            showNotification(`Please wait ${this.verificationState.farmerResendTimer} seconds before resending`);
            return;
        }
        
        const resendBtn = document.getElementById('farmer-resend-btn');
        const originalText = resendBtn.textContent;
        resendBtn.innerHTML = '<span class="loading-spinner"></span>Sending...';
        resendBtn.disabled = true;
        
        try {
            const result = await smsService.sendOTP(this.verificationState.farmerPhone, 'farmer verification');
            
            if (result.success) {
                showNotification('OTP resent successfully!');
                
                if (CONFIG.SMS.DEMO_MODE && result.otp) {
                    console.log(`Demo Farmer OTP for ${this.verificationState.farmerPhone}: ${result.otp}`);
                }
            } else {
                showNotification(result.message || 'Failed to resend OTP');
            }
        } catch (error) {
            console.error('Error resending farmer OTP:', error);
            showNotification('Failed to resend OTP');
        } finally {
            resendBtn.textContent = originalText;
            resendBtn.disabled = false;
        }
    }

    // Notify farmer about new order
    async notifyFarmerNewOrder(order) {
        const farmerPhone = '+91 98765 43210'; // Default farmer phone
        const farmerEmail = 'ram@organicfarm.in'; // Default farmer email
        
        // Send SMS notification
        const smsMessage = `New order received! Order #${order.id} for ₹${order.total}. Customer: ${order.customer}. Check your dashboard for details.`;
        
        try {
            await smsService.sendSMS(farmerPhone, smsMessage);
        } catch (error) {
            console.error('Failed to send farmer SMS notification:', error);
        }
        
        // Send email notification
        try {
            await emailService.sendFarmerNotification(farmerEmail, {
                orderId: order.id,
                customer: order.customer,
                items: order.items,
                total: order.total
            });
        } catch (error) {
            console.error('Failed to send farmer email notification:', error);
        }
    }

    // Back to checkout form
    backToCheckout() {
        document.getElementById('checkout-step-2').classList.add('hidden');
        document.getElementById('checkout-step-1').classList.remove('hidden');
        
        // Clear verification code
        document.getElementById('verification-code').value = '';
        this.clearInputValidation('verification-code');
    }

    // Check if farmer is verified
    isFarmerVerified() {
        return localStorage.getItem('farmerVerified') === 'true';
    }

    // Update farmer profile
    async updateFarmerProfile() {
        const email = document.getElementById('farmer-email').value.trim();
        const phone = document.getElementById('farmer-profile-phone').value.trim();
        
        // Validate email
        if (email) {
            const emailErrors = this.validateInput('email', email);
            if (emailErrors.length > 0) {
                this.showInputError('farmer-email', emailErrors);
                return;
            }
        }
        
        // Validate phone if changed
        if (phone && !phone.includes('+91')) {
            const cleanPhone = phone.replace(/\D/g, '');
            const phoneErrors = this.validateInput('phone', cleanPhone);
            if (phoneErrors.length > 0) {
                this.showInputError('farmer-profile-phone', phoneErrors);
                return;
            }
        }
        
        // Clear validations
        this.clearInputValidation('farmer-email');
        this.clearInputValidation('farmer-profile-phone');
        
        showNotification('Profile updated successfully!');
    }
}

// Initialize auth service
const authService = new AuthService();

// Global functions for HTML onclick handlers
function proceedToVerification() {
    authService.proceedToVerification();
}

function verifyOTPAndOrder() {
    authService.verifyOTPAndOrder();
}

function resendOTP() {
    authService.resendOTP();
}

function backToCheckout() {
    authService.backToCheckout();
}

function sendFarmerOTP() {
    authService.sendFarmerOTP();
}

function resendFarmerOTP() {
    authService.resendFarmerOTP();
}

function updateFarmerProfile() {
    authService.updateFarmerProfile();
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AuthService, authService };
}