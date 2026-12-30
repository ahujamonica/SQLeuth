export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        board: '#1B2733',
        board2: '#22313E',
        paper: '#E3EAE2',
        ink: '#17212B',
        string: '#D7263D',
        redtext: '#B81D32',
        match: '#2F9E6B',
        nullc: '#E0A100',
      },
      fontFamily: {
        head: ['"Bricolage Grotesque"', 'sans-serif'],
        body: ['"Instrument Sans"', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'monospace'],
      },
      borderRadius: { DEFAULT: '3px' },
    },
  },
  plugins: [],
};
