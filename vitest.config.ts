import { getViteConfig } from 'astro/config';
export default getViteConfig({ test: { include: ['tests/content/**/*.test.ts'] } } as never);
