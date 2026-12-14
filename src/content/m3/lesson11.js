export default {
  id: 'm3l11',
  moduleId: 'm3',
  number: 11,
  title: 'Reduce, ordenação e resultado de operações em streams',
  durationMinutes: 22,

  objectives: [
    'Reduzir uma stream a um único valor com reduce, com e sem valor inicial',
    'Ordenar coleções com sorted usando ordem natural e Comparator.comparing',
    'Extrair soma, contagem, média, mínimo e máximo de uma stream',
    'Montar pipelines completos que combinam filter, map, sorted e reduce',
    'Transformar resultados em texto com joining e em mapa com toMap',
  ],

  prerequisites: [
    'Ter concluído a aula "Stream API: filter, map e collect"',
    'Usar lambdas e method references, conforme a aula "Lambda Expressions e Functional Interfaces"',
    'Manipular List e Map, das aulas "Collections Framework e a interface List" e "Map e HashMap: pares chave-valor"',
    'Conhecer Optional, da aula "Optional: tratando valores ausentes", usado pelo reduce sem valor inicial',
  ],

  intro: [
    { t: 'p', text: 'Nas últimas aulas você aprendeu a **selecionar** elementos com `filter`, a **transformar** com `map` e a **juntar** tudo em uma coleção com `collect`. Mas boa parte das perguntas reais do sistema não termina em "me dê a lista": elas terminam em **um valor só**. Quanto vale o estoque inteiro? Qual é o produto mais caro? Em que ordem o gestor quer ver o catálogo? Quantos SKUs ainda têm saldo?' },
    { t: 'p', text: 'Essas respostas vêm das **operações terminais de resultado**: `reduce` para acumular, `sorted` para ordenar, `min` e `max` para extremos, `count` para contar, `Collectors.joining` para virar texto e `Collectors.toMap` para virar mapa. Elas são o complemento direto do que você viu na aula 10 — e, juntas com `filter` e `map`, formam o pipeline completo que resolve relatórios inteiros em poucas linhas.' },
    { t: 'p', text: 'Nesta aula você vai entender o que `reduce` faz com e sem valor inicial, ordenar produtos por qualquer critério com `Comparator`, extrair estatísticas (soma, média, contagem, extremos) e montar, no final, um relatório de estoque do catálogo que combina tudo — o mesmo domínio de `Produto`, `ControleEstoque` e `StatusProduto` que acompanha o módulo.' },
    { t: 'note', kind: 'info', title: 'O que já está na sua mão', text: 'Os exemplos pressupõem `filter`, `map`, `collect` e method references (aula 10), `Optional` (aula 8) e `Comparator` como função — ele é só mais uma `Functional Interface`, do tipo que você estudou na aula 9.' },
  ],

  theory: [
    { t: 'h2', text: 'O que uma stream devolve: operações terminais' },
    { t: 'p', text: 'Uma stream é uma **pipeline de passos** (`filter`, `map`, `sorted`...) e cada passo fica esperando o anterior entregar os elementos. Só a **operação terminal** é que executa o trabalho inteiro e devolve o resultado: um valor, uma coleção, um texto. Sem operação terminal, nada roda — a stream é avaliada de forma *preguiçosa* (lazy).' },
    { t: 'table', headers: ['Operação', 'Exemplo', 'O que devolve'], rows: [
      ['`reduce`', '`.reduce(0.0, Double::sum)`', 'Um único valor do tipo dos elementos (`Double`, `String`, `Optional`...)'],
      ['`count`', '`.count()`', '`long` com a quantidade de elementos'],
      ['`min` / `max`', '`.max(Comparator.comparing(Produto::getPreco))`', '`Optional` com o extremo — ou `Optional` vazio'],
      ['`sorted`', '`.sorted(Comparator.comparing(...))`', 'A própria stream, agora ordenada (ainda é `Stream`, dá para encadear)'],
      ['`collect`', '`.collect(Collectors.joining(", "))`', 'Uma `String`, uma `List`, um `Map` — o coletor da aula anterior'],
    ] },
    { t: 'note', kind: 'warn', title: 'Uma stream não se reutiliza', text: 'Depois de uma operação terminal, a stream está **consumida**: tentar rodá-la de novo lança `IllegalStateException` (*stream has already been operated upon or closed*). Se precisa do resultado duas vezes, guarde o valor devolvido (`double total = ...`) ou recrie a stream a partir da coleção original — `produtos.stream()` é barato.' },

    { t: 'h2', text: 'reduce: transformando a stream em um valor' },
    { t: 'p', text: '`reduce` é a operação genérica de **acumulação**: ela percorre os elementos combinando-os dois a dois até sobrar um. A forma completa recebe dois argumentos: um **valor inicial** (a *identidade* — o ponto de partida que não altera o resultado, como `0.0` numa soma) e um **acumulador**, uma lambda de dois parâmetros que recebe o parcial e o próximo elemento. O tipo da identidade é o tipo do retorno.' },
    { t: 'code', lang: 'java', caption: 'SomaPrecos.java', code: `import java.util.ArrayList;
import java.util.List;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class SomaPrecos {
    public static void main(String[] args) {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));

        double total = produtos.stream()
                .map(Produto::getPreco)
                .reduce(0.0, Double::sum);

        System.out.println("Total: " + total);   // Total: 1280.0
    }
}` },
    { t: 'p', text: 'Leia a pipeline linha a linha: `.map(Produto::getPreco)` transforma `Stream<Produto>` em `Stream<Double>` (method reference da aula 10) e `.reduce(0.0, Double::sum)` acumula. O primeiro `0.0` é a **identidade**: a soma começa nele. O `Double::sum` é o acumulador — uma referência a método que ocupa o lugar de `(parcial, atual) -> parcial + atual`. A execução é `(0.0 + 250.0) + 80.0) + 950.0` e o resultado impresso é `Total: 1280.0`. Detalhe importante: como existe identidade, uma **lista vazia devolveria `0.0`** — a soma nunca "explode" nem devolve nada estranho.' },
    { t: 'code', lang: 'java', caption: 'MaiorPreco.java', code: `import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class MaiorPreco {
    public static void main(String[] args) {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));

        Optional<Double> maior = produtos.stream()
                .map(Produto::getPreco)
                .reduce(Double::max);

        if (maior.isPresent()) {
            System.out.println("Maior preco: " + maior.get());   // Maior preco: 950.0
        }

        List<Produto> semNada = new ArrayList<>();
        Optional<Double> vazio = semNada.stream()
                .map(Produto::getPreco)
                .reduce(Double::max);
        System.out.println("Vazio: " + vazio.isPresent());       // Vazio: false
    }
}` },
    { t: 'p', text: 'Aqui `reduce` recebe **um só argumento** — o acumulador `Double::max`, que a cada passo mantém o maior dos dois valores. Sem valor inicial, o Java não tem como responder quando a stream está vazia, então o retorno muda para **`Optional<Double>`**: na primeira chamada, `maior.isPresent()` é `true` e `maior.get()` entrega `950.0`; na lista vazia, `vazio.isPresent()` imprime `false` e ninguém precisa de `try/catch`. Essa é exatamente a contrapartida de `Optional` que você estudou na aula 8, agora nascendo de uma operação de stream.' },
    { t: 'note', kind: 'tip', title: 'Qual forma escolher?', text: 'Use a **com identidade** quando existe um neutro evidente: soma (`0.0`), concatenação (`""`), produto (`1.0`). Use a **sem identidade** quando não existe neutro — máximo, mínimo, "primeiro elemento" — e trate o `Optional` com `ifPresent`, `orElse` ou `map`. Soma de `double` **nunca** deve ser escrita como `reduce(Double::sum)` sem a identidade: o retorno seria `Optional<Double>` e você teria que desembrulhar à mão.' },

    { t: 'h2', text: 'Soma, contagem, média e extremos na prática' },
    { t: 'p', text: 'Para os casos mais comuns a biblioteca já tem atalhos: `count()` devolve a quantidade, e a família **`mapToInt` / `mapToDouble`** projeta a stream para tipos **primitivos** (`IntStream`, `DoubleStream`), que trazem `sum()`, `average()`, `min()` e `max()` prontos — sem empacotar cada número em `Integer`/`Double`. `min` e `max` sobre objetos, por sua vez, devolvem `Optional` e pedem um `Comparator`.' },
    { t: 'code', lang: 'java', caption: 'EstatisticasDePrecos.java', code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class EstatisticasDePrecos {
    public static void main(String[] args) {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));
        produtos.add(new Produto("SKU-400", "Webcam full hd", 120.0));

        long quantidade = produtos.stream().count();

        double soma = produtos.stream()
                .mapToDouble(Produto::getPreco)
                .sum();

        double media = produtos.stream()
                .mapToDouble(Produto::getPreco)
                .average()
                .orElse(0.0);

        Optional<Produto> maisCaro = produtos.stream()
                .max(Comparator.comparing(Produto::getPreco));
        Optional<Produto> maisBarato = produtos.stream()
                .min(Comparator.comparing(Produto::getPreco));

        System.out.println("Itens: " + quantidade);                 // Itens: 4
        System.out.println("Soma: " + soma);                        // Soma: 1400.0
        System.out.println("Media: " + media);                      // Media: 350.0
        System.out.println("Mais caro: " + maisCaro.get().getNome());      // Monitor 24
        System.out.println("Mais barato: " + maisBarato.get().getNome());  // Mouse wireless
    }
}` },
    { t: 'p', text: 'Cada bloco tem um papel. A linha `long quantidade = produtos.stream().count();` conta sem criar lista alguma. Em `soma`, `.mapToDouble(Produto::getPreco)` converte para `DoubleStream` e `.sum()` fecha a conta (250 + 80 + 950 + 120 = `1400.0`). Em `media`, `.average()` devolve `OptionalDouble` — pode não haver média — e por isso o `.orElse(0.0)` desembrulha com segurança; o resultado é `350.0`. Já `max(Comparator.comparing(Produto::getPreco))` e `min(...)` devolvem `Optional<Produto>`: **o objeto inteiro**, não só o preço, o que permite chamar `.get().getNome()` para imprimir `Monitor 24` e `Mouse wireless`. Repare que esses dois precisam do `Comparator`: `Produto` não implementa `Comparable`, ou seja, não existe ordem "natural" para ele.' },

    { t: 'h2', text: 'Ordenação com sorted e Comparator' },
    { t: 'p', text: 'O `sorted()` **sem argumentos** usa a ordem natural — a mesma do `compareTo` de `String`, `Integer` e demais classes que implementam `Comparable`. Objetos de domínio (`Produto`, `Usuario`) não têm essa ordem, então você informa o critério com um `Comparator`: `Comparator.comparing(Produto::getPreco)` monta um comparador **a partir da chave** que você quer ordenar, usando mais um method reference. Sobre esse comparador, `.reversed()` inverte a direção e `.thenComparing(...)` acrescenta um desempate.' },
    { t: 'code', lang: 'java', caption: 'OrdenandoProdutos.java', code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class OrdenandoProdutos {
    public static void main(String[] args) {
        List<String> skus = new ArrayList<>();
        skus.add("SKU-300");
        skus.add("SKU-100");
        skus.add("SKU-200");

        List<String> emOrdem = skus.stream()
                .sorted()
                .collect(Collectors.toList());
        System.out.println(emOrdem);   // [SKU-100, SKU-200, SKU-300]

        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));

        List<Produto> porPreco = produtos.stream()
                .sorted(Comparator.comparing(Produto::getPreco))
                .collect(Collectors.toList());

        List<Produto> maisCaroPrimeiro = produtos.stream()
                .sorted(Comparator.comparing(Produto::getPreco).reversed())
                .collect(Collectors.toList());

        Comparator<Produto> porNome = Comparator.comparing(Produto::getNome);
        List<Produto> porNomeDepoisPreco = produtos.stream()
                .sorted(porNome.thenComparing(Produto::getPreco))
                .collect(Collectors.toList());

        System.out.println(porPreco.get(0).getNome());           // Mouse wireless
        System.out.println(maisCaroPrimeiro.get(0).getNome());   // Monitor 24
        System.out.println(porNomeDepoisPreco.get(0).getNome()); // Monitor 24
    }
}` },
    { t: 'p', text: 'Decodifique as quatro ordenações. `skus.stream().sorted()` funciona sem comparador porque `String` é `Comparable`: sai `[SKU-100, SKU-200, SKU-300]`, ordem alfabética. `Comparator.comparing(Produto::getPreco)` devolve um comparador cuja chave é o preço — o primeiro da lista é `Mouse wireless` (80.0). Acrescentar `.reversed()` (como em `maisCaroPrimeiro`) inverte o critério e o primeiro vira `Monitor 24` (950.0). Por fim, `porNome.thenComparing(Produto::getPreco)` cria um comparador **em duas etapas**: ordena por nome e, quando dois nomes empatarem, decide pelo preço — `thenComparing` é o desempate que evita ordem arbitrária em relatórios.' },
    { t: 'p', text: 'Dois detalhes de projeto aqui. Primeiro: `sorted()` **não modifica a lista original** — `produtos` continua na ordem de inserição; cada pipeline devolve uma sequência nova, ordenada. Segundo: para os **top N** (os 3 mais caros, os 10 mais vendidos) a sequência certa é ordenar e **cortar em seguida**: `.sorted(Comparator.comparing(Produto::getPreco).reversed()).limit(3)`. Ordenar primeiro e cortar depois é exatamente o que o `limit` faria sobre a lista inteira já em ordem — e evita processar mais elementos do que o necessário.' },
    { t: 'note', kind: 'info', title: 'Estabilidade da ordenação', text: 'O `sorted()` de stream é **estável**: elementos com a mesma chave mantêm entre si a ordem em que chegaram. É por isso que desempates explícitos (`thenComparing`) são bons — sem eles, dois produtos de mesmo preço aparecem na ordem da inserção, que pode mudar entre execuções.' },

    { t: 'h2', text: 'Resultados em texto e em mapa: joining e toMap' },
    { t: 'p', text: 'Nem todo resultado é número. `Collectors.joining(separador)` transforma uma stream de `String` em **um texto só**, perfeito para listas de SKUs, nomes ou tags. E `Collectors.toMap(chave, valor)` entrega um **`Map`** direto da stream — o caminho curto quando a resposta do relatório é "preço por SKU", "saldo por SKU" e afins.' },
    { t: 'code', lang: 'java', caption: 'JuntandoResultados.java', code: `import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class JuntandoResultados {
    public static void main(String[] args) {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));

        String listaDeSkus = produtos.stream()
                .map(Produto::getSku)
                .sorted()
                .collect(Collectors.joining(", "));
        System.out.println(listaDeSkus);   // SKU-100, SKU-200, SKU-300

        Map<String, Double> precoPorSku = produtos.stream()
                .collect(Collectors.toMap(Produto::getSku, Produto::getPreco));
        System.out.println(precoPorSku.get("SKU-200"));   // 80.0
    }
}` },
    { t: 'p', text: 'No primeiro bloco, repare na ordem: `Collectors.joining` só aceita **textos**, então é obrigatório o `.map(Produto::getSku)` antes (ele converte `Stream<Produto>` em `Stream<String>`) — e o `.sorted()` no meio garante os SKUs em ordem alfabética, produzindo `SKU-100, SKU-200, SKU-300`. No segundo, `Collectors.toMap(Produto::getSku, Produto::getPreco)` recebe duas funções: a primeira diz **qual é a chave** de cada elemento e a segunda, **qual é o valor**. O resultado é um `Map<String, Double>` consultável com `precoPorSku.get("SKU-200")` → `80.0`. Atenção a uma regra: se dois produtos tivessem o **mesmo SKU**, o `toMap` lançaria `IllegalStateException` (chave duplicada) — no nosso domínio o SKU é único por definição, mas vale lembrar caso os dados venham de fora.' },

    { t: 'h2', text: 'Pipeline completo no catálogo' },
    { t: 'p', text: 'Chegou a hora de montar o relatório de verdade, combinando tudo: filtrar pelo que existe em estoque, calcular o valor total, ordenar para achar o top 3, contar SKUs com saldo e escrever a linha do relatório. Este é o tipo de código que você escreverá em serviços de sistema — e ele cabe em poucas linhas justamente porque cada passo é uma operação de stream bem definida.' },
    { t: 'code', lang: 'java', caption: 'RelatorioEstoque.java', code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class RelatorioEstoque {
    public static void main(String[] args) {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));
        produtos.add(new Produto("SKU-400", "Webcam full hd", 120.0));

        Map<String, Integer> quantidades = new HashMap<>();
        quantidades.put("SKU-100", 4);
        quantidades.put("SKU-200", 10);
        quantidades.put("SKU-300", 2);

        double valorTotal = produtos.stream()
                .filter(p -> quantidades.containsKey(p.getSku()))
                .mapToDouble(p -> p.getPreco() * quantidades.get(p.getSku()))
                .sum();

        List<Produto> topTres = produtos.stream()
                .sorted(Comparator.comparing(Produto::getPreco).reversed())
                .limit(3)
                .collect(Collectors.toList());

        long skusEmEstoque = quantidades.keySet().stream()
                .filter(sku -> quantidades.get(sku) > 0)
                .count();

        String nomesTop = topTres.stream()
                .map(Produto::getNome)
                .collect(Collectors.joining(" > "));

        System.out.println("Valor total do estoque: " + valorTotal);
        System.out.println("Top 3: " + nomesTop);
        System.out.println("SKUs com saldo: " + skusEmEstoque);
    }
}` },
    { t: 'p', text: 'Analise as quatro pipelines. A do **valor total** começa com `filter(p -> quantidades.containsKey(p.getSku()))` — o `Webcam full hd` (SKU-400) não tem entrada no mapa e é descartado —, depois `.mapToDouble(p -> p.getPreco() * quantidades.get(p.getSku()))` multiplica preço pela quantidade e `.sum()` fecha: `4 * 250 + 10 * 80 + 2 * 950` = `Valor total do estoque: 3700.0`. A do **top 3** ordena do mais caro para o barato com `Comparator.comparing(Produto::getPreco).reversed()`, corta com `limit(3)` e coleta a lista. A **contagem** parte de `quantidades.keySet().stream()` — as chaves do mapa viram uma stream de `String` —, filtra saldo positivo e devolve `count()` → `SKUs com saldo: 3`. Por fim, `nomesTop` reutiliza o `topTres` já pronto: `.map(Produto::getNome)` extrai os nomes e `Collectors.joining(" > ")` escreve `Top 3: Monitor 24 > Teclado mecanico > Webcam full hd`.' },
    { t: 'note', kind: 'info', title: 'E agrupar?', text: 'Existe ainda `Collectors.groupingBy`, que devolve um mapa de listas agrupadas por uma chave (por exemplo, produtos por `StatusProduto`). Ele não é necessário para os relatórios desta aula — com `filter` + `reduce` ou `toMap` você já resolve quando a chave é única — e fica para quando o relatório pedir "um grupo por categoria".' },
  ],

  commonMistakes: [
    { title: 'Reutilizar a mesma stream depois do collect', text: 'Após uma operação terminal a stream está consumida: chamar `filter` ou `collect` de novo na mesma variável lança `IllegalStateException` em tempo de execução. Guarde o resultado em variável (`List<Produto> top = ...`) ou reconstrua com `produtos.stream()` a cada pipeline.' },
    { title: 'Esquecer o valor inicial na soma de double', text: 'Escrever `produtos.stream().map(Produto::getPreco).reduce(Double::sum)` devolve `Optional<Double>`, não `double` — a atribuição a `double total` nem compila. E o oposto também falha: `reduce(0, Double::sum)` usa identidade `int` com acumulador de `double`, o que gera erro de compilação por incompatibilidade de tipos. Use `0.0` com `Double::sum`.' },
    { title: 'Achar que sorted modifica a lista original', text: 'O `sorted()` de stream devolve uma **nova sequência ordenada**; a `List` de origem continua exatamente como estava. Quem espera a lista mudada imprime o relatório "ordenado" e vê a ordem antiga. Para ordenar no próprio objeto, use `produtos.sort(Comparator.comparing(Produto::getPreco))` fora da stream.' },
    { title: 'Ordenar objetos de domínio sem Comparator', text: 'Chamar `produtos.stream().sorted()` em `Stream<Produto>` é erro de compilação, porque `Produto` não implementa `Comparable` e não existe ordem natural para ele. O corretivo é sempre o mesmo: `sorted(Comparator.comparing(Produto::getPreco))` — e `.reversed()` quando a ordem for decrescente.' },
    { title: 'Chamar get() em Optional sem checar', text: '`maior.get()` lança `NoSuchElementException` quando o `Optional` vazio — por exemplo, em `min`/`max` de lista sem elementos ou `reduce` sem identidade sobre stream vazia. Prefira `ifPresent`, `orElse(valorPadrao)` ou `map(...)`; reserve `get()` para quando a presença já estiver garantida por uma verificação anterior.' },
  ],

  bestPractices: [
    { title: 'Extraia o Comparator para uma variável', text: 'Quando o mesmo critério aparece mais de uma vez (ordenar e depois filtrar o top, ou ordenar e ordenar de trás para frente), declare `Comparator<Produto> porPreco = Comparator.comparing(Produto::getPreco);` e reutilize `porPreco` e `porPreco.reversed()`. O código fica mais legível e o critério passa a ter um único ponto de mudança.' },
    { title: 'Use mapToDouble e mapToInt para números', text: 'Projetar para tipos primitivos evita o empacotamento de cada valor em `Double`/`Integer` e libera `sum()`, `average()`, `max()` e `min()` prontos. Em relatórios com milhares de itens, a diferença de desempenho é real — e a leitura do código fica mais direta.' },
    { title: 'Monte o pipeline na ordem lógica', text: 'Filtre cedo, projete depois, ordene por último e corte com `limit` em seguida: `filter → map → sorted → limit → collect`. Ordenar antes de filtrar obriga a processar a lista inteira sem necessidade; ordenar depois do `limit` custaria caro demais para escolher 3 elementos.' },
    { title: 'Trate o Optional de reduce, min e max', text: 'Resultado de `reduce` sem identidade, `min`, `max` e `average` chega como `Optional` (ou `OptionalDouble`). Use `ifPresent` para imprimir, `orElse` para valor padrão e `map` para transformar — nunca `get()` às cegas, senão o relatório quebra no primeiro catálogo vazio.' },
    { title: 'Prefira coletores prontos a acumuladores manuais', text: '`Collectors.joining`, `Collectors.toMap`, `count()` e `mapToDouble().sum()` expressam a intenção em uma linha. Escrever `reduce` manual para tarefas que já têm coletor pronto aumenta o código e a chance de erro — use `reduce` de verdade quando a acumulação for específica do seu negócio.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**Operação terminal** é o passo que executa a pipeline e devolve o resultado — depois dela, a stream não pode ser reutilizada.',
      '`reduce(identidade, acumulador)` acumula sempre, até um valor final; com stream vazia devolve a **identidade** (soma → `0.0`).',
      '`reduce(acumulador)` **sem identidade** devolve `Optional`: use para máximo, mínimo e casos sem neutro, tratando a ausência.',
      '`count()` conta, `mapToDouble(...).sum()` soma em primitivo e `.average()` devolve `OptionalDouble` — desembrulhe com `orElse`.',
      '`min` e `max` devolvem `Optional<Produto>` e exigem `Comparator`, porque objeto de domínio não é `Comparable`.',
      '`sorted()` ordena na ordem natural (textos, números); `sorted(Comparator.comparing(...))` ordena por chave, `.reversed()` inverte e `thenComparing` desempata.',
      '`Collectors.joining(separador)` junta textos (faça `map` antes) e `Collectors.toMap(chave, valor)` vira mapa — chave repetida lança erro.',
      'Pipeline de relatório: `filter` → `map` → `sorted` → `limit` → `collect`; para o top N, ordene e corte antes de coletar.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Você já sabe extrair qualquer resultado de uma stream — agora vai aprender a **garantir** esse resultado com testes automatizados: aula de introdução ao JUnit 5, com `@Test`, asserções e o primeiro teste do `ControleEstoque`.' },
  ],

  exercises: [
    {
      id: 'm3l11e1',
      type: 'mc',
      question: 'Com a lista de produtos vazia, qual valor `total` recebe em `produtos.stream().map(Produto::getPreco).reduce(0.0, Double::sum)`?',
      options: ['`0.0`', '`null`', 'Um `Optional` vazio', 'Uma `NoSuchElementException` em tempo de execução'],
      answer: 0,
      explanation: 'O primeiro argumento de `reduce` é a **identidade**: é o valor inicial do acumulador e também o que é devolvido quando a stream não tem elementos — `Double::sum` jamais chega a ser chamado, então `total` vale `0.0`. As demais alternativas descrevem o `reduce` **sem** valor inicial (que devolveria `Optional`) ou supõem erro: stream vazia com identidade não lança exceção nem devolve nulo.',
    },
    {
      id: 'm3l11e2',
      type: 'code',
      question: 'Analise o trecho. Qual saída a linha `System.out.println(resultado);` imprime?',
      code: 'List<String> skus = new ArrayList<>();\nskus.add("SKU-300");\nskus.add("SKU-100");\nskus.add("SKU-200");\n\nString resultado = skus.stream()\n        .sorted()\n        .reduce("", (a, b) -> a.isEmpty() ? b : a + ", " + b);\n\nSystem.out.println(resultado);',
      lang: 'java',
      options: ['`SKU-100, SKU-200, SKU-300`', '`SKU-300, SKU-100, SKU-200`', '`Optional[SKU-100, SKU-200, SKU-300]`', 'Erro de compilacao: a identidade "" nao combina com String'],
      answer: 0,
      explanation: '`sorted()` ordena na ordem natural — `String` é `Comparable` — e a stream vira `SKU-100, SKU-200, SKU-300`. O `reduce("", ...)` usa `""` como identidade: na primeira iteração `a` está vazio, então devolve só `b` (`SKU-100`); nas seguintes acrescenta `", "` entre os itens, formando `SKU-100, SKU-200, SKU-300`. Não há `Optional` porque existe identidade, e não há erro de compilação porque identidade e acumulador trabalham com `String`.',
    },
    {
      id: 'm3l11e3',
      type: 'tf',
      question: 'Ordenar uma lista de objetos `Produto` (que não implementa `Comparable`) com `sorted()` sem argumentos funciona normalmente, porque a stream já conhece os produtos.',
      answer: false,
      explanation: 'O `sorted()` sem argumentos usa a **ordem natural**, que depende da classe implementar `Comparable` — é o caso de `String`, `Integer` e `Double`, mas não de `Produto`. Em `Stream<Produto>` sem comparador o código **não compila**: o compilador avisa que não há método `sorted()` aplicável. Para objetos de domínio é preciso informar o critério, como `sorted(Comparator.comparing(Produto::getPreco))`.',
    },
    {
      id: 'm3l11e4',
      type: 'short',
      question: 'Explique a diferença entre `reduce(0.0, Double::sum)` e `reduce(Double::max)` aplicados a uma stream de preços.',
      keywords: [
        ['identidade', 'identity', 'valor inicial'],
        ['optional'],
        ['vazia', 'vazio', 'sem elementos'],
      ],
      answerText: 'reduce(0.0, Double::sum) recebe um valor inicial (a identidade) e sempre devolve um double: se a stream estiver vazia, o resultado é 0.0, porque o acumulador nunca chega a rodar. Já reduce(Double::max) não tem valor inicial e devolve um Optional<Double>, que fica vazio quando não há elementos — por isso é preciso consultar com isPresent, ifPresent ou orElse antes de usar o valor.',
      explanation: 'A diferença central é **o que acontece com a stream vazia** e o **tipo de retorno**. Com identidade você tem garantia de valor, útil para somas e concatenações onde `0.0` ou `""` são pontos de partida neutros. Sem identidade, o Java não tem como inventar um resultado e devolve `Optional`, forçando o tratamento da ausência — exatamente o ensinamento da aula de `Optional`. Note ainda que máximo não tem neutro: não existe preço que, sozinho, não afete o resultado de um `max`.',
    },
    {
      id: 'm3l11e5',
      type: 'code',
      question: 'Suponha `produtos` com quatro itens de preços 250.0, 80.0, 950.0 e 120.0. O que a variável `total` armazena?',
      code: 'double total = produtos.stream()\n        .filter(p -> p.getPreco() >= 100.0)\n        .map(Produto::getPreco)\n        .reduce(0.0, Double::sum);',
      lang: 'java',
      options: ['A soma dos preços maiores ou iguais a 100,0: 1320.0', 'A soma de todos os preços: 1400.0', 'O maior preço da lista: 950.0', 'Erro de compilacao: filter nao pode ser usado antes de reduce'],
      answer: 0,
      explanation: 'O `filter(p -> p.getPreco() >= 100.0)` descarta o mouse de 80.0 e deixa passar 250.0, 950.0 e 120.0 — a soma desses três é **1320.0**. Em seguida `.map(Produto::getPreco)` projeta só os preços e o `.reduce(0.0, Double::sum)` acumula com identidade. A soma de todos (1400.0) ignoraria o filtro, "maior preço" seria papel de `max`, e `filter` + `reduce` se encaixam perfeitamente: ambos operam sobre a mesma `Stream`.',
    },
  ],

  challenge: {
    id: 'm3l11c1',
    title: 'Relatorio de estoque com streams',
    fileName: 'RelatorioEstoque.java',
    prompt: 'Em Java 21, implemente o relatório de estoque do catálogo no arquivo `RelatorioEstoque.java`. Declare a classe `Produto` (campos `sku`, `nome` e `preco`, com construtor de três parâmetros e os métodos `getSku()`, `getNome()` e `getPreco()`) e um `main` que monta uma `List<Produto>` com 4 produtos e um `Map<String, Integer>` de quantidades por SKU, contendo ao menos 3 SKUs com saldo — e pelo menos um produto da lista **sem** entrada no mapa, para provar o filtro. Use pipelines de stream (nada de laço manual) para: (1) calcular o valor total do estoque somando `preco * quantidade` apenas dos produtos cujo SKU exista no mapa; (2) montar a lista dos 3 produtos mais caros em ordem decrescente de preço; (3) contar quantos SKUs do mapa têm quantidade maior que zero; (4) gerar uma única linha com os nomes dos 3 mais caros separados por ` > `, usando `Collectors.joining`. Imprima exatamente as linhas `Valor total do estoque: <valor>`, `Top 3: <nomes>` e `SKUs com saldo: <quantidade>`.',
    starterCode: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// 1. Declare class Produto com sku, nome e preco,
//    construtor de 3 parametros e getSku(), getNome(), getPreco()

public class RelatorioEstoque {
    public static void main(String[] args) {
        // 2. Lista com 4 produtos (um deles fora do mapa de quantidades)
        // 3. Map<String, Integer> quantidades com ao menos 3 SKUs

        // 4. valorTotal: filter (SKU no mapa) + projecao preco * quantidade
        //    + reduce(0.0, Double::sum) ou mapToDouble(...).sum()

        // 5. topTres: sorted por preco decrescente + limit(3) + collect

        // 6. skusEmEstoque: quantidades.keySet().stream()
        //    + filter(quantidade > 0) + count()

        // 7. nomesTop: nomes do topTres + Collectors.joining(" > ")

        // 8. Imprimir as tres linhas do relatorio
    }
}`,
    criteria: [
      'Declara a classe `Produto` com os campos `sku`, `nome` e `preco`, construtor de três parâmetros e os métodos `getSku()`, `getNome()` e `getPreco()`',
      'O valor total usa `filter` testando `quantidades.containsKey(...)`, a projeção `preco * quantidade` e a soma com `reduce(0.0, Double::sum)` ou `mapToDouble(...).sum()`',
      'O top 3 é ordenado com `Comparator.comparing(Produto::getPreco).reversed()` e cortado com `limit(3)` antes do `collect`',
      'A contagem parte de `quantidades.keySet().stream()`, filtra quantidade maior que zero e termina em `count()`',
      'A linha de nomes usa `Collectors.joining(" > ")` sobre os nomes dos produtos do top 3',
      'O `main` cria 4 produtos e um mapa em que ao menos um produto não tem saldo, e imprime as três linhas exatas pedidas no enunciado',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução separa as quatro perguntas do relatório em quatro pipelines independentes. A primeira é a única que consulta o mapa **dentro** da stream (`containsKey` no `filter` e `get` na projeção); as outras partem de dados já prontos — a lista de produtos ou as chaves do mapa.' },
      { t: 'code', lang: 'java', caption: 'RelatorioEstoque.java', code: `import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

class Produto {
    private String sku;
    private String nome;
    private double preco;

    public Produto(String sku, String nome, double preco) {
        this.sku = sku;
        this.nome = nome;
        this.preco = preco;
    }

    public String getSku() { return sku; }
    public String getNome() { return nome; }
    public double getPreco() { return preco; }
}

public class RelatorioEstoque {
    public static void main(String[] args) {
        List<Produto> produtos = new ArrayList<>();
        produtos.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        produtos.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        produtos.add(new Produto("SKU-300", "Monitor 24", 950.0));
        produtos.add(new Produto("SKU-400", "Webcam full hd", 120.0));

        Map<String, Integer> quantidades = new HashMap<>();
        quantidades.put("SKU-100", 4);
        quantidades.put("SKU-200", 10);
        quantidades.put("SKU-300", 2);

        // (1) so entram no total os produtos com SKU presente no mapa
        double valorTotal = produtos.stream()
                .filter(p -> quantidades.containsKey(p.getSku()))
                .mapToDouble(p -> p.getPreco() * quantidades.get(p.getSku()))
                .sum();

        // (2) ordem decrescente de preco, cortada em tres elementos
        List<Produto> topTres = produtos.stream()
                .sorted(Comparator.comparing(Produto::getPreco).reversed())
                .limit(3)
                .collect(Collectors.toList());

        // (3) as chaves do mapa viram stream de String
        long skusEmEstoque = quantidades.keySet().stream()
                .filter(sku -> quantidades.get(sku) > 0)
                .count();

        // (4) nomes do top 3 em uma linha so
        String nomesTop = topTres.stream()
                .map(Produto::getNome)
                .collect(Collectors.joining(" > "));

        System.out.println("Valor total do estoque: " + valorTotal);
        System.out.println("Top 3: " + nomesTop);
        System.out.println("SKUs com saldo: " + skusEmEstoque);
    }
}` },
      { t: 'p', text: 'Com os dados do exemplo, a saída é `Valor total do estoque: 3700.0` (4 × 250 + 10 × 80 + 2 × 950; a webcam fica de fora por não estar no mapa), `Top 3: Monitor 24 > Teclado mecanico > Webcam full hd` (950, 250 e 120, em ordem decrescente) e `SKUs com saldo: 3`. Repare que `topTres` é uma lista **pronta e ordenada** — é por isso que o passo (4) pode reutilizá-la com `map` + `joining` sem ordenar de novo. E o `limit(3)` veio **depois** do `sorted`: cortar depois de ordenar é o que garante os três maiores de verdade.' },
    ],
  },
}
