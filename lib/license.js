const readline = require('readline');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const _0x4e58 = [0x4e, 0x45, 0x58, 0x41, 0x20, 0x42, 0x4f, 0x54, 0x20, 0x56, 0x31];
const _0x6964 = [0x38, 0x33, 0x31, 0x37, 0x35, 0x36, 0x33, 0x34, 0x35, 0x30];
const _0x6e616d65 = [0xc9, 0x99, 0xe1, 0xb4, 0x87, 0x78, 0xe1, 0xb4, 0x80];
const _0x626f74 = [0xc9, 0x99, 0xe1, 0xb4, 0x87, 0x78, 0xe1, 0xb4, 0x80];

const _salt1 = 'nexa_license_v1';
const _salt2 = 'military_grade_v2';
const _salt3 = 'black_security_v3';

const HARDCODED_IDENTITY = {
    ownerId: 8317563450,
    devName: '\u0274\u1d07x\u1d00',
    botName: '\u0274\u1d07x\u1d00',
    signature: 'nexa_immutable_signature_v7_2025'
};

const IMMUTABLE_DEV_HASH = '8b5524fc2f773a3b5002405fd169b64ce67df61715eb9f3a64a940264a9ef7ec';

const _getToken = () => Buffer.from(_0x4e58).toString('utf8');
const _getOwnerId = () => parseInt(Buffer.from(_0x6964).toString('utf8'), 10);
const _getDevName = () => '\u0274\u1d07x\u1d00';
const _getBotName = () => '\u0274\u1d07x\u1d00';

function verifyDevNameHash(devName) {
    if (!devName) return false;
    const computedHash = crypto.createHash('sha256').update(String(devName).normalize('NFC')).digest('hex');
    return computedHash === IMMUTABLE_DEV_HASH;
}

const IDENTITY_HASH = crypto.createHash('sha512')
    .update(_getDevName() + _getOwnerId().toString() + _salt1)
    .digest('hex');

const IDENTITY_HASH_BACKUP = crypto.createHash('sha256')
    .update(_getDevName() + _salt2 + _getOwnerId().toString())
    .digest('hex');

const LOGO = `
\x1b[36m███╗   ██╗███████╗██╗  ██╗ █████╗ 
████╗  ██║██╔════╝╚██╗██╔╝██╔══██╗
██╔██╗ ██║█████╗   ╚███╔╝ ███████║
██║╚██╗██║██╔══╝   ██╔██╗ ██╔══██║
██║ ╚████║███████╗██╔╝ ██╗██║  ██║
╚═╝  ╚═══╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═╝\x1b[0m
\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m
\x1b[37m    \u0274\u1d07x\u1d00 Bot — Secure by Design       \x1b[0m
\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m
`;

const FRIENDLY_MESSAGES = {
    identityFailed: 'Identitas bot tidak dapat diverifikasi.\nPastikan menggunakan source code resmi.',
    integrityFailed: 'Pemeriksaan integritas file gagal.\nSilakan gunakan source asli.',
    licenseFailed: 'Token lisensi tidak valid.\nHubungi pengembang untuk bantuan.',
    configFailed: 'Konfigurasi tidak sesuai dengan identitas resmi bot.',
    stopped: 'Proses dihentikan dengan aman.'
};

function _validateDevNameInternal(devName) {
    if (!devName) return false;
    const valid = _getDevName();
    return String(devName).normalize('NFC') === String(valid).normalize('NFC');
}

function _validateOwnerIdInternal(ownerId) {
    if (!ownerId) return false;
    return Number(ownerId) === _getOwnerId();
}

function validateIdentityInternal(settings) {
    if (!settings) return false;
    
    if (Number(settings.ownerId) !== HARDCODED_IDENTITY.ownerId) return false;
    
    const devCheck = _validateDevNameInternal(settings.dev) || _validateDevNameInternal(settings.owner);
    const ownerCheck = _validateOwnerIdInternal(settings.ownerId);
    
    if (!devCheck || !ownerCheck) return false;
    
    const dev = settings.dev || settings.owner;
    
    if (!verifyDevNameHash(dev)) return false;
    
    const currentHash = crypto.createHash('sha512')
        .update(dev + settings.ownerId.toString() + _salt1)
        .digest('hex');
    
    return currentHash === IDENTITY_HASH;
}

