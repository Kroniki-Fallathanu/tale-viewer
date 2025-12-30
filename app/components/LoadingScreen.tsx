'use client';

import Header from './Header';

export default function LoadingScreen() {
    return (
        <>
            <Header />
            <div className="container mx-auto p-5">
                <div className="text-center py-10" style={{ color: 'var(--text-secondary)' }}>Ładowanie...</div>
            </div>
        </>
    );
}

