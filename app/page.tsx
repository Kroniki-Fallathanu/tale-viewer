'use client';

import React from 'react';
import { useTales } from './hooks/useTales';
import { useFilters } from './hooks/useFilters';
import Header from './components/Header';
import InitialScreen from './components/InitialScreen';
import LoadingScreen from './components/LoadingScreen';
import TaleListView from './components/TaleListView';
import TaleDetailView from './components/TaleDetailView';
import Filters from './components/Filters';
import ScrollToTop from './components/ScrollToTop';
import StatisticsPanel from './components/StatisticsPanel';
import { useFileSelector } from './hooks/useFileSelector';

export default function Home() {
  const {
    allTales,
    tales,
    setTales,
    selectedTale,
    setSelectedTale,
    taleData,
    loading,
    error,
    setError,
    talesDataMap,
    allTags,
    allGameMasters,
    imagesMap,
    loadTalesFromZip,
    loadTale,
  } = useTales();

  const {
    selectedTags,
    selectedGameMasters,
    selectedStatus,
    searchQuery,
    filteredTales,
    uniqueStatuses,
    toggleTag,
    toggleGameMaster,
    setSelectedStatus,
    setSearchQuery,
  } = useFilters(allTales, talesDataMap, allTags, allGameMasters);

  // Hook do wyboru pliku ZIP (dla przycisku w Headerze)
  const { fileInputRef, handleFileSelect, handleButtonClick: handleLoadZip } = useFileSelector({
    onFileSelect: loadTalesFromZip
  });

  // Aktualizuj wyświetlane opowieści na podstawie filtrów
  React.useEffect(() => {
    setTales(filteredTales);
  }, [filteredTales, setTales]);

  // Ekran ładowania
  if (loading && !selectedTale) {
    return <LoadingScreen />;
  }

  // Ekran początkowy - brak danych
  if (allTales.length === 0 && !selectedTale) {
    return (
      <>
        <input
          ref={fileInputRef}
          type="file"
          accept=".zip"
          className="hidden"
          onChange={handleFileSelect}
        />
        <Header />
        <div className="container mx-auto p-5">
          <InitialScreen
            onFileSelect={loadTalesFromZip}
            error={error}
          />
        </div>
      </>
    );
  }

  // Widok szczegółów opowieści
  if (selectedTale && taleData) {
    return (
      <>
        <Header />
        <TaleDetailView
          tale={selectedTale}
          taleData={taleData}
          imagesMap={imagesMap}
          onBack={() => {
            setSelectedTale(null);
            setError(null);
          }}
        />
        <ScrollToTop />
      </>
    );
  }

  // Jeśli wybrano opowieść ale brak danych - pokaż błąd
  if (selectedTale && !taleData && !loading) {
    return (
      <>
        <Header />
        <div className="container mx-auto p-5">
          <div className="panel p-5 rounded-lg relative z-10" style={{
            background: 'linear-gradient(135deg, rgba(21, 21, 21, 0.95) 0%, rgba(26, 26, 26, 0.95) 100%)',
            border: '1px solid rgba(255, 107, 53, 0.2)',
            boxShadow: '0 4px 30px rgba(0, 0, 0, 0.5), 0 0 20px rgba(255, 107, 53, 0.1)'
          }}>
            <button
              onClick={() => {
                setSelectedTale(null);
                setError(null);
              }}
              className="btn-primary mb-5"
            >
              ← Powrót do listy
            </button>
            {error && (
              <div className="p-4 rounded-lg" style={{
                background: 'rgba(74, 26, 26, 0.8)',
                color: '#ff6b6b',
                border: '1px solid rgba(255, 107, 107, 0.3)',
                boxShadow: '0 0 20px rgba(255, 107, 107, 0.2)'
              }}>{error}</div>
            )}
          </div>
        </div>
        <ScrollToTop />
      </>
    );
  }

  // Lista opowieści z filtrami
  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept=".zip"
        className="hidden"
        onChange={handleFileSelect}
      />
      <Header />
      <div className="container mx-auto p-5">
        <StatisticsPanel
          allTales={allTales}
          allTags={allTags}
          allGameMasters={allGameMasters}
          imagesCount={Object.keys(imagesMap).length}
          talesDataMap={talesDataMap}
          onLoadZip={handleLoadZip}
        />
        <div className="flex gap-5">
          <Filters
            allTags={allTags}
            allGameMasters={allGameMasters}
            uniqueStatuses={uniqueStatuses}
            selectedTags={selectedTags}
            selectedGameMasters={selectedGameMasters}
            selectedStatus={selectedStatus}
            searchQuery={searchQuery}
            onToggleTag={toggleTag}
            onToggleGameMaster={toggleGameMaster}
            onStatusChange={setSelectedStatus}
            onSearchChange={setSearchQuery}
          />
          <div className="flex-1">
            <TaleListView
              tales={tales}
              onTaleSelect={loadTale}
              error={error}
            />
          </div>
        </div>
      </div>
      <ScrollToTop />
    </>
  );
}
