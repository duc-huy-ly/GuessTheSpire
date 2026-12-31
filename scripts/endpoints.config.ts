import * as dotenv from 'dotenv';
dotenv.config({ path: new URL('../.env', import.meta.url) });
export default {
  spireCodexBaseApi: process.env['SPIRE_CODEX_BASE_API'] ?? 'https://spire-codex.com/api',
  apiKey: process.env['SPIRE_CODEX_API_KEY'] ?? ''
}
