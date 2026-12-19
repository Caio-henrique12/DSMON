# DSMON RPG — Sistema Elemental Oficial (TCC)

Atualização integrada **sobre a versão DSMON RPG TCC atualizada**, sem recriar os motores de batalha e sem modificar a estrutura/chaves dos saves, a tabela de atributos, XP, missões, captura, inventário, habilidades existentes ou arquivos de mídia.

## Regras oficiais: golpe (linha) contra criatura (coluna)

| Atacante ↓ / Defensor → | 🔥 Fogo | 👻 Fantasma | 🪽 Voador | 🐉 Dragão | 💎 Cristal |
| --- | ---: | ---: | ---: | ---: | ---: |
| 🔥 Fogo | 1× | 1,5× | 0,75× | 1× | 1× |
| 👻 Fantasma | 1,5× | 1× | 1,5× | 1,5× | 1,5× |
| 🪽 Voador | 1,5× | 0,75× | 1× | 1× | 0,75× |
| 🐉 Dragão | 1× | 0,75× | 1× | 1× | 1,5× |
| 💎 Cristal | 1× | 0,75× | 1,5× | 0,75× | 1× |

**Uma fonte única:** `js/elemental-types.js` é carregado por `index.html` e `aventura/index.html`; os dois motores usam a mesma matriz. O tipo do golpe é usado no cálculo; golpes sem tipo próprio herdam o elemento do usuário. A matriz é aplicada **uma vez**, sem alterar os fatores próprios de precisão, defesa, crítico e outras mecânicas de cada motor. O cálculo da aventura arredonda a etapa do multiplicador com `Math.round` (10 × 0,75 = 8), preservando o restante da fórmula original.

## Tipos das famílias originais

As criaturas originalmente usavam principalmente Fogo, Fantasma e Elétrico; para cobrir os cinco tipos oficiais, o novo mapeamento ficou:

- **🐉 Dragão:** Pythos, Python, Pydra (família Python).
- **🪽 Voador:** Phplume, Phavion, Phyperion (família Phavion).
- **👻 Fantasma:** Javaffe.
- **🔥 Fogo:** Codewisp, Scriptail, Stackonix.
- **💎 Cristal:** Rubynx, Rubyxel, Rubyrion (família Ruby).

Os **IDs de espécies, evoluções, níveis, XP, HP, PP e itens não mudaram**. Saves antigos guardam os IDs de espécies, e o tipo em combate passa a ser lido da espécie atual, sem obrigar uma migração destrutiva. Nos ataques, os golpes exclusivos das famílias Python/Phavion/Ruby receberam seus tipos oficiais; `Inferno Loop` e `Hot Reload`, compartilhados com a família de Fogo, **continuam golpes de Fogo** quando usados na família Ruby. Isso mantém a natureza original desses golpes e permite estratégias de tipo misto.

A arena digital antiga continua concedendo seu bônus já existente às famílias Python e Phavion, agora classificadas como Dragão/Voador. **Fantasma não ganhou bônus de ataque nem HP extra** por pertencer ao tipo especial.

## Interface e efeitos

- Menu principal: botão **Tabela de tipos** abre e fecha a matriz de 25 combinações.
- Batalha principal: botão **📖 TIPOS** disponível sem reiniciar o combate; tabela com legenda; tipo nos quadros de HP; ícone/identificação do golpe e indicador `▲ 1,5×` / `▼ 0,75×` / `= 1×` nos botões.
- Batalha da aventura: botão **📖 TIPOS**, badges de tipo no HUD e vantagem indicada no menu de movimentos.
- Mensagens não modais: **"É SUPER EFETIVO!"** e **"NÃO FOI MUITO EFETIVO..."**, com destaque visual e partículas mais intensas/discretas conforme o multiplicador; elas não exigem confirmação para continuar. Golpes neutros não exibem mensagens extras.
- Desenho responsivo do menu de tipos, com tabela rolável horizontalmente em celular. Nenhuma dependência externa foi adicionada.

