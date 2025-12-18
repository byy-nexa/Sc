const TelegramBot = require("node-telegram-bot-api");
const axios = require("axios");
const archiver = require("archiver");
const { createCanvas, loadImage } = require('canvas');
const crypto = require("crypto");
const chalk = require("chalk");
const fs = require("fs");
const os = require("os");
const { exec } = require("child_process");
const path = require("path");
const readline = require("readline");
const {
    loadJsonData,
    saveJsonData,
    checkCooldown,
    setCooldown
} = require('./lib/function');
const { 
    isOwner, 
    isAbsoluteOwner,
    checkFlood, 
    checkSpam, 
    validateIdentity, 
    validateIdentityMultiLayer,
    runtimeValidation,
    verifyCriticalFiles,
    gracefulStop,
    getFriendlyMessage,
    VALID_OWNER_ID, 
    VALID_DEV_NAME,
    VALID_BOT_NAME
} = require('./lib/security');
const { notifyOwner, sendLog, setMainBot } = require('./lib/logger');
const { 
    initializeLicense, 
    getValidOwnerId, 
    getValidDevName,
    getValidBotName,
    validateIdentityInternal,
    verifySourceIntegrity,
    showFriendlyError
} = require('./lib/license');
const { 
    validateIdentityDistributed,
    verifyConfigIntegrity,
    verifyCoreFiles,
    initIdentityValidation
} = require('./lib/identity');
const startBot = require('./@kizaldev/main.js');

const settings = require("./settings/config.js");

