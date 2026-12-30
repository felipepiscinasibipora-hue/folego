# Jogos e apoio voluntário

A versão parte de `04f54dd`. Os atalhos ficam no topo, em Hoje e em Mais. O cabeçalho preserva a interface das sessões de vontade, treino, práticas e preparação. As partidas são locais, sem registro no histórico de saúde e sem dependências externas.

| Intenção | Jogos e práticas |
|---|---|
| Acalmar | Barco de papel, Lago de lótus, Mandala, Flor de ar, Aqui e agora |
| Distrair | Bolhas de sabão, Letras ao vento, Colheita, Pares da mata, Sol e lua |
| Focar | Constelações, Vaga-lumes, Clareira, Serra em peças, No jardim |

**Escolha por mim** sorteia entre os jogos do filtro atual. O sorteio percorre a seleção sem repetir até esgotar as opções. A fila é temporária. Trocar de filtro ou sair da galeria inicia outra fila. No fim da partida é possível repetir, experimentar outro jogo ou encerrar. Pares, Serra, No jardim, Bolhas, Colheita e Clareira têm três tamanhos. Sol e lua oferece partida leve, estratégica ou em dupla. Trocar o tamanho inicia outra partida.

O barco avança com um toque depois de soltar o ar, sem medir a respiração, ativar o microfone ou impor tempo. A mandala permite desenhar com o dedo ou usar o botão de criar pétala. Os jogos não medem cortisol e não passaram por validação clínica. A proposta de distração se inspira nas orientações do [Smokefree](https://smokefree.gov/challenges-when-quitting/cravings-triggers/how-manage-cravings). O [NHS](https://www.nhs.uk/mental-health/self-help/guides-tools-and-activities/breathing-exercises-for-stress/) orienta a respirar de maneira confortável, sem forçar.

A galeria e o apoio têm ilustrações vetoriais locais em `mata.mjs`. As animações respeitam a preferência por movimento reduzido. Os efeitos sonoros são opcionais e desligados por padrão. A saída da galeria encerra o áudio. A mandala é exportada em SVG no próprio aparelho, sem enviar desenhos.

O Pix continua estático e sem valor predefinido. As sugestões são opcionais. O código, o destinatário e o QR permanecem os mesmos. O botão para divulgar copia apenas o endereço público inicial do Fôlego.

## Verificação

Execute `node --test apoio.test.mjs jogos.test.mjs` com Playwright disponível e a variável `CHROME` apontando para um navegador Chromium local. Sem Playwright, o Node pula o teste do navegador.

A suíte cobre todas as partidas, os filtros, o sorteio, os controles de respiração, toques, desenho, teclado e reinício. Há 16 rodadas de cada um dos jogos Clareira, Colheita e Letras ao vento para checar a geração de partidas. A verificação integrada no Edge incluiu telas de 320 a 1440 pixels, orientação horizontal, retorno offline a jogos, QR e ajuda, cópia simulada e seleção manual do Pix. Não houve transferência bancária nem teste em aparelho físico.

Para distribuir, inclua os arquivos de produção na raiz, a pasta fontes, a gravação de voz e o serviço offline atualizado. Os módulos mata.mjs, jogos-base.mjs e jogos-novos.mjs são necessários. Não há compilação.
