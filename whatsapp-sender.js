const { Builder, By, until } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');
const os = require('os');
const axios = require('axios');
const AdmZip = require('adm-zip');

class WhatsAppSender {
    constructor() {
        this.driver = null;
        this.isReady = false;
        this.userDataDir = path.join(__dirname, 'chrome-profile');
        
        // Chrome options
        this.options = new chrome.Options();
        this.options.addArguments(`--user-data-dir=${this.userDataDir}`);
        this.options.addArguments('--no-sandbox');
        this.options.addArguments('--disable-dev-shm-usage');
        this.options.addArguments('--disable-gpu');
        this.options.addArguments('--remote-debugging-port=9222');
        this.options.addArguments('--disable-blink-features=AutomationControlled');
        this.options.addArguments('--disable-extensions');
        this.options.addArguments('--disable-plugins');
        this.options.addArguments('--window-size=1200,800');
    }

    async findChromeDriver() {
        // Check multiple locations for chromedriver
        const possiblePaths = [
            path.join(__dirname, 'chromedriver.exe'),
            path.join(__dirname, 'extraResources', 'file', 'chromedriver.exe'),
            path.join(process.cwd(), 'chromedriver.exe'),
            path.join(process.cwd(), 'node_modules', 'chromedriver', 'lib', 'chromedriver', 'chromedriver.exe'),
            'chromedriver' // System PATH
        ];

        for (const driverPath of possiblePaths) {
            if (driverPath === 'chromedriver') {
                console.log('🔍 Using ChromeDriver from system PATH');
                return driverPath;
            }
            if (fs.existsSync(driverPath)) {
                console.log(`🔍 Found ChromeDriver at: ${driverPath}`);
                return driverPath;
            }
        }

        console.log('⚠️ No ChromeDriver found. Will use system PATH.');
        return 'chromedriver';
    }

    async downloadChromeDriver(chromeVersion) {
        try {
            console.log(`🔄 Attempting to download ChromeDriver for Chrome ${chromeVersion}...`);
            
            const majorVersion = chromeVersion.split('.')[0];
            
            // Get the latest ChromeDriver versions
            const response = await axios.get(
                'https://googlechromelabs.github.io/chrome-for-testing/latest-versions-per-milestone-with-downloads.json',
                { timeout: 10000 }
            );

            const milestone = response.data.milestones[majorVersion];
            if (!milestone) {
                throw new Error(`No ChromeDriver found for Chrome ${majorVersion}`);
            }

            // Get Windows driver
            const downloadInfo = milestone.downloads.chromedriver.find(
                d => d.platform === 'win32' || d.platform === 'win64'
            );

            if (!downloadInfo) {
                throw new Error('No Windows ChromeDriver found');
            }

            const zipUrl = downloadInfo.url;
            console.log(`⬇️ Downloading from: ${zipUrl}`);

            const zipPath = path.join(os.tmpdir(), 'chromedriver-update.zip');

            // Download
            const downloadResponse = await axios({
                method: 'GET',
                url: zipUrl,
                responseType: 'stream',
                timeout: 60000
            });

            await new Promise((resolve, reject) => {
                const writer = fs.createWriteStream(zipPath);
                downloadResponse.data.pipe(writer);
                writer.on('finish', resolve);
                writer.on('error', reject);
            });

            console.log('✅ Download complete, extracting...');

            // Extract
            const zip = new AdmZip(zipPath);
            const driverEntry = zip.getEntries().find(entry =>
                entry.entryName.endsWith('chromedriver.exe')
            );

            if (!driverEntry) {
                throw new Error('chromedriver.exe not found in zip');
            }

            // Save to current directory
            const targetPath = path.join(__dirname, 'chromedriver.exe');
            fs.writeFileSync(targetPath, driverEntry.getData());
            
            // Make executable
            try {
                fs.chmodSync(targetPath, 0o755);
            } catch (e) {
                // Ignore on Windows
            }

            // Clean up
            try {
                fs.unlinkSync(zipPath);
            } catch (e) {
                // Ignore
            }

            console.log(`✅ ChromeDriver saved to: ${targetPath}`);
            return targetPath;

        } catch (error) {
            console.error(`❌ Failed to download ChromeDriver: ${error.message}`);
            return null;
        }
    }

