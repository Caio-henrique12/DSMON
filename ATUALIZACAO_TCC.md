# DSMON RPG — Atualização de batalhas, progressão e programação

**Projeto existente preservado.** Este pacote mantém os arquivos, mapas, missões, personagens, criaturas, assets, músicas, saves por slot e a estrutura original. A atualização não recria o jogo e não exige bibliotecas novas.

## Como abrir

1. Extraia a pasta `DSMON` inteira, mantendo suas subpastas.
2. Inicie `DSMON/index.html` pelo ambiente no qual você já executa o projeto. A aventura continua disponível em `DSMON/aventura/index.html`.
3. Para trabalhar pelo VS Code, use o mesmo servidor local/origem que usava anteriormente. O `localStorage` é associado à origem do endereço e pode parecer vazio se você trocar de servidor ou mudar de `http://` para `file://`.
4. Antes de migrar, faça backup/exporte seus saves, quando disponível. Os formatos e nomes de chave existentes não foram renomeados.

## O que foi implementado

### Batalhas e cenários

- O mapa de exploração determina automaticamente o bioma de batalha.
- Oito conjuntos de ambientes: floresta, oceano, lava, criptografia, circuitos, dados, pedra e fortaleza Null.
- No motor de aventura, o cenário é gerado em `canvas`: céu, paralaxe simulada por camadas, relevo, construções/árvores, padrões de circuitos, terminal, partículas, terreno, plataformas e primeiro plano, com cache dos elementos estáticos.
- Na batalha da interface principal, o cenário é montado com camadas CSS/DOM, gradientes e elementos de cenário; o GIF/vídeo antigo deixou de ser usado como fundo completo da batalha. Os assets do jogo continuam no pacote.
- Plataformas e sombras sob as criaturas, animações de respiração, efeitos de impacto e adaptação dos dois espaços de combate a telas menores.
- As opções de arena antiga e os ataques existentes foram mantidos.

### Vida, dano e evolução

- `js/progression-core.js` centraliza o crescimento de vida e atributos até o nível 100, com variações segundo a espécie.
- Vida de referência: Nv.1 = 15, Nv.5 = 25, Nv.10 = 40, Nv.15 = 55, Nv.20 = 75, Nv.30 = 110, Nv.50 = 180 (para criatura de base padrão).
- A interface principal usa fórmula central de dano com precisão, nível, força do golpe, ataque, defesa, diferenças de nível, vantagens de tipo, crítico e variação pequena.
- O motor da aventura mantém suas mecânicas específicas de golpes/status, mas passa a usar o mesmo núcleo central de atributos.
- Recalculam-se atributos derivados no carregamento de saves antigos, preservando a porcentagem de vida, a equipe, a reserva e o PP (incluindo PP zero). Criaturas derrotadas permanecem com HP zero.
- A arena clássica mantém os três estágios de evolução; eles usam internamente níveis de referência 5, 15 e 30 sem converter o save de três estágios em um save de nível 100.

### Conteúdo educativo

- Novo banco de questões sobre `if/else`, variáveis, laços, strings, listas, filas, funções, depuração, POO, Python e JavaScript.
- Perguntas contextuais por bioma, trechos de código, dicas e explicações nas respostas.
- Um QTE curto por quiz pré-batalha no nível fácil/médio: tempo de 22 ou 28 segundos. O temporizador pausa ao ocultar a aba; o quiz inicial e o nível difícil não recebem limite de tempo.
- Novos diálogos em NPCs existentes, referências à programação nos diálogos de chegada às regiões e inscrições visuais discretas próximas de placas/marcadores existentes. Missões e lógica de colisão não foram trocadas.

## Arquivos criados

- `js/progression-core.js`
- `js/biome-catalog.js`
- `js/combat-balance.js`
- `js/educational-questions.js`
- `css/biome-battles.css`
- `aventura/js/battle-environments.js`
- `aventura/js/educational-world.js`
- `tests/progressao-e-educacao.test.cjs`
- `ATUALIZACAO_TCC.md`

## Arquivos existentes alterados

- `index.html`, `css/quiz.css`, `js/battle.js`, `js/quiz.js`
- `aventura/index.html`, `aventura/js/battle.js`, `aventura/js/adventure-bridge.js`
- `aventura/js/data/species.js`, `aventura/js/save.js`, `aventura/js/overworld.js`, `aventura/js/campaign.js`

## Validação realizada

- **45 arquivos JavaScript** passaram em `node --check`.
- **19 testes automatizados de progressão, danos, biomas e perguntas passaram**, executados com `node --test tests/progressao-e-educacao.test.cjs`.
- Navegador Chromium com **HTML/CSS/JS injetados em memória** (a política do ambiente bloqueou a navegação a endereços locais): encontros abertos em seis mapas de biomas diferentes; nenhuma exceção JavaScript nesse fluxo.
- Interface de batalha inspecionada em **9 resoluções**, de 320x640 a 1440x900: duas áreas dos combatentes sem sobreposição horizontal ou corte nas bordas no teste dos retângulos de layout.
- Uma batalha simulada da interface principal foi jogada por cliques, o HP inimigo chegou a zero e a janela de resultado `result-ol` abriu.
- Quiz pré-batalha: perguntas contextualizadas renderizaram, contador apareceu, respostas exibiram feedback e rodada de três perguntas concluiu via interface.
- Importação e gravação de um **save legado sintético**: HP 40/100 foi convertido proporcionalmente para HP 10/24, uma criatura derrotada permaneceu com HP 0, PP 0 foi mantido, e mapa, dinheiro, badges, flags, party e vault sobreviveram à recarga do slot.
- Camadas do canvas foram renderizadas e os biomas analisados exibiram cores próprias. Os **25 caminhos de assets de criaturas** encontrados na tabela principal de artes existem no pacote.

### Limites desta validação

Por política do Chromium disponível no ambiente, não foi possível navegar ao jogo hospedado localmente nem carregar seus arquivos de mídia pelo navegador dessa sessão. Os testes de interface foram feitos com scripts/estilos carregados diretamente na página em memória; portanto **não comprovam a renderização final de GIFs e imagens**, nem execução integral da campanha, áudio, captura, evolução e todos os fluxos em dispositivos físicos. Para aceitação final, execute uma partida real no seu navegador/servidor de desenvolvimento, incluindo abertura de save verdadeiro e retorno ao jogo depois de atualizar a página.

## Testar no Node.js

Na pasta `DSMON`, execute:

```bash
node --test tests/progressao-e-educacao.test.cjs
```
