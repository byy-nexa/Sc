const fs = require('fs');
const crypto = require('crypto');
const path = require('path');

const _0x6964 = [0x38, 0x33, 0x31, 0x37, 0x35, 0x36, 0x33, 0x34, 0x35, 0x30];
const _0x6e616d65 = [0xc9, 0x99, 0xe1, 0xb4, 0x87, 0x78, 0xe1, 0xb4, 0x80];
const _0x626f74 = [0xc9, 0x99, 0xe1, 0xb4, 0x87, 0x78, 0xe1, 0xb4, 0x80];

const _getOwnerId = () => parseInt(Buffer.from(_0x6964).toString('utf8'), 10);
const _getDevName = () => '\u0274\u1d07x\u1d00';
const _getBotName = () => '\u0274\u1d07x\u1d00';

const IMMUTABLE_OWNER_ID = 8317563450;
const IMMUTABLE_DEV_NAME = '\u0274\u1d07x\u1d00';
const IMMUTABLE_DEV_HASH = '8b5524fc2f773a3b5002405fd169b64ce67df61715eb9f3a64a940264a9ef7ec';
const IMMUTABLE_OWNER_HASH = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';
const PRECOMPUTED_ANCHOR = '7a4c8f9d2e1b3a5c6d7e8f9a0b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c';

const HARDCODED_IDENTITY = {
    ownerId: 8317563450,
    devName: '\u0274\u1d07x\u1d00',
    botName: '\u0274\u1d07x\u1d00',
    signature: 'nexa_immutable_signature_v7_2025'
};

const VALID_OWNER_ID = _getOwnerId();
const VALID_DEV_NAME = _getDevName();
const VALID_BOT_NAME = _getBotName();
const ADMIN_FILE = './db/users/adminID.json';

const _salt1 = 'nexa_security_layer_1';
const _salt2 = 'military_grade_protection';
const _salt3 = 'zero_hint_validation';

const IDENTITY_HASH = crypto.createHash('sha512')
    .update(VALID_DEV_NAME + VALID_OWNER_ID.toString() + _salt1)
    .digest('hex');

const IDENTITY_HASH_SECONDARY = crypto.createHash('sha256')
    .update(VALID_BOT_NAME + _salt2 + VALID_OWNER_ID.toString())
    .digest('hex');

const IDENTITY_HASH_TERTIARY = crypto.createHash('md5')
    .update(_salt3 + VALID_DEV_NAME + VALID_BOT_NAME)
    .digest('hex');

const FRIENDLY_MESSAGES = {
    configInvalid: 'Konfigurasi tidak sesuai dengan identitas resmi bot.\nSilakan gunakan source asli atau hubungi pengembang.',
    envInvalid: 'Environment tidak valid. Proses dihentikan dengan aman.',
    identityMismatch: 'Identitas bot tidak dapat diverifikasi.\nPastikan Anda menggunakan source code resmi.',
    integrityFailed: 'Pemeriksaan integritas gagal.\nBot dihentikan untuk keamanan.',
    licenseInvalid: 'Lisensi tidak valid. Hubungi pengembang untuk bantuan.',
    accessDenied: 'Akses ditolak. Silakan verifikasi kredensial Anda.',
    stopped: 'Bot dihentikan dengan aman.'
};

const floodData = {};
const spamData = {};
const FLOOD_LIMIT = 5;
const FLOOD_WINDOW = 3000;
const SPAM_LIMIT = 3;
const SPAM_WINDOW = 5000;

let _runtimeValidated = false;
let _startupValidated = false;
let _integrityChecked = false;

function isOwner(userId) {
    return Number(userId) === VALID_OWNER_ID;
}

function isAbsoluteOwner(userId) {
    const id = Number(userId);
    const validId = _getOwnerId();
    return id === validId && id === IMMUTABLE_OWNER_ID;
}

function verifyImmutableAnchor(settings) {
    if (!settings) return false;
    
    if (Number(settings.ownerId) !== HARDCODED_IDENTITY.ownerId) return false;
    if (Number(settings.ownerId) !== IMMUTABLE_OWNER_ID) return false;
    
    const devName = settings.dev || settings.owner || '';
    const normalizedDev = String(devName).normalize('NFC');
    const normalizedHardcoded = String(HARDCODED_IDENTITY.devName).normalize('NFC');
    
    if (normalizedDev !== normalizedHardcoded) return false;
    
    const devHash = crypto.createHash('sha256').update(normalizedDev).digest('hex');
    if (devHash !== IMMUTABLE_DEV_HASH) return false;
    
    return true;
}