    async initialize() {
        try {
            console.log('🚀 Starting Chrome with saved profile...');
            console.log(`📁 Profile folder: ${this.userDataDir}`);

            // Find ChromeDriver
            let driverPath = await this.findChromeDriver();
            
            let service;
            let driverStarted = false;
            let lastError = null;

            // Try to build driver with found driverPath
            try {
                if (driverPath !== 'chromedriver' && fs.existsSync(driverPath)) {
                    service = new chrome.ServiceBuilder(driverPath);
                    console.log(`🧭 Using ChromeDriver: ${driverPath}`);
                } else {
                    service = new chrome.ServiceBuilder();
                    console.log('🧭 Using default ChromeDriver from PATH');
                }

                this.driver = await new Builder()
                    .forBrowser('chrome')
                    .setChromeService(service)
                    .setChromeOptions(this.options)
                    .build();
                
                driverStarted = true;

            } catch (error) {
                lastError = error;
                console.error(`❌ Failed to start Chrome: ${error.message}`);

                // Try to detect Chrome version from error
                const versionMatch = error.message.match(/Current browser version is ([\d.]+)/);
                
                if (versionMatch) {
                    const chromeVersion = versionMatch[1];
                    console.log(`🔍 Detected Chrome version: ${chromeVersion}`);
                    
                    // Try to download the correct ChromeDriver
                    const downloadedPath = await this.downloadChromeDriver(chromeVersion);
                    
                    if (downloadedPath) {
                        try {
                            console.log('🔄 Retrying with downloaded ChromeDriver...');
                            const newService = new chrome.ServiceBuilder(downloadedPath);
                            this.driver = await new Builder()
                                .forBrowser('chrome')
                                .setChromeService(newService)
                                .setChromeOptions(this.options)
                                .build();
                            
                            driverStarted = true;
                            console.log('✅ Chrome started successfully with downloaded driver!');
                        } catch (retryError) {
                            console.error(`❌ Retry failed: ${retryError.message}`);
                            lastError = retryError;
                        }
                    }
                } else {
                    // Try alternative: ask user to download manually
                    console.log('⚠️ Could not automatically fix ChromeDriver issue.');
                    console.log('📝 Please download the correct ChromeDriver from:');
                    console.log('   https://googlechromelabs.github.io/chrome-for-testing/');
                    console.log('   And place it in the project folder as chromedriver.exe');
                }
            }

            if (!driverStarted) {
                throw new Error(`Failed to start Chrome: ${lastError ? lastError.message : 'Unknown error'}`);
            }

            await this.driver.manage().setTimeouts({
                implicit: 30000,
                pageLoad: 60000,
                script: 30000
            });

            console.log('📱 Opening WhatsApp Web...');
            await this.driver.get('https://web.whatsapp.com');

            console.log('⏳ Waiting for WhatsApp to load...');

            try {
                await this.driver.wait(until.elementLocated(By.css('[data-testid="chat-list"]')), 30000);
                console.log('✅ Already logged in!');
                this.isReady = true;
            } catch (error) {
                console.log('📱 QR Code required - Please scan the QR code in the browser');
                await this.driver.wait(until.elementLocated(By.css('[data-testid="chat-list"]')), 60000);
                console.log('✅ QR scanned successfully!');
                this.isReady = true;
            }

            console.log('✅ WhatsApp ready!\n');
            return true;

        } catch (error) {
            console.error('❌ Failed to initialize WhatsApp:', error.message);
            console.log('💡 Troubleshooting tips:');
            console.log('   1. Make sure Chrome is installed');
            console.log('   2. Place chromedriver.exe in the project folder');
            console.log('   3. Or install chromedriver: npm install chromedriver --save-dev');
            console.log('   4. Or add chromedriver to your system PATH');
            return false;
        }
    }

