# WhatsApp Bulk Message Sender

Send custom messages to multiple WhatsApp contacts using your personal account via WhatsApp Web.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Add phone numbers to `phones.txt`:
```
+1234567890
+0987654321
```

3. Run the application:
```bash
npm start
```

## Usage

1. The browser will open WhatsApp Web
2. Scan the QR code with your phone
3. Enter your custom message
4. Set delay between messages (recommended: 3+ seconds)
5. Confirm to start sending

## Important Notes

- Use responsibly and respect WhatsApp's terms of service
- Add delays between messages to avoid being blocked
- Test with a few numbers first
- Phone numbers should include country code (e.g., +1234567890)

## Features

- Bulk message sending
- Customizable delays
- Error handling and retry logic
- Progress tracking
- Summary report