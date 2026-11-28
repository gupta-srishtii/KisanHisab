import { useCallback, useState } from 'react';
import { BottomNav } from './components/BottomNav';
import { HistoryScreen, type HistoryStatusFilter } from './components/HistoryScreen';
import { HomeScreen, type HomeSheetAction } from './components/HomeScreen';
import { LanguagePickerModal } from './components/LanguagePickerModal';
import { OnboardingFlow } from './components/OnboardingFlow';
import { PaymentModal } from './components/PaymentModal';
import { ProfileScreen } from './components/ProfileScreen';
import { SaleDetailModal } from './components/SaleDetailModal';
import { SalesScreen } from './components/SalesScreen';
import { SlipModal } from './components/SlipModal';
import { SplashIntro } from './components/SplashIntro';
import { TopBar } from './components/TopBar';
import { VoiceSaleModal } from './components/VoiceSaleModal';
import { useSalesStore } from './store/salesStore';
import type { AppTab, Sale } from './types/sale';
import type { SaleDraftInput } from './utils/calculations';

export function App() {
  const {
    sales,
    language,
    farmerName,
    phoneNumber,
    onboardingDone,
    theme,
    autoSpeak,
    summary,
    setLanguage,
    setFarmerName,
    setTheme,
    setAutoSpeak,
    completeOnboarding,
    logout,
    saveSale,
    updatePayment,
    deleteSale,
    clearAllMyData,
    loadDemoData,
  } = useSalesStore();

  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [historyFilter, setHistoryFilter] = useState<HistoryStatusFilter>('all');
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);
  const [slipModalOpen, setSlipModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [paymentSaleId, setPaymentSaleId] = useState<string | null>(null);
  const [selectedSaleId, setSelectedSaleId] = useState<string | null>(null);
  const [languagePickerOpen, setLanguagePickerOpen] = useState(false);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  const handleNavigateTab = (tab: AppTab, filter?: HistoryStatusFilter) => {
    if (filter) {
      setHistoryFilter(filter);
    }
    setActiveTab(tab);
  };

  const handleOpenSheet = (sheet: HomeSheetAction) => {
    if (sheet === 'voice') {
      setVoiceModalOpen(true);
    } else if (sheet === 'slip') {
      setSlipModalOpen(true);
    } else if (sheet === 'payments') {
      setPaymentSaleId(null);
      setPaymentModalOpen(true);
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
  const selectedSale: Sale | null = selectedSaleId
    ? sales.find((s) => s.id === selectedSaleId) ?? null
    : null;

  return (
    <div className="min-h-screen w-full bg-cream-200/70 dark:bg-forest-950 sm:py-6 sm:px-4 flex items-stretch sm:items-center justify-center transition-colors">
      {/* Mobile-first full-screen on phone, clean centred phone frame on desktop */}
      <div className="relative w-full sm:max-w-[430px] min-h-screen sm:min-h-[820px] sm:max-h-[900px] bg-cream-100 dark:bg-forest-900 sm:rounded-[36px] sm:border-[6px] sm:border-stone-800/90 dark:sm:border-forest-700 sm:shadow-2xl flex flex-col overflow-hidden transition-colors">
        {showSplash && (
          <SplashIntro language={language} onComplete={handleSplashComplete} />
        )}

        {!onboardingDone ? (
          <OnboardingFlow
            language={language}
            onSelectLanguage={setLanguage}
            onComplete={(phone) => {
              completeOnboarding(phone);
              setActiveTab('home');
            }}
          />
        ) : (
          <>
            <TopBar
              language={language}
              onOpenLanguagePicker={() => setLanguagePickerOpen(true)}
            />

            <main className="flex-1 overflow-y-auto">
              {activeTab === 'home' && (
                <HomeScreen
                  language={language}
                  totalSales={summary.totalSales}
                  pendingPayments={summary.pendingPayments}
                  salesCount={summary.confirmedCount}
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
                  onSelectSale={(sale) => setSelectedSaleId(sale.id)}
                  onOpenVoiceModal={() => setVoiceModalOpen(true)}
                />
              )}

              {activeTab === 'profile' && (
                <ProfileScreen
                  language={language}
                  phoneNumber={phoneNumber}
                  farmerName={farmerName}
                  theme={theme}
                  autoSpeak={autoSpeak}
                  onOpenLanguagePicker={() => setLanguagePickerOpen(true)}
                  onSaveFarmerName={setFarmerName}
                  onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                  onToggleAutoSpeak={() => setAutoSpeak(!autoSpeak)}
                  onClearAllData={clearAllMyData}
                  onLoadDemoData={loadDemoData}
                  onLogout={logout}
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
              sales={sales}
              onClose={() => setVoiceModalOpen(false)}
              onConfirmSave={(draft) => handleConfirmSave(draft)}
              onSaveDraft={(draft) => handleSaveDraft(draft)}
            />

            <PaymentModal
              isOpen={paymentModalOpen}
              language={language}
              sales={sales}
              initialSaleId={paymentSaleId}
              onSavePayment={(id, received, status) => {
                updatePayment(id, received, status);
              }}
              onClose={() => {
                setPaymentModalOpen(false);
                setPaymentSaleId(null);
              }}
            />

            <SaleDetailModal
              sale={selectedSale}
              language={language}
              onClose={() => setSelectedSaleId(null)}
              onOpenPayment={(saleId) => {
                setSelectedSaleId(null);
                setPaymentSaleId(saleId);
                setPaymentModalOpen(true);
              }}
              onSaveEdit={(payload) => {
                saveSale(payload);
              }}
              onDelete={(id) => {
                deleteSale(id);
                setSelectedSaleId(null);
              }}
            />

            <SlipModal
              isOpen={slipModalOpen}
              language={language}
              sales={sales}
              onClose={() => setSlipModalOpen(false)}
              onSaveNewSale={(payload) => {
                saveSale(payload);
                setHistoryFilter('all');
                setActiveTab('history');
              }}
              onUpdateExistingSale={(payload) => {
                saveSale(payload);
                setHistoryFilter('all');
                setActiveTab('history');
              }}
            />

            <LanguagePickerModal
              isOpen={languagePickerOpen}
              language={language}
              onSelectLanguage={setLanguage}
              onClose={() => setLanguagePickerOpen(false)}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default App;