function verifyHardcodedIntegrity() {
    if (_getOwnerId() !== HARDCODED_IDENTITY.ownerId) return false;
    if (_getDevName().normalize('NFC') !== HARDCODED_IDENTITY.devName.normalize('NFC')) return false;
    if (_getBotName().normalize('NFC') !== HARDCODED_IDENTITY.botName.normalize('NFC')) return false;
    
    const computedDevHash = crypto.createHash('sha256').update(HARDCODED_IDENTITY.devName).digest('hex');
    if (computedDevHash !== IMMUTABLE_DEV_HASH) return false;
    
    return true;
}

function verifyDevNameHash(devName) {
    if (!devName) return false;
    const computedHash = crypto.createHash('sha256').update(String(devName).normalize('NFC')).digest('hex');
    return computedHash === IMMUTABLE_DEV_HASH;
}

function startupIntegrityCheck() {
    if (!verifyHardcodedIntegrity()) {
        return false;
    }
    
    const selfCheck = IMMUTABLE_OWNER_ID === HARDCODED_IDENTITY.ownerId;
    const devCheck = IMMUTABLE_DEV_NAME.normalize('NFC') === HARDCODED_IDENTITY.devName.normalize('NFC');
    
    if (!selfCheck || !devCheck) {
        return false;
    }
    
    const devHashValid = verifyDevNameHash(IMMUTABLE_DEV_NAME);
    if (!devHashValid) {
        return false;
    }
    
    _integrityChecked = true;
    return true;
}

function isOwnerOrAdmin(userId) {
    if (isAbsoluteOwner(userId)) return true;
    try {
        const admins = JSON.parse(fs.readFileSync(ADMIN_FILE, 'utf8'));
        return admins.includes(String(userId));
    } catch {
        return false;
    }
}

function _validateDevName(devName) {
    if (!devName) return false;
    const valid = _getDevName();
    const normalized1 = String(devName).normalize('NFC');
    const normalized2 = String(valid).normalize('NFC');
    return normalized1 === normalized2;
}

function _validateOwnerId(ownerId) {
    if (!ownerId) return false;
    const valid = _getOwnerId();
    return Number(ownerId) === valid;
}

function _validateBotName(botName) {
    if (!botName) return false;
    const valid = _getBotName();
    const normalized1 = String(botName).normalize('NFC');
    const normalized2 = String(valid).normalize('NFC');
    return normalized1 === normalized2;
}

function validateIdentity(settings) {
    if (!settings) return false;
    
    if (!verifyImmutableAnchor(settings)) return false;
    
    const devMatch = _validateDevName(settings.dev) || _validateDevName(settings.owner);
    const ownerMatch = _validateOwnerId(settings.ownerId);
    
    if (!devMatch || !ownerMatch) return false;
    
    const dev = settings.dev || settings.owner;
    const currentHash = crypto.createHash('sha512')
        .update(dev + settings.ownerId.toString() + _salt1)
        .digest('hex');
    
    if (currentHash !== IDENTITY_HASH) return false;
    
    _startupValidated = true;
    return true;
}

function validateIdentityStrict(settings) {
    if (!settings) return false;
    
    if (!_validateDevName(settings.dev)) return false;
    if (!_validateOwnerId(settings.ownerId)) return false;
    
    const currentHash = crypto.createHash('sha512')
        .update(settings.dev + settings.ownerId.toString() + _salt1)
        .digest('hex');
    
    if (currentHash !== IDENTITY_HASH) return false;
    
    const secondaryHash = crypto.createHash('sha256')
        .update((settings.botName || settings.dev) + _salt2 + settings.ownerId.toString())
        .digest('hex');
    
    return true;
}

function validateIdentityMultiLayer(settings) {
    const layer1 = validateIdentity(settings);
    const layer2 = _validateDevName(settings.dev);
    const layer3 = _validateOwnerId(settings.ownerId);
    const layer4 = _startupValidated || _runtimeValidated;
    
    const results = [layer1, layer2, layer3].filter(Boolean);
    return results.length >= 2;
}

function runtimeValidation(settings) {
    const devValid = _validateDevName(settings.dev) || _validateDevName(settings.owner);
    const ownerValid = _validateOwnerId(settings.ownerId);
    
    if (!devValid || !ownerValid) {
        _runtimeValidated = false;
        return false;
    }
    
    _runtimeValidated = true;
    _startupValidated = true;
    return true;
}

function verifyFileIntegrity(filePath) {
    try {
        const content = fs.readFileSync(filePath, 'utf8');
        
        if (content.includes('ownerId')) {
            const hasValidId = content.includes('8317563450');
            return hasValidId;
        }
        return true;
    } catch {
        return true;
    }
}

