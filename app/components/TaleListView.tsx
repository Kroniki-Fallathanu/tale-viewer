'use client';

import type { Tale } from '../types';

interface TaleListViewProps {
  tales: Tale[];
  onTaleSelect: (tale: Tale) => void;
  error: string | null;
}

export default function TaleListView({ tales, onTaleSelect, error }: TaleListViewProps) {
  return (
    <div className="relative z-10">
      {error && (
        <div className="panel p-4 mb-5" style={{
          background: 'rgba(74, 26, 26, 0.8)',
          borderColor: 'rgba(255, 107, 107, 0.5)',
          color: '#ff6b6b'
        }}>{error}</div>
      )}

      {tales.length === 0 ? (
        <div className="text-center py-10" style={{ color: 'var(--text-secondary)' }}>
          Brak opowieści spełniających kryteria wyszukiwania
        </div>
      ) : (
        <ul className="list-none p-0">
          {tales.map((tale) => (
            <li
              key={tale.uuid}
              onClick={() => onTaleSelect(tale)}
              className="list-item"
            >
              <div className="list-item-title">{tale.title}</div>
              <div className="list-item-meta">
                <span className="badge">{tale.currentStatus}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
