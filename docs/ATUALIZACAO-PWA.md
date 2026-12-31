# Atualização segura do Fôlego

A base é a versão visual `16c767bc2637e8680b8c305140d276154cf0c450`. Esta mudança não publica o site. Não há servidor de atualização, telemetria, pacote de terceiros no app nem mudança no formato dos dados.

## O que a pessoa verá

Na abertura, na volta à página visível, ao restaurar a página pelo histórico e na reconexão, o navegador procura outra versão do worker. O aviso só aparece depois da instalação do pacote, em Início, Hoje, Mochila ou Mais. Ele fica dentro da página, sem cobrir o SOS. **Mais tarde** silencia a versão nessa aba, inclusive após recarga quando há armazenamento de sessão. Em **Mais → Atualizações → Verificar atualizações**, é possível retomar o aviso ou tentar de novo.

**Atualizar agora** exige que a janela esteja visível, que não haja nenhuma outra janela do Fôlego no mesmo escopo e que a página confirme a solicitação. A tela, a rota, dados pendentes, o rascunho da parada, importações, narração e campos de edição são conferidos novamente antes da recarga. Uma interação nova cancela a recarga, sem bloquear o acesso ao SOS. Outra aba, inclusive desconhecida, antiga, suspensa ou ocupada, impede a troca manual. Termine a atividade nela e feche-a quando puder. Nenhum comando manda navegar outras janelas.

## Primeira migração

As páginas antigas não contêm o novo botão. Um worker novo não consegue acrescentá-lo ao JavaScript já aberto. Com conexão, o navegador precisa primeiro descobrir e instalar a atualização. Depois de terminar as atividades e guardar as alterações, feche todas as abas e janelas do Fôlego, incluindo o app instalado, e abra de novo. Se o navegador ainda não teve tempo de baixar o pacote, repita esse ciclo com internet. Não limpe os dados, não desinstale o app e não interrompa uma atividade.

O worker de `24b12b1` continha ativação imediata durante a instalação dele próprio. O de `16c767b` já aguardava o fechamento. A instalação da nova versão não força nenhum dos dois a navegar. O navegador pode ativar normalmente um pacote preparado depois que o último cliente controlado sair, inclusive após **Mais tarde**. Não se promete uma data de chegada nem atualização em segundo plano com o app fechado.

## Proteções e limites

- O gerador inclui o código do worker, a página, módulos, estilos, imagens, fontes, manifesto e a referência ao banco vocal no identificador do pacote. O worker usa um cache por versão. Faz a instalação com integridade SHA-256, sem cache HTTP ou redirecionamento, e relê os bytes em Cache Storage. Uma falha rejeita a instalação. O pacote ativo não é sobrescrito.
- O cache `folego-voz` fica separado. Se já havia voz, a versão correspondente ao índice novo precisa estar íntegra antes da troca. A primeira visita conserva o comportamento de economia de dados. Bancos vocais, caches legados e caches de outros produtos ficam fora da limpeza.
- Na troca manual, o worker em espera confere de novo o pacote e tenta reparar uma candidata incompleta. Consulta as janelas antes e depois da confirmação por canal dedicado. Somente o pedido ainda válido pode chamar `skipWaiting()`. A única recarga depende do controle efetivo e do estado `activated`. A confirmação de sucesso só é exibida se, na nova página, o código e o controlador corresponderem ao identificador esperado. Não há recarga em resposta a um simples evento de mudança de controlador.
- Abrir uma janela e ativar um worker não são operações atômicas. Por isso, o worker associa os documentos que restam na ativação aos pacotes anteriores por identificador de cliente. As novas navegações usam o novo pacote. Conserva-se a versão anterior e as ainda vinculadas. A limpeza alcança somente nomes de versão do novo mecanismo. O cache de controle registra identificadores técnicos e versões, sem dados pessoais do app. Se o próprio sistema remover o armazenamento de origem, nenhum código local pode assegurar recuperação offline.
- O atualizador não escreve no `localStorage`. Em `sessionStorage`, usa apenas `folego.pwa.adiada` e `folego.pwa.recibo`. Não altera cópias em arquivo, jogos, protocolo de apoio, armazenamento clínico, cálculos nem gravações. A política de segurança e os atalhos do manifesto permanecem inalterados.

