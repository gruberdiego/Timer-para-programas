export type Theme = {
  '--bg-primary': string;
  '--bg-secondary': string;
  '--bg-element': string;
  '--bg-list-container': string;
  '--text-primary': string;
  '--text-secondary': string;
  '--border-color': string;
  '--accent-color': string;
  '--accent-hover': string;
  '--accent-active-item': string;
  '--accent-active-border': string;
  '--reset-button-bg': string;
  '--reset-button-hover': string;
};

export type Themes = {
  [key: string]: Theme;
};

export const themes: Themes = {
  'dark-blue': {
    '--bg-primary': '#111827', // gray-900
    '--bg-secondary': '#1f2937', // gray-800
    '--bg-element': '#374151', // gray-700
    '--bg-list-container': '#111827', // gray-900
    '--text-primary': '#f3f4f6', // gray-100
    '--text-secondary': '#9ca3af', // gray-400
    '--border-color': '#4b5563', // gray-600
    '--accent-color': '#3b82f6', // blue-500
    '--accent-hover': '#2563eb', // blue-600
    '--accent-active-item': 'rgba(59, 130, 246, 0.25)',
    '--accent-active-border': '#3b82f6',
    '--reset-button-bg': '#4b5563', // gray-600
    '--reset-button-hover': '#6b7280', // gray-500
  },
  'light': {
    '--bg-primary': '#f3f4f6', // gray-100
    '--bg-secondary': '#ffffff', // white
    '--bg-element': '#f9fafb', // gray-50
    '--bg-list-container': '#f3f4f6', // gray-100
    '--text-primary': '#111827', // gray-900
    '--text-secondary': '#6b7280', // gray-500
    '--border-color': '#d1d5db', // gray-300
    '--accent-color': '#3b82f6',
    '--accent-hover': '#2563eb',
    '--accent-active-item': '#dbeafe', // blue-100
    '--accent-active-border': '#3b82f6',
    '--reset-button-bg': '#e5e7eb', // gray-200
    '--reset-button-hover': '#d1d5db', // gray-300
  },
  'forest': {
    '--bg-primary': '#1a2e29',
    '--bg-secondary': '#2d3b37',
    '--bg-element': '#23322d',
    '--bg-list-container': '#1a2e29',
    '--text-primary': '#d8e4e1',
    '--text-secondary': '#a0b1ab',
    '--border-color': '#4a5c57',
    '--accent-color': '#34d399', // emerald-400
    '--accent-hover': '#10b981', // emerald-500
    '--accent-active-item': 'rgba(52, 211, 153, 0.25)',
    '--accent-active-border': '#34d399',
    '--reset-button-bg': '#4a5c57',
    '--reset-button-hover': '#6b827c',
  },
  'sunset': {
      '--bg-primary': '#2c1e33',
      '--bg-secondary': '#422c4a',
      '--bg-element': '#35243d',
      '--bg-list-container': '#2c1e33',
      '--text-primary': '#f5e8ff',
      '--text-secondary': '#d1b9e0',
      '--border-color': '#60446b',
      '--accent-color': '#f97316', // orange-500
      '--accent-hover': '#ea580c', // orange-600
      '--accent-active-item': 'rgba(249, 115, 22, 0.25)',
      '--accent-active-border': '#f97316',
      '--reset-button-bg': '#60446b',
      '--reset-button-hover': '#7e5a8c',
  }
};