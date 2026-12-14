export default {
  id: 'm1l04',
  moduleId: 'm1',
  number: 4,
  title: 'Variáveis e tipos primitivos',
  durationMinutes: 25,

  objectives: [
    'Declarar e inicializar variáveis com os oito tipos primitivos do Java',
    'Consultar a tabela de tamanho e faixa de valores para escolher o tipo adequado',
    'Aplicar convenções de nomenclatura e usar `final` para declarar constantes',
    'Distinguir variáveis locais, que exigem inicialização, de valores padrão',
    'Reconhecer literais inteiros, decimais e os sufixos `L` e `f`',
  ],

  prerequisites: [
    'Ter concluído a aula "Estrutura de um programa Java e o método main"',
    'Ter compilado e executado programas com `javac` e `java` pelo terminal',
    'Saber usar `System.out.println` para mostrar o valor de uma variável',
    'Noções de números inteiros e decimais e do que significa uma faixa de valores',
  ],

  intro: [
    { t: 'p', text: 'Até aqui seus programas imprimiam textos fixos. O próximo salto é guardar **informação que muda**: a idade de um aluno, o preço de um produto, se a matrícula está ativa. Guardar informação é o trabalho de uma **variável** — e escolher o tipo certo é o que separa um programa confiável de um que estoura no meio da produção.' },
    { t: 'p', text: 'O Java tem **oito tipos primitivos**, cada um com tamanho e faixa próprios: `byte`, `short`, `int`, `long` (números inteiros), `float` e `double` (decimais), `char` (um caractere) e `boolean` (verdadeiro ou falso). Nesta aula você vai declarar e inicializar variáveis com eles, entender a tabela de faixas e o motivo dos sufixos `L` e `f`, fixar as convenções de nome e aprender a declarar constantes com `final`.' },
    { t: 'p', text: 'Uma analogia ajuda a fixar a escolha do tipo: uma variável é uma caixa com etiqueta. O **nome** é a etiqueta (`preco`), o **tipo** diz o que cabe dentro e de quanto (`double` guarda decimais) e o **valor** é o que você pôs lá dentro. Caixa pequena demais é o erro clássico: se a quantidade não cabe, o programa nem compila — o compilador do Java trabalha para você, não contra você.' },
    { t: 'note', kind: 'tip', title: 'Pratique junto', text: 'Digite cada exemplo, rode e depois **mude os valores** — troque `25` por uma idade real, mude o preço, coloque `false`. Alterar valores e observar a saída é o que transforma tabela decorada em decisão de projeto.' },
  ],

  theory: [
    { t: 'h2', text: 'O que é uma variável' },
    { t: 'p', text: 'Variável é um nome que identifica um espaço de memória onde um valor é guardado e pode ser lido depois. Em Java, toda variável tem **tipo** (o que guarda), **nome** (como você a referencia) e, no uso, um **valor**. Declarar é criar a variável; inicializar é dar o primeiro valor.' },
    { t: 'code', lang: 'java', caption: 'Variavel.java', code: `class Variavel {
    public static void main(String[] args) {
        int idade = 25;
        System.out.println(idade);
    }
}` },
    { t: 'p', text: 'Na linha `int idade = 25;` três coisas acontecem de uma vez: `int` define o **tipo** (número inteiro), `idade` é o **nome** escolhido e `25` é o **valor** inicializado. O ponto e vírgula fecha a instrução. Na linha `System.out.println(idade);` o valor é impresso — repare que `idade` aparece **sem aspas**: com aspas (`"idade"`) o programa imprimiria literalmente a palavra, não o número guardado.' },
    { t: 'p', text: 'Essa é a vantagem da variável: o valor pode mudar ao longo do programa e o nome continua o mesmo. Se a linha seguinte fosse `idade = 26;`, a partir dali `System.out.println(idade)` mostraria 26 — o programa não precisa ser reescrito, apenas o conteúdo da caixa muda.' },

    { t: 'h2', text: 'Os oito tipos primitivos' },
    { t: 'p', text: 'Os tipos primitivos são definidos pela especificação da linguagem e **não são objetos** (a diferença para `String` e demais tipos de referência vem na aula 5). Cada um ocupa uma quantidade fixa de memória e aceita uma faixa de valores específica:' },
    { t: 'table', headers: ['Tipo', 'Tamanho', 'Faixa de valores', 'Uso típico'], rows: [
      ['`byte`', '1 byte (8 bits)', '-128 a 127', 'Contadores pequenos, flags e bytes de arquivo'],
      ['`short`', '2 bytes (16 bits)', '-32.768 a 32.767', 'Inteiros moderados, raramente usados isoladamente'],
      ['`int`', '4 bytes (32 bits)', '-2.147.483.648 a 2.147.483.647', 'Padrão para inteiros: idade, quantidade, matrícula'],
      ['`long`', '8 bytes (64 bits)', 'Cerca de -9,2 quintilhões a 9,2 quintilhões', 'Grandes contagens: população, identificadores, totais'],
      ['`float`', '4 bytes (32 bits)', 'Aproximadamente 6 a 7 dígitos significativos', 'Decimais em que a memória pesa mais que a precisão'],
      ['`double`', '8 bytes (64 bits)', 'Aproximadamente 15 a 16 dígitos significativos', 'Padrão para decimais: preço, temperatura, média'],
      ['`char`', '2 bytes (Unicode)', '0 a 65.535 (um único caractere)', 'Iniciais, símbolos e caracteres de texto'],
      ['`boolean`', 'Na prática 1 bit', '`true` ou `false`', 'Respostas sim/não: matriculado, em dia, aprovado'],
    ] },
    { t: 'p', text: 'Repare em três detalhes da tabela. Primeiro, `int` é o **padrão** para inteiros: use-o salvo motivo contrário. Segundo, só `boolean` não guarda números: ele aceita unicamente `true` ou `false`, sem 0 e 1. Terceiro, os tamanhos são fixos e iguais em qualquer sistema operacional — é o que garante que o mesmo bytecode se comporta igual em Windows e em Linux.' },
    { t: 'note', kind: 'info', title: 'Escolhendo pela faixa, não por hábito', text: 'A regra prática é escolher o menor tipo que cubra com folga o maior valor possível. Idade cabe em `byte`, mas quase todo mundo usa `int` — e está certo, porque a diferença de memória é irrelevante e a leitura do código fica mais natural. Reserve `long` para números que realmente passam de 2 bilhões e `double` para decimais. No projeto Sistema de Gerenciamento de Alunos, matrícula e idade serão `int`; notas e médias, `double`.' },

    { t: 'h2', text: 'Declarar, inicializar e usar' },
    { t: 'p', text: 'O padrão de um programa real é declarar cada variável com o tipo adequado, dar o valor na própria linha e depois usar. Veja um trecho com dados que você encontraria em um cadastro de aluno:' },
    { t: 'code', lang: 'java', caption: 'Cadastro.java', code: `class Cadastro {
    public static void main(String[] args) {
        String nome = "Ana Paula";
        int idade = 25;
        double nota1 = 8.5;
        double nota2 = 7.0;
        boolean matriculado = true;

        System.out.println("Aluno: " + nome);
        System.out.println("Idade: " + idade);
        System.out.println("Notas: " + nota1 + " e " + nota2);
        System.out.println("Matriculado: " + matriculado);
    }
}` },
    { t: 'p', text: 'Na linha `int idade = 25;` a idade é um número inteiro; nas linhas `double nota1 = 8.5;` e `double nota2 = 7.0;` as notas guardam parte decimal — é o tipo usado para notas e médias do projeto. Na linha `boolean matriculado = true;` o valor é um dos dois aceitos: trocar por `1` gera erro de compilação. Nas linhas de `System.out.println`, a concatenação com `+` junta rótulo e valor: repare que `nome` foi declarado como `String` e os demais como tipos primitivos.' },
    { t: 'p', text: 'A concatenação com `+` apareceu na aula 1 e voltou agora misturando texto e número; a aula 6, sobre operadores, mostra exatamente como o Java trata cada caso. O ponto por aqui é outro: **declarar sem inicializar é possível, usar assim é proibido**. Em `int idade;` seguido de `System.out.println(idade);` o compilador responde `variable idade might not have been initialized` — o programa nem chega a rodar.' },
    { t: 'note', kind: 'warn', title: 'Variáveis locais não recebem valor padrão', text: 'Dentro de um método como o `main`, uma variável **local** nasce sem valor e o compilador exige que você atribua antes de ler — por isso o erro aparece na compilação. Atributos de classe (variáveis declaradas fora de métodos, no módulo 2 de POO) são os únicos que recebem padrão automático: `0` para números, `false` para boolean e `null` para textos. Enquanto você estiver escrevendo tudo dentro do `main`, inicialize sempre na declaração.' },

    { t: 'h2', text: 'Literais: como os valores aparecem no código' },
    { t: 'p', text: 'Valor escrito diretamente no código é um **literal**, e o Java deduz o tipo dele pela forma: `25` é `int`, `8.5` é `double`, `true` é `boolean` e `\'A\'` é `char`. Dois sufixos mudam essa dedução: **`L`** força o literal a ser `long` e **`f`** o força a ser `float`.' },
    { t: 'code', lang: 'java', caption: 'Literais.java', code: `class Literais {
    public static void main(String[] args) {
        int populacao = 214000000;
        long populacaoMundo = 8000000000L;
        float desconto = 12.5f;
        double preco = 49.90;

        System.out.println(populacao);
        System.out.println(populacaoMundo);
        System.out.println(desconto);
        System.out.println(preco);
    }
}` },
    { t: 'p', text: 'Na linha `long populacaoMundo = 8000000000L;` o sufixo `L` é obrigatório: sem ele, o literal `8000000000` seria interpretado como `int` e **nem compilaria**, porque excede o máximo de 2.147.483.647. Na linha `float desconto = 12.5f;` o sufixo `f` é o que faz o literal ser `float`; sem ele, `12.5` seria `double` e a atribuição a `float` exigiria conversão explícita, que veremos na aula 5. Já `double preco = 49.90;` não precisa de sufixo: todo literal com ponto decimal é `double` por padrão.' },
    { t: 'note', kind: 'danger', title: 'O limite do int chega mais perto do que parece', text: 'O maior `int` é 2.147.483.647. Escrever `long total = 3000000000;` (sem o `L`) gera `integer number too large` na compilação. Sempre que o número passar de 2 bilhões, use `long` com sufixo `L` — em sistemas reais isso aparece com totais financeiros, contagens de requisições e identificadores.' },

    { t: 'h2', text: 'char e boolean por dentro' },
    { t: 'p', text: 'Os dois tipos menores merecem uma olhada separada porque têm comportamento próprio: `char` guarda **um único caractere** entre aspas simples, e `boolean` guarda **apenas** um dos dois valores lógicos.' },
    { t: 'code', lang: 'java', caption: 'CharBoolean.java', code: `class CharBoolean {
    public static void main(String[] args) {
        char inicial = 'A';
        char digito = '7';
        boolean aprovado = true;
        boolean emDia = false;

        System.out.println(inicial);
        System.out.println(digito);
        System.out.println(aprovado);
        System.out.println(emDia);
    }
}` },
    { t: 'p', text: 'Na linha `char inicial = \'A\';` as **simples** são obrigatórias: usar `"` geraria erro, porque `"A"` é uma cadeia de caracteres (`String`) e não cabe em um `char`. Na linha `char digito = \'7\';` repare em algo sutil: `\'7\'` é o **caractere** sete, não o número 7 — a distinção importa quando o tipo de dado vier da entrada de dados. Nas linhas `boolean aprovado = true;` e `boolean emDia = false;` os valores são palavras-chave minúsculas: `True`, `1` e `"false"` (com aspas) não são aceitos.' },

    { t: 'h2', text: 'Constantes com final e convenção de nomes' },
    { t: 'p', text: 'Quando um valor **não pode mudar** — uma taxa, um limite, o ano letivo — declare a variável com `final`. O compilador passa a recusar qualquer nova atribuição, e o nome passa a ser uma promessa de imutabilidade.' },
    { t: 'code', lang: 'java', caption: 'Constantes.java', code: `class Constantes {
    public static void main(String[] args) {
        final int ANO_LETIVO = 2026;
        int aulasSemana = 4;

        aulasSemana = 5;
        System.out.println("Ano: " + ANO_LETIVO);
        System.out.println("Aulas: " + aulasSemana);
    }
}` },
    { t: 'p', text: 'Na linha `final int ANO_LETIVO = 2026;` o `final` proíbe reatribuir: se você acrescentasse `ANO_LETIVO = 2027;`, o compilador responderia `cannot assign a value to final variable ANO_LETIVO`. Já `int aulasSemana = 4;` seguida de `aulasSemana = 5;` é permitido — e é exatamente essa diferença que o `final` expressa. Nas linhas de impressão, os valores são lidos normalmente: `final` trava a **escrita**, não a leitura.' },
    { t: 'ul', items: [
      '**Variáveis e métodos**: `camelCase` sem espaços — `idadeAluno`, `notaFinal`, `mediaNotas`.',
      '**Constantes**: `CAIXA_ALTA` com sublinhado — `ANO_LETIVO`, `DIAS_SEMANA`, `MAXIMO_TURMAS`.',
      '**Sem acento, sem espaço e sem caractere especial**: `preco` em vez de `preço`, separando palavras só com sublinhado quando for constante.',
      '**Nunca comece com número** e não use palavras-chave da linguagem: `int 2fa` e `int class` não compilam.',
      '**Nome que descreva o conteúdo**: `preco` em vez de `x`, `matriculado` em vez de `b`. Quem ler o código daqui a seis meses agradece.',
      '**Booleanos com sentido de afirmação**: `matriculado`, `emDia`, `aprovado` — nomes que se leem como resposta sim/não.',
    ] },

    { t: 'h2', text: 'Escolhendo o tipo certo: um caso realista' },
    { t: 'p', text: 'Fechemos com um programa que combina tudo: uma ficha com tipos diferentes, cada um escolhido pelo conteúdo que guarda, uma constante e nomes em `camelCase`.' },
    { t: 'code', lang: 'java', caption: 'Ficha.java', code: `class Ficha {
    public static void main(String[] args) {
        final int TURMA_MAXIMA = 40;
        String aluno = "Carlos Souza";
        int matricula = 1042;
        double media = 7.75;
        char turno = 'M';
        boolean ativo = true;

        System.out.println("Aluno: " + aluno);
        System.out.println("Matricula: " + matricula);
        System.out.println("Media: " + media);
        System.out.println("Turno: " + turno);
        System.out.println("Ativo: " + ativo);
        System.out.println("Limite da turma: " + TURMA_MAXIMA);
    }
}` },
    { t: 'p', text: 'Na linha `int matricula = 1042;` a matrícula é inteira porque não faz sentido ter "1042,5 aluno". Na linha `double media = 7.75;` a média precisa de decimais. Na linha `char turno = \'M\';` cabe exatamente um caractere — e `boolean ativo = true;` responde a uma pergunta de sim/não. A constante `TURMA_MAXIMA` está em caixa alta por ser `final`. Se algum valor não couber no tipo escolhido, o **compilador avisa antes** de o programa rodar: essa é a tipagem estática que você viu na primeira aula, agora na prática.' },
    { t: 'quote', text: 'Declarar uma variável com o tipo certo é a metade do trabalho: a outra metade é dar um nome que explique o que existe dentro dela.' },
  ],

  commonMistakes: [
    { title: 'Achar que int comporta qualquer número', text: '`int` vai até 2.147.483.647. Atribuir `long total = 3000000000;` sem o sufixo `L` faz o literal ser interpretado como `int` e o compilador responde `integer number too large`. Quando o valor puder passar de 2 bilhões, declare `long` e escreva o sufixo `L` no literal — não adianta apenas trocar o tipo da variável.' },
    { title: 'Esquecer o sufixo f ao inicializar um float', text: 'Em `float desconto = 12.5;` o literal `12.5` é `double` por padrão, e atribuir `double` a `float` sem conversão gera `possible lossy conversion from double to float`. A correção é escrever `12.5f`. O mesmo vale para literais longos: sem `L`, o compilador nem aceita o número.' },
    { title: 'Usar uma variável local antes de dar valor a ela', text: '`int idade;` seguido de `System.out.println(idade);` não compila: variáveis locais não têm valor padrão, e o erro `variable idade might not have been initialized` aparece já na compilação. A disciplina que evita isso é inicializar na própria linha da declaração, como em `int idade = 25;` — há casos em que a atribuição vem depois, e aí basta garantir que toda leitura aconteça depois da primeira escrita.' },
    { title: 'Declarar char com aspas duplas ou mais de um caractere', text: '`char letra = "A";` não compila porque `"A"` é `String`, não `char`. A forma correta usa aspas simples e um único caractere: `\'A\'`. Escrever `\'AB\'` também gera erro — para textos de qualquer tamanho usamos `String`, que é um tipo de referência estudado na aula seguinte.' },
    { title: 'Nomear variável com número no início ou com acento', text: 'Nomes como `2fa`, `nome-comum` ou `preço` não são válidos: identificadores não podem começar com dígito, não aceitam hífen e o código-fonte deve ficar sem acentos para não sofrer problemas de codificação entre sistemas. Use `camelCase` sem acento: `preco`, `nomeAluno`, `matricula2` (o número pode aparecer no meio ou no fim).' },
  ],

  bestPractices: [
    { title: 'Declare na linha em que a variável começa a ser usada', text: 'Declarar tudo no topo do `main`, sem uso à vista, obriga o leitor a voltar o olhar toda hora. Prefira declarar perto do primeiro uso e já com o valor: `double media = 7.75;`. Isso mantém o escopo curto, elimina o risco de ler variável sem inicializar e deixa a leitura do programa linear.' },
    { title: 'Padronize o tipo de cada domínio do projeto', text: 'No Sistema de Gerenciamento de Alunos, matrícula e idade são sempre `int`, notas e médias sempre `double`, situação é `boolean`. Essa consistência — combinada com nomes iguais entre telas e relatórios — evita conversões escondidas e faz o código de qualquer colega parecer escrito por uma única pessoa.' },
    { title: 'Use final para valores fixos de negócio', text: 'Limites, taxas e identificantes que não mudam devem ser `final` e nomeados em caixa alta, como `ANO_LETIVO` e `MAXIMO_TURMAS`. Assim, uma atribuição acidental vira erro de compilação em vez de defeito silencioso em produção — e a própria leitura do código já comunica que aquele valor é imutável.' },
    { title: 'Escolha o tipo pela faixa, não por reflexo', text: 'Antes de digitar `int` por costume, pergunte se o valor pode crescer: contagens que se acumulam ao longo de anos podem passar de 2 bilhões e pedem `long`; decisões sim/não nunca devem virar `int` 0/1, porque `boolean` deixa a intenção explícita e o compilador recusa valores intermediários.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Variável combina **tipo**, **nome** e **valor**: `int idade = 25;` declara, inicializa e fecha com ponto e vírgula.',
      'Os oito primitivos são `byte`, `short`, `int`, `long`, `float`, `double`, `char` e `boolean` — cada um com tamanho e faixa fixos.',
      '`int` é o padrão para inteiros e vai até 2.147.483.647; acima disso, use `long` com sufixo `L`.',
      '`double` é o padrão para decimais; literais com ponto já são `double`, e `float` exige o sufixo `f`.',
      '`char` guarda um único caractere entre aspas simples; `boolean` aceita apenas `true` ou `false`.',
      'Variáveis locais dentro do `main` **não têm valor padrão**: o compilador exige inicialização antes da leitura.',
      '`final` cria uma constante — o nome vai em `CAIXA_ALTA` com sublinhado e qualquer nova atribuição é erro de compilação.',
      'Nomes de variável usam `camelCase`, sem acento, sem espaço e descrevendo o conteúdo guardado.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Tipos primitivos cobrem números, textos curtos e lógicos — mas nem tudo é primitivo. Na aula seguinte você conhece os **tipos de referência** (começando pela `String`) e as conversões entre tipos, incluindo por que `int + double` vira `double` e o que acontece quando o valor não cabe no tipo de destino.' },
  ],

  exercises: [
    {
      id: 'm1l04e1',
      type: 'mc',
      question: 'Qual lista contém apenas tipos primitivos do Java?',
      options: [
        'int, double, boolean, char',
        'String, int, double, boolean',
        'int, Float, char, texto',
        'numero, texto, logico, letra',
      ],
      answer: 0,
      explanation: 'Os oito primitivos são `byte`, `short`, `int`, `long`, `float`, `double`, `char` e `boolean` — a primeira lista só tem tipos dessa lista. `String` é tipo de **referência** (aula 5), `Float` com F maiúsculo é a classe wrapper correspondente a `float`, e "texto", "lógico" e "letra" não existem como palavras-chave em Java: os nomes oficiais são os ingleses.',
    },
    {
      id: 'm1l04e2',
      type: 'code',
      question: 'Qual linha impede a compilação do programa abaixo?',
      code: `class Numeros {
    public static void main(String[] args) {
        int idade = 25;
        long populacao = 3000000000;
        double preco = 9.90;
        System.out.println(populacao);
    }
}`,
      lang: 'java',
      options: [
        'A linha com long populacao = 3000000000;: o literal sem sufixo é int e excede 2.147.483.647',
        'A linha com double preco = 9.90;: literais com ponto não podem ser atribuídos a variáveis',
        'A linha com System.out.println(populacao);: o println não aceita valores long',
        'Nenhuma: o programa compila e executa normalmente',
      ],
      answer: 0,
      explanation: 'Sem sufixo, o literal `3000000000` é interpretado como `int`, cujo máximo é 2.147.483.647 — o compilador responde `integer number too large` naquela linha. A correção é escrever `3000000000L`. As demais linhas estão corretas: `9.90` é um literal `double` válido, e `println` aceita `long` (imprimiria 3000000000L sem problema).',
    },
    {
      id: 'm1l04e3',
      type: 'tf',
      question: 'Uma variável local declarada dentro do método main e deixada sem inicialização recebe automaticamente o valor 0 (ou false), então o programa compila normalmente.',
      answer: false,
      explanation: 'O valor padrão automático vale apenas para **atributos de classe**, não para variáveis locais. Dentro do `main`, uma variável sem valor faz o compilador parar com `variable ... might not have been initialized` — o programa nunca chega a rodar. Por isso a prática é inicializar na declaração, como em `int idade = 25;`.',
    },
    {
      id: 'm1l04e4',
      type: 'short',
      question: 'Explique por que uma constante em Java costuma ser declarada com final e qual é a convenção de nome usada para ela.',
      keywords: [
        ['final', 'impede reatribuicao', 'nao pode ser alterada', 'nao muda'],
        ['constante', 'valor fixo', 'fixo', 'imutav'],
        ['maiuscul', 'caixa alta', 'sublinhado'],
      ],
      answerText: 'O final impede que a variável seja reatribuída depois de inicializada, garantindo que o valor fixo não mude por acidente; a convenção é escrever o nome em caixa alta com sublinhado, como ANO_LETIVO ou DIAS_SEMANA.',
      explanation: '`final` transforma a atribuição posterior em **erro de compilação**, o que protege valores de negócio (taxas, limites, ano letivo) de alterações acidentais. A convenção `CAIXA_ALTA_COM_SUBLINHADO` torna a constante reconhecível em qualquer ponto do código, distinguindo-a de variáveis comuns, que usam `camelCase` — e é essa leitura visual que permite identificar rapidamente o que pode e o que não pode mudar.',
    },
    {
      id: 'm1l04e5',
      type: 'mc',
      question: 'Qual é a faixa de valores aceita pelo tipo byte em Java?',
      options: ['-128 a 127', '0 a 255', '-32.768 a 32.767', '-2.147.483.648 a 2.147.483.647'],
      answer: 0,
      explanation: '`byte` ocupa 1 byte **com sinal**, o que resulta em -128 a 127. A faixa 0 a 255 é a de um byte sem sinal, formato que **não existe** em Java. -32.768 a 32.767 é a faixa do `short` (2 bytes) e -2.147.483.648 a 2.147.483.647 é a do `int` (4 bytes) — confundir as três é o erro clássico ao consultar a tabela de tipos.',
    },
  ],

  challenge: {
    id: 'm1l04c1',
    title: 'Ficha do aluno com tipos primitivos',
    fileName: 'FichaAluno.java',
    prompt: 'Crie o arquivo FichaAluno.java com a classe pública FichaAluno e o método main com a assinatura exata. Declare e inicialize: a constante final int ANO_LETIVO com valor 2026; as variáveis int matricula (1042), String nome ("Ana Paula"), double nota1 (8.5), double nota2 (7.0), char turma (\'B\') e boolean matriculado (true). Imprima cada valor em uma linha própria com rótulo, exatamente nesta ordem e grafia: Ano letivo: 2026, Matricula: 1042, Nome: Ana Paula, Notas: 8.5 e 7.0, Turma: B, Matriculado: true. Use camelCase nos nomes de variável, caixa alta com sublinhado na constante, inicialize tudo na própria declaração e escreva ao menos dois comentários. Não use operadores aritméticos nem leitura de teclado: apenas declaração, inicialização e impressão. Compile com javac FichaAluno.java e execute para conferir a saída.',
    starterCode: `public class FichaAluno {
    public static void main(String[] args) {
        // declare a constante ANO_LETIVO e as variaveis aqui, com valores iniciais

        // imprima cada valor com o rotulo pedido, uma linha por valor
    }
}
`,
    criteria: [
      'Declara `final int ANO_LETIVO` com o valor 2026 e nome em caixa alta com sublinhado',
      'Declara `matricula` como `int`, `nota1` e `nota2` como `double`, `turma` como `char` e `matriculado` como `boolean` com os valores pedidos',
      'Inicializa todas as variáveis na própria linha de declaração, nenhuma lida sem valor atribuído',
      'Imprime as seis linhas com rótulo na ordem exata do enunciado, uma por linha, com `System.out.println`',
      'O código contém ao menos dois comentários e não usa operadores aritméticos nem `Scanner`',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução combina os conceitos da aula: constante com `final`, os cinco tipos primitivos pedidos, `String` como texto, inicialização na declaração e nomes nas duas convenções (camelCase e caixa alta para constantes).' },
      { t: 'code', lang: 'java', caption: 'FichaAluno.java', code: `public class FichaAluno {
    public static void main(String[] args) {
        // Constante do ano letivo: nao pode mudar durante a execucao
        final int ANO_LETIVO = 2026;

        // Dados do aluno, cada um com o tipo adequado ao conteudo
        int matricula = 1042;
        String nome = "Ana Paula";
        double nota1 = 8.5;
        double nota2 = 7.0;
        char turma = 'B';
        boolean matriculado = true;

        // Impressao: rotulo seguido do valor, uma linha por dado
        System.out.println("Ano letivo: " + ANO_LETIVO);
        System.out.println("Matricula: " + matricula);
        System.out.println("Nome: " + nome);
        System.out.println("Notas: " + nota1 + " e " + nota2);
        System.out.println("Turma: " + turma);
        System.out.println("Matriculado: " + matriculado);
    }
}` },
      { t: 'code', lang: 'plaintext', caption: 'Saída esperada', code: `Ano letivo: 2026
Matricula: 1042
Nome: Ana Paula
Notas: 8.5 e 7.0
Turma: B
Matriculado: true` },
      { t: 'p', text: 'Se a sua saída divergir, confira três pontos: os rótulos foram escritos exatamente com a grafia pedida; `char turma = \'B\'` usa aspas **simples** (aspas duplas geram erro de compilação); e a constante está em `CAIXA_ALTA`. Trocar `int matricula` por `double` também passaria na compilação, mas violaria a escolha de tipo — matrícula é um identificador inteiro, sem parte decimal.' },
    ],
  },
}
