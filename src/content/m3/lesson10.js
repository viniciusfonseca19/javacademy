export default {
  id: 'm3l10',
  moduleId: 'm3',
  number: 10,
  title: 'Stream API: filter, map e collect',
  durationMinutes: 26,

  objectives: [
    'Descrever a estrutura de uma stream: fonte, operações intermediárias e terminal',
    'Filtrar elementos com filter usando predicates escritos em lambda',
    'Transformar elementos com map e materializar resultados com Collectors.toList()',
    'Aplicar forEach, distinct, count, anyMatch e findFirst em um pipeline',
    'Explicar avaliação preguiçosa, consumo único e a imutabilidade da fonte',
  ],

  prerequisites: [
    'Ter concluído a aula "Lambda Expressions e Functional Interfaces"',
    'Usar Predicate, Function e Consumer em lambdas e method references',
    'Ter concluído a aula "Collections Framework e a interface List"',
    'Ter concluído a aula "Enumerações com enum" (os exemplos filtram por StatusProduto)',
  ],

  intro: [
    { t: 'p', text: 'Todo relatório de catálogo repete o mesmo desenho no laço: percorrer, testar um critério, transformar o item e acumular o resultado numa lista nova. Funciona, mas o acumulador (`nomesComLaco.add(...)`) e o `if` escondem a pergunta real — "quais produtos ativos e quais são seus nomes?". Cada relatório novo copia o laço e um detalhe escapa: um `add` no lugar errado, um critério invertido.' },
    { t: 'p', text: 'A **Stream API** (Java 8, pacote `java.util.stream`) inverte a escrita: você declara **o que quer** em um encadeamento legível — `filter` (filtrar), `map` (transformar), `collect` (reunir) — e a biblioteca cuida do como, do laço e do acumulador. Os dados continuam os mesmos (`List<Produto>`); o que muda é a forma de perguntar.' },
    { t: 'p', text: 'Nesta aula você monta o primeiro pipeline: conhece a estrutura **fonte → operações intermediárias → operação terminal**, usa `filter`, `map` e `collect(Collectors.toList())`, e domina os terminais do dia a dia: `forEach`, `distinct`, `count`, `anyMatch` e `findFirst`. No fim, entende as três regras de comportamento (avaliação preguiçosa, consumo único, fonte intocada) e decide **quando a stream vence e quando o laço ainda é melhor**. Redução, ordenação e colecionadores avançados ficam para a aula seguinte.' },
    { t: 'note', kind: 'tip', title: 'A aula 9 vira rotina aqui', text: 'Todo argumento destas operações é uma lambda ou um method reference: `filter` recebe `Predicate`, `map` recebe `Function` e `forEach` recebe `Consumer`. Se a sintaxe `p -> ...` e `::` ainda parecer estranha, revise a aula anterior antes de seguir.' },
  ],

  theory: [
    { t: 'h2', text: 'Do laço ao pipeline' },
    { t: 'p', text: 'Vamos ao mesmo problema escrito das duas formas. O alvo: listar os **nomes dos produtos ativos**. Na versão com laço você cria a lista destino, percorre, testa o status e acumula; na versão com stream, a mesma pergunta ocupa quatro linhas sem acumulador e sem controle de fluxo manual.' },
    { t: 'code', lang: 'java', caption: 'Main.java', code: `import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

enum StatusProduto {
    ATIVO,
    ESGOTADO,
    DESCONTINUADO
}

class Produto {
    private final String nome;
    private final double preco;
    private final String sku;
    private final StatusProduto status;

    public Produto(String nome, double preco, String sku, StatusProduto status) {
        this.nome = nome;
        this.preco = preco;
        this.sku = sku;
        this.status = status;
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

    public StatusProduto getStatus() {
        return status;
    }
}

public class Main {
    public static void main(String[] args) {
        List<Produto> produtos = List.of(
                new Produto("Teclado mecanico", 250.0, "SKU-100", StatusProduto.ATIVO),
                new Produto("Monitor 27", 950.0, "SKU-200", StatusProduto.ESGOTADO),
                new Produto("Mouse", 80.0, "SKU-300", StatusProduto.ATIVO));

        List<String> nomesComLaco = new ArrayList<>();
        for (Produto produto : produtos) {
            if (produto.getStatus() == StatusProduto.ATIVO) {
                nomesComLaco.add(produto.getNome());
            }
        }

        List<String> nomesComStream = produtos.stream()
                .filter(produto -> produto.getStatus() == StatusProduto.ATIVO)
                .map(Produto::getNome)
                .collect(Collectors.toList());

        System.out.println(nomesComLaco);
        System.out.println(nomesComStream);
    }
}` },
    { t: 'p', text: 'Compare as duas rotas linha a linha. No laço, as quatro tarefas (criar destino, percorrer, testar, acumular) ficam explícitas e misturadas: `new ArrayList<>()` prepara o acumulador, `if (produto.getStatus() == StatusProduto.ATIVO)` é o critério e `nomesComLaco.add(...)` é a costura manual. Na stream, `produtos.stream()` declara a **fonte**, `filter(produto -> ...)` repete exatamente o mesmo critério (um `Predicate`, como na aula 9), `map(Produto::getNome)` extrai o nome (um `Function`, em method reference) e `collect(Collectors.toList())` fecha o pipeline devolvendo a lista. As duas rotas imprimem `[Teclado mecanico, Mouse]` — a diferença é que a segunda lê como a pergunta, não como o trabalho. Note que o `enum StatusProduto` e a classe `Produto` vêm declarados no próprio arquivo para o exemplo ficar completo; no projeto, cada um mora no seu arquivo.' },

    { t: 'h2', text: 'Anatomia de uma stream' },
    { t: 'p', text: 'Uma stream **não é uma coleção**: é um fluxo de elementos percorrido **uma única vez**. O pipeline tem três partes com papéis fixos. A **fonte** gera a stream a partir de uma coleção (`produtos.stream()`), de uma lista (`Stream.of(...)`) ou de uma faixa de números. As **operações intermediárias** (`filter`, `map`, `distinct`) devolvem **outra stream**, por isso podem ser encadeadas — cada uma acrescenta um passo à receita. A **operação terminal** encerra o fluxo e entrega um resultado: coleção, número, `Optional` ou `void`. Só existe stream montada depois da fonte, e só acontece alguma coisa quando a terminal executa.' },
    { t: 'table', headers: ['Parte', 'Operações', 'O que devolve'], rows: [
      ['Fonte', '`produtos.stream()`, `Stream.of(a, b)`', 'uma `Stream<T>` nova, vazia de execução'],
      ['Intermediárias', '`filter`, `map`, `distinct`, `limit`', '**outra** `Stream<T>` — por isso encadeiam'],
      ['Terminais', '`collect`, `forEach`, `count`, `anyMatch`, `findFirst`', 'o resultado: coleção, número, `Optional` ou `void`'],
    ] },
    { t: 'p', text: 'Três consequências dessa arquitetura governam tudo o que vem a seguir. **Avaliação preguiçosa**: as intermediárias não executam nada sozinhas — elas apenas montam a receita; os elementos só fluem quando a terminal puxa (e, sem terminal, nada roda). **Consumo único**: depois de uma terminal, a stream foi gasta; qualquer nova chamada nela lança `IllegalStateException`. **Fonte intocada**: a stream lê a coleção e produz elementos novos — os produtos originais não recebem `add`, `remove` nem `set` algum.' },

    { t: 'h2', text: 'filter: deixar só o que interessa' },
    { t: 'p', text: '`filter` recebe um **`Predicate<T>`** e mantém no fluxo apenas os elementos para os quais a função devolve `true`. Os rejeitados nem chegam às operações seguintes. Vários `filter` podem ser encadeados: cada um acrescenta uma condição, com semântica de **E** — só sobrevive quem passa em todas.' },
    { t: 'code', lang: 'java', caption: 'FiltroAtivos.java', code: `import java.util.List;
import java.util.stream.Collectors;

public class FiltroAtivos {
    public static void main(String[] args) {
        List<Produto> produtos = List.of(
                new Produto("Teclado mecanico", 250.0, "SKU-100", StatusProduto.ATIVO),
                new Produto("Monitor 27", 950.0, "SKU-200", StatusProduto.ESGOTADO),
                new Produto("Cadeira gamer", 1200.0, "SKU-400", StatusProduto.ATIVO));

        List<Produto> ativos = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .collect(Collectors.toList());

        List<Produto> ativosCaros = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .filter(p -> p.getPreco() > 500.0)
                .collect(Collectors.toList());

        System.out.println(ativos.size());
        System.out.println(ativosCaros.size());
    }
}` },
    { t: 'p', text: 'Leia o primeiro pipeline: `filter(p -> p.getStatus() == StatusProduto.ATIVO)` descarta o Monitor (ESGOTADO) e o `collect` devolve os dois ativos — a primeira linha imprime `2`. O segundo pipeline repete o filtro de status e **acrescenta** outro: `filter(p -> p.getPreco() > 500.0)` corta o Teclado (250.0), restando só a Cadeira gamer — a segunda linha imprime `1`. A semântica de **E** entre filtros está nisso: os dois predicados precisam devolver `true` para o elemento sobreviver. Repare que `p -> ...` é lambda (aula 9), a comparação de enum usa `==` (aula 5) e o objeto que sobrevive é o **mesmo** `Produto` original — `filter` seleciona, não clona.' },

    { t: 'h2', text: 'map: transformar cada elemento' },
    { t: 'p', text: '`map` recebe um **`Function<T, R>`** e devolve uma stream com o resultado da função aplicada a cada elemento — inclusive mudando o tipo: `Stream<Produto>` entra, `Stream<String>` sai. O ponto central de projeto: `map` **não altera** os objetos de origem; ele produz **resultados novos** enquanto percorre. Os produtos continuam idênticos na lista, com seus nomes e preços de sempre.' },
    { t: 'code', lang: 'java', caption: 'NomesDosProdutos.java', code: `import java.util.List;
import java.util.stream.Collectors;

public class NomesDosProdutos {
    public static void main(String[] args) {
        List<Produto> produtos = List.of(
                new Produto("Teclado mecanico", 250.0, "SKU-100", StatusProduto.ATIVO),
                new Produto("Monitor 27", 950.0, "SKU-200", StatusProduto.ESGOTADO));

        List<String> nomes = produtos.stream()
                .map(Produto::getNome)
                .collect(Collectors.toList());

        List<String> etiquetas = produtos.stream()
                .map(p -> p.getSku() + ": " + p.getNome().toUpperCase())
                .collect(Collectors.toList());

        System.out.println(nomes);
        System.out.println(etiquetas);
    }
}` },
    { t: 'p', text: 'A primeira cadeia muda o tipo do fluxo: `map(Produto::getNome)` recebe `Stream<Produto>` e devolve `Stream<String>` — o method reference da aula 9 no papel de `Function`. O resultado impresso é `[Teclado mecanico, Monitor 27]`. A segunda usa lambda com corpo de expressão para montar uma **etiqueta nova**: `SKU-100: TECLADO MECANICO` e `SKU-200: MONITOR 27` (o `toUpperCase()` transforma só a string devolvida). Em nenhum ponto o objeto `Produto` foi modificado: `getNome()` continua devolvendo o mesmo valor depois do pipeline — prova de que `map` cria resultados, não edita estado. Concatenação com `+` dentro de lambda é permitida: o que não pode é **reatribuir** variáveis capturadas (regra da aula anterior).' },

    { t: 'h2', text: 'collect e os terminais do dia a dia' },
    { t: 'p', text: '`collect(Collectors.toList())` é a terminal que materializa o fluxo em uma `List` — a forma padrão de terminar um pipeline que precisa de coleção. Mas há terminais que nem coleção devolvem: `forEach` executa uma `Consumer` em cada elemento; `count` devolve a quantidade como **`long`**; `anyMatch` responde `boolean` se **ao menos um** elemento passa no critério (encerra assim que achar); `findFirst` devolve **`Optional<T>`** com o primeiro elemento do fluxo. E existe uma intermediária de destaque: `distinct`, que elimina repetidos segundo `equals` **antes** da terminal rodar.' },
    { t: 'code', lang: 'java', caption: 'RelatorioDeProdutos.java', code: `import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

public class RelatorioDeProdutos {
    public static void main(String[] args) {
        List<Produto> produtos = List.of(
                new Produto("Teclado mecanico", 250.0, "SKU-100", StatusProduto.ATIVO),
                new Produto("Teclado mecanico", 250.0, "SKU-101", StatusProduto.ATIVO),
                new Produto("Monitor 27", 950.0, "SKU-200", StatusProduto.ESGOTADO),
                new Produto("Mouse", 80.0, "SKU-300", StatusProduto.ATIVO));

        List<String> nomesDistintos = produtos.stream()
                .map(Produto::getNome)
                .distinct()
                .collect(Collectors.toList());
        System.out.println(nomesDistintos);

        long ativos = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .count();
        System.out.println("Ativos: " + ativos);

        boolean algumCaro = produtos.stream()
                .anyMatch(p -> p.getPreco() > 500.0);
        System.out.println("Tem caro: " + algumCaro);

        Optional<Produto> primeiro = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .findFirst();
        System.out.println(primeiro.orElseThrow().getSku());

        produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .forEach(p -> System.out.println(p.getNome()));
    }
}` },
    { t: 'p', text: 'Cada terminal, com sua saída. `map` + `distinct` + `collect` devolve `[Teclado mecanico, Mouse]`: os dois SKUs de Teclado produzem o mesmo nome e `distinct` remove a repetição segundo `equals`. O `count` conta os três ativos — `Ativos: 3` — e repare no tipo **`long`**: atribuir para `int` é erro de compilação. `anyMatch(p -> p.getPreco() > 500.0)` responde `true` (Monitor e Cadeira passam) e imprime `Tem caro: true`; ele é **curto-circuito**: basta o primeiro caso para responder. `findFirst` devolve `Optional<Produto>` com o primeiro ativo (SKU-100) — e a lição da aula 8 reaparece: `orElseThrow()` ali é seguro porque o `if` implícito já garante o resultado do `filter`. Por fim, `forEach(p -> ...)` imprime os três nomes na ordem da fonte, usando uma `Consumer` em lambda.' },
    { t: 'note', kind: 'info', title: 'O que ainda não entra aqui', text: '`reduce`, `sorted` e colecionadores como `groupingBy` são o tema da aula 11; JUnit e Mockito vêm nas aulas seguintes. O arsenal desta aula — `filter`, `map`, `collect`, `forEach`, `distinct`, `count`, `anyMatch`, `findFirst` — já resolve a maioria dos relatórios do dia a dia.' },

    { t: 'h2', text: 'Três regras de comportamento — e quando o laço ainda vence' },
    { t: 'p', text: 'As regras vistas na anatomia merecem confirmação em código. **Avaliação preguiçosa**: a receita fica montada e só roda na terminal. **Uso único**: consumida a stream, reusar a mesma referência gera `IllegalStateException: stream has already been operated upon or closed` — se precisar reprocessar, abra **outra** stream a partir da coleção. **Fonte intocada**: o resultado mora em uma lista nova; a origem nem fica sabendo.' },
    { t: 'code', lang: 'java', caption: 'RegrasDaStream.java', code: `import java.util.List;
import java.util.stream.Collectors;

public class RegrasDaStream {
    public static void main(String[] args) {
        List<Integer> numeros = List.of(1, 2, 3, 4, 5);

        List<Integer> pares = numeros.stream()
                .filter(n -> n % 2 == 0)
                .collect(Collectors.toList());

        System.out.println(pares);
        System.out.println(numeros);

        // numeros.stream().filter(n -> n > 4).collect(Collectors.toList());
        // stream ja consumida: IllegalStateException se a mesma Stream for reusada
    }
}` },
    { t: 'p', text: 'A saída confirma as duas primeiras regras: `[2, 4]` (o resultado) e `[1, 2, 3, 4, 5]` (a fonte **idêntica** ao antes — a stream não removeu os ímpares de lugar algum; ela apenas não os incluiu no resultado). A linha comentada documenta a terceira: a variável guardada entre chamadas e reutilizada seria recusada com `IllegalStateException` — por isso o padrão é **declaração e consumo no mesmo encadeamento**, sem guardar stream em variável de longa duração. Agora a pergunta final: **laço ou stream?** O laço vence quando você precisa do índice, quando o corpo muta a própria coleção, quando há um único passo trivial (imprimir os itens) ou quando precisa de `break` no meio. A stream vence quando o problema é um **pipeline de dois ou mais passos** — filtrar, transformar, reunir — porque o código passa a dizer o *quê* e não o *como*, o acumulador manual desaparece e a intenção fica legível a quem ler o arquivo seis meses depois. Escolha pela clareza do caso, não por moda.' },
    { t: 'note', kind: 'warn', title: 'Dois detalhes que derrubam o build', text: '`Collectors.toList()` exige `import java.util.stream.Collectors;` — esquecer o import é o erro mais comum de quem copia só a cadeia. E `count()` devolve **`long`**, não `int`: `int total = produtos.stream().filter(...).count();` nem compila. Declare a variável como `long` ou faça o cast consciente.' },
  ],

  commonMistakes: [
    { title: 'Guardar a stream e tentar reusar', text: 'Uma `Stream` é de consumo único: depois da terminal, qualquer nova operação lança `IllegalStateException`. Atenção ao erro clássico de extrair `produtos.stream()` para uma variável no método e encadear duas terminais sobre ela. Monte o pipeline completo em uma expressão ou abra uma stream nova para cada processamento.' },
    { title: 'Esquecer a terminal e achar que nada funcionou', text: '`filter` e `map` sozinhos não executam nada: sem `collect`, `count`, `forEach` ou outra terminal, a receita fica montada e o resultado nunca nasce — e o programa imprime a lista de origem, como se o filtro não existisse. Toda cadeia de intermediárias precisa terminar em uma operação terminal.' },
    { title: 'Esperar que map altere os objetos originais', text: 'Escrever `map` pensando em "renomear os produtos" produz uma stream de strings ou de objetos novos — a lista original segue intacta. Se a mutação da origem é o objetivo, o caminho é o laço (ou `forEach` sobre a coleção); stream é para derivar resultados, não para editar estado compartilhado.' },
    { title: 'Usar count devolvendo int', text: '`count()` devolve `long` por definição da API. Declarar `int total = ...count();` é erro de compilação imediato, e fazer cast para `int` só para agradar um formato é sinal de que o tipo da variável está errado desde a origem. Declare `long`.' },
    { title: 'Achar que stream é sempre mais rápida', text: 'Para poucos elementos, a stream pode até ser mais lenta que o laço simples — ela cria objetos de pipeline. O ganho real é **clareza e manutenção** em cadeias de dois ou mais passos, não velocidade. Paralelismo (`parallelStream`) só entra em jogo com volume medido e depois que o código está correto.' },
  ],

  bestPractices: [
    { title: 'Monte o pipeline completo em uma expressão', text: '`produtos.stream().filter(...).map(...).collect(...)` em um único encadeamento elimina o risco de reuso e deixa a leitura contínua: fonte, critério, transformação e resultado na ordem exata do raciocínio. Variáveis intermediárias só quando o pipeline é enorme ou reutilizado dentro do mesmo método — e ainda assim, preferível não reusar.' },
    { title: 'Nomeie o resultado, não o fluxo', text: 'Guarde o que a terminal devolveu (`List<String> nomesAtivos`, `long ativos`), nunca a `Stream` em si. Isso documenta o tipo do resultado, impede o reuso acidental e deixa claro, na declaração, se o dado é coleção, número ou `Optional`.' },
    { title: 'Escolha a terminal pelo significado', text: 'Precisa de coleção: `collect(Collectors.toList())`. Precisa de quantidade: `count` (`long`). Precisa de resposta sim/não: `anyMatch`. Precisa de um elemento pontual: `findFirst` + tratamento de `Optional`. Usar `collect` e depois `.size()` quando existe `count` é código que diz duas vezes o que uma já disse.' },
    { title: 'Encadene filtros antes do map', text: 'Filtre cedo e transforme depois: `filter` reduz o volume antes do trabalho de `map`, e a cadeia lê da restrição para o resultado ("ativos e caros, mostre os nomes"). Reverter a ordem funciona, mas obriga o `map` a processar elementos que seriam descartados logo em seguida.' },
    { title: 'Deixe a fonte intocada e devolva resultados novos', text: 'Trate a `List` de entrada como somente-leitura dentro do pipeline: ela é compartilhada com o resto do programa. Resultado em coleção nova preserva o encapsulamento do módulo 2 e evita o efeito colateral que torna a função difícil de testar — tema das aulas de JUnit que vêm a seguir.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O pipeline tem três partes: **fonte** (`produtos.stream()`), **intermediárias** (`filter`, `map`, `distinct` — devolvem outra stream) e **terminal** (`collect`, `count`, `forEach`...).',
      '`filter` recebe um **`Predicate`** e mantém quem passa no critério; vários `filter` encadeados têm semântica de **E**.',
      '`map` recebe um **`Function`**, pode mudar o tipo do fluxo (`Stream<Produto>` → `Stream<String>`) e **não altera** os objetos de origem.',
      '`collect(Collectors.toList())` materializa em `List`; `forEach` executa ação, `count` devolve **`long`**, `anyMatch` responde `boolean` (com curto-circuito) e `findFirst` devolve **`Optional`**.',
      '`distinct` é intermediária e elimina repetidos segundo `equals` antes da terminal.',
      '**Avaliação preguiçosa**: sem terminal, nada executa — as intermediárias só montam a receita.',
      '**Consumo único**: stream reusada lança `IllegalStateException`; **fonte intocada**: a lista original nunca é modificada.',
      'Laço para índice, mutação da coleção, `break` ou um passo isolado; **stream para pipelines** de dois ou mais passos — escolha pela clareza.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A aula 11 completa o toolkit com **`reduce`, ordenação (`sorted`) e colecionadores avançados** como `groupingBy` — depois disso, as aulas de JUnit 5 começam a testar tudo o que você construiu neste módulo.' },
  ],

  exercises: [
    {
      id: 'm3l10e1',
      type: 'mc',
      question: 'Qual operação encerra um pipeline de stream e devolve uma `List` com os elementos resultantes?',
      options: [
        'collect(Collectors.toList())',
        'filter',
        'map',
        'stream()',
      ],
      answer: 0,
      explanation: '`collect(Collectors.toList())` é **terminal**: ela consome a stream e materializa o resultado em `List`. `filter` e `map` são **intermediárias** — devolvem outra `Stream` e por isso não produzem resultado final (por isso precisam ser encadeadas até uma terminal). `stream()` é a **fonte**: cria o fluxo a partir da coleção, não o encerra.',
    },
    {
      id: 'm3l10e2',
      type: 'code',
      question: 'Qual saída a linha final imprime?',
      code: 'import java.util.List;\nimport java.util.stream.Collectors;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<String> palavras = List.of("java", "stream", "java", "stream");\n\n        List<String> resultado = palavras.stream()\n                .filter(p -> p.length() > 4)\n                .distinct()\n                .collect(Collectors.toList());\n\n        System.out.println(resultado);\n    }\n}',
      lang: 'java',
      options: ['[stream]', '[stream, stream]', '[java, stream]', '[java, java]'],
      answer: 0,
      explanation: '`filter(p -> p.length() > 4)` elimina `"java"` (tem 4 letras, e o critério é **maior que** 4), restando `[stream, stream]`. Em seguida, `distinct()` remove a repetição segundo `equals`, sobrando um único `"stream"`. O `collect` devolve essa lista, impressa como `[stream]`. As demais alternativas erram uma das etapas: esquecer o filtro mantém `"java"`, ignorar o `distinct` mantém os dois `"stream"`.',
    },
    {
      id: 'm3l10e3',
      type: 'tf',
      question: 'Depois de executar o `collect`, a mesma variável de stream pode ser reutilizada para montar outro pipeline com novas operações.',
      answer: false,
      explanation: 'Streams são de **consumo único**: a terminal gasta o fluxo, e qualquer operação posterior sobre a mesma referência lança `IllegalStateException: stream has already been operated upon or closed`. Para processar de novo, abra **outra** stream a partir da coleção — `produtos.stream()` pode ser chamado quantas vezes for preciso, pois cada chamada cria um fluxo novo. O erro não é de compilação, ele aparece em execução, o que o torna ainda mais traiçoeiro.',
    },
    {
      id: 'm3l10e4',
      type: 'short',
      question: 'Explique a diferença entre `map` e `filter` em um pipeline de stream e o que acontece com a coleção de origem depois de o pipeline ser consumido.',
      keywords: [
        ['transform', 'converte', 'aplica fun', 'resultado', 'novo valor'],
        ['filtra', 'mantem', 'mantém', 'seleciona', 'criterio', 'critério'],
        ['inalterad', 'intocad', 'nao muda', 'não muda', 'original', 'mesmos'],
      ],
      answerText: 'filter seleciona os elementos que passam no critério e descarta os demais, mantendo o tipo dos itens. map aplica uma função a cada elemento e devolve novos valores, podendo até mudar o tipo do fluxo. A coleção de origem permanece inalterada, pois a stream apenas a lê e produz uma lista nova.',
      explanation: 'As duas são intermediárias, mas com papéis distintos: `filter` **reduz** o volume sem transformar nada (o `Produto` que passa é o mesmo objeto), enquanto `map` **deriva** novos valores a partir de cada elemento (inclusive mudando `Stream<Produto>` para `Stream<String>`). Sobre a origem: a stream só lê a coleção — nenhum `add`, `remove` ou `set` acontece nela —, por isso os dados originais seguem exatamente iguais depois do `collect`.',
    },
    {
      id: 'm3l10e5',
      type: 'code',
      question: 'Qual saída o programa imprime?',
      code: 'import java.util.List;\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Integer> numeros = List.of(3, 8, 5, 8, 2);\n\n        long pares = numeros.stream()\n                .filter(n -> n % 2 == 0)\n                .count();\n\n        boolean temMaior = numeros.stream()\n                .anyMatch(n -> n > 7);\n\n        System.out.println(pares + " | " + temMaior);\n    }\n}',
      lang: 'java',
      options: ['3 | true', '2 | true', '3 | false', '3 | 8'],
      answer: 0,
      explanation: '`filter(n -> n % 2 == 0)` mantém `8`, `8` e `2` — três pares —, então `count()` devolve `3` (como `long`). `anyMatch(n -> n > 7)` responde `true` porque existe ao menos um valor acima de 7 (o `8`); como é curto-circuito, ele nem precisa examinar o resto da lista. A concatenação final monta `3 | true`. A alternativa 2 erra o `filter` (conta ímpares), a 3 inverte o `anyMatch` e a 4 confunde o retorno de `count` com o próprio elemento.',
    },
  ],

  challenge: {
    id: 'm3l10c1',
    title: 'Relatorio declarativo do catalogo',
    fileName: 'Main.java',
    prompt: 'Em Java 21, produza o relatório do catálogo inteiramente com Stream API. No arquivo `Main.java`: (1) declare o enum `StatusProduto` (ATIVO, ESGOTADO, DESCONTINUADO) e a classe `Produto` com os atributos finais `nome`, `preco`, `sku` e `status`, com construtor e getters; (2) no `main`, monte uma `List<Produto>` com exatamente estes cinco produtos: "Teclado mecanico", 250.0, "SKU-100", ATIVO; "Monitor 27", 950.0, "SKU-200", ESGOTADO; "Mouse", 80.0, "SKU-300", ATIVO; "Teclado mecanico", 250.0, "SKU-101", ATIVO; "Cadeira gamer", 1200.0, "SKU-400", DESCONTINUADO; (3) com um pipeline, gere a lista de nomes dos produtos ATIVOS (`filter` + `map` + `collect(Collectors.toList())`) e imprima; (4) imprima a lista de nomes ATIVOS **sem repetição** usando `distinct`; (5) conte os ativos com `count()` guardando em variável `long` e imprima no formato `Ativos: n`; (6) responda com `anyMatch` se existe produto acima de 500.0 e imprima `Tem caro: true` ou `Tem caro: false`; (7) obtenha o primeiro ativo com `findFirst()` e trate o `Optional` com `isPresent` ou `orElse`; (8) imprima cada produto ativo com `forEach`. Proibido: `reduce`, `sorted`, `groupingBy` e qualquer modificação da lista de origem — os recursos da aula 11 não valem aqui.',
    starterCode: `import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

// 1. enum StatusProduto { ATIVO, ESGOTADO, DESCONTINUADO }
//    class Produto com nome, preco, sku e status (finais), construtor e getters

public class Main {
    public static void main(String[] args) {
        // 2. List<Produto> com os 5 produtos do enunciado, nesta ordem:
        //    Teclado mecanico 250.0 SKU-100 ATIVO
        //    Monitor 27      950.0 SKU-200 ESGOTADO
        //    Mouse             80.0 SKU-300 ATIVO
        //    Teclado mecanico 250.0 SKU-101 ATIVO
        //    Cadeira gamer   1200.0 SKU-400 DESCONTINUADO

        // 3. stream().filter(ATIVO).map(getNome).collect(toList) -> imprimir
        //    saida esperada: [Teclado mecanico, Mouse, Teclado mecanico]

        // 4. mesmo pipeline com distinct() -> imprimir
        //    saida esperada: [Teclado mecanico, Mouse]

        // 5. long ativos = ... count();  ->  Ativos: 3

        // 6. boolean algumCaro = ... anyMatch(preco > 500.0)
        //    ->  Tem caro: true

        // 7. Optional<Produto> primeiro = ... findFirst() do filtro ATIVO
        //    ->  imprimir o SKU com isPresent/orElse

        // 8. forEach imprimindo o nome de cada ativo (3 linhas)
    }
}`,
    criteria: [
      'O arquivo declara o enum StatusProduto com as três constantes e a classe Produto com nome, preco, sku e status como campos finais, com construtor e getters',
      'A lista de nomes ativos é obtida com um único encadeamento contendo stream(), filter comparando o status com StatusProduto.ATIVO, map(Produto::getNome) e collect(Collectors.toList())',
      'A lista sem repetição usa distinct() entre o map e o collect, e a variável de destino é List<String>',
      'A contagem dos ativos usa count() atribuída a uma variável declarada como long, impressa no formato Ativos: 3',
      'A busca por produto caro usa anyMatch com predicado de preço, guarda o resultado em boolean e imprime Tem caro: true',
      'O resultado de findFirst() é tratado como Optional (isPresent ou orElse) antes de acessar o valor, e nenhum reduce, sorted ou groupingBy aparece no arquivo',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução abaixo mantém um pipeline por pergunta — cada terminal devolve exatamente o tipo que a saída pede (`List`, `long`, `boolean`, `Optional`). A lista de origem é declarada uma única vez e nunca é modificada.' },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

enum StatusProduto {
    ATIVO,
    ESGOTADO,
    DESCONTINUADO
}

class Produto {
    private final String nome;
    private final double preco;
    private final String sku;
    private final StatusProduto status;

    public Produto(String nome, double preco, String sku, StatusProduto status) {
        this.nome = nome;
        this.preco = preco;
        this.sku = sku;
        this.status = status;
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

    public StatusProduto getStatus() {
        return status;
    }
}

public class Main {
    public static void main(String[] args) {
        List<Produto> produtos = List.of(
                new Produto("Teclado mecanico", 250.0, "SKU-100", StatusProduto.ATIVO),
                new Produto("Monitor 27", 950.0, "SKU-200", StatusProduto.ESGOTADO),
                new Produto("Mouse", 80.0, "SKU-300", StatusProduto.ATIVO),
                new Produto("Teclado mecanico", 250.0, "SKU-101", StatusProduto.ATIVO),
                new Produto("Cadeira gamer", 1200.0, "SKU-400", StatusProduto.DESCONTINUADO));

        List<String> nomesAtivos = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .map(Produto::getNome)
                .collect(Collectors.toList());
        System.out.println(nomesAtivos);

        List<String> nomesDistintos = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .map(Produto::getNome)
                .distinct()
                .collect(Collectors.toList());
        System.out.println(nomesDistintos);

        long ativos = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .count();
        System.out.println("Ativos: " + ativos);

        boolean algumCaro = produtos.stream()
                .anyMatch(p -> p.getPreco() > 500.0);
        System.out.println("Tem caro: " + algumCaro);

        Optional<Produto> primeiro = produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .findFirst();
        if (primeiro.isPresent()) {
            System.out.println("Primeiro ativo: " + primeiro.get().getSku());
        } else {
            System.out.println("Nenhum produto ativo");
        }

        produtos.stream()
                .filter(p -> p.getStatus() == StatusProduto.ATIVO)
                .forEach(p -> System.out.println(p.getNome()));
    }
}` },
      { t: 'p', text: 'A saída esperada, nesta ordem: `[Teclado mecanico, Mouse, Teclado mecanico]`; depois `[Teclado mecanico, Mouse]` (o `distinct` derruba a repetição); `Ativos: 3`; `Tem caro: true` (Monitor e Cadeira passam de 500); `Primeiro ativo: SKU-100` (o `findFirst` encontra o primeiro ATIVO e o `isPresent` libera o `get`); e por fim os três nomes de ativos, um por linha, saídos do `forEach`. Confira o que a solução **não** tem: nenhum `reduce`, `sorted` ou `groupingBy`, nenhum laço de acumulação e nenhuma escrita na lista `produtos` — cada pergunta virou um pipeline curto com a terminal certa, e a fonte permaneceu intocada do começo ao fim.' },
    ],
  },
};
