# DSMON RPG — Modelos exclusivos dos líderes de ginásio

Oito líderes oficiais contam agora com identificação visual própria: MASON (Cidade do Sistema), LIA (Vila Algoritmia), DANTE (Cidade do Banco de Dados), VERA (Cidade da Cifra), MARINA (Porto Protocolia), CAIO (Cidade dos Servidores), IONA (Cidade do Kernel) e AXEL (Cidade Terminal).

O ginásio da Cidade do Banco de Dados, mostrado na captura enviada, usa agora um sprite feminino exclusivo em tons de azul e verde-água, em vez de repetir a aparência masculina do primeiro líder. O nome DANTE, suas falas, equipe e Insígnia de Dados foram mantidos para evitar alterar o roteiro e os saves.

## Arquivos alterados
- `aventura/js/data/expansion-maps.js`: associação dos sete líderes regionais a suas aparências próprias
- `aventura/js/data/assets.js`: registro das sete novas spritesheets
- `aventura/js/data/sprites.js`: paletas de emergência para carregamento
- `aventura/js/overworld.js`: impede overrides antigos de alterar sprites oficiais de líderes
- `aventura/assets/characters/leader_{cidade}.png`: sete novas imagens 128x128, quatro direções e quatro quadros por direção

O líder MASON continua usando a arte original `leader.png`. Nenhum save, evento de missão, equipe ou batalha foi editado.
