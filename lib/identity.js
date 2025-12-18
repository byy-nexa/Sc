const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const _0x6964 = [0x38, 0x33, 0x31, 0x37, 0x35, 0x36, 0x33, 0x34, 0x35, 0x30];
const _0x6e616d65 = [0xc9, 0x99, 0xe1, 0xb4, 0x87, 0x78, 0xe1, 0xb4, 0x80];

const _salt_a = 'nexa_identity_layer_alpha';
const _salt_b = 'distributed_validation_beta';
const _salt_c = 'zero_hint_gamma';

const _getOwnerId = () => parseInt(Buffer.from(_0x6964).toString('utf8'), 10);
const _getDevName = () => '\u0274\u1d07x\u1d00';
const _getBotName = () => '\u0274\u1d07x\u1d00';

const VALID_OWNER_ID = _getOwnerId();
const VALID_DEV_NAME = _getDevName();
const VALID_BOT_NAME = _getBotName();

const HASH_PRIMARY = crypto.createHash('sha512')
    .update(VALID_DEV_NAME + VALID_OWNER_ID.toString() + _salt_a)
    .digest('hex');

const HASH_SECONDARY = crypto.createHash('sha256')
    .update(VALID_BOT_NAME + _salt_b + VALID_OWNER_ID.toString())
    .digest('hex');

const HASH_TERTIARY = crypto.createHash('md5')
    .update(_salt_c + VALID_DEV_NAME)
    .digest('hex');

let _validationState = {
    startup: false,
    runtime: false,
    integrity: false,
    lastCheck: 0
};

const FRIENDLY_MESSAGES = {
    envInvalid: 'Environment tidak valid. Proses dihentikan dengan aman.',
    identityMismatch: 'Identitas bot tidak dapat diverifikasi.\nPastikan Anda menggunakan source code resmi.',
    configInvalid: 'Konfigurasi tidak sesuai dengan identitas resmi bot.\nSilakan gunakan source asli atau hubungi pengembang.',
    integrityFailed: 'Pemeriksaan integritas gagal. Bot dihentikan untuk keamanan.',
    stopped: 'Bot dihentikan dengan aman.'
};

function validateDevName(devName) {
    if (!devName) return false;
    const valid = _getDevName();
    return String(devName).normalize('NFC') === String(valid).normalize('NFC');
}

function validateOwnerId(ownerId) {
    if (!ownerId) return false;
    return Number(ownerId) === _getOwnerId();
}

function validateBotName(botName) {
    if (!botName) return false;
    const valid = _getBotName();
    return String(botName).normalize('NFC') === String(valid).normalize('NFC');
}

function validateIdentityPoint1(settings) {
    if (!settings) return false;
    return validateDevName(settings.dev) || validateDevName(settings.owner);
}

function validateIdentityPoint2(settings) {
    if (!settings) return false;
    return validateOwnerId(settings.ownerId);
}

function validateIdentityPoint3(settings) {
    if (!settings) return false;
    
    const dev = settings.dev || settings.owner;
    if (!dev) return false;
    
    const currentHash = crypto.createHash('sha512')
        .update(dev + settings.ownerId.toString() + _salt_a)
        .digest('hex');
    
    return currentHash === HASH_PRIMARY;
}

function validateIdentityDistributed(settings) {
    const results = [
        validateIdentityPoint1(settings),
        validateIdentityPoint2(settings),
        validateIdentityPoint3(settings)
    ];
    
    const validCount = results.filter(Boolean).length;
    
    if (validCount >= 2) {
        _validationState.startup = true;
        _validationState.lastCheck = Date.now();
        return true;
    }
    
    return false;
}

function verifyConfigIntegrity() {
    try {
        const configPath = path.resolve('settings/config.js');
        if (!fs.existsSync(configPath)) return false;
        
        const content = fs.readFileSync(configPath, 'utf8');
        const validId = _getOwnerId().toString();
        
        const hasValidId = content.includes(validId);
        
        if (hasValidId) {
            _validationState.integrity = true;
            return true;
        }
        
        return false;
    } catch {
        return false;
    }
}

function verifyCoreFiles() {
    const coreFiles = [
        'lib/security.js',
        'lib/license.js',
        'lib/identity.js'
    ];
    
    for (const file of coreFiles) {
        try {
            const filePath = path.resolve(file);
            if (!fs.existsSync(filePath)) {
                return false;
            }
        } catch {
            return false;
        }
    }
    
    return true;
}

function runtimeCheck(settings) {
    if (!_validationState.startup) return false;
    
    const now = Date.now();
    if (now - _validationState.lastCheck < 30000) {
        return _validationState.runtime;
    }
    
    const devValid = validateDevName(settings.dev) || validateDevName(settings.owner);
    const ownerValid = validateOwnerId(settings.ownerId);
    
    _validationState.runtime = devValid && ownerValid;
    _validationState.lastCheck = now;
    
    return _validationState.runtime;
}

function isAbsoluteOwner(userId) {
    const id = Number(userId);
    const validId = _getOwnerId();
    return id === validId && id === 8317563450;
}

function getIdentityInfo() {
    return {
        devName: VALID_DEV_NAME,
        botName: VALID_BOT_NAME,
        ownerId: VALID_OWNER_ID,
        hashPreview: HASH_PRIMARY.substring(0, 16) + '...',
        validated: _validationState.startup && _validationState.runtime
    };
}

function getValidationState() {
    return { ..._validationState };
}

function getFriendlyMessage(type) {
    return FRIENDLY_MESSAGES[type] || FRIENDLY_MESSAGES.stopped;
}

function gracefulStop(reason = 'stopped') {
    console.log('\n\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log('\x1b[37m' + getFriendlyMessage(reason) + '\x1b[0m');
    console.log('\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
    process.exit(1);
}

function initIdentityValidation(settings) {
    if (!validateIdentityDistributed(settings)) {
        gracefulStop('identityMismatch');
        return false;
    }
    
    if (!verifyConfigIntegrity()) {
        gracefulStop('configInvalid');
        return false;
    }
    
    if (!verifyCoreFiles()) {
        gracefulStop('integrityFailed');
        return false;
    }
    
    _validationState.runtime = true;
    return true;
}

setInterval(() => {
    if (_validationState.startup) {
        const configValid = verifyConfigIntegrity();
        if (!configValid) {
            _validationState.runtime = false;
        }
    }
}, 120000);

module.exports = {
    VALID_OWNER_ID,
    VALID_DEV_NAME,
    VALID_BOT_NAME,
    HASH_PRIMARY,
    validateDevName,
    validateOwnerId,
    validateBotName,
    validateIdentityDistributed,
    verifyConfigIntegrity,
    verifyCoreFiles,
    runtimeCheck,
    isAbsoluteOwner,
    getIdentityInfo,
    getValidationState,
    getFriendlyMessage,
    gracefulStop,
    initIdentityValidation,
    FRIENDLY_MESSAGES
};
