import { AnalysisLevel, Position, BusinessModel, SubscriptionPlanName, SubscriptionTier } from './types';

export const ANALYSIS_LEVELS = [
  AnalysisLevel.Free,
  AnalysisLevel.Simple,
  AnalysisLevel.Professional,
];

export const POSITIONS = Object.values(Position);
export const BUSINESS_MODELS = Object.values(BusinessModel);

export const INDUSTRIES = [
    "Handel (sprzedaż detaliczna i hurtowa)",
    "Budownictwo",
    "Usługi profesjonalne, naukowe i techniczne",
    "Transport i gospodarka magazynowa",
    "Przemysł przetwórczy",
    "Gastronomia i usługi hotelarskie",
    "Usługi IT (informatyka)",
    "Usługi finansowe i ubezpieczenia",
    "Rolnictwo, leśnictwo, łowiectwo i rybactwo",
    "Usługi zdrowotne i opieka społeczna",
    "Działalność związana z kulturą, rekreacją i rozrywką",
    "Inna"
];

export const COST_MULTIPLIERS = {
  FORMALNOSCI_ODEJSCIA: 0.2,
  REKRUTACJA_UPROSZCZONA: 0.5,
  PRZYCHODY_POTENCJALNE_BAZA: 2,
};

export const BUSINESS_MODEL_MULTIPLIERS = {
  [BusinessModel.Handlowy]: 1.5,
  [BusinessModel.Uslugowy]: 1.2,
  [BusinessModel.Produkcyjny]: 1.8,
};

export const CHART_COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#AF19FF', '#FF4560'];

export const EXTERNAL_SALES_URL = "/#oferta";

export const SUBSCRIPTION_PLANS = {
  [SubscriptionPlanName.SIMPLE_MONTHLY]: {
    name: 'Prosta Analiza - Miesięcznie',
    price: '49 PLN/mc',
    durationDays: 30,
    tier: SubscriptionTier.SIMPLE,
    features: [
        "Szczegółowa analiza kosztów rekrutacji i wdrożenia",
        "Wizualizacja struktury kosztów na wykresie",
        "Możliwość pobrania raportu w formacie PDF",
    ]
  },
  [SubscriptionPlanName.SIMPLE_YEARLY]: {
    name: 'Prosta Analiza - Rocznie',
    price: '490 PLN/rok',
    durationDays: 365,
    tier: SubscriptionTier.SIMPLE,
    features: [
        "Szczegółowa analiza kosztów rekrutacji i wdrożenia",
        "Wizualizacja struktury kosztów na wykresie",
        "Możliwość pobrania raportu w formacie PDF",
    ]
  },
  [SubscriptionPlanName.PROFESSIONAL_MONTHLY]: {
    name: 'Profesjonalna Analiza - Miesięcznie',
    price: '99 PLN/mc',
    durationDays: 30,
    tier: SubscriptionTier.PROFESSIONAL,
    features: [
        "Wszystkie funkcje Prostej Analizy",
        "Integracja z AI do analizy danych branżowych",
        "Sugestie AI dotyczące zmniejszenia rotacji",
        "Zaawansowane parametry obliczeniowe"
    ]
  },
  [SubscriptionPlanName.PROFESSIONAL_YEARLY]: {
    name: 'Profesjonalna Analiza - Rocznie',
    price: '990 PLN/rok',
    durationDays: 365,
    tier: SubscriptionTier.PROFESSIONAL,
    features: [
        "Wszystkie funkcje Prostej Analizy",
        "Integracja z AI do analizy danych branżowych",
        "Sugestie AI dotyczące zmniejszenia rotacji",
        "Zaawansowane parametry obliczeniowe"
    ]
  },
};
