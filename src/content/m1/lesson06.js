export default {
  id: 'm1l06',
  moduleId: 'm1',
  number: 6,
  title: 'Operadores aritméticos, relacionais e lógicos',
  durationMinutes: 24,

  objectives: [
    'Aplicar os operadores aritméticos `+`, `-`, `*`, `/` e `%` em cálculos de contexto real',
    'Explicar o comportamento da divisão inteira e do resto com números negativos',
    'Atualizar variáveis com operadores compostos e com incremento e decremento',
    'Montar condições com operadores relacionais e combiná-las com `&&`, `||` e `!`',
    'Resolver problemas de precedência usando parênteses',
  ],

  prerequisites: [
    'Ter concluído a aula "Tipos de referência e conversão de tipos"',
    'Ter concluído a aula "Variáveis e tipos primitivos"',
    'Saber declarar variáveis `int`, `double` e `boolean` e imprimir com `System.out.println`',
    'Conseguir prever o valor de uma variável passo a passo, no papel',
  ],

  intro: [
    { t: 'p', text: 'Todo programa que faz alguma coisa de verdade precisa **calcular**: preço com desconto, média de notas, temperatura de Fahrenheit para Celsius, saldo depois do pagamento. Esses cálculos saem dos **operadores aritméticos** — os cinco símbolos que o Java oferece para somar, subtrair, multiplicar, dividir e achar o resto da divisão.' },
    { t: 'p', text: 'Nesta aula você vai percorrer os cinco aritméticos (e os atalhos `+=` e `++`), descobrir por que `17 / 5` vale 3, aprender os operadores **relacionais**, que comparam dois valores e devolvem `true` ou `false`, e os **lógicos** (`&&`, `||`, `!`), que combinam comparações. Fecha com a precedência — a ordem em que o Java resolve expressões — e com o `+` que também junta textos.' },
    { t: 'p', text: 'Uma analogia para fixar: pense nos operadores como as teclas de uma calculadora. Cada uma tem uma função fixa, mas a **ordem em que você aperta** muda o resultado: `2 + 3 * 4` dá 14; se você apertar `(2 + 3) * 4`, dá 20. Programar é decidir essa ordem com precisão.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'A melhor forma de fixar o conteúdo é **prever a saída no papel** antes de rodar cada exemplo. Se a sua previsão divergir, o erro está em uma de três causas clássicas: precedência, divisão inteira ou concatenação de texto.' },
  ],

  theory: [
    { t: 'h2', text: 'Aritméticos: os cinco operadores e seus atalhos' },
    { t: 'p', text: 'O Java tem exatamente cinco operadores aritméticos binários. Os dois primeiros não costumam causar surpresa; os três seguintes guardam detalhes que derrubam muita prova de entrevista.' },
    { t: 'table', headers: ['Operador', 'Significado', 'Exemplo', 'Resultado'], rows: [
      ['`+`', 'soma', '`7 + 3`', '`10`'],
      ['`-`', 'subtração', '`7 - 3`', '`4`'],
      ['`*`', 'multiplicação', '`7 * 3`', '`21`'],
      ['`/`', 'divisão', '`7 / 3`', '`2` (com dois `int`)'],
      ['`%`', 'resto da divisão', '`7 % 3`', '`1`'],
    ] },
    { t: 'code', lang: 'java', caption: 'Preco.java', code: `class Preco {
    public static void main(String[] args) {
        double precoUnitario = 12.5;
        int quantidade = 4;
        double total = precoUnitario * quantidade;
        double frete = 5.0;
        double geral = total + frete;
        System.out.println("Total: " + total);
        System.out.println("Geral: " + geral);
    }
}` },
    { t: 'p', text: 'Na linha `double total = precoUnitario * quantidade;` o `*` multiplica `12.5` por `4` e produz `50.0`. Na linha `double geral = total + frete;` o `+` soma o frete ao total, resultando em `55.0`. Repare que `quantidade` é `int` e `precoUnitario` é `double`: o Java converte o `int` para `double` antes de multiplicar — a regra de conversão implícita da aula anterior entra em ação sozinha aqui.' },
    { t: 'p', text: 'Escrever o cálculo inteiro toda vez é trabalhoso e propenso a erro: `total = total + frete` repete a variável duas vezes. Por isso existem os **operadores compostos**, que são atalhos da mesma conta: `total += frete` significa `total = total + frete`. Eles existem para os cinco aritméticos: `+=`, `-=`, `*=`, `/=` e `%=`.' },
    { t: 'code', lang: 'java', caption: 'Incremento.java', code: `class Incremento {
    public static void main(String[] args) {
        int pontos = 10;
        pontos += 5;
        int depoisDoPostfix = pontos++;
        int antesDoPrefix = ++pontos;
        System.out.println("Depois do postfix: " + depoisDoPostfix);
        System.out.println("Antes do prefix: " + antesDoPrefix);
        System.out.println("Pontos finais: " + pontos);
    }
}` },
    { t: 'p', text: 'Na linha `pontos += 5;` o acumulador vai de 10 para 15. Na linha `int depoisDoPostfix = pontos++;` o **pós-fixo** entrega primeiro o valor atual (`15` vai para a variável) e incrementa depois — `pontos` passa a valer 16. Na linha `int antesDoPrefix = ++pontos;` o **pré-fixo** faz o contrário: incrementa primeiro (17) e entrega o valor já incrementado. Por isso a saída é `Depois do postfix: 15`, `Antes do prefix: 17` e `Pontos finais: 17`.' },
    { t: 'note', kind: 'info', title: 'Onde a diferença entre `x++` e `++x` aparece', text: 'Quando o incremento está sozinho em uma linha, as duas formas fazem exatamente a mesma coisa. A diferença só importa quando o valor é **usado na mesma expressão** em que o incremento acontece — como nas duas linhas acima. Fora desse contexto, prefira a forma que a equipe do projeto usa e não gaste energia com a escolha.' },

    { t: 'h2', text: 'Divisão inteira e resto' },
    { t: 'p', text: 'A divisão é o operador que mais engana. Quando **os dois lados são `int`**, o resultado é `int`: a parte decimal é cortada, em direção a zero. Basta um dos lados ser `double` para a divisão passar a ser decimal. E o `%` devolve o **resto** da mesma divisão — a conta que você aprendeu na escola: `17 / 5` dá 3 e `17 % 5` dá 2, porque 5 vezes 3 é 15 e sobram 2.' },
    { t: 'code', lang: 'java', caption: 'DivisaoResto.java', code: `class DivisaoResto {
    public static void main(String[] args) {
        int total = 17;
        int porPessoa = total / 5;
        int sobra = total % 5;
        double media = (double) total / 5;
        System.out.println("Por pessoa: " + porPessoa);
        System.out.println("Sobra: " + sobra);
        System.out.println("Media exata: " + media);
    }
}` },
    { t: 'p', text: 'Na linha `int porPessoa = total / 5;` os dois operandos são `int`, então a divisão é inteira: `17 / 5` vale **3**, e o 0.4 é descartado. Na linha `int sobra = total % 5;` o resto é **2**. Já na linha `double media = (double) total / 5;` o casting converte `17` para `17.0` **antes** da divisão acontecer — como um dos lados virou `double`, o resultado é decimal: `3.4`. Essa é a correção padrão de uma média errada: garanta que pelo menos um dos lados da divisão seja decimal.' },
    { t: 'p', text: 'Com números negativos a divisão truncada em Java caminha em direção a **zero** (não para o inteiro menor), e o sinal do resto segue o **dividendo**, o número da esquerda. Vale decorar com a tabela abaixo, porque é a fonte de erros silenciosos em cálculos de saldo e de resto de pagamento.' },
    { t: 'table', headers: ['Expressão', 'Resultado', 'Por quê'], rows: [
      ['`17 / 5`', '`3`', 'divisão inteira truncada'],
      ['`-17 / 5`', '`-3`', 'trunca em direção a zero, não para -4'],
      ['`17 % 5`', '`2`', 'sobra de 5 x 3 = 15'],
      ['`-17 % 5`', '`-2`', 'o sinal vem do dividendo (-17)'],
      ['`17 % -5`', '`2`', 'o sinal continua vindo do dividendo (17)'],
    ] },

    { t: 'h2', text: 'Operadores relacionais: comparações que viram booleano' },
    { t: 'p', text: 'Os seis operadores relacionais comparam dois valores e **sempre produzem um booleano** — `true` ou `false`. São eles: `==` (igual), `!=` (diferente), `<`, `>`, `<=` (menor ou igual) e `>=` (maior ou igual). Repare que `=` (um sinal) é **atribuição**, que guarda um valor; `==` (dois sinais) é **comparação**, que pergunta se os valores são iguais. Essa distinção será decisiva na próxima aula, quando as comparações entrarem dentro de um `if`.' },
    { t: 'code', lang: 'java', caption: 'Relacionais.java', code: `class Relacionais {
    public static void main(String[] args) {
        int nota = 72;
        int limite = 100;
        boolean passou = nota >= 60;
        boolean dentroDoLimite = nota <= limite;
        boolean eraMaior = nota > 70;
        System.out.println("Passou: " + passou);
        System.out.println("Dentro do limite: " + dentroDoLimite);
        System.out.println("Era maior que 70: " + eraMaior);
    }
}` },
    { t: 'p', text: 'Na linha `boolean passou = nota >= 60;` a comparação `72 >= 60` é avaliada e o resultado `true` é guardado na variável. Na linha `boolean dentroDoLimite = nota <= limite;` os dois lados são `int`, então a comparação é direta: `72 <= 100` também é `true`. Na linha `boolean eraMaior = nota > 70;` temos `72 > 70`, de novo verdadeiro. Note que os relacionais **não alteram** as variáveis comparadas: eles apenas perguntam.' },
    { t: 'p', text: 'Os relacionais respeitam a conversão de tipos da aula anterior: ao comparar `int` com `double`, o Java converte o lado menor antes de comparar, de modo que `2 == 2.0` é verdadeiro. Cuidado especial ao comparar **texto**: para `String`, o `==` compara endereços de memória, não as letras — existe um método próprio (`equals`) para comparar conteúdo, que você usará em breve. Para números, o `==` é exatamente o que você quer.' },

    { t: 'h2', text: 'Operadores lógicos: `&&`, `||` e `!`' },
    { t: 'p', text: 'Raramente uma decisão depende de uma única comparação. Os operadores lógicos combinam condições booleanas: `&&` significa **E** (ambas precisam ser verdadeiras), `||` significa **OU** (pelo menos uma precisa ser verdadeira) e `!` **inverte** um booleano.' },
    { t: 'table', headers: ['`A`', '`B`', '`A && B`', '`A || B`'], rows: [
      ['verdadeiro', 'verdadeiro', 'verdadeiro', 'verdadeiro'],
      ['verdadeiro', 'falso', 'falso', 'verdadeiro'],
      ['falso', 'verdadeiro', 'falso', 'verdadeiro'],
      ['falso', 'falso', 'falso', 'falso'],
    ] },
    { t: 'p', text: 'O Java avalia da esquerda para a direita e **para assim que o resultado já está decidido** — é o chamado **curto-circuito**. Em `A && B`, se `A` for falso, `B` nem é avaliada (o resultado já é falso). Em `A || B`, se `A` for verdadeiro, `B` é pulada (o resultado já é verdadeiro). Isso tem uma aplicação prática imediata: na expressão `divisor != 0 && total / divisor > 10`, se `divisor` for zero o primeiro lado é falso e a divisão **nunca acontece** — sem curto-circuito, o programa cairia em divisão por zero.' },
    { t: 'code', lang: 'java', caption: 'Logicos.java', code: `class Logicos {
    public static void main(String[] args) {
        int idade = 20;
        boolean maiorDeIdade = idade >= 18;
        boolean temDocumento = true;
        boolean podeEntrar = maiorDeIdade && temDocumento;
        boolean semDocumento = !temDocumento;
        boolean peloMenosUm = maiorDeIdade || temDocumento;
        System.out.println("Pode entrar: " + podeEntrar);
        System.out.println("Sem documento: " + semDocumento);
        System.out.println("Pelo menos um: " + peloMenosUm);
    }
}` },
    { t: 'p', text: 'Na linha `boolean podeEntrar = maiorDeIdade && temDocumento;` os dois lados são verdadeiros, então o `&&` devolve `true`. Na linha `boolean semDocumento = !temDocumento;` o `!` inverte `true` em `false`. Na linha `boolean peloMenosUm = ...` o `||` devolve `true` porque ao menos um dos lados é verdadeiro. Repare que os nomes das variáveis booleanas são **perguntas sem interrogativo**: `podeEntrar`, `semDocumento` — ao ler em voz alta, o código se explica sozinho.' },

    { t: 'h2', text: 'Precedência: a ordem em que o Java resolve' },
    { t: 'p', text: 'Quando vários operadores aparecem na mesma expressão, o Java aplica uma ordem fixa. Da mais forte para a mais fraca: **parênteses**, operadores unários (`!`, `++`, `--`), depois `*` `/` `%`, depois `+` `-`, depois os relacionais, depois `&&` e por fim `||`. A atribuição é sempre a última.' },
    { t: 'table', headers: ['Prioridade', 'Operadores', 'Exemplo e resultado'], rows: [
      ['1 (mais alta)', 'parênteses', '`(2 + 3) * 4` vale `20`'],
      ['2', '`*`, `/`, `%`', '`2 + 3 * 4` vale `14`'],
      ['3', '`+`, `-`', '`10 - 3 - 2` vale `5` (da esquerda para a direita)'],
      ['4', 'relacionais (`>=`, `==`...)', 'comparação produz o `boolean` usado depois'],
      ['5', '`&&`', 'avaliado antes do `||` em `a || b && c`'],
      ['6 (mais fraca)', '`||` e atribuição', 'últimos a serem resolvidos'],
    ] },
    { t: 'p', text: 'Os dois exemplos numéricos são os que mais pegam: `2 + 3 * 4` vale **14** porque a multiplicação acontece antes da soma; com parênteses, `(2 + 3) * 4` vale **20**. Em caso de dúvida, use parênteses: eles nunca alteram o resultado quando a ordem já está correta, e deixam a intenção explícita para quem lê o código — inclusive para você, daqui a três meses.' },

    { t: 'h2', text: 'O `+` que também junta textos' },
    { t: 'p', text: 'O `+` é o único operador com duas personalidades: se os dois lados foren números, ele **soma**; se **um dos lados for `String`**, o Java para de calcular e passa a **juntar textos**, convertendo o número em texto na hora. Essa regra, combinada com a precedência, é a origem de um dos erros de saída mais comuns de quem está começando.' },
    { t: 'code', lang: 'java', caption: 'Concatenacao.java', code: `class Concatenacao {
    public static void main(String[] args) {
        int a = 2;
        int b = 3;
        System.out.println("Valor: " + a + b);
        System.out.println("Soma: " + (a + b));
        System.out.println(a + b + " e a soma");
    }
}` },
    { t: 'p', text: 'Na linha `System.out.println("Valor: " + a + b);` a avaliação corre da esquerda para a direita: `"Valor: " + a` já produz o texto `Valor: 2`, e o segundo `+` encontra um **texto**, então apenas concatena `3` — o resultado é `Valor: 23`, não `Valor: 5`. Na linha seguinte, os parênteses em `(a + b)` forçam a aritmética primeiro: `Soma: 5`. Na última linha, os dois primeiros termos são `int`, então a soma acontece antes de o texto entrar: `5 e a soma`. A regra de ouro: **quando quiser somar, separe a soma com parênteses ou guarde o resultado em uma variável antes de concatenar**.' },
    { t: 'note', kind: 'info', title: 'Concatenar cria novos objetos', text: 'Cada concatenação produz um novo `String` na memória e a variável passa a apontar para o texto novo — a regra de referências da aula anterior continua valendo. Em trechos pequenos isso é irrelevante; o cuidado com o volume de concatenações aparece mais adiante no curso, quando estudarmos desempenho.' },
  ],

  commonMistakes: [
    { title: 'Dividir dois inteiros esperando um decimal', text: 'Em `int media = soma / 3;` a parte decimal é cortada: soma 20 e você receberá 6, não 6.66. O erro é silencioso — o programa compila e roda, só entrega um número errado. A correção é garantir que pelo menos um dos lados seja decimal, por exemplo `(double) soma / 3`, ou guardar o resultado em uma variável `double` com um dos operandos já convertido.' },
    { title: 'Ignorar a precedência e ler a expressão de cima para baixo', text: 'A expressão `2 + 3 * 4` vale **14**, não 20: a multiplicação tem prioridade sobre a soma. Quem lê como uma calculadora de fita única erra o resultado sem nenhum aviso do compilador. Quando a ordem for importante, escreva os parênteses — `(2 + 3) * 4` deixa a intenção explícita e elimina a dúvida de leitura.' },
    { title: 'Esperar que o resto seja sempre um número positivo', text: 'Em Java o sinal do resto segue o **dividendo**: `-17 % 5` resulta em `-2`, não em `3`. Se o seu cálculo de saldo ou de parcela depende de um resto sempre positivo, você precisa tratar o sinal explicitamente — e a primeira parte é conhecer a regra, que é diferente da regra de arredondamento que algumas pessoas trazem da escola.' },
    { title: 'Achar que `++` sempre entrega o valor já incrementado', text: 'Em `int y = x++;` a variável `y` recebe o valor **anterior** de `x` e o incremento acontece em seguida. Em `int y = ++x;`, `y` recebe o valor já incrementado. Trocar as duas formas muda o resultado de uma linha inteira, e o compilador não avisa — porque as duas estão sintaticamente corretas. Se a diferença importar na sua expressão, use parênteses e teste no papel.' },
    { title: 'Comparar texto com `==`', text: 'Para `String`, o operador `==` compara **endereços de memória**, não as letras. Duas variáveis apontando para textos diferentes, mesmo com o mesmo conteúdo, produzem `false`. Para comparar conteúdo de texto existe o método `equals`, que você usará a partir das próximas aulas. Com números primitivos, o `==` continua sendo exatamente o operador certo.' },
  ],

  bestPractices: [
    { title: 'Use parênteses para documentar a intenção', text: 'Mesmo quando a precedência já garante o resultado, agrupar a expressão principal com parênteses — `(subtotal - desconto) + frete` — remove a necessidade de quem lê decorar a tabela de prioridade. É a forma mais barata de escrever código autoexplicativo, e não tem custo de desempenho.' },
    { title: 'Acumule com os operadores compostos', text: 'Sempre que a variável atualiza com ela mesma, prefira `total += frete` a `total = total + frete`. A versão curta repete menos o nome da variável (menos risco de digitar o nome errado) e deixa claro que o valor está sendo **acumulado**, não substituído.' },
    { title: 'Calcule primeiro, concatene depois', text: 'Guarde o resultado em uma variável com nome próprio (`double total = ...`) e imprima em seguida. Isso separa aritmética de apresentação, evita o problema do `Valor: 23` e facilita depurar: você pode imprimir a variável isolada e conferir o número antes de montar a frase final.' },
    { title: 'Dê nomes de predicado aos booleanos', text: 'Em vez de reescrever `nota >= 60 && frequencia >= 75` em vários lugares, guarde o resultado em uma variável como `boolean aprovado = ...`. O código passa a ser lido como uma frase, a condição é testada em um lugar só e a próxima aula (condicionais) fica muito mais natural.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Os cinco aritméticos são `+`, `-`, `*`, `/` e `%`; os atalhos `+=`, `-=`, `*=`, `/=` e `%=` atualizam a variável com a mesma conta.',
      'Divisão entre dois `int` **trunca**: `17 / 5` vale 3; `17 % 5` vale 2 (o resto). Para decimal, converta um dos lados para `double`.',
      'Com negativos, a divisão trunca em direção a **zero** e o resto assume o **sinal do dividendo**: `-17 % 5` vale -2.',
      '`x++` entrega o valor atual e incrementa depois; `++x` incrementa antes de entregar — a diferença só aparece quando o valor é usado na mesma expressão.',
      'Relacionais (`==`, `!=`, `<`, `>`, `<=`, `>=`) sempre produzem um `boolean`; `=` é atribuição, `==` é comparação.',
      'Lógicos combinam condições: `&&` exige as duas verdadeiras, `||` basta uma, `!` inverte — e o **curto-circuito** evita avaliar o que já não importa.',
      'A precedência resolve `*` antes de `+` e `&&` antes de `||`; use parênteses para tornar a intenção explícita.',
      'O `+` vira concatenação quando um dos lados é `String`: `"Valor: " + a + b` dá `Valor: 23`, enquanto `(a + b)` dá a soma.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Agora que você sabe comparar e combinar condições, a próxima aula coloca as comparações para trabalhar: você aprenderá `if` e `else` para fazer o programa **escolher** um caminho — com validações de nota, faixa etária e situação de aluno.' },
  ],

  exercises: [
    {
      id: 'm1l06e1',
      type: 'mc',
      question: 'Qual é o valor da expressão `17 / 5` quando os dois operandos são do tipo `int`?',
      options: ['3', '3.4', '4', '2'],
      answer: 0,
      explanation: 'Como os dois lados são `int`, a divisão é **inteira** e trunca a parte decimal: `17 / 5` vale **3**. A alternativa `3.4` só apareceria se um dos lados fosse `double` (por exemplo `(double) 17 / 5`); `4` seria arredondamento para cima, que não existe na divisão inteira de Java; e `2` é o **resto** (`17 % 5`), não o quociente.',
    },
    {
      id: 'm1l06e2',
      type: 'code',
      question: 'Qual é a saída exata do programa abaixo?',
      code: 'int x = 10;\nx += 5;\nint y = x++;\nSystem.out.println(y + " " + x);',
      lang: 'java',
      options: ['15 16', '16 16', '15 15', '16 15'],
      answer: 0,
      explanation: 'Na linha `x += 5;` o valor passa a 15. Em `int y = x++;` o pós-fixo entrega primeiro o valor atual, então `y` fica com **15** e `x` é incrementada para **16** — a impressão mostra `15 16`. A alternativa `16 16` supõe que `x++` devolve já incrementado (comportamento do `++x`); `15 15` esquece o incremento; `16 15` inverte a ordem dos dois acontecimentos.',
    },
    {
      id: 'm1l06e3',
      type: 'tf',
      question: 'A expressão `-17 % 5` resulta em `-2`, porque em Java o resto assume o sinal do número da esquerda (o dividendo).',
      answer: true,
      explanation: 'Correto: o sinal do resto em Java vem do **dividendo**. `-17` é dividido por `5` com quociente -3 (a divisão trunca em direção a zero) e sobra -2, porque -3 x 5 = -15, e -17 - (-15) = -2. Se o resto viesse do divisor ou sempre positivo, o resultado seria 3 — e esse é justamente o engano que este exercício combate.',
    },
    {
      id: 'm1l06e4',
      type: 'code',
      question: 'Qual é a saída das duas linhas impressas pelo programa abaixo?',
      code: 'int a = 2;\nint b = 3;\nSystem.out.println("Valor: " + a + b);\nSystem.out.println("Soma: " + (a + b));',
      lang: 'java',
      options: ['Valor: 5 e Soma: 5', 'Valor: 23 e Soma: 5', 'Valor: 23 e Soma: 23', 'Erro de compilacao'],
      answer: 1,
      explanation: 'Na primeira impressão, a avaliação vai da esquerda para a direita: `"Valor: " + a` vira o texto `Valor: 2` e o segundo `+` encontra um texto, logo apenas concatena `3` → `Valor: 23`. Na segunda, os parênteses forçam a aritmética antes: `2 + 3` = 5 → `Soma: 5`. A alternativa `Valor: 5` erraria a ordem de avaliação; `Valor: 23 e Soma: 23` ignora o efeito dos parênteses; e não há erro de compilação, pois a concatenação de `int` com `String` é válida.',
    },
    {
      id: 'm1l06e5',
      type: 'short',
      question: 'Explique o que fazem os operadores `&&` e `||` e qual é o efeito do curto-circuito na avaliação de uma expressão.',
      keywords: [
        ['&&', 'e logico', 'as duas', 'ambos'],
        ['||', 'ou logico', 'pelo menos uma', 'qualquer uma'],
        ['curto', 'corta', 'para de avaliar', 'nao avalia'],
      ],
      answerText: 'O `&&` só é verdadeiro quando as duas condições são verdadeiras e o `||` é verdadeiro quando pelo menos uma é; por causa do curto-circuito, o Java para de avaliar assim que o resultado já está decidido — com `&&` se a primeira condição for falsa, e com `||` se a primeira for verdadeira.',
      explanation: 'Os dois operadores são as colunas da combinação booleana: `&&` exige todas verdadeiras, `||` aceita qualquer uma. O **curto-circuito** é a otimização que evita avaliar o restante da expressão quando o desfecho já não pode mudar — e ela também protege contra erros, como não tentar dividir por zero quando o teste `divisor != 0` já falhou.',
    },
  ],

  challenge: {
    id: 'm1l06c1',
    title: 'Orçamento de uma compra',
    fileName: 'Orcamento.java',
    prompt: 'Escreva `Orcamento.java`, um programa de linha reta (sem condicionais, sem laços, sem `Scanner`), que monta o orçamento de uma compra usando apenas valores fixos em **centavos**: `int precoUnitario = 4590;` (R$ 45,90), `int quantidade = 4;` e `int frete = 750;` (R$ 7,50). Calcule o subtotal multiplicando preço por quantidade, aplique um desconto de 10% usando divisão inteira por 10 e monte o total com os operadores compostos `-=` e `+=`. Imprima cada valor em reais no formato `R$ X,YY` (use divisão por 100 para a parte inteira e `% 100` para os centavos), e ao final imprima um booleano montado com operadores relacionais e lógicos indicando se o total cabe em um orçamento de R$ 200,00. A saída esperada com esses valores é: `Subtotal: R$ 183,60`, `Desconto: R$ 18,36`, `Total: R$ 172,74`, `Dentro do orcamento: true`.',
    starterCode: `class Orcamento {
    public static void main(String[] args) {
        int precoUnitario = 4590;   // centavos: R$ 45,90
        int quantidade = 4;
        int frete = 750;            // R$ 7,50

        // 1) subtotal e desconto de 10% (divisao inteira por 10)

        // 2) total usando os operadores compostos -= e +=

        // 3) impressao em reais: parte inteira com / 100 e centavos com % 100

        // 4) booleano: total cabe em 20000 centavos? (relacional + logico)
    }
}`,
    criteria: [
      'Declara precoUnitario (4590), quantidade (4) e frete (750) em centavos, sem usar ponto flutuante',
      'Calcula o subtotal por multiplicação e o desconto com divisão inteira por 10 (10% do subtotal)',
      'Monta o total com atribuição composta (`-=` para descontar e `+=` para somar o frete)',
      'Imprime cada valor em reais usando divisão por 100 e resto com % 100, no formato R$ X,YY',
      'Declara e imprime um booleano que combina operador relacional e lógico (total menor ou igual a 20000)',
      'O programa não usa condicionais, laços, Scanner nem variáveis de ponto flutuante',
    ],
    modelSolution: [
      { t: 'p', text: 'A referência abaixo mantém **tudo em centavos** para trabalhar apenas com `int` e evitar a imprecisão do ponto flutuante em dinheiro. O desconto é a décima parte do subtotal (divisão inteira), o total é montado com os operadores compostos e a impressão em reais é feita pela dupla `/ 100` e `% 100`.' },
      { t: 'code', lang: 'java', caption: 'Orcamento.java', code: `class Orcamento {
    public static void main(String[] args) {
        int precoUnitario = 4590;   // centavos: R$ 45,90
        int quantidade = 4;
        int frete = 750;            // R$ 7,50

        // Subtotal: 4590 * 4 = 18360 centavos
        int subtotal = precoUnitario * quantidade;

        // Desconto de 10%: 18360 / 10 = 1836 centavos
        int desconto = subtotal / 10;

        // Total com operadores compostos, na ordem do orcamento
        int total = subtotal;
        total -= desconto;
        total += frete;

        // Impressao em reais: / 100 inteira, % 100 os centavos
        System.out.println("Subtotal: R$ " + subtotal / 100 + "," + subtotal % 100);
        System.out.println("Desconto: R$ " + desconto / 100 + "," + desconto % 100);
        System.out.println("Total: R$ " + total / 100 + "," + total % 100);

        // Relacional + logico: o total cabe em R$ 200,00?
        boolean dentroDoOrcamento = total <= 20000 && total > 0;
        System.out.println("Dentro do orcamento: " + dentroDoOrcamento);
    }
}` },
      { t: 'p', text: 'Conferindo a conta: subtotal = 18360, desconto = 1836, total = 18360 - 1836 + 750 = **17274** centavos → `R$ 172,74`. A saída é exatamente `Subtotal: R$ 183,60`, `Desconto: R$ 18,36`, `Total: R$ 172,74`, `Dentro do orcamento: true`. Se algum valor de centavos sair com um dígito a menos (como `R$ 172,7`), falta o zero à esquerda: para isso você precisará de formatação de texto, que virá mais adiante no curso — por ora, escolha centavos sempre com dois dígitos no seu teste.' },
    ],
  },
}
