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
