# Conclusão funcional do Fôlego

A base da entrega é `dc88c60965c8948cf045004b05cbcf61d58d47eb`. Os cinco commits anteriores permanecem na história. A [fundamentação](FUNDAMENTOS.md) e o [relatório anterior](RELATORIO-INTEGRIDADE.md) registram o estágio que precede estas alterações. O [método atualizado](METODO-E-VALIDACAO.md) distingue o que o aplicativo mede do que permanece desconhecido. Esta é uma verificação de software com dados sintéticos. A avaliação científica independente ainda precisa de financiamento e execução.

## O que conferir no aplicativo

- **SOS.** O botão de sempre inicia o atendimento sem perguntas adicionais. Também é possível começar tocando na intensidade de 0 a 10, ou informá-la no início da primeira prática. A triagem de segurança continua prioritária. No encerramento há uma escala para a segunda nota. Um novo toque na nota marcada desfaz a resposta. Em “Como foi?” ficam o relato de alívio, o adiamento e as correções. Deixar em branco não afirma melhora ou abstinência.
- **Meu SOS.** A pessoa pode fixar uma prática, habilitar ou desligar o aprendizado e o registro separadamente. O ajuste é local. “SOS neste momento” em Planos identifica a situação atual quando a pessoa assim escolhe. A opção não aparece para o volante.
- **Fontes de força.** Em Mais ou Mochila, criar um lembrete, associar objeto, escrever palavras pessoais e ensaiar um plano. Apenas “Usar no SOS” torna um novo lembrete acessível em “Minha força”. Os motivos e planos da versão anterior continuam disponíveis. As práticas de respiração e de apertar e soltar já oferecem opções corporais. O ensaio acrescenta uma cena pessoal e o primeiro gesto do plano, sem criar outra sessão cronometrada.
- **Meus dias.** Uma marca no mapa e uma declaração retroativa são registros distintos. Apagar uma marca não apaga a declaração. No perfil combinado é possível indicar cigarro, vape, ambos ou uso sem especificar. A estimativa em reais considera apenas cigarros e dias completos declarados sem uso no escopo escolhido. Um dia desconhecido não é dia livre.
- **Mais → Meus dados.** Se o formato for incompatível, o aplicativo protege o valor original e permite baixá-lo antes de restaurar uma cópia válida. Um arquivo de recuperação não é necessariamente uma cópia válida. Os arquivos pessoais de exportação contêm texto legível e devem ficar sob controle da própria pessoa.
- **Apoiar.** A página explica o uso das contribuições para uma futura revisão científica. Acesso gratuito, Pix, jogos, orientações de segurança e encaminhamentos continuam disponíveis.

## Narração

O [manifesto de cortes](../testes/rajada.json) registra o SHA-256 da fonte, os intervalos, o texto e os resumos das amostras PCM. O original permaneceu intacto. Os cortes mantêm 24 kHz, 16 bits e um canal, com FLAC sem perdas no banco. Os quinze trechos decodificados foram comparados amostra por amostra com o WAV. Uma rampa de entrada de 2 ms atua somente na reprodução. A gravação bruta, os modelos locais e as ferramentas de edição não integram a distribuição.

Na prática de 180 s, as entradas são em 0, 9, 18, 26, 38, 50, 64, 74, 88, 102, 118, 130, 144 e 162 segundos. No computador, “A folha acompanha você.” substitui a orientação de deslizar o dedo. O texto explica o movimento vertical do mouse e as setas. Em movimento reduzido, a abertura e as indicações visuais são adaptadas. O treino curto usa o começo do roteiro. A intervenção rápida do SOS mantém seu próprio roteiro de um minuto.

**Complemento de áudio após a entrega inicial.** As [20 frases complementares](NARRACOES-COMPLEMENTARES.md) foram gravadas, separadas e associadas aos respectivos contextos. O novo banco mantém intactos os bytes do anterior. O teste de atualização a partir de `4e194a0` confirmou offline a igualdade das amostras dos 35 trechos documentados, incluindo a Rajada e sua variante de mouse. O SOS reproduziu a orientação completa de 15,61 segundos no perfil sintético com insulina. As outras 19 gravações foram acionadas no navegador, sem rede, e conferidas pelo texto e pela duração. As medições da tabela abaixo se referem à entrega inicial.

## Verificações executadas

| Verificação | Resultado observado |
|---|---|
| Node com Playwright disponível | 21 testes aprovados, sem falhas ou omissões |
| Fluxos em Chromium (Edge), Firefox e WebKit no Windows | Entrada, mudanças retroativas, três perfis, lembretes, notas, recusa de registro, cópias, arquivo incompatível e SOS offline aprovados |
| Atualização a partir da árvore de `24b12b1` | O worker esperou a saída do SOS. Com a voz anterior em cache, os 15 novos trechos foram decodificados offline. Os 15 jogos abriram e fecharam e o QR Pix carregou offline |
| Web Audio em Edge, execução de 180 s sem rede | 14 disparos por execução, texto e duração compatíveis. Desvios máximos dos tempos de início em relação ao primeiro disparo de cerca de 0,274 s com mouse e 0,937 s com toque simulado |
| axe-core em 360 × 640 com movimento reduzido | Nenhuma violação automática nas 12 telas amostradas. Os sete tempos do toque programático até o quadro do SOS variaram de 16 a 43 ms nessa execução |
| Prévia de loopback em 320 × 568 | Início e saída do SOS com notas, acesso a Fontes de força, banco de 3.477.443 bytes e abertura da Rajada conferidos |

[Como reproduzir](../testes/README.md). Os testes de navegador usam perfis descartáveis e servidores locais. Não houve ensaio em iPhone ou Android físicos, medição de som em alto-falantes, revisão com leitores de tela reais ou estudo com participantes. O tempo de disparo varia com o aparelho. Para a voz funcionar sem rede, é preciso ter baixado o banco com sucesso antes de perder a conexão. Os resultados não medem efeito clínico, cortisol ou abstinência verificada.
