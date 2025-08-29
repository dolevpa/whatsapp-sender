class MessageSender {
  constructor(whatsappSender, fileManager) {
    this.whatsappSender = whatsappSender;
    this.fileManager = fileManager;
  }

  createProgressBar(current, total) {
    const percentage = Math.round((current / total) * 100);
    const barLength = 30;
    const filledLength = Math.round((current / total) * barLength);
    const bar = '█'.repeat(filledLength) + '░'.repeat(barLength - filledLength);
    return `Progress: [${bar}] ${percentage}% (${current}/${total})`;
  }

  formatTime(ms) {
    const minutes = Math.floor(ms / 60000);
    const seconds = Math.floor((ms % 60000) / 1000);
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }

  async sendBulkMessages(phoneNumbers, message, delay = 1000) {
    const startTime = Date.now();
    let successCount = 0;
    let failCount = 0;
    const failedNumbers = [];
    const total = phoneNumbers.length;

    console.log(`Starting bulk message sending to ${total} numbers...\n`);

    for (let i = 0; i < phoneNumbers.length; i++) {
      const phoneNumber = phoneNumbers[i];
      
      console.log(`\n${this.createProgressBar(i, total)}`);
      
      const success = await this.whatsappSender.sendMessage(
        phoneNumber, 
        message, 
        (failedPhone) => this.fileManager.writeFailedNumber(failedPhone)
      );

      if (success) {
        successCount++;
        this.fileManager.writeCompletedNumber(phoneNumber);
      } else {
        failCount++;
        failedNumbers.push(phoneNumber);
      }

      if (i < phoneNumbers.length - 1) {
        console.log(`Waiting ${delay}ms before next message...`);
        await this.whatsappSender.page.waitForTimeout(delay);
      }
    }

    console.log(`\n${this.createProgressBar(total, total)}`);

    const endTime = Date.now();
    const totalTime = endTime - startTime;

    if (failedNumbers.length > 0) {
      this.fileManager.saveFailedNumbers(failedNumbers);
    }

    console.log(`\n--- Summary ---`);
    console.log(`Total messages: ${total}`);
    console.log(`Successful: ${successCount}`);
    console.log(`Failed: ${failCount}`);
    console.log(`Total time: ${this.formatTime(totalTime)}`);
    if (failedNumbers.length > 0) {
      console.log(`Failed numbers saved with timestamp`);
    }
    console.log(`Completed numbers saved to phones_completed.txt`);
  }
}

module.exports = MessageSender;