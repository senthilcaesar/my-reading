import { extendTheme } from '@chakra-ui/react';

const config = {
  initialColorMode: 'dark',
  useSystemColorMode: false,
};

const theme = extendTheme({
  config,
  fonts: {
    heading: `'Poppins', Arial, sans-serif`,
    body: `'Lora', Georgia, serif`,
  },
  semanticTokens: {
    colors: {
      bg: {
        default: '#faf9f5',
        _dark: '#303446',
      },
      surface: {
        default: '#e8e6dc',
        _dark: '#414559',
      },
      surfaceHover: {
        default: '#d4d1c4',
        _dark: '#51576d',
      },
      searchInputBg: {
        default: '#fffdf5',
        _dark: '#f8fafc',
      },
      searchInputText: {
        default: '#141413',
        _dark: '#141413',
      },
      searchInputPlaceholder: {
        default: '#5c5c56',
        _dark: '#5c5c56',
      },
      searchInputFocusBorder: {
        default: '#e6e1d6',
        _dark: '#e5e7eb',
      },
      searchInputFocusHalo: {
        default: '#ffffff',
        _dark: '#ffffff',
      },
      // Single-hue bar colour for the "View as table" chart. Checked with the dataviz
      // skill's validator against this app's own surfaces (#fcf8e8 / #050507); the
      // accentPrimary steps fail it (amber too gray, cyan too light).
      chartBar: {
        default: '#b0701a',
        _dark: '#1597a8',
      },
      // "Recommended by" card in the detail drawer: soft dusty blue, the
      // complement of the drawer's orange accents.
      recBg: {
        default: 'rgba(70,110,170,0.10)',
        _dark: 'rgba(120,160,225,0.12)',
      },
      recBorder: {
        default: 'rgba(70,110,170,0.28)',
        _dark: 'rgba(120,160,225,0.3)',
      },
      // Header row of the "View as table" dataframe (opaque: it's sticky).
      tableHeadBg: {
        default: '#ede3c6',
        _dark: '#16161f',
      },
      // Body of the "View as table" dataframe: white rows striped with light gray
      // (opaque, so the sticky row-index column can take the row's colour).
      tableBg: {
        default: '#ffffff',
        _dark: '#050507',
      },
      tableRowAlt: {
        default: '#f4f4f5',
        _dark: '#0c0c10',
      },
      tableRowHover: {
        default: '#e8e8ea',
        _dark: '#16161c',
      },
      tableBorder: {
        default: '#e2e2e5',
        _dark: 'rgba(255,255,255,0.1)',
      },
      noteBg: {
        default: '#fdf6d8',
        _dark: 'rgba(240,210,100,0.14)',
      },
      noteBorder: {
        default: '#ecdca0',
        _dark: 'rgba(240,210,100,0.35)',
      },
      noteIcon: {
        default: '#a1862a',
        _dark: '#e5c890',
      },
      tagBg: {
        default: '#fffdf5',
        _dark: '#414559',
      },
      tagTwine: {
        default: '#8a7a64',
        _dark: '#a5adce',
      },
      borderPrimary: {
        default: '#b0aea5',
        _dark: '#626880',
      },
      textPrimary: {
        default: '#141413',
        _dark: '#c6d0f5',
      },
      textSecondary: {
        default: '#5c5c56',
        _dark: '#a5adce',
      },
      accentPrimary: {
        default: '#d97757',
        _dark: '#ef9f76',
      },
      accentSecondary: {
        default: '#6a9bcc',
        _dark: '#8caaee',
      },
      accentMagenta: {
        default: '#788c5d',
        _dark: '#a6d189',
      },
      // Cited papers in BookDetailDrawer: title runs crimson → purple,
      // the "(RL)" label is italic blue (publication-list style).
      paperTitleFrom: {
        default: '#c8102e',
        _dark: '#ff7a8a',
      },
      paperTitleTo: {
        default: '#6f2dbd',
        _dark: '#c3a1ff',
      },
      paperLabel: {
        default: '#1f4fd1',
        _dark: '#8caaee',
      },
      // Faint lavender box around the drawer's "Papers cited in the book" list.
      papersBg: {
        default: '#f8f5fc',
        _dark: 'rgba(195,161,255,0.06)',
      },
      papersBorder: {
        default: '#e6ddf3',
        _dark: 'rgba(195,161,255,0.2)',
      },
      // Faint sage box around the drawer's "Read next" list.
      nextReadsBg: {
        default: '#f3f7ef',
        _dark: 'rgba(166,209,137,0.06)',
      },
      nextReadsBorder: {
        default: '#dbe5d0',
        _dark: 'rgba(166,209,137,0.2)',
      },
      // Signpost in ReadingBenefitsDrawer: one soft paint per plank (signPlank.1 …
      // signPlank.10, each at least 4.5:1 against signText in its mode), the nails, the
      // dark lettering, and the pole.
      signPlank: {
        1: { default: '#e3b5ab', _dark: '#b59088' }, // dusty rose
        2: { default: '#b9cfae', _dark: '#94a58b' }, // sage
        3: { default: '#b4c2dd', _dark: '#909bb0' }, // periwinkle
        4: { default: '#f0dc96', _dark: '#c0b078' }, // yellow
        5: { default: '#cdb6d0', _dark: '#a491a6' }, // lavender
        6: { default: '#a8d3d6', _dark: '#86a8ab' }, // sea blue
        7: { default: '#f2c193', _dark: '#c19a75' }, // orange
        8: { default: '#c3c9d1', _dark: '#9ca0a7' }, // slate
        9: { default: '#c8e2a8', _dark: '#a0b486' }, // light green
        10: { default: '#d6bc9c', _dark: '#ab967c' }, // tan
      },
      // Stone block the post stands in: a cool slate grey, set against the warm brown pole.
      signBase: {
        default: '#7c8791',
        _dark: '#4b545c',
      },
      // Barely-there edge round each plank.
      signPlankBorder: {
        default: 'rgba(58,44,30,0.2)',
        _dark: 'rgba(255,255,255,0.14)',
      },
      signWoodEdge: {
        default: '#6f4628',
        _dark: '#3f2a1b',
      },
      signText: {
        default: '#3a2c1e',
        _dark: '#2a1f14',
      },
      signPole: {
        default: '#6b4a2f',
        _dark: '#4a3427',
      },
      accentGreen: {
        default: '#1c4c36',
        _dark: '#266144',
      },
      accentGreenHover: {
        default: '#143827',
        _dark: '#1e4f37',
      },
      // Gradient fills for the Shuffle (clay/copper) and Ask (sage) buttons.
      // Used via `bg`, which sets the `background` shorthand, so gradients work.
      shuffleBg: {
        default: 'linear-gradient(135deg, #f3d9cb 0%, #ebc3ad 100%)',
        _dark: 'linear-gradient(135deg, #8c5c4a 0%, #6f4a45 100%)',
      },
      shuffleBgHover: {
        default: 'linear-gradient(135deg, #efcdb9 0%, #e4b195 100%)',
        _dark: 'linear-gradient(135deg, #9c6852 0%, #7b524b 100%)',
      },
      shuffleBorder: {
        default: '#d9a185',
        _dark: 'rgba(239,159,118,0.5)',
      },
      shuffleText: {
        default: '#8a3f22',
        _dark: '#fde7da',
      },
      askBg: {
        default: 'linear-gradient(135deg, #dde8d6 0%, #c9dabf 100%)',
        _dark: 'linear-gradient(135deg, #4f6e52 0%, #3d5a48 100%)',
      },
      askBgHover: {
        default: 'linear-gradient(135deg, #d2e0c9 0%, #bccfb1 100%)',
        _dark: 'linear-gradient(135deg, #5a7c5d 0%, #466652 100%)',
      },
      askBorder: {
        default: '#9ab890',
        _dark: 'rgba(166,209,137,0.5)',
      },
      askText: {
        default: '#1c4c36',
        _dark: '#e6f4da',
      },
    }
  },
  styles: {
    global: {
      body: {
        bg: 'bg',
        color: 'textPrimary',
        transition: 'background-color 0.6s ease, color 0.6s ease',
      },
      '::view-transition-old(root)': {
        animation: 'theme-fade-out 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
      },
      '::view-transition-new(root)': {
        animation: 'theme-fade-in 0.55s cubic-bezier(0.22, 1, 0.36, 1) both',
        mixBlendMode: 'normal',
      },
      '@keyframes theme-fade-out': {
        from: { opacity: 1, transform: 'scale(1)' },
        to: { opacity: 0, transform: 'scale(0.995)' },
      },
      '@keyframes theme-fade-in': {
        from: { opacity: 0, transform: 'scale(1.005)' },
        to: { opacity: 1, transform: 'scale(1)' },
      },
      '@media (prefers-reduced-motion: reduce)': {
        '::view-transition-old(root), ::view-transition-new(root)': {
          animationDuration: '0.01ms',
        },
      },
    },
  },
});

export default theme;
