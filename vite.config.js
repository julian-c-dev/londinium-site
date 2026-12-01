import { defineConfig } from 'vite';
import { contenidoPlugin } from './tools/contenido.js';

// Los textos de la web están en contenido/*.md; el plugin los mete en la página al servirla y al compilar.
export default defineConfig({
  plugins: [contenidoPlugin(new URL('./contenido', import.meta.url).pathname.replace(/^\/(\w:)/, '$1'))],
});
