# DSMON RPG — Ajustes de mapa e guia de missões

**Base utilizada:** `DSMON_RPG_QUIZ_INICIANTES (1).zip`, enviado nesta conversa. Todo o projeto existente está incluído no ZIP, com as pastas e o ponto de entrada `DSMON/index.html` preservados.

## Implementações

1. **Vaso ao lado do ginásio removido.** A função que desenha acessórios de fachada não gera mais o barril/vaso ao lado de ginásios. As construções, caminhos, NPCs e colisões dos mapas permanecem intactos.
2. **Terminal do Centro DSMON redesenhado.** O recurso `aventura/assets/overworld/terminal_dsmon.png` foi substituído por um computador pixel art em escala compatível com a sala (19 × 24 px), inspirado no monitor que já aparece próximo à bancada da enfermeira. O desenho agora usa 19 × 24 unidades de renderização, substituindo o objeto antigo 26 × 35. O terminal continua abrindo as opções de armazenamento e organização da equipe; a zona de interação/colisão foi alinhada à nova posição no piso.
3. **Main Quests no topo esquerdo.** O painel utiliza `Press Start 2P`, a fonte declarada pelo próprio DSMON, e a paleta de amarelo, ciano, azul-escuro e branco do tema. É visível no mapa e oculto durante batalha, diálogos e menus. O painel mostra uma missão ativa de cada vez, em vez de obstruir a exploração com várias instruções.
4. **Objetivos orientados por progresso real.** A sequência inicial usa as flags existentes: descer as escadas e falar com a mãe; visitar o Professor Thiago; concluir a primeira batalha contra REX; capturar 2 DSMONs selvagens; atravessar a Rota dos Bytes e enfrentar MASON. Ao conquistar a primeira insígnia, o mesmo painel reutiliza os objetivos atuais de `Campaign.objectives()`. O painel não concede recompensas, não cria travas ou caminhos fictícios e não substitui o menu OBJETIVOS.
5. **Compatibilidade com saves.** Nenhum save anterior é excluído. Quando há uma captura real, um campo opcional `story.introCaptures` registra a contagem. Para saves antigos sem esse campo, o objetivo consulta quantos DSMONs estão na equipe e na reserva, descontando o inicial. Saves que já passaram da primeira insígnia seguem seu fluxo existente.

## Arquivos modificados

- `aventura/js/data/assets.js` — remove acessório junto ao ginásio.
- `aventura/assets/overworld/terminal_dsmon.png` — novo computador pixel art.
- `aventura/js/overworld.js` — escala e colisão/interação do computador.
- `aventura/js/story.js` — missões iniciais e contabilização compatível.
- `aventura/js/adventure-bridge.js` — contabiliza somente capturas reais sem duplicar eventos de captura.
- `aventura/js/main.js` — sincroniza o novo HUD com o estado do jogo.
- `aventura/index.html` — inclui o painel no mesmo contêiner da tela do jogo.

## Arquivos novos

- `aventura/js/main-quest-hud.js` — mostra o objetivo atual sem alterar o save.
- `aventura/css/main-quest-hud.css` — layout em pixel art responsivo.
- `tests/main-quests-introducao.test.cjs` — nove testes automatizados específicos.

## Testes realmente realizados

- **64/64** testes Node.js passaram, incluindo 55 testes originais de progressão, quiz e combate e 9 testes novos de início da história, capturas, saves antigos e sprites.
- A sintaxe dos scripts modificados passou pelo verificador `node --check`.
- A interface do jogo foi carregada em Chromium por meio de HTML, CSS, scripts e imagens embutidos, pois a navegação por endereço local foi bloqueada no ambiente. Foram exercitados os estados de início, conversa com a mãe, objetivo do professor, 0/1/2 capturas, avanço ao ginásio, interior do centro e ocultação do painel durante batalha em **1366 × 768**, **844 × 390** e **390 × 844**. Nenhum erro de execução de JavaScript foi registrado nesses cenários.
- A renderização com imagens reais do jogo mostrou o vaso ausente e o computador na posição esperada.

**Limitações:** O navegador de teste bloqueou carregamentos por URL e não disponibilizou o Google Fonts. Por isso, o CSS do painel foi testado com fonte substituta, embora no projeto a família utilizada seja a mesma `Press Start 2P` da interface original. Não foi jogada uma campanha inteira manualmente até o fim; recomenda-se testar também em navegador comum e guardar uma cópia dos saves atuais.

## Uso

Extraia o ZIP e execute `DSMON/index.html` como no projeto anterior, preferencialmente por um servidor web local. Não é necessário recriar o progresso nem modificar os saves anteriores. Para ver o guia inicial, inicie uma nova partida; em um save avançado o painel mostrará o objetivo correspondente ao progresso salvo.
