/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        white: '#FFFFFF',
        'off-white': '#FAFAFA',
        black: '#0B0B0D',
        ink: '#17171B',
        purple: {
          DEFAULT: '#B100CD',
          50: '#FDF2FF',
          100: '#FAE6FE',
          200: '#F4CCFD',
          300: '#EB9DFB',
          400: '#DE63F6',
          500: '#C924E8',
          600: '#B100CD',
          700: '#8C00A3',
          800: '#6F0082',
          900: '#580067',
          950: '#3B0047',
        },
        'purple-dark': '#8C00A3',
        'purple-tint': '#F3EEFF',
        hairline: '#E9E9EC',
      },
      fontFamily: {
        sans: ['Gilroy', 'Inter', 'sans-serif'],
        display: ['Gilroy', 'sans-serif'],
        body: ['Gilroy', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}

