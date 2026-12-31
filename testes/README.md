## Como reproduzir

Usar Node 22, Playwright 1.66.1 e axe-core 4.14.1. Manter as dependências em pasta separada. A suíte padrão de jogos pode ser ignorada pelo executor se Playwright estiver ausente. Confira o total de ignorados. Todos os cenários usam dados sintéticos, servidor de loopback e perfis de navegador temporários.

Exemplo em PowerShell 7, na raiz deste repositório, com uma pasta de QA externa e vazia ou dedicada ao Fôlego. Para o ensaio real de atualização, use a árvore exportada de `24b12b1`, sem substituir arquivos da branch em teste.

```powershell
$qa = Join-Path (Split-Path $PWD.Path) 'qa-folego'
New-Item -ItemType Directory -Force -Path $qa | Out-Null
npm install --prefix $qa --ignore-scripts --no-save --no-package-lock playwright@1.66.1 axe-core@4.14.1
$env:NODE_PATH = Join-Path $qa 'node_modules'
$env:CHROME = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
$env:CHROMIUM = $env:CHROME
$env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $qa 'motores'
node "$qa/node_modules/playwright/cli.js" install firefox webkit
$env:BASELINE = Join-Path $qa 'base24'
git archive --format=zip --output="$qa/base.zip" 24b12b1
Expand-Archive -LiteralPath "$qa/base.zip" -DestinationPath $env:BASELINE
$env:CAPTURAS = Join-Path $qa 'evidencias'
node --test apoio.test.mjs jogos.test.mjs testes/*.mjs
node testes/jornada.cjs
foreach ($motor in 'chromium','firefox','webkit') {
  $env:MOTOR = $motor
  node testes/fluxos.cjs
  if ($LASTEXITCODE -ne 0) {throw $motor}
}
node testes/medir.cjs antes
node testes/medir.cjs depois
```

- `integridade.mjs`, `resiliencia.mjs` e `condutor.mjs` cobrem datas, ausência de relato, mistura, treino, falhas, perfil, segurança e recomendação.
- `jornada.cjs` verifica atualização sem recarga, espera do worker, fechamento, persistência, encaminhamentos, navegação offline dos jogos e imagem do Pix. Sem BASELINE, simula uma mudança na chave de cache da própria versão. Não chamar essa simulação de migração real.
- `fluxos.cjs` percorre entrada, plano para hoje, retorno, correções, perfis, exclusão, restrições e SOS offline. WebKit no Windows não substitui Safari em iPhone.
- `medir.cjs` produz capturas e amostras do tempo da ação programática até a saída da chegada e o próximo quadro. Usa movimento reduzido, sem instalação e com exceção local de CSP para instrumentar axe. Os outros ensaios usam a política normal do site. A auditoria percorre regras WCAG 2.0/2.1 A e AA selecionadas por tags. Violações automáticas ou sua ausência não medem compreensão.
- Para inspecionar a prévia em qualquer clone, sirva uma pasta contendo apenas os arquivos públicos de raiz e `fontes` em localhost, com MIME JavaScript para `.mjs`. Neste ambiente há um servidor local documentado no [relatório](../docs/RELATORIO-INTEGRIDADE.md). Não exponha a pasta `.git`. Antes de uma futura entrega, gerar uma versão de cache diferente sempre que mudar o pacote ou o worker e repetir a atualização a partir da produção real.

### Verificações desta entrega

- `conclusao.mjs` compara perfis, dias, preços, exclusões antigas, preferências, notas iniciais, índice de áudio, duração dos FLAC e o [roteiro complementar](../docs/NARRACOES-COMPLEMENTARES.md). O [manifesto](rajada.json) traz os limites dos cortes no WAV original em milissegundos. O fim é exclusivo. Cada SHA-256 de PCM corresponde a amostras sem cabeçalho, mono, 24 kHz, 16 bits com sinal em ordem little-endian. A gravação bruta permanece com seu proprietário.
- `fluxos.cjs` também verifica as fontes de força, a ativação explícita de lembrete, o ensaio, as notas zero e dez, a edição de dias com uso combinado, o modo sem registro e a recuperação sem sobrescrita.
- A jornada confere offline o PCM dos 15 trechos da Rajada e dos [20 complementares](complementares.json). Para testar apenas a atualização do áudio e a reprodução da orientação de segurança, aponte `BASELINE` para a árvore exportada de `4e194a0` e execute `node testes/jornada.cjs` com `SOMENTE_VOZ=1`. Com a mesma variável e `MOTOR=chromium`, `node testes/fluxos.cjs` verifica as 19 outras falas acionadas nas telas. Desative `SOMENTE_VOZ` para a jornada completa. Para observar o início dos trechos via Web Audio durante os três minutos, execute também os comandos abaixo após preparar o ambiente anterior. Cada passagem usa uma sessão isolada. O teste mede a diferença em relação ao primeiro trecho e confere a ordem, o texto e a duração. Não mede a latência acústica do aparelho.

```powershell
$env:RAJADA = '1'
foreach ($toque in '0','1') {
  $env:TOQUE = $toque
  node testes/jornada.cjs
  if ($LASTEXITCODE -ne 0) {throw 'Falha na Rajada'}
}
Remove-Item Env:RAJADA, Env:TOQUE
```

### Atualização segura do PWA

Depois de editar os arquivos públicos, rode `node ferramentas/versao.mjs` e `node ferramentas/versao.mjs --check`. O teste `pacote.mjs` confere a correspondência na suíte Node. Com o mesmo ambiente externo Playwright e Chromium, rode também `node testes/atualizacao.cjs`. Ele cria uma segunda versão em pasta temporária e simula falhas sem tocar no perfil real. Para regressão, rode `testes/jornada.cjs` duas vezes, com BASELINE apontando para árvores separadas de `24b12b1` e `16c767b`. Consulte [as proteções, limites e evidências](../docs/ATUALIZACAO-PWA.md).
