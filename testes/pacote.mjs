import test from 'node:test';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

test('worker, página e hashes dos arquivos públicos correspondem ao mesmo pacote', () => {
  execFileSync(process.execPath, [fileURLToPath(new URL('../ferramentas/versao.mjs', import.meta.url)), '--check']);
});
