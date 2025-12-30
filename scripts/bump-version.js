#!/usr/bin/env node

/**
 * Skrypt do automatycznego podbijania wersji aplikacji
 * Aktualizuje wersję w package.json, tauri.conf.json i Cargo.toml
 */

const fs = require('fs');
const path = require('path');

// Funkcja do parsowania i inkrementacji wersji (patch)
function bumpVersion(version) {
    const parts = version.split('.');
    if (parts.length !== 3) {
        throw new Error(`Nieprawidłowy format wersji: ${version}`);
    }

    const major = parseInt(parts[0], 10);
    const minor = parseInt(parts[1], 10);
    const patch = parseInt(parts[2], 10);

    return `${major}.${minor}.${patch + 1}`;
}

// Ścieżki do plików
const rootDir = path.join(__dirname, '..');
const packageJsonPath = path.join(rootDir, 'package.json');
const tauriConfPath = path.join(rootDir, 'src-tauri', 'tauri.conf.json');
const cargoTomlPath = path.join(rootDir, 'src-tauri', 'Cargo.toml');
const versionJsonPath = path.join(rootDir, 'app', 'version.json');
const publicVersionJsonPath = path.join(rootDir, 'public', 'version.json');

try {
    // Wczytaj package.json
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    const currentVersion = packageJson.version;
    const newVersion = bumpVersion(currentVersion);

    console.log(`📦 Podbijanie wersji: ${currentVersion} -> ${newVersion}`);

    // Aktualizuj package.json
    packageJson.version = newVersion;
    fs.writeFileSync(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n');
    console.log(`✅ Zaktualizowano package.json: ${newVersion}`);

    // Aktualizuj tauri.conf.json
    const tauriConf = JSON.parse(fs.readFileSync(tauriConfPath, 'utf8'));
    tauriConf.version = newVersion;
    fs.writeFileSync(tauriConfPath, JSON.stringify(tauriConf, null, 4) + '\n');
    console.log(`✅ Zaktualizowano tauri.conf.json: ${newVersion}`);

    // Aktualizuj Cargo.toml
    let cargoToml = fs.readFileSync(cargoTomlPath, 'utf8');
    cargoToml = cargoToml.replace(
        /^version = ".*"$/m,
        `version = "${newVersion}"`
    );
    fs.writeFileSync(cargoTomlPath, cargoToml);
    console.log(`✅ Zaktualizowano Cargo.toml: ${newVersion}`);

    // Aktualizuj version.json dla aplikacji (w app/ i public/)
    const versionJson = { version: newVersion };
    fs.writeFileSync(versionJsonPath, JSON.stringify(versionJson, null, 2) + '\n');
    fs.writeFileSync(publicVersionJsonPath, JSON.stringify(versionJson, null, 2) + '\n');
    console.log(`✅ Zaktualizowano version.json: ${newVersion}`);

    console.log(`\n🎉 Wersja została podbita do ${newVersion}`);

} catch (error) {
    console.error('❌ Błąd podczas podbijania wersji:', error.message);
    process.exit(1);
}

