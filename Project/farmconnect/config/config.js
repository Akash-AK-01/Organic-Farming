// Configuration file for FarmConnect application
const CONFIG = {
    // SMS Service Configuration
    SMS: {
        // TextLocal (Indian SMS Service) - Primary
        TEXTLOCAL: {
            API_URL: 'https://api.textlocal.in/send/',
            API_KEY: 'YOUR_TEXTLOCAL_API_KEY', // Replace with your actual API key
            SENDER: 'FARMCON', // Replace with your registered sender ID
            ENABLED: false // Set to true when you have valid credentials
        },
        
        // Twilio (International SMS Service) - Alternative
        TWILIO: {
            ACCOUNT_SID: 'YOUR_TWILIO_ACCOUNT_SID',
            AUTH_TOKEN: 'YOUR_TWILIO_AUTH_TOKEN',
            PHONE_NUMBER: '+1234567890', // Your Twilio phone number
            API_URL: 'https://api.twilio.com/2010-04-01/Accounts/',
            ENABLED: false // Set to true when you have valid credentials
        },
        
        // Demo mode settings
        DEMO_MODE: true, // Set to false in production
        OTP_LENGTH: 6,
        OTP_EXPIRY: 300, // 5 minutes in seconds
        RESEND_COOLDOWN: 30 // 30 seconds
    },
    
    // Email Configuration (for order confirmations)
    EMAIL: {
        // EmailJS configuration (free email service)
        EMAILJS: {
            SERVICE_ID: 'YOUR_EMAILJS_SERVICE_ID',
            TEMPLATE_ID: 'YOUR_EMAILJS_TEMPLATE_ID',
            PUBLIC_KEY: 'YOUR_EMAILJS_PUBLIC_KEY',
            ENABLED: false // Set to true when configured
        },
        
        // SMTP.js configuration (alternative)
        SMTP: {
            HOST: 'smtp.gmail.com',
            USERNAME: 'your-email@gmail.com',
            PASSWORD: 'your-app-password',
            PORT: 587,
            ENABLED: false
        }
    },
    
    // Application Settings
    APP: {
        NAME: 'FarmConnect',
        VERSION: '1.0.0',
        DEFAULT_LANGUAGE: 'hi', // Hindi by default
        CURRENCY: '₹',
        TIMEZONE: 'Asia/Kolkata',
        
        // Feature flags
        FEATURES: {
            SMS_VERIFICATION: true,
            EMAIL_NOTIFICATIONS: true,
            MULTILINGUAL: true,
            ANALYTICS: true
        }
    },
    
    // Validation Rules
    VALIDATION: {
        PHONE: {
            PATTERN: /^[6-9]\d{9}$/, // Indian mobile number pattern
            MIN_LENGTH: 10,
            MAX_LENGTH: 10
        },
        EMAIL: {
            PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        },
        OTP: {
            PATTERN: /^\d{6}$/,
            LENGTH: 6
        },
        NAME: {
            MIN_LENGTH: 2,
            MAX_LENGTH: 50
        }
    },
    
    // API Endpoints (for future backend integration)
    API: {
        BASE_URL: 'https://api.farmconnect.in', // Replace with your API URL
        ENDPOINTS: {
            SEND_OTP: '/auth/send-otp',
            VERIFY_OTP: '/auth/verify-otp',
            PRODUCTS: '/products',
            ORDERS: '/orders',
            FARMERS: '/farmers'
        }
    }
};

// Export configuration for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = CONFIG;
}