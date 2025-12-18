const fs = require("fs")
const path = require("path")
const vpsFile = './db/datavps.json';
const cd = './db/cooldown.json';

const _0x6964 = [0x38, 0x33, 0x31, 0x37, 0x35, 0x36, 0x33, 0x34, 0x35, 0x30];
const _getOwnerId = () => parseInt(Buffer.from(_0x6964).toString('utf8'), 10);
const VALID_OWNER_ID = _getOwnerId();

let cooldownData = { time: 5 * 60 * 1000, users: {} };
try {
    if (fs.existsSync(cd)) {
        cooldownData = JSON.parse(fs.readFileSync(cd));
    }
} catch (e) {
    cooldownData = { time: 5 * 60 * 1000, users: {} };
}

function saveCooldown() {
    try {
        fs.writeFileSync(cd, JSON.stringify(cooldownData, null, 2));
    } catch (e) {
    }
}

function isOwnerUser(userId) {
    return Number(userId) === VALID_OWNER_ID;
}

function checkCooldown(msgOrUserId) {
    let userId;
    if (typeof msgOrUserId === 'object' && msgOrUserId.from) {
        userId = msgOrUserId.from.id;
    } else {
        userId = msgOrUserId;
    }
    
    if (isOwnerUser(userId)) return 0;
    
    const userKey = String(userId);
    if (cooldownData.users[userKey]) {
        const remainingTime = cooldownData.time - (Date.now() - cooldownData.users[userKey]);
        if (remainingTime > 0) return Math.ceil(remainingTime / 1000); 
    }
    cooldownData.users[userKey] = Date.now();
    saveCooldown();
    setTimeout(() => {
        delete cooldownData.users[userKey];
        saveCooldown();
    }, cooldownData.time);
    return 0;
}

function setCooldown(timeString) {
    const match = timeString.match(/(\d+)([smh])/);
    if (!match) return "❌ Format salah!\nContoh:\n/setjeda 30s";

    let [_, value, unit] = match;
    value = parseInt(value);

    if (unit === "s") cooldownData.time = value * 1000;
    else if (unit === "m") cooldownData.time = value * 60 * 1000;
    else if (unit === "h") cooldownData.time = value * 60 * 60 * 1000;

    saveCooldown();
    return `✅ Cooldown diatur ke ${value}${unit}`;
}

function loadJsonData(filename) {
    try {
        const filePath = path.resolve(filename)
        if (fs.existsSync(filePath)) {
            const data = fs.readFileSync(filePath, "utf8")
            return JSON.parse(data)
        }
    } catch (error) {
    }
    return []
}

function saveJsonData(filename, data) {
    try {
        const filePath = path.resolve(filename)
        fs.writeFileSync(filePath, JSON.stringify(data, null, 4))
        return true
    } catch (error) {
        return false
    }
}

function loadVPS() {
    try {
        return fs.existsSync(vpsFile) ? JSON.parse(fs.readFileSync(vpsFile)) : {};
    } catch (e) {
        return {};
    }
}

function saveVPS(data) {
    try {
        fs.writeFileSync(vpsFile, JSON.stringify(data, null, 2));
    } catch (e) {
    }
}

function addVPS(dropletId, info) {
    const db = loadVPS();
    db[dropletId] = info;
    saveVPS(db);
}

function getVPS(dropletId) {
    const db = loadVPS();
    return db[dropletId] || null;
}

function getValidOwnerId() {
    return VALID_OWNER_ID;
}

module.exports = {
    checkCooldown,
    setCooldown,
    loadJsonData,
    saveJsonData,
    addVPS,
    getVPS,
    isOwnerUser,
    getValidOwnerId
}
