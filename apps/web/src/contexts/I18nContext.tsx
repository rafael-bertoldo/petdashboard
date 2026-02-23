'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'en-US' | 'pt-BR';

const STORAGE_KEY = 'pet-dashboard-locale';

const translations: Record<Locale, Record<string, string>> = {
  'en-US': {
    // Common / layout
    'common.language': 'Language',
    'common.signIn': 'Sign in',
    'common.signOut': 'Sign out',
    'common.sectors': 'Sectors',
    'common.admin': 'Admin',
    'common.hrEmployees': 'HR & Employees',
    'common.home': 'Home',
    'common.reception': 'Reception',
    'common.store': 'Store',
    'common.grooming': 'Grooming',
    'common.daycare': 'Daycare',
    'common.hotel': 'Hotel',
    'common.clinic': 'Clinic',
    // Employees
    'employees.title': 'Employees',
    'employees.noFound': 'No employees found.',
    'employees.searchPlaceholder': 'Search by name...',
    'employees.includeTerminated': 'Include terminated',
    'employees.registerEmployee': 'Register employee',
    'employees.loading': 'Loading employees...',
    'employees.loadErrorHint': 'Make sure you are logged in as Super Admin. Users only appear here after being registered as an employee.',
    'employees.tryAgain': 'Try again',
    'employees.showing': 'Showing {{from}}–{{to}} of {{total}} employees',
    'employees.previous': 'Previous',
    'employees.next': 'Next',
    'employees.pageOf': 'Page {{page}} of {{total}}',
    'employees.name': 'Name',
    'employees.sector': 'Sector',
    'employees.username': 'Username',
    'employees.admissionDate': 'Admission date',
    'employees.status': 'Status',
    'employees.actions': 'Actions',
    'employees.openDetails': 'Open details',
    'employees.statusActive': 'Active',
    'employees.statusInactive': 'Inactive',
    'employees.statusVacation': 'Vacation',
    'employees.statusMedicalLeave': 'Medical leave',
    'employees.statusOtherLeave': 'Other leave',
    'employees.freelance': 'Freelance',
    'employees.salaryMonthly': 'Salary',
    'employees.salaryPerDay': 'Salary (per day)',
    'employees.export': 'Export',
    'employees.exportExcel': 'Export to Excel',
    'employees.exportCsv': 'CSV',
    'employees.exportXlsx': 'Excel (.xlsx)',
    'employees.exporting': 'Exporting...',
  },
  'pt-BR': {
    'common.language': 'Idioma',
    'common.signIn': 'Entrar',
    'common.signOut': 'Sair',
    'common.sectors': 'Setores',
    'common.admin': 'Admin',
    'common.hrEmployees': 'RH e Funcionários',
    'common.home': 'Início',
    'common.reception': 'Recepção',
    'common.store': 'Loja',
    'common.grooming': 'Banho e Tosa',
    'common.daycare': 'Creche',
    'common.hotel': 'Hotel',
    'common.clinic': 'Clínica',
    'employees.title': 'Funcionários',
    'employees.noFound': 'Nenhum funcionário encontrado.',
    'employees.searchPlaceholder': 'Buscar por nome...',
    'employees.includeTerminated': 'Incluir desligados',
    'employees.registerEmployee': 'Cadastrar funcionário',
    'employees.loading': 'Carregando funcionários...',
    'employees.loadErrorHint': 'Verifique se está logado como Super Admin. Usuários só aparecem aqui depois de cadastrados como funcionário.',
    'employees.tryAgain': 'Tentar novamente',
    'employees.showing': 'Mostrando {{from}}–{{to}} de {{total}} funcionários',
    'employees.previous': 'Anterior',
    'employees.next': 'Próxima',
    'employees.pageOf': 'Página {{page}} de {{total}}',
    'employees.name': 'Nome',
    'employees.sector': 'Setor',
    'employees.username': 'Usuário',
    'employees.admissionDate': 'Data de admissão',
    'employees.status': 'Status',
    'employees.actions': 'Ações',
    'employees.openDetails': 'Ver detalhes',
    'employees.statusActive': 'Ativo',
    'employees.statusInactive': 'Inativo',
    'employees.statusVacation': 'Férias',
    'employees.statusMedicalLeave': 'Licença médica',
    'employees.statusOtherLeave': 'Outro afastamento',
    'employees.freelance': 'Freelance',
    'employees.salaryMonthly': 'Salário',
    'employees.salaryPerDay': 'Salário (por dia)',
    'employees.export': 'Exportar',
    'employees.exportExcel': 'Exportar para Excel',
    'employees.exportCsv': 'CSV',
    'employees.exportXlsx': 'Excel (.xlsx)',
    'employees.exporting': 'Exportando...',
  },
};

type I18nContextValue = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

function getStoredLocale(): Locale {
  if (typeof window === 'undefined') return 'pt-BR';
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'en-US' || stored === 'pt-BR') return stored;
  return 'pt-BR';
}

function storeLocale(locale: Locale) {
  if (typeof window !== 'undefined') localStorage.setItem(STORAGE_KEY, locale);
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>('pt-BR');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setLocaleState(getStoredLocale());
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    storeLocale(locale);
    document.documentElement.lang = locale === 'pt-BR' ? 'pt-BR' : 'en';
  }, [locale, mounted]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
  }, []);

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      const dict = translations[locale];
      let text = dict[key] ?? translations['en-US'][key] ?? key;
      if (params) {
        Object.entries(params).forEach(([k, v]) => {
          text = text.replace(new RegExp(`\\{\\{${k}\\}\\}`, 'g'), String(v));
        });
      }
      return text;
    },
    [locale],
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used within I18nProvider');
  return ctx;
}
