'use client';

import { useRef } from 'react';

interface UseFileSelectorOptions {
    onFileSelect: (file: File) => void;
}

export function useFileSelector({ onFileSelect }: UseFileSelectorOptions) {
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileSelect = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (files && files.length > 0) {
            const zipFile = files[0];
            if (!zipFile.name.endsWith('.zip') && !zipFile.name.endsWith('.ZIP')) {
                alert('Musisz wybrać plik ZIP (kf2-opowiesci.zip)');
                return;
            }
            await onFileSelect(zipFile);
            // Reset input, aby można było wybrać ten sam plik ponownie
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        }
    };

    const handleButtonClick = async () => {
        const isTauri = typeof window !== 'undefined' && typeof (window as any).__TAURI__ !== 'undefined';

        if (isTauri) {
            try {
                // W Tauri użyj dialog API - dynamiczny import tylko w runtime
                const dialogModule = await import('@tauri-apps/plugin-dialog');
                const fsModule = await import('@tauri-apps/plugin-fs');
                const open = dialogModule.open;
                // W Tauri v2 plugin-fs używa readFile zamiast readBinaryFile
                const readFile = (fsModule as any).readFile || (fsModule as any).readBinaryFile;

                const selected = await open({
                    filters: [{
                        name: 'ZIP',
                        extensions: ['zip']
                    }],
                    multiple: false,
                    title: 'Wybierz plik ZIP z eksportem opowieści (kf2-opowiesci.zip)'
                });

                if (!selected || Array.isArray(selected)) {
                    return;
                }

                const zipPath = selected as string;
                if (!zipPath.endsWith('.zip') && !zipPath.endsWith('.ZIP')) {
                    alert('Musisz wybrać plik ZIP');
                    return;
                }

                const zipData = await readFile(zipPath);
                // Przekonwertuj na File-like object dla kompatybilności
                const zipArray = zipData instanceof Uint8Array ? zipData : new Uint8Array(zipData);
                const zipFile = new File([zipArray], 'tale-export.zip', { type: 'application/zip' });
                await onFileSelect(zipFile);
            } catch (err) {
                console.error('Błąd podczas wyboru pliku w Tauri:', err);
                // Fallback do standardowego input
                if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                    fileInputRef.current.click();
                }
            }
        } else {
            // Reset input przed kliknięciem, aby można było wybrać ten sam plik ponownie
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
                fileInputRef.current.click();
            }
        }
    };

    return {
        fileInputRef,
        handleFileSelect,
        handleButtonClick,
    };
}

