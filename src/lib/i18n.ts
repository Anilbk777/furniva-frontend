import i18n from 'i18next'
import LanguageDetector from 'i18next-browser-languagedetector'
import { initReactI18next } from 'react-i18next'

import enCommon from 'src/locales/en/common.json'
import enAnalytics from 'src/locales/en/analytics.json'
import enAuth from 'src/locales/en/auth.json'
import enAttendance from 'src/locales/en/attendance.json'
import enCustomers from 'src/locales/en/customers.json'
import enDashboard from 'src/locales/en/dashboard.json'
import enEmployees from 'src/locales/en/employees.json'
import enErrors from 'src/locales/en/errors.json'
import enOrders from 'src/locales/en/orders.json'
import enOrganization from 'src/locales/en/organization.json'
import enParties from 'src/locales/en/parties.json'
import enPartyTransactions from 'src/locales/en/partyTransactions.json'
import enTasks from 'src/locales/en/tasks.json'
import enTransactions from 'src/locales/en/transactions.json'
import neCommon from 'src/locales/ne/common.json'
import neAnalytics from 'src/locales/ne/analytics.json'
import neAuth from 'src/locales/ne/auth.json'
import neAttendance from 'src/locales/ne/attendance.json'
import neCustomers from 'src/locales/ne/customers.json'
import neDashboard from 'src/locales/ne/dashboard.json'
import neEmployees from 'src/locales/ne/employees.json'
import neErrors from 'src/locales/ne/errors.json'
import neOrders from 'src/locales/ne/orders.json'
import neOrganization from 'src/locales/ne/organization.json'
import neParties from 'src/locales/ne/parties.json'
import nePartyTransactions from 'src/locales/ne/partyTransactions.json'
import neTasks from 'src/locales/ne/tasks.json'
import neTransactions from 'src/locales/ne/transactions.json'

export const resources = {
  en: {
    common: enCommon,
    analytics: enAnalytics,
    auth: enAuth,
    attendance: enAttendance,
    customers: enCustomers,
    dashboard: enDashboard,
    employees: enEmployees,
    errors: enErrors,
    orders: enOrders,
    organization: enOrganization,
    parties: enParties,
    partyTransactions: enPartyTransactions,
    tasks: enTasks,
    transactions: enTransactions,
  },
  ne: {
    common: neCommon,
    analytics: neAnalytics,
    auth: neAuth,
    attendance: neAttendance,
    customers: neCustomers,
    dashboard: neDashboard,
    employees: neEmployees,
    errors: neErrors,
    orders: neOrders,
    organization: neOrganization,
    parties: neParties,
    partyTransactions: nePartyTransactions,
    tasks: neTasks,
    transactions: neTransactions,
  },
} as const

export type AppResources = (typeof resources)['en']
export const supportedLanguages = ['en', 'ne'] as const
export type AppLanguage = (typeof supportedLanguages)[number]

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'common'
    resources: AppResources
  }
}

const detector = new LanguageDetector()

detector.addDetector({
  name: 'furnivaDefault',
  lookup() {
    const language = typeof navigator === 'undefined' ? '' : navigator.language.toLowerCase()
    return language.startsWith('ne') ? 'ne' : 'en'
  },
})

void i18n.use(detector).use(initReactI18next).init({
  resources,
  fallbackLng: 'en',
  ns: [
    'common',
    'analytics',
    'auth',
    'attendance',
    'customers',
    'dashboard',
    'employees',
    'errors',
    'orders',
    'organization',
    'parties',
    'partyTransactions',
    'tasks',
    'transactions',
  ],
  defaultNS: 'common',
  interpolation: { escapeValue: false },
  detection: {
    order: ['localStorage', 'furnivaDefault'],
    lookupLocalStorage: 'lang',
    caches: [],
  },
})

export function syncDocumentLanguage(): void {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = i18n.resolvedLanguage ?? 'en'
  }
}

syncDocumentLanguage()

export function translate(t: (key: never) => unknown, key: string): string {
  const normalizedKey = key.includes(':') ? key : key.replace(/^([^.]+)\./, '$1:')
  return String(t(normalizedKey as never))
}

export default i18n
