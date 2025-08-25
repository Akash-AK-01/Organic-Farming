// SMS and Email service functions
class SMSService {
    constructor() {
        this.config = CONFIG.SMS;
        this.otpStore = new Map(); // Store OTPs temporarily
    }

    // Generate OTP
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    }

    // Validate phone number
    validatePhone(phone) {
        const cleanPhone = phone.replace(/\D/g, '');
        return CONFIG.VALIDATION.PHONE.PATTERN.test(cleanPhone);
    }

    // Format phone number for display
    formatPhoneDisplay(phone) {
        const cleanPhone = phone.replace(/\D/g, '');
        if (cleanPhone.length === 10) {
            return `+91 ${cleanPhone.slice(0, 5)} ${cleanPhone.slice(5)}`;
        }
        return phone;
    }

    // Store OTP with expiry
    storeOTP(phone, otp) {
        const expiryTime = Date.now() + (this.config.OTP_EXPIRY * 1000);
        this.otpStore.set(phone, {
            otp: otp,
            expiry: expiryTime,
            attempts: 0
        });
        
        // Auto-cleanup expired OTPs
        setTimeout(() => {
            this.otpStore.delete(phone);
        }, this.config.OTP_EXPIRY * 1000);
    }

    // Verify OTP
    verifyOTP(phone, enteredOTP) {
        const stored = this.otpStore.get(phone);
        
        if (!stored) {
            return { success: false, message: 'OTP expired or not found' };
        }
        
        if (Date.now() > stored.expiry) {
            this.otpStore.delete(phone);
            return { success: false, message: 'OTP has expired' };
        }
        
        stored.attempts++;
        
        if (stored.attempts > 3) {
            this.otpStore.delete(phone);
            return { success: false, message: 'Too many attempts. Please request a new OTP' };
        }
        
        // In demo mode, accept 123456 or the actual OTP
        if (this.config.DEMO_MODE && (enteredOTP === '123456' || enteredOTP === stored.otp)) {
            this.otpStore.delete(phone);
            return { success: true, message: 'OTP verified successfully' };
        }
        
        if (enteredOTP === stored.otp) {
            this.otpStore.delete(phone);
            return { success: true, message: 'OTP verified successfully' };
        }
        
        return { success: false, message: 'Invalid OTP' };
    }

    // Send SMS via TextLocal
    async sendSMSTextLocal(phone, message) {
        if (!this.config.TEXTLOCAL.ENABLED) {
            console.warn('TextLocal SMS is not enabled');
            return this.sendSMSDemo(phone, message);
        }

        try {
            const formData = new FormData();
            formData.append('apikey', this.config.TEXTLOCAL.API_KEY);
            formData.append('numbers', phone);
            formData.append('message', message);
            formData.append('sender', this.config.TEXTLOCAL.SENDER);

            const response = await axios.post(this.config.TEXTLOCAL.API_URL, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            });

            if (response.data.status === 'success') {
                console.log('SMS sent successfully via TextLocal');
                return { success: true, message: 'SMS sent successfully' };
            } else {
                console.error('TextLocal SMS failed:', response.data);
                return { success: false, message: 'Failed to send SMS' };
            }
        } catch (error) {
            console.error('TextLocal SMS error:', error);
            return { success: false, message: 'SMS service error' };
        }
    }

    // Send SMS via Twilio
    async sendSMSTwilio(phone, message) {
        if (!this.config.TWILIO.ENABLED) {
            console.warn('Twilio SMS is not enabled');
            return this.sendSMSDemo(phone, message);
        }

        try {
            const auth = btoa(`${this.config.TWILIO.ACCOUNT_SID}:${this.config.TWILIO.AUTH_TOKEN}`);
            
            const response = await axios.post(
                `${this.config.TWILIO.API_URL}${this.config.TWILIO.ACCOUNT_SID}/Messages.json`,
                new URLSearchParams({
                    'From': this.config.TWILIO.PHONE_NUMBER,
                    'To': phone,
                    'Body': message
                }),
                {
                    headers: {
                        'Authorization': `Basic ${auth}`,
                        'Content-Type': 'application/x-www-form-urlencoded'
                    }
                }
            );

            if (response.status === 201) {
                console.log('SMS sent successfully via Twilio');
                return { success: true, message: 'SMS sent successfully' };
            } else {
                console.error('Twilio SMS failed:', response.data);
                return { success: false, message: 'Failed to send SMS' };
            }
        } catch (error) {
            console.error('Twilio SMS error:', error);
            return { success: false, message: 'SMS service error' };
        }
    }

    // Demo SMS function
    sendSMSDemo(phone, message) {
        console.log(`📱 Demo SMS to ${phone}:`);
        console.log(`Message: ${message}`);
        
        // Show notification in UI
        if (typeof showNotification === 'function') {
            showNotification(`Demo: SMS sent to ${this.formatPhoneDisplay(phone)}`);
        }
        
        return { success: true, message: 'Demo SMS sent' };
    }

    // Main SMS sending function
    async sendSMS(phone, message) {
        // Validate phone number
        if (!this.validatePhone(phone.replace('+91', ''))) {
            return { success: false, message: 'Invalid phone number' };
        }

        // Format phone number
        const formattedPhone = phone.startsWith('+91') ? phone : `+91${phone}`;

        // Try TextLocal first, then Twilio, then demo
        if (this.config.TEXTLOCAL.ENABLED) {
            return await this.sendSMSTextLocal(formattedPhone, message);
        } else if (this.config.TWILIO.ENABLED) {
            return await this.sendSMSTwilio(formattedPhone, message);
        } else {
            return this.sendSMSDemo(formattedPhone, message);
        }
    }

    // Send OTP SMS
    async sendOTP(phone, purpose = 'verification') {
        const otp = this.generateOTP();
        const message = `Your FarmConnect ${purpose} code is: ${otp}. Valid for ${this.config.OTP_EXPIRY / 60} minutes. Do not share this code.`;
        
        // Store OTP
        this.storeOTP(phone, otp);
        
        // Send SMS
        const result = await this.sendSMS(phone, message);
        
        if (result.success) {
            return { 
                success: true, 
                message: 'OTP sent successfully',
                otp: this.config.DEMO_MODE ? otp : undefined // Only return OTP in demo mode
            };
        } else {
            return result;
        }
    }
}

