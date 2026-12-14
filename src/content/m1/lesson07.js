export default {
  id: 'm1l07',
  moduleId: 'm1',
  number: 7,
  title: 'Estruturas condicionais com if e else',
  durationMinutes: 22,

  objectives: [
    'Interpretar uma expressão booleana como condição de desvio do fluxo',
    'Escrever blocos `if`, `if/else` e cadeias `else if` com sintaxe correta',
    'Aplicar chaves em todos os blocos e explicar o vínculo do `else`',
    'Montar validações realistas combinando operadores relacionais e lógicos',
    'Identificar e corrigir erros comuns: `=` no lugar de `==` e instruções órfãs',
  ],

  prerequisites: [
    'Ter concluído a aula "Operadores aritméticos, relacionais e lógicos"',
    'Ter concluído a aula "Tipos de referência e conversão de tipos"',
    'Saber montar expressões booleanas com `>=`, `<=`, `==`, `&&` e `||`',
    'Conseguir prever a saída de um programa linha a linha, no papel',
  ],

  intro: [
    { t: 'p', text: 'Até agora seus programas executavam **todas** as linhas, na ordem em que você escreveu. Na vida real, o software precisa escolher: se o aluno passou na prova, se o produto está em estoque, se o cartão foi aprovado, se a nota está dentro do intervalo válido. Essa escolha é feita pelas **estruturas condicionais**, e o `if` é a porta de entrada delas.' },
    { t: 'p', text: 'Nesta aula você vai aprender a transformar uma expressão booleana em um desvio de fluxo: o `if` simples, o `else` com seus dois caminhos, a cadeia `else if` para faixas de valores, o aninhamento de condições e a validação de dados antes de calcular. Fecha com as armadilhas clássicas — o `=` usado no lugar do `==` e o bloco de chaves esquecido.' },
    { t: 'p', text: 'Uma analogia para fixar: pense em uma encruzilhada com uma placa. **Se** o texto da placa for verdadeiro para você, segue o caminho indicado; **senão**, pega o outro. O `if` é a placa, a condição é o texto nela, e o bloco entre chaves é o caminho que só é percorrido quando o texto é verdadeiro.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Os exemplos usam valores fixos, sem `Scanner`, de propósito: você precisa dominar o **fluxo de execução** antes de se preocupar com a leitura de dados, que entra nos próximos capítulos. Preveja a saída no papel antes de rodar cada programa.' },
  ],

  theory: [
    { t: 'h2', text: 'O desvio de fluxo: o que o `if` resolve' },
    { t: 'p', text: 'Uma condição booleana sozinha não faz nada: ela apenas avalia para `true` ou `false`. O `if` dá trabalho a essa condição — ele pergunta "é verdadeira?" e, dependendo da resposta, **pula para um bloco ou para outro**. A estrutura geral é `if (condicao) { instrucoes }`: se a condição for verdadeira, as instruções entre chaves executam; se for falsa, o programa pula direto para a linha seguinte ao fechamento das chaves.' },
    { t: 'p', text: 'Três detalhes de sintaxe valem fixar agora: a condição fica **entre parênteses** e precisa ser um `boolean` (não aceita número nem texto); as instruções ficam **entre chaves**; e o `if` termina com ponto e vírgula **apenas** depois do fechamento da última chave, se houver algo depois dele na mesma linha.' },

    { t: 'h2', text: '`if` e `else`: dois caminhos, um só executado' },
    { t: 'code', lang: 'java', caption: 'IdadeLegal.java', code: `class IdadeLegal {
    public static void main(String[] args) {
        int idade = 20;
        if (idade >= 18) {
            System.out.println("Maior de idade");
        } else {
            System.out.println("Menor de idade");
        }
        System.out.println("Fim da verificacao");
    }
}` },
    { t: 'p', text: 'Na linha `if (idade >= 18) {` a condição `20 >= 18` é avaliada e resulta em `true`, então o bloco seguinte executa e imprime `Maior de idade`. O bloco do `else` é **pulado por completo** — nada dele roda quando a condição é verdadeira. Já a linha `System.out.println("Fim da verificacao");` fica **fora** do `if` e executa sempre, tanto no caminho verdadeiro quanto no falso. A saída é, portanto, `Maior de idade` seguida de `Fim da verificacao`.' },
    { t: 'p', text: 'A regra é simples e vale para sempre: **exatamente um dos dois ramos executa**. Se a condição for falsa e não houver `else`, nenhum ramo executa e o programa segue normalmente depois do bloco — o `if` não encerra o programa nem "pendura" a execução.' },

    { t: 'h2', text: 'Cadeias com `else if`: faixas de valores' },
    { t: 'p', text: 'Quando existem várias alternativas exclusivas, encadeia-se `else if`. A avaliação acontece **de cima para baixo**: o Java testa a primeira condição; se for falsa, testa a segunda, e assim por diante. Assim que uma condição for verdadeira, o bloco dela executa e **toda a cadeia é abandonada**. O `else` final é o fallback: ele pega tudo o que sobrou.' },
    { t: 'code', lang: 'java', caption: 'FaixaMedia.java', code: `class FaixaMedia {
    public static void main(String[] args) {
        double media = 7.5;
        if (media >= 9.0) {
            System.out.println("Destaque");
        } else if (media >= 6.0) {
            System.out.println("Aprovado");
        } else if (media >= 4.0) {
            System.out.println("Recuperacao");
        } else {
            System.out.println("Reprovado");
        }
    }
}` },
    { t: 'p', text: 'Com `media = 7.5`, a primeira condição (`media >= 9.0`) é falsa, então o Java cai no segundo teste: `7.5 >= 6.0` é verdadeiro e imprime `Aprovado`. A partir dai a cadeia inteira é ignorada — `Recuperacao` e `Reprovado` nunca são avaliados. Repare na **ordem dos limites**: do maior para o menor. Se você testasse `media >= 4.0` primeiro, uma média 7.5 cairia nele e imprimiria `Recuperacao`, errando o resultado.' },

    { t: 'h2', text: 'Validações: checar antes de calcular' },
    { t: 'p', text: 'O uso mais profissional do `if` é **validar a entrada antes de usá-la**: notas fora de 0 a 100, saldo negativo, quantidades negativas. Para isso combinam-se os operadores lógicos da aula anterior — `||` para detectar "fora do intervalo" nos dois extremos, `&&` para exigir que as duas partes estejam dentro.' },
    { t: 'code', lang: 'java', caption: 'NotaValida.java', code: `class NotaValida {
    public static void main(String[] args) {
        double nota = 105.0;
        if (nota < 0 || nota > 100) {
            System.out.println("Nota invalida");
        } else if (nota >= 60.0) {
            System.out.println("Aprovado");
        } else {
            System.out.println("Reprovado");
        }
    }
}` },
    { t: 'p', text: 'Na linha `if (nota < 0 || nota > 100) {` a condição usa `||` porque basta estar fora de um dos dois extremos: como `105.0 > 100` é verdadeiro, o primeiro bloco executa e imprime `Nota invalida` — a cadeia seguinte nem é testada. Note como a **validação vem primeiro**: ela protege todo o resto do programa de um dado impossível. Se a nota fosse 72, o primeiro teste seria falso e o segundo (`72 >= 60`) imprimiria `Aprovado`.' },

    { t: 'h2', text: 'Aninhamento: um `if` dentro do outro' },
    { t: 'p', text: 'Nem toda decisão cabe em uma única linha de condição. Quando uma segunda verificação só faz sentido **depois** que a primeira passou, aninha-se um `if` dentro do bloco do outro. A leitura é sempre de fora para dentro: primeiro o teste externo, e apenas se ele for verdadeiro o teste interno é alcançado.' },
    { t: 'code', lang: 'java', caption: 'Portaria.java', code: `class Portaria {
    public static void main(String[] args) {
        int idade = 20;
        boolean documento = true;
        if (idade >= 18) {
            if (documento) {
                System.out.println("Entrada permitida");
            } else {
                System.out.println("Documento obrigatorio");
            }
        } else {
            System.out.println("Menores precisam de responsavel");
        }
    }
}` },
    { t: 'p', text: 'Com `idade = 20` e `documento = true`, o `if` externo é verdadeiro e o fluxo entra no bloco; lá dentro, o `if` interno também é verdadeiro, então imprime `Entrada permitida`. Os dois `else` estão nos lugares certos: o `else` interno pertence ao teste do documento e o `else` externo, ao da idade. Quando as mensagens são as mesmas nos dois níveis, dá para simplificar com uma única condição combinada (`idade >= 18 && documento`) — o aninhamento vale a pena quando cada caminho precisa de **uma mensagem diferente**.' },

    { t: 'h2', text: 'Armadilhas clássicas: `=` e as chaves' },
    { t: 'p', text: 'A primeira armadilha é trocar o sinal de comparação. Lembre-se: `=` **atribui** um valor e `==` **compara**. Na condição de um `if` o Java exige um `boolean`; se você escrever uma atribuição ali, o compilador recusa a instrução — ele recebe um `int` onde esperava um valor lógico. O programa nem chega a rodar, o que é uma sorte: o erro é anunciado antes de virar comportamento estranho em produção.' },
    { t: 'code', lang: 'java', caption: 'ComparacaoErrada.java', code: `class ComparacaoErrada {
    public static void main(String[] args) {
        int idade = 15;
        if (idade = 18) {
            System.out.println("Maior de idade");
        }
    }
}` },
    { t: 'p', text: 'Na linha `if (idade = 18) {` o `=` tenta **guardar** 18 na variável e o resultado da operação é um `int` — mas o `if` só aceita `boolean`, então a compilação falha apontando essa linha. A correção é trocar por `==`: `if (idade == 18)`. Como a compilação já bloqueia o erro, o cuidado extra é outro: **confira sempre se a condição tem dois sinais** quando a mensagem de erro citar tipos incompatíveis.' },
    { t: 'p', text: 'A segunda armadilha é o bloco sem chaves. Em Java, um `if` sem chaves acompanha **apenas a instrução imediatamente seguinte** — a indentação que você escreve é só visual e não muda nada para o compilador. Na prática, isso faz instruções "de dentro" caírem para fora do condicional sem você perceber.' },
    { t: 'code', lang: 'java', caption: 'SemChaves.java', code: `class SemChaves {
    public static void main(String[] args) {
        double nota = 50.0;
        if (nota >= 60)
            System.out.println("Aprovado");
            System.out.println("Boa sorte");
        System.out.println("Fim");
    }
}` },
    { t: 'p', text: 'Aqui `nota = 50.0`, então a condição é falsa e a linha `Aprovado` é pulada. Mas a linha `Boa sorte` **executa mesmo assim**: ela está indentada como se estivesse dentro do `if`, enquanto o compilador a trata como instrução solta, porque só a primeira instrução pertence ao condicional. A saída é `Boa sorte` seguida de `Fim`. Por isso a regra de ouro: **use chaves sempre**, mesmo quando o bloco tem uma linha só — ao adicionar uma segunda instrução depois, ela já estará protegida.' },
    { t: 'note', kind: 'warn', title: 'O `else` se liga ao `if` mais próximo', text: 'Sem chaves, o `else` associa-se ao `if` **mais próximo** que ainda esteja aberto, não necessariamente ao que está na mesma indentação. Em cadeias aninhadas isso muda o programa inteiro. Com chaves obrigatórias em todos os blocos, esse problema simplesmente deixa de existir.' },

    { t: 'h3', text: 'Uma nota sobre igualdade exata com decimais' },
    { t: 'p', text: 'Uma última advertência, porque ela aparece cedo: comparar `double` com `==` por igualdade exata é frágil. Valores decimais carregam aproximações internas, e uma média calculada pode resultar em `5.9999999` em vez de `6.0`. Em condições de aprovação e de faixa, prefira sempre os operadores de **intervalo** — `>=` e `<` — em vez de perguntar se o valor é exatamente igual a um número.' },
  ],

  commonMistakes: [
    { title: 'Usar `=` onde deveria comparar com `==`', text: 'Dentro da condição, `if (idade = 18)` não compila: `=` é atribuição e devolve um `int`, enquanto o `if` exige um `boolean`. Muita gente vem de linguagens em que isso roda silenciosamente e estranha o bloqueio do Java — mas é uma proteção. Escreva `==` na comparação e reserve o `=` apenas para dar valor a uma variável.' },
    { title: 'Deixar o `if` sem chaves e levar instruções a mais para dentro dele', text: 'Sem chaves, só a **primeira** instrução seguinte fica condicionada; as demais executam sempre, mesmo com a condição falsa, e a indentação engana você e a equipe inteira. O resultado é um programa que parece condicional e não é. Escreva as chaves desde o primeiro dia: o hábito elimina a classe inteira de bug.' },
    { title: 'Inverter a ordem das condições em uma cadeia `else if`', text: 'Em uma cadeia de faixas, testar primeiro o limite mais baixo faz todos os valores caírem nele: com `media >= 4.0` antes de `media >= 6.0`, uma média 7.5 seria classificada como `Recuperacao`. A avaliação é de cima para baixo e para na primeira verdadeira — organize os limites **do maior para o menor** e teste cada caso no papel.' },
    { title: 'Esperar que `if` e `else` rodem juntos', text: 'Os dois ramos são mutuamente exclusivos: quando a condição é verdadeira só o primeiro executa, e quando é falsa só o `else` executa — e, se não houver `else`, nenhum dos dois. Programas que "imprimem as duas coisas" estão com um bloco mal delimitado ou com a condição errada. Desenhe os dois caminhos antes de rodar.' },
    { title: 'Comparar `double` com `==` por igualdade exata', text: 'Escrever `if (media == 6.0)` depois de calcular a média por divisão pode falhar, porque o decimal resultante carrega aproximações internas (`5.999999...`). Use faixas — `media >= 6.0` — ou compare em um domínio inteiro quando a precisão importar. Igualdade exata só é segura com `int`, `boolean` e com comparação de texto pelo método certo.' },
  ],

  bestPractices: [
    { title: 'Use chaves em todos os blocos, inclusive de uma linha', text: 'A regra elimina para sempre o erro do condicional que engoliu (ou deixou de engolir) uma instrução. Ela também facilita a revisão em equipe: ninguém precisa discutir o que pertence ao `if` — as chaves respondem isso visualmente, e o código sobrevive a linhas adicionadas depois.' },
    { title: 'Valide antes de calcular', text: 'Coloque a checagem de dados impossíveis no topo, em um bloco próprio, e deixe o cálculo principal no caminho que já sabe que está limpo. Essa ordem — **guard clause** primeiro — evita que uma nota -5 ou uma quantidade negativa contamine médias, totais e relatórios gerados a partir dela.' },
    { title: 'Organize as faixas do limite mais alto para o mais baixo', text: 'Em cadeias `else if` com limites (`>= 9`, `>= 6`, `>= 4`), a ordem decrescente garante que cada valor caia na faixa correta sem duplicar testes. Ao reler o código, a cadeia já aparece como uma tabela de classificação — exatamente como o analista de negócio descreveu a regra.' },
    { title: 'Dê nome de predicado às condições repetidas', text: 'Se a mesma combinação aparece em mais de um lugar, guarde-a em uma variável `boolean` com nome de pergunta (`boolean aprovado = media >= 60 && frequencia >= 75;`). O `if` fica legível em uma frase, a regra de negócio muda em um lugar só e os testes futuros ficam mais simples.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O `if` desvia o fluxo: com condição **verdadeira** executa o bloco; com **falsa**, pula para depois dele.',
      'A condição fica entre parênteses e precisa ser um `boolean`; as instruções ficam entre chaves.',
      'O `else` fornece o caminho alternativo e **nunca roda junto** com o `if` — exatamente um dos ramos executa.',
      'As cadeias `else if` são avaliadas **de cima para baixo** e param na primeira condição verdadeira; organize os limites do maior para o menor.',
      'Valide dados impossíveis **antes** de calcular, usando `||` para intervalos inválidos e `&&` para exigir todas as condições.',
      'O `=` é atribuição e o `==` é comparação: no `if`, usar `=` é erro de compilação, não comportamento estranho.',
      'Sem chaves, só a primeira instrução fica condicionada e o `else` se liga ao `if` mais próximo — use chaves sempre.',
      'Com decimais, prefira faixas (`>=`, `<`) a igualdade exata com `==`.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Quando a mesma variável precisa ser comparada com muitos valores fixos (dia da semana, status, operador), a cadeia de `if/else if` fica verbosa. Na aula seguinte você conhece o `switch`, feito exatamente para esse caso — e as novas switch expressions do Java 21.' },
  ],

  exercises: [
    {
      id: 'm1l07e1',
      type: 'mc',
      question: 'Com `int idade = 15;`, qual é a saída de `if (idade >= 18) { System.out.println("Maior"); } else { System.out.println("Menor"); } System.out.println("Fim");` ?',
      options: ['Maior e depois Fim', 'Menor e depois Fim', 'Somente Menor', 'Somente Fim'],
      answer: 1,
      explanation: 'A condição `15 >= 18` é falsa, então o bloco do `else` executa e imprime `Menor`. A última instrução (`Fim`) está **fora** do `if/else` e roda em qualquer caminho, resultando em `Menor` seguido de `Fim`. `Maior` só apareceria com idade 18 ou mais; `Somente Menor` esquece a linha fora do bloco; `Somente Fim` supõe que ambos os ramos foram pulados, o que não existe em um `if/else` completo.',
    },
    {
      id: 'm1l07e2',
      type: 'code',
      question: 'Qual é a saída do programa abaixo?',
      code: 'double media = 5.5;\nif (media >= 9.0) {\n    System.out.println("Destaque");\n} else if (media >= 6.0) {\n    System.out.println("Aprovado");\n} else if (media >= 4.0) {\n    System.out.println("Recuperacao");\n} else {\n    System.out.println("Reprovado");\n}',
      lang: 'java',
      options: ['Aprovado', 'Destaque', 'Recuperacao', 'Reprovado'],
      answer: 2,
      explanation: 'A cadeia é testada de cima para baixo: `5.5 >= 9.0` é falso, `5.5 >= 6.0` também é falso, e `5.5 >= 4.0` é **verdadeiro** — o bloco executa e imprime `Recuperacao`, encerrando a cadeia. `Destaque` exigiria nota 9 ou mais; `Aprovado` exigiria 6 ou mais; `Reprovado` só apareceria abaixo de 4, o que aconteceria se o `else` final fosse alcançado.',
    },
    {
      id: 'm1l07e3',
      type: 'tf',
      question: 'Se a condição de um `if` for falsa e não houver um `else` correspondente, nenhuma das instruções seguintes do programa será executada.',
      answer: false,
      explanation: 'Falso: quando a condição é falsa e não existe `else`, apenas **o bloco do `if`** é pulado. O programa segue normalmente para a linha seguinte ao fechamento das chaves e executa o restante — no exemplo da aula, `Fim da verificacao` aparece mesmo com a condição errada. O `if` nunca encerra a execução do programa por conta própria.',
    },
    {
      id: 'm1l07e4',
      type: 'code',
      question: 'Qual é a saída do programa abaixo? Repare que ele não usa chaves no `if`.',
      code: 'int nota = 50;\nif (nota >= 60)\n    System.out.println("Aprovado");\n    System.out.println("Boa sorte");\nSystem.out.println("Fim");',
      lang: 'java',
      options: ['Aprovado e depois Fim', 'Somente Fim', 'Boa sorte e depois Fim', 'Erro de compilacao'],
      answer: 2,
      explanation: 'Sem chaves, o `if` acompanha **apenas** a instrução seguinte (`Aprovado`), independentemente da indentação. Como `nota = 50`, a condição é falsa e `Aprovado` é pulada; `Boa sorte` está fora do condicional e executa; `Fim` também. A saída é `Boa sorte` seguida de `Fim`. Não há erro de compilação — o código é válido, apenas não faz o que a indentação sugere. `Aprovado e depois Fim` ignoraria a condição falsa; `Somente Fim` descartaria a instrução órfã.',
    },
    {
      id: 'm1l07e5',
      type: 'short',
      question: 'Explique a diferença entre os operadores `=` e `==` dentro da condição de um `if` e o que acontece se você usar o errado.',
      keywords: [
        ['atribui', 'atribuicao', 'guarda o valor', 'da valor'],
        ['compara', 'igualdade', 'dois sinais', 'pergunta'],
        ['boolean', 'erro de compilacao', 'nao compila', 'compilador'],
      ],
      answerText: 'O `=` é atribuição: guarda um valor na variável. O `==` é comparação: pergunta se os dois valores são iguais e devolve um booleano. Como o `if` exige um booleano, usar `=` na condição gera erro de compilação e o código nem roda.',
      explanation: 'A distinção é **guardar × perguntar**. O `if` precisa de uma resposta lógica (`true`/`false`) para decidir o caminho; o resultado de uma atribuição é o valor atribuído (um `int`, por exemplo), que não serve como condição — por isso o compilador bloqueia o uso com uma mensagem apontando tipos incompatíveis.',
    },
  ],

  challenge: {
    id: 'm1l07c1',
    title: 'Situação do aluno',
    fileName: 'SituacaoAluno.java',
    prompt: 'Escreva `SituacaoAluno.java`, um programa que classifica um aluno com base em valores fixos (sem `Scanner`, sem laços): `String nome = "Marina";`, `double nota1 = 72.0;`, `double nota2 = 85.0;` e `int frequencia = 80;`. O programa deve sempre imprimir `Nome: Marina`. Em seguida, **valide as duas notas**: se qualquer uma estiver fora do intervalo de 0 a 100 (use operadores relacionais e lógicos), imprima apenas `Nota invalida` e encerre a classificação. Se as notas forem válidas, calcule a média aritmética das duas notas, imprima `Media: 78.5` e classifique com uma cadeia `if / else if / else`: média maior ou igual a 60 **e** frequência maior ou igual a 75 → `Situacao: Aprovado`; média maior ou igual a 60 com frequência abaixo de 75 → `Situacao: Reprovado por frequencia`; média abaixo de 60 → `Situacao: Reprovado por nota`. Use chaves em todos os blocos. Com os valores dados, a saída esperada é: `Nome: Marina`, `Media: 78.5`, `Situacao: Aprovado`.',
    starterCode: `class SituacaoAluno {
    public static void main(String[] args) {
        String nome = "Marina";
        double nota1 = 72.0;
        double nota2 = 85.0;
        int frequencia = 80;

        System.out.println("Nome: " + nome);

        // 1) valide as notas (fora de 0 a 100) e imprima "Nota invalida"

        // 2) calcule a media e imprima "Media: <valor>"

        // 3) cadeia if / else if / else com media e frequencia
    }
}`,
    criteria: [
      'Imprime a linha Nome: com o valor da variável antes de qualquer validação ou cálculo',
      'Valida as duas notas com operadores relacionais e lógicos, tratando o intervalo 0 a 100, e imprime Nota invalida nesse caso',
      'Calcula a média com soma e divisão por 2 e imprime Media: seguido do valor (78.5 com os dados dados)',
      'Usa uma cadeia com if, else if e else cobrindo os três desfechos: aprovado, reprovado por frequência e reprovado por nota',
      'Combina média e frequência com && na condição de aprovação (media >= 60 && frequencia >= 75)',
      'Usa chaves em todos os blocos e não usa laços, Scanner nem métodos definidos por você',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução usa a estrutura de **guard clause**: a validação das notas acontece primeiro, em um `if` próprio, e todo o cálculo fica no `else` — assim um dado impossível nunca chega à média. A classificação é uma cadeia `else if` organizada do desfecho mais exigente para o menos exigente, e a variável `media` é declarada dentro do bloco que a usa.' },
      { t: 'code', lang: 'java', caption: 'SituacaoAluno.java', code: `class SituacaoAluno {
    public static void main(String[] args) {
        String nome = "Marina";
        double nota1 = 72.0;
        double nota2 = 85.0;
        int frequencia = 80;

        System.out.println("Nome: " + nome);

        // Guard clause: valida antes de qualquer calculo
        if (nota1 < 0 || nota1 > 100 || nota2 < 0 || nota2 > 100) {
            System.out.println("Nota invalida");
        } else {
            double media = (nota1 + nota2) / 2;
            System.out.println("Media: " + media);

            if (media >= 60 && frequencia >= 75) {
                System.out.println("Situacao: Aprovado");
            } else if (media >= 60) {
                System.out.println("Situacao: Reprovado por frequencia");
            } else {
                System.out.println("Situacao: Reprovado por nota");
            }
        }
    }
}` },
      { t: 'p', text: 'Com os valores do enunciado, a saída é `Nome: Marina`, `Media: 78.5` e `Situacao: Aprovado`. Bateria de testes para a sua versão: troque `frequencia` para 70 → `Situacao: Reprovado por frequencia`; troque `nota1` para 40 e `nota2` para 50 (média 45) → `Situacao: Reprovado por nota`; e `nota1 = 150` → `Nota invalida`, sem linha de média. Se algum caso divergir, confira a ordem dos `else if` e se a validação veio antes do cálculo.' },
      { t: 'p', text: 'Detalhe de escopo: a variável `media` é declarada dentro do bloco do `else` porque só faz sentido ali — fora daquele bloco ela não existiria e o compilador acusaria `cannot find symbol`. Essa é uma prévia do que a aula de métodos trará em detalhe: declarar cada variável no menor escopo em que ela é usada mantém o programa enxuto e evita valores com significado ambíguo.' },
    ],
  },
}
