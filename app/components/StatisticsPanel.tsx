'use client';

import type { Tale, Tag, GameMaster } from '../types';

interface StatisticsPanelProps {
    allTales: Tale[];
    allTags: Tag[];
    allGameMasters: GameMaster[];
    imagesCount: number;
    talesDataMap: Record<string, any>;
    onLoadZip?: () => void;
}

export default function StatisticsPanel({
    allTales,
    allTags,
    allGameMasters,
    imagesCount,
    talesDataMap,
    onLoadZip,
}: StatisticsPanelProps) {
    const totalTales = allTales.length;
    const totalTags = allTags.length;
    const totalGameMasters = allGameMasters.length;
    const totalPosts = Object.values(talesDataMap).reduce((acc, taleData) => {
        return acc + (taleData.talePosts?.length || 0);
    }, 0);
    const totalMembers = Object.values(talesDataMap).reduce((acc, taleData) => {
        return acc + (taleData.taleMembers?.length || 0);
    }, 0);

    const statusCounts = allTales.reduce((acc, tale) => {
        const status = tale.currentStatus || 'Brak statusu';
        acc[status] = (acc[status] || 0) + 1;
        return acc;
    }, {} as Record<string, number>);

    const statusEntries = Object.entries(statusCounts).sort((a, b) => b[1] - a[1]);
    const maxStatusCount = Math.max(...Object.values(statusCounts), 1);

    return (
        <div className="panel p-6 mb-8 relative z-10">
            <div className="flex items-center justify-between mb-6">
                <h2 className="m-0" style={{
                    fontSize: '1.8em',
                    fontWeight: 700,
                    color: 'var(--text-primary)',
                    letterSpacing: '4px',
                    textTransform: 'uppercase'
                }}>STATYSTYKI</h2>
                {onLoadZip && (
                    <button
                        onClick={onLoadZip}
                        className="btn-primary"
                        title="Wczytaj kolejny plik ZIP z opowieściami"
                    >
                        Wczytaj kolejny ZIP
                    </button>
                )}
            </div>

            {/* Główne statystyki */}
            <div className="grid grid-cols-3 gap-4 mb-6">
                <div className="panel p-4 text-center">
                    <div className="text-3xl font-bold mb-2" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {totalTales}
                    </div>
                    <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Opowieści</div>
                </div>
                <div className="panel p-4 text-center">
                    <div className="text-3xl font-bold mb-2" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {totalTags}
                    </div>
                    <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Tagi</div>
                </div>
                <div className="panel p-4 text-center">
                    <div className="text-3xl font-bold mb-2" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {totalGameMasters}
                    </div>
                    <div className="text-xs uppercase tracking-wider font-semibold" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Mistrzowie Gry</div>
                </div>
            </div>

            {/* Dodatkowe statystyki */}
            <div className="grid grid-cols-2 gap-3 mb-6">
                <div className="panel p-3">
                    <div className="text-xl font-bold mb-1" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {totalPosts}
                    </div>
                    <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Posty</div>
                </div>
                <div className="panel p-3">
                    <div className="text-xl font-bold mb-1" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {totalMembers}
                    </div>
                    <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Uczestnicy</div>
                </div>
                <div className="panel p-3">
                    <div className="text-xl font-bold mb-1" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {imagesCount}
                    </div>
                    <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Obrazy</div>
                </div>
                <div className="panel p-3">
                    <div className="text-xl font-bold mb-1" style={{
                        color: 'var(--accent-white)'
                    }}>
                        {Object.keys(talesDataMap).length}
                    </div>
                    <div className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>Załadowane</div>
                </div>
            </div>

            {/* Rozkład statusów */}
            {statusEntries.length > 0 && (
                <div>
                    <h3 className="text-xs mb-3 uppercase tracking-wider font-semibold" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Rozkład statusów</h3>
                    {statusEntries.slice(0, 5).map(([status, count]) => {
                        const percentage = Math.min((count / maxStatusCount) * 100, 100);
                        return (
                            <div key={status} className="mb-3">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>{status}</span>
                                    <span className="text-xs font-bold" style={{
                                        color: 'var(--accent-white)'
                                    }}>{count}</span>
                                </div>
                                <div className="h-2 overflow-hidden" style={{
                                    background: 'rgba(255, 255, 255, 0.1)',
                                    border: '1px solid var(--panel-border)',
                                    borderRadius: '0',
                                }}>
                                    <div
                                        className="h-full transition-all duration-500"
                                        style={{
                                            width: `${percentage}%`,
                                            background: 'var(--accent-white)',
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
