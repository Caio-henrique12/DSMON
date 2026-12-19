/* DSMON RPG — perguntas para quem começa programação do zero.
   Os identificadores easy/medium/hard continuam iguais aos dos saves antigos.
   Todas as questões têm uma única resposta e uma explicação curta.
   Na dificuldade hard, o jogador pode escolher uma opção OU escrever o código. */
(function(root){
  'use strict';
  const q=(text,options,correct,explanation,code='',hint='')=>({text,options,correct,explanation,...(code?{code}:{}),...(hint?{hint}:{})});
  const h=(text,options,correct,explanation,answers,hint)=>({text,options,correct,explanation,answers,hint});
  const easy=[
    q('O que um programa faz?', ['Dá instruções ao computador','Aumenta o tamanho da tela','Troca a bateria','Guarda só fotografias'],0,'Um programa é um conjunto de instruções que o computador segue.'),
    q('O que significa programar?', ['Escolher um papel de parede','Escrever instruções para o computador','Aumentar o brilho da tela','Trocar o mouse'],1,'Programar é dizer ao computador o que fazer, passo a passo.'),
    q('O que é uma variável?', ['Um espaço para guardar informações','Um botão de desligar','Um tipo de tela','Um programa de desenho'],0,'Variável é como uma caixinha com um nome, onde guardamos um valor.'),
    q('No código pontos = 5, quanto vale pontos?', ['3','5','8','0'],1,'O sinal = guarda o valor 5 na variável pontos.', 'pontos = 5'),
    q('Quanto é 2 + 3?', ['4','6','5','7'],2,'O sinal + soma números: 2 + 3 = 5.'),
    q('Para que serve o comando print em Python?', ['Mostrar algo na tela','Apagar um arquivo','Desligar o jogo','Trocar uma senha'],0,'print mostra um texto ou um número na tela.'),
    q('O que é um erro em um programa?', ['Algo que precisa ser corrigido','Um novo personagem','Uma vitória automática','Um tipo de moeda'],0,'Erros são problemas que impedem o programa de fazer o esperado.'),
    q('Qual destas palavras representa texto?', ['"olá"','25','100','8'],0,'Textos costumam ficar entre aspas: "olá" é um exemplo.'),
    q('Qual destas opções é um número inteiro?', ['"cinco"','3.5','5','"oi"'],2,'5 é um número inteiro: não tem parte decimal.'),
    q('Para que serve um teclado?', ['Digitar letras e números','Mostrar imagens','Imprimir folhas','Guardar vídeos'],0,'O teclado permite enviar letras, números e comandos ao computador.'),
    q('Qual peça mostra as imagens do computador?', ['Teclado','Monitor','Mouse','Microfone'],1,'O monitor é a tela onde vemos as imagens e os textos.'),
    q('Qual dispositivo usamos para clicar?', ['Mouse','Impressora','Caixa de som','Memória RAM'],0,'O mouse move o ponteiro e permite clicar em botões.'),
    q('O que é hardware?', ['A parte física do computador','Um jogo instalado','Uma página da internet','Uma senha'],0,'Hardware é tudo aquilo que podemos tocar, como teclado e monitor.'),
    q('O que é software?', ['Uma peça de plástico','Um programa ou aplicativo','Um tipo de tomada','Uma mesa de computador'],1,'Software é o nome dado a programas e aplicativos.'),
    q('Para que serve uma lista na programação?', ['Guardar vários itens juntos','Apagar todos os dados','Desligar o teclado','Mudar o tamanho da janela'],0,'Uma lista guarda itens em sequência, como nomes de criaturas.'),
    q('O que a palavra if significa em um programa?', ['Se','Repetir','Somar','Guardar'],0,'if significa "se" e permite tomar decisões.'),
    q('O que significa repetir uma ação?', ['Fazer a mesma coisa mais de uma vez','Fazer uma coisa ao contrário','Apagar uma instrução','Fechar o computador'],0,'Laços de repetição fazem uma ação acontecer várias vezes.'),
    q('Qual símbolo usamos para somar?', ['-','+','/','*'],1,'O sinal + faz a soma de dois valores.'),
    q('Em qual destes arquivos geralmente escrevemos Python?', ['foto.png','musica.mp3','jogo.py','video.mp4'],2,'Arquivos .py costumam guardar código Python.'),
    q('Qual destes nomes costuma indicar um arquivo JavaScript?', ['index.js','foto.jpg','som.mp3','icone.png'],0,'Arquivos com final .js normalmente guardam código JavaScript.'),
    q('O que um algoritmo é?', ['Uma sequência de passos','Um cabo do computador','Uma fotografia','Uma janela aberta'],0,'Algoritmo é uma lista de passos para resolver uma tarefa.'),
    q('Para que serve salvar um jogo?', ['Guardar o progresso para depois','Começar sempre do zero','Apagar os personagens','Aumentar a velocidade da internet'],0,'Salvar registra seu progresso para continuar mais tarde.')
  ];
  const medium=[
    q('O DSMON tem 2 moedas e ganha mais 2. Quantas moedas ficam?', ['3','4','5','6'],1,'Somamos 2 + 2 e chegamos a 4.'),
    q('Se vidas = 3, qual valor está guardado?', ['1','2','3','4'],2,'A variável vidas guarda o número que aparece após =.', 'vidas = 3'),
    q('O que aparece ao executar este código?', ['"Oi"','"Tchau"','"Python"','Nada'],0,'print mostra o texto que está entre aspas.', 'print("Oi")'),
    q('Quanto vale pontos depois da soma?', ['2','3','4','5'],2,'pontos começa com 2 e ganha mais 2: fica 4.', 'pontos = 2\npontos = pontos + 2'),
    q('No exemplo, o que acontece se chover?', ['O personagem usa guarda-chuva','O personagem salta','O personagem dorme','O personagem nada'],0,'if verifica uma condição. Quando ela é verdadeira, faz a ação indicada.', 'if chover:\n    usar_guarda_chuva()'),
    q('Uma lista guarda "Ana" e "Bia". Quantos nomes há?', ['1','2','3','4'],1,'Há dois nomes na lista.', 'nomes = ["Ana", "Bia"]'),
    q('Para que serve uma função?', ['Reunir passos que podemos usar de novo','Mudar a cor do monitor','Aumentar a memória física','Apagar todo o jogo'],0,'Funções são instruções com nome que podemos chamar quando precisar.'),
    q('O que o comando repetir 3 vezes faz?', ['Age uma vez','Age duas vezes','Age três vezes','Nunca age'],2,'Repetir 3 vezes significa executar a ação 3 vezes.'),
    q('Se hp = 0, a criatura ainda tem vida?', ['Sim, tem 10 pontos','Sim, tem 1 ponto','Não, está com zero','Sim, tem 5 pontos'],2,'HP igual a zero significa que não restam pontos de vida.', 'hp = 0'),
    q('Qual símbolo indica uma comparação de igualdade em Python?', ['=','==','+','-'],1,'Em Python, == compara dois valores. Um único = guarda um valor.'),
    q('O que é corrigir um bug?', ['Encontrar e consertar um erro','Criar outro erro','Apagar os personagens','Aumentar o brilho'],0,'Bug é o nome dado a um problema no programa.'),
    q('Se a porta está fechada, o que o código faz?', ['Abre a porta','Fecha a porta novamente','Apaga a chave','Desliga o jogo'],0,'O comando é executado quando a condição do if é verdadeira.', 'if porta_fechada:\n    abrir_porta()'),
    q('Quanto vale a soma?', ['1','2','3','4'],2,'A conta é simples: 1 + 2 é igual a 3.', 'soma = 1 + 2'),
    q('O que significa True em programação?', ['Falso','Verdadeiro','Vazio','Número quebrado'],1,'True representa verdadeiro.'),
    q('O que significa False em programação?', ['Verdadeiro','Positivo','Falso','Repetir'],2,'False representa falso.'),
    q('O que uma lista de compras guarda?', ['Vários produtos','A temperatura do monitor','A senha do teclado','Só a cor da tela'],0,'Listas permitem guardar vários itens juntos.'),
    q('Por que testamos um programa?', ['Para conferir se funciona','Para gastar mais memória','Para mudar a fonte automaticamente','Para fechar a internet'],0,'Testar ajuda a descobrir se as instruções funcionam.'),
    q('O que uma função chamada curar() pode representar no jogo?', ['Uma ação de cura','Uma imagem do mapa','Uma tecla quebrada','Uma mensagem de erro'],0,'Funções podem ter nomes que lembram a ação que realizam.'),
    q('Se temos 5 poções e usamos 1, quantas restam?', ['5','3','4','6'],2,'Tirando uma poção de cinco: 5 - 1 = 4 poções.'),
    q('Por que uma variável tem nome?', ['Para sabermos qual informação ela guarda','Para aumentar o som','Para desligar o jogo','Para impedir salvar'],0,'Nomes como hp e pontos ajudam a entender o que está guardado.')
  ];
  const hard=[
    h('Qual linha de Python mostra "Oi" na tela?', ['print("Oi")','input("Oi")','if "Oi"','total = "Oi"'],0,'print é o comando usado para mostrar mensagens na tela.', ['print("Oi")',"print('Oi')"],'Dica: o comando que mostra mensagens começa com print.'),
    h('Qual linha guarda o número 2 em vidas?', ['vidas == 2','vidas = 2','vidas + 2','vidas > 2'],1,'Um único = guarda um valor numa variável.', ['vidas = 2'],'Dica: para guardar um número em Python, usamos =.'),
    h('Qual linha soma 1 e 1 em Python?', ['1 - 1','1 * 1','1 + 1','1 / 1'],2,'O sinal + representa a soma.', ['1 + 1'],'Dica: escolha a linha que usa o sinal de soma.'),
    h('Qual linha mostra o número 3?', ['print(3)','input(3)','if 3','vida = 3'],0,'print(3) mostra o número 3 na tela.', ['print(3)'],'Dica: print mostra coisas na tela.'),
    h('Qual linha guarda o texto "Ana" em nome?', ['nome + "Ana"','nome == "Ana"','nome = "Ana"','nome > "Ana"'],2,'O texto fica entre aspas e = guarda o valor.', ['nome = "Ana"',"nome = 'Ana'"],'Dica: textos ficam entre aspas; = guarda valores.'),
    h('Qual linha cria uma lista vazia em Python?', ['itens = 0','itens = []','itens = 5','itens == []'],1,'Colchetes [] representam uma lista vazia.', ['itens = []'],'Dica: uma lista usa colchetes.'),
    h('Qual linha verifica se hp é maior que zero em Python?', ['if hp > 0:','if hp = 0:','if hp + 0:','if hp < 0:'],0,'O símbolo > significa maior que, e if verifica uma condição.', ['if hp > 0:'],'Dica: maior que usa >. Uma linha if termina com :.'),
    h('Qual linha de Python repete enquanto hp for maior que zero?', ['if hp > 0:','while hp > 0:','print(hp)','hp = 0'],1,'while repete uma ação enquanto a condição for verdadeira.', ['while hp > 0:'],'Dica: while significa "enquanto".'),
    h('Qual linha mostra "Pronto" em Python?', ['print("Pronto")','if "Pronto"','input(2)','pontos = 3'],0,'print exibe na tela o texto entre aspas.', ['print("Pronto")',"print('Pronto')"],'Dica: print serve para mostrar mensagens.'),
    h('Qual linha guarda o número 10 em pontos?', ['pontos = 10','pontos == 10','pontos + 10','pontos < 10'],0,'A variável pontos recebe o valor 10 com =.', ['pontos = 10'],'Dica: use o sinal = para guardar.'),
    h('Qual linha cria uma variável em JavaScript?', ['let vida = 5','vida === 5','if vida 5','print vida 5'],0,'Em JavaScript, let permite criar uma variável.', ['let vida = 5','let vida = 5;'],'Dica: let significa que vamos criar uma variável.'),
    h('Qual linha guarda 4 em total em Python?', ['total > 4','total == 4','total = 4','total - 4'],2,'O sinal = coloca 4 dentro da variável total.', ['total = 4'],'Dica: pense na variável como uma caixinha para guardar 4.'),
    h('Qual linha mostra um texto em JavaScript?', ['console.log("Oi")','const = "Oi"','if "Oi"','true = "Oi"'],0,'console.log mostra uma mensagem no console do navegador.', ['console.log("Oi")',"console.log('Oi')",'console.log("Oi");',"console.log('Oi');"],'Dica: console.log mostra algo no console.'),
    h('Qual linha guarda verdadeiro em Python?', ['ativo = False','ativo = True','ativo = "não"','ativo = 0'],1,'Em Python, True representa verdadeiro.', ['ativo = True'],'Dica: True significa verdadeiro.'),
    h('Qual linha soma 2 ao total em Python?', ['total = total - 2','total = total + 2','total = total * 0','total = 2 - total'],1,'Pegamos o valor atual e adicionamos 2.', ['total = total + 2'],'Dica: + é o sinal de soma.'),
    h('Qual linha verifica se uma porta está aberta?', ['if porta_aberta:','print(porta_aberta)','porta = 0','porta + 1'],0,'if verifica uma condição antes de executar uma ação.', ['if porta_aberta:'],'Dica: if quer dizer "se".'),
    h('Qual linha cria uma função chamada andar em Python?', ['if andar:','def andar():','print(andar)','andar = 1'],1,'def começa a criação de uma função em Python.', ['def andar():'],'Dica: funções em Python começam com def.'),
    h('Qual linha cria uma lista com 1 e 2 em Python?', ['numeros = (1 + 2)','numeros = [1, 2]','numeros = 12','numeros == [1, 2]'],1,'Listas usam colchetes, e a vírgula separa os itens.', ['numeros = [1, 2]'],'Dica: listas usam [ e ].'),
    h('Qual linha guarda 7 em energia em JavaScript?', ['let energia = 7','energia == 7','energia + 7','if energia 7'],0,'let cria uma variável, e = guarda o número.', ['let energia = 7','let energia = 7;'],'Dica: use let e =.'),
    h('Qual linha mostra o valor da variável hp em Python?', ['hp = 0','if hp:','print(hp)','hp + 1'],2,'print(hp) mostra o valor guardado na variável.', ['print(hp)'],'Dica: para mostrar algo, use print.')
  ];
  root.DSMONBeginnerQuizQuestions=Object.freeze({easy,medium,hard});
})(typeof window!=='undefined'?window:globalThis);
