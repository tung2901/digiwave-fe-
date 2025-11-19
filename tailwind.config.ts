import type { Config } from 'tailwindcss'

const config = {
  darkMode: ['class'],
  content: [
    './pages/**/*.{ts,tsx}',
    './components/**/*.{ts,tsx}',
    './app/**/*.{ts,tsx}',
    './src/**/*.{ts,tsx}'
  ],
  prefix: '',
  theme: {
    extend: {
      keyframes: {
        'accordion-down': {
          from: { height: '0' },
          to: { height: 'var(--radix-accordion-content-height)' }
        },
        'accordion-up': {
          from: { height: 'var(--radix-accordion-content-height)' },
          to: { height: '0' }
        }
      },
      animation: {
        'accordion-down': 'accordion-down 0.2s ease-out',
        'accordion-up': 'accordion-up 0.2s ease-out'
      },
      backgroundImage: {
        'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
        'gradient-conic':
          'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))'
      },
      colors: {
        primary: {
          DEFAULT: '#2970ff',
          25: '#f5f8ff',
          50: '#eff4ff',
          100: '#d1e0ff',
          200: '#b2ccff',
          300: '#84adff',
          400: '#528bff',
          500: '#2970ff',
          600: '#155eff',
          700: '#004eeb',
          800: '#0040c1',
          900: '#00359e',
          950: '#002266'
        },
        error: {
          25: '#fffbfa',
          50: '#fef3f2',
          100: '#fee4e2',
          200: '#fecdca',
          300: '#fda29b',
          400: '#f97066',
          500: '#f04438',
          600: '#d92d20',
          700: '#b42318',
          800: '#912018',
          900: '#7a271a',
          950: '#55160c'
        },
        warning: {
          25: '#fffcf5',
          50: '#fffaeb',
          100: '#fef0c7',
          200: '#fedf89',
          300: '#fec84b',
          400: '#fdb022',
          500: '#f79009',
          600: '#dc6803',
          700: '#b54708',
          800: '#93370d',
          900: '#7a2e0e',
          950: '#4e1d09'
        },
        gray: {
          100: '#19191A',
          90: '#323233',
          80: '#4B4B4D',
          70: '#646466',
          60: '#7D7D80',
          50: '#969699',
          40: '#AFAFB2',
          30: '#C8C8CC',
          20: '#E1E2E5',
          10: '#f2f2f2',
          5: '#fafafa',
          0: '#FFFFFF'
        },
        blue: {
          100: '#000733',
          90: '#000E66',
          80: '#132180',
          70: '#2F3D99',
          60: '#404FB2',
          50: '#5A69CC',
          40: '#7988E9',
          30: '#9DA9F6',
          20: '#C2CAFF',
          10: '#E0E4FF',
          5: '#F0F2FF',
          0: '#FAFBFE'
        },
        red: {
          100: '#D93E2D'
        }
      },
      fontSize: {
        display2Xl: ['72px', { lineHeight: '90px' }],
        displayXl: ['60px', { lineHeight: '42px' }],
        displayLg: ['48px', { lineHeight: '60px' }],
        displayMd: ['36px', { lineHeight: '44px' }],
        displaySm: ['30px', { lineHeight: '38px' }],
        displayXs: ['24px', { lineHeight: '32px' }],
        xl: ['20px', { lineHeight: '30px' }],
        lg: ['18px', { lineHeight: '28px' }],
        md: ['16px', { lineHeight: '24px' }],
        sm: ['14px', { lineHeight: '20px' }],
        xs: ['12px', { lineHeight: '16px' }],
        '2xs': ['10px', { lineHeight: '12px' }]
      },
      boxShadow: {
        'shadow-xs': '0px 1px 2px 0px rgba(16, 24, 41, 0.05)',
        'shadow-sm':
          '0px 1px 3px 0px rgba(16, 24, 41, 0.1), 0px 1px 2px 0px rgba(16, 24, 41, 0.05)',
        'shadow-md':
          '0px 4px 8px -2px rgba(16, 24, 41, 0.1), 0px 2px 4px -2px rgba(0, 0, 0, 0.06)',
        'shadow-lg':
          '0px 12px 16px -4px rgba(16, 24, 41, 0.08), 0px 4px 6px -2px rgba(0, 0, 0, 0.03)',
        'shadow-xl': '0px 24px 48px -12px rgba(16, 24, 41, 0.18)',
        'shadow-2xl': '0px 28px 56px -12px rgba(16, 24, 41, 0.18)',
        'shadow-3xl': '0px 32px 64px -12px rgba(16, 24, 41, 0.14)'
      }
    }
  },
  plugins: [require('tailwindcss-animate'), require('daisyui')]
} satisfies Config

export default config
