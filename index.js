const readline = require('readline');
const WhatsAppSender = require('./whatsapp-sender');
const FileManager = require('./file-manager');
const MessageSender = require('./message-sender');

async function getUserInput(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

async function main() {
  const whatsappSender = new WhatsAppSender();
  const fileManager = new FileManager();
  const messageSender = new MessageSender(whatsappSender, fileManager);

  try {
    await whatsappSender.init();

    const allPhoneNumbers = fileManager.readPhoneNumbers();
    const phoneNumbers = fileManager.filterUncompletedNumbers(allPhoneNumbers);

    if (phoneNumbers.length === 0) {
      console.log('No phone numbers to send (all already completed)');
      return;
    }

    const message = `Some Message`

    if (!message.trim()) {
      console.log('Message cannot be empty');
      return;
    }

    const delayInput = await getUserInput('Enter delay between messages in seconds (default 3): ');
    const delay = parseInt(delayInput) * 1000 || 1000;

    console.log(`\nReady to send "${message}" to ${phoneNumbers.length} numbers with ${delay / 1000}s delay`);
    const confirm = await getUserInput('Continue? (y/N): ');

    if (confirm.toLowerCase() !== 'y') {
      console.log('Cancelled');
      return;
    }

    await messageSender.sendBulkMessages(phoneNumbers, message, delay);

  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    await whatsappSender.close();
  }
}

if (require.main === module) {
  main().catch(console.error);
}