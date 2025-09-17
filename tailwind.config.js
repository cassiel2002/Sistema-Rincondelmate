/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        // Paleta original inspirada en la cultura del mate argentino
        mate: {
          50: '#FFF8DC',   // Crema muy claro
          100: '#F5E6D3',  // Crema cálido
          200: '#E6D2B7',  // Beige claro
          300: '#D2B48C',  // Tan
          400: '#CD853F',  // Perú
          500: '#D2691E',  // Chocolate claro
          600: '#B8860B',  // Dark goldenrod
          700: '#A0522D',  // Sienna
          800: '#8B4513',  // Saddle brown
          900: '#654321'   // Dark brown
        },
        yerba: {
          50: '#F0F8F0',   // Verde muy suave
          100: '#E0F0E0',  // Verde claro suave
          200: '#C8E6C8',  // Verde claro
          300: '#A8D8A8',  // Verde medio claro
          400: '#4A7C59',  // Verde oscuro suave (reemplaza el brillante)
          500: '#2D5016',  // Verde bosque oscuro (reemplaza lime green)
          600: '#1B4332',  // Verde muy oscuro
          700: '#081C15',  // Verde profundo
          800: '#052E16',  // Verde muy profundo
          900: '#14532D'   // Verde oscuro final
        },
        // Colores de acento actualizados
        accent: {
          warm: '#D2691E',    // Chocolate
          cool: '#2D5016',    // Verde oscuro suave
          success: '#1B4332', // Verde muy oscuro
          warning: '#F59E0B', // Amber
          error: '#EF4444',   // Red
          info: '#06B6D4'     // Cyan
        }
      },
      backgroundImage: {
        'client-bg': "url('https://i.ibb.co/mC3Tf4tW/rincon-del-mate-animado.jpg')",
        'admin-bg': "url('https://i.ibb.co/4994rwK/rincon-mate-animado-2.jpg')"
      },
      fontFamily: {
        'sans': ['Inter', 'system-ui', 'sans-serif'],
        'display': ['Poppins', 'system-ui', 'sans-serif']
      },
      animation: {
        'fade-in': 'fadeIn 0.6s cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-up': 'slideUp 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-down': 'slideDown 0.5s cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-left': 'slideLeft 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        'slide-right': 'slideRight 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        'scale-in': 'scaleIn 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
        'bounce-gentle': 'bounceGentle 0.6s cubic-bezier(0.68, -0.55, 0.265, 1.55)',
        'float': 'float 3s ease-in-out infinite',
        'pulse-soft': 'pulseSoft 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'spin-slow': 'spin 3s linear infinite',
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'bounce-slow': 'bounce 2s infinite'
      },
      transitionProperty: {
        'height': 'height',
        'spacing': 'margin, padding',
        'transform': 'transform',
        'opacity': 'opacity'
      }
    },
  },
  plugins: [],
};