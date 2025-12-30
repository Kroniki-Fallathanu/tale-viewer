#!/usr/bin/env node

/**
 * Skrypt do konfiguracji podpisu cyfrowego w tauri.conf.json
 * Używa zmiennej środowiskowej WINDOWS_CERTIFICATE_THUMBPRINT
 * Jeśli zmienna nie jest ustawiona, pozostawia null (brak podpisu)
 */

const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const tauriConfPath = path.join(rootDir, 'src-tauri', 'tauri.conf.json');

try {
    // Wczytaj tauri.conf.json
    const tauriConf = JSON.parse(fs.readFileSync(tauriConfPath, 'utf8'));

    // Pobierz thumbprint z zmiennej środowiskowej
    const certificateThumbprint = process.env.WINDOWS_CERTIFICATE_THUMBPRINT || null;
    const timestampUrl = process.env.WINDOWS_TIMESTAMP_URL || 'http://timestamp.digicert.com';

    // Aktualizuj konfigurację Windows
    if (!tauriConf.bundle.windows) {
        tauriConf.bundle.windows = {};
    }

    tauriConf.bundle.windows.certificateThumbprint = certificateThumbprint;
    tauriConf.bundle.windows.digestAlgorithm = 'sha256';
    tauriConf.bundle.windows.timestampUrl = certificateThumbprint ? timestampUrl : '';

    // Zapisz zaktualizowaną konfigurację
    fs.writeFileSync(tauriConfPath, JSON.stringify(tauriConf, null, 4) + '\n');

    if (certificateThumbprint) {
        console.log(`✅ Skonfigurowano podpis cyfrowy z thumbprint: ${certificateThumbprint.substring(0, 8)}...`);
        console.log(`✅ Timestamp URL: ${timestampUrl}`);
    } else {
        console.log('ℹ️  Brak konfiguracji certyfikatu - aplikacja nie będzie podpisana');
        console.log('   Ustaw WINDOWS_CERTIFICATE_THUMBPRINT aby włączyć podpis cyfrowy');
    }

} catch (error) {
    console.error('❌ Błąd podczas konfiguracji certyfikatu:', error.message);
    process.exit(1);
}

