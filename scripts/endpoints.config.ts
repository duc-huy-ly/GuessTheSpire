import * as dotenv from 'dotenv';
dotenv.config();

export default {
  spireCodexBaseApi: process.env['SPIRE_CODEX_BASE_API'] ?? '',
  apiKey: process.env['SPIRE_CODEX_API_KEY'] ?? ''
}
