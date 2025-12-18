const TelegramBot = require("node-telegram-bot-api");
const settings = require("../settings/config.js");

let loggerBot = null;
let mainBotRef = null;

function initLoggerBot() {
    if (settings.loggerToken && settings.loggerToken !== '-') {
        try {
            loggerBot = new TelegramBot(settings.loggerToken, { polling: false });
            console.log("✅ Logger Bot initialized");
            return true;
        } catch (error) {
            console.error("❌ Failed to initialize Logger Bot:", error.message);
            return false;
        }
    }
    console.log("ℹ️ Logger Bot not configured, using main bot for logs");
    return false;
}

function setMainBot(bot) {
    mainBotRef = bot;
}

function notifyOwner(commandName, msg) {
    const userId = msg.from.id;
    const username = msg.from.username || msg.from.first_name;
    const chatId = msg.chat.id;
    const now = new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta' });

    const logMessage = `<blockquote>💬 Command: /${commandName}
User: @${username}
ID: ${userId}
Chat: ${chatId}
Waktu: ${now}
</blockquote>`;

    const botToUse = loggerBot || mainBotRef;
    if (botToUse) {
        botToUse.sendMessage(settings.ownerId, logMessage, { parse_mode: 'HTML' }).catch(() => {});
    }
}

function sendLog(message, parseMode = 'HTML') {
    const botToUse = loggerBot || mainBotRef;
    if (botToUse) {
        botToUse.sendMessage(settings.ownerId, message, { parse_mode: parseMode }).catch(() => {});
    }
}

initLoggerBot();

module.exports = {
    loggerBot,
    notifyOwner,
    sendLog,
    setMainBot,
    initLoggerBot
};