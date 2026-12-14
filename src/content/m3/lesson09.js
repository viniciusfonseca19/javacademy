export default {
  id: 'm3l09',
  moduleId: 'm3',
  number: 9,
  title: 'Lambda Expressions e Functional Interfaces',
  durationMinutes: 24,

  objectives: [
    'Definir uma functional interface e identificar seu único método abstrato',
    'Escrever lambdas com zero, um e vários parâmetros e com corpo em bloco',
    'Aplicar Predicate, Function, Consumer, Supplier e BinaryOperator em código',
    'Substituir classes anônimas por lambdas quando a implementação não tiver estado',
    'Escolher a forma correta de method reference entre as quatro possibilidades de ::',
  ],

  prerequisites: [
    'Ter concluído a aula "Optional: tratando valores ausentes"',
    'Ter concluído a aula "Interfaces" do módulo 2 (declarar e implementar interfaces)',
    'Ter concluído a aula "Generics: segurança de tipos em tempo de compilação"',
    'Saber declarar métodos com parâmetros e retorno e distinguir métodos de instância e estáticos',
  ],

  intro: [
    { t: 'p', text: 'Até aqui, o critério de sempre foi escrito **dentro** do laço: `if (produto.getPreco() > 500.0)`. Funciona, mas amarra a decisão ao código. E se o mesmo catálogo precisar filtrar por "preço acima de 500", depois "só ATIVO", depois "nome começa com A"? Recompilar o laço a cada critério é ruim — o que você quer é **passar o critério como argumento**, transformando comportamento em valor.' },
    { t: 'p', text: 'As **lambda expressions** são exatamente isso: uma função escrita no próprio ponto de uso, sem nome, sem classe separada, em uma linha. Em vez de declarar uma classe que implementa `aceita(Produto)` e instanciá-la, você escreve `produto -> produto.getPreco() > 500.0` ali onde o comportamento é consumido. O tipo vem da interface — e interfaces feitas para isso têm nome próprio: **functional interfaces**.' },
    { t: 'p', text: 'Nesta aula você aprende a regra da functional interface (um único método abstrato), a sintaxe da lambda em todas as suas formas, a regra das variáveis capturadas, as cinco interfaces prontas de `java.util.function` (`Predicate`, `Function`, `Consumer`, `Supplier`, `BinaryOperator`) e os **method references** com `::`. No fim, entende quando a lambda substitui a classe anônima e por que esse vocabulário é pré-requisito da Stream API da aula seguinte.' },
    { t: 'note', kind: 'tip', title: 'A receita da aula anterior', text: 'Na aula 8 você usou `() -> ...` e `String::toUpperCase` dentro de `map`, `filter` e `orElseGet` sem entender a sintaxe. Aqui cada pedaço é desmontado: parâmetros, corpo, interfaces envolvidas e o atalho `::`.' },
  ],

  theory: [
    { t: 'h2', text: 'O problema: comportamento como valor' },
    { t: 'p', text: 'Em Java, assim como em qualquer linguagem orientada a objetos, **objeto é valor**: você pode guardar uma `Produto` em variável, passar em parâmetro, devolver em retorno. Comportamento, por muito tempo, não: para "passar um critério" era preciso criar uma classe que implementasse uma interface, instanciá-la e passar a instância. A classe que existe só para carregar um método é chamada **classe anônima** — não tem nome, não é reutilizada em outro lugar e vive no ponto de declaração. É verbosa, mas é a forma antiga de passar comportamento, e ela continua aparecendo em código legado: conhece-la é saber ler o que encontrar.' },
    { t: 'code', lang: 'java', caption: 'FiltroDeProdutos.java', code: `class Produto {
    private final String nome;
    private final double preco;

    public Produto(String nome, double preco) {
        this.nome = nome;
        this.preco = preco;
    }

    public String getNome() {
        return nome;
    }

    public double getPreco() {
        return preco;
    }
}

interface Avaliador {
    boolean aceita(Produto produto);
}

public class FiltroDeProdutos {
    public static void main(String[] args) {
        Avaliador caro = new Avaliador() {
            @Override
            public boolean aceita(Produto produto) {
                return produto.getPreco() > 500.0;
            }
        };

        Produto monitor = new Produto("Monitor 27", 950.0);
        System.out.println(caro.aceita(monitor));   // true
    }
}` },
    { t: 'p', text: 'Leia a estrutura: `interface Avaliador` descreve **um critério** com `boolean aceita(Produto produto)`; a linha `new Avaliador() { @Override public boolean aceita(...) ... }` cria a implementação **na hora**, dentro das chaves, sem nome de classe. O `@Override` documenta que o método sobrescreve o da interface. Funciona, mas a intenção real — "preço maior que 500" — está sepultada em cinco linhas de cerimônia. Repare também no `main`: o comportamento foi **guardado em variável** (`caro`) e **invocado como método** (`caro.aceita(monitor)`). É esse desenho que a lambda enxuga: mesma interface, mesma variável, mesma chamada — só muda como a implementação é escrita.' },

    { t: 'h2', text: 'Functional interface: uma interface, um método abstrato' },
    { t: 'p', text: 'Uma **functional interface** é uma interface com **exatamente um método abstrato**. Em `Avaliador`, esse método é `aceita(Produto)`: a interface diz *o que* o comportamento faz, e quem for usá-la escreve só o *como*. É a regra de um método só que dá segurança ao compilador na hora de aceitar uma lambda — com um único candidato, não há ambiguidade sobre qual método a função está implementando. Anote a interface com **`@FunctionalInterface`** (opcional, mas recomendado): assim o compilador recusa o build se alguém acrescentar um segundo método abstrato, pegando o problema na origem. Exemplos da biblioteca: `Predicate<T>`, `Function<T, R>`, `Runnable`.' },

    { t: 'h2', text: 'A sintaxe da lambda' },
    { t: 'p', text: 'A forma geral é **`parametros -> corpo`**. Sem parâmetros os parênteses são obrigatórios (`() -> ...`); com um só parâmetro, os parênteses são opcionais (`texto -> ...`); com dois ou mais, obrigatórios (`(a, b) -> ...`). O corpo pode ser uma **expressão** (cujo valor é devolvido automaticamente quando o método da interface tem retorno) ou um **bloco com chaves**, onde o `return` é explícito.' },
    { t: 'code', lang: 'java', caption: 'SintaxeLambda.java', code: `public class SintaxeLambda {
    interface Avaliador {
        boolean aceita(String texto);
    }

    interface Combinador {
        String combinar(String a, String b);
    }

    public static void main(String[] args) {
        Avaliador contemArroba = texto -> texto.contains("@");

        Avaliador comBloco = texto -> {
            String limpo = texto.trim();
            return limpo.length() > 5;
        };

        Combinador junta = (a, b) -> a + " " + b;

        Runnable aviso = () -> System.out.println("sem parametros");

        System.out.println(contemArroba.aceita("ana@exemplo.com"));
        System.out.println(comBloco.aceita("  teclado  "));
        System.out.println(junta.combinar("SKU", "100"));
        aviso.run();
    }
}` },
    { t: 'p', text: 'Decodifique as quatro formas. A linha `texto -> texto.contains("@")` implementa `aceita` com **um parâmetro sem parênteses** e corpo em expressão — o valor do `contains` é devolvido sem `return`. A definição `comBloco` mostra o corpo em **bloco**: dentro das chaves há declaração de variável (`String limpo = texto.trim();`) e `return` obrigatório, exatamente como em um método comum. A linha `(a, b) -> a + " " + b` tem **dois parâmetros** com parênteses e devolve `String`, casando com `combinar`. Por fim, `() -> ...` tem **zero parâmetros** e implementa `Runnable`, cujo método não devolve nada (o corpo em expressão é uma chamada pura). Em todas, a interface do lado esquerdo é quem define a assinatura que a lambda precisa obedecer.' },
    { t: 'note', kind: 'warn', title: 'Variáveis capturadas são effectively final', text: 'O corpo da lambda roda como um método e pode declarar variáveis próprias (`limpo`), mas o que ela **captura do escopo externo não pode ser reatribuído**: escrever `int limite = 500; limite = 600;` com `limite` usado dentro de uma lambda é erro de compilação, mesmo que a mudança aconteça depois da declaração. Essa regra se chama *effectively final* — se o valor precisa mudar, guarde-o em um atributo ou reconstrua a lambda.' },

    { t: 'h2', text: 'As interfaces prontas de java.util.function' },
    { t: 'p', text: 'Declarar uma interface para cada critério seria retrabalho: a biblioteca padrão traz em `java.util.function` um conjunto pequeno e completo, cobrindo quase todo o dia a dia. Todas são **genéricas** (a aula 4 de generics é a base) e cada uma nomeia um papel. Substitua com naturalidade: `Predicate<Produto>` é a evolução direta do `Avaliador` que você declarou.' },
    { t: 'table', headers: ['Interface', 'Método abstrato', 'O que representa'], rows: [
      ['`Predicate<T>`', '`boolean test(T valor)`', 'um **critério**: aceita ou rejeita o valor'],
      ['`Function<T, R>`', '`R apply(T valor)`', 'uma **transformação** de `T` em `R`'],
      ['`Consumer<T>`', '`void accept(T valor)`', 'uma **ação** sem retorno: imprimir, salvar, notificar'],
      ['`Supplier<T>`', '`T get()`', 'um **fornecedor**: produz valor sob demanda'],
      ['`BinaryOperator<T>`', '`T apply(T a, T b)`', 'combina **dois valores do mesmo tipo** em um — soma, junção; muito usada nas streams com `reduce` (aula 11)'],
    ] },
    { t: 'code', lang: 'java', caption: 'FuncoesDeProduto.java', code: `import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class FuncoesDeProduto {
    public static void main(String[] args) {
        Predicate<Produto> caro = produto -> produto.getPreco() > 500.0;
        Function<Produto, String> maiusculo =
                produto -> produto.getNome().toUpperCase();
        Consumer<String> imprimir = texto -> System.out.println(texto);
        Supplier<Produto> padrao = () -> new Produto("Sem nome", 0.0);

        Produto monitor = new Produto("Monitor 27", 950.0);

        System.out.println(caro.test(monitor));
        System.out.println(maiusculo.apply(monitor));
        imprimir.accept("SKU em analise");
        System.out.println(padrao.get().getNome());
    }
}` },
    { t: 'p', text: 'Acompanhe as quatro linhas de declaração e a saída correspondente. `caro` é um `Predicate<Produto>` e responde com `true` para o monitor de 950 (impresso na primeira linha). `maiusculo` é um `Function<Produto, String>`: recebe produto, devolve `MONITOR 27` na segunda linha. `imprimir` é um `Consumer<String>` — ação pura, sem retorno — e imprime `SKU em analise`. `padrao` é um `Supplier<Produto>`: só na chamada `.get()` a lambda `() -> new Produto(...)` executa, devolvendo `Sem nome`. Note os **nomes dos métodos**: `test`, `apply`, `accept`, `get` — cada um diz o papel da interface, e é por isso que a leitura `caro.test(monitor)` ("o critério testa o monitor") sai natural. Todas as lambdas usam `Produto` da primeira seção: compile os arquivos da mesma pasta com `javac *.java`.' },

    { t: 'h2', text: 'Method references: o atalho com ::' },
    { t: 'p', text: 'Quando a lambda apenas **repassa o argumento para um método que já existe**, o Java oferece um atalho: a **method reference**, escrita com `::`. Não é uma sintaxe nova com regras próprias — é a mesma lambda, com menos ruído, e o compilador infere os tipos. Existem quatro formas, uma para cada situação.' },
    { t: 'code', lang: 'java', caption: 'AtalhosDeMetodo.java', code: `import java.util.function.BiFunction;
import java.util.function.Consumer;
import java.util.function.Function;

public class AtalhosDeMetodo {
    public static void main(String[] args) {
        Function<String, Integer> paraNumero = Integer::parseInt;
        Consumer<String> imprimir = System.out::println;
        Function<Produto, String> nome = Produto::getNome;
        BiFunction<String, Double, Produto> fabrica = Produto::new;

        System.out.println(paraNumero.apply("42"));
        imprimir.accept("SKU-100");
        System.out.println(nome.apply(new Produto("Mouse", 80.0)));
        System.out.println(fabrica.apply("Webcam", 120.0).getNome());
    }
}` },
    { t: 'p', text: 'Cada linha é o atalho de uma lambda equivalente. `Integer::parseInt` é a forma **estática**: equivale a `texto -> Integer.parseInt(texto)` — o método recebe o argumento e devolve o resultado. `System.out::println` é a forma de **instância de um objeto específico**: equivale a `texto -> System.out.println(texto)`, e imprime `SKU-100`. `Produto::getNome` é a forma de **instância sobre o argumento recebido**: equivale a `produto -> produto.getNome()`, aplicado ao objeto chega em `Mouse`. E `Produto::new` é a referência de **construtor**: equivale a `(nome, preco) -> new Produto(nome, preco)`, e como `BiFunction<String, Double, Produto>` define a assinatura, o compilador escolhe o construtor `(String, double)` — a linha final imprime `Webcam`. A regra prática: se o corpo da lambda é **só** chamar um método (ou `new`) com os parâmetros recebidos, existe a forma `::` correspondente.' },

    { t: 'h2', text: 'Lambda ou classe anônima? E por que isso importa agora' },
    { t: 'p', text: 'A classe anônima continua sendo opção — mas a lambda é a escolha padrão quando a implementação é um pedaço de código **sem estado próprio**. As diferenças que interessam: a lambda é mais curta e mantém a decisão visível no ponto de uso; a classe anônima cria uma classe com nome gerado, permite **atributos** e sobrescrever `toString` e `equals`; e o corpo da lambda enxerga o escopo externo com a regra do *effectively final*, enquanto a classe anônima tem vida própria.' },
    { t: 'ul', items: [
      '**Prefira lambda** quando a implementação é uma expressão ou um bloco curto, sem atributos: é a forma mais legível e a que a biblioteca espera.',
      '**Use classe anônima** quando precisar de estado (campos) durante a execução, de sobrescrita de `toString`/`equals`, ou quando a interface tiver **mais de um** método abstrato (então não é functional interface e lambda não é aceita).',
      '**Guarde a sintaxe `::`**: método estático, instância de objeto específico, instância sobre o argumento e construtor — os quatro casos cobrem quase toda ocorrência real.',
      '**Não misture com exceção**: lambda não substitui `throw` de regra de negócio (aula 7) nem `Optional` de retorno (aula 8) — ela substitui só a cerimônia de implementar interface.',
    ] },
    { t: 'p', text: 'Por que esta aula vem antes das streams: na aula 10, `filter` recebe um `Predicate`, `map` recebe um `Function` e `forEach` recebe um `Consumer` — **cada operação de stream é um parâmetro lambda**, e sem esta base o pipeline pareceria magia. Mais adiante, no módulo 4, callbacks do Spring (conversores, ordenação de rotas, tratadores de erro) usam exatamente as mesmas interfaces de `java.util.function`. Você aprendeu o vocabulário uma vez; ele serve do resto do curso até o mercado.' },
    { t: 'note', kind: 'tip', title: 'Próximo passo: Stream API', text: 'Na aula seguinte essas lambdas viram rotina: `filter(produto -> ...)` é um `Predicate`, `map(produto -> ...)` é um `Function` e `forEach(System.out::println)` é um `Consumer` escrito com method reference — tudo dentro de um pipeline de stream.' },
  ],

  commonMistakes: [
    { title: 'Escrever lambda em interface com vários métodos', text: 'Se a interface tem dois métodos abstratos, o compilador não tem como saber qual a lambda implementa e recusa a chamada. A saída é separar as responsabilidades em interfaces de um método só, ou voltar para a classe anônima (ou classe nomeada) que implementa todos.' },
    { title: 'Reatribuir variável capturada pela lambda', text: 'Declarar `double limite = 500;` e depois `limite = 600;` com `limite` usado dentro de uma lambda é **erro de compilação**, mesmo que a reatribuição aconteça antes da invocação. A regra é effectively final: para valor que muda, use um atributo de objeto ou construa a lambda de novo no ponto certo.' },
    { title: 'Esquecer o return no corpo em bloco', text: 'Escrever `texto -> { texto.trim().length() > 5; }` compila só se o método devolver `void` — em `Predicate`, o bloco sem `return` é recusado. Com chaves, o `return` é obrigatório e explícito; a forma reduzida (sem chaves) devolve automaticamente. Confundir as duas formas é o erro de sintaxe mais comum da aula.' },
    { title: 'Criar interface nova para o que já existe', text: 'Declarar `interface Predicado { boolean test(...) }` quando `Predicate<T>` já resolve emperra o time: leitores precisam decorar seu vocabulário em vez do padrão da linguagem. Reserve interfaces próprias para conceitos do domínio que a biblioteca não cobre — e, mesmo assim, alinhe os nomes dos métodos aos das interfaces padrão.' },
    { title: 'Achar que lambda é sobre desempenho', text: 'Trocar classe anônima por lambda raramente muda a velocidade medida de um programa; o ganho real é **legibilidade e manutenção** — menos linhas, decisão no ponto de uso, menos arquivos. Escolher a técnica por microbenchmark de laboratório costuma levar a código obscuro sem retorno prático.' },
  ],

  bestPractices: [
    { title: 'Anote a interface com @FunctionalInterface', text: 'A anotação não é exigida para usar lambda, mas transforma a regra do único método abstrato em verificação de compilação: se alguém acrescentar um segundo método, o erro aparece na interface, e não em dezenas de pontos de uso espalhados.' },
    { title: 'Devolva os nomes de método das interfaces padrão', text: '`test`, `apply`, `accept`, `get` são o vocabulário compartilhado de qualquer código Java. Ao criar interfaces próprias, use nomes e assinaturas na mesma linha do padrão — quem lê `caro.test(produto)` entende sem abrir a declaração.' },
    { title: 'Use method reference quando o corpo for só repasse', text: '`System.out::println`, `Produto::getNome`, `Integer::parseInt` dizem mais em menos caracteres e evitam o parâmetro repetido. Quando a lambda acrescenta lógica (concatenação, condição), a forma `->` é a correta: não force o atalho onde ele não existe.' },
    { title: 'Mantenha as lambdas sem efeito colateral', text: 'Funções que apenas calculam e devolvem são previsíveis, fáceis de testar e seguras de reexecutar. Dentro de lambda, evite alterar atributos de fora ou variáveis capturadas: o comportamento passa a depender da ordem de execução e some em produção.' },
    { title: 'Escolha a interface pelo papel, não pela forma', text: 'Critério é `Predicate`, transformação é `Function`, ação é `Consumer`, produção de valor é `Supplier`. Nomear o papel na declaração (`Predicate<Produto> caro`) documenta a intenção melhor que um `Avaliador` genérico e deixa o código pronto para as streams da próxima aula.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**Functional interface** = interface com **exatamente um método abstrato**; `@FunctionalInterface` garante isso em tempo de compilação.',
      'A sintaxe é **`parametros -> corpo`**: `() -> ...`, `texto -> ...`, `(a, b) -> ...`; corpo em expressão devolve sozinho, corpo em bloco exige `return`.',
      'Variáveis capturadas do escopo externo precisam ser **effectively final** — reatribuí-las com lambda em uso é erro de compilação.',
      '`java.util.function` traz os papéis prontos: **`Predicate`** (critério), **`Function`** (transformação), **`Consumer`** (ação), **`Supplier`** (fornecedor), **`BinaryOperator`** (combina dois em um).',
      'Method reference com `::` tem quatro formas: **estática** (`Integer::parseInt`), **instância de objeto** (`System.out::println`), **instância do argumento** (`Produto::getNome`) e **construtor** (`Produto::new`).',
      'Lambda é a escolha padrão sem estado; classe anônima continua para **estado próprio**, sobrescrita de `toString`/`equals` ou interfaces com vários métodos.',
      'As lambdas de hoje são os argumentos de `filter`, `map` e `forEach` da **Stream API** (aula 10) e dos callbacks do Spring (módulo 4).',
      'Exceção de domínio (aula 7) e `Optional` (aula 8) continuam valendo: lambda substitui a cerimônia de interface, não o tratamento de erro.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 10 você monta pipelines com **Stream API**: `filter`, `map` e `collect` sobre `List<Produto>`, com lambdas e method references nos lugares de sempre — a sintaxe desta aula vira o dia a dia.' },
  ],

  exercises: [
    {
      id: 'm3l09e1',
      type: 'mc',
      question: 'Quantos métodos abstratos pode ter uma interface que será usada como alvo de uma lambda?',
      options: [
        'Exatamente um',
        'Dois, pois lambda precisa de entrada e saida',
        'Pelo menos um, desde que todos tenham a mesma assinatura',
        'Quantos quiser, desde que sejam todos estaticos',
      ],
      answer: 0,
      explanation: 'Uma lambda só é aceita em **functional interface**, e essa definição exige **um único método abstrato** — é o que permite ao compilador saber qual método a função implementa. Com dois ou mais, não há como inferir o alvo e a chamada é recusada (alternativa 1). A alternativa 3 confunde assinatura com quantidade, e métodos estáticos sequer entram na conta: a regra é sobre métodos abstratos.',
    },
    {
      id: 'm3l09e2',
      type: 'code',
      question: 'Qual saída o programa imprime?',
      code: 'import java.util.function.Function;\n\npublic class Main {\n    public static void main(String[] args) {\n        Function<String, String> normalizar = texto -> texto.trim().toLowerCase();\n\n        System.out.println(normalizar.apply("  Teclado Mecanico  "));\n        System.out.println(normalizar.apply("MOUSE"));\n    }\n}',
      lang: 'java',
      options: [
        'teclado mecanico e depois mouse',
        'Teclado Mecanico e depois MOUSE',
        'teclado mecanico e depois MOUSE',
        'Erro de compilacao: lambda nao pode ser atribuida a variavel',
      ],
      answer: 0,
      explanation: 'A lambda `texto -> texto.trim().toLowerCase()` aplica as duas transformações em cadeia: `trim()` remove as bordas e `toLowerCase()` converte para minúsculas. Na primeira chamada, `"  Teclado Mecanico  "` vira `teclado mecanico`; na segunda, `"MOUSE"` já sem espaços vira `mouse`. A atribuição a variável `Function<String, String>` é perfeitamente legal (é o uso clássico de functional interface) — a alternativa 3 erra porque esquece o `toLowerCase` na segunda chamada.',
    },
    {
      id: 'm3l09e3',
      type: 'tf',
      question: 'Uma variável local capturada por uma lambda pode ser reatribuída depois, desde que ela seja de tipo primitivo.',
      answer: false,
      explanation: 'A regra do **effectively final** vale para qualquer tipo capturado, primitivo ou de referência: se a variável é usada dentro da lambda, ela não pode ser reatribuída depois da declaração — o compilador recusa com "local variables referenced from a lambda expression must be final or effectively final". Ser `int` em vez de `Integer` não muda nada na regra; o que muda é que a lambda precisa de um valor estável para capturar.',
    },
    {
      id: 'm3l09e4',
      type: 'short',
      question: 'Explique o que é uma functional interface e por que o Java exige esse formato para aceitar uma lambda.',
      keywords: [
        ['um metodo', 'um método', 'unico', 'único', 'exatamente um', 'single'],
        ['abstrato'],
        ['lambda', 'alvo', 'implement', 'infer'],
      ],
      answerText: 'Functional interface é uma interface com exatamente um método abstrato. O Java exige esse formato porque, com um único método, o compilador consegue deduzir qual método a lambda está implementando, sem precisar de nome de classe nem de cerimônia de instanciação.',
      explanation: 'A peça central é a **unidade do método abstrato**: ela elimina a ambiguidade — a lambda `p -> p.getPreco() > 500` só pode estar implementando `aceita(Produto)`, porque é o único candidato. Com dois métodos abstratos, o compilador não saberia qual dos dois a função cumpre e recusaria o código. Daí a importância do `@FunctionalInterface`: ele converte essa exigência em erro de compilação na própria declaração da interface.',
    },
    {
      id: 'm3l09e5',
      type: 'code',
      question: 'Analise as duas declarações. Qual afirmação está correta?',
      code: 'import java.util.function.Consumer;\n\nConsumer<String> imprime = System.out::println;\nConsumer<String> repete = texto -> System.out.println(texto);',
      lang: 'java',
      options: [
        'As duas fazem a mesma coisa: a primeira e o atalho method reference da segunda',
        'A primeira nao compila porque Consumer nao aceita method reference',
        'A segunda nao compila porque corpo de lambda exige bloco com return',
        'A primeira imprime a letra e a segunda imprime a palavra inteira',
      ],
      answer: 0,
      explanation: '`System.out::println` é a **method reference** da lambda `texto -> System.out.println(texto)`: mesma ação, mesmo alvo (`Consumer<String>`), só com menos ruído — o compilador infere o parâmetro. `Consumer` aceita method reference sem problema, e o corpo em expressão não precisa de chaves nem de `return` (o método devolve `void`). Não há diferença de comportamento entre as duas linhas: ambas, ao receber um texto, imprimem exatamente aquele texto.',
    },
  ],

  challenge: {
    id: 'm3l09c1',
    title: 'Filtro do catalogo com lambdas',
    fileName: 'Main.java',
    prompt: 'Em Java 21, monte o filtro do catálogo usando lambdas e method references. No arquivo `Main.java`: (1) declare a classe `Produto` com os atributos finais `nome`, `preco` e `sku`, construtor e getters; (2) declare a interface `Avaliador` com a anotação `@FunctionalInterface` e o único método abstrato `boolean aceita(Produto produto)`; (3) no `main`, crie uma `List<Produto>` com pelo menos 4 produtos e três lambdas distintas: um `Predicate<Produto>` de preço alto usando uma **variável effectively final capturada** (`double limite = 500.0;`), um `Function<Produto, String>` que monta o rótulo `nome - R$ preco` e um `Consumer<String>` que imprime; (4) percorra a lista com for-each e, para cada produto que passar no critério (`caro.test(produto)`), imprima o rótulo (`imprimir.accept(rotulo.apply(produto))`); (5) use ao menos um method reference (como `System.out::println` ou `Produto::getNome`); (6) o programa não pode usar Stream API — nenhum `stream()`, `filter(` ou `map(` sobre coleções, recursos da aula seguinte.',
    starterCode: `import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;

// 1. class Produto com nome, preco e sku finais, construtor e getters

// 2. @FunctionalInterface interface Avaliador { boolean aceita(Produto p); }

public class Main {
    public static void main(String[] args) {
        double limite = 500.0;   // variável capturada pela lambda

        // 3. List<Produto> com ao menos 4 produtos

        // 3. Predicate<Produto> caro = produto -> produto.getPreco() > limite;
        //    Function<Produto, String> rotulo = ...;   // "nome - R$ preco"
        //    Consumer<String> imprimir = ...;          // imprime a linha

        // 4. for-each: se caro.test(produto), imprimir.accept(rotulo.apply(produto))

        // 5. ao menos um method reference, ex.: System.out::println
    }
}`,
    criteria: [
      'A classe Produto tem nome, preco e sku declarados como final, com construtor recebendo os três e os métodos getters',
      'A interface Avaliador está anotada com @FunctionalInterface e declara um único método abstrato boolean aceita(Produto produto)',
      'O main cria uma List<Produto> com ao menos 4 produtos e um Predicate<Produto> que compara o preço com a variável limite declarada antes e nunca reatribuída',
      'O rótulo é produzido por um Function<Produto, String> e a impressão por um Consumer<String>, combinados no laço com rotulo.apply e imprimir.accept',
      'O percurso usa for-each com if ou predicado e imprime apenas os produtos aprovados pelo critério, havendo ao menos um method reference no arquivo',
      'O arquivo não contém chamadas de Stream API (stream, filter, collect ou forEach de coleção) nem recursos das aulas 10 a 14',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução usa `Predicate`, `Function` e `Consumer` como papéis, a variável `limite` capturada pela lambda (sem reatribuição) e um method reference no consumidor. O laço permanece `for-each` — as streams são o assunto da aula seguinte.' },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `import java.util.ArrayList;
import java.util.List;
import java.util.function.Consumer;
import java.util.function.Function;
import java.util.function.Predicate;

class Produto {
    private final String nome;
    private final double preco;
    private final String sku;

    public Produto(String nome, double preco, String sku) {
        this.nome = nome;
        this.preco = preco;
        this.sku = sku;
    }

    public String getNome() {
        return nome;
    }

    public double getPreco() {
        return preco;
    }

    public String getSku() {
        return sku;
    }
}

@FunctionalInterface
interface Avaliador {
    boolean aceita(Produto produto);
}

public class Main {
    public static void main(String[] args) {
        double limite = 500.0;   // effectively final: capturada pela lambda

        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("Teclado mecanico", 250.0, "SKU-100"));
        produtos.add(new Produto("Monitor 27", 950.0, "SKU-200"));
        produtos.add(new Produto("Webcam", 120.0, "SKU-300"));
        produtos.add(new Produto("Cadeira gamer", 1200.0, "SKU-400"));

        Predicate<Produto> caro = produto -> produto.getPreco() > limite;
        Function<Produto, String> rotulo =
                produto -> produto.getNome() + " - R$ " + produto.getPreco();
        Consumer<String> imprimir = System.out::println;

        Avaliador disponivel = produto -> !produto.getSku().isBlank();

        for (Produto produto : produtos) {
            if (caro.test(produto) && disponivel.aceita(produto)) {
                imprimir.accept(rotulo.apply(produto));
            }
        }
    }
}` },
      { t: 'p', text: 'A saída imprime somente os produtos acima de 500: `Monitor 27 - R$ 950.0` e `Cadeira gamer - R$ 1200.0`, nessa ordem de inserção. Confira os critérios no código: `limite` é declarada antes e **nunca** é reatribuída (regra do effectively final); `System.out::println` é o method reference do `Consumer`; `@FunctionalInterface` blindou a `Avaliador`; e o `if` combina `caro.test(...)` com `disponivel.aceita(...)` — dois comportamentos passados como valor para o mesmo laço. Nenhum `stream()` aparece: o pipeline declarativo fica para a aula 10.' },
    ],
  },
};
