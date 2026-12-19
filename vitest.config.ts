import { defineConfig } from 'vitest/config';

// Los tests corren con la zona horaria del local (Argentina, UTC-3) para
// reproducir el bug de fechas que aparece después de las 21:00.
process.env.TZ = 'America/Argentina/Buenos_Aires';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
    env: { TZ: 'America/Argentina/Buenos_Aires' },
  },
});
