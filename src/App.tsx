import { useCallback, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { HistoryScreen } from './components/HistoryScreen';
import { HomeScreen, type Phase2SheetType } from './components/HomeScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SalesScreen } from './components/SalesScreen';
import { SlipModal } from './components/SlipModal';
import { SplashIntro } from './components/SplashIntro';
import { TopBar } from './components/TopBar';
import { VoiceSaleModal } from './components/VoiceSaleModal';
import { useSalesStore } from './store/salesStore';
import type { AppTab } from './types/sale';
import type { SaleDraftInput } from './utils/calculations';

export function App() {
  const {
    sales,
    language,
    farmerName,
    summary,
    setLanguage,
    setFarmerName,
    saveSale,
    deleteSale,
    resetSampleData,
  } = useSalesStore();

  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [historyFilter, setHistoryFilter] = useState<'all' | 'due' | 'paid'>('all');
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [slipModalOpen, setSlipModalOpen] = useState(false);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleNavigateTab = (tab: AppTab, filter?: 'all' | 'due') => {
    if (filter) {
      setHistoryFilter(filter);
    }
    setActiveTab(tab);
  };

  const handleOpenSheet = (sheet: Phase2SheetType) => {
    if (sheet === 'voice') {
      setVoiceModalOpen(true);
    } else if (sheet === 'slip') {
      setSlipModalOpen(true);
    } else {
      setActiveTab('sales');
    }
  };

  const handleConfirmSave = (draft: SaleDraftInput, editingId?: string) => {
    saveSale({
      id: editingId,
      crop: draft.crop,
      quantity: draft.quantity ?? 0,
      unit: draft.unit,
      ratePerUnit: draft.ratePerUnit ?? 0,
      saleDate: draft.saleDate,
      buyerOrMandi: draft.buyerOrMandi,
      deductions: draft.deductions,
      actualReceived: draft.actualReceived,
      rawTranscript: draft.rawTranscript,
      isDraft: false,
    });
    setVoiceModalOpen(false);
    setHistoryFilter('all');
    setActiveTab('history');
  };

  const handleSaveDraft = (draft: SaleDraftInput, editingId?: string) => {
    saveSale({
      id: editingId,
      crop: draft.crop || 'Gehun',
      quantity: draft.quantity ?? 0,
      unit: draft.unit,
      ratePerUnit: draft.ratePerUnit ?? 0,
      saleDate: draft.saleDate,
      buyerOrMandi: draft.buyerOrMandi,
      deductions: draft.deductions,
      actualReceived: draft.actualReceived,
      rawTranscript: draft.rawTranscript,
      isDraft: true,
    });
    setVoiceModalOpen(false);
    setActiveTab('sales');
  };

  const drafts = sales.filter((sale) => sale.status === 'draft');

  return (
    <div className="min-h-screen w-full bg-cream-200/70 sm:py-6 sm:px-4 flex items-stretch sm:items-center justify-center">
      {/* Mobile-first full-screen on phone, clean centred phone frame on desktop */}
      <div className="relative w-full sm:max-w-[430px] min-h-screen sm:min-h-[820px] sm:max-h-[900px] bg-cream-100 sm:rounded-[36px] sm:border-[6px] sm:border-stone-800/90 sm:shadow-2xl flex flex-col overflow-hidden">
        {showSplash && (
          <SplashIntro language={language} onComplete={handleSplashComplete} />
        )}

        <TopBar language={language} onSelectLanguage={setLanguage} />

        <main className="flex-1 overflow-y-auto">
          {activeTab === 'home' && (
            <HomeScreen
              language={language}
              farmerName={farmerName}
              totalSales={summary.totalSales}
              pendingPayments={summary.pendingPayments}
              totalCount={summary.confirmedCount}
              unpaidCount={summary.unpaidCount}
              onNavigateTab={handleNavigateTab}
              onOpenSheet={handleOpenSheet}
            />
          )}

          {activeTab === 'sales' && (
            <SalesScreen
              language={language}
              drafts={drafts}
              onOpenVoiceModal={() => setVoiceModalOpen(true)}
              onConfirmSave={handleConfirmSave}
              onSaveDraft={handleSaveDraft}
              onDeleteDraft={deleteSale}
            />
          )}

          {activeTab === 'history' && (
            <HistoryScreen
              language={language}
              sales={sales}
              filter={historyFilter}
              onChangeFilter={setHistoryFilter}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileScreen
              language={language}
              farmerName={farmerName}
              onSelectLanguage={setLanguage}
              onChangeFarmerName={setFarmerName}
              onResetSampleData={resetSampleData}
            />
          )}
        </main>

        <BottomNav
          activeTab={activeTab}
          language={language}
          onSelectTab={(tab) => handleNavigateTab(tab)}
        />

        <VoiceSaleModal
          isOpen={voiceModalOpen}
          language={language}
          onClose={() => setVoiceModalOpen(false)}
          onConfirmSave={(draft) => handleConfirmSave(draft)}
          onSaveDraft={(draft) => handleSaveDraft(draft)}
        />

        <SlipModal
          isOpen={slipModalOpen}
          language={language}
          onClose={() => setSlipModalOpen(false)}
        />
      </div>
    </div>
  );
}

export default App;
