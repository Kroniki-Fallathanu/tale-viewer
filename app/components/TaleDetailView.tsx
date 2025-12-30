'use client';

import { useState, useEffect } from 'react';
import type { Tale, TaleData, Character, CharacterTaleHistory, OffTop, Post } from '../types';

interface TaleDetailViewProps {
    tale: Tale;
    taleData: TaleData;
    imagesMap: Record<string, string>; // Mapa ścieżka -> blob URL
    onBack: () => void;
}

export default function TaleDetailView({ tale, taleData, imagesMap, onBack }: TaleDetailViewProps) {
    const [taleWidth, setTaleWidth] = useState(100);
    const [headerHeight, setHeaderHeight] = useState(120);
    const [stickyTop, setStickyTop] = useState(120);

    useEffect(() => {
        const updateHeaderHeight = () => {
            const header = document.querySelector('header');
            if (header) {
                const rect = header.getBoundingClientRect();
                const styles = window.getComputedStyle(header);
                const marginBottom = parseFloat(styles.marginBottom) || 0;
                const height = rect.height + marginBottom;
                setHeaderHeight(height);
            }
        };

        const handleScroll = () => {
            const header = document.querySelector('header');
            if (header) {
                const rect = header.getBoundingClientRect();
                // Jeśli Header zniknął z góry ekranu (przesunął się w górę)
                if (rect.bottom <= 0) {
                    setStickyTop(0);
                } else {
                    // Header jest widoczny - sticky bar pod nim
                    setStickyTop(rect.bottom);
                }
            }
        };

        updateHeaderHeight();
        window.addEventListener('resize', updateHeaderHeight);
        window.addEventListener('scroll', handleScroll);
        handleScroll(); // Wywołaj od razu, żeby ustawić początkową pozycję

        return () => {
            window.removeEventListener('resize', updateHeaderHeight);
            window.removeEventListener('scroll', handleScroll);
        };
    }, []);

    const formatDate = (dateString?: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleString('pl-PL', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getAvatarUrl = (character: Character, characterNote?: any): string | null => {
        let url: string | null = null;

        if (characterNote?.avatar?.url) {
            url = characterNote.avatar.url;
        } else if (character?.avatar?.url) {
            url = character.avatar.url;
        }

        // Jeśli URL jest ścieżką do obrazu z ZIP (images/...), zamień na blob URL
        if (url && imagesMap[url]) {
            return imagesMap[url];
        }

        return url;
    };

    // Funkcja do zamiany ścieżek obrazów w HTML na blob URLs
    const replaceImagePaths = (html: string): string => {
        if (!html || typeof html !== 'string') return html;
        let updatedHtml = html;
        Object.keys(imagesMap).forEach(imagePath => {
            const regex = new RegExp(imagePath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g');
            updatedHtml = updatedHtml.replace(regex, imagesMap[imagePath]);
        });
        return updatedHtml;
    };

    const getCharacterName = (character: Character): string => {
        if (!character) return 'Nieznany';
        return `${character.name}${character.familyName ? ' ' + character.familyName : ''}`;
    };

    const renderPost = (post: Post, isLast: boolean = false) => {
        try {
            const character = post.character;
            if (!character) return null;

            const avatarUrl = getAvatarUrl(character, post.characterNote);
            let descriptionHtml = '';

            if (typeof post.description === 'string') {
                descriptionHtml = replaceImagePaths(post.description);
            } else if (post.content) {
                descriptionHtml = replaceImagePaths(String(post.content));
            } else if (post.description) {
                descriptionHtml = replaceImagePaths(String(post.description));
            }

            return (
                <div key={post.id}>
                    <div className="p-5 my-5" style={{ border: 'none', background: 'transparent' }}>
                        {avatarUrl && (
                            <img
                                src={avatarUrl}
                                alt=""
                                className="max-w-[200px] h-auto rounded float-left mr-4 mb-2"
                            />
                        )}
                        <div style={{ verticalAlign: 'top' }}>
                            <div className="font-bold mb-1 section-subtitle" style={{ fontSize: '1.1em' }}>
                                {getCharacterName(character)}
                            </div>
                            <div className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                                {formatDate(post.createdAt)}
                            </div>
                            {descriptionHtml && (
                                <div
                                    className="leading-relaxed"
                                    style={{ color: 'var(--text-primary)', verticalAlign: 'top' }}
                                    dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                                />
                            )}
                        </div>
                        <div className="clear-both"></div>
                        {post.taleDices && Array.isArray(post.taleDices) && post.taleDices.length > 0 && (
                            <div className="mt-2 p-2" style={{ border: 'none', background: 'transparent' }}>
                                <strong>Kostki:</strong>
                                {post.taleDices.map(dice => {
                                    if (!dice || !dice.id) return null;
                                    let messageText = '';
                                    try {
                                        if (typeof dice.message === 'string') {
                                            messageText = dice.message;
                                        } else if (typeof dice.message === 'object' && dice.message !== null) {
                                            if (typeof (dice.message as any).message === 'string') {
                                                messageText = (dice.message as any).message;
                                            } else if ((dice.message as any).responseMessage && typeof (dice.message as any).responseMessage === 'string') {
                                                messageText = (dice.message as any).responseMessage;
                                            } else {
                                                messageText = JSON.stringify(dice.message, null, 2);
                                            }
                                        } else {
                                            messageText = String(dice.message || '');
                                        }
                                    } catch (err) {
                                        messageText = '[Błąd formatowania wiadomości]';
                                    }
                                    return (
                                        <div key={dice.id} className="mt-1 font-mono text-sm whitespace-pre-wrap">
                                            {messageText}
                                        </div>
                                    );
                                }).filter(Boolean)}
                            </div>
                        )}
                    </div>
                    {!isLast && (
                        <div style={{
                            height: '1px',
                            background: 'var(--panel-border)',
                            margin: '20px 0',
                            width: '100%'
                        }}></div>
                    )}
                </div>
            );
        } catch (err) {
            console.error('Error rendering post:', err, post);
            return (
                <div key={post.id || Math.random()} className="p-4 my-4 rounded-lg" style={{
                    background: 'rgba(74, 26, 26, 0.8)',
                    border: '1px solid rgba(255, 107, 107, 0.5)',
                    boxShadow: '0 0 20px rgba(255, 107, 107, 0.3)'
                }}>
                    <div style={{ color: '#ff6b6b' }}>Błąd renderowania postu: {(err as Error).message}</div>
                </div>
            );
        }
    };

    const renderCharacterHistory = (history: CharacterTaleHistory, isLast: boolean = false) => {
        try {
            const character = history.character;
            const avatarUrl = getAvatarUrl(character, null);

            let descriptionHtml = '';
            if (typeof history.description === 'string') {
                descriptionHtml = replaceImagePaths(history.description);
            } else if (history.description) {
                descriptionHtml = replaceImagePaths(String(history.description));
            }

            return (
                <div key={history.id}>
                    <div className="p-5 my-5" style={{ border: 'none', background: 'transparent' }}>
                        {avatarUrl && (
                            <img
                                src={avatarUrl}
                                alt=""
                                className="max-w-[200px] h-auto rounded float-left mr-4 mb-2"
                            />
                        )}
                        <div style={{ verticalAlign: 'top' }}>
                            <div className="font-bold mb-1 section-subtitle" style={{ fontSize: '1.1em' }}>
                                {getCharacterName(character)}
                                {history.influencePoints !== null && history.influencePoints !== undefined && (
                                    <span className="ml-2 text-sm" style={{ color: 'var(--text-secondary)' }}>
                                        ({history.influencePoints > 0 ? '+' : ''}{history.influencePoints} pkt. wpływu)
                                    </span>
                                )}
                            </div>
                            {history.taleChallenge && (
                                <div className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>
                                    Wyzwanie: {history.taleChallenge.name}
                                    {history.taleChallenge.modificator && (
                                        <span> (mod. {history.taleChallenge.modificator})</span>
                                    )}
                                </div>
                            )}
                            <div className="text-sm mt-1 mb-2" style={{ color: 'var(--text-secondary)' }}>
                                {history.taleDate ? formatDate(history.taleDate) : formatDate(history.createdAt)}
                            </div>
                            {descriptionHtml && (
                                <div
                                    className="leading-relaxed"
                                    style={{ color: 'var(--text-primary)', verticalAlign: 'top' }}
                                    dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                                />
                            )}
                        </div>
                        <div className="clear-both"></div>
                    </div>
                    {!isLast && (
                        <div style={{
                            height: '1px',
                            background: 'var(--panel-border)',
                            margin: '20px 0',
                            width: '100%'
                        }}></div>
                    )}
                </div>
            );
        } catch (err) {
            console.error('Error rendering characterTaleHistory:', err, history);
            return (
                <div key={history.id || Math.random()} className="p-4 my-4 rounded-lg" style={{
                    background: 'rgba(74, 26, 26, 0.8)',
                    border: '1px solid rgba(255, 107, 107, 0.5)',
                    boxShadow: '0 0 20px rgba(255, 107, 107, 0.3)'
                }}>
                    <div style={{ color: '#ff6b6b' }}>Błąd renderowania wpisu historii: {(err as Error).message}</div>
                </div>
            );
        }
    };

    const renderOffTop = (offTop: OffTop, isLast: boolean = false) => {
        try {
            const character = offTop.character;
            const avatarUrl = getAvatarUrl(character, offTop.characterNote);

            let descriptionHtml = '';
            if (typeof offTop.description === 'string') {
                descriptionHtml = replaceImagePaths(offTop.description);
            } else if (offTop.description) {
                descriptionHtml = replaceImagePaths(String(offTop.description));
            }

            return (
                <div key={offTop.id}>
                    <div className="p-5 my-5" style={{ border: 'none', background: 'transparent' }}>
                        {avatarUrl && (
                            <img
                                src={avatarUrl}
                                alt=""
                                className="max-w-[200px] h-auto rounded float-left mr-4 mb-2"
                            />
                        )}
                        <div style={{ verticalAlign: 'top' }}>
                            <div className="font-bold mb-1 section-subtitle" style={{ fontSize: '1.1em' }}>
                                {getCharacterName(character)}
                            </div>
                            <div className="text-sm mb-2" style={{ color: 'var(--text-secondary)' }}>
                                {formatDate(offTop.createdAt)}
                            </div>
                            {descriptionHtml && (
                                <div
                                    className="leading-relaxed"
                                    style={{ color: 'var(--text-primary)', verticalAlign: 'top' }}
                                    dangerouslySetInnerHTML={{ __html: descriptionHtml }}
                                />
                            )}
                        </div>
                        <div className="clear-both"></div>
                    </div>
                    {!isLast && (
                        <div style={{
                            height: '1px',
                            background: 'var(--panel-border)',
                            margin: '20px 0',
                            width: '100%'
                        }}></div>
                    )}
                </div>
            );
        } catch (err) {
            console.error('Error rendering offTop:', err, offTop);
            return (
                <div key={offTop.id || Math.random()} className="p-4 my-4 rounded-lg" style={{
                    background: 'rgba(74, 26, 26, 0.8)',
                    border: '1px solid rgba(255, 107, 107, 0.5)',
                    boxShadow: '0 0 20px rgba(255, 107, 107, 0.3)'
                }}>
                    <div style={{ color: '#ff6b6b' }}>Błąd renderowania offtop: {(err as Error).message}</div>
                </div>
            );
        }
    };

    return (
        <>
            {/* Sticky controls bar */}
            <div className="sticky z-40" style={{
                top: `${stickyTop}px`,
                background: 'var(--bg-primary)',
                padding: '15px 20px',
                borderBottom: '1px solid var(--panel-border)',
                backdropFilter: 'blur(10px)'
            }}>
                <div className="flex items-center" style={{ justifyContent: 'space-between', width: '100%' }}>
                    <button
                        onClick={onBack}
                        className="btn-primary"
                        style={{ marginLeft: '0' }}
                    >
                        ← Powrót do listy
                    </button>
                    <div className="flex items-center gap-3" style={{ marginLeft: 'auto' }}>
                        <label className="text-sm uppercase tracking-wider" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Szerokość: {taleWidth}%</label>
                        <input
                            type="range"
                            min="40"
                            max="100"
                            value={taleWidth}
                            onChange={(e) => setTaleWidth(parseInt(e.target.value))}
                            className="w-32"
                            style={{
                                accentColor: 'var(--accent-white)'
                            }}
                        />
                        <input
                            type="number"
                            min="40"
                            max="100"
                            value={taleWidth}
                            onChange={(e) => {
                                const val = parseInt(e.target.value);
                                if (val >= 40 && val <= 100) {
                                    setTaleWidth(val);
                                }
                            }}
                            className="w-16"
                        />
                    </div>
                </div>
            </div>
            <div className="container mx-auto p-5">
                <div className="flex justify-center">
                    <div className="w-full" style={{ maxWidth: `${taleWidth}%` }}>

                        <div className="panel p-8 mb-8 relative z-10">
                            <div className="border-b pb-6 mb-6" style={{ borderColor: 'var(--panel-border)' }}>
                                <div className="flex items-center gap-6 mb-6">
                                    <img
                                        src="/logo.png"
                                        alt="Logo"
                                        className="w-16 h-16 object-contain"
                                        onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                    />
                                    <h1 className="section-title m-0" style={{ fontSize: '2em', textAlign: 'left' }}>{taleData.tale.title}</h1>
                                </div>
                                <div className="mt-4 space-y-2" style={{ color: 'var(--text-secondary)' }}>
                                    <div className="uppercase tracking-wider text-sm"><span className="font-semibold">Typ:</span> {taleData.tale.type}</div>
                                    <div className="uppercase tracking-wider text-sm"><span className="font-semibold">Status:</span> {taleData.tale.currentStatus || taleData.tale.status}</div>
                                    {taleData.tale.taleDate && (
                                        <div className="uppercase tracking-wider text-sm"><span className="font-semibold">Data:</span> {formatDate(taleData.tale.taleDate)}</div>
                                    )}
                                </div>
                                {taleData.tale.description && (
                                    <div
                                        className="mt-6 p-5"
                                        style={{ color: 'var(--text-primary)', border: 'none', background: 'transparent' }}
                                        dangerouslySetInnerHTML={{ __html: replaceImagePaths(typeof taleData.tale.description === 'string' ? taleData.tale.description : String(taleData.tale.description || '')) }}
                                    />
                                )}
                            </div>

                            {/* Uczestnicy */}
                            {taleData.taleMembers && taleData.taleMembers.length > 0 && (
                                <div className="mb-8">
                                    <h2 className="section-subtitle mb-6">Uczestnicy</h2>
                                    <div className="flex flex-wrap gap-3">
                                        {taleData.taleMembers.map(member => {
                                            const character = member.character;
                                            const avatarUrl = getAvatarUrl(character, member.characterNote);
                                            return (
                                                <div key={member.id} className="panel p-2 flex items-center gap-3 transition-all duration-300" style={{
                                                    borderRadius: '8px',
                                                    cursor: 'pointer'
                                                }}
                                                    onMouseEnter={(e) => {
                                                        e.currentTarget.style.borderColor = 'var(--accent-white)';
                                                        e.currentTarget.style.boxShadow = '0 6px 30px rgba(0, 0, 0, 0.4)';
                                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                                        e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                                                    }}
                                                    onMouseLeave={(e) => {
                                                        e.currentTarget.style.borderColor = 'var(--panel-border)';
                                                        e.currentTarget.style.boxShadow = 'var(--shadow-soft)';
                                                        e.currentTarget.style.transform = 'translateY(0)';
                                                        e.currentTarget.style.background = 'var(--panel-bg)';
                                                    }}
                                                >
                                                    {avatarUrl && (
                                                        <img
                                                            src={avatarUrl}
                                                            alt=""
                                                            className="w-10 h-10 rounded-full object-cover"
                                                        />
                                                    )}
                                                    <span className="font-semibold" style={{ color: 'var(--text-primary)' }}>{getCharacterName(character)}</span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}

                            {/* Posty fabularne */}
                            {taleData.talePosts && taleData.talePosts.length > 0 && (
                                <div className="mb-5">
                                    <h2 className="section-subtitle mb-4">Posty</h2>
                                    {taleData.talePosts.map((post, index) =>
                                        renderPost(post, index === (taleData.talePosts?.length || 0) - 1)
                                    )}
                                </div>
                            )}

                            {/* Podsumowanie */}
                            {taleData.tale.taleSummary && (
                                <div className="mb-5">
                                    <h2 className="section-subtitle mb-4">Podsumowanie</h2>
                                    <div className="p-5" style={{ border: 'none', background: 'transparent' }}>
                                        <div
                                            className="leading-relaxed"
                                            style={{ color: 'var(--text-primary)' }}
                                            dangerouslySetInnerHTML={{ __html: taleData.tale.taleSummary }}
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Wpisy na oś czasu postaci */}
                            {taleData.characterTaleHistories && taleData.characterTaleHistories.length > 0 && (
                                <div className="mb-5">
                                    <h2 className="section-subtitle mb-4">Wpisy na oś czasu postaci</h2>
                                    {taleData.characterTaleHistories.map((history, index) =>
                                        renderCharacterHistory(history, index === (taleData.characterTaleHistories?.length || 0) - 1)
                                    )}
                                </div>
                            )}

                            {/* Offtop */}
                            {taleData.taleOffTops && taleData.taleOffTops.length > 0 && (
                                <div className="mb-5">
                                    <h2 className="section-subtitle mb-4">Offtop</h2>
                                    {taleData.taleOffTops.map((offTop, index) =>
                                        renderOffTop(offTop, index === (taleData.taleOffTops?.length || 0) - 1)
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