if (!validateIdentity(settings)) {
    console.log('\n\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log('\x1b[37mKonfigurasi tidak sesuai dengan identitas resmi bot.\x1b[0m');
    console.log('\x1b[37mSilakan gunakan source asli atau hubungi pengembang.\x1b[0m');
    console.log('\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
    process.exit(1);
}

if (!validateIdentityDistributed(settings)) {
    console.log('\n\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log('\x1b[37mIdentitas bot tidak dapat diverifikasi.\x1b[0m');
    console.log('\x1b[37mPastikan Anda menggunakan source code resmi.\x1b[0m');
    console.log('\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
    process.exit(1);
}


const OWNER_ID = settings.ownerId;

async function main() {
    try {
        await initializeLicense(settings);
    } catch (error) {
        console.log('\n\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
        console.log('\x1b[37mInisialisasi lisensi gagal. Hubungi pengembang.\x1b[0m');
        console.log('\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
        process.exit(1);
    }

    if (!runtimeValidation(settings)) {
        gracefulStop('identityMismatch');
    }

    const bot = new TelegramBot(settings.token, { polling: true });
    setMainBot(bot);
    startBot(bot);

    require("./start.js")(bot);
    require("./menu/encrypt.js")(bot);
    require("./menu/panel.js")(bot);
    require("./menu/other.js")(bot);
    require("./menu/private.js")(bot);
    require("./menu/install.js")(bot);
    require("./menu/cvps.js")(bot);
    require("./menu/users.js")(bot);

    setInterval(() => {
        if (!runtimeValidation(settings)) {
            gracefulStop('identityMismatch');
        }
    }, 300000);

    const PRIVATE_FILE = "./db/users/private/privateID.json";
    const OWNER_FILE = './db/users/adminID.json';

    const PREMIUM_FILE = './db/users/premiumUsers.json';
    const PREMV2_FILE = './db/users/version/premiumV2.json';
    const PREMV3_FILE = './db/users/version/premiumV3.json';
    const PREMV4_FILE = './db/users/version/premiumV4.json';
    const PREMV5_FILE = './db/users/version/premiumV5.json';

    const RESS_FILE = './db/users/resellerUsers.json';
    const RESSV2_FILE = './db/users/version/resellerV2.json';
    const RESSV3_FILE = './db/users/version/resellerV3.json';
    const RESSV4_FILE = './db/users/version/resellerV4.json';
    const RESSV5_FILE = './db/users/version/resellerV5.json';
    const RESSSC_FILE = './db/users/resellerSc.json';

    let knownCommands = [];
    try {
        const data = fs.readFileSync('./db/commands.json', 'utf8');
        knownCommands = JSON.parse(data);
    } catch (err) {
    }

    bot.on('message', async (msg) => {
        try {
            const chatId = msg.chat.id;
            const userId = msg.from.id;
            const text = msg.text || '';
            
            if (!isAbsoluteOwner(userId)) {
                if (checkFlood(userId)) {
                    return bot.sendMessage(chatId, '⚠️ Terlalu banyak pesan! Harap tunggu sebentar.', {
                        reply_to_message_id: msg.message_id
                    }).catch(() => {});
                }
                
                if (text.startsWith('/')) {
                    const command = text.split(' ')[0];
                    if (checkSpam(userId, command)) {
                        return bot.sendMessage(chatId, '⚠️ Jangan spam command! Tunggu beberapa detik.', {
                            reply_to_message_id: msg.message_id
                        }).catch(() => {});
                    }
                }
            }

            if (text.startsWith('/') && !knownCommands.some(cmd => text.startsWith(cmd))) {
                const name = msg.from.first_name || 'User';
                await bot.sendMessage(chatId, `Say what?`, {
                    parse_mode: "Markdown",
                    reply_to_message_id: msg.message_id
                }).catch(() => { });
            }
        } catch (error) {
        }
    });

    function addPremiumHandler(command, fileName, versi) {
        bot.onText(new RegExp(`^\\/${command}`), (msg) => {
            try {
                const chatId = msg.chat.id;
                const userId = msg.from.id.toString();

                if (!isAbsoluteOwner(msg.from.id)) {
                    const isCooldown = checkCooldown(msg);
                    if (isCooldown) return bot.sendMessage(chatId, isCooldown);
                }

                const owners = loadJsonData(OWNER_FILE);
                if (!owners.includes(userId) && !isAbsoluteOwner(msg.from.id)) {
                    return bot.sendMessage(chatId, '❌ ᴋʜᴜsᴜs ᴏᴡɴᴇʀ');
                }

                const args = msg.text.trim().split(" ");
                if (args.length < 2) {
                    return bot.sendMessage(chatId, `❌ Format salah!\nContoh: /${command} <id>`);
                }

                const targetUserId = args[1];
                if (!/^\d+$/.test(targetUserId)) {
                    return bot.sendMessage(chatId, '❌ User ID harus berupa angka!');
                }

                const premUsers = loadJsonData(fileName);
                if (premUsers.includes(targetUserId)) {
                    return bot.sendMessage(chatId, `⚠️ ᴜsᴇʀ ɪᴅ sᴜᴅᴀʜ ᴛᴇʀᴅᴀғᴛᴀʀ sᴇʙᴀɢᴀɪ ᴘʀᴇᴍɪᴜᴍ ${versi}!`);
                }

                premUsers.push(targetUserId);
                const success = saveJsonData(fileName, premUsers);

                if (success) {
                    bot.sendMessage(chatId, `✅ ᴜꜱᴇʀ ɪᴅ ${targetUserId} ʙᴇʀʜᴀꜱɪʟ ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ ꜱᴇʙᴀɢᴀɪ ᴘʀᴇᴍɪᴜᴍ ${versi}!`, {
                        parse_mode: "Markdown",
                        reply_to_message_id: msg.message_id
                    });
                } else {
                    bot.sendMessage(chatId, `❌ Gagal menyimpan data Premium ${versi}!`);
                }
            } catch (error) {
            }
        });
    }

    addPremiumHandler("addpremv2", PREMV2_FILE, "V2");
    addPremiumHandler("addpremv3", PREMV3_FILE, "V3");
    addPremiumHandler("addpremv4", PREMV4_FILE, "V4");
    addPremiumHandler("addpremv5", PREMV5_FILE, "V5");

    function delPremiumHandler(command, fileName, versi) {
        bot.onText(new RegExp(`^\\/${command}`), (msg) => {
            try {
                const chatId = msg.chat.id;
                const userId = msg.from.id.toString();

                const owners = loadJsonData(OWNER_FILE);
                if (!owners.includes(userId) && !isAbsoluteOwner(msg.from.id)) {
                    return bot.sendMessage(chatId, '❌ ᴋʜᴜsᴜs ᴏᴡɴᴇʀ');
                }

                const args = msg.text.trim().split(" ");
                if (args.length < 2) {
                    return bot.sendMessage(chatId, `❌ Format salah!\nContoh: /${command} <id>`);
                }

                const targetUserId = args[1];
                if (!/^\d+$/.test(targetUserId)) {
                    return bot.sendMessage(chatId, '❌ User ID harus berupa angka!');
                }

                let premUsers = loadJsonData(fileName);
                if (!premUsers.includes(targetUserId)) {
                    return bot.sendMessage(chatId, `⚠️ ᴜsᴇʀ ɪᴅ ${targetUserId} ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ ᴅɪ ᴘʀᴇᴍɪᴜᴍ ${versi}!`);
                }

                premUsers = premUsers.filter(id => id !== targetUserId);
                const success = saveJsonData(fileName, premUsers);

                if (success) {
                    bot.sendMessage(chatId, `✅ ᴜꜱᴇʀ ɪᴅ ${targetUserId} ʙᴇʀʜᴀꜱɪʟ ᴅɪʜᴀᴘᴜꜱ ᴅᴀʀɪ ᴘʀᴇᴍɪᴜᴍ ${versi}!`, {
                        parse_mode: "Markdown",
                        reply_to_message_id: msg.message_id
                    });
                } else {
                    bot.sendMessage(chatId, `❌ Gagal menyimpan perubahan Premium ${versi}!`);
                }
            } catch (error) {
            }
        });
    }

    delPremiumHandler("delpremv2", PREMV2_FILE, "V2");
    delPremiumHandler("delpremv3", PREMV3_FILE, "V3");
    delPremiumHandler("delpremv4", PREMV4_FILE, "V4");
    delPremiumHandler("delpremv5", PREMV5_FILE, "V5");

    function addResellerHandler(command, fileName, versi) {
        bot.onText(new RegExp(`^\\/${command}`), (msg) => {
            try {
                const chatId = msg.chat.id;
                const userId = msg.from.id.toString();

                const owners = loadJsonData(OWNER_FILE);
                if (!owners.includes(userId) && !isAbsoluteOwner(msg.from.id)) {
                    return bot.sendMessage(chatId, '❌ ᴋʜᴜsᴜs ᴏᴡɴᴇʀ');
                }

                const args = msg.text.trim().split(" ");
                if (args.length < 2) {
                    return bot.sendMessage(chatId, `⚠️ Format salah!\nGunakan: /${command} <user_id>`);
                }

                const targetUserId = args[1];
                if (!/^\d+$/.test(targetUserId)) {
                    return bot.sendMessage(chatId, '❌ User ID harus berupa angka!');
                }

                const ressUsers = loadJsonData(fileName);
                if (ressUsers.includes(targetUserId)) {
                    return bot.sendMessage(chatId, `⚠️ ᴜsᴇʀ ɪᴅ sᴜᴅᴀʜ ᴍᴇɴᴊᴀᴅɪ ʀᴇsᴇʟʟᴇʀ ${versi}!`);
                }

                ressUsers.push(targetUserId);
                const success = saveJsonData(fileName, ressUsers);

                if (success) {
                    bot.sendMessage(chatId, `✅ ᴜꜱᴇʀ ɪᴅ ${targetUserId} ʙᴇʀʜᴀꜱɪʟ ᴅɪᴛᴀᴍʙᴀʜᴋᴀɴ ꜱᴇʙᴀɢᴀɪ ʀᴇꜱᴇʟʟᴇʀ ${versi}!`, {
                        parse_mode: "Markdown",
                        reply_to_message_id: msg.message_id
                    });
                } else {
                    bot.sendMessage(chatId, `❌ Gagal menyimpan data Reseller ${versi}!`);
                }
            } catch (error) {
            }
        });
    }

    addResellerHandler("addressv2", RESSV2_FILE, "V2");
    addResellerHandler("addressv3", RESSV3_FILE, "V3");
    addResellerHandler("addressv4", RESSV4_FILE, "V4");
    addResellerHandler("addressv5", RESSV5_FILE, "V5");

    function delResellerHandler(command, fileName, versi) {
        bot.onText(new RegExp(`^\\/${command}`), (msg) => {
            try {
                const chatId = msg.chat.id;
                const userId = msg.from.id.toString();

                const owners = loadJsonData(OWNER_FILE);
                if (!owners.includes(userId) && !isAbsoluteOwner(msg.from.id)) {
                    return bot.sendMessage(chatId, '❌ ᴋʜᴜsᴜs ᴏᴡɴᴇʀ');
                }

                const args = msg.text.trim().split(" ");
                if (args.length < 2) {
                    return bot.sendMessage(chatId, `⚠️ Format salah!\nGunakan: /${command} <id>`);
                }

                const targetUserId = args[1];
                if (!/^\d+$/.test(targetUserId)) {
                    return bot.sendMessage(chatId, '❌ User ID harus berupa angka!');
                }

                let ressUsers = loadJsonData(fileName);
                if (!ressUsers.includes(targetUserId)) {
                    return bot.sendMessage(chatId, `⚠️ ᴜsᴇʀ ɪᴅ ${targetUserId} ᴛɪᴅᴀᴋ ᴅɪᴛᴇᴍᴜᴋᴀɴ ᴅɪ ʀᴇsᴇʟʟᴇʀ ${versi}!`);
                }

                ressUsers = ressUsers.filter(id => id !== targetUserId);
                const success = saveJsonData(fileName, ressUsers);

                if (success) {
                    bot.sendMessage(chatId, `✅ User ID ${targetUserId} berhasil dihapus dari Reseller ${versi}!`, {
                        parse_mode: "Markdown",
                        reply_to_message_id: msg.message_id
                    });
                } else {
                    bot.sendMessage(chatId, `❌ Gagal menyimpan perubahan Reseller ${versi}!`);
                }
            } catch (error) {
            }
        });
    }

    delResellerHandler("delressv2", RESSV2_FILE, "V2");
    delResellerHandler("delressv3", RESSV3_FILE, "V3");
    delResellerHandler("delressv4", RESSV4_FILE, "V4");
    delResellerHandler("delressv5", RESSV5_FILE, "V5");

    try {
        if (!fs.existsSync(PREMIUM_FILE)) saveJsonData(PREMIUM_FILE, []);
        if (!fs.existsSync(PREMV2_FILE)) saveJsonData(PREMV2_FILE, []);
        if (!fs.existsSync(PREMV3_FILE)) saveJsonData(PREMV3_FILE, []);
        if (!fs.existsSync(PREMV4_FILE)) saveJsonData(PREMV4_FILE, []);
        if (!fs.existsSync(PREMV5_FILE)) saveJsonData(PREMV5_FILE, []);

        if (!fs.existsSync(RESS_FILE)) saveJsonData(RESS_FILE, []);
        if (!fs.existsSync(RESSV2_FILE)) saveJsonData(RESSV2_FILE, []);
        if (!fs.existsSync(RESSV3_FILE)) saveJsonData(RESSV3_FILE, []);
        if (!fs.existsSync(RESSV4_FILE)) saveJsonData(RESSV4_FILE, []);
        if (!fs.existsSync(RESSV5_FILE)) saveJsonData(RESSV5_FILE, []);

        if (!fs.existsSync(OWNER_FILE)) saveJsonData(OWNER_FILE, []);
    } catch (error) {
    }

    bot.onText(/^\/broadcast$/, async (msg) => {
        try {
            const chatId = msg.chat.id;

            if (!isAbsoluteOwner(msg.from.id)) {
                return bot.sendMessage(chatId, "❌ ᴋʜᴜsᴜs ᴏᴡɴᴇʀ");
            }

            if (!msg.reply_to_message) {
                return bot.sendMessage(chatId, "⚠️ ʀᴇᴘʟʏ ᴘᴇsᴀɴɴʏᴀ");
            }

            const usersFile = "./db/users/users.json";
            let users = [];
            if (fs.existsSync(usersFile)) {
                users = JSON.parse(fs.readFileSync(usersFile));
            }

            let sukses = 0, gagal = 0;
            for (let uid of users) {
                try {
                    await bot.forwardMessage(uid, chatId, msg.reply_to_message.message_id);

                    await bot.sendMessage(uid, "💬", {
                        reply_markup: {
                            inline_keyboard: [
                                [{ text: "Kirim Pesan", callback_data: `contact_owner` }]
                            ]
                        }
                    });

                    sukses++;
                } catch {
                    gagal++;
                }
            }

            bot.sendMessage(chatId, `📢 *Broadcast Selesai:*\nSukses: ${sukses}\nGagal: ${gagal}`, {
                parse_mode: "Markdown",
                reply_to_message_id: msg.message_id
            });
        } catch (error) {
        }
    });

    const notifOwner = settings.ownerId;
    let waitingReply = {};

    bot.on("callback_query", async (query) => {
        try {
            const chatId = query.message.chat.id;
            const data = query.data;

            if (data === "contact_owner") {
                waitingReply[chatId] = true;
                await bot.sendMessage(chatId, "Silahkan ketik pesannya :");
                await bot.answerCallbackQuery(query.id);
            }
        } catch (error) {
        }
    });

    bot.on("message", async (msg) => {
        try {
            const chatId = msg.chat.id;

            if (waitingReply[chatId]) {
                const username = msg.from.username ? `@${msg.from.username}` : msg.from.first_name;

                await bot.sendMessage(
                    notifOwner,
                    `📩 dari ${username}\n(ID: ${msg.from.id})\n\nMessage: ${msg.text}\n\n📨 balas pesan:\n\`/reply ${msg.from.id}\` pesan`, {
                    parse_mode: "Markdown"
                });

                await bot.sendMessage(chatId, `✅ Sudah diteruskan ke Owner!`, {
                    parse_mode: "Markdown",
                    reply_to_message_id: msg.message_id
                });

                delete waitingReply[chatId];
                return;
            }

            if (isAbsoluteOwner(chatId) && msg.text && msg.text.startsWith("/reply")) {
                const args = msg.text.split(" ");
                const targetId = args[1];
                const replyMsg = args.slice(2).join(" ");

                if (!targetId || !replyMsg) {
                    return bot.sendMessage(chatId, `❌ Format salah!\nContoh:\n/reply <id_user> <pesan>`);
                }

                try {
                    const targetInfo = await bot.getChat(targetId);
                    const targetName = targetInfo.username
                        ? `@${targetInfo.username}`
                        : targetInfo.first_name || "User";

                    await bot.sendMessage(targetId, `${replyMsg}`, {
                        reply_markup: {
                            inline_keyboard: [
                                [{ text: "💬 Balas Pesan", callback_data: "contact_owner" }]
                            ]
                        }
                    });

                    await bot.sendMessage(chatId, `✅ Berhasil dikirim ke ${targetName}`);
                } catch (err) {
                    await bot.sendMessage(chatId, `⚠️ Gagal mengirim pesan ke user ${targetId}`);
                }
            }
        } catch (error) {
        }
    });

    bot.onText(/^\/id$/, async (msg) => {
        try {
            const chatId = msg.chat.id;
            await bot.sendMessage(chatId, `This Group ID: \`${chatId}\``, {
                parse_mode: "Markdown",
                reply_to_message_id: msg.message_id
            });
        } catch (error) {
        }
    });

    bot.onText(/\/reqpair(?:\s+(.+))?/, async (msg, match) => {
        try {
            const chatId = msg.chat.id;
            const text = match[1];
            
            if (!text) {
                bot.sendMessage(chatId, '❌ Format salah!\nContoh: /reqpair 628123456789');
                return;
            }
            
            const botNumber = match[1].replace(/[^0-9]/g, "");

            try {
                if (typeof connectToWhatsApp === 'function') {
                    await connectToWhatsApp(botNumber, chatId);
                } else {
                    bot.sendMessage(chatId, "⚠️ WhatsApp pairing tidak tersedia");
                }
            } catch (error) {
                bot.sendMessage(
                    chatId,
                    "Terjadi kesalahan saat menghubungkan ke WhatsApp. Silakan coba lagi."
                );
            }
        } catch (error) {
        }
    });

    bot.onText(/^\/sendmsg (.+)$/, async (msg, match) => {
        try {
            const chatId = msg.chat.id;
            const replyTo = msg.reply_to_message;
            const targetGroupId = match[1];

            if (!replyTo) {
                return bot.sendMessage(chatId, "❌ Reply pesan yang diforward!");
            }

            try {
                await bot.forwardMessage(targetGroupId, chatId, replyTo.message_id);
                bot.sendMessage(chatId, `✅ Sukses diforward ke grup ${targetGroupId}`);
            } catch (err) {
                bot.sendMessage(chatId, "❌ Gagal forward pesan, cek lagi ID grupnya.");
            }
        } catch (error) {
        }
    });

    let autoBackupInterval = null;

    bot.onText(/\/backup/, (msg) => {
        try {
            const chatId = msg.chat.id;

            if (!isAbsoluteOwner(msg.from.id)) {
                return bot.sendMessage(
                    chatId,
                    `❌ Kamu bukan @${settings.dev}!`,
                    { parse_mode: "Markdown", reply_to_message_id: msg.message_id }
                );
            }

            const doBackup = () => {
                try {
                    const backupFile = `NEXA_BACKUP_${Date.now()}.zip`;
                    const output = fs.createWriteStream(backupFile);
                    const archive = archiver("zip", { zlib: { level: 9 } });

                    output.on("close", () => {
                        bot.sendDocument(chatId, backupFile).then(() => {
                            fs.unlinkSync(backupFile);
                        }).catch(() => {});
                    });

                    archive.on("error", (err) => {
                        bot.sendMessage(chatId, "❌ Gagal membuat backup!");
                    });

                    archive.pipe(output);

                    ["index.js", "connect.js", "config.js", "start.js", "package.json"].forEach((file) => {
                        if (fs.existsSync(file)) {
                            archive.file(file, { name: path.basename(file) });
                        }
                    });

                    ["menu", "lib", "db", "settings"].forEach((dir) => {
                        if (fs.existsSync(dir)) {
                            archive.directory(dir, dir);
                        }
                    });

                    archive.finalize();
                } catch (error) {
                }
            };

            doBackup();

            if (autoBackupInterval) clearInterval(autoBackupInterval);

            autoBackupInterval = setInterval(doBackup, 30 * 60 * 1000);

            bot.sendMessage(chatId, "Auto-backup aktif setiap 30 menit.", { reply_to_message_id: msg.message_id });
        } catch (error) {
        }
    });

    bot.onText(/\/setcd (\d+[smh])/, (msg, match) => {
        try {
            const chatId = msg.chat.id;
            const response = setCooldown(match[1]);
            bot.sendMessage(chatId, response);
        } catch (error) {
        }
    });

    bot.onText(/^\/cekid$/, async (msg) => {
        try {
            notifyOwner('cekid', msg);
            const chatId = msg.chat.id;
            const user = msg.from;

            try {
                const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
                const username = user.username ? `@${user.username}` : '-';
                const userId = user.id.toString();
                const today = new Date().toISOString().split('T')[0];
                const dcId = (user.id >> 32) % 256;

                let photoUrl = null;
                try {
                    const photos = await bot.getUserProfilePhotos(user.id, { limit: 1 });
                    if (photos.total_count > 0) {
                        const fileId = photos.photos[0][0].file_id;
                        const file = await bot.getFile(fileId);
                        photoUrl = `https://api.telegram.org/file/bot${settings.token}/${file.file_path}`;
                    }
                } catch (err) {
                }

                const width = 500;
                const height = 280;
                const canvas = createCanvas(width, height);
                const ctx = canvas.getContext('2d');

                const gradient = ctx.createLinearGradient(0, 0, width, height);
                gradient.addColorStop(0, '#0f2027');
                gradient.addColorStop(0.5, '#203a43');
                gradient.addColorStop(1, '#2c5364');
                ctx.fillStyle = gradient;
                ctx.fillRect(0, 0, width, height);

                ctx.strokeStyle = '#00d9ff';
                ctx.lineWidth = 3;
                ctx.strokeRect(10, 10, width - 20, height - 20);

                const avatarSize = 80;
                const avatarX = 30;
                const avatarY = 30;

                ctx.save();
                ctx.beginPath();
                ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
                ctx.closePath();
                ctx.clip();

                if (photoUrl) {
                    try {
                        const avatar = await loadImage(photoUrl);
                        ctx.drawImage(avatar, avatarX, avatarY, avatarSize, avatarSize);
                    } catch {
                        ctx.fillStyle = '#00d9ff';
                        ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
                        ctx.fillStyle = '#fff';
                        ctx.font = 'bold 36px Arial';
                        ctx.textAlign = 'center';
                        ctx.textBaseline = 'middle';
                        ctx.fillText(fullName.charAt(0).toUpperCase(), avatarX + avatarSize / 2, avatarY + avatarSize / 2);
                    }
                } else {
                    ctx.fillStyle = '#00d9ff';
                    ctx.fillRect(avatarX, avatarY, avatarSize, avatarSize);
                    ctx.fillStyle = '#fff';
                    ctx.font = 'bold 36px Arial';
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(fullName.charAt(0).toUpperCase(), avatarX + avatarSize / 2, avatarY + avatarSize / 2);
                }
                ctx.restore();

                ctx.strokeStyle = '#00d9ff';
                ctx.lineWidth = 3;
                ctx.beginPath();
                ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = '#ffffff';
                ctx.font = 'bold 22px Arial';
                ctx.textAlign = 'left';
                ctx.fillText(fullName || 'Unknown', 130, 55);

                ctx.fillStyle = '#00d9ff';
                ctx.font = '16px Arial';
                ctx.fillText(username, 130, 80);

                ctx.fillStyle = '#aaaaaa';
                ctx.font = '14px Arial';
                const infoStartY = 140;
                const lineHeight = 28;

                ctx.fillText(`ID:`, 30, infoStartY);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(userId, 120, infoStartY);

                ctx.fillStyle = '#aaaaaa';
                ctx.fillText(`DC ID:`, 30, infoStartY + lineHeight);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(`DC${dcId}`, 120, infoStartY + lineHeight);

                ctx.fillStyle = '#aaaaaa';
                ctx.fillText(`Date:`, 30, infoStartY + lineHeight * 2);
                ctx.fillStyle = '#ffffff';
                ctx.fillText(today, 120, infoStartY + lineHeight * 2);

                ctx.fillStyle = '#555555';
                ctx.font = 'italic 12px Arial';
                ctx.textAlign = 'right';
                ctx.fillText(`Powered by ${settings.dev}`, width - 20, height - 15);

                const buffer = canvas.toBuffer('image/png');
                await bot.sendPhoto(chatId, buffer, {
                    caption: `📋 *Profile Information*\n\n` +
                        `👤 *Name:* ${fullName}\n` +
                        `🆔 *User ID:* \`${userId}\`\n` +
                        `📛 *Username:* ${username}\n` +
                        `🌐 *DC ID:* DC${dcId}\n` +
                        `📅 *Date:* ${today}`,
                    parse_mode: 'Markdown',
                    reply_to_message_id: msg.message_id
                });
            } catch (error) {
                await bot.sendMessage(chatId, `🆔 Your ID: \`${msg.from.id}\``, {
                    parse_mode: 'Markdown',
                    reply_to_message_id: msg.message_id
                });
            }
        } catch (error) {
        }
    });

    bot.onText(/^\/securityinfo$/, async (msg) => {
        try {
            const chatId = msg.chat.id;
            
            if (!isAbsoluteOwner(msg.from.id)) {
                return bot.sendMessage(chatId, "❌ ᴋʜᴜsᴜs ᴏᴡɴᴇʀ");
            }

            const { getSecurityInfo } = require('./lib/security');
            const { getIdentityInfo, getValidationState } = require('./lib/identity');
            
            const secInfo = getSecurityInfo();
            const idInfo = getIdentityInfo();
            const valState = getValidationState();
            
            const message = `🔒 *NEXA Security Status*\n\n` +
                `✅ Developer: ${secInfo.devName}\n` +
                `✅ Bot Name: ${secInfo.botName}\n` +
                `✅ Owner ID: \`${secInfo.ownerId}\`\n` +
                `✅ Startup Validated: ${valState.startup ? 'Yes' : 'No'}\n` +
                `✅ Runtime Validated: ${valState.runtime ? 'Yes' : 'No'}\n` +
                `✅ Integrity Checked: ${valState.integrity ? 'Yes' : 'No'}\n` +
                `✅ Hash Preview: \`${secInfo.identityHash}\`\n\n` +
                `🛡️ Security Layer: ACTIVE`;
            
            await bot.sendMessage(chatId, message, {
                parse_mode: 'Markdown',
                reply_to_message_id: msg.message_id
            });
        } catch (error) {
        }
    });
}

main();
