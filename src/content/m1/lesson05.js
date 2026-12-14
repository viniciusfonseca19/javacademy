export default {
  id: 'm1l05',
  moduleId: 'm1',
  number: 5,
  title: 'Tipos de referência e conversão de tipos',
  durationMinutes: 22,

  objectives: [
    'Distinguir tipos primitivos de tipos de referência em Java',
    'Explicar como uma variável de referência se conecta ao objeto na memória',
    'Aplicar o valor `null` e explicar por que variáveis locais não recebem valor padrão',
    'Realizar conversões implícitas e explícitas (casting) entre tipos numéricos',
    'Prever o resultado da conversão entre `char` e `int` e do truncamento de decimais',
  ],

  prerequisites: [
    'Ter concluído a aula "Variáveis e tipos primitivos"',
    'Ter concluído a aula "Estrutura de um programa Java e o método main"',
    'Saber declarar variáveis e imprimir valores com `System.out.println`',
    'Conhecer os oito tipos primitivos e as faixas de valores de cada um',
  ],

  intro: [
    { t: 'p', text: 'Até aqui você só trabalhou com **tipos primitivos**: `int`, `double`, `boolean`, `char`. Mas o texto "Ana" não é nenhum deles. Quando você escreve `String nome = "Ana";` está entrando em um mundo diferente — o dos **tipos de referência** — e é nele que mora a maior parte do Java real: classes, objetos, coleções, tudo.' },
    { t: 'p', text: 'Nesta aula você vai separar as duas famílias de tipos, entender o que uma variável de referência guarda de fato (**não é o objeto, é um endereço**), usar `null`, conhecer os valores padrão de cada tipo e dominar a conversão de tipos: quando o Java converte sozinho e quando você precisa escrever o casting na mão.' },
    { t: 'p', text: 'Uma analogia para começar: uma variável primitiva é como um envelope com a carta dentro — o valor está guardado na própria variável. Uma variável de referência é como um bilhete com o **endereço** de onde a carta está: o endereço fica com você, a carta fica em outro lugar da memória. Essa diferença explica quase tudo o que vem a seguir.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Todos os códigos aqui são programas pequenos que você pode digitar e rodar na sua máquina. Antes de executar, **preveja a saída no papel** — especialmente nos exemplos de conversão, onde o resultado costuma surpreender quem está começando.' },
  ],

  theory: [
    { t: 'h2', text: 'Primitivos e tipos de referência: duas famílias' },
    { t: 'p', text: 'Na aula anterior você conheceu os **oito tipos primitivos**: `byte`, `short`, `int`, `long`, `float`, `double`, `char` e `boolean`. Todos guardam **o valor diretamente dentro da variável**. Existe uma segunda família, chamada **tipos de referência**, onde vive praticamente todo o resto da linguagem — inclusive o `String`, que você já usou sem perceber que não era primitivo.' },
    { t: 'table', headers: ['Variável', 'Tipo', 'O que a variável guarda'], rows: [
      ['`int idade = 25;`', '`int` (primitivo)', 'O próprio valor `25`'],
      ['`double altura = 1.75;`', '`double` (primitivo)', 'O próprio valor `1.75`'],
      ['`boolean ativo = true;`', '`boolean` (primitivo)', 'O próprio valor `true`'],
      ['`String nome = "Ana";`', '`String` (referência)', 'O **endereço** de um objeto texto guardado na memória'],
    ] },
    { t: 'p', text: 'A regra de reconhecimento é simples e confiável: **tipo que começa com letra minúscula é primitivo; tipo que começa com letra maiúscula é tipo de referência**. `int`, `double` e `boolean` são primitivos; `String`, `Integer` e qualquer classe que você criar (`Aluno`, `Conta`, `Pedido`) são referências. As primitivas cabem em oito opções fixas da linguagem; as de referência são infinitas, porque você cria as suas.' },

    { t: 'h2', text: 'String: sua primeira variável de referência' },
    { t: 'code', lang: 'java', caption: 'Saudacao.java', code: `class Saudacao {
    public static void main(String[] args) {
        String nome = "Ana";
        int idade = 25;
        System.out.println("Ola, " + nome + "!");
        System.out.println("Idade: " + idade);
    }
}` },
    { t: 'p', text: 'Na linha `String nome = "Ana";` você declara uma variável de referência: `nome` **não contém** as letras A, n, a — ela contém o **endereço** do objeto onde aquele texto está guardado. Já na linha `int idade = 25;` o valor 25 mora dentro da própria variável. As duas linhas de impressão funcionam igual para você, mas por mecanismos opostos: no primeiro caso o programa segue o endereço até o objeto; no segundo, lê o valor direto da variável. Repare também que `String` não exige `import`: ela pertence ao pacote `java.lang`, que o Java carrega automaticamente.' },

    { t: 'h2', text: 'A referência aponta para o objeto' },
    { t: 'p', text: 'Imagine duas áreas da memória: a **pilha**, onde ficam as variáveis, e o **heap**, onde ficam os objetos. Variáveis primitivas carregam o valor na pilha; variáveis de referência carregam um ponteiro para o heap. Atribuir valor a uma primitiva **muda o conteúdo** dela. Atribuir valor a uma referência **redireciona o ponteiro** para outro objeto — o objeto antigo continua existindo, intocado, até a JVM recolhê-lo.' },
    { t: 'code', lang: 'plaintext', caption: 'Memoria em tempo de execucao', code: `Variaveis (pilha)                     Objetos (heap)
----------------------------------    ---------------------------------
nome         ------------------------>  "Ana"
sobrenome = null   [ null ]             (nenhum objeto apontado)
idade        [ 25 ]                     (o valor mora na propria variavel)` },
    { t: 'p', text: 'No diagrama, `nome` é a única variável que **aponta**: o traço representa o endereço guardado nela. `sobrenome` vale `null`, ou seja, não aponta para lugar nenhum. Já `idade` não aponta: o 25 está dentro dela, na pilha. Essa imagem explica um comportamento que surpreende muita gente: se duas referências apontam para o mesmo objeto, alterar o objeto visto por uma delas **muda a outra também**, porque são duas portas para a mesma sala.' },
    { t: 'note', kind: 'info', title: 'Uma cópia do endereço, não do objeto', text: 'Ao escrever `String outra = nome;`, o Java copia **o endereço**, não o texto: as duas variáveis passam a apontar para o mesmo objeto. Com `String` isso não causa sustos porque o texto é imutável, mas a mesma linha aplicada a objetos mutáveis é uma das fontes clássicas de erro em Java — você vai ver isso no módulo 2.' },

    { t: 'h2', text: 'null e os valores padrão' },
    { t: 'p', text: '`null` é o valor que uma variável de referência assume quando **nenhum objeto foi atribuído**. Ele não é texto: é um marcador de ausência. Quando você imprime uma referência que vale `null`, o programa exibe a palavra `null` na tela.' },
    { t: 'code', lang: 'java', caption: 'NullExemplo.java', code: `class NullExemplo {
    public static void main(String[] args) {
        String nome = null;
        System.out.println("Antes: " + nome);
        nome = "Ana";
        System.out.println("Depois: " + nome);
    }
}` },
    { t: 'p', text: 'Na linha `String nome = null;` a variável é criada **sem objeto**: o endereço guardado é o marcador `null`, por isso a primeira impressão mostra `Antes: null`. Na linha `nome = "Ana";` o ponteiro é redirecionado para o novo objeto e a segunda impressão mostra `Depois: Ana`. O lado perigoso da moeda: tentar **usar** uma referência `null` como se houvesse um objeto ali derruba o programa com `NullPointerException` — um erro de execução que você aprenderá a tratar na aula sobre erros.' },
    { t: 'p', text: 'Os tipos primitivos também têm valores padrão, mas a regra é outra: **somente variáveis de instância** (os atributos de um objeto, que você cria no módulo 2) recebem valor padrão automaticamente. Variáveis **locais** — as que você declara dentro de `main` — não recebem nada: o compilador exige que você atribua um valor antes de ler. Se você esquecer, o programa nem compila e a mensagem é `variable might not have been initialized`.' },
    { t: 'table', headers: ['Tipo', 'Valor padrão (somente em atributos)'], rows: [
      ['`byte`, `short`, `int`, `long`', '`0`'],
      ['`char`', 'caractere de código `0` (`\\u0000`)'],
      ['`float`, `double`', '`0.0`'],
      ['`boolean`', '`false`'],
      ['Tipos de referência (`String` etc.)', '`null`'],
    ] },
    { t: 'note', kind: 'warn', title: 'Variável local não tem valor grátis', text: 'Dentro de `main`, escrever `int nota;` seguido de `System.out.println(nota);` é **erro de compilação**, não um `0` escondido. Declare e atribua no mesmo lugar (`int nota = 0;`) ou atribua logo em seguida. Essa proteção existe para impedir que você leia um número qualquer da memória sem querer.' },

    { t: 'h2', text: 'Conversão de tipos: implícita e explícita' },
    { t: 'p', text: 'Frequentemente o valor precisa mudar de tipo: somar uma `int` a um `double`, guardar um código grande em `long`, transformar uma medida em texto. O Java divide as conversões em duas categorias. Na **conversão implícita** (ou *widening*), o compilador converte sozinho, porque não há risco de perda. Na **conversão explícita** (ou *casting*), você escreve `(tipo)` antes do valor e assume a responsabilidade pelo resultado.' },
    { t: 'p', text: 'A ampliação automática segue a ordem de tamanho: `byte` → `short` → `int` → `long` → `float` → `double`, e `char` → `int` → `long` → `float` → `double`. Um valor que cabe em um tipo menor cabe tranquilamente no maior, então o Java não pergunta: ele converte na atribuição.' },
    { t: 'code', lang: 'java', caption: 'Ampliacao.java', code: `class Ampliacao {
    public static void main(String[] args) {
        int idade = 25;
        long numeroGrande = idade;
        double idadeEmAnos = numeroGrande;
        char letra = 'A';
        int codigo = letra;
        System.out.println("Long: " + numeroGrande);
        System.out.println("Double: " + idadeEmAnos);
        System.out.println("Codigo: " + codigo);
    }
}` },
    { t: 'p', text: 'Na linha `long numeroGrande = idade;` um `int` vira `long` sem casting — o mesmo acontece na linha seguinte, quando `long` vira `double`. Na linha `int codigo = letra;` ocorre a ampliação de `char` para `int`: o caractere é trocado pelo seu código Unicode e o resultado é `65`. Nenhum desses casos perde dados, por isso o compilador permite tudo sem pedir permissão.' },
    { t: 'p', text: 'A conversão explícita é necessária quando o destino é **menor** que a origem: de `double` para `int`, de `long` para `int`, de `int` para `char`. O casting é escrito entre parênteses, na frente do valor: `(int) preco`. Sem ele, o compilador recusa a atribuição com o erro `possible lossy conversion from double to int` — ele sabe que a conversão pode perder informação e quer que você assuma isso por escrito.' },
    { t: 'code', lang: 'java', caption: 'Truncamento.java', code: `class Truncamento {
    public static void main(String[] args) {
        double preco = 19.9;
        int parteInteira = (int) preco;
        double media = 7.8;
        int semArredondar = (int) media;
        System.out.println("Parte inteira: " + parteInteira);
        System.out.println("Sem arredondar: " + semArredondar);
    }
}` },
    { t: 'p', text: 'Na linha `int parteInteira = (int) preco;` o casting **descarta a parte decimal**: `19.9` vira `19`, não `20`. O mesmo acontece na linha `int semArredondar = (int) media;`, em que `7.8` vira `7`. Essa é a diferença decisiva entre **truncar** e **arredondar**: o casting faz apenas o primeiro. Se você precisar arredondar, o Java oferece funções prontas como `Math.round` — você as encontrará em exemplos mais adiante no curso.' },
    { t: 'note', kind: 'warn', title: 'Casting pode mudar o número por completo', text: 'O casting de `double` positivo para `int` apenas corta a fração. Já um `long` grande demais convertido para `int` não cabe: os bits são reaproveitados e o número aparece inesperado, às vezes negativo. Antes de converter, confirme se o valor de origem cabe na faixa do tipo de destino.' },

    { t: 'h2', text: 'char e int: a mesma informação, duas leituras' },
    { t: 'p', text: 'O tipo `char` guarda um único caractere como um **número de 16 bits**: o código Unicode daquele caractere. Por isso a conversão entre `char` e `int` é natural — é o mesmo dado sendo lido como letra ou como número. Os códigos mais úteis para decorar são os de `A` (65), `a` (97) e `0` (48); todos os demais seguem em sequência na tabela ASCII, subconjunto do Unicode.' },
    { t: 'code', lang: 'java', caption: 'CharInt.java', code: `class CharInt {
    public static void main(String[] args) {
        char letra = 'A';
        int codigo = letra;
        char letraGrande = (char) 66;
        char zero = '0';
        int codigoZero = zero;
        System.out.println("Codigo de A: " + codigo);
        System.out.println("Letra 66: " + letraGrande);
        System.out.println("Codigo de 0: " + codigoZero);
    }
}` },
    { t: 'p', text: 'Na linha `int codigo = letra;` a conversão é **implícita**: `char` cabe em `int`, então o Java transforma o caractere `A` em `65` automaticamente. Na linha `char letraGrande = (char) 66;` a conversão é **explícita**: como `int` não cabe em `char`, você precisa do casting, e o código `66` é interpretado como o caractere `B`. Na linha `char zero = \'0\';` repare em algo importante: o caractere zero tem código 48, enquanto o número `0` corresponde ao código nulo — confundir os dois é um erro silencioso clássico.' },
    { t: 'p', text: 'Essa dualidade aparece o tempo todo: validações de formulário, códigos de produto, tabelas de referência. Sempre que um caractere precisar ser ordenado, comparado ou incrementado, ele será tratado como número — e a conversão sai sozinha em um sentido, pedindo casting no outro.' },

    { t: 'h3', text: 'Regras rápidas para escolher a conversão' },
    { t: 'ul', items: [
      'Valor menor para tipo maior (`int` em `double`, `int` em `long`) → **conversão implícita**, sem casting.',
      '`char` para `int` → implícita e segura; `int` para `char` → casting, com atenção aos limites.',
      '`double`, `long` ou `float` para tipo menor → **casting obrigatório**, sob risco de perda de dados.',
      'Casting de decimal para inteiro **trunca** (`7.8` vira `7`): não espere arredondamento automático.',
      'Referências aceitam `null` enquanto não há objeto; variáveis locais sempre precisam de valor antes do uso.',
      'Converter **texto em número** é outra história: você fará isso na aula de tratamento de erros, com uma função específica da biblioteca.',
    ] },
  ],

  commonMistakes: [
    { title: 'Tratar `String` como se fosse tipo primitivo', text: 'Muita gente declara `String` achando que ele se comporta como `int`. A diferença prática é grande: uma variável primitiva guarda o valor, uma `String` guarda o endereço de um objeto. Isso muda tudo na hora de comparar (`==` compara endereços, não as letras) e na hora de entender o que acontece na memória. Lembre da regra: letra minúscula, primitivo; letra maiúscula, referência.' },
    { title: 'Deixar uma referência em `null` e usá-la sem perceber', text: '`String nome = null;` é um estado válido, mas frágil: qualquer tentativa de usar o objeto inexistente derruba o programa com `NullPointerException`. Declare a variável com `null` apenas quando a ausência for real, e faça a atribuição o mais cedo possível. Ao longo do curso você aprenderá a checar `!= null` antes de usar.' },
    { title: 'Achar que o casting arredonda o número', text: 'Escrever `(int) 7.8` produz **7**, não 8: o casting apenas descarta a parte decimal. Quem espera arredondamento sai com resultados um número abaixo em médias e preços. Para arredondar existe função própria (`Math.round`); para truncar de propósito, o casting é a ferramenta correta — desde que você saiba qual dos dois o problema exige.' },
    { title: 'Ler uma variável local antes de atribuir valor', text: 'Dentro de `main`, `int nota;` não recebe `0` automaticamente: o compilador bloqueia a leitura com a mensagem `variable might not have been initialized`. Os valores padrão (0, `false`, `null`) valem apenas para atributos de objeto, que você verá no módulo 2. A solução é simples: inicialize a variável no próprio ponto de declaração.' },
  ],

  bestPractices: [
    { title: 'Escolha o tipo pelo domínio do dado', text: 'Idade e quantidade usam `int`; medidas usam `double`; identificadores grandes usam `long`; texto usa `String`. O tipo escolhido com atenção documenta a intenção do código e evita surpresas de overflow ou de precisão. Quando o domínio não couber em nenhum primitivo, crie uma classe — exatamente o que o módulo 2 ensina.' },
    { title: 'Inicialize as variáveis no ponto de declaração', text: 'Escrever `String nome = null;` ou `int total = 0;` junto com a declaração elimina o erro de leitura antecipada e mostra para quem lê qual é o estado inicial esperado. Se a variável só pode ser usada depois de um cálculo, inicialize com o valor que representa a ausência e comente o porquê.' },
    { title: 'Concentre a conversão no ponto em que o dado muda de domínio', text: 'Faça o casting uma única vez, na linha onde a medida vira outra coisa, em vez de espalhar `(int)` por todo o programa. Assim a intenção fica visível, a perda de precisão acontece onde você escolheu e a manutenção não exige caçar conversões escondidas em cálculos distantes.' },
    { title: 'Desconfie de `double` para dinheiro', text: 'Valores como 0.1 não existem exatamente em ponto flutuante; somas sucessivas de preços acumulam erros pequenos que viram diferença de centavos. Em sistema financeiro sério usa-se `BigDecimal`, uma classe da biblioteca padrão. Para cálculos de estudo e médias, `double` é perfeitamente adequado.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O Java tem duas famílias: **primitivos** (`int`, `double`, `boolean`...), que guardam o valor, e **tipos de referência** (`String` e classes), que guardam o endereço de um objeto.',
      '`String` é um tipo de referência: a variável aponta para o objeto texto; `null` marca a ausência de objeto.',
      'Objetos vivem no **heap**; variáveis vivem na **pilha**. Atribuir a uma referência redireciona o ponteiro, não altera o objeto antigo.',
      'Valores padrão (`0`, `false`, `null`) pertencem a **atributos**; variáveis locais exigem atribuição antes do uso, senão não compila.',
      '**Conversão implícita** (ampliação) acontece sozinha quando o destino é maior; **casting** é obrigatório quando o destino é menor.',
      'O casting de decimal para inteiro **trunca**: converter 7.8 para `int` vale 7 — não arredonda.',
      '`char` e `int` se convertem naturalmente: a letra A vale 65 e o código 66 produz a letra B; o caractere zero tem código 48.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com os tipos no lugar, a próxima aula é dedicada aos **operadores**: aritméticos, relacionais e lógicos. Você vai calcular preços, médias e temperaturas — e descobrir por que `17 / 5` vale 3 e não 3,4.' },
  ],

  exercises: [
    {
      id: 'm1l05e1',
      type: 'mc',
      question: 'Qual das opções abaixo é um tipo de referência?',
      options: ['int', 'double', 'String', 'boolean'],
      answer: 2,
      explanation: '`String` é uma classe da biblioteca padrão, portanto um **tipo de referência**: a variável guarda o endereço de um objeto texto. `int`, `double` e `boolean` estão entre os oito **primitivos**, que guardam o valor diretamente — por isso são as três alternativas erradas.',
    },
    {
      id: 'm1l05e2',
      type: 'code',
      question: 'Qual é a saída do programa abaixo?',
      code: 'double altura = 1.75;\nint inteiro = (int) altura;\nSystem.out.println(inteiro);',
      lang: 'java',
      options: ['1', '1.75', '2', 'Erro de compilacao'],
      answer: 0,
      explanation: 'O casting `(int) altura` **trunca** a parte decimal: 1.75 vira 1, não 2 (truncamento não arredonda) e não mantém o decimal (o tipo da variável `inteiro` é `int`, então imprimir 1.75 é impossível). O erro de compilacao não ocorre porque o casting está justamente ali para autorizar a conversão de `double` para `int`.',
    },
    {
      id: 'm1l05e3',
      type: 'tf',
      question: 'Uma variável local do tipo `String` declarada dentro de `main` sem valor já recebe `null` automaticamente, do mesmo modo que uma `int` local receberia `0`.',
      answer: false,
      explanation: 'Os valores padrão (`0`, `false`, `null`) pertencem apenas a **atributos** de objeto, não a variáveis locais. Dentro de `main`, `String nome;` seguido de uso gera erro de compilação `variable might not have been initialized`. Para ter `null` de propósito, você precisa escrever `String nome = null;` — e atributos serão vistos no módulo 2.',
    },
    {
      id: 'm1l05e4',
      type: 'code',
      question: 'Qual é a saída do programa abaixo?',
      code: `char letra = 'A';
int codigo = letra;
char outra = (char) 66;
System.out.println(codigo + " e " + outra);`,
      lang: 'java',
      options: ['65 e B', 'A e 66', '65 e 66', 'Erro de compilacao'],
      answer: 0,
      explanation: 'A linha `int codigo = letra;` faz a conversão **implícita** de `char` para `int`, resultando em 65 (código Unicode de `A`). A linha `char outra = (char) 66;` usa casting explícito e produz a letra `B`. Na impressão, o `int` sai como número e o `char` sai como letra — por isso `65 e B`. A alternativa `A e 66` inverte as conversões; `65 e 66` esquece que `outra` é caractere; e não há erro de compilação, pois as duas conversões estão corretas.',
    },
    {
      id: 'm1l05e5',
      type: 'short',
      question: 'Explique, em duas frases, o que uma variável primitiva guarda em comparação com uma variável de referência.',
      keywords: [
        ['primitiv', 'valor direto', 'guarda o valor', 'dentro da variavel'],
        ['referencia', 'endereco', 'aponta', 'ponteiro'],
        ['objeto', 'heap', 'null'],
      ],
      answerText: 'Uma variável primitiva guarda o valor diretamente nela mesma; uma variável de referência guarda o endereço de um objeto e aponta para ele, valendo null enquanto nenhum objeto for atribuído.',
      explanation: 'A distinção essencial é **valor × endereço**. Isso explica por que alterar uma primitiva troca o conteúdo, enquanto alterar uma referência apenas redireciona o ponteiro para outro objeto — e por que o valor padrão de uma referência é `null`, não um objeto vazio.',
    },
  ],

  challenge: {
    id: 'm1l05c1',
    title: 'Ficha de conversões',
    fileName: 'Registro.java',
    prompt: 'Escreva `Registro.java`, um programa de linha reta (sem condicionais, sem laços, sem `Scanner` e sem operadores aritméticos além da concatenação com `+`) que monta uma ficha de identificação usando os dois mundos de tipos. Declare `int idade = 25;`, `double altura = 1.75;`, `char letra = \'A\';` e `String nome = null;`. Em seguida: (1) converta a idade para `long` e depois para `double` por conversão implícita; (2) converta a altura para `int` com casting explícito; (3) converta a variável `letra` para `int` e depois converta o valor 66 de volta para `char` com casting; (4) imprima a linha `Nome antes: null`, atribua o texto Ana à variável `nome` e imprima `Nome: Ana`. A saída esperada, com uma linha por item e exatamente neste formato, é: `Idade: 25`, `Idade como double: 25.0`, `Altura truncada: 1`, `Codigo de A: 65`, `Letra do codigo 66: B`, `Nome antes: null`, `Nome: Ana`.',
    starterCode: `class Registro {
    public static void main(String[] args) {
        int idade = 25;
        double altura = 1.75;
        char letra = 'A';
        String nome = null;

        // 1) converta idade para long e depois para double (sem casting)

        // 2) converta altura para int com casting explícito

        // 3) converta letra para int e o valor 66 para char com casting

        // 4) imprima a ficha na ordem pedida, incluindo "Nome antes: null"
    }
}`,
    criteria: [
      'Declara as quatro variáveis iniciais (idade, altura, letra e nome com null) com os valores do enunciado',
      'Converte a idade de int para long e de long para double sem usar casting (conversão implícita)',
      'Converte a altura para int com casting explícito e obtém 1, sem arredondar para 2',
      'Obtém 65 ao converter a letra para int e obtém B ao converter o valor 66 para char',
      'Imprime as 7 linhas esperadas na ordem exata, incluindo Nome antes: null antes de atribuir Ana',
      'O programa não usa if, laços, Scanner nem operadores aritméticos além da concatenação',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução abaixo segue a ordem do enunciado: primeiro as conversões implícitas (sem casting), depois as explícitas, e por último a parte da referência, em que a impressão do `null` precisa acontecer **antes** da atribuição do texto.' },
      { t: 'code', lang: 'java', caption: 'Registro.java', code: `class Registro {
    public static void main(String[] args) {
        int idade = 25;
        double altura = 1.75;
        char letra = 'A';
        String nome = null;

        // Conversoes implicitas: o Java amplia sozinho, sem casting
        long idadeLong = idade;
        double idadeEmAnos = idadeLong;

        // Casting explicito: truncamento, 1.75 vira 1
        int alturaTruncada = (int) altura;

        // char vira int sem casting; o valor 66 precisa de casting
        int codigo = letra;
        char doCodigo = (char) 66;

        System.out.println("Idade: " + idade);
        System.out.println("Idade como double: " + idadeEmAnos);
        System.out.println("Altura truncada: " + alturaTruncada);
        System.out.println("Codigo de A: " + codigo);
        System.out.println("Letra do codigo 66: " + doCodigo);

        // A referencia comeca valendo null e depois aponta para um objeto
        System.out.println("Nome antes: " + nome);
        nome = "Ana";
        System.out.println("Nome: " + nome);
    }
}` },
      { t: 'p', text: 'Com os valores do enunciado, a saída é: `Idade: 25`, `Idade como double: 25.0`, `Altura truncada: 1`, `Codigo de A: 65`, `Letra do codigo 66: B`, `Nome antes: null`, `Nome: Ana`. Se a segunda linha mostrar `25` em vez de `25.0`, a conversão parou em `long` e não chegou ao `double`; se `Altura truncada` mostrar 2, você arredondou em vez de truncar; se `Nome antes` não aparecer, a impressão foi feita depois da atribuição — e aí o `null` já não está mais na variável.' },
    ],
  },
}
