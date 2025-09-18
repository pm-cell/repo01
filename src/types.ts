export enum AnalysisLevel {
  Free = 'Free',
  Simple = 'Prosta Analiza',
  Professional = 'Profesjonalna Analiza',
}

export enum Position {
  Handlowiec = 'Handlowiec',
  Specjalista = 'Specjalista',
  Produkcja = 'Produkcja',
  PracownikBiurowy = 'Pracownik biurowy',
}

export enum BusinessModel {
  Handlowy = 'Handlowy',
  Uslugowy = 'Usługowy',
  Produkcyjny = 'Produkcyjny',
}

export enum SubscriptionTier {
  SIMPLE = 'SIMPLE',
  PROFESSIONAL = 'PROFESSIONAL',
}

export enum SubscriptionPlanName {
  SIMPLE_MONTHLY = 'SIMPLE_MONTHLY',
  SIMPLE_YEARLY = 'SIMPLE_YEARLY',
  PROFESSIONAL_MONTHLY = 'PROFESSIONAL_MONTHLY',
  PROFESSIONAL_YEARLY = 'PROFESSIONAL_YEARLY',
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  EXPIRED = 'EXPIRED',
  NONE = 'NONE',
}

export interface Subscription {
  planName: SubscriptionPlanName | null;
  status: SubscriptionStatus;
  startDate: string | null;
  expiryDate: string | null;
  tier: SubscriptionTier | null;
}

export interface User {
  id: number;
  email: string;
  subscription: Subscription;
  isAdmin?: boolean;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  error?: string;
}

export interface FormData {
  // Free
  pensja_brutto_miesiecznie: number;
  czas_bez_pracownika: number;
  
  // Simple
  stanowisko?: Position;
  czas_wdrozenia_nowego_pracownika?: number;
  koszty_rekrutacji_szacunkowe?: number;
  koszty_szkolenia?: number;
  spadek_produktywnosci_zespolu?: number; // percent
  
  // Professional
  branza?: string;
  branza_inna?: string;
  liczba_pracownikow_w_firmie?: number;
  liczba_osob_w_zmiennym_zespole?: number;
  udzial_w_przychodach?: number; // percent
  businessModelMix: {
    [BusinessModel.Handlowy]: number;
    [BusinessModel.Uslugowy]: number;
    [BusinessModel.Produkcyjny]: number;
  };
}

export interface CostBreakdown {
  [key: string]: { value: number; label: string };
}

export interface CalculationResults {
  totalCost: number;
  breakdown: CostBreakdown;
}

export interface GeminiInsights {
  srednieWynagrodzenie: number;
  kosztRekrutacjiProcent: number;
  sredniWskaznikRotacji: number;
  czynnikiWplywajaceNaRotacje: string[];
}

export interface SalesLinksConfig {
    free: string;
    active: string;
    inactive: string;
    generalOffer: string;
}

export interface DefaultCostsConfig extends Partial<Pick<
    FormData,
    'pensja_brutto_miesiecznie' |
    'czas_bez_pracownika' |
    'czas_wdrozenia_nowego_pracownika' |
    'koszty_rekrutacji_szacunkowe' |
    'spadek_produktywnosci_zespolu' |
    'liczba_pracownikow_w_firmie' |
    'liczba_osob_w_zmiennym_zespole' |
    'udzial_w_przychodach'
>> {
    koszty_szkolenia_wg_stanowiska?: Record<Position, number>;
}

export interface AppConfig {
    salesLinks: SalesLinksConfig;
    defaultCosts: DefaultCostsConfig;
}
