import { SalesLinksConfig, DefaultCostsConfig, AppConfig, Position } from '../types';
import { EXTERNAL_SALES_URL } from '../constants';

const CONFIG_STORAGE_KEY = 'appConfig';

const defaultConfig: AppConfig = {
  salesLinks: {
    free: EXTERNAL_SALES_URL,
    active: EXTERNAL_SALES_URL,
    inactive: EXTERNAL_SALES_URL,
    generalOffer: EXTERNAL_SALES_URL,
  },
  defaultCosts: {
    pensja_brutto_miesiecznie: 5000,
    czas_bez_pracownika: 2,
    czas_wdrozenia_nowego_pracownika: 3,
    koszty_rekrutacji_szacunkowe: 2500,
    spadek_produktywnosci_zespolu: 15,
    liczba_pracownikow_w_firmie: 50,
    liczba_osob_w_zmiennym_zespole: 5,
    udzial_w_przychodach: 20,
    koszty_szkolenia_wg_stanowiska: {
      [Position.Handlowiec]: 4000,
      [Position.Specjalista]: 2500,
      [Position.Produkcja]: 2000,
      [Position.PracownikBiurowy]: 1500,
    }
  }
};

// Function to get the entire config
const getFullConfig = (): AppConfig => {
  try {
    const storedConfig = localStorage.getItem(CONFIG_STORAGE_KEY);
    if (storedConfig) {
      const parsed = JSON.parse(storedConfig);
      // Merge defaults with stored config to ensure all keys are present
      return {
          ...defaultConfig,
          ...parsed,
          salesLinks: {
              ...defaultConfig.salesLinks,
              ...parsed.salesLinks,
          },
          defaultCosts: {
              ...defaultConfig.defaultCosts,
              ...parsed.defaultCosts,
              koszty_szkolenia_wg_stanowiska: {
                ...defaultConfig.defaultCosts.koszty_szkolenia_wg_stanowiska,
                ...parsed.defaultCosts?.koszty_szkolenia_wg_stanowiska,
              }
          }
      };
    }
  } catch (error) {
    console.error("Failed to parse config from localStorage", error);
  }
  return defaultConfig;
};

// Function to save the entire config
const saveFullConfig = (config: AppConfig) => {
  try {
    localStorage.setItem(CONFIG_STORAGE_KEY, JSON.stringify(config));
  } catch (error) {
    console.error("Failed to save config to localStorage", error);
  }
};

// Specific function for Sales Links
export const getSalesLinksConfig = (): SalesLinksConfig => {
  return getFullConfig().salesLinks;
};

export const saveSalesLinksConfig = (salesLinks: SalesLinksConfig) => {
  const currentConfig = getFullConfig();
  currentConfig.salesLinks = salesLinks;
  saveFullConfig(currentConfig);
};

// Specific function for Default Costs
export const getDefaultCostsConfig = (): DefaultCostsConfig => {
    return getFullConfig().defaultCosts;
};

export const saveDefaultCostsConfig = (defaultCosts: DefaultCostsConfig) => {
    const currentConfig = getFullConfig();
    currentConfig.defaultCosts = defaultCosts;
    saveFullConfig(currentConfig);
};