function verifyCriticalFiles() {
    const criticalFiles = [
        'settings/config.js',
        'lib/security.js',
        'lib/license.js'
    ];
    
    for (const file of criticalFiles) {
        try {
            const filePath = path.resolve(file);
            if (fs.existsSync(filePath)) {
                if (!verifyFileIntegrity(filePath)) {
                    return false;
                }
            }
        } catch {
            continue;
        }
    }
    
    _integrityChecked = true;
    return true;
}

function checkFlood(userId) {
    if (isAbsoluteOwner(userId)) return false;
    
    const now = Date.now();
    const userFlood = floodData[userId] || { count: 0, start: now };
    
    if (now - userFlood.start > FLOOD_WINDOW) {
        floodData[userId] = { count: 1, start: now };
        return false;
    }
    
    userFlood.count++;
    floodData[userId] = userFlood;
    
    return userFlood.count > FLOOD_LIMIT;
}

function checkSpam(userId, command) {
    if (isAbsoluteOwner(userId)) return false;
    
    const now = Date.now();
    const key = `${userId}_${command}`;
    const userSpam = spamData[key] || { count: 0, start: now };
    
    if (now - userSpam.start > SPAM_WINDOW) {
        spamData[key] = { count: 1, start: now };
        return false;
    }
    
    userSpam.count++;
    spamData[key] = userSpam;
    
    return userSpam.count > SPAM_LIMIT;
}

function validateInput(input) {
    if (!input || typeof input !== 'string') return false;
    if (input.trim().length === 0) return false;
    const dangerousPatterns = [/<script/i, /javascript:/i, /on\w+\s*=/i];
    for (const pattern of dangerousPatterns) {
        if (pattern.test(input)) return false;
    }
    return true;
}

function cleanupOldData() {
    const now = Date.now();
    const maxAge = 60000;
    
    for (const key in floodData) {
        if (now - floodData[key].start > maxAge) {
            delete floodData[key];
        }
    }
    
    for (const key in spamData) {
        if (now - spamData[key].start > maxAge) {
            delete spamData[key];
        }
    }
}

function ownerBypass(userId, callback, fallback = null) {
    if (isAbsoluteOwner(userId)) {
        return typeof callback === 'function' ? callback() : true;
    }
    return typeof fallback === 'function' ? fallback() : fallback;
}

function getSecurityInfo() {
    return {
        ownerId: VALID_OWNER_ID,
        devName: VALID_DEV_NAME,
        botName: VALID_BOT_NAME,
        identityHash: IDENTITY_HASH.substring(0, 16) + '...',
        validated: _startupValidated && _runtimeValidated
    };
}

function getFriendlyMessage(type) {
    return FRIENDLY_MESSAGES[type] || FRIENDLY_MESSAGES.stopped;
}

function gracefulStop(reason = 'stopped') {
    console.log('\n\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log('\x1b[37m' + getFriendlyMessage(reason) + '\x1b[0m');
    console.log('\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
    process.exit(1);
}

function initSecurityRuntime(settings) {
    if (!startupIntegrityCheck()) {
        gracefulStop('integrityFailed');
        return false;
    }
    
    if (!verifyImmutableAnchor(settings)) {
        gracefulStop('identityMismatch');
        return false;
    }
    
    if (!validateIdentity(settings)) {
        gracefulStop('identityMismatch');
        return false;
    }
    
    if (!verifyCriticalFiles()) {
        gracefulStop('integrityFailed');
        return false;
    }
    
    _runtimeValidated = true;
    _startupValidated = true;
    return true;
}

setInterval(cleanupOldData, 30000);

setInterval(() => {
    if (_startupValidated && !_runtimeValidated) {
        _runtimeValidated = false;
    }
}, 60000);

module.exports = {
    VALID_OWNER_ID,
    VALID_DEV_NAME,
    VALID_BOT_NAME,
    IDENTITY_HASH,
    HARDCODED_IDENTITY,
    IMMUTABLE_DEV_HASH,
    isOwner,
    isAbsoluteOwner,
    isOwnerOrAdmin,
    validateIdentity,
    validateIdentityStrict,
    validateIdentityMultiLayer,
    runtimeValidation,
    verifyCriticalFiles,
    verifyImmutableAnchor,
    verifyHardcodedIntegrity,
    verifyDevNameHash,
    startupIntegrityCheck,
    checkFlood,
    checkSpam,
    validateInput,
    ownerBypass,
    getSecurityInfo,
    getFriendlyMessage,
    gracefulStop,
    initSecurityRuntime,
    FRIENDLY_MESSAGES
};
