// /** @type {import('tailwindcss').Config} */
// module.exports = {
//   content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
//   theme: {
//     extend: {
//       colors: {
//         night: '#0B1220',
//         panel: '#121A2B',
//         panel2: '#182238',
//         mist: '#263353',
//         ink: '#EDEFF5',
//         muted: '#8891A7',
//         gold: '#F2B84B',
//         storm: '#7C6FF0',
//         teal: '#34D8B8',
//         rose: '#EF6B6B',
//       },
//       fontFamily: {
//         display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
//         body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
//         mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
//       },
//       boxShadow: {
//         glow: '0 0 40px -10px rgba(242, 184, 75, 0.35)',
//         card: '0 8px 30px -12px rgba(0,0,0,0.5)',
//       },
//       backgroundImage: {
//         dusk: 'radial-gradient(120% 120% at 10% 0%, #1A2740 0%, #0B1220 60%)',
//       },
//       keyframes: {
//         pulseGlow: {
//           '0%, 100%': { opacity: 0.55 },
//           '50%': { opacity: 1 },
//         },
//         toastIn: {
//           '0%': { transform: 'translateY(8px)', opacity: 0 },
//           '100%': { transform: 'translateY(0)', opacity: 1 },
//         },
//         modalIn: {
//           '0%': { transform: 'scale(0.96)', opacity: 0 },
//           '100%': { transform: 'scale(1)', opacity: 1 },
//         },
//       },
//       animation: {
//         pulseGlow: 'pulseGlow 3s ease-in-out infinite',
//         toastIn: 'toastIn 0.2s ease-out',
//         modalIn: 'modalIn 0.15s ease-out',
//       },
//     },
//   },
//   plugins: [],
// };








/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        night: 'var(--color-night)',
        panel: 'var(--color-panel)',
        panel2: 'var(--color-panel2)',
        mist: 'var(--color-mist)',
        ink: 'var(--color-ink)',
        muted: 'var(--color-muted)',
        gold: 'var(--color-gold)',
        storm: 'var(--color-storm)',
        teal: 'var(--color-teal)',
        rose: 'var(--color-rose)',
      },
      fontFamily: {
        display: ['Sora', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 40px -10px rgba(242, 184, 75, 0.35)',
        card: '0 8px 30px -12px rgba(0,0,0,0.5)',
      },
      backgroundImage: {
        dusk: 'radial-gradient(120% 120% at 10% 0%, var(--color-dusk-from) 0%, var(--color-dusk-to) 60%)',
      },
      keyframes: {
        pulseGlow: {
          '0%, 100%': { opacity: 0.55 },
          '50%': { opacity: 1 },
        },
        toastIn: {
          '0%': { transform: 'translateY(8px)', opacity: 0 },
          '100%': { transform: 'translateY(0)', opacity: 1 },
        },
        modalIn: {
          '0%': { transform: 'scale(0.96)', opacity: 0 },
          '100%': { transform: 'scale(1)', opacity: 1 },
        },
      },
      animation: {
        pulseGlow: 'pulseGlow 3s ease-in-out infinite',
        toastIn: 'toastIn 0.2s ease-out',
        modalIn: 'modalIn 0.15s ease-out',
      },
    },
  },
  plugins: [],
};