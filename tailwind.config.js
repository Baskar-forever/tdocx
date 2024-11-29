module.exports = {
  content: ['./src/**/*.{html,js,jsx,ts,tsx}'], // Add your file paths
  theme: {
    extend: {
      animation: {
        'fire-pulse': 'fire-pulse 5s infinite',
      },
      keyframes: {
        'fire-pulse': {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.6' },
          '50%': { transform: 'scale(1.2)', opacity: '0.4' },
        },
      },
    },
  },
  plugins: [],
};
