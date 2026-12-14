export default {
  id: 'm1l08',
  moduleId: 'm1',
  number: 8,
  title: 'A estrutura switch e as switch expressions',
  durationMinutes: 20,

  objectives: [
    'Escrever uma instrução `switch` com casos `int` e `String`, `break` e `default`',
    'Explicar o efeito do fall-through e escolher onde agrupar casos',
    'Aplicar switch expressions com a seta `->` e devolver valores com `yield`',
    'Verificar a exaustividade exigida pelo compilador nas switch expressions',
    'Comparar `switch` com cadeias de `if/else if` e escolher a forma adequada',
  ],

  prerequisites: [
    'Ter concluído a aula "Estruturas condicionais com if e else"',
    'Ter concluído a aula "Operadores aritméticos, relacionais e lógicos"',
    'Saber montar condições booleanas e encadear `if`, `else if` e `else`',
    'Conhecer `String` como tipo de referência e o que significa comparar valores',
  ],

  intro: [
    { t: 'p', text: 'Você já sabe montar uma cadeia `else if` para classificar uma média. Mas quando a mesma variável precisa ser comparada com muitos **valores fixos** — os sete dias da semana, os status de um pedido, os operadores de uma calculadora —, essa cadeia fica longa, repetitiva e cheia de sintaxe condicional. O `switch` existe exatamente para esse caso: ele lê **uma vez** o valor da variável e vai direto para o ramo correspondente.' },
    { t: 'p', text: 'Nesta aula você vai aprender a instrução `switch` clássica (com `case`, `break` e `default`), entender o fenômeno do **fall-through** — o motivo pelo qual um `break` esquecido muda o programa — e conhecer as **switch expressions** com a seta `->`, a forma moderna, recomendada desde o Java 14 e madura no Java 21 que usamos aqui.' },
    { t: 'p', text: 'Uma analogia: o `switch` é como a triagem de um balcão de atendimento. Em vez de perguntar ao cliente uma sequência de perguntas diferentes (`else if`), você lê **um** código de serviço e o encaminha para a fila certa — os demais guichês nem são consultados.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Digite os exemplos e **preveja a saída antes de rodar**, com atenção especial ao `break`: ele é a peça que separa um caso do outro. No fim da aula, você fará uma pequena calculadora com `switch` — a mesma estrutura que aparecerá no projeto final do módulo.' },
  ],

  theory: [
    { t: 'h2', text: 'Por que o `switch` existe' },
    { t: 'p', text: 'Imagine classificar o dia da semana com `if/else if`: seriam sete testes seguidos, todos comparando a mesma variável `dia` com valores diferentes. Funciona, mas a intenção — "escolha o ramo que corresponde ao número" — fica escondida em meio aos parênteses e às chaves. O `switch` inverte a organização: você declara **uma vez** qual variável será examinada e lista os **valores possíveis** em uma tabela de casos.' },
    { t: 'p', text: 'A estrutura geral é `switch (valor) { case r1: ... break; default: ... }`. A expressão entre parênteses é avaliada **uma única vez**; em seguida o Java procura o `case` cujo valor seja igual ao dela e executa as instruções a partir dali. O `break` encerra o `switch`; o `default` é o ramo para quando **nenhum** caso corresponde — é o equivalente ao `else` da cadeia `if/else if`.' },

    { t: 'h2', text: 'A instrução `switch`: casos, `break` e `default`' },
    { t: 'code', lang: 'java', caption: 'DiaSemana.java', code: `class DiaSemana {
    public static void main(String[] args) {
        int dia = 3;
        switch (dia) {
            case 1:
                System.out.println("Segunda-feira");
                break;
            case 2:
                System.out.println("Terca-feira");
                break;
            case 3:
                System.out.println("Quarta-feira");
                break;
            default:
                System.out.println("Dia nao previsto");
                break;
        }
        System.out.println("Fim da verificacao");
    }
}` },
    { t: 'p', text: 'Na linha `switch (dia) {` o valor `3` é avaliado. O Java compara com `case 1` (não corresponde), `case 2` (não) e `case 3` (corresponde!), então executa `Quarta-feira` e o `break` da linha seguinte derruba a execução para fora do `switch`. Os casos `default` e as linhas restantes são ignorados. Por fim, `System.out.println("Fim da verificacao");`, que está **fora** do `switch`, executa sempre — a saída é `Quarta-feira` seguida de `Fim da verificacao`. Troque `dia` para 9 e o programa imprimirá `Dia nao previsto`, porque nenhum caso casa e o `default` assume o ramo.' },
    { t: 'p', text: 'As regras de sintaxe valem fixar: cada `case` recebe um valor **fixo** compatível com o tipo da variável (um literal, não uma variável qualquer); os tipos aceitos são `byte`, `short`, `int`, `char`, `String` e enumeracoes (você verá `enum` no módulo 3); e a instrução aceita — mas não exige — o `default`. Um detalhe de comparação: quando o tipo é `String`, o `switch` compara o **conteúdo** do texto, diferente do operador `==`, que compara endereços de memória.' },
    { t: 'code', lang: 'java', caption: 'StatusPedido.java', code: `class StatusPedido {
    public static void main(String[] args) {
        String status = "enviado";
        String mensagem = "Status nao reconhecido";
        switch (status) {
            case "pago":
                mensagem = "Pagamento confirmado";
                break;
            case "enviado":
                mensagem = "Pedido a caminho";
                break;
            case "entregue":
                mensagem = "Pedido entregue";
                break;
            default:
                mensagem = "Status nao reconhecido";
                break;
        }
        System.out.println(mensagem);
    }
}` },
    { t: 'p', text: 'Na linha `switch (status) {` a variável é um `String` — a mesma forma funciona para textos. Os casos `"pago"`, `"enviado"` e `"entregue"` são literais, e o `case "enviado"` casa com o valor da variável, então `mensagem` recebe `Pedido a caminho` e o `break` interrompe a execução. Note a variável `mensagem` declarada e inicializada **antes** do `switch`: ela garante que um valor existirá mesmo se nenhum caso for atingido, evitando problema de atribuição ao final da estrutura. A saída é `Pedido a caminho`.' },

    { t: 'h2', text: 'Fall-through: quando os casos se encadeiam' },
    { t: 'p', text: 'O `break` é o que separa um caso do outro. **Sem ele, a execução continua caindo no caso seguinte** até encontrar um `break` ou o fim do `switch` — esse fenômeno se chama *fall-through* (transbordamento). Às vezes ele é um erro; outras vezes, uma ferramenta legítima para agrupar valores que compartilham a mesma ação.' },
    { t: 'code', lang: 'java', caption: 'Agrupamento.java', code: `class Agrupamento {
    public static void main(String[] args) {
        int mes = 2;
        switch (mes) {
            case 12:
            case 1:
            case 2:
                System.out.println("Verao no hemisferio sul");
                break;
            case 6:
            case 7:
            case 8:
                System.out.println("Inverno no hemisferio sul");
                break;
            default:
                System.out.println("Outra estacao");
                break;
        }
    }
}` },
    { t: 'p', text: 'Os três casos `12`, `1` e `2` **não têm `break` entre eles** — de propósito: quando o valor é 12, 1 ou 2, a execução começa no caso correspondente e desliza até a primeira instrução comum, imprimindo `Verao no hemisferio sul`. Esse é o uso correto do fall-through: **agrupar**. Com `mes = 2`, a saída é exatamente essa linha; se você trocar para `mes = 7`, o deslize para o segundo bloco produz `Inverno no hemisferio sul`.' },
    { t: 'p', text: 'O uso acidental é o pesadelo clássico: esquecer o `break` no **meio** de um caso faz a mensagem do próximo caso executar junto, silenciosamente. Se um `switch` seu imprimir duas mensagens seguidas, a primeira suspeita é um `break` faltando. Por isso a orientação profissional é manter cada caso curto e, quando não quiser transbordo, fechar sempre com `break`.' },

    { t: 'h2', text: 'Switch expressions com a seta `->`' },
    { t: 'p', text: 'A instrução `switch` clássica foi modernizada: a forma com **seta** (`->`) transforma o `switch` em uma **expressão**, ou seja, algo que produz um valor e pode ser usado do lado direito de uma atribuição. Com a seta, cada caso entrega seu próprio resultado, **não existe fall-through** (cada ramo é isolado) e o `break` deixa de fazer sentido.' },
    { t: 'code', lang: 'java', caption: 'DiaSemanaSeta.java', code: `class DiaSemanaSeta {
    public static void main(String[] args) {
        int dia = 3;
        String nome = switch (dia) {
            case 1 -> "segunda";
            case 2 -> "terca";
            case 3 -> "quarta";
            case 4 -> "quinta";
            case 5 -> "sexta";
            case 6 -> "sabado";
            case 7 -> "domingo";
            default -> "dia invalido";
        };
        System.out.println("Dia: " + nome);
    }
}` },
    { t: 'p', text: 'Na linha `String nome = switch (dia) {` o `switch` entra em contexto de expressão: cada ramo devolve um `String` e a variável recebe o valor do ramo escolhido — com `dia = 3`, `nome` fica com `quarta` e a impressão mostra `Dia: quarta`. Repare no `;` que fecha a atribuição e na ausência de `break`: com a seta, o ramo termina no fim da linha. Note também o `default -> "dia invalido";`: nas **switch expressions** o compilador exige que todos os valores possíveis estejam cobertos — para `int` e `String`, que têm infinitos valores, isso significa **obrigatoriamente um `default`**. Sem ele, o programa não compila.' },
    { t: 'note', kind: 'info', title: 'A forma com chaves continua válida', text: 'A instrução `switch` com `case` e `break` continua sendo usada e é o que você encontrará em boa parte do código de produção — inclusive na calculadora que você construirá no fim do módulo. A seta é preferível quando o `switch` produz um valor; a forma clássica permanece legítima quando ela executa ações em cada ramo.' },

    { t: 'h2', text: '`yield`: devolvendo valor de um ramo com várias linhas' },
    { t: 'p', text: 'O que acontece quando um ramo da switch expression precisa de **mais de uma instrução**? A seta aceita um bloco entre chaves, e o valor é devolvido pela palavra-chave `yield`. Ela encerra o ramo e entrega o resultado para a variável — sem ela, o bloco não teria como comunicar o valor e a compilação falharia.' },
    { t: 'code', lang: 'java', caption: 'Desconto.java', code: `class Desconto {
    public static void main(String[] args) {
        int faixa = 2;
        double desconto = switch (faixa) {
            case 1 -> 0.05;
            case 2 -> 0.10;
            default -> {
                System.out.println("Sem desconto por faixa");
                yield 0.0;
            }
        };
        System.out.println("Desconto: " + desconto);
    }
}` },
    { t: 'p', text: 'Na linha `case 1 -> 0.05;` o ramo é simples e devolve o valor direto. Já o `default` usa um **bloco**: primeiro imprime a aviso `Sem desconto por faixa` e então o `yield 0.0;` devolve o valor para a variável `desconto`. Com `faixa = 2`, o ramo do meio entrega `0.10` e a saída é apenas `Desconto: 0.1` — repare que o Java imprime `0.1`, sem o zero final: em `double`, `0.10` e `0.1` são o mesmo valor. O `yield` é a contraparte do `break`: o `break` **sai** do switch sem produzir nada; o `yield` **sai** produzindo um valor.' },

    { t: 'h2', text: 'Switch ou `if/else if`? Como escolher' },
    { t: 'p', text: 'As duas estruturas resolvem o mesmo problema — escolher um caminho —, mas cada uma é forte em um cenário. A diferença decisiva é o tipo de comparação: o `switch` faz apenas **igualdade** contra valores fixos, enquanto o `if` aceita qualquer expressão booleana, inclusive **intervalos** como `media >= 60 && media < 80`.' },
    { t: 'table', headers: ['Situação', 'Forma recomendada', 'Motivo'], rows: [
      ['Uma variável comparada a vários valores fixos (`int`, `String`)', '`switch`', 'Todos os casos ficam visíveis em uma lista, sem repetir a variável em cada linha'],
      ['Faixas e intervalos (`>=`, `<`, combinações com `&&`)', '`if/else if`', '`switch` só compara igualdade e não aceita expressões booleanas'],
      ['Duas ou três condições simples', '`if/else`', 'Menos símbolos e mais direto do que montar um `switch`'],
      ['O resultado é um valor por ramo', 'switch expression com `->`', 'Entrega o valor sem variável temporária nem `break`, e o compilador cobre todos os casos'],
    ] },
    { t: 'p', text: 'Repare que a escolha é por **legibilidade**, não por desempenho: as duas formas são equivalentes para o compilador moderno. Quando a sua intenção for "encaminhar este valor para um ramo conhecido", o `switch` expressa isso em menos linhas; quando a condição depender de comparações variadas, o `if` continua sendo a ferramenta certa. E lembre dos tipos: `switch` aceita `byte`, `short`, `int`, `char`, `String` e enumeracoes — **não** aceita `double`, `long` ou `boolean`, para esses a cadeia de `if` é o caminho.' },
    { t: 'note', kind: 'warn', title: 'Cuidados que valem o teste', text: 'Três erros derrubam a compilação ou alteram a saída: **valores repetidos** em dois `case` do mesmo `switch`, **`default` ausente** em uma switch expression com `int` ou `String`, e **`break` esquecido** na forma clássica, que deixa a execução transbordar para o próximo caso. Compile sempre que fechar um `switch` e confira esses três pontos.' },
  ],

  commonMistakes: [
    { title: 'Esquecer o `break` e deixar a execução transbordar', text: 'Na forma clássica, cada caso sem `break` continua direto no próximo até encontrar um. O resultado é uma saída com duas (ou mais) mensagens impressas, sem nenhum aviso do compilador — porque o comportamento é legal. Quando o transbordo não for intencional, feche cada caso com `break`; quando for intencional, agrupe os `case` e comente a intenção para o próximo leitor.' },
    { title: 'Usar `switch` para comparar faixas e intervalos', text: 'O `switch` só faz **igualdade** contra valores fixos: não existe `case media >= 60`. Tentar colocar uma expressão booleana em `case` é erro de compilação. Para intervalos (notas, idades, faixas de preço), continue usando a cadeia de `if/else if` que você dominou na aula anterior — é a ferramenta correta para comparações booleanas.' },
    { title: 'Esquecer o `default` em uma switch expression', text: 'Diferente da instrução clássica, em que o `default` é opcional, a switch expression com `int` ou `String` **exige** um ramo para todos os valores possíveis — sem ele o compilador acusa que o valor pode não ser coberto. Escreva o `default` sempre, mesmo que ele apenas devolva um valor de "não previsto": é ele que garante que a variável terá valor em qualquer situação.' },
    { title: 'Declarar o mesmo valor em dois `case`', text: 'Dois `case` com o mesmo literal (`case 1:` aparecendo duas vezes) não compilam: o Java acusa valor duplicado, porque a ambiguidade tornaria o encaminhamento impossível de decidir. O erro aparece cedo, na compilação — confira se você não colou um bloco de caso e esqueceu de mudar o número do segundo.' },
    { title: 'Tentar usar `switch` com `double` ou `long`', text: 'Os tipos aceitos em `switch` são `byte`, `short`, `int`, `char`, `String` e enumeracoes. `double`, `float`, `long` e `boolean` não são aceitos e a tentativa falha na compilação. Para trabalhar com esses tipos em várias condições, use `if/else if`; se o problema couber em um domínio inteiro, converta para ele antes — aplicando o que você já viu de conversão de tipos.' },
  ],

  bestPractices: [
    { title: 'Use `switch` quando a mesma variável enfrenta vários valores fixos', text: 'É o cenário ideal: todos os casos ficam visíveis em uma lista ordenada, a variável é avaliada uma única vez e a leitura não exige percorrer uma pilha de condições. O código passa a parecer a tabela de regras que o analista escreveu, o que reduz erros de interpretação em revisão.' },
    { title: 'Agrupe casos que compartilham a mesma ação', text: 'Em vez de repetir a mesma instrução em cinco ramos, empilhe os `case` sem `break` entre eles, como em `case 12: case 1: case 2:`. O agrupamento deixa explícito que aqueles valores têm tratamento idêntico e mantém o `switch` curto — é o uso legítimo do fall-through, com a intenção à vista.' },
    { title: 'Prefira a switch expression quando o ramo produz um valor', text: 'Se cada caminho apenas devolve um resultado, use a seta `->` e atribua o `switch` a uma variável: dispensa `break`, dispensa a variável temporária e permite que o compilador verifique a cobertura de todos os casos. O código encurta e o erro de caso esquecido passa a ser impossível de sair do compilador.' },
    { title: 'Mantenha cada caso com uma responsabilidade', text: 'Um caso com muitas linhas esconde o `break` e facilita o transbordo acidental. Quando um ramo precisa de cálculos, extraia o essencial para uma variável declarada antes ou devolva o valor com `yield` em bloco curto. Um `switch` em que cada caso cabe em duas ou três linhas é um `switch` fácil de revisar.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O `switch` avalia a variável **uma vez** e vai direto ao `case` correspondente; `default` é o ramo de nenhum caso — o `else` da estrutura.',
      'Na forma clássica, cada caso termina com `break`: **sem ele, a execução transborda** para o caso seguinte (fall-through).',
      'O transbordo também é usado de propósito para **agrupar** valores com o mesmo tratamento, como os meses de verão.',
      'Tipos aceitos: `byte`, `short`, `int`, `char`, `String` e enumeracoes — **não** `double`, `long` nem `boolean`.',
      'A **switch expression** com `->` produz um valor, não tem fall-through, dispensa `break` e exige cobertura completa: para `int` e `String`, o `default` é obrigatório.',
      'Ramos com várias linhas devolvem o valor com `yield`, dentro de um bloco entre chaves.',
      'Escolha por legibilidade: `switch` para igualdade contra valores fixos; `if/else if` para intervalos e combinações booleanas.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com condicionais dominadas, o próximo passo é repetir tarefas: você vai conhecer o laço `for` e aprender a imprimir sequências, acumular valores e percorrer dados sem repetir linhas de código.' },
  ],

  exercises: [
    {
      id: 'm1l08e1',
      type: 'mc',
      question: 'Com `int dia = 6;`, o que imprime este bloco? `switch (dia) { case 5: System.out.println("sexta"); break; case 6: System.out.println("sabado"); break; default: System.out.println("outro"); break; }`',
      options: ['sabado', 'sexta', 'outro', 'sexta e depois sabado'],
      answer: 0,
      explanation: 'O `switch` procura o caso igual a 6: os `case 5` nem são avaliados, então `sexta` nunca é impresso. O caso `6` casa, imprime `sabado` e o `break` encerra a estrutura — `default` fica de fora. A alternativa `sexta e depois sabado` só ocorreria se `dia` fosse 5 **e** o `case 5` estivesse sem `break`; `outro` só apareceria com um valor que não casa com nenhum caso.',
    },
    {
      id: 'm1l08e2',
      type: 'code',
      question: 'Qual é a saída do programa abaixo? Repare nos casos sem `break`.',
      code: 'int faixa = 1;\nswitch (faixa) {\n    case 1:\n        System.out.println("A");\n    case 2:\n        System.out.println("B");\n        break;\n    default:\n        System.out.println("C");\n        break;\n}\nSystem.out.println("Fim");',
      lang: 'java',
      options: ['A e depois Fim', 'A, depois B e depois Fim', 'A, depois B, depois C e depois Fim', 'B e depois Fim'],
      answer: 1,
      explanation: 'O valor 1 casa com `case 1` e imprime `A`; como **não há `break`**, a execução transborda para `case 2`, imprime `B` e o `break` derruba para fora do `switch`. O `default` não roda, pois ele só é alcançado quando nenhum caso casa. Por fim `Fim` executa fora da estrutura. A alternativa com `C` supõe transbordo até o fim; `B e depois Fim` ignoraria o primeiro caso; `A e depois Fim` esquece o transbordo.',
    },
    {
      id: 'm1l08e3',
      type: 'tf',
      question: 'É possível usar `switch` com uma variável do tipo `double` para comparar valores de ponto flutuante, como notas 6.0, 7.5 e 9.0.',
      answer: false,
      explanation: 'O `switch` aceita apenas `byte`, `short`, `int`, `char`, `String` e enumeracoes (mais os tipos equivalentes desses primitivos). `double`, `float`, `long` e `boolean` não são permitidos e a tentativa falha na compilação. Para classificar decimais em faixas — como notas —, a ferramenta correta é a cadeia de `if/else if` com operadores relacionais.',
    },
    {
      id: 'm1l08e4',
      type: 'code',
      question: 'Qual é a saída do programa abaixo?',
      code: 'int faixa = 3;\nString plano = switch (faixa) {\n    case 1 -> "basico";\n    case 2 -> "padrao";\n    default -> "premium";\n};\nSystem.out.println(plano);',
      lang: 'java',
      options: ['premium', 'padrao', 'basico', 'Erro de compilacao: falta um caso para 3'],
      answer: 0,
      explanation: 'O valor 3 não corresponde a `case 1` nem a `case 2`, então o ramo `default` entrega `premium` e a variável `plano` recebe esse texto. Não há erro de compilação justamente porque o `default` **está presente** — sem ele, uma switch expression sobre `int` não compila por falta de cobertura. `padrao` e `basico` só apareceriam com `faixa` 2 ou 1, e a alternativa de erro confunde a regra de exaustividade com a ausência do ramo `default`.',
    },
    {
      id: 'm1l08e5',
      type: 'short',
      question: 'Em uma ou duas frases, diga em que situação um `switch` deixa o código mais legível do que uma cadeia de `if/else if`.',
      keywords: [
        ['mesma variavel', 'variavel unica', 'compara a mesma', 'switch compara'],
        ['valores fixos', 'vários valores', 'varios valores', 'vários casos', 'varios casos'],
        ['legivel', 'legibilidade', 'organizado', 'mais claro', 'lista'],
      ],
      answerText: 'O `switch` fica mais legível quando uma única variável é comparada contra vários valores fixos e conhecidos, porque todos os casos aparecem em uma lista única, sem repetir a mesma variável em cada condição como faria uma cadeia de `if/else if`.',
      explanation: 'O ponto é a **organização por igualdade**: o `switch` declara a variável uma vez e enumera os possíveis valores, o que transforma o código em uma tabela de regras fácil de conferir. Quando as condições são intervalos ou combinações booleanas, a igualdade não basta e o `if/else if` continua sendo a forma certa.',
    },
  ],

  challenge: {
    id: 'm1l08c1',
    title: 'Calculadora de bolso com switch',
    fileName: 'CalculadoraSimples.java',
    prompt: 'Escreva `CalculadoraSimples.java`, um programa sem laços, sem `Scanner` e sem `try/catch`, que usa **as duas formas de `switch`**. Considere `int a = 48;`, `int b = 6;` e `String operador = "*";`. Primeiro, produza o nome da operação com uma **switch expression** com seta `->`: `+` vira `soma`, `-` vira `subtracao`, `*` vira `multiplicacao`, `/` vira `divisao` e qualquer outro valor vira `desconhecida` (o `default` é obrigatório); imprima `Operacao: multiplicacao`. Depois, calcule e imprima o resultado com uma **instrução `switch` clássica** sobre o mesmo `operador`, usando `case` para os quatro símbolos, `break` em cada ramo e `default` imprimindo `Operador desconhecido.`. Com os valores dados, a saída esperada é: `Operacao: multiplicacao` e `Resultado: 288`. Teste também trocando `operador` para `/` (saída `Operacao: divisao` e `Resultado: 8`) e para `%` (saída `Operacao: desconhecida` e `Operador desconhecido.`).',
    starterCode: `class CalculadoraSimples {
    public static void main(String[] args) {
        int a = 48;
        int b = 6;
        String operador = "*";

        // 1) switch expression com -> que gera o nome da operacao
        //    ("soma", "subtracao", "multiplicacao", "divisao",
        //     "desconhecida") e imprime "Operacao: <nome>"

        // 2) instrucao switch classica que calcula o resultado:
        //    case para +, -, * e / com break, e default para
        //    "Operador desconhecido."
    }
}`,
    criteria: [
      'Usa uma switch expression com a seta `->` sobre `operador` e atribui o nome da operação a uma variável',
      'A switch expression cobre os quatro operadores e possui `default` para o valor `desconhecida`',
      'Usa uma instrução `switch` clássica com `case` para `+`, `-`, `*` e `/`, cada ramo com `break`',
      'O ramo `default` do switch clássico imprime exatamente `Operador desconhecido.`',
      'Com a = 48, b = 6 e operador = "*", imprime `Operacao: multiplicacao` e depois `Resultado: 288`',
      'O programa não usa laços, Scanner, try/catch nem cadeias de `if/else if` para direcionar o operador',
    ],
    modelSolution: [
      { t: 'p', text: 'A referência combina as duas formas: a **switch expression** produz o texto do nome (um valor por ramo, sem `break`), e a **instrução clássica** direciona a ação de calcular (com `break` em cada caso). Repare que os dois `switch` leem a mesma variável — é a mesma decisão vista por dois ângulos: o nome e o cálculo.' },
      { t: 'code', lang: 'java', caption: 'CalculadoraSimples.java', code: `class CalculadoraSimples {
    public static void main(String[] args) {
        int a = 48;
        int b = 6;
        String operador = "*";

        // Parte 1: switch expression produz o nome da operacao
        String nomeOperacao = switch (operador) {
            case "+" -> "soma";
            case "-" -> "subtracao";
            case "*" -> "multiplicacao";
            case "/" -> "divisao";
            default -> "desconhecida";
        };
        System.out.println("Operacao: " + nomeOperacao);

        // Parte 2: instrucao switch classica calcula e imprime
        switch (operador) {
            case "+":
                System.out.println("Resultado: " + (a + b));
                break;
            case "-":
                System.out.println("Resultado: " + (a - b));
                break;
            case "*":
                System.out.println("Resultado: " + (a * b));
                break;
            case "/":
                System.out.println("Resultado: " + (a / b));
                break;
            default:
                System.out.println("Operador desconhecido.");
                break;
        }
    }
}` },
      { t: 'p', text: 'Com `operador = "*"` a saída é `Operacao: multiplicacao` seguida de `Resultado: 288` (48 x 6). Trocando para `"/"`: `Operacao: divisao` e `Resultado: 8` (divisão inteira). Com `"%"`, nenhum caso casa: a expressão devolve `desconhecida` e o `default` da instrução imprime `Operador desconhecido.` — nos dois níveis, o ramo de segurança assumiu. Se algum desses casos imprimir duas linhas de resultado ou falhar em compilar, confira os `break` do switch clássico e o `default` da expressão.' },
      { t: 'p', text: 'Essa é exatamente a estrutura que você usará no desafio final deste módulo, quando a calculadora ganhar leitura de dados pelo teclado e tratamento de erros. Os `case` com literais de texto e o `default` de segurança já estarão no lugar — mudará apenas a forma de receber os valores.' },
    ],
  },
}
