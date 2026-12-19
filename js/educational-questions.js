/* DSMON RPG — perguntas por bioma, para quem está aprendendo do zero.
   As dificuldades do save e a relação com os biomas permanecem intactas. */
(function(root){
 'use strict';
 const easy=[
  {topic:'decisões',biomes:['forest'],text:'Na floresta, o caminho está livre. O que significa "if"?',options:['Se','Sempre','Nunca','Depois'],correct:0,explanation:'if significa "se". Ele ajuda o programa a escolher um caminho.'},
  {topic:'números',biomes:['forest','data'],text:'Seu DSMON tinha 2 moedas e achou mais 1. Quantas tem agora?',options:['1','2','3','4'],correct:2,explanation:'2 + 1 = 3. Programas também podem fazer contas simples.'},
  {topic:'repetição',biomes:['circuit'],text:'Um robô precisa andar 2 passos iguais. O que ele deve fazer?',options:['Repetir o passo','Desligar a tela','Apagar o mapa','Ficar parado'],correct:0,explanation:'Repetir é fazer a mesma ação mais de uma vez.'},
  {topic:'texto',biomes:['ocean'],text:'O navio recebeu a mensagem "Olá". Isso é...',options:['Um texto','Uma conta','Uma vida extra','Um botão'],correct:0,explanation:'Textos são palavras ou frases. No código, geralmente aparecem entre aspas.'},
  {topic:'erros',biomes:['lava','void'],text:'O teleporte não funcionou. Qual é a melhor atitude?',options:['Procurar o erro e corrigir','Desistir do jogo','Apagar tudo','Repetir sem olhar'],correct:0,explanation:'Encontrar e corrigir erros é uma parte normal de programar.'},
  {topic:'funções',biomes:['stone'],text:'O comando curar() recupera vida. Para que ele pode servir?',options:['Para curar a criatura','Para fechar o jogo','Para apagar o personagem','Para trocar o mapa'],correct:0,explanation:'Uma função agrupa instruções. Aqui, curar() representa uma ação de cura.'},
  {topic:'listas',biomes:['cipher','data'],text:'Sua mochila tem uma poção e uma fruta. Quantos itens estão na lista?',options:['1','2','3','4'],correct:1,explanation:'A lista tem dois itens: uma poção e uma fruta.'},
  {topic:'vida',biomes:['forest'],text:'Um DSMON chegou a 0 de vida. O que isso significa?',options:['Está sem pontos de vida','Está com 10 de vida','Ganhou mais vida','Subiu de nível'],correct:0,explanation:'Quando o HP chega a zero, a criatura fica sem pontos de vida.'}
 ];
 const medium=[
  {topic:'soma',biomes:['forest'],text:'O que aparece na tela?',code:'print(2 + 1)',options:['1','2','3','4'],correct:2,explanation:'print mostra o resultado da soma. 2 + 1 = 3.'},
  {topic:'erros',biomes:['lava','void'],text:'Uma mensagem não aparece. O que devemos fazer primeiro?',options:['Ver se o comando está correto','Apagar a aventura','Remover as criaturas','Desligar o computador'],correct:0,explanation:'Antes de corrigir um problema, precisamos observar o que está errado.'},
  {topic:'listas',biomes:['ocean'],text:'O navio carrega 3 caixas. Quantas caixas existem?',code:'caixas = ["A", "B", "C"]',options:['1','2','3','4'],correct:2,explanation:'Cada item entre aspas é uma caixa. Há três itens na lista.'},
  {topic:'funções',biomes:['circuit'],text:'A função dobro multiplica por 2. Quanto é o dobro de 3?',options:['3','4','6','8'],correct:2,explanation:'Dobrar é multiplicar por 2: 3 × 2 = 6.'},
  {topic:'decisões',biomes:['cipher'],text:'Se a chave estiver certa, a porta abre. O que "if" verifica?',options:['Uma condição','A cor do céu','O nome do jogo','O volume da música'],correct:0,explanation:'if verifica uma condição para decidir o que acontece.'},
  {topic:'fila',biomes:['data'],text:'Dois DSMONs estão na fila. Quem chegou primeiro será atendido...',options:['Primeiro','Por último','Ao mesmo tempo','Nunca'],correct:0,explanation:'Em uma fila comum, quem chega primeiro é atendido primeiro.'},
  {topic:'criaturas',biomes:['stone','circuit'],text:'O jogo guarda nome e vida de cada DSMON. Para que servem esses dados?',options:['Para descrever cada criatura','Para desligar o PC','Para aumentar o tamanho do mapa','Para apagar o save'],correct:0,explanation:'Dados como nome e HP ajudam o jogo a representar cada criatura.'},
  {topic:'texto',biomes:['void'],text:'No código abaixo, "2" está entre aspas. Ele é...',code:'valor = "2"',options:['Um texto','Uma imagem','Uma tecla','Uma cor'],correct:0,explanation:'Entre aspas, "2" é texto, mesmo parecendo um número.'}
 ];
 const hard=[
  {topic:'mensagens',text:'Qual linha mostra "Oi" na tela em Python?',options:['print("Oi")','input("Oi")','if "Oi"','total = 0'],correct:0,answers:['print("Oi")',"print('Oi')"],hint:'Dica: print mostra mensagens.',explanation:'print escreve uma mensagem na tela.'},
  {topic:'decisões',text:'Qual linha verifica se vida é maior que zero?',options:['if vida > 0:','if vida = 0:','print(vida)','vida + 1'],correct:0,answers:['if vida > 0:'],hint:'Dica: if verifica uma condição. > significa maior que.',explanation:'if vida > 0: pergunta se vida é maior que zero.'},
  {topic:'listas',text:'Qual linha cria uma lista com 3 e 4 em Python?',options:['numeros = 34','numeros = [3, 4]','numeros == 3','numeros = 0'],correct:1,answers:['numeros = [3, 4]'],hint:'Dica: listas usam [ e ].',explanation:'[1, 2] é uma lista com dois números.'},
  {topic:'repetição',text:'Qual linha repete enquanto energia for maior que zero?',options:['print(energia)','energia = 0','while energia > 0:','energia + 1'],correct:2,answers:['while energia > 0:'],hint:'Dica: while quer dizer "enquanto".',explanation:'while repete enquanto a condição for verdadeira.'}
 ];
 root.DSMONEducationalQuestions=Object.freeze({easy,medium,hard});
})(typeof window!=='undefined'?window:globalThis);
