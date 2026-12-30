# Apoio voluntário e jogos de bem-estar — 30/12/2026

## Escopo e segurança

- Fôlego permanece gratuito, com contribuição opcional. Pix estático emitido pelo titular, sem valor fixo: o QR e o copia-e-cola são o mesmo payload; valor é informado no banco. Não há API bancária nem confirmação automática de pagamento. Foi conferido o CRC16, a chave, o beneficiário, a moeda BRL e a ausência de valor fixo; nenhuma transferência foi realizada.
- Os destinos propostos são infraestrutura/desenvolvimento, avaliação científica independente e divulgação. Não foram inventados percentuais, resultados clínicos ou organizações parceiras.
- Seis atividades novas: respiração guiada (ritmo 4–6 como padrão; 4–7–8 opcional, retenção pulável), pares da mata, serra em peças, exploração de sentidos, sol e lua e busca visual no jardim. Os exercícios originais Galhos e Rajada têm atalhos nessa área.
- Sessões finitas, sem anúncios, ranking, cobrança, compras internas, recompensa variável ou registro de partidas. Sem dependências de produção além dos recursos existentes. Não há envio de dados de saúde. O SOS conserva sua interface; os novos atalhos ficam ocultos nas práticas e na sessão de fissura.

## Base e limites científicos

- Health Canada, estratégias comportamentais para abstinência (adiamento/distração): https://www.canada.ca/en/health-canada/services/smoking-tobacco/quit-smoking/preparing-quit.html
- Pallavicini et al. (2021), revisão de jogos comerciais para estresse/ansiedade: https://doi.org/10.2196/28150. Os achados dependem dos jogos estudados e não validam as implementações do Fôlego.
- Birdee et al. (2023), respiração lenta e estresse: https://pubmed.ncbi.nlm.nih.gov/36871835/
- Balban et al. (2023), práticas respiratórias breves e humor: https://doi.org/10.1016/j.xcrm.2022.100895
- Exercícios 4–7–8: literatura ainda limitada e amostras específicas, https://pubmed.ncbi.nlm.nih.gov/35822447/ e https://pubmed.ncbi.nlm.nih.gov/39864026/
- OPAS/OMS, técnicas de autocuidado e atenção ao presente: https://www.paho.org/pt/documentos/faca-que-importa-em-tempos-estresse-guia-ilustrado-versao-adaptada-para-brasil

Não se promete redução de cortisol, cura, diagnóstico, eficácia clínica dos jogos ou cessação garantida. Fôlego complementa, não substitui, o cuidado profissional.

## Validação técnica

Base de publicação: 7ceaf729208653eae45879a188eefbcd789c11eb.
- Node: 4/4 testes passaram (`node --test apoio.test.mjs jogos.test.mjs`, Playwright disponível, Chromium local).
- Chromium integrado: entrada, seis jogos, saída e retorno, dados pessoais intactos, seleção livre de valores, cópia real de chave/código, ajuda, mochila, rota Mais, SOS.
- Navegação testada em 320 px, 390 px, desktop 1440 px e paisagem 667×375; galeria testada também em 360×740 e 375×812.
- Offline: cache inclui os novos recursos, jogos, QR e SOS disponíveis sem conexão.
- Upgrade de service worker a partir da versão anterior: não interrompeu a sessão de fissura, atualizou em tela calma e preservou dados simulados de abstinência, tipo de nicotina, motivos, registros e histórico.
- Limites: não houve transferência real de Pix, teste em Safari/dispositivo físico ou validação clínica independente.
