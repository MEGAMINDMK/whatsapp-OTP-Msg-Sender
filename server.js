const express = require('express');
const path = require('path');
const WhatsAppSender = require('./whatsapp-sender');

const app = express();
const PORT = 5192;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Initialize WhatsApp sender
const whatsapp = new WhatsAppSender();

// Store message history
let messageHistory = [];

// Initialize WhatsApp on startup
async function initWhatsApp() {
    try {
        await whatsapp.initialize();
        console.log('✅ WhatsApp sender is ready!');
    } catch (error) {
        console.error('❌ Failed to initialize WhatsApp:', error.message);
        console.log('⚠️ Please restart the server after fixing the issue');
    }
}

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// API endpoint to send OTP
app.post('/api/send-otp', async (req, res) => {
    try {
        const { number, otp } = req.body;
        
        // Validate input
        if (!number) {
            return res.status(400).json({
                success: false,
                error: 'Phone number is required'
            });
        }
        
        if (!otp) {
            return res.status(400).json({
                success: false,
                error: 'OTP is required'
            });
        }
        
        // Validate number format (Pakistani numbers)
       // Clean the number (remove spaces)
const cleanNumber = number.replace(/\s/g, '');
// Validate: should start with +, 0, or digits, and be between 8-15 digits (after removing + and 0)
const numberForValidation = cleanNumber.replace(/^\+/, '').replace(/^0/, '');
if (!numberForValidation.match(/^\d{8,15}$/)) {
    return res.status(400).json({
        success: false,
        error: 'Invalid phone number format. Use: +923459065349, 03459065349, or 923459065349'
    });
}
        
        // Check if WhatsApp is ready
        const status = whatsapp.getStatus();
        if (!status.isReady) {
            return res.status(503).json({
                success: false,
                error: 'WhatsApp is not ready. Please scan QR code first.'
            });
        }
        
        // Send message
        const result = await whatsapp.sendMessage(cleanNumber, otp);
        
        // Store in history
        messageHistory.push({
            ...result,
            timestamp: new Date().toISOString()
        });
        
        res.json({
            success: true,
            data: result
        });
        
    } catch (error) {
        console.error('Error sending OTP:', error);
        res.status(500).json({
            success: false,
            error: error.message || 'Failed to send OTP'
        });
    }
});

// API endpoint to get status
app.get('/api/status', (req, res) => {
    const status = whatsapp.getStatus();
    res.json({
        success: true,
        data: status
    });
});

// API endpoint to get message history
app.get('/api/history', (req, res) => {
    res.json({
        success: true,
        data: messageHistory.slice(-50) // Return last 50 messages
    });
});

// Cleanup on server shutdown
process.on('SIGINT', async () => {
    console.log('\n👋 Shutting down server...');
    await whatsapp.quit();
    process.exit(0);
});

// Start server
app.listen(PORT, async () => {
    console.log(`🚀 Server running at http://localhost:${PORT}`);
    console.log(`📱 Access the web interface at http://localhost:${PORT}`);
    
    // Initialize WhatsApp
    await initWhatsApp();
});