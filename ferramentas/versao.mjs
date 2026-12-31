// Gerar depois de qualquer alteração pública: node ferramentas/versao.mjs
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.chdir(fileURLToPath(new URL('../', import.meta.url)));
const ler = nome => readFileSync(nome, 'utf8');
const hash = dados => createHash('sha256').update(dados).digest('base64');
const versao = /const VERSAO = '[^']*';/;
const bloco = /\/\/ INÍCIO GERADO[\s\S]*?\/\/ FIM GERADO/;
const sw = ler('sw.js').replace(bloco, '// INÍCIO GERADO\n// FIM GERADO');
const pagina = ler('atualizacao.mjs').replace(versao, "const VERSAO = '';");
const arquivos = ['index.html', ...readdirSync('.').filter(n =>
  /\.(mjs|css|webmanifest|png|svg)$/.test(n) && !n.endsWith('.test.mjs')),
  ...readdirSync('fontes').filter(n => n.endsWith('.woff2')).map(n => 'fontes/' + n)].sort();
const pacote = Object.fromEntries(arquivos.map(n => [n === 'index.html' ? './' : n,
  hash(n === 'atualizacao.mjs' ? pagina : readFileSync(n))]));
const voz = ler('vozes.mjs').match(/voz-[\da-f]+\.bin/)[0];
const audio = { nome: voz, hash: hash(readFileSync(voz)) };
const id = createHash('sha256').update(JSON.stringify([sw, pacote, audio])).digest('hex').slice(0, 16);
const linha = "const VERSAO = '" + id + "';";
const final = pagina.replace(versao, linha);
pacote['atualizacao.mjs'] = hash(final);
const gerado = ['// INÍCIO GERADO', linha, 'const VOZ = ' + JSON.stringify(audio) + ';',
  'const PACOTE = ' + JSON.stringify(pacote, null, 2) + ';', '// FIM GERADO'].join('\n');
for (const [nome, dados] of [['atualizacao.mjs', final], ['sw.js', sw.replace(bloco, gerado)]]) {
  if (process.argv.includes('--check')) {
    if (ler(nome) !== dados) throw Error('Atualize o pacote com node ferramentas/versao.mjs');
  } else writeFileSync(nome, dados);
}
console.log(id);
