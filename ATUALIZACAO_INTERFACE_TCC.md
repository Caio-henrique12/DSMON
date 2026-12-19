# DSMON RPG — Ajustes da interface (15/11/2026)

Esta versão é uma atualização incremental do pacote `DSMON_RPG_TCC_SISTEMA_ELEMENTAL.zip`, sem recriar o jogo. Todas as alterações foram feitas sobre seus arquivos atuais.

## Ajustes implementados

1. **Menu principal:** removido o botão grande com texto **Tabela de tipos**. A consulta original das relações elementais continua acessível em **Opções → Guia elemental → Consultar**, sem alterar a matriz de tipos ou o cálculo dos golpes.
2. **Menu de pausa da aventura:** texto, espaçamentos, margens e cabeçalhos reduzidos de forma isolada pela classe `dsmon-pause-choices`. Em viewport desktop de 1366×768, fonte calculada de uma opção passou de 26 px para 14 px antes da escala do canvas; em layouts pequenos são usados valores próprios para legibilidade. As 10 opções, sua ordem e os controles por teclado/clique foram preservados. Não modifica outras listas de inventário, habilidades, saves e diálogos.
3. **Batalhas:** removidos os botões/atalhos "📖 TIPOS" das duas telas de combate (principal e aventura). A tabela/dados elementais, os indicadores de tipo, multiplicadores e feedback de ataque não foram removidos.

## Arquivos modificados (6)

- `index.html`: removido atalho do menu inicial, incluída consulta discreta nas opções e retirado botão "TIPOS" da batalha principal.
- `js/elemental-guide.js`: vinculado novo acesso ao guia pelas opções do menu inicial.
- `js/battle.js`: removida associação do botão de batalha e a chamada obsoleta de fechamento desse painel (necessário para manter a abertura de combates).
- `aventura/index.html`: removido atalho "TIPOS" da batalha em canvas.
- `aventura/js/ui.js`: removidas três tentativas de exibir/ocultar o atalho excluído.
- `aventura/css/pause-redesign.css`: novos seletores específicos do menu de pausa, com tamanhos responsivos, sem alterar a aparência global dos outros menus.

Os módulos de tipos, atributos, evolução, captura, progressão e salvamento não foram modificados.

## Testes efetivamente executados

- `node --test tests/*.test.cjs`: **50/50** testes passaram, incluindo 25 combinações elementais por motor.
- Verificação sintática com `node --check` dos scripts JavaScript: sem erros.
- Testes de layout em Chromium (conteúdo HTML/CSS/JS carregado diretamente, sem dependência de URLs locais): **1366×768, 768×1024, 390×844, 320×568 e 844×390**; 10 opções visíveis dentro da área do jogo e navegáveis por clique em todos os tamanhos. Sem erros JavaScript nesses testes.
- Validação de menu principal e modal: quatro itens principais após remoção do título; guia abriu por Opções e apresentou as **5 linhas e 25 multiplicadores**, fechou normalmente mantendo as Opções abertas (1366×768 e 390×844).
- Simulação de abertura de batalha do motor principal com 3 golpes disponíveis, valores elementais e HUD funcional, sem botão "TIPOS" (1366×768 e 390×844).
- Motor de aventura: HUD das duas criaturas, tipos Dragão e Cristal e ausência do atalho conferidos em 1366×768 e 390×844; sem erros JS.
- Comparação com versão anterior: todos os 258 arquivos pré-existentes mantidos; 6 foram modificados, nenhum excluído.

## Limitações de validação

O navegador de teste usou carregamento direto dos arquivos HTML/CSS/JS; por isso a fonte hospedada no Google Fonts pode não aparecer nas capturas do teste. O endereço e a fonte original **Press Start 2P** continuam preservados no jogo. Não foi realizada uma campanha inteira com saves reais; os módulos de save não sofreram alteração nesta etapa. Recomenda-se um teste manual final no navegador de destino.
