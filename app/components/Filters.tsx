'use client';

import type { Tag, GameMaster } from '../types';

interface FiltersProps {
    allTags: Tag[];
    allGameMasters: GameMaster[];
    uniqueStatuses: string[];
    selectedTags: number[];
    selectedGameMasters: number[];
    selectedStatus: string;
    searchQuery: string;
    onToggleTag: (tagId: number) => void;
    onToggleGameMaster: (gmId: number) => void;
    onStatusChange: (status: string) => void;
    onSearchChange: (query: string) => void;
}

export default function Filters({
    allTags,
    allGameMasters,
    uniqueStatuses,
    selectedTags,
    selectedGameMasters,
    selectedStatus,
    searchQuery,
    onToggleTag,
    onToggleGameMaster,
    onStatusChange,
    onSearchChange,
}: FiltersProps) {
    const displayedGameMasters = allGameMasters.slice(0, 10);
    const remainingGameMastersCount = allGameMasters.length - displayedGameMasters.length;

    const displayedTags = allTags.slice(0, 10);
    const remainingTagsCount = allTags.length - displayedTags.length;

    return (
        <div className="flex-none w-[300px] panel p-6 relative z-10">
            <h2 className="section-subtitle mb-6" style={{ fontSize: '1.2em', marginTop: 0 }}>FILTRY</h2>

            {/* Wyszukiwanie */}
            <div className="mb-6">
                <label className="block text-sm mb-3 font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Wyszukaj</label>
                <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder="Szukaj opowieści..."
                    className="w-full"
                />
            </div>

            {/* Status */}
            <div className="mb-6">
                <label className="block text-sm mb-3 font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Status</label>
                <select
                    value={selectedStatus}
                    onChange={(e) => onStatusChange(e.target.value)}
                    className="w-full filter-select"
                >
                    <option value="">Wszystkie</option>
                    {uniqueStatuses.map(status => (
                        <option key={status} value={status}>{status}</option>
                    ))}
                </select>
            </div>

            {/* Game Masters */}
            {allGameMasters.length > 0 && (
                <div className="mb-6">
                    <label className="block text-sm mb-3 font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Mistrzowie Gry</label>
                    <div className="max-h-[200px] overflow-y-auto space-y-2">
                        {displayedGameMasters.map(gm => (
                            <label
                                key={gm.id}
                                className="flex items-center cursor-pointer p-3 transition-all duration-300"
                                style={{
                                    background: selectedGameMasters.includes(gm.id)
                                        ? 'rgba(255, 255, 255, 0.1)'
                                        : 'transparent',
                                    border: selectedGameMasters.includes(gm.id)
                                        ? '1px solid var(--accent-white)'
                                        : '1px solid transparent',
                                    borderRadius: '0'
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedGameMasters.includes(gm.id)}
                                    onChange={() => onToggleGameMaster(gm.id)}
                                    className="w-5 h-5 mr-3 cursor-pointer"
                                />
                                <span style={{ color: 'var(--text-primary)' }}>{gm.username}</span>
                            </label>
                        ))}
                        {remainingGameMastersCount > 0 && (
                            <div className="text-xs mt-3 pl-8 uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                                ... i {remainingGameMastersCount} więcej
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Tagi */}
            {allTags.length > 0 && (
                <div className="mb-6">
                    <label className="block text-sm mb-3 font-semibold uppercase tracking-wider" style={{ color: 'var(--text-secondary)', letterSpacing: '1px' }}>Tagi</label>
                    <div className="max-h-[200px] overflow-y-auto space-y-2">
                        {displayedTags.map(tag => (
                            <label
                                key={tag.id}
                                className="flex items-center cursor-pointer p-3 transition-all duration-300"
                                style={{
                                    background: selectedTags.includes(tag.id)
                                        ? 'rgba(255, 255, 255, 0.1)'
                                        : 'transparent',
                                    border: selectedTags.includes(tag.id)
                                        ? '1px solid var(--accent-white)'
                                        : '1px solid transparent',
                                    borderRadius: '0'
                                }}
                            >
                                <input
                                    type="checkbox"
                                    checked={selectedTags.includes(tag.id)}
                                    onChange={() => onToggleTag(tag.id)}
                                    className="w-5 h-5 mr-3 cursor-pointer"
                                />
                                <span style={{ color: 'var(--text-primary)' }}>
                                    {tag.name}
                                    {tag.triggerWarning && (
                                        <span className="ml-2 text-xs" style={{ color: '#ff6b6b' }}>⚠</span>
                                    )}
                                </span>
                            </label>
                        ))}
                        {remainingTagsCount > 0 && (
                            <div className="text-xs mt-3 pl-8 uppercase tracking-wider" style={{ color: 'var(--text-secondary)' }}>
                                ... i {remainingTagsCount} więcej
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