// Email service class
class EmailService {
    constructor() {
        this.config = CONFIG.EMAIL;
    }

    // Send email via EmailJS
    async sendEmailJS(to, subject, message, templateParams = {}) {
        if (!this.config.EMAILJS.ENABLED) {
            console.warn('EmailJS is not enabled');
            return this.sendEmailDemo(to, subject, message);
        }

        try {
            // Load EmailJS if not already loaded
            if (typeof emailjs === 'undefined') {
                await this.loadEmailJS();
            }

            const params = {
                to_email: to,
                subject: subject,
                message: message,
                ...templateParams
            };

            const response = await emailjs.send(
                this.config.EMAILJS.SERVICE_ID,
                this.config.EMAILJS.TEMPLATE_ID,
                params,
                this.config.EMAILJS.PUBLIC_KEY
            );

            console.log('Email sent successfully via EmailJS');
            return { success: true, message: 'Email sent successfully' };
        } catch (error) {
            console.error('EmailJS error:', error);
            return { success: false, message: 'Failed to send email' };
        }
    }

    // Load EmailJS library
    async loadEmailJS() {
        return new Promise((resolve, reject) => {
            const script = document.createElement('script');
            script.src = 'https://cdn.jsdelivr.net/npm/@emailjs/browser@3/dist/email.min.js';
            script.onload = () => {
                emailjs.init(this.config.EMAILJS.PUBLIC_KEY);
                resolve();
            };
            script.onerror = reject;
            document.head.appendChild(script);
        });
    }

    // Demo email function
    sendEmailDemo(to, subject, message) {
        console.log(`📧 Demo Email to ${to}:`);
        console.log(`Subject: ${subject}`);
        console.log(`Message: ${message}`);
        
        if (typeof showNotification === 'function') {
            showNotification(`Demo: Email sent to ${to}`);
        }
        
        return { success: true, message: 'Demo email sent' };
    }

    // Send order confirmation email
    async sendOrderConfirmation(orderDetails) {
        const { customer, email, orderId, items, total } = orderDetails;
        
        const subject = `Order Confirmation - ${orderId}`;
        const message = `
            Dear ${customer},
            
            Thank you for your order! Your order ${orderId} has been confirmed.
            
            Order Details:
            ${items.map(item => `- ${item.name} x${item.quantity} = ₹${item.price * item.quantity}`).join('\n')}
            
            Total: ₹${total}
            
            We'll notify you when your order is ready for delivery.
            
            Best regards,
            FarmConnect Team
        `;

        return await this.sendEmailJS(email, subject, message, {
            customer_name: customer,
            order_id: orderId,
            order_total: total
        });
    }

    // Send farmer notification email
    async sendFarmerNotification(farmerEmail, orderDetails) {
        const { orderId, customer, items, total } = orderDetails;
        
        const subject = `New Order Received - ${orderId}`;
        const message = `
            You have received a new order!
            
            Order ID: ${orderId}
            Customer: ${customer}
            
            Items:
            ${items.map(item => `- ${item.name} x${item.quantity}`).join('\n')}
            
            Total: ₹${total}
            
            Please check your farmer dashboard for more details.
            
            FarmConnect Team
        `;

        return await this.sendEmailJS(farmerEmail, subject, message, {
            farmer_email: farmerEmail,
            order_id: orderId,
            customer_name: customer
        });
    }
}

// Initialize services
const smsService = new SMSService();
const emailService = new EmailService();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { SMSService, EmailService, smsService, emailService };
}