    async clickSendButton() {
        try {
            console.log('🔍 Looking for send button...');
            
            // Strategy 1: Find by aria-label="Send"
            try {
                const sendBtn = await this.driver.findElement(By.css('button[aria-label="Send"]'));
                const isDisabled = await sendBtn.getAttribute('aria-disabled');
                if (isDisabled !== 'true') {
                    await sendBtn.click();
                    console.log('✅ Send button clicked (Strategy 1)');
                    return true;
                } else {
                    console.log('⚠️ Send button is disabled');
                }
            } catch (err) {
                console.log('Strategy 1 failed, trying alternatives...');
            }
            
            // Strategy 2: Find by data-testid
            try {
                const sendBtn = await this.driver.findElement(By.css('button[data-testid="wds-ic-send-filled"]'));
                const isDisabled = await sendBtn.getAttribute('aria-disabled');
                if (isDisabled !== 'true') {
                    await sendBtn.click();
                    console.log('✅ Send button clicked (Strategy 2)');
                    return true;
                }
            } catch (err) {
                console.log('Strategy 2 failed, trying next...');
            }
            
            // Strategy 3: Find by CSS class
            try {
                const sendBtn = await this.driver.findElement(By.css('button[class*="send"]'));
                const isDisabled = await sendBtn.getAttribute('aria-disabled');
                if (isDisabled !== 'true') {
                    await sendBtn.click();
                    console.log('✅ Send button clicked (Strategy 3)');
                    return true;
                }
            } catch (err) {
                console.log('Strategy 3 failed, trying next...');
            }
            
            // Strategy 4: JavaScript click
            console.log('⚠️ Trying JavaScript click...');
            const result = await this.driver.executeScript(`
                // Find by aria-label
                const buttons = document.querySelectorAll('button[aria-label="Send"]');
                for (const btn of buttons) {
                    if (btn.getAttribute('aria-disabled') !== 'true') {
                        btn.click();
                        return true;
                    }
                }
                // Find by data-testid
                const sendButtons = document.querySelectorAll('button[data-testid="wds-ic-send-filled"]');
                for (const btn of sendButtons) {
                    if (btn.getAttribute('aria-disabled') !== 'true') {
                        btn.click();
                        return true;
                    }
                }
                // Find by class
                const classButtons = document.querySelectorAll('button[class*="send"]');
                for (const btn of classButtons) {
                    if (btn.getAttribute('aria-disabled') !== 'true') {
                        btn.click();
                        return true;
                    }
                }
                return false;
            `);
            
            if (result) {
                console.log('✅ Send button clicked via JavaScript');
                return true;
            }
            
            console.log('❌ Could not find any clickable send button');
            return false;
            
        } catch (error) {
            console.error('❌ Error clicking send button:', error.message);
            return false;
        }
    }

    async sendMessage(number, otp) {
        if (!this.isReady || !this.driver) {
            throw new Error('WhatsApp not initialized or not ready');
        }

        try {
            // Format: 92 + number without 0
            let formatted = number.trim();
            // Remove + if present
            formatted = formatted.replace(/^\+/, '');
            // If starts with 0, remove the leading 0
            if (formatted.startsWith('0')) {
                formatted = formatted.substring(1);
            }
            const message = `Your OTP is: ${otp}`;
            
            console.log(`📤 Sending OTP to: ${number}`);
            console.log(`📝 Message: ${message}`);
            
            // Navigate to the chat
            await this.driver.get(`https://web.whatsapp.com/send?phone=${formatted}`);
            
            // Wait for the message input to be present and interactive
            console.log('⏳ Waiting for message input...');
            await this.driver.wait(until.elementLocated(By.css('div[contenteditable="true"]')), 20000);
            
            // Find the input field
            const input = await this.driver.findElement(By.css('div[contenteditable="true"]'));
            
            // Clear and type the message
            await input.clear();
            await input.sendKeys(message);
            console.log('✏️ Message typed');
            
            // Wait before sending
            console.log('⏳ Waiting 2 seconds before sending...');
            await this.driver.sleep(2000);
            
            // Click send button with multiple attempts
            let sent = false;
            let attempts = 0;
            
            while (!sent && attempts < 3) {
                attempts++;
                console.log(`🔄 Send attempt ${attempts}/3`);
                sent = await this.clickSendButton();
                
                if (!sent && attempts < 3) {
                    console.log('⏳ Waiting 1 second before retry...');
                    await this.driver.sleep(1000);
                }
            }
            
            // If all attempts failed, try Enter key
            if (!sent) {
                console.log('⌨️ Trying Enter key as final alternative...');
                await input.sendKeys('\n');
                sent = true;
            }
            
            if (sent) {
                console.log(`✅ OTP sent successfully to ${number}`);
                
                // Wait for message to be sent
                await this.driver.sleep(1000);
                
                return {
                    success: true,
                    number: number,
                    otp: otp,
                    message: message,
                    timestamp: new Date().toISOString()
                };
            } else {
                throw new Error('Failed to send message after all attempts');
            }
            
        } catch (err) {
            console.error(`❌ Failed to send OTP to ${number}:`, err.message);
            
            // Try to recover
            try {
                console.log('🔄 Attempting recovery...');
                await this.driver.navigate().refresh();
                await this.driver.sleep(3000);
            } catch (refreshErr) {
                console.error('Refresh failed:', refreshErr.message);
            }
            
            throw err;
        }
    }

    async quit() {
        if (this.driver) {
            try {
                await this.driver.quit();
            } catch (error) {
                console.error('Error while quitting driver:', error.message);
            }
            this.driver = null;
            this.isReady = false;
        }
    }

    getStatus() {
        return {
            isReady: this.isReady,
            isConnected: this.driver !== null
        };
    }
}

module.exports = WhatsAppSender;