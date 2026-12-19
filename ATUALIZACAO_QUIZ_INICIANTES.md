# DSMON RPG — Quiz para quem está aprendendo do zero

## Objetivo
Este pacote foi criado a partir do `DSMON.zip` enviado para esta revisão. Foram preservados os módulos de batalha, os sprites, o mapa, as evoluções e os formatos existentes dos saves. O novo quiz foi simplificado para atender também pessoas que nunca tiveram contato com programação.

## Arquivos alterados
- `js/quiz-bank.js` — **novo:** 62 perguntas básicas por dificuldade, com explicação direta e enunciados curtos (22 Começando, 20 Aprendendo, 20 Praticando).
- `js/educational-questions.js` — reescritas as 20 perguntas regionais: 8 de Começando, 8 de Aprendendo e 4 de Praticando. Identificadores dos biomas mantidos.
- `js/quiz.js` — usa o novo banco; alternativas disponíveis em todas as dificuldades; botão de escrita opcional em Praticando; feedback mais acolhedor; tempo do QTE aumentado para 60 s em Começando e 75 s em Aprendendo. Sem cronômetro nas perguntas de digitação/Praticando.
- `index.html` — carrega o novo banco antes do motor do quiz, exibe os nomes Começando, Aprendendo e Praticando, e inclui o botão `Prefiro digitar`.
- `css/quiz.css` — estilo responsivo do botão de alternância para escrita.
- `tests/quiz-para-iniciantes.test.cjs` — **novo:** verificação das 82 questões, respostas, explicações, contagens e carregamento.

## Mantido
- Chaves `easy`, `medium` e `hard` para saves anteriores (`quizDifficulty`).
- Três perguntas por rodada e sorteio sem repetir a pergunta.
- Os efeitos de atributos, limites e a persistência do quiz inicial. Não houve mudança nos valores ou na fórmula das recompensas.
- Quiz pré-batalha sem alteração de atributos ou dinheiro.
- Possibilidade de digitar código em Praticando (agora opcional).
- Biomas vinculados às perguntas regionais.

## Testes realizados
1. **55/55** testes Node.js passaram (`node --test tests/*.test.cjs`), incluindo 5 verificações novas relativas ao quiz.
2. Foram verificadas as **82 perguntas**, com respostas indicadas, alternativas diferentes entre si, explicações e, em Praticando, correspondência entre a opção correta e o código aceito.
3. O teste de interface executou as rodadas iniciais dos três níveis, a troca entre alternativas e digitação de código, a conclusão do quiz pré-batalha, e confirmou que esse último não muda os bônus do save.
4. A interface foi exercitada em **1366×768, 768×1024, 390×844 e 320×568**, sem erros de JavaScript detectados e com os botões dentro da largura visível.
5. Um save sintético com dificuldade antiga `hard`, vitórias e dados de criatura foi mantido durante o teste.

**Limitações:** A execução visual foi feita com HTML, CSS e scripts do jogo carregados diretamente, porque o navegador de testes bloqueou URLs locais. Não foi uma campanha completa e os elementos externos (fonte web, áudio e imagens) não foram validados nesse fluxo. Convém conferir o quiz no navegador normal e realizar uma cópia de segurança dos saves antes da atualização.

## Para abrir
Extraia a pasta `DSMON/` e abra `index.html` usando um servidor web local. Para evitar problemas de segurança do navegador e com o iframe da aventura, não dependa de abrir o HTML diretamente por `file://`.
