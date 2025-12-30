'use client';

import { useFileSelector } from '../hooks/useFileSelector';

interface InitialScreenProps {
    onFileSelect: (file: File) => void;
    error: string | null;
}

export default function InitialScreen({ onFileSelect, error }: InitialScreenProps) {
    const { fileInputRef, handleFileSelect, handleButtonClick } = useFileSelector({ onFileSelect });

    const isTauri = typeof window !== 'undefined' && typeof (window as any).__TAURI__ !== 'undefined';

    return (
        <div className="container mx-auto p-5">
            <div className="mb-5 p-4 bg-[#2a2a2a] rounded-lg">
                <h2 className="text-xl mb-2 text-[#f2e6dd]">Przeglądarka Opowieści</h2>
                <p className="text-gray-400">Wybierz plik ZIP z eksportem opowieści (kf2-opowiesci.zip), aby rozpocząć</p>
            </div>

            <div className="bg-[#2a2a2a] p-5 rounded-lg mb-5">
                <h2 className="text-xl mb-4 text-[#f2e6dd]">Instrukcja:</h2>
                <ol className="list-decimal list-inside space-y-2 text-gray-300">
                    <li>Pobierz archiwum ZIP z eksportem opowieści (kf2-opowiesci.zip) ze strony eksportu</li>
                    <li>Kliknij przycisk poniżej, aby wybrać plik <strong>kf2-opowiesci.zip</strong></li>
                    <li>Aplikacja automatycznie rozpakuje plik ZIP i wczyta wszystkie dostępne opowieści</li>
                    <li>Wyświetlane będą tylko te opowieści, których pliki są dostępne w pliku ZIP</li>
                </ol>
                <p className="mt-3 text-gray-400 text-sm">
                    <strong>Uwaga:</strong> Nie musisz rozpakowywać pliku ZIP - aplikacja zrobi to automatycznie.
                </p>
            </div>

            <div className="text-center mt-5">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".zip"
                    className="hidden"
                    onChange={handleFileSelect}
                />
                <button
                    onClick={handleButtonClick}
                    className="inline-block px-8 py-4 text-base cursor-pointer bg-[#4a3d32] text-[#f2e6dd] border-none rounded-lg transition-colors"
                >
                    {isTauri ? 'Wybierz plik ZIP' : 'Wybierz plik ZIP (kf2-opowiesci.zip)'}
                </button>
            </div>

            {error && (
                <div className="mt-5 bg-[#4a1a1a] text-[#ff6b6b] p-4 rounded-lg">{error}</div>
            )}
        </div>
    );
}

