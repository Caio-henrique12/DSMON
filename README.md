# 🎮 DSMON RPG

> Um RPG de mundo aberto feito no navegador, onde as criaturas são inspiradas em linguagens e conceitos de programação — e aprender a programar faz parte da batalha!

Projeto desenvolvido em grupo como trabalho do curso técnico (TCC), unindo desenvolvimento de jogos web com conteúdo educativo de programação.

## 🎮 Jogue online

👉 **[dsmon-rpg.vercel.app](https://dsmon-rpg.vercel.app/)** — o jogo está disponível online, direto no navegador, sem instalar nada!

## 🕹️ Sobre o jogo

No **DSMON RPG**, você explora um mundo aberto, captura criaturas chamadas **DSMONs** — cada uma inspirada em uma linguagem ou tecnologia, como Python, Java, PHP, Ruby e JavaScript —, monta sua equipe, batalha contra treinadores e líderes de ginásio e avança nas missões principais da campanha.

Antes e durante as batalhas, quizzes de programação testam seus conhecimentos: variáveis, `if/else`, laços, funções, listas, POO e muito mais. Acertar faz diferença no combate!

## ✨ Funcionalidades

- 🌍 **Mundo aberto explorável** com regiões, biomas e missões principais (main quests)
- 🐲 **Captura e evolução de DSMONs** com tipos elementais e vantagens de tipo
- ⚔️ **Batalhas por turnos** com cenários que mudam conforme o bioma (floresta, oceano, lava, criptografia, circuitos, dados, pedra e fortaleza Null)
- 🏟️ **Líderes de ginásio** e treinadores espalhados pelo mapa
- 🧠 **Quizzes educativos de programação** integrados ao gameplay, com dicas e explicações
- 📈 **Progressão até o nível 100**, com crescimento de atributos por espécie
- 💾 **Save em slots** salvo no navegador (`localStorage`)
- 🎨 **Criador de personagem** e interface responsiva para telas menores
- 🔊 Trilha e efeitos sonoros próprios do jogo

## 🛠️ Tecnologias

- **HTML5** e **CSS3** (interface e animações)
- **JavaScript puro** (sem frameworks) — motor do jogo, batalhas, campanha e quizzes
- **Canvas** para o mundo de aventura e cenários de batalha
- **Node.js** apenas para rodar os testes automatizados

## ▶️ Como jogar

O jogo roda direto no navegador, sem instalar nada. Como ele carrega arquivos locais, o ideal é abrir com um servidor local:

```bash
# dentro da pasta do projeto
python -m http.server 8000
```

Depois acesse `http://localhost:8000` no navegador. A aventura em mundo aberto também pode ser aberta em `aventura/index.html` pelo mesmo servidor.

> 💡 Os saves ficam no `localStorage` do navegador e são associados ao endereço usado. Se trocar de servidor ou de porta, o save pode parecer vazio — use sempre o mesmo endereço.

## 🧪 Testes

```bash
node --test tests/
```

Os testes cobrem progressão, dano, tipos elementais, quiz para iniciantes, líderes de ginásio e missões principais.

## 📁 Estrutura do projeto

```
DSMON/
├── index.html          # Interface principal do jogo
├── css/                # Estilos da interface, batalhas e quizzes
├── js/                 # Batalhas, progressão, quizzes, save, áudio...
├── aventura/           # Motor de mundo aberto (mapa, campanha, NPCs)
│   ├── index.html
│   ├── css/
│   └── js/
├── assets/             # Sprites dos DSMONs, imagens, ícones e sons
├── tests/              # Testes automatizados (Node.js)
└── ATUALIZACAO_*.md    # Notas de atualização do projeto
```

## 👥 Créditos

Projeto feito em grupo durante o curso técnico, como trabalho de conclusão (TCC). Alguns assets de cenário utilizam o pacote *Kenney Tiny Town* (licença incluída em `assets/kenney-selecionados/`).
