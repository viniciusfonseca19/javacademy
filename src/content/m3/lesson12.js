export default {
  id: 'm3l12',
  moduleId: 'm3',
  number: 12,
  title: 'Introdução aos testes automatizados com JUnit 5',
  durationMinutes: 26,

  objectives: [
    'Explicar o que é um teste automatizado e a ideia de escrever o teste junto com o código',
    'Configurar o JUnit 5 no pom.xml com a dependência org.junit.jupiter:junit-jupiter:5.12.2',
    'Escrever métodos de teste com @Test, @DisplayName e asserções como assertEquals, assertTrue e assertFalse',
    'Esperar uma exceção com assertThrows em um cenário de erro do domínio',
    'Localizar os testes em src/test/java e executá-los com mvn test ou pela IDE',
  ],

  prerequisites: [
    'Ter concluído a aula "Exceções: try, catch, finally, throw e throws", usada nos testes com assertThrows',
    'Conhecer a classe ControleEstoque da aula "Map e HashMap: pares chave-valor"',
    'Ter concluído a aula "Enumerações com enum", cujo StatusProduto aparece no exemplo',
    'Saber compilar e executar código com javac e java (aulas 2 e 3 do módulo 1)',
  ],

  intro: [
    { t: 'p', text: 'Todo mundo já viveu isto: você conserta um bug no `ControleEstoque`, o programa funciona, e duas semanas depois uma mudança em outro canto quebra a correção — sem nenhum aviso, geralmente no pior momento. **Conferir na mão** não escala: testar 3 cenários de estoque a cada alteração já cansa; testar 300 é impossível. O teste automatizado resolve isso com uma ideia simples: transformar a sua conferência em **código que roda sozinho** e falha com uma mensagem apontando o problema.' },
    { t: 'p', text: 'Um teste é um método que **executa um cenário** (monta os dados, chama o que quer verificar) e fecha com uma **asserção**: uma comparação entre o resultado obtido e o esperado. Se bate, o teste passa; se não bate, o JUnit lança uma exceção, marca o teste como falho e mostra o que você esperava ao lado do que aconteceu. Em milissegundos, sem servidor, sem banco, sem pessoa clicando.' },
    { t: 'p', text: 'Nesta aula você conhece o **JUnit 5**, o padrão da linguagem: o que é um teste, como um método é anotado com `@Test`, quais asserções existem (`assertEquals`, `assertTrue`, `assertFalse`, `assertNull`, `assertNotNull`, `assertThrows`), **onde** os testes moram no projeto (`src/test/java`), qual linha de dependência vai no `pom.xml` e como executar tudo com `mvn test`. No fim, o `ControleEstoque` terá sua primeira suíte de testes.' },
    { t: 'note', kind: 'info', title: 'O que fica para a frente', text: 'Esta aula cobre a estrutura e as asserções. Os **ciclo de vida** dos testes (`@BeforeEach`, `@AfterEach`) é o tema da aula seguinte, e os **mocks com Mockito** — para testar sem depender de banco ou arquivo — vêm na aula 14.' },
  ],

  theory: [
    { t: 'h2', text: 'O que é um teste automatizado' },
    { t: 'p', text: 'Um **teste automatizado** é um pequeno programa que verifica um comportamento do seu código e informa, de forma binária, se ele está certo ou errado. Diferente de uma conferência manual, ele roda quantas vezes você quiser, em qualquer ordem, e sempre com o mesmo resultado — é a única forma de ter certeza de que uma mudança não quebrou o que já estava funcionando.' },
    { t: 'table', headers: ['Aspecto', 'Teste manual', 'Teste automatizado'], rows: [
      ['Como roda', 'Uma pessoa executa e observa', '`mvn test` executa todos, sem ninguém olhando'],
      ['Velocidade', 'Minutos por cenário', 'Milissegundos por teste'],
      ['Repetição', 'Cansativa e sujeita a erro humano', 'A cada salvamento, sempre igual'],
      ['Quando falha', 'Depende de quem lembrou de testar', 'O build falha e aponta arquivo, método e linha'],
    ] },
    { t: 'p', text: 'A prática que profissionais adotam é escrever o teste **junto com o código** — antes ou logo em seguida, enquanto o contexto está fresco na cabeça. Há até um hábito famoso de ver o teste **falhar antes de passar**: se ele nasce verde, talvez esteja verificando pouco; se falha com o código errado e passa depois de você corrigir, ele prova que enxerga o problema. É essa troca — corrigir agora, em segundos, em vez de descobrir em produção — que torna o teste parte do trabalho, não enfeite.' },
    { t: 'p', text: 'Vale intuir também a **pirâmide de testes**: a base, a maior e mais rápida, é feita de **testes de unidade** (uma classe, um método, em memória) — exatamente o que você vai escrever aqui; acima dela, testes de **integração** (várias classes juntas, banco real) e, no topo, poucos testes de ponta a ponta. Quanto mais para baixo, mais testes e mais baratos eles são. O JUnit é a ferramenta da base da pirâmide.' },

    { t: 'h2', text: 'A estrutura de um teste com JUnit 5' },
    { t: 'p', text: 'Um teste JUnit 5 é uma **classe comum** (sem `main`, sem `extends`) cujos métodos recebem a anotação **`@Test`** do pacote `org.junit.jupiter.api`. O JUnit descobre esses métodos por reflexão e executa cada um isoladamente. Duas convenções completam o padrão: o nome do método conta **o que se espera** no padrão `deveria...`, e a anotação **`@DisplayName`** descreve o teste em português legível nos relatórios.' },
    { t: 'code', lang: 'java', caption: 'ControleEstoqueTest.java', code: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueTest {

    @Test
    @DisplayName("deveria acumular entradas e esgotar o saldo")
    void deveriaAcumularEntradas() {
        ControleEstoque estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 10);
        estoque.darEntrada("SKU-100", 5);

        assertTrue(estoque.darSaida("SKU-100", 12), "sobrariam 12 unidades");
        assertFalse(estoque.darSaida("SKU-100", 5), "estoque zerado nao permite saida");
    }

    @Test
    @DisplayName("deveria recusar saida de um SKU que nunca foi cadastrado")
    void deveriaRecusarSkuDesconhecido() {
        ControleEstoque estoque = new ControleEstoque();

        assertFalse(estoque.darSaida("SKU-999", 1));
    }

    @Test
    @DisplayName("deveria lancar IllegalArgumentException para status inexistente")
    void deveriaRejeitarStatusDesconhecido() {
        assertThrows(IllegalArgumentException.class,
                () -> StatusProduto.valueOf("INATIVO"));
    }
}` },
    { t: 'p', text: 'Decodifique a suíte. Os `import static` no topo trazem as asserções direto para o escopo (`assertTrue`, `assertFalse`, `assertThrows`), evitando repetir `Assertions.` em cada linha. A classe `ControleEstoqueTest` **não tem `main`** e nem `public` — o JUnit encontra os métodos por anotação, não por visibilidade. No primeiro teste, as duas entradas de 10 e 5 deixam 15 unidades: por isso `assertTrue(estoque.darSaida("SKU-100", 12), ...)` passa (sobrariam 3, não 12 — a mensagem descreve o cenário) e, com o estoque zerado, `assertFalse(estoque.darSaida("SKU-100", 5))` confirma a recusa. O terceiro teste troca o resultado por uma **exceção esperada**: `assertThrows(IllegalArgumentException.class, () -> StatusProduto.valueOf("INATIVO"))` diz "lance essa exceção aqui" — e `valueOf` de fato lança `IllegalArgumentException` para nome desconhecido (aula 5), então o teste passa.' },
    { t: 'note', kind: 'tip', title: 'O padrão deveria...', text: 'Escreva os nomes como frases: `deveriaAcumularEntradas`, `deveriaRecusarSkuDesconhecido`, `deveriaLancarExcecaoParaPrecoNegativo`. Quando o teste falha, o nome é a primeira informação lida — "deveria recusar saída sem entrada" diz mais do que `teste1` ou `testEstoque`. Complemente com `@DisplayName` para o relatório em português.' },

    { t: 'h2', text: 'As asserções disponíveis' },
    { t: 'p', text: 'A **asserção** é o coração do teste: uma chamada que compara o obtido com o esperado e, em caso de divergência, lança uma exceção que o JUnit reporta como falha. Se todas as asserções de um método passam, o teste verde; a execução **para na primeira asserção que falhar** — o restante do método nem roda.' },
    { t: 'table', headers: ['Asserção', 'Quando usar', 'Exemplo no domínio'], rows: [
      ['`assertEquals(esperado, obtido)`', 'Comparar valores: textos, números inteiros, objetos iguais', '`assertEquals("SKU-100", produto.getSku())`'],
      ['`assertEquals(esperado, obtido, tolerancia)`', 'Comparar `double` com margem de erro', '`assertEquals(250.0, produto.getPreco(), 0.001)`'],
      ['`assertTrue(condicao)` / `assertFalse(condicao)`', 'Quando a resposta é verdadeiro ou falso', '`assertFalse(estoque.darSaida("SKU-999", 1))`'],
      ['`assertNull(valor)` / `assertNotNull(valor)`', 'Quando o método devolve `null` em vez de exceção', '`assertNull(busca.achar("SKU-999"))`'],
      ['`assertThrows(tipo, codigo)`', 'Quando o cenário **deve** lançar exceção', '`assertThrows(IllegalArgumentException.class, ...)`'],
    ] },
    { t: 'p', text: 'Duas observações de quem já se pegou nelas. Primeiro: para `double`, use sempre a versão com **tolerância** — `0.1 + 0.2` resulta em `0.30000000000000004` no computador, e a comparação exata falharia mesmo com o cálculo certo; `assertEquals(0.3, resultado, 0.0001)` resolve. Segundo: as asserções aceitam uma **mensagem opcional** como último argumento (`assertTrue(condicao, "estoque zerado nao permite saida")`), que aparece na falha e diz o que estava sendo verificado — use-o nos casos em que o número sozinho não conta a história.' },
    { t: 'code', lang: 'java', caption: 'ProdutoTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ProdutoTest {

    @Test
    @DisplayName("deveria guardar sku, nome e preco recebidos no construtor")
    void deveriaGuardarOsDadosRecebidos() {
        Produto produto = new Produto("SKU-100", "Teclado mecanico", 250.0);

        assertEquals("SKU-100", produto.getSku());
        assertEquals("Teclado mecanico", produto.getNome());
        assertEquals(250.0, produto.getPreco(), 0.001);
        assertTrue(produto.getPreco() > 0.0, "preco deveria ser positivo");
    }

    @Test
    @DisplayName("deveria aceitar preco com casas decimais")
    void deveriaAceitarPrecoQuebrado() {
        Produto produto = new Produto("SKU-200", "Mouse wireless", 89.9);

        assertEquals(89.9, produto.getPreco(), 0.001);
        assertTrue(produto.getPreco() < 100.0, "preco deveria ficar abaixo de 100");
    }
}` },
    { t: 'p', text: 'Veja as asserções em ação sobre o `Produto` do catálogo. A linha `assertEquals("SKU-100", produto.getSku())` compara o esperado **à esquerda** e o obtido **à direita** — essa ordem importa na mensagem de falha, que dirá `expected: <SKU-100> but was: <...>`. Em `assertEquals(250.0, produto.getPreco(), 0.001)`, o terceiro argumento é a tolerância que evita o problema do ponto flutuante. Já `assertTrue(produto.getPreco() > 0.0, "preco deveria ser positivo")` transforma uma **regra de negócio** em verificação executável, e a mensagem explica a falha sem precisar abrir o código. Repare que cada método monta o próprio produto — os testes não compartilham dados.' },

    { t: 'h2', text: 'Onde os testes vivem: src/test/java' },
    { t: 'p', text: 'O projeto Maven separa o código em duas árvores. Em **`src/main/java`** fica o código de produção (as classes do sistema); em **`src/test/java`** ficam as classes de teste. A estrutura de pastas dentro de `java/` é **espelhada** nos dois lados — se `ControleEstoque` está no pacote `com.javacademy.estoque`, o teste fica no mesmo pacote, o que dá acesso a membros sem visibilidade `public`.' },
    { t: 'code', lang: 'plaintext', caption: 'Estrutura do projeto Maven', code: `projeto-estoque/
├── pom.xml
├── src/
│   ├── main/
│   │   └── java/
│   │       ├── ControleEstoque.java
│   │       ├── Produto.java
│   │       └── StatusProduto.java
│   └── test/
│       └── java/
│           └── ControleEstoqueTest.java` },
    { t: 'p', text: 'Leia a árvore de cima para baixo: o `pom.xml` na raiz é o coração do projeto Maven (é ele que declara o JUnit, como veremos no próximo tópico); `src/main/java` guarda o que o sistema entrega ao usuário; `src/test/java` guarda só o que **verifica** o sistema — e por isso é descartado na hora de empacotar a aplicação. Note o nome do arquivo: `ControleEstoqueTest.java`, a classe de teste espelhando `ControleEstoque.java` com o sufixo `Test`, convenção que o executor de testes do Maven usa para descobrir o que rodar.' },
    { t: 'note', kind: 'info', title: 'Teste não vai para produção', text: 'Como o teste está na árvore `src/test/java` e usa a dependência JUnit com `scope` de teste, ele compila e roda no ambiente de desenvolvimento, mas **não** é incluído no arquivo final da aplicação. Testar é trabalho de engenharia; entregar continua sendo só o código de produção.' },

    { t: 'h2', text: 'A dependência do JUnit no pom.xml' },
    { t: 'p', text: 'Para o projeto enxergar `@Test` e as asserções, o `pom.xml` precisa declarar o JUnit. No Maven puro, a linha usada neste curso é **`org.junit.jupiter:junit-jupiter:5.12.2`** — o artefato `junit-jupiter` é um agregador que traz a API, os parâmetros de teste e o motor de execução de uma vez só.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (fragmento de dependências)', code: `<dependencies>
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <version>5.12.2</version>
        <scope>test</scope>
    </dependency>
</dependencies>` },
    { t: 'p', text: 'Cada tag tem um papel: `groupId` identifica o projeto de origem (o JUnit pertence ao pacote `org.junit.jupiter`), `artifactId` é o nome da biblioteca e `version` fixa a versão exata — reprodutibilidade: a build de amanhã usa a mesma biblioteca de hoje. A tag **`scope` com valor `test`** limita a dependência ao classpath de teste: o `mvn test` a enxerga, o `mvn package` não a embala. É assim que a biblioteca de teste fica disponível quando você precisa e invisível quando o sistema roda.' },
    { t: 'note', kind: 'info', title: 'JUnit 5, a linha 6.x e a mesma API', text: 'No Maven puro, como acima, a linha é `org.junit.jupiter:junit-jupiter:5.12.2`. Quando você chegar ao módulo 4, o **Spring Boot 4.1 gerencia a linha 6.x** do JUnit (ela entra automaticamente pelo `spring-boot-starter-test`) — e a API `org.junit.jupiter.api` é **a mesma**: mesmas anotações `@Test` e `@DisplayName`, mesmas asserções, mesmo `assertThrows`. Ou seja, nada do que você aprende aqui muda depois; quem passa a controlar a versão no `pom.xml` é o Spring Boot.' },

    { t: 'h2', text: 'Executando os testes' },
    { t: 'p', text: 'Com o JUnit no `pom.xml` e os testes em `src/test/java`, a execução é um comando. O Maven compila o código de produção e o de testes e, em seguida, o plugin de testes (`Surefire`) procura todas as classes com métodos `@Test` e os roda um a um.' },
    { t: 'code', lang: 'bash', caption: 'Comandos de execução de testes', code: `# roda todos os testes do projeto
mvn test

# roda apenas uma classe de teste
mvn test -Dtest=ControleEstoqueTest

# pelo wrapper incluso no projeto (nao exige Maven instalado)
./mvnw test` },
    { t: 'p', text: 'O primeiro comando é o do dia a dia: ao final, o Maven informa quantos testes rodaram e o resultado da build — `BUILD SUCCESS` quando todos estão verdes e `BUILD FAILURE` quando qualquer teste vermelho derruba a execução, listando cada teste que falhou e por quê. O `-Dtest=ControleEstoqueTest` restringe a execução a uma classe, útil quando você está mexendo em uma área só. Na IDE, o caminho é mais curto ainda: o **símbolo de execução na margem esquerda** (ao lado do método ou da classe) roda o teste selecionado e mostra o resultado em painel — a maioria das pessoas alterna entre os dois modos ao longo do dia.' },

    { t: 'h2', text: 'Interpretando uma falha' },
    { t: 'p', text: 'Quando uma asserção não confere, o JUnit interrompe o método ali mesmo e registra a falha com três informações preciosas: **qual teste** (classe + método + `@DisplayName`), **qual asserção** (o número da linha) e **os valores** — no formato `expected: <valorEsperado> but was: <valorObtido>`. Se a linha for `assertTrue`, a mensagem adicional que você passou aparece junto; se for `assertThrows` e a exceção **não** vier, o relatório diz que nada foi lançado. Ler esses três elementos resolve a maior parte dos problemas sem nem abrir depurador.' },
    { t: 'p', text: 'Um teste também falha por motivo "de infra": classe não encontrada, erro de compilação em `src/test/java`, dependência faltando no `pom.xml`. A dica é começar sempre pela **primeira** falha listada — os erros seguintes costumam ser consequência dela. E lembre: um teste que não roda nenhum `assert` **passa automaticamente**, por mais errado que esteja o comportamento — as asserções são o que transforma um método qualquer em teste de verdade.' },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você aprende o **ciclo de vida** dos testes: por que cada teste começa com estado novo, o que fazem `@BeforeEach` e `@AfterEach` e como evitar suítes que só passam em uma ordem específica.' },
  ],

  commonMistakes: [
    { title: 'Importar a anotação do pacote errado', text: 'Escrever `import org.junit.Test;` (JUnit 4) ou `@Teste` em projeto que só tem o JUnit 5 é erro de compilação: a anotação correta é `org.junit.jupiter.api.Test`. Se o compilador acusa "cannot find symbol symbol: class Test", confira o import antes de procurar outros problemas.' },
    { title: 'Achar que sem asserção o teste verifica algo', text: 'Um método com `@Test` que só executa código e não chama nenhuma asserção **sempre passa**, mesmo quando o resultado está errado — ele virou apenas um programa que roda. Toda suíte precisa fechar cada cenário com `assertEquals`, `assertTrue`, `assertFalse` ou `assertThrows` dizendo o que se espera.' },
    { title: 'Comparar double sem tolerância', text: '`assertEquals(0.3, 0.1 + 0.2)` falha porque a aritmética de ponto flutuante devolve `0.30000000000000004`. Use a sobrecarga com margem: `assertEquals(0.3, valor, 0.0001)`. O mesmo vale para preços e médias do catálogo — comparação exata em `double` é a origem de testes "quebram sem motivo".' },
    { title: 'Colocar regra de negócio dentro do teste', text: 'Reproduzir no teste a mesma fórmula que o código de produção usa (por exemplo, recalcular o total com outra soma) duplica a lógica e pode repetir o mesmo bug nos dois lugares, dando falsa confiança. O teste deve declarar o resultado **esperado com valor concreto** (1280.0) e deixar o código de produção fazer o cálculo.' },
    { title: 'Depender de banco, arquivo ou rede no primeiro teste', text: 'Um teste que precisa de servidor de banco ou arquivo em disco fica lento, falha em máquina diferente e não roda no CI. Comece com dados **em memória** — `new ControleEstoque()`, `new ArrayList<>()` — como nos exemplos desta aula; quando a dependência for inevitável, os mocks da aula 14 entram em cena.' },
  ],

  bestPractices: [
    { title: 'Nomeie o teste no padrão deveria...', text: 'Métodos como `deveriaRecusarSkuDesconhecido` viram documentação executável: leem-se na lista de falhas sem abrir o código. Complete com `@DisplayName` em português para o relatório — os dois custam uma linha e valem horas de depuração.' },
    { title: 'Um método de teste, um comportamento', text: 'Cenários diferentes merecem métodos diferentes: entrada acumulando, saida sem saldo e status inválido são três testes, não um com três asserções. Assim a falha aponta exatamente o comportamento que quebrou e você pode corrigir um sem tocar nos outros.' },
    { title: 'Monte os dados dentro do próprio teste', text: 'Crie o `ControleEstoque`, os produtos e as entradas no método do teste, sem depender de estado deixado por outro. Testes que montam tudo o que usam são independentes, podem rodar em qualquer ordem e até em paralelo — é o pré-requisito da aula seguinte.' },
    { title: 'Rode os testes antes de considerar a tarefa pronta', text: 'O hábito profissional é deixar `mvn test` verde a cada alteração: o custo de corrigir no mesmo minuto é uma fração do custo de descobrir depois. Em equipe, essa verificação passa a rodar automaticamente a cada push — e uma suíte frágil ali atrasa todo mundo.' },
    { title: 'Use a mensagem da asserção para explicar o cenário', text: 'Em `assertTrue(condicao, "estoque zerado nao permite saida")`, a mensagem diz o que estava sendo provado quando o número não bate. Ela aparece direto no relatório de falha e elimina a pergunta "o que este teste estava tentando fazer?".' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Teste automatizado é código que **verifica comportamento** e roda sozinho: monta o cenário, chama o método e fecha com asserção.',
      'No JUnit 5, o teste é uma classe comum com métodos anotados com **`@Test`** (`org.junit.jupiter.api.Test`), sem `main`.',
      'Padrão de nome: `deveria...` + **`@DisplayName`** descrevendo o cenário em português.',
      'Asserções principais: `assertEquals`, `assertTrue`, `assertFalse`, `assertNull`, `assertNotNull` e **`assertThrows`** para exceção esperada.',
      'Em `double`, compare com **tolerância**: `assertEquals(esperado, obtido, 0.0001)`.',
      'Os testes moram em **`src/test/java`**, espelhando o pacote de `src/main/java`; o `pom.xml` declara `org.junit.jupiter:junit-jupiter:5.12.2` com `scope` de teste.',
      'O Spring Boot 4.1, no módulo 4, gerencia a **linha 6.x** do JUnit — a API `org.junit.jupiter.api` é a mesma de aqui.',
      'Execute com **`mvn test`** (ou pela IDE); falha de asserção para o método na hora e reporta `expected: <...> but was: <...>`.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Os testes desta aula montam os dados no próprio método. Na aula seguinte você conhece **`@BeforeEach` e `@AfterEach`** — o mecanismo que prepara e limpa o cenário de cada teste e acaba com suítes que dependem da ordem de execução.' },
  ],

  exercises: [
    {
      id: 'm3l12e1',
      type: 'mc',
      question: 'Qual anotação marca um método como teste no JUnit 5?',
      options: ['`@Test` de `org.junit.jupiter.api`', '`@TestMethod`', '`@TestCase`', '`@RunTest`'],
      answer: 0,
      explanation: 'No JUnit 5 (Jupiter) o marcador é **`@Test`**, importado de `org.junit.jupiter.api.Test` — o JUnit descobre os métodos anotados por reflexão e os executa. `@TestMethod`, `@TestCase` e `@RunTest` não existem na biblioteca; nomes parecidos com o de outras ferramentas (como `@Test` do JUnit 4 em `org.junit`) só confundem quem copia o import errado.',
    },
    {
      id: 'm3l12e2',
      type: 'code',
      question: 'Considere o método de teste abaixo. O que acontece quando o JUnit o executa?',
      code: '@Test\nvoid deveriaEsgotarOSaldo() {\n    ControleEstoque estoque = new ControleEstoque();\n    estoque.darEntrada("SKU-100", 5);\n\n    assertTrue(estoque.darSaida("SKU-100", 7));\n}',
      lang: 'java',
      options: [
        'O teste falha: darSaida devolve false e a asserção interrompe o método ali',
        'O teste passa, porque darSaida devolve false sem lançar exceção',
        'Erro de compilacao: assertTrue exige uma String como primeiro argumento',
        'O teste retorna false para quem o executou',
      ],
      answer: 0,
      explanation: 'Com 5 unidades em estoque, `darSaida("SKU-100", 7)` devolve `false` (não há saldo suficiente) — e `assertTrue(false)` lança a exceção de falha do JUnit, marcando o teste como vermelho e **pulando qualquer linha seguinte**. Não há erro de compilação: a segunda posição de `assertTrue` é uma mensagem opcional. E método de teste não "devolve false": o resultado é a passagem ou a falha registrada pelo JUnit.',
    },
    {
      id: 'm3l12e3',
      type: 'tf',
      question: 'Os testes automatizados ficam em `src/test/java` e enxergam as classes de `src/main/java` sem que ninguém precise copiar o código para a árvore de teste.',
      answer: true,
      explanation: 'O projeto Maven mantém duas árvores separadas, mas o classpath de teste **inclui** as classes compiladas de `src/main/java`: por isso `ControleEstoqueTest` instancia `ControleEstoque` direto, sem duplicar a classe. Essa é a vantagem do espelhamento de pacotes — os testes enxergam até membros de pacote sem visibilidade `public` — e também o motivo de a árvore de teste ser descartada ao empacotar a aplicação.',
    },
    {
      id: 'm3l12e4',
      type: 'short',
      question: 'Por que um método marcado com `@Test` precisa de uma asserção para ser considerado um teste útil?',
      keywords: [
        ['assercao', 'asserção', 'assert'],
        ['passa', 'falha', 'esperado'],
        ['metodo', 'método', 'teste'],
      ],
      answerText: 'Sem asserção, o método só executa código e o JUnit o aprova automaticamente, mesmo que o resultado esteja errado: ele não compara nada com nada. A asserção é quem compara o resultado obtido com o esperado e, em caso de diferença, lança a exceção que o JUnit reporta como falha do teste, apontando a linha e os valores esperado e obtido.',
      explanation: 'O JUnit não adivinha o que é correto: ele executa o método e só considera falha quando **uma exceção** aparece — e é a asserção quem lança essa exceção na divergência. Por isso método sem asserção é um falso positivo perigoso: passa sempre, dá confiança indevida e esconde o bug. Já com asserções, a falha traz o diagnóstico completo (`expected` × `obtido`, na linha exata) e a passagem significa que o comportamento esperado foi de fato observado.',
    },
    {
      id: 'm3l12e5',
      type: 'code',
      question: 'Qual alternativa descreve corretamente o comportamento deste teste?',
      code: '@Test\nvoid deveriaRejeitarStatusInexistente() {\n    assertThrows(IllegalArgumentException.class,\n            () -> StatusProduto.valueOf("INEXISTENTE"));\n}',
      lang: 'java',
      options: [
        'O teste passa, porque valueOf lança IllegalArgumentException para nome desconhecido',
        'O teste falha, porque lançar exceção dentro da lambda é erro',
        'Erro de compilacao: assertThrows nao aceita lambda',
        'O teste passa porque @Test captura a exceção automaticamente antes da asserção',
      ],
      answer: 0,
      explanation: '`assertThrows` recebe o **tipo esperado** e um bloco de código (`Executable` — por isso a lambda `() -> ...` é permitida): ele executa, **espera** a exceção e passa se o tipo casar. `StatusProduto.valueOf("INEXISTENTE")` lança `IllegalArgumentException` (aula 5), então o teste é aprovado. Não é `@Test` quem captura exceção — se você chamasse `valueOf` direto, sem `assertThrows`, a exceção escaparia e o teste **falharia**.',
    },
  ],

  challenge: {
    id: 'm3l12c1',
    title: 'Primeira suíte de testes do estoque',
    fileName: 'ControleEstoqueTest.java',
    prompt: 'Escreva a primeira suíte de testes do sistema, no arquivo `ControleEstoqueTest.java`, usando JUnit 5. A classe `ControleEstoque` (com `darEntrada(sku, quantidade)` e `darSaida(sku, quantidade)` devolvendo `boolean`) e o enum `StatusProduto` (ATIVO, ESGOTADO, DESCONTINUADO) já existem no código de produção. Crie pelo menos **cinco** métodos com `@Test`, todos no padrão `deveria...` e todos com `@DisplayName` em português, cobrindo: (1) entradas acumulam no mesmo SKU; (2) `darSaida` maior que o saldo devolve `false` e a saída exata devolve `true`; (3) saída em SKU nunca cadastrado devolve `false`; (4) com o saldo zerado, nova saída devolve `false`; (5) `StatusProduto.valueOf` lança `IllegalArgumentException` para nome inexistente, verificado com `assertThrows`. Monte o estoque novo dentro de cada método, use apenas as asserções do JUnit e não use `System.out` para verificar resultados.',
    starterCode: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

// Classes de produção disponíveis no projeto:
//   ControleEstoque: darEntrada(String, int), darSaida(String, int) -> boolean
//   StatusProduto:   ATIVO, ESGOTADO, DESCONTINUADO

class ControleEstoqueTest {

    // 1. deveriaAcumularEntradas - duas entradas no mesmo SKU somam

    // 2. deveriaRecusarSaidaMaiorQueSaldo - false e depois true

    // 3. deveriaRecusarSkuDesconhecido - false para SKU inexistente

    // 4. deveriaZerarSkuSemSaldo - esgota e recusa a seguinte

    // 5. deveriaRejeitarStatusDesconhecido - assertThrows(IllegalArgumentException.class, ...)
}`,
    criteria: [
      'A classe declara cinco ou mais métodos, cada um com `@Test` e `@DisplayName` em português, e nomes no padrão `deveria...`',
      'O teste de acumulação faz duas chamadas de `darEntrada` no mesmo SKU e prova o saldo somado com `assertTrue`/`assertFalse`',
      'Ao menos um teste usa `assertFalse` para recusar saída maior que o saldo e `assertTrue` para a saída exata, no mesmo método ou em métodos separados',
      'Existe um teste de SKU nunca cadastrado que verifica `false` com `assertFalse`, sem tocar nos demais cenários',
      'O teste de status usa `assertThrows(IllegalArgumentException.class, () -> StatusProduto.valueOf(...))` com nome de status inexistente',
      'Cada método cria o próprio `ControleEstoque` (sem campo compartilhado) e nenhum resultado é verificado com `System.out`',
    ],
    modelSolution: [
      { t: 'p', text: 'A suíte abaixo mantém cada teste **autocontido**: o estoque nasce dentro do método, os valores esperados são concretos e todas as verificações são asserções. Repare que os cinco cenários cobrem as regras de negócio do `ControleEstoque` (acúmulo, saldo insuficiente, SKU inexistente, zeramento) e o contrato de erro do `enum`.' },
      { t: 'code', lang: 'java', caption: 'ControleEstoqueTest.java', code: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueTest {

    @Test
    @DisplayName("deveria acumular entradas no mesmo SKU")
    void deveriaAcumularEntradas() {
        ControleEstoque estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 10);
        estoque.darEntrada("SKU-100", 5);

        // 15 unidades no total: a saida de 15 zera o estoque
        assertTrue(estoque.darSaida("SKU-100", 15));
    }

    @Test
    @DisplayName("deveria recusar saida maior que o saldo")
    void deveriaRecusarSaidaMaiorQueSaldo() {
        ControleEstoque estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 5);

        assertFalse(estoque.darSaida("SKU-100", 6), "nao ha saldo para 6");
        assertTrue(estoque.darSaida("SKU-100", 5), "a saida exata deve passar");
    }

    @Test
    @DisplayName("deveria recusar saida de SKU nunca cadastrado")
    void deveriaRecusarSkuDesconhecido() {
        ControleEstoque estoque = new ControleEstoque();

        assertFalse(estoque.darSaida("SKU-999", 1));
    }

    @Test
    @DisplayName("deveria zerar o SKU quando o saldo acabar")
    void deveriaZerarSkuSemSaldo() {
        ControleEstoque estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 3);

        assertTrue(estoque.darSaida("SKU-100", 3));
        assertFalse(estoque.darSaida("SKU-100", 1), "SKU zerado nao permite saida");
    }

    @Test
    @DisplayName("deveria lancar IllegalArgumentException para status inexistente")
    void deveriaRejeitarStatusDesconhecido() {
        assertThrows(IllegalArgumentException.class,
                () -> StatusProduto.valueOf("INEXISTENTE"));
    }
}` },
      { t: 'p', text: 'Note o padrão repetido nos cinco métodos: **arranjo** (criar o estoque e entrar com mercadoria), **ação** (chamar `darSaida` ou `valueOf`) e **asserção** (`assertTrue`/`assertFalse`/`assertThrows`). As mensagens opcionais (`"nao ha saldo para 6"`) apareceriam na falha, explicando o cenário sem abrir o código. Como nenhum teste depende do outro — cada um monta o próprio estoque — a suíte roda em qualquer ordem e um teste isolado continua verde: exatamente a propriedade que a aula seguinte transforma em regra com `@BeforeEach`.' },
    ],
  },
}