## Preparação de cada entrega

Na raiz, depois de concluir **todas** as alterações públicas, execute os comandos abaixo. O gerador usa apenas módulos nativos do Node. Inclua juntos os arquivos públicos, `atualizacao.mjs` e `sw.js` gerados. Mantenha os mesmos bytes, inclusive finais de linha, entre a geração e a hospedagem. Não substitua partes isoladas em produção.

```sh
node ferramentas/versao.mjs
node ferramentas/versao.mjs --check
node --test apoio.test.mjs jogos.test.mjs testes/*.mjs
node testes/atualizacao.cjs
```

A suíte Node também executa a conferência em `testes/pacote.mjs`. Ela falha se algum arquivo público ficar fora de sincronia. O ensaio de navegador usa o Playwright externo já usado pelo projeto. Veja [as instruções de QA](../testes/README.md) para as demais suítes.

## Evidências em ambiente local

Node 24.24.0, Playwright 1.62.1 e Chromium Headless Shell 158.0.8127.0, perfis descartáveis, dados sintéticos e servidor de loopback. A suíte específica usa o caminho `/folego/`, a CSP real e duas versões geradas separadamente, com mudança verificável no CSS. A versão pública foi usada apenas como referência.

| Ensaio | Resultado observado |
| --- | --- |
| Suíte Node | 22 aprovados, sem falhas, cancelamentos ou testes ignorados, incluindo a verificação do pacote |
| `jornada.cjs` com `24b12b1` | SOS sem recarga, ativação ao fechar, voz de `640c699dad` para `bc8388e920`, PCM de 35 trechos verificado offline, registro e 15 jogos |
| `jornada.cjs` com `16c767b` | Mesmo percurso, mantendo o banco `bc8388e920` e os 35 trechos offline |
| `atualizacao.cjs` | Rede interrompida e CSS divergente rejeitados. Reconexão com formulário editado, adiamento, verificação manual, veto por outra aba em SOS ou edição e por narração. Cache candidato incompleto, recuperação, uma recarga confirmada, armazenamento local idêntico e nova abertura offline |
| Corrida na confirmação | O SOS aberto no instante da resposta continuou no documento e no CSS anteriores. Uma nova janela offline utilizou o CSS novo |
| `fluxos.cjs` | Entrada, histórico, perfil, preferências, lembretes, plano, cópia, restauração, exclusão em duas abas e SOS offline |
| `visual.cjs` | Sete configurações de tela de 320 a 1366 px, inclusive 135%, sem falhas na suíte. Gestos, teclado, jogos e suspensão aprovados |
| PWA | CDP não reportou erros de instalabilidade. O teste simulou `navigator.standalone` e o evento de retorno à visibilidade. A desconexão e a reconexão usaram o modo offline do contexto Chromium |

A árvore pública de `24b12b1a41bf4896a25e995a654b76b96194acd1` foi recomposta a partir da comparação de commits e dos arquivos alterados, verificados pelos hashes dos blobs do GitHub. A base visual veio de um arquivo Git da ponta acima. A versão para o ensaio seguinte é gerada em diretório temporário.

O Chromium disponível não oferece o comando CDP `PWA.install`. Não foram ensaiados uma instalação física, Safari/iOS, Android, navegador em segundo plano no sistema operacional ou entrega da branch pelo CDN de produção. Antes da publicação, convém repetir em aparelho com PWA instalado, voltar ao app pelo seletor de tarefas, atualizar durante um SOS em outra janela e comprovar a abertura offline e a voz após fechar e reabrir o app.