## Arquivos criados

- `js/elemental-types.js` — matriz oficial, normalização, famílias e utilitários.
- `js/elemental-guide.js` — matriz e janela de consulta para os dois layouts.
- `css/elemental-types.css` — interface/feedback da batalha principal e guia.
- `aventura/css/elemental-types-adventure.css` — adaptação compacta do guia da aventura.
- `tests/tipos-elementais.test.cjs` — testes das 25 relações contra ambos os motores, evolução/espécies, golpes, críticos, precisão e arena.
- `ATUALIZACAO_ELEMENTAL_TCC.md` — este relatório.

## Arquivos modificados

- `index.html`, `aventura/index.html` — carregamento dos módulos e controles de consulta.
- `js/battle.js`, `js/combat-balance.js` — golpes, vantagem, IA, HUD, efeitos e bônus legado de arena.
- `js/menu.js` — opção Tabela de tipos.
- `aventura/js/data/types.js` — substituição da matriz Gen 3 pelo motor central; metadados de tipos mantidos para compatibilidade.
- `aventura/js/data/species.js` — classificação das 13 formas existentes em cinco elementos.
- `aventura/js/data/moves.js` — tipos oficiais dos golpes exclusivos; golpes compartilhados preservados.
- `aventura/js/ui.js`, `aventura/js/battle.js` — HUD, menu de golpes, feedback, partículas e cálculo de dano.

## Validação efetivamente realizada

1. `node --check` de **47 arquivos JavaScript**: sem erro de sintaxe.
2. `node --test tests/progressao-e-educacao.test.cjs tests/tipos-elementais.test.cjs`: **50/50 testes passaram**, incluindo **25 combinações** verificadas no núcleo de elementos **e nos dois motores reais de dano** por execução isolada do código.
3. Chromium com HTML/CSS/JS carregados em memória: menu principal e tabela abrem/fecham; batalhas abertas em **390×844**, **768×1024** e **1366×768**; badge de Dragão/Cristal visível; golpe do jogador gerou aviso super efetivo; ataque do inimigo gerou aviso pouco efetivo; **nenhuma exceção de JavaScript** nos fluxos exercitados.
4. Aventuras: interface do guia e badges testados; um golpe real `Byte Shock` de Pythos contra Rubynx reduziu HP de 25 para 13, consumiu 1 PP e acionou o aviso super efetivo, sem exceções.
5. Troca de DSMON na batalha principal: Pythos (Dragão) → Rubynx (Cristal), com atualização do tipo e dos indicadores de vantagens, sem reiniciar o encontro.
6. Evolução pela rotina existente: Pythos → Python no nível 16, mantendo o tipo Dragão e aproximadamente 40% de HP após recálculo.
7. Regressão de save legado sintético: equipe, reserva, insígnias, flags, mapa, dinheiro, HP proporcional e PP preservados. Quiz e biomas anteriores continuam funcionando nos fluxos exercitados.
8. Batalha completa da interface principal em teste simulado: adversário caiu para `0/25`, o painel `result-ol` abriu; não houve exceções de JavaScript.

**Limitações:** o navegador de validação bloqueia a navegação direta a URLs locais, então os testes de interface injetaram HTML/CSS/JS em memória. Isso **não comprova que GIFs, sprites, sons e o jogo inteiro foram exercitados** no navegador com servidor HTTP nem substitui testes manuais em celular físico. Saves usados na regressão foram sintéticos; recomenda-se testar uma cópia do save real antes da migração.

## Como executar

Extraia o ZIP preservando a pasta `DSMON` e execute o `index.html` com o mesmo servidor e URL usados anteriormente para manter os saves ligados à mesma origem (`localStorage`). Não remova subpastas. Para rodar os testes, dentro da pasta `DSMON`:

```bash
node --test tests/progressao-e-educacao.test.cjs tests/tipos-elementais.test.cjs
```
