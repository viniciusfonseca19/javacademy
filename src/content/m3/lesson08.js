export default {
  id: 'm3l08',
  moduleId: 'm3',
  number: 8,
  title: 'Optional: tratando valores ausentes',
  durationMinutes: 20,

  objectives: [
    'Explicar os riscos do null e o papel do Optional como retorno opcional',
    'Criar Optionals com of, ofNullable e empty e verificar o conteúdo com isPresent e isEmpty',
    'Escolher entre orElse, orElseGet e orElseThrow conforme o custo da ausência',
    'Transformar Optionais com map e filter sem chamar get',
    'Aplicar Optional como tipo de retorno em consultas de repositório',
  ],

  prerequisites: [
    'Ter concluído a aula "Exceções: try, catch, finally, throw e throws"',
    'Ter concluído a aula "Exceções personalizadas e hierarquia de erros"',
    'Usar Map com get, getOrDefault e containsKey (aula de Map deste módulo)',
    'Ter concluído a aula "Generics: segurança de tipos em tempo de compilação"',
  ],

  intro: [
    { t: 'p', text: 'Você já sentiu na pele o problema desta aula: `estoque.get("SKU-999")` devolve `null`, o programa segue, e três métodos depois a JVM responde com uma `NullPointerException` cuja mensagem diz em qual linha estourou — mas não diz **qual dado faltou, nem por quê**. O `null` carrega dois significados diferentes na mesma variável ("a chave não existe" e "o valor ainda não foi preenchido") e não conta nenhum dos dois.' },
    { t: 'p', text: 'O **`Optional<T>`** é a resposta da linguagem. Ele é uma **caixa** que está em um de dois estados: contém um valor ou está vazia. A assinatura `Optional<Produto>` já avisa o chamador antes de qualquer leitura do corpo: "posso devolver um produto, ou não" — e quem chama é obrigado a decidir o que fazer com a ausência **na hora da chamada**, em vez de descobrir tarde demais.' },
    { t: 'p', text: 'Nesta aula você cria Optionais com `of`, `ofNullable` e `empty`, verifica o conteúdo com `isPresent` e `isEmpty`, extrai o valor com `orElse`, `orElseGet` e `orElseThrow`, transforma o conteúdo com `map` e `filter` sem abrir a caixa, e aprende a regra de ouro do uso: **`Optional` só como tipo de retorno**. No fim, um repositório de produtos devolve busca por SKU em `Optional`.' },
    { t: 'note', kind: 'tip', title: 'Encontro marcado com a aula 9', text: 'As funções passadas a `map` e a `orElseGet` usam a sintaxe `() -> ...` e `String::toUpperCase`. Isso é lambda e method reference: você verá cada detalhe na aula seguinte. Por ora, leia essas expressões como receitas — "para cada valor, faça isto".' },
  ],

  theory: [
    { t: 'h2', text: 'O custo escondido do null' },
    { t: 'p', text: 'O `null` do Java é simultaneamente ausência, "ainda não inicializado", erro de digitação e falha de ponteiro. Métodos de busca devolvem `null` quando não acham, `Map.get` devolve `null` para chave ausente, e o programa continua tratando todos esses casos iguaizinhos — até alguém chamar um método sobre o valor. Aí vem a `NullPointerException`, e ela costuma aparecer **longe da linha que causou o problema**: o valor nasceu nulo numa consulta e morreu três chamadas depois.' },
    { t: 'quote', text: 'Chamo essa decisão de meu erro de um bilhão de dólares: eu introduzi a referência nula na linguagem. — Tony Hoare, criador do null reference' },
    { t: 'ul', items: [
      '`estoque.get("SKU-999")` devolve `null` para chave ausente — e `saldo + 1` transforma a ausência em exceção sem contexto de negócio.',
      'Métodos como `Produto encontrar(String sku)` não avisam, na assinatura, que podem não achar nada: o contrato esconde a ausência.',
      'A mensagem da `NullPointerException` é técnica (`... because the return value of ... is null`) e não diz qual SKU, qual cliente ou qual campo faltou.',
      '`null` não transporta informação: não registra o que era esperado, nem qual era o padrão, nem quem consultou.',
    ] },
    { t: 'h2', text: 'Optional: a caixa que pode estar vazia' },
    { t: 'p', text: '`java.util.Optional<T>` (desde o Java 8) é um recipiente com **exatamente um valor ou nenhum**. Não é coleção: não tem índice, não guarda vários elementos, não tem tamanho variável. A promessa dele é de **transparência de contrato**: `Optional<Produto> buscar(String sku)` declara a possibilidade de não achar no próprio tipo, e o compilador passa a exigir que você lide com a caixa.' },
    { t: 'code', lang: 'java', caption: 'OptionalBasico.java', code: `import java.util.Optional;

public class OptionalBasico {
    public static void main(String[] args) {
        Optional<String> comValor = Optional.of("ana@exemplo.com");
        Optional<String> recebidoDeMap = Optional.ofNullable(null);
        Optional<String> vazia = Optional.empty();

        System.out.println(comValor.isPresent());          // true
        System.out.println(recebidoDeMap.isPresent());     // false
        System.out.println(vazia.isEmpty());               // true
        System.out.println(comValor.get());                // ana@exemplo.com
    }
}` },
    { t: 'p', text: 'Decodifique cada linha. `Optional.of("ana@exemplo.com")` cria uma caixa **que garante valor**: se você passar `null`, o Java lança `NullPointerException` imediatamente na linha do `of` — o erro aparece perto de quem passou o dado errado, não três métodos adiante. `Optional.ofNullable(null)` aceita o `null` e o converte em **caixa vazia** — é a forma de envolver o resultado de um `Map.get`, que pode vir nulo. `Optional.empty()` cria uma caixa vazia sem precisar de valor algum. `isPresent()` e `isEmpty()` perguntam em qual estado a caixa está, e `get()` devolve o conteúdo quando existe. Observe que `recebidoDeMap` e `vazia` são indistinguíveis por fora: **ausência é ausência**, não importa de onde veio.' },
    { t: 'note', kind: 'danger', title: 'Nunca chame get às cegas', text: '`get()` em caixa vazia lança `NoSuchElementException` — você trocou a `NullPointerException` por outra exceção, sem ganhar informação nenhuma (a pilha continua sem dizer qual campo faltou). Use `get` apenas depois de um `isPresent`, ou melhor, abra mão dele e use `orElse`, `orElseGet` ou `orElseThrow`, que descrevem na própria linha o que fazer quando a caixa estiver vazia.' },

    { t: 'h2', text: 'Saindo da caixa: orElse, orElseGet e orElseThrow' },
    { t: 'code', lang: 'java', caption: 'ExtraindoValor.java', code: `import java.util.Optional;

public class ExtraindoValor {
    public static void main(String[] args) {
        Optional<Integer> saldo = Optional.of(250);
        Optional<Integer> ausente = Optional.empty();

        System.out.println(saldo.orElse(0));     // 250
        System.out.println(ausente.orElse(0));   // 0

        if (ausente.isPresent()) {
            System.out.println("valor: " + ausente.get());
        } else {
            System.out.println("sem valor");
        }

        System.out.println(saldo.orElseThrow()); // 250
    }
}` },
    { t: 'p', text: '`orElse(0)` entrega o valor quando há e o **padrão** quando não há — em ambos os caminhos você recebe um `int` pronto para usar, sem `if` e sem risco de exceção. O bloco `if (ausente.isPresent())` mostra o estilo explícito: quando existe um ramo de verdade para cada estado, a checagem é legítima e o `get` ali dentro é seguro. Já `orElseThrow()` (sem argumento) entrega o valor e, **se a caixa estiver vazia, lança `NoSuchElementException`** — é a declaração de que, naquele ponto, ausência é erro e o fluxo deve parar. As três formas de fallback têm custos diferentes, e a tabela seguinte mostra quando usar cada uma.' },
    { t: 'table', headers: ['Método', 'Com valor', 'Caixa vazia', 'Use quando'], rows: [
      ['`orElse(padrao)`', 'devolve o valor', 'devolve o `padrao` (que **já foi avaliado** antes da chamada)', 'o padrão é barato e fixo: `0`, `"sem nome"`'],
      ['`orElseGet(fornecedor)`', 'devolve o valor', 'invoca o fornecedor e devolve o resultado', 'o padrão é caro de produzir (consulta, leitura) e só vale a pena se faltar'],
      ['`orElseThrow()`', 'devolve o valor', 'lança `NoSuchElementException`', 'a ausência é inesperada e o fluxo não tem o que fazer sem o valor'],
      ['`orElseThrow(excecao)`', 'devolve o valor', 'lança a exceção informada', 'a ausência tem nome no domínio, como `ProdutoNaoEncontradoException`'],
    ] },
    { t: 'p', text: 'A diferença prática entre `orElse` e `orElseGet` está no custo: `orElse(0)` recebe um valor que **já existe** na chamada (a linguagem avalia os argumentos sempre), enquanto `orElseGet` recebe um fornecedor invocado **só se a caixa estiver vazia** — para constantes, tanto faz; para um cálculo ou consulta, `orElseGet` evita trabalho inútil no caminho feliz. A última linha da tabela usa a forma `orElseThrow(excecao)`, que recebe um fornecedor escrito como `() -> new ProdutoNaoEncontradoException(sku)`: a ausência vira a exceção de domínio certa, ligando esta aula à anterior. Essa sintaxe `() -> ...` é lambda e será desmontada na aula 9 — leia como "se faltar, produza isto".' },

    { t: 'h2', text: 'map e filter: transformar sem abrir a caixa' },
    { t: 'p', text: 'Para transformar o conteúdo de um `Optional` não é preciso chamar `get`, modificar e reembalar: **`map`** aplica uma função ao valor (quando existe) e devolve uma nova caixa com o resultado; **`filter`** mantém o valor apenas se ele passar em um teste, caso contrário devolve caixa vazia. Nos dois casos, caixa vazia permanece vazia **sem executar função nenhuma**. Existe também `flatMap`, para quando a função devolve outro `Optional` — ele evita caixa dentro de caixa (`Optional<Optional<...>>`), e você verá o mesmo nome com o mesmo propósito nas streams da aula 10.' },
    { t: 'code', lang: 'java', caption: 'Transformando.java', code: `import java.util.Optional;

public class Transformando {
    public static void main(String[] args) {
        Optional<String> email = Optional.of("ana@exemplo.com");

        Optional<String> dominio = email.map(e -> e.substring(e.indexOf("@") + 1));
        System.out.println(dominio.orElse("sem dominio"));

        Optional<String> corporativo = email.filter(e -> e.endsWith("@empresa.com"));
        System.out.println(corporativo.isPresent());

        Optional<String> vazio = Optional.empty();
        System.out.println(vazio.map(String::toUpperCase).orElse("nada"));
    }
}` },
    { t: 'p', text: 'Linha a linha: `email.map(e -> e.substring(...))` pega o valor de dentro da caixa, extrai tudo depois da arroba e reembala o resultado — a saída é `exemplo.com` (impressa pelo `orElse("sem dominio")` da linha seguinte, que nem precisou do padrão). `email.filter(e -> e.endsWith("@empresa.com"))` testa o domínio; como `@exemplo.com` não passa no teste, a caixa resultante fica vazia e `isPresent()` responde `false`. Por fim, `vazio.map(String::toUpperCase)` **nem executa** a função: caixa vazia entra, caixa vazia sai, e o `orElse("nada")` entrega `nada`. A função dentro de `map` (`e -> ...`) e o atalho `String::toUpperCase` são sintaxes de lambda e method reference — o tema da aula seguinte —, e aqui basta ler "transforme o valor assim". Repare que em nenhum ponto apareceu `get()`.' },

    { t: 'h2', text: 'Optional como tipo de retorno — e só isso' },
    { t: 'p', text: 'A regra de ouro do uso profissional: **`Optional` aparece apenas no retorno de métodos de consulta**. Nunca como atributo de classe e nunca como parâmetro. Um campo `Optional<Produto>` obriga toda instância a guardar uma caixa (objeto extra), quebra o contrato de `equals` e `hashCode` e deixa serialização (JSON, banco de dados) sem saber o que fazer com aquilo. Como parâmetro, `void salvar(Optional<Produto> p)` obriga quem chama a fabricar caixa até para um valor que é **obrigatório** — o parâmetro obrigatório é o tipo puro.' },
    { t: 'table', headers: ['Uso', 'Veredito', 'Por quê'], rows: [
      ['`Optional<Produto> buscarPorSku(String sku)` como retorno', '**Certo**', 'o método consulta e pode não achar; a assinatura avisa antes de qualquer leitura'],
      ['`private Optional<Produto> atual` como atributo', '**Errado**', 'caixa guardada em campo desperdiça memória e contamina equals, hashCode e serialização'],
      ['`void enviar(Optional<Produto> p)` como parâmetro', '**Errado**', 'quem chama precisa fabricar caixa para um dado obrigatório; passe `Produto`'],
      ['`Optional<List<Produto>>` como retorno', '**Evite**', 'lista já pode ser vazia: Optional de coleção duplica a mesma ausência'],
    ] },
    { t: 'code', lang: 'java', caption: 'RepositorioProdutos.java', code: `import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class Produto {
    private final String sku;
    private final String nome;

    public Produto(String sku, String nome) {
        this.sku = sku;
        this.nome = nome;
    }

    public String getSku() {
        return sku;
    }

    public String getNome() {
        return nome;
    }
}

public class RepositorioProdutos {
    private final Map<String, Produto> porSku = new HashMap<>();

    public void salvar(Produto produto) {
        porSku.put(produto.getSku(), produto);
    }

    public Optional<Produto> buscarPorSku(String sku) {
        return Optional.ofNullable(porSku.get(sku));
    }
}` },
    { t: 'p', text: 'Este é o encaixe com o que você já tem. A linha `return Optional.ofNullable(porSku.get(sku));` resolve o problema do início da aula em uma linha só: `Map.get` devolve o produto **ou** `null`, e `ofNullable` converte isso em caixa com valor ou caixa vazia. Repare na assinatura `public Optional<Produto> buscarPorSku(String sku)`: o tipo de retorno **documenta a possibilidade de não achar** — quem chama vê `Optional` e já sabe que precisa decidir. Já `salvar(Produto produto)` continua recebendo o objeto puro: parâmetro obrigatório não vira caixa. E `getSku()` como chave do mapa mantém a identidade de negócio que a aula de `Map` definiu.' },
    { t: 'code', lang: 'java', caption: 'Main.java', code: `import java.util.Optional;

public class Main {
    public static void main(String[] args) {
        RepositorioProdutos repositorio = new RepositorioProdutos();
        repositorio.salvar(new Produto("SKU-100", "Teclado mecanico"));

        Optional<Produto> achado = repositorio.buscarPorSku("SKU-100");
        if (achado.isPresent()) {
            System.out.println("Nome: " + achado.get().getNome());
        }

        System.out.println(repositorio.buscarPorSku("SKU-999")
                .map(Produto::getNome).orElse("nao cadastrado"));

        String nome = repositorio.buscarPorSku("SKU-100")
                .map(Produto::getNome).orElseThrow();
        System.out.println(nome);
    }
}` },
    { t: 'p', text: 'Acompanhe a saída e o raciocínio: a primeira consulta acha, `isPresent()` é `true` e o `get()` — seguro, porque está dentro do ramo — imprime `Nome: Teclado mecanico`. A segunda consulta, por `SKU-999`, devolve caixa vazia; `map(Produto::getNome)` nem executa, o `orElse("nao cadastrado")` responde e a linha imprime `nao cadastrado` sem exceção alguma. A terceira usa o mesmo `map`, mas com `orElseThrow()`: como o SKU existe, a caixa tem valor, o nome sai (`Teclado mecanico`) e nada é lançado. Se o SKU faltasse, `orElseThrow()` interromperia o fluxo com `NoSuchElementException` — escolha declarada na linha, não acidente escondido.' },
    { t: 'note', kind: 'tip', title: 'Optional e exceção convivem', text: 'Use `Optional` para o resultado de uma consulta que **pode legitimamente faltar** (buscar por chave). Continue lançando exceção — como na aula 7 — quando a falha **não deveria acontecer** (saldo insuficiente, arquivo ilegível). São ferramentas para ausências diferentes: uma pede decisão, a outra pede reação.' },
  ],

  commonMistakes: [
    { title: 'Chamar get sem verificar se há valor', text: '`opt.get()` em caixa vazia lança `NoSuchElementException` e devolve o mesmo problema do `null` com outro nome: falha sem contexto de negócio. Prefira `orElse`, `orElseGet` ou `orElseThrow`, que descrevem na própria linha o que fazer com a ausência; reserve o `get` para dentro de um `isPresent` verdadeiro.' },
    { title: 'Usar Optional como atributo de classe', text: 'O campo `Optional<Produto> atual` adiciona um objeto por instância, obriga a classe inteira a lidar com caixa e quebra `equals`, `hashCode` e serialização — bases de frameworks e de coleções. Guarde o valor puro no campo e envolva em `Optional` apenas no getter de consulta, se o caso admitir ausência.' },
    { title: 'Envolver com of um valor que pode ser nulo', text: '`Optional.of(estoque.get(sku))` lança `NullPointerException` imediatamente quando a chave não existe — o resultado de `Map.get` é exatamente o cenário para `ofNullable`. A diferença é sutil de digitar e fatal em produção: `of` exige valor, `ofNullable` aceita ausência.' },
    { title: 'Criar Optional de coleção', text: '`Optional<List<Produto>>` pergunta "existe lista?" e a própria lista pergunta "está vazia?" — duas camadas para a mesma falta de dado. Para coleção, devolva a lista (possivelmente vazia) e use `isEmpty()`; `Optional` faz sentido quando o resultado é um único valor que pode faltar.' },
  ],

  bestPractices: [
    { title: 'Devolva Optional apenas em métodos de consulta', text: 'Assinatura como `Optional<Produto> buscarPorSku(String sku)` comunica a chance de não achar antes de qualquer leitura. Entradas obrigatórias (parâmetros, campos) continuam sendo o tipo puro — `salvar(Produto produto)` —, sem caixa fabricada por quem chama.' },
    { title: 'Prefira orElseThrow quando a ausência é erro', text: 'Em contexto de domínio, `orElseThrow(() -> new ProdutoNaoEncontradoException(sku))` transforma a ausência na exceção certa em uma linha, com o dado que faltou na mensagem. É o ponto de encontro entre esta aula e a hierarquia de erros da anterior.' },
    { title: 'Encadeie map e filter em vez de abrir a caixa', text: 'Cadeias como `buscarPorSku(sku).map(Produto::getNome).orElse("desconhecido")` mantêm o fluxo linear e eliminam o `if` de ida e volta. A caixa só é aberta quando existe ramo de verdade — e mesmo aí, dentro de `isPresent`.' },
    { title: 'Use ofNullable no resultado de Map.get', text: 'É o casamento natural: `get` devolve valor ou `null`, `ofNullable` converte nos dois estados em uma linha. Em vez de `containsKey` + `get` (duas buscas) ou `if (valor != null)` espalhado, a consulta devolve a ausência já tipada.' },
    { title: 'Não armazene Optional em campo nem em coleção', text: 'Guardá-lo dentro de objeto ou de `List<Optional<T>>` complica equals, serialização e leitura sem ganho algum: o valor pode simplesmente não existir no mapa ou na lista. Caixa é para transitar do método de consulta para quem chama, nada mais.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '`null` mistura ausência, erro e "ainda não preenchido" e produz `NullPointerException` longe da causa; `Optional<T>` tipa a ausência como **caixa com valor ou vazia**.',
      '`of(valor)` exige valor (dá `NullPointerException` em null); `ofNullable(valor)` aceita null e vira caixa vazia; `empty()` cria caixa vazia direto.',
      '`isPresent()` e `isEmpty()` perguntam o estado; `get()` só é seguro com valor — em caixa vazia ele lança `NoSuchElementException`.',
      '`orElse(padrao)` devolve o padrão **sempre avaliado**; `orElseGet(fornecedor)` produz o padrão **só quando faltar**; `orElseThrow()` trata ausência como erro.',
      '`map` transforma o conteúdo e `filter` filtra, ambos mantendo caixa vazia vazia — e **sem executar função** quando não há valor.',
      'Regra de ouro: `Optional` **só como retorno** de consulta; proibido em atributo, parâmetro e coleção.',
      'Caso do módulo: `buscarPorSku` devolve `Optional.ofNullable(porSku.get(sku))` e a assinatura avisa o chamador de que o SKU pode não existir.',
      '`Optional` para "pode não ter", exceção de domínio (aula 7) para "não deveria falhar": as duas ferramentas convivem com papéis distintos.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'As funções que você passou a `map`, `filter` e `orElseGet` são o tema da aula 9: **Lambda Expressions e Functional Interfaces** — a sintaxe `() -> ...`, as interfaces de `java.util.function` e os method references `::` que apareceram aqui como receitas.' },
  ],

  exercises: [
    {
      id: 'm3l08e1',
      type: 'mc',
      question: 'O que acontece na linha `Optional<String> caixa = Optional.of(valor);` quando a variável `valor` contém `null`?',
      options: [
        'NullPointerException imediatamente, na própria linha do of',
        'Uma caixa vazia, exatamente como com ofNullable',
        'Erro de compilacao: of nao aceita variavel nula',
        'Uma caixa contendo null, acessivel com get',
      ],
      answer: 0,
      explanation: '`Optional.of` **garante valor**: passar `null` quebra a garantia e o Java responde com `NullPointerException` no ponto da chamada — vantagem, pois o erro aparece perto de quem passou o dado errado. `Optional.ofNullable` é quem aceita `null` e devolve caixa vazia (alternativa 1 inverte os papéis). A alternativa 3 é impossível: `Optional` nunca guarda `null` dentro. E o compilador não tem como recusar, pois o valor está em variável — a checagem é em tempo de execução.',
    },
    {
      id: 'm3l08e2',
      type: 'code',
      question: 'Qual saída o programa imprime?',
      code: 'Optional<String> nome = Optional.empty();\n\nSystem.out.println(nome.orElse("padrao"));\nSystem.out.println(nome.map(String::toUpperCase).orElse("vazio"));\nSystem.out.println(Optional.of("ana").map(String::toUpperCase).orElse("vazio"));',
      lang: 'java',
      options: [
        'padrao, depois vazio, depois ANA',
        'padrao, depois padrao, depois ana',
        'null, depois vazio, depois ANA',
        'Erro em tempo de execucao na segunda linha',
      ],
      answer: 0,
      explanation: '`nome` está vazia, então `orElse("padrao")` entrega o padrão: **padrao**. No `map`, caixa vazia significa que a função não executa e a caixa resultante segue vazia — o `orElse("vazio")` responde **vazio**. Já em `Optional.of("ana")` há valor: `map` aplica `toUpperCase` e reembala `ANA`, que o `orElse` nem precisa fornecer. Não há exceção em lugar nenhum, e `null` jamais aparece: `orElse` substitui ausência por padrão antes de qualquer impressão.',
    },
    {
      id: 'm3l08e3',
      type: 'tf',
      question: 'Declarar um atributo `private Optional<Produto> atual;` na classe é a forma recomendada de representar um dado que pode faltar.',
      answer: false,
      explanation: 'O recomendado é usar `Optional` **apenas como tipo de retorno** de métodos de consulta. Em atributo, a caixa passa a ser guardada por toda a instância: cresce o custo de objeto, o `equals`/`hashCode` da classe fica estranho e serialização (JSON, banco) não sabe o que fazer com `Optional`. O campo deve guardar `Produto` (ou `null` documentado) e o `Optional` nasce só na leitura, quando a ausência é possível.',
    },
    {
      id: 'm3l08e4',
      type: 'short',
      question: 'Explique a diferença prática entre `orElse` e `orElseGet` e em qual situação o segundo é preferível.',
      keywords: [
        ['orElseget'],
        ['vazio', 'faltar', 'ausente', 'nao presente', 'não presente', 'so quando', 'só quando'],
        ['custo', 'caro', 'calcul', 'produz', 'avaliad', 'execut', 'desnecess'],
      ],
      answerText: 'orElse recebe um valor que já foi avaliado antes da chamada, enquanto orElseGet recebe um fornecedor invocado apenas quando a caixa está vazia. É preferível quando o padrão é caro de produzir, como uma consulta ou leitura, pois assim o trabalho não acontece no caminho em que há valor.',
      explanation: 'Os dois entregam um fallback, mas em momentos distintos: em `orElse(padrao)` o argumento é avaliado **sempre** (a linguagem avalia os argumentos antes de chamar o método), enquanto `orElseGet(fornecedor)` executa o fornecedor **só se a caixa estiver vazia**. Para constantes como `0` ou `"sem nome"` a diferença é zero; para um valor que exige consulta, banco ou cálculo, `orElseGet` evita trabalho inútil — e é a escolha profissional nesses casos.',
    },
    {
      id: 'm3l08e5',
      type: 'code',
      question: 'O que acontece ao executar este trecho?',
      code: 'Optional<Integer> saldo = Optional.empty();\n\nint valor = saldo.get();\nSystem.out.println(valor);',
      lang: 'java',
      options: [
        'Lanca NoSuchElementException antes de imprimir qualquer coisa',
        'Imprime 0, pois a caixa esta vazia',
        'Imprime null',
        'Erro de compilacao: get exige checagem com isPresent',
      ],
      answer: 0,
      explanation: 'Em caixa vazia, `get()` lança **`NoSuchElementException`** imediatamente na linha da chamada — a execução para antes do `println`, então nada é impresso. Não imprime `0` (um `Optional` vazio não contém valor padrão algum) nem `null` (`get` nunca devolve `null` em caixa vazia; ele falha). E o compilador **não** exige `isPresent`: a checagem é dever de quem escreve, por isso `get` às cegas é erro de tempo de execução, não de compilação.',
    },
  ],

  challenge: {
    id: 'm3l08c1',
    title: 'Consulta segura no repositorio de produtos',
    fileName: 'Main.java',
    prompt: 'Em Java 21, implemente a consulta opcional do repositório de produtos. No arquivo `Main.java`: (1) declare a classe `Produto` com os atributos finais `sku` e `nome`, construtor e getters; (2) declare a classe `RepositorioProdutos` com um `Map<String, Produto>` interno, o método `salvar(Produto produto)` e o método `buscarPorSku(String sku)` devolvendo **`Optional<Produto>`**, obtido com `Optional.ofNullable` sobre o `get` do mapa — o tipo de retorno é obrigatório, o campo não pode ser `Optional`; (3) no `main`, salve ao menos um produto e mostre três formas de uso: consulta com `isPresent()` + `get()` dentro do ramo verdadeiro, consulta ausente tratada com `map(Produto::getNome).orElse("nao cadastrado")` e consulta presente com `map(Produto::getNome).orElseThrow()`; (4) o programa deve imprimir `Nome: Teclado mecanico`, depois `nao cadastrado`, depois `Teclado mecanico`, sem lançar exceção alguma; (5) nenhum `get()` pode ser chamado fora de um `isPresent` verdadeiro ou de um encadeamento com `orElse`/`orElseThrow`. As sintaxes `() -> ...` e `::` que aparecerem são lambda e method reference, o tema da aula seguinte — use-as como receita.',
    starterCode: `import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

// 1. class Produto com sku e nome finais, construtor e getters

// 2. class RepositorioProdutos com Map<String, Produto>
//    - salvar(Produto produto)
//    - Optional<Produto> buscarPorSku(String sku)
//      -> return Optional.ofNullable(porSku.get(sku));

public class Main {
    public static void main(String[] args) {
        // RepositorioProdutos repositorio = new RepositorioProdutos();
        // repositorio.salvar(new Produto("SKU-100", "Teclado mecanico"));

        // 3a. consulta presente com isPresent() e get() dentro do ramo
        //     -> imprime: Nome: Teclado mecanico

        // 3b. consulta ausente com map(Produto::getNome).orElse("nao cadastrado")
        //     -> imprime: nao cadastrado

        // 3c. consulta presente com map(Produto::getNome).orElseThrow()
        //     -> imprime: Teclado mecanico
    }
}`,
    criteria: [
      'A classe Produto tem os atributos sku e nome declarados como final, com construtor e métodos getNome e getSku',
      'A classe RepositorioProdutos guarda um Map<String, Produto> e o método buscarPorSku tem retorno Optional<Produto> construído com Optional.ofNullable(porSku.get(sku))',
      'O main salva um produto e imprime no formato exato Nome: Teclado mecanico usando isPresent() antes do get()',
      'O main imprime nao cadastrado para um SKU inexistente usando map(Produto::getNome) combinado com orElse',
      'O main imprime Teclado mecanico a partir de map(Produto::getNome).orElseThrow() sem lançar exceção no cenário normal',
      'Nenhum Optional é usado como atributo de classe e nenhum get() é chamado sem proteção por isPresent, orElse ou orElseThrow',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução separa os dois papéis: `Produto` e `RepositorioProdutos` trabalham com tipos puros, e o `Optional` nasce **só na assinatura** de `buscarPorSku`. O `main` demonstra os três caminhos de extração — checagem explícita, fallback com `map` e falha declarada com `orElseThrow`.' },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

class Produto {
    private final String sku;
    private final String nome;

    public Produto(String sku, String nome) {
        this.sku = sku;
        this.nome = nome;
    }

    public String getSku() {
        return sku;
    }

    public String getNome() {
        return nome;
    }
}

class RepositorioProdutos {
    private final Map<String, Produto> porSku = new HashMap<>();

    public void salvar(Produto produto) {
        porSku.put(produto.getSku(), produto);
    }

    public Optional<Produto> buscarPorSku(String sku) {
        return Optional.ofNullable(porSku.get(sku));
    }
}

public class Main {
    public static void main(String[] args) {
        RepositorioProdutos repositorio = new RepositorioProdutos();
        repositorio.salvar(new Produto("SKU-100", "Teclado mecanico"));

        // 3a: checagem explicita — o get so acontece no ramo verdadeiro
        Optional<Produto> achado = repositorio.buscarPorSku("SKU-100");
        if (achado.isPresent()) {
            System.out.println("Nome: " + achado.get().getNome());
        }

        // 3b: SKU inexistente -> caixa vazia -> map nao executa -> orElse responde
        System.out.println(repositorio.buscarPorSku("SKU-999")
                .map(Produto::getNome).orElse("nao cadastrado"));

        // 3c: SKU existe -> map transforma -> orElseThrow entrega o valor
        System.out.println(repositorio.buscarPorSku("SKU-100")
                .map(Produto::getNome).orElseThrow());
    }
}` },
      { t: 'p', text: 'A saída esperada é, nesta ordem: `Nome: Teclado mecanico`, `nao cadastrado` e `Teclado mecanico` — nenhuma exceção é lançada, porque os três cenários têm desfecho declarado na própria linha. Repare na linha `return Optional.ofNullable(porSku.get(sku));`: é o casamento entre `Map.get` (valor ou `null`) e `ofNullable` (caixa com valor ou vazia), o coração desta aula. E note o que **não** existe: `Optional` como campo, `get()` desprotegido e dupla checagem com `containsKey` — a assinatura do método já entregava ao chamador a informação de que o SKU pode não existir.' },
    ],
  },
};