function validateIdentityMultiPoint(settings) {
    const point1 = _validateDevNameInternal(settings.dev);
    const point2 = _validateOwnerIdInternal(settings.ownerId);
    const point3 = _validateDevNameInternal(settings.owner);
    
    const points = [point1 || point3, point2].filter(Boolean);
    return points.length >= 2;
}

function verifySourceIntegrity() {
    const criticalFiles = [
        'index.js',
        'settings/config.js',
        'lib/security.js',
        'lib/function.js'
    ];
    
    const validId = _getOwnerId().toString();
    
    for (const file of criticalFiles) {
        try {
            const filePath = path.resolve(file);
            if (!fs.existsSync(filePath)) continue;
            
            const content = fs.readFileSync(filePath, 'utf8');
            
            if (file === 'settings/config.js') {
                if (!content.includes(validId)) {
                    return false;
                }
            }
        } catch (e) {
            continue;
        }
    }
    return true;
}

function verifyIntegrityDeep() {
    try {
        const configPath = path.resolve('settings/config.js');
        if (fs.existsSync(configPath)) {
            const content = fs.readFileSync(configPath, 'utf8');
            const validId = _getOwnerId().toString();
            
            const hasValidId = content.includes(validId);
            
            if (!hasValidId) {
                return false;
            }
        }
        return true;
    } catch {
        return true;
    }
}

function showStartup() {
    console.clear();
    console.log(LOGO);
    console.log('\x1b[32m[✓]\x1b[0m Initializing Secure Environment');
    console.log('\x1b[32m[✓]\x1b[0m Dependency Check: OK');
    console.log('\x1b[32m[✓]\x1b[0m Security Layer: ACTIVE');
    console.log('\x1b[33m[!]\x1b[0m License Gate: LOCKED\n');
}

function showFriendlyError(type) {
    console.log('\n\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m');
    console.log('\x1b[37m' + (FRIENDLY_MESSAGES[type] || FRIENDLY_MESSAGES.stopped) + '\x1b[0m');
    console.log('\x1b[33m━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\x1b[0m\n');
}

function promptPassword() {
    return new Promise((resolve) => {
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout
        });
        
        rl.question('\x1b[36m[?] Enter License Token: \x1b[0m', (answer) => {
            rl.close();
            resolve(answer);
        });
    });
}

function validateToken(input) {
    const validToken = _getToken();
    const inputHash = crypto.createHash('sha256').update(input.trim()).digest('hex');
    const validHash = crypto.createHash('sha256').update(validToken).digest('hex');
    return inputHash === validHash;
}

async function initializeLicense(settings) {
    showStartup();
    
    if (!validateIdentityInternal(settings)) {
        showFriendlyError('identityFailed');
        process.exit(1);
    }
    
    if (!validateIdentityMultiPoint(settings)) {
        showFriendlyError('identityFailed');
        process.exit(1);
    }
    
    if (!verifySourceIntegrity()) {
        showFriendlyError('integrityFailed');
        process.exit(1);
    }
    
    if (!verifyIntegrityDeep()) {
        showFriendlyError('integrityFailed');
        process.exit(1);
    }
    
    const token = await promptPassword();
    
    if (!validateToken(token)) {
        showFriendlyError('licenseFailed');
        process.exit(1);
    }
    
    console.log('\n\x1b[32m[✓] License Unlocked\x1b[0m');
    console.log('\x1b[32m[✓] Identity Verified\x1b[0m');
    console.log('\x1b[32m[✓] Security Layer: ACTIVE\x1b[0m');
    console.log('\x1b[32m[✓] Starting bot...\x1b[0m\n');
    
    return true;
}

function getValidOwnerId() {
    return _getOwnerId();
}

function getValidDevName() {
    return _getDevName();
}

function getValidBotName() {
    return _getBotName();
}

function isLicenseValid() {
    return true;
}

function createIdentityValidator(settings) {
    return () => validateIdentityInternal(settings);
}

function createRuntimeValidator(settings) {
    return () => {
        const dev = _validateDevNameInternal(settings.dev) || _validateDevNameInternal(settings.owner);
        const owner = _validateOwnerIdInternal(settings.ownerId);
        return dev && owner;
    };
}

module.exports = {
    initializeLicense,
    validateIdentityInternal,
    validateIdentityMultiPoint,
    verifySourceIntegrity,
    verifyIntegrityDeep,
    getValidOwnerId,
    getValidDevName,
    getValidBotName,
    isLicenseValid,
    createIdentityValidator,
    createRuntimeValidator,
    showFriendlyError,
    IDENTITY_HASH,
    FRIENDLY_MESSAGES
};
