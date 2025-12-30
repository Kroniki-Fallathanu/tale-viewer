'use client';

import { useState, useMemo } from 'react';
import type { Tale, Tag, GameMaster, TaleData } from '../types';

export function useFilters(
    allTales: Tale[],
    talesDataMap: Record<string, TaleData>,
    allTags: Tag[],
    allGameMasters: GameMaster[]
) {
    const [selectedTags, setSelectedTags] = useState<number[]>([]);
    const [selectedGameMasters, setSelectedGameMasters] = useState<number[]>([]);
    const [selectedStatus, setSelectedStatus] = useState<string>('');
    const [searchQuery, setSearchQuery] = useState('');

    const filteredTales = useMemo(() => {
        let filtered = [...allTales];

        // Filtruj tylko dostępne opowieści (eksportowane)
        filtered = filtered.filter(tale => {
            return tale.isExported !== false && tale.filename;
        });

        // Filtrowanie po tagach
        if (selectedTags.length > 0) {
            filtered = filtered.filter(tale => {
                if (!tale.filename) return false;
                const taleData = talesDataMap[tale.filename];
                if (!taleData || !taleData.tale || !taleData.tale.tags) return false;
                return selectedTags.some(selectedTagId =>
                    taleData.tale.tags!.some(tag => tag.id === selectedTagId)
                );
            });
        }

        // Filtrowanie po MG
        if (selectedGameMasters.length > 0) {
            filtered = filtered.filter(tale => {
                if (!tale.filename) return false;
                const taleData = talesDataMap[tale.filename];
                if (!taleData || !taleData.tale || !taleData.tale.taleGameMasters) return false;
                return selectedGameMasters.some(selectedGMId =>
                    taleData.tale.taleGameMasters!.some((gm: any) =>
                        gm.shardUser?.user?.id === selectedGMId
                    )
                );
            });
        }

        // Filtrowanie po statusie
        if (selectedStatus) {
            filtered = filtered.filter(tale => tale.currentStatus === selectedStatus);
        }

        // Filtrowanie po wyszukiwaniu
        if (searchQuery) {
            const query = searchQuery.toLowerCase();
            filtered = filtered.filter(tale =>
                tale.title.toLowerCase().includes(query)
            );
        }

        return filtered;
    }, [allTales, talesDataMap, selectedTags, selectedGameMasters, selectedStatus, searchQuery]);

    const uniqueStatuses = useMemo(() => {
        const statuses = new Set(allTales.map(tale => tale.currentStatus));
        return Array.from(statuses).filter(Boolean).sort();
    }, [allTales]);

    const toggleTag = (tagId: number) => {
        setSelectedTags(prev =>
            prev.includes(tagId)
                ? prev.filter(id => id !== tagId)
                : [...prev, tagId]
        );
    };

    const toggleGameMaster = (gmId: number) => {
        setSelectedGameMasters(prev =>
            prev.includes(gmId)
                ? prev.filter(id => id !== gmId)
                : [...prev, gmId]
        );
    };

    return {
        selectedTags,
        setSelectedTags,
        toggleTag,
        selectedGameMasters,
        setSelectedGameMasters,
        toggleGameMaster,
        selectedStatus,
        setSelectedStatus,
        searchQuery,
        setSearchQuery,
        filteredTales,
        uniqueStatuses,
    };
}

