import React, { useState, useCallback, useMemo, useEffect } from 'react';
import LevelSelector from './components/LevelSelector';
import InputForm from './components/InputForm';
import ResultsDisplay from './components/ResultsDisplay';
import Login from './components/Login';
import SubscriptionManager from './components/SubscriptionManager';
import AdminPanel from './components/admin/AdminPanel';
import UpgradeModal from './components/UpgradeModal';
import { AnalysisLevel, FormData, CalculationResults, GeminiInsights, CostBreakdown, BusinessModel, Position, User, SubscriptionStatus, SalesLinksConfig, DefaultCostsConfig } from './types';
import { COST_MULTIPLIERS, BUSINESS_MODEL_MULTIPLIERS, SUBSCRIPTION_PLANS } from './constants';
import { getIndustryInsights } from './services/geminiService';
import { getSalesLinksConfig, getDefaultCostsConfig } from './services/configService';
import { CalculatorIcon } from './components/common/IconComponents';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [level, setLevel] = useState<AnalysisLevel>(AnalysisLevel.Free);
  const [isSubscriptionModalOpen, setSubscriptionModalOpen] = useState(false);
  const [isUpgradeModalOpen, setUpgradeModalOpen] = useState(false);
  const [upgradeModalTargetLevel, setUpgradeModalTargetLevel] = useState<AnalysisLevel>(AnalysisLevel.Simple);
  const [salesLinks, setSalesLinks] = useState<SalesLinksConfig>(getSalesLinksConfig());
  const [defaultCosts, setDefaultCosts] = useState<DefaultCostsConfig>(getDefaultCostsConfig());

  const [formData, setFormData] = useState<FormData>(() => {
    const defaults = getDefaultCostsConfig();
    const initialPosition = Position.Specjalista;
    const initialTrainingCost = defaults.koszty_szkolenia_wg_stanowiska?.[initialPosition] || 2500;

    return {
      pensja_brutto_miesiecznie: defaults.pensja_brutto_miesiecznie || 5000,
      czas_bez_pracownika: defaults.czas_bez_pracownika || 2,
      czas_wdrozenia_nowego_pracownika: defaults.czas_wdrozenia_nowego_pracownika || 3,
      koszty_rekrutacji_szacunkowe: defaults.koszty_rekrutacji_szacunkowe || 2500,
      koszty_szkolenia: initialTrainingCost,
      spadek_produktywnosci_zespolu: defaults.spadek_produktywnosci_zespolu || 15,
      liczba_osob_w_zmiennym_zespole: defaults.liczba_osob_w_zmiennym_zespole || 5,
      stanowisko: initialPosition,
      branza: "Usługi IT (informatyka)",
      branza_inna: "",
      liczba_pracownikow_w_firmie: defaults.liczba_pracownikow_w_firmie || 50,
      udzial_w_przychodach: defaults.udzial_w_przychodach || 20,
      businessModelMix: {
        [BusinessModel.Handlowy]: 20,
        [BusinessModel.Uslugowy]: 60,
        [BusinessModel.Produkcyjny]: 20,
      },
    };
  });

  const [results, setResults] = useState<CalculationResults | null>(null);
  const [geminiInsights, setGeminiInsights] = useState<GeminiInsights | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('currentUser');
      if (storedUser) {
        setCurrentUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error("Failed to parse user from localStorage", error);
      localStorage.removeItem('currentUser');
    }
    setIsInitializing(false);
  }, []);

  const handleFormChange = (data: Partial<FormData>) => {
    setFormData(prev => ({ ...prev, ...data }));
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  };
  
  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('currentUser');
    setLevel(AnalysisLevel.Free);
    setResults(null);
  };

  const handleUpgradeClick = (targetLevel: AnalysisLevel) => {
    setUpgradeModalTargetLevel(targetLevel);
    setUpgradeModalOpen(true);
  };

  const calculateCosts = useCallback(() => {
    const { 
      pensja_brutto_miesiecznie, 
      czas_bez_pracownika,
      czas_wdrozenia_nowego_pracownika,
      koszty_rekrutacji_szacunkowe,
      koszty_szkolenia,
      spadek_produktywnosci_zespolu,
      liczba_osob_w_zmiennym_zespole,
      udzial_w_przychodach,
      businessModelMix
    } = formData;

    let totalCost = 0;
    const breakdown: CostBreakdown = {};

    const koszt_uporzadzenia_formalnosci_odejscia = pensja_brutto_miesiecznie * COST_MULTIPLIERS.FORMALNOSCI_ODEJSCIA;
    breakdown.formalnosci = { value: koszt_uporzadzenia_formalnosci_odejscia, label: 'Formalności przy odejściu' };

    const koszt_utraconej_produktywnosci_wakatu = pensja_brutto_miesiecznie * czas_bez_pracownika;
    breakdown.wakat = { value: koszt_utraconej_produktywnosci_wakatu, label: 'Strata produktywności (wakat)' };

    if (level === AnalysisLevel.Free) {
        const koszt_rekrutacji_uproszczony = pensja_brutto_miesiecznie * COST_MULTIPLIERS.REKRUTACJA_UPROSZCZONA;
        breakdown.rekrutacja = { value: koszt_rekrutacji_uproszczony, label: 'Uproszczony koszt rekrutacji' };
    }

    if ((level === AnalysisLevel.Simple || level === AnalysisLevel.Professional) && formData) {
        if (koszty_rekrutacji_szacunkowe && koszty_rekrutacji_szacunkowe > 0) {
            breakdown.rekrutacja = { value: koszty_rekrutacji_szacunkowe, label: 'Koszty rekrutacji' };
        }
        if (koszty_szkolenia && koszty_szkolenia > 0) {
            breakdown.szkolenie = { value: koszty_szkolenia, label: 'Koszty szkolenia i wdrożenia' };
        }
        if (spadek_produktywnosci_zespolu && spadek_produktywnosci_zespolu > 0 && liczba_osob_w_zmiennym_zespole && czas_wdrozenia_nowego_pracownika) {
            const koszt_spadku_produktywnosci = (liczba_osob_w_zmiennym_zespole * pensja_brutto_miesiecznie) * (spadek_produktywnosci_zespolu / 100) * czas_wdrozenia_nowego_pracownika;
            breakdown.produktywnoscZespolu = { value: koszt_spadku_produktywnosci, label: 'Spadek produktywności zespołu' };
        }
        
        // Utracone przychody
        let przychody_potencjalne = pensja_brutto_miesiecznie * COST_MULTIPLIERS.PRZYCHODY_POTENCJALNE_BAZA;
        if(level === AnalysisLevel.Professional && udzial_w_przychodach) {
            przychody_potencjalne *= (1 + (udzial_w_przychodach / 50)); 
        }

        let totalMultiplier = 0;
        if (level === AnalysisLevel.Professional) {
            totalMultiplier = Object.entries(businessModelMix).reduce((sum, [model, percentage]) => {
                const modelKey = model as BusinessModel;
                return sum + (BUSINESS_MODEL_MULTIPLIERS[modelKey] * (percentage / 100));
            }, 0);
        } else if (formData.stanowisko) { // Prosta analiza ma tylko 1 model - uproszczenie
            const simpleModel = BusinessModel.Uslugowy; // Użyjmy domyślnego
            totalMultiplier = BUSINESS_MODEL_MULTIPLIERS[simpleModel];
        }

        const utracone_przychody = przychody_potencjalne * czas_bez_pracownika * totalMultiplier;
        if(utracone_przychody > 0) {
            breakdown.utraconePrzychody = { value: utracone_przychody, label: 'Utracone przychody' };
        }
    }
    
    totalCost = Object.values(breakdown).reduce((sum, item) => sum + item.value, 0);

    setResults({ totalCost, breakdown });
  }, [formData, level]);

  const handleSubmit = async () => {
    setIsLoading(true);
    setError(null);
    setResults(null);
    setGeminiInsights(null);

    if (level === AnalysisLevel.Professional) {
      const industry = formData.branza === 'Inna' ? formData.branza_inna : formData.branza;
      if (!industry || !formData.stanowisko) {
        setError("Proszę wypełnić pola 'Branża' i 'Stanowisko' dla Profesjonalnej Analizy.");
        setIsLoading(false);
        return;
      }
      try {
        const insights = await getIndustryInsights(industry, formData.stanowisko);
        setGeminiInsights(insights);
      } catch (e) {
        setError("Wystąpił błąd podczas pobierania danych AI. Spróbuj ponownie.");
      }
    }
    
    calculateCosts();
    setIsLoading(false);
  };

  const userSubscriptionInfo = useMemo(() => {
    if (!currentUser) return { planName: 'Brak', expiryDate: '' };
    const { subscription } = currentUser;
    if (subscription.status !== SubscriptionStatus.ACTIVE || !subscription.planName) {
        return { planName: `Brak aktywnej subskrypcji`, expiryDate: '' };
    }
    const planDetails = SUBSCRIPTION_PLANS[subscription.planName];
    const expiry = new Date(subscription.expiryDate!).toLocaleDateString('pl-PL');
    return { planName: planDetails.name, expiryDate: `Wygasa: ${expiry}` };
  }, [currentUser]);

  if (isInitializing) {
      return <div className="bg-gray-50 min-h-screen flex items-center justify-center">Ładowanie...</div>;
  }

  if (!currentUser) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  if (currentUser.isAdmin) {
    return <AdminPanel currentUser={currentUser} onLogout={handleLogout} />;
  }

  const getRelevantSalesLink = () => {
    if (!currentUser) return salesLinks.free;
    switch(currentUser.subscription.status) {
        case SubscriptionStatus.ACTIVE: return salesLinks.active;
        case SubscriptionStatus.EXPIRED: return salesLinks.inactive;
        case SubscriptionStatus.NONE:
        default: return salesLinks.free;
    }
  };

  return (
    <div className="bg-gray-50 min-h-screen font-sans text-gray-900">
      {isSubscriptionModalOpen && <SubscriptionManager user={currentUser} onClose={() => setSubscriptionModalOpen(false)} salesLinks={salesLinks} />}
      {isUpgradeModalOpen && <UpgradeModal level={upgradeModalTargetLevel} onClose={() => setUpgradeModalOpen(false)} salesLink={getRelevantSalesLink()} />}
      
      <main className="container mx-auto px-4 py-8 sm:py-12">
        <div className="absolute top-4 right-4 text-right">
            <p className="text-sm text-gray-600">Zalogowano jako: <strong>{currentUser.email}</strong></p>
            <p className="text-xs text-gray-500" title={userSubscriptionInfo.expiryDate}>{userSubscriptionInfo.planName}</p>
            <button onClick={() => setSubscriptionModalOpen(true)} className="text-sm font-semibold text-blue-600 hover:underline mr-2">Zarządzaj subskrypcją</button>
            <button onClick={handleLogout} className="text-sm text-blue-600 hover:underline">Wyloguj</button>
        </div>
        <header className="text-center mb-10 mt-8 sm:mt-0">
            <div className="inline-flex items-center justify-center bg-blue-600 p-3 rounded-full shadow-lg mb-4">
                <CalculatorIcon className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-4xl sm:text-5xl font-extrabold text-gray-800">Inteligentny Kalkulator Retencji</h1>
            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">Odkryj ukryte koszty rotacji pracowników i zobacz, ile Twoja firma może zaoszczędzić.</p>
        </header>
        
        <LevelSelector selectedLevel={level} onSelectLevel={setLevel} currentUser={currentUser} onUpgradeClick={handleUpgradeClick} />

        {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative max-w-2xl mx-auto mb-6" role="alert">
            <strong className="font-bold">Błąd!</strong>
            <span className="block sm:inline ml-2">{error}</span>
        </div>}

        <InputForm
          level={level}
          formData={formData}
          onFormChange={handleFormChange}
          onSubmit={handleSubmit}
          isLoading={isLoading}
          defaultCosts={defaultCosts}
        />
        
        {results && <ResultsDisplay results={results} geminiInsights={geminiInsights} level={level}/>}

      </main>
      <footer className="text-center py-6 text-gray-500 text-sm">
        <p>Potrzebujesz bardziej zaawansowanej analizy? <button onClick={() => setSubscriptionModalOpen(true)} className="text-blue-600 hover:underline">Wykup dostęp do wyższych pakietów</button>.</p>
        <p className="mt-2">
            Copyright © 2025 by Piotr Mazurowski Business Development | <a href="https://piotrmazurowski.pl" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">piotrmazurowski.pl</a>
        </p>
        <p className="mt-1">Stworzone z użyciem Google Gemini AI</p>
      </footer>
    </div>
  );
};

export default App;