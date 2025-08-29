const puppeteer = require('puppeteer');

class WhatsAppSender {
  constructor() {
    this.browser = null;
    this.page = null;
  }

  async init() {
    console.log('Launching browser...');
    this.browser = await puppeteer.launch({
      headless: false,
      executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-dev-shm-usage',
        '--window-size=1920x1080',
        '--disable-blink-features=AutomationControlled'
      ]
    });

    this.page = await this.browser.newPage();
    await this.page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/121.0.0.0 Safari/537.36');

    await this.page.evaluateOnNewDocument(() => {
      Object.defineProperty(navigator, 'webdriver', {
        get: () => undefined,
      });
    });

    console.log('Opening WhatsApp Web...');
    await this.page.goto('https://web.whatsapp.com');
    console.log('Please scan the QR code with your phone to login...');

    await this.waitForLogin();
  }

  async waitForLogin() {
    try {
      console.log('Waiting for login...');

      await this.page.waitForFunction(() => {
        const qrCode = document.querySelector('canvas[aria-label="Scan me!"]');
        return !qrCode;
      }, { timeout: 120000, polling: 1000 });

      console.log('QR code disappeared - login successful!');
      await new Promise(resolve => setTimeout(resolve, 1000));
      console.log('Successfully logged in to WhatsApp Web!');

    } catch (error) {
      console.error('Login failed. Please try the following:');
      console.error('1. Make sure you scan the QR code with your phone');
      console.error('2. Ensure your phone has internet connection');
      console.error('3. Check that WhatsApp is working on your phone');
      throw new Error('Login timeout. Please scan the QR code within 2 minutes.');
    }
  }

  async sendMessage(phoneNumber, message, onFailure) {
    try {
      let formattedPhone = phoneNumber;
      if (formattedPhone.startsWith('0')) {
        formattedPhone = '+972' + formattedPhone.slice(1);
      }
      const cleanPhone = formattedPhone.replace(/\+/g, '').replace(/\s/g, '');
      const url = `https://web.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(message)}`;

      console.log(`Sending message to ${phoneNumber}...`);
      await this.page.goto(url, { waitUntil: 'networkidle2' });
      await new Promise(resolve => setTimeout(resolve, 1500));

      const invalidNumber = await this.page.$('div[data-testid="invalid-phone-tip"]');
      if (invalidNumber) {
        throw new Error('Invalid phone number');
      }

      const sendSelectors = [
        '[data-testid="send"]',
        'button[data-testid="send"]',
        'span[data-testid="send"]',
        '[aria-label="Send"]',
        'button[aria-label="Send"]'
      ];

      let sendButton = null;
      for (const selector of sendSelectors) {
        try {
          await this.page.waitForSelector(selector, { timeout: 2000 });
          sendButton = await this.page.$(selector);
          if (sendButton) break;
        } catch (e) {
          continue;
        }
      }

      if (!sendButton) {
        throw new Error('Send button not found - number may be invalid or not on WhatsApp');
      }

      await sendButton.click();
      await new Promise(resolve => setTimeout(resolve, 800));

      console.log(`✓ Message sent to ${phoneNumber}`);
      return true;
    } catch (error) {
      console.error(`✗ Failed to send message to ${phoneNumber}:`, error.message);
      if (onFailure) onFailure(phoneNumber);
      return false;
    }
  }

  async close() {
    if (this.browser) {
      await this.browser.close();
    }
  }
}

module.exports = WhatsAppSender;