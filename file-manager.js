const fs = require('fs');

class FileManager {
  readPhoneNumbers(filename = 'phones.txt') {
    try {
      const data = fs.readFileSync(filename, 'utf8');
      const phones = data
        .split('\n')
        .map(line => line.trim())
        .filter(line => line && !line.startsWith('#'));

      console.log(`Found ${phones.length} phone numbers`);
      return phones;
    } catch (error) {
      throw new Error(`Could not read ${filename} file. Please create it with phone numbers.`);
    }
  }

  writeFailedNumber(phoneNumber) {
    try {
      const timestamp = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
      const content = `${phoneNumber} - ${timestamp}\n`;
      fs.appendFileSync('failed_numbers.txt', content);
    } catch (error) {
      console.error('Error writing failed number:', error.message);
    }
  }

  writeCompletedNumber(phoneNumber) {
    try {
      const timestamp = new Date().toISOString().replace(/T/, ' ').replace(/\..+/, '');
      const content = `${phoneNumber} - ${timestamp}\n`;
      fs.appendFileSync('phones_completed.txt', content);
    } catch (error) {
      console.error('Error writing completed number:', error.message);
    }
  }

  getCompletedNumbers() {
    try {
      if (!fs.existsSync('phones_completed.txt')) return [];
      const data = fs.readFileSync('phones_completed.txt', 'utf8');
      return data
        .split('\n')
        .map(line => line.split(' - ')[0])
        .filter(phone => phone.trim());
    } catch (error) {
      console.error('Error reading completed numbers:', error.message);
      return [];
    }
  }

  filterUncompletedNumbers(phoneNumbers) {
    const completed = new Set(this.getCompletedNumbers());
    const uncompleted = phoneNumbers.filter(phone => !completed.has(phone));
    
    if (phoneNumbers.length > uncompleted.length) {
      console.log(`Filtered out ${phoneNumbers.length - uncompleted.length} already completed numbers`);
    }
    
    return uncompleted;
  }

  saveFailedNumbers(failedNumbers) {
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `failed_numbers_${timestamp}.txt`;
      const content = failedNumbers.join('\n');
      fs.writeFileSync(filename, content);
      console.log(`Failed numbers saved to ${filename}`);
    } catch (error) {
      console.error('Error saving failed numbers:', error.message);
    }
  }
}

module.exports = FileManager;