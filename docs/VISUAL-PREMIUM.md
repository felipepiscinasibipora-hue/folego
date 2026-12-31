# Fôlego · O refúgio vivo

A referência é [27fef93](https://github.com/universomuriqui/folego/commit/27fef932943faf72ca144135c6110b0ca852cb62). A versão visual vive em `codex/visual-premium`. As comparações abaixo mostram a aplicação em execução no Edge, em janela de 390 × 844 pixels, com dados de demonstração. Foram usados os mesmos caminhos, a mesma faixa de luz da tarde e os mesmos intervalos de espera. O movimento do vento, a fase da respiração e a distribuição das peças variam.

## A experiência

Na entrada, a folha dourada, a corrente de ar e o rio formam uma linha visual até a ação principal. Na Rajada, o desenho se inclina com o movimento, muda de volume e responde ao encontro com as luzes. O traço é uma metáfora. Ele não representa uma medida da intensidade da vontade.

| Antes | Depois |
| --- | --- |
| ![Entrada funcional](visual/antes-inicio.jpg) | ![Entrada com rio e encostas](visual/depois-inicio.jpg) |
| ![Rajada funcional](visual/antes-rajada.jpg) | ![Folha nervurada e corrente de luz](visual/depois-rajada.jpg) |
| ![SOS funcional](visual/antes-socorro.jpg) | ![Flor do SOS e escala opcional](visual/depois-socorro.jpg) |

O SOS continua disponível com um toque. A flor acompanha a respiração. Os números da intensidade, as opções de ajuda e as instruções de segurança ficam em primeiro plano. O desenho da mata é preparado em etapas. A pessoa pode agir durante esse trabalho.

## Caminho, práticas e apoio

O Caminho destaca a ação de hoje. A Mochila diferencia a Rajada do restante das práticas. A travessia separa os dias informados, registros e valores estimados, sem mudar o significado das lacunas. Os lembretes têm um espaço próprio, com o plano e a frase escolhida pela pessoa. No apoio, os tucanos, o ramo e o curso de água retomam a paisagem. O texto explica a manutenção, a revisão científica independente ainda necessária, a divulgação e os próximos projetos sociais.

| Antes | Depois |
| --- | --- |
| ![Caminho antes](visual/antes-hoje.jpg) | ![Caminho depois](visual/depois-hoje.jpg) |
| ![Mochila antes](visual/antes-mochila.jpg) | ![Mochila depois](visual/depois-mochila.jpg) |
| ![Travessia antes](visual/antes-progresso.jpg) | ![Travessia depois](visual/depois-progresso.jpg) |
| ![Motivos antes](visual/antes-motivos.jpg) | ![Motivos depois](visual/depois-motivos.jpg) |
| ![Apoio antes](visual/antes-apoiar.jpg) | ![Apoio depois](visual/depois-apoiar.jpg) |

## Jogos

As quinze partidas compartilham a navegação e a posição dos controles. A cor, o cenário e os objetos variam. Entre as mudanças estão as dobras do barco, os reflexos nas bolhas, as flores do lago, as asas da borboleta, as frutas, o verso das cartas, os astros e as araucárias. Em Serra em peças, a referência e cada recorte vêm do mesmo desenho. Os níveis, a aleatoriedade e as condições de vitória continuam no código anterior.

| Antes | Depois |
| --- | --- |
| ![Galeria antes](visual/antes-jogos.jpg) | ![Galeria depois](visual/depois-jogos.jpg) |
| ![Barco antes](visual/antes-barco.jpg) | ![Barco depois](visual/depois-barco.jpg) |
| ![Lago antes](visual/antes-lago.jpg) | ![Lago depois](visual/depois-lago.jpg) |
| ![Colheita antes](visual/antes-colheita.jpg) | ![Colheita depois](visual/depois-colheita.jpg) |
| ![Pares antes](visual/antes-pares.jpg) | ![Pares depois](visual/depois-pares.jpg) |
| ![Serra antes](visual/antes-serra.jpg) | ![Serra depois](visual/depois-serra.jpg) |
| ![Aqui e agora antes](visual/antes-trilha.jpg) | ![Aqui e agora depois](visual/depois-trilha.jpg) |

## Decisões e revisão

- **Canvas 2D** mantém o motor existente de vento, a resposta ao movimento, as cinco faixas de luz e a densidade adaptativa. O céu e as duas margens são desenhados em superfícies reutilizáveis. O trabalho por quadro se concentra no vento, reflexos, aves, folha e luzes. A mata anterior continua disponível caso a preparação da nova falhe.
- **SVG, CSS e HTML** mantêm as ilustrações locais, tipografia escalável e controles nativos. A preferência por movimento reduzido desativa transições e deslocamentos contínuos. Os recursos novos estão no cache de instalação. A interface principal continua independente de downloads de fontes ou imagens externas.
- **WebGL, shaders e bibliotecas** poderiam acrescentar distorção de água e luz pixel a pixel. Neste desenho exigiriam mais um contexto gráfico ou a migração do motor, manutenção em dispositivos que perdem o contexto, novas texturas e uma segunda implementação para compatibilidade. A composição em camadas resolveu o efeito com a infraestrutura disponível. Não foi feito um comparativo experimental de motores. A arte é própria e não há nova licença, serviço pago, CDN ou dependência de execução.
- **Refinamentos depois da inspeção** incluem a proporção do sol, a borda das palmeiras, o espaço de voo em celulares compactos, o fundo dos controles que encobria a flor em paisagem, o retorno do toque, o contraste dos cabeçalhos e a largura da Mochila com texto ampliado. Em telas curtas, controles secundários podem exigir rolagem vertical.

## Preservação

Os três bancos de voz, o índice, o reprodutor, os protocolos, a lógica de estado e de histórico, os dados Pix e a imagem do QR foram comparados byte a byte com a referência. O único acréscimo em `app.mjs` expõe a rota ao CSS. A faixa vertical da demonstração de 40 segundos foi ajustada para caber em telas baixas. A intervenção de 180 segundos mantém a física de interação, os tempos, os critérios de registro e os gatilhos de áudio. Nenhuma trilha sonora foi acrescentada.

## Como conferir

Use Node.js e as ferramentas da suíte do projeto. O Playwright e o axe-core são usados somente nos testes. `CHROME` e `CHROMIUM` apontam para o executável Chromium local. Para a verificação da atualização, `BASELINE` aponta para uma cópia da versão funcional. `RAJADA=1` usa tempo real e `TOQUE=1` escolhe o roteiro de toque. Nos testes com servidor externo, use uma cópia da aplicação na raiz de um servidor HTTP em loopback.

| Verificação | Comando |
| --- | --- |
| Integridade, condutor, jogos e Pix | `node --test jogos.test.mjs apoio.test.mjs testes/*.mjs` |
| Percursos em cada motor | `node testes/fluxos.cjs` com `MOTOR` igual a `chromium`, `firefox` ou `webkit` |
| Atualização, offline, voz e Rajada | `node testes/jornada.cjs` com `BASELINE` e `RAJADA` |
| Inspeção automatizada de acessibilidade | `node testes/medir.cjs depois` |
| Layout, toque, teclado e suspensão | `node testes/visual.cjs http://127.0.0.1:8883/` |
| Desenho e memória em cada cópia | `node testes/desempenho.cjs http://127.0.0.1:8883/` |

## Leitura das medições

O conjunto local do service worker sem a voz passou de 466.984 para 519.022 bytes, de 30 para 36 entradas. As imagens desta documentação e as gravações de demonstração ficam fora da instalação. O banco de voz ativo continua com 5.541.138 bytes.

A comparação usa o mesmo Edge em primeiro plano, janela de 390 × 844, escala 1, luz da tarde, cinco segundos por rota, após aquecimento. A taxa conta chamadas de desenho da cena por segundo. O percentil 95 mede o tempo síncrono dentro da função de desenho. Essas duas medidas não incluem a apresentação final pelo compositor. A aplicação reduz a frequência quando a cena está em repouso. A memória JS vem do navegador após solicitar coleta de lixo. A estimativa das superfícies RGBA soma largura × altura × 4 dos canvases únicos da cena, incluindo os desenhos em cache. Ela não inclui as cópias da GPU e não mede a memória total do processo.

| Tela | Desenhos/s antes → depois | p95 antes → depois | Heap JS em MiB | RGBA estimado em MiB |
| --- | --- | --- | --- | --- |
| Entrada | 59,9 → 59,6 | 1,2 → 1,3 ms | 2,35 → 2,36 | 3,06 → 4,36 |
| Rajada | 59,8 → 59,8 | 0,9 → 1,0 ms | 2,19 → 2,32 | 3,06 → 4,70 |
| Galeria | 38,6 → 39,3 | 0,8 → 0,8 ms | 2,18 → 2,34 | 3,06 → 3,89 |

O custo mais visível nesta amostra foi de 1,64 MiB adicionais de superfícies na Rajada. A taxa de desenho ficou próxima da referência. Os caches têm limites de resolução. Os resultados não permitem prever o consumo de bateria de um celular.

Em cinco transições consecutivas da entrada para o SOS, do clique programático até o quadro seguinte à detecção do painel, o teste mediu 26, 253, 23, 22 e 21 ms na referência e 28, 114, 76, 21 e 92 ms na versão visual. A mediana subiu de 23 para 76 ms nessa amostra pequena. O pior tempo observado caiu de 253 para 114 ms. Não há espera programada para animação, download ou avaliação antes de entrar. A medição inclui a espera por dois quadros e não mede a latência física do toque.

## Verificações e limites

- Os 21 testes automatizados passaram, incluindo as interações dos quinze jogos, desenho, gestos, jogos por teclado, ritmos, sorteio, reinício, Pix, calendário, histórico e restauração.
- A verificação de layout percorreu 14 rotas em 320 × 568, 360 × 640, 390 × 844, 430 × 932, 740 × 360, 1366 × 860 e 360 × 720 com texto a 135%. Incluiu todas as partidas em 320 e em paisagem, o toque no SOS, gesto e teclado na folha, movimento reduzido e suspensão por evento de visibilidade simulado.
- O axe-core não apontou violações nas doze telas da suíte em 360 px com movimento reduzido. A primeira tentativa excedeu o tempo de captura e foi repetida. Este teste não certifica acessibilidade nem substitui a experiência de quem usa leitor de tela.
- A atualização a partir da referência aguardou a saída do SOS. O navegador preservou os registros e as amostras PCM das 35 narrações recentes corresponderam aos hashes esperados após decodificação offline. Os quinze jogos e o QR abriram sem rede.
- Na Rajada offline em tempo real, a execução isolada de 180 s com mouse passou. Os 14 textos e as durações corresponderam ao roteiro. O maior desvio dos inícios em relação ao primeiro foi 0,455 s, dentro da tolerância original de 1 s. Em uma tentativa com testes de vários motores e gravação de vídeo concorrentes, houve desvio de 1,655 s. O ensaio mede os disparos do Web Audio e não a saída analógica. A variante de toque foi verificada por gestos, roteiro e PCM, sem repetir os 180 s com o segundo roteiro.
- A suíte de percursos passou no Microsoft Edge (Chromium), Firefox e WebKit. Houve um erro interno do WebKit no recarregamento offline em uma primeira tentativa no ambiente restrito. Ao fechar o servidor local, o controlador continuou ativo e a verificação do SOS sem rede chegou à última asserção. Esse verificador auxiliar ficou preso ao fechar e foi encerrado. A nova execução da suíte padrão do WebKit fora do ambiente restrito saiu com sucesso, inclusive a recarga offline.
- A integração verificou a cópia de Pix, chave e link, a alternativa manual, o campo de valor, o carregamento do QR offline, o desenho da Mandala e a ausência dos atalhos de apoio e jogos no SOS. A prévia foi aberta em um perfil limpo. O cache `folego-704e5e8ccf` continha todas as 36 entradas e o SOS abriu após recarregar offline.

### Alcance da validação

São testes com navegadores de computador e telas e toques emulados. Não houve teste em celular físico, Safari de iPhone, Google Chrome instalado separadamente, leitor de tela ou aplicativo bancário. Não foi realizada transferência. O WebKit do Playwright não reproduz integralmente o Safari de um aparelho. A duração de bateria, a memória total e o desempenho em aparelhos de entrada permanecem sem medição física. As verificações tratam da experiência visual e da preservação técnica. A revisão científica independente continua pendente.
