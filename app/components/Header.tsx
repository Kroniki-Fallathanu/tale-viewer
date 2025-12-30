'use client';

import { useState, useEffect } from 'react';

interface HeaderProps {
}

export default function Header() {
    const [version, setVersion] = useState('1.0.0');

    useEffect(() => {
        // Wczytaj wersję z version.json
        fetch('/version.json')
            .then(res => res.json())
            .then(data => {
                if (data.version) {
                    setVersion(data.version);
                }
            })
            .catch(() => {
                // Fallback do domyślnej wersji
                console.warn('Nie można wczytać wersji z version.json');
            });
    }, []);

    return (
        <header className="sticky top-0 z-50 panel p-6 mb-8" style={{
            background: 'var(--bg-primary)',
            borderBottom: '1px solid var(--panel-border)'
        }}>
            <div className="flex items-center justify-between flex-wrap gap-6">
                <div className="flex items-center gap-6">
                    <img
                        src="/logo.png"
                        alt="Logo"
                        className="w-20 h-20 object-contain"
                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                    />
                    <div>
                        <h1 className="game-title m-0">PRZEGLĄDARKA OPOWIEŚCI</h1>
                        <p className="text-base mt-3" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>
                            Przeglądaj eksportowane opowieści z Kronik Fallathanu
                        </p>
                    </div>
                </div>
                <div className="flex items-center gap-4 flex-wrap">
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>v{version}</span>
                    <div className="flex gap-6">
                        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            kf2.pl
                        </span>
                        <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                            hexah.pl
                        </span>
                    </div>
                </div>
            </div>
        </header>
    );
}

