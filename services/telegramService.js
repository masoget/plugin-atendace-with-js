const TelegramBot = require('node-telegram-bot-api');
const Setting = require('../models/Setting');

class TelegramService {
  constructor() {
    this.bot = null;
    this.token = null;
    this.chatId = null;
  }

  async initialize() {
    try {
      // Get Telegram settings from database
      const tokenSetting = await Setting.findOne({ where: { setting_name: 'telegram_token' } });
      const chatIdSetting = await Setting.findOne({ where: { setting_name: 'telegram_chat_id' } });
      
      if (tokenSetting && chatIdSetting && tokenSetting.setting_value && chatIdSetting.setting_value) {
        this.token = tokenSetting.setting_value;
        this.chatId = chatIdSetting.setting_value;
        
        // Initialize Telegram bot
        this.bot = new TelegramBot(this.token, { polling: true });
        console.log('Telegram bot initialized successfully');
        return true;
      }
      
      console.log('Telegram bot not configured or disabled');
      return false;
    } catch (error) {
      console.error('Error initializing Telegram bot:', error);
      return false;
    }
  }

  async sendNotification(message) {
    try {
      if (this.bot && this.chatId && this.token) {
        await this.bot.sendMessage(this.chatId, message, { parse_mode: 'HTML' });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error sending Telegram notification:', error);
      return false;
    }
  }

  async sendAttendanceNotification(student, type, time) {
    try {
      if (this.bot && this.chatId && this.token && student.parent_phone) {
        const formattedTime = new Date(time).toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit'
        });
        
        const message = type === 'check_in' 
          ? `✅ <b>ABSENSI MASUK</b>\n\n` +
            `Nama: ${student.full_name}\n` +
            `NIS: ${student.nis}\n` +
            `Kelas: ${student.class_name}\n` +
            `Waktu: ${formattedTime}\n\n` +
            `#AbsensiSiswa #Masuk`
          : `✅ <b>ABSENSI PULANG</b>\n\n` +
            `Nama: ${student.full_name}\n` +
            `NIS: ${student.nis}\n` +
            `Kelas: ${student.class_name}\n` +
            `Waktu: ${formattedTime}\n\n` +
            `#AbsensiSiswa #Pulang`;
        
        await this.bot.sendMessage(this.chatId, message, { parse_mode: 'HTML' });
        return true;
      }
      return false;
    } catch (error) {
      console.error('Error sending attendance notification:', error);
      return false;
    }
  }
}

module.exports = new TelegramService();