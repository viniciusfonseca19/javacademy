export default {
  id: 'm3l13',
  moduleId: 'm3',
  number: 13,
  title: 'Ciclo de vida dos testes: @BeforeEach e @AfterEach',
  durationMinutes: 22,

  objectives: [
    'Explicar o isolamento padrão entre métodos de teste no JUnit 5',
    'Usar @BeforeEach e @AfterEach para preparar e limpar o cenário de cada teste',
    'Usar @BeforeAll e @AfterAll em métodos estáticos para trabalho feito uma única vez',
    'Detectar testes que dependem da ordem de execução e eliminá-los',
    'Montar um fixture reutilizável para o ControleEstoque sem acoplar os testes',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução aos testes automatizados com JUnit 5"',
    'Escrever métodos com @Test e asserções assertEquals, assertTrue e assertFalse',
    'Conhecer a classe ControleEstoque da aula "Map e HashMap: pares chave-valor"',
    'Saber o que significa atributo estático, conforme a aula "static e final" do módulo 2',
  ],

  intro: [
    { t: 'p', text: 'Existe um tipo de suíte pior do que a suíte sem testes: aquela que **passa hoje e falha amanhã sem ninguém ter mexido no código**. A causa clássica é estado escondido — um estoque compartilhado entre testes, uma propriedade do sistema que ficou configurada, um arquivo que um teste criou e esqueceu de apagar. O resultado é um teste que só funciona em certa ordem, ou só quando roda sozinho, e que perde a confiança da equipe.' },
    { t: 'p', text: 'O JUnit 5 resolve a maior parte do problema **por padrão**: para cada método `@Test`, ele cria uma **instância nova** da classe de teste, então campos de instância começam sempre limpos. Sobra o cenário — os dados que todo teste precisa — e a limpeza do que foge para fora do teste. É para isso que existem os **ganchos do ciclo de vida**: `@BeforeEach` (antes de cada teste), `@AfterEach` (depois de cada teste), `@BeforeAll` e `@AfterAll` (uma vez por classe).' },
    { t: 'p', text: 'Nesta aula você vai entender o isolamento que o JUnit garante, montar um **fixture** reutilizável para o `ControleEstoque`, aprender quando o `@AfterEach` é obrigatório na prática, conhecer os métodos estáticos `@BeforeAll`/`@AfterAll` e, principalmente, caçar o teste que depende da ordem de execução — o defeito silencioso que mais atrapalha suítes em crescimento.' },
    { t: 'note', kind: 'warn', title: 'O sinal mais perigoso', text: 'Se um teste falha quando você roda **só ele**, mas passa quando roda a suíte inteira (ou o contrário), você está diante de dependência de ordem ou de estado compartilhado. Nenhum defeito de teste é mais confuso — e é exatamente o que esta aula ensina a eliminar.' },
  ],

  theory: [
    { t: 'h2', text: 'Como o JUnit executa uma suíte' },
    { t: 'p', text: 'O ciclo de vida padrão do JUnit 5 é **por método**: para cada `@Test`, o JUnit instancia a classe de teste **do zero**, chama os ganchos `@BeforeEach`, executa o teste, chama os `@AfterEach` e **descarta a instância**. Consequência prática: campos de instância não sobrevivem de um teste para outro — o que um teste guardar em `estoque` simplesmente não existe para o teste seguinte.' },
    { t: 'code', lang: 'java', caption: 'ControleEstoqueCompartilhadoTest.java (teste frágil)', code: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueCompartilhadoTest {

    private static final ControleEstoque ESTOQUE = new ControleEstoque();

    @Test
    @DisplayName("deveria recusar saida quando ninguem fez entrada")
    void deveriaRecusarSaidaSemEntrada() {
        assertFalse(ESTOQUE.darSaida("SKU-200", 1));
    }

    @Test
    @DisplayName("deveria permitir saida depois da entrada")
    void deveriaPermitirSaidaAposEntrada() {
        ESTOQUE.darEntrada("SKU-200", 10);
        assertTrue(ESTOQUE.darSaida("SKU-200", 1));
    }
}` },
    { t: 'p', text: 'Este arquivo é a **anti-reaça** que a aula existe para combater. A linha `private static final ControleEstoque ESTOQUE = new ControleEstoque();` cria **um único** estoque para a classe inteira: como `static` pertence à classe, todos os métodos de teste enxergam a mesma instância — o isolamento por método não ajuda, porque o campo não é da instância. Agora observe a dependência: `deveriaRecusarSaidaSemEntrada` só passa se o SKU-200 está vazio; mas `deveriaPermitirSaidaAposEntrada` **deixa saldo para trás** (entra 10, tira 1). Se esse segundo roda primeiro, o primeiro encontra 9 unidades, `darSaida` devolve `true` e o `assertFalse` falha com `expected: <false> but was: <true>`. Rodado isolado, o teste que falharia passa — e ninguém entende por que a suíte inteira é diferente.' },
    { t: 'note', kind: 'warn', title: 'A ordem não é garantida', text: 'O JUnit **não** promete ordem de execução entre métodos de teste, e ela pode variar entre versões, IDEs e máquinas. Escrever código que pressupõe "o teste A roda antes do B" é apostar em uma regra que não existe: hoje funciona, amanhã (ou no CI de outra pessoa) quebra.' },

    { t: 'h2', text: 'Isolamento e fixture com @BeforeEach' },
    { t: 'p', text: 'A correção tem duas partes. Primeira: o estado do teste vira **campo de instância** (sem `static`), então cada teste recebe o seu. Segunda: a montagem repetida sai do corpo dos métodos e vai para o **`@BeforeEach`**, que o JUnit chama **antes de cada teste**. O conjunto de dados preparado assim tem nome próprio: **fixture** — o cenário mínimo e igual sobre o qual cada teste roda.' },
    { t: 'code', lang: 'java', caption: 'ControleEstoqueTest.java', code: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueTest {

    private ControleEstoque estoque;

    @BeforeEach
    void prepararEstoque() {
        estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 10);
    }

    @Test
    @DisplayName("deveria esgotar o saldo montado no fixture")
    void deveriaEsgotarOSaldo() {
        assertTrue(estoque.darSaida("SKU-100", 10));
        assertFalse(estoque.darSaida("SKU-100", 1));
    }

    @Test
    @DisplayName("deveria permitir duas saidas parciais")
    void deveriaPermitirSaidasParciais() {
        assertTrue(estoque.darSaida("SKU-100", 5));
        assertTrue(estoque.darSaida("SKU-100", 5));
    }
}` },
    { t: 'p', text: 'Leia a mecânica: a linha `private ControleEstoque estoque;` é um campo **de instância** — a cada teste o JUnit cria uma objeto novo da classe, e esse campo nasce `null`. Em seguida `prepararEstoque()` roda e faz duas coisas: `new ControleEstoque()` (estoque limpo) e `estoque.darEntrada("SKU-100", 10)` (fixture com 10 unidades). O primeiro teste gasta as 10 de uma vez e confirma que não sobra nada; o segundo faz duas saídas de 5 — e **ambos passam em qualquer ordem**, porque cada um enxerga um estoque recém-criado. Sem o `@BeforeEach`, o par `new` + `darEntrada` estaria duplicado nos dois métodos: quando você mudasse o cenário para 15 unidades, teria que lembrar de corrigir em todo lugar.' },
    { t: 'note', kind: 'tip', title: 'O que entra no fixture', text: 'Coloque no `@BeforeEach` apenas o que **quase todo teste** precisa: o objeto sob teste e os dados básicos. Cenário especial (outro SKU, preço negativo, quantidade extra) fica no próprio método do teste — fixture gigante esconde o que cada teste realmente está verificando.' },

    { t: 'h2', text: '@AfterEach: limpando o que o teste sujou' },
    { t: 'p', text: 'Objetos em memória não precisam de limpeza (o garanta-lixo cuida), mas o teste também pode tocar **estado que existe fora dele**: propriedades do sistema, registros estáticos, arquivos, conexões. Se ninguém desfizer, o sujo vaza para os próximos testes — e para outras classes da suíte. O **`@AfterEach`** roda **depois de cada teste**, com ou sem falha, e é o lugar de desfazer.' },
    { t: 'code', lang: 'java', caption: 'ControleEstoqueTest.java', code: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueTest {

    private ControleEstoque estoque;

    @BeforeEach
    void prepararEstoque() {
        estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 10);
    }

    @AfterEach
    void restaurarConfiguracao() {
        System.clearProperty("catalogo.modo");
    }

    @Test
    @DisplayName("deveria esgotar o saldo montado no fixture")
    void deveriaEsgotarOSaldoDoFixture() {
        System.setProperty("catalogo.modo", "teste");

        assertTrue(estoque.darSaida("SKU-100", 10));
        assertFalse(estoque.darSaida("SKU-100", 1));
    }

    @Test
    @DisplayName("deveria receber estoque novo e ambiente limpo")
    void deveriaReceberEstoqueNovoEAmbienteLimpo() {
        assertNull(System.getProperty("catalogo.modo"));
        assertTrue(estoque.darSaida("SKU-100", 10));
    }
}` },
    { t: 'p', text: 'Aqui o `@AfterEach` tem alvo concreto. `System.setProperty("catalogo.modo", "teste")` grava uma configuração **global da JVM** dentro do primeiro teste — algo que foge do controle do `estoque` e sobreviveria ao método. O gancho `restaurarConfiguracao()` chama `System.clearProperty("catalogo.modo")` e desfaz a sujeira **entre um teste e outro**. A prova está no segundo teste: `assertNull(System.getProperty("catalogo.modo"))` só passa porque a propriedade foi limpa depois do teste anterior — se o `@AfterEach` sumisse da classe, esse teste falharia com `expected: <null> but was: <teste>`. Note que a mesma suíte tem os dois ganchos trabalhando: `@BeforeEach` **prepara** (estoque novo com 10 unidades), `@AfterEach` **restaura** (propriedade do sistema no valor original).' },
    { t: 'note', kind: 'info', title: 'O que pertence ao @AfterEach', text: 'Fechar recursos abertos (leitores, escritores, conexões), limpar propriedades do sistema, zerar registros estáticos e apagar arquivos criados pelo teste. Dados montados só em memória, como o `ControleEstoque` do fixture, **não** precisam de nada aqui: a instância é descartada junto com a instância do teste.' },

    { t: 'h2', text: '@BeforeAll e @AfterAll: trabalho uma única vez' },
    { t: 'p', text: 'Nem tudo precisa ser refeito a cada método. Quando a montagem é **cara** (carregar uma base grande, preparar um arquivo) ou os dados são **imutáveis** (uma amostra de referência), o JUnit executa um gancho **uma vez por classe**: o **`@BeforeAll`** antes do primeiro teste e o **`@AfterAll`** depois do último. No ciclo de vida padrão, esses métodos precisam ser **`static`** — eles rodam antes de existir qualquer instância da classe de teste.' },
    { t: 'code', lang: 'java', caption: 'EstatisticasCatalogoTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class EstatisticasCatalogoTest {

    private static List<Produto> amostra;

    @BeforeAll
    static void carregarAmostra() {
        amostra = new ArrayList<>();
        amostra.add(new Produto("SKU-100", "Teclado mecanico", 250.0));
        amostra.add(new Produto("SKU-200", "Mouse wireless", 80.0));
        amostra.add(new Produto("SKU-300", "Monitor 24", 950.0));
    }

    @AfterAll
    static void liberarAmostra() {
        amostra = null;
    }

    @Test
    @DisplayName("deveria ter tres itens na amostra compartilhada")
    void deveriaTerTresItens() {
        assertEquals(3, amostra.size());
    }

    @Test
    @DisplayName("deveria ordenar a amostra do mais barato ao mais caro")
    void deveriaOrdenarPorPreco() {
        List<Produto> ordenados = amostra.stream()
                .sorted(Comparator.comparing(Produto::getPreco))
                .collect(Collectors.toList());

        assertEquals("Mouse wireless", ordenados.get(0).getNome());
        assertEquals("Monitor 24", ordenados.get(2).getNome());
    }
}` },
    { t: 'p', text: 'Decodifique o uso compartilhado. O campo `private static List<Produto> amostra;` pertence à **classe** — é o tipo certo aqui, porque `carregarAmostra()` é `static` e roda uma vez só, antes de qualquer teste. O `@BeforeAll` monta a lista com três produtos; os dois testes a **leem** (`amostra.size()`, a ordenação por preço) e nenhum a modifica. Por fim `@AfterAll` faz `amostra = null`, liberando a referência quando a classe termina. Repare na regra de ouro dos dados compartilhados: **somente leitura** — se um teste alterasse a amostra, o seguinte herdaria a alteração e a dependência de ordem voltaria pela porta dos fundos.' },
    { t: 'note', kind: 'info', title: 'A exceção: @TestInstance', text: 'A exigência de `static` vem do ciclo de vida **padrão** (um objeto novo por método). Com a anotação `@TestInstance(TestInstance.Lifecycle.PER_CLASS)` na classe, o JUnit passa a criar **um único** objeto para toda a suíte — e aí `@BeforeAll`/`@AfterAll` podem ser normais, sem `static`. Para os nossos exemplos, mantenha o padrão: é o que você encontrará em projetos reais.' },

    { t: 'h2', text: 'Os quatro ganchos em uma página' },
    { t: 'p', text: 'Combinados, os ganchos descrevem o desenho completo de uma suíte. A ordem dentro de uma classe é sempre esta: `@BeforeAll` (uma vez) → para **cada** teste: `@BeforeEach` → método `@Test` → `@AfterEach` → ao final, `@AfterAll` (uma vez).' },
    { t: 'table', headers: ['Gancho', 'Quando executa', 'Precisa ser estático?', 'Uso típico'], rows: [
      ['`@BeforeAll`', 'Uma vez, antes de todos os testes da classe', 'Sim (no ciclo padrão)', 'Carregar dados imutáveis compartilhados'],
      ['`@BeforeEach`', 'Antes de **cada** método `@Test`', 'Não', 'Montar o fixture: objeto sob teste e dados básicos'],
      ['`@AfterEach`', 'Depois de **cada** método `@Test`', 'Não', 'Limpar propriedades, recursos e registros que o teste sujou'],
      ['`@AfterAll`', 'Uma vez, depois do último teste', 'Sim (no ciclo padrão)', 'Liberar recursos caros abertos no `@BeforeAll`'],
    ] },
    { t: 'p', text: 'Leia a tabela como um contrato de responsabilidade: **preparação e limpeza por teste** ficam nos ganchos de instância (`@BeforeEach`/`@AfterEach`), **carga pesada e liberação** ficam nos ganchos estáticos (`@BeforeAll`/`@AfterAll`). Se você se pegar copiando três linhas de montagem em todo método de teste, é sinal de que elas pertencem ao `@BeforeEach`; se um estado global está contaminando testes de outras classes, é sinal de que falta um `@AfterEach`.' },

    { t: 'h2', text: 'Regras que evitam teste frágil' },
    { t: 'p', text: 'O isolamento não é só convenção: é o que permite rodar a suíte inteira, rodar um teste sozinho, rodar em outra ordem ou em paralelo e receber **sempre o mesmo resultado**. Cinco regras cobrem quase todos os incidentes reais:' },
    { t: 'ul', items: [
      '**Estado do teste é campo de instância**, nunca `static` — `static` é compartilhamento garantido entre métodos.',
      'Nenhum teste pode **depender do resultado de outro**: cada um monta o próprio cenário e asserta o que viu.',
      'Dados compartilhados (`@BeforeAll`) são tratados como **somente leitura**; se um teste precisa alterar, copie antes.',
      'Todo estado **fora do objeto de teste** (propriedade, arquivo, registro estático) é restaurado no `@AfterEach`.',
      'Rode a suíte **e** os testes individuais: um teste que só passa de um jeito está denunciando violação das regras acima.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com os testes isolados e o fixture montado, a próxima conquista é testar **sem depender de coisas externas**: na aula 14 você conhece o Mockito e aprende a trocar banco, arquivo ou serviço por um objeto controlado pelo próprio teste.' },
  ],

  commonMistakes: [
    { title: 'Declarar o estado do teste como static', text: 'Um campo `static` na classe de teste é a mesma instância para todos os métodos: o que um teste guardar, o outro herda, e a suíte passa a depender da ordem de execução. O sintoma é o teste que falha sozinho mas passa em conjunto. Use campo de instância (`private ControleEstoque estoque;`) e deixe o `@BeforeEach` recriá-lo a cada teste.' },
    { title: 'Depender da ordem de execução dos testes', text: 'Escrever "o teste B aproveita o que o teste A deixou" aposta numa garantia que o JUnit não dá — a ordem pode mudar com versão, IDE ou execução em paralelo. O corretivo é tornar cada teste completo: montar o próprio cenário, verificar tudo o que precisa e não assumir nada do que outros testes fazem.' },
    { title: 'Repetir a montagem do cenário em todo método', text: 'Copiar `new ControleEstoque()` + `darEntrada(...)` em cada teste funciona, mas transforma o cenário em uma manutenção em N lugares: mudou a regra, você corrige N cópias — e esquece uma. Mova a montagem comum para o `@BeforeEach`; o que for específico de um caso fica no próprio teste.' },
    { title: 'Esquecer de limpar estado global', text: 'Se o teste grava `System.setProperty`, altera um registro estático ou cria arquivo e não desfaz, o sujo fica para os próximos testes e para outras classes — falhas que aparecem longe da causa. Tudo que é **fora do objeto de teste** merece um `@AfterEach` que restaure o valor original.' },
    { title: 'Modificar o dado compartilhado do @BeforeAll', text: 'Dados carregados uma vez para toda a classe são bons **somente para leitura**. Se um teste adiciona, remove ou reordena essa lista, o teste seguinte herda a alteração e o comportamento vira função da ordem — exatamente o defeito que o isolamento existe para evitar. Precisa alterar? Copie para uma lista própria dentro do teste.' },
  ],

  bestPractices: [
    { title: 'Monte o fixture mínimo no @BeforeEach', text: 'Prepare apenas o que quase todos os testes usam — o objeto sob teste e os dados básicos, como o estoque com 10 unidades do SKU-100. Cenários excepcionais (SKU inexistente, saldo negativo) você constrói no método do teste: fixture enxuto deixa o que cada teste verifica à vista.' },
    { title: 'Trate dados compartilhados como somente leitura', text: 'O que nasce no `@BeforeAll` deve ser lido, não alterado. Se um teste precisa de uma variação, copie para uma estrutura própria antes de mexer — assim o resultado não depende de quem rodou antes nem da ordem da suíte.' },
    { title: 'Restaurue exatamente o que o teste sujou', text: 'O `@AfterEach` espelha o `@BeforeEach`: o que foi configurado lá (propriedade, recurso, registro) volta ao valor original aqui. Limpar **mais** que isso esconde bugs; limpar **menos** deixa contaminação para a suíte inteira.' },
    { title: 'Faça cada teste independente e completo', text: 'Todo teste deve passar sozinho, em qualquer ordem e quantas vezes rodar. Essa propriedade é o que permite rodar a suíte no CI, executar um teste repetidamente durante a depuração e até paralelizar a execução sem medo.' },
    { title: 'Prefira estado de instância a singletons no teste', text: 'Campo de instância + `@BeforeEach` mantém o cenário explícito e visível para quem lê a classe. Um "estoque global" do teste (campo estático) esconde o acoplamento entre métodos e só revela o problema quando a suíte inteira falha de um jeito estranho.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'No ciclo **padrão** do JUnit 5, cada `@Test` ganha uma **instância nova** da classe de teste: campos de instância não vazam entre testes.',
      '**`@BeforeEach`** roda antes de **cada** teste e é onde se monta o **fixture** (objeto sob teste + dados básicos).',
      '**`@AfterEach`** roda depois de **cada** teste (com ou sem falha) e desfaz o que ficou **fora** do objeto: propriedades, recursos, registros estáticos.',
      '**`@BeforeAll`** e **`@AfterAll`** rodam **uma vez por classe** e, no ciclo padrão, precisam ser **`static`** — use-os para carga pesada e dados imutáveis.',
      'Dados compartilhados são **somente leitura**: um teste que os altera cria dependência da ordem de execução.',
      'Campo `static` na classe de teste = estado compartilhado = suíte que só passa em certa ordem — o defeito mais caro de manter.',
      'A ordem dos ganchos: `@BeforeAll` → (`@BeforeEach` → `@Test` → `@AfterEach`) × N → `@AfterAll`.',
      'Um teste que falha sozinho mas passa no conjunto (ou o contrário) denuncia isolamento quebrado: corrija o estado, não a ordem.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 14, o Mockito entra em cena: você aprenderá a substituir colaboradores pesados por **mocks** programados pelo teste, com `mock()`, `when(...).thenReturn(...)` e `verify(...)`.' },
  ],

  exercises: [
    {
      id: 'm3l13e1',
      type: 'mc',
      question: 'Em que ordem o JUnit executa um `@BeforeEach` e o método anotado com `@Test`?',
      options: ['O `@BeforeEach` roda primeiro, e depois o método de teste', 'Os dois rodam no mesmo instante, na mesma linha', 'O método de teste roda primeiro, e depois o `@BeforeEach`', 'O `@BeforeEach` roda apenas quando o teste falha'],
      answer: 0,
      explanation: 'O `@BeforeEach` é um gancho que o JUnit chama **imediatamente antes** de cada método `@Test`: primeiro prepara o cenário, depois executa o teste — e, se existir, o `@AfterEach` fecha o ciclo. Nenhum dos ganchos é condicional à falha: `@BeforeEach` e `@AfterEach` executam **sempre**, tanto no teste verde quanto no vermelho (é por isso que a limpeza funciona também quando o teste dá errado).',
    },
    {
      id: 'm3l13e2',
      type: 'code',
      question: 'Os dois métodos de teste abaixo rodam em qualquer ordem. Qual é o resultado da suíte?',
      code: 'class ControleEstoqueTest {\n    private ControleEstoque estoque = new ControleEstoque();\n\n    @BeforeEach\n    void preparar() {\n        estoque.darEntrada("SKU-100", 10);\n    }\n\n    @Test\n    void primeiroTeste() {\n        assertTrue(estoque.darSaida("SKU-100", 10));\n    }\n\n    @Test\n    void segundoTeste() {\n        assertTrue(estoque.darSaida("SKU-100", 10));\n    }\n}',
      lang: 'java',
      options: [
        'Os dois passam, porque cada teste recebe instância nova e o @BeforeEach repõe as 10 unidades',
        'Os dois falham, porque o saldo só é adicionado uma vez na classe',
        'O segundo falha se o primeiro roda antes, porque o saldo já foi gasto',
        'Erro de compilacao: campo com inicializador nao pode ser usado com @BeforeEach',
      ],
      answer: 0,
      explanation: 'O campo `estoque` é de **instância**: para cada `@Test` o JUnit cria um objeto novo da classe de teste, então o `new ControleEstoque()` do inicializador executa outra vez e o `@BeforeEach` adiciona 10 unidades **naquele** estoque. Os testes não se enxergam, e ambos esgotam exatamente as 10 unidades — a ordem é irrelevante. Não há conflito entre inicializador de campo e `@BeforeEach` (ambos rodam por instância), nem falta de saldo: a reposição acontece antes de cada teste.',
    },
    {
      id: 'm3l13e3',
      type: 'tf',
      question: 'No ciclo de vida padrão do JUnit 5, os métodos anotados com `@BeforeAll` e `@AfterAll` precisam ser estáticos.',
      answer: true,
      explanation: 'Esses ganchos executam **uma vez por classe**, antes do primeiro teste e depois do último — momento em que **não existe instância** da classe de teste (a instância nasce a cada `@Test`, no ciclo padrão). Por isso eles são `static` e trabalham com campos `static`. A exceção é a classe marcada com `@TestInstance(TestInstance.Lifecycle.PER_CLASS)`, que mantém uma única instância e permite ganchos sem `static` — fora isso, o padrão exige a palavra-chave.',
    },
    {
      id: 'm3l13e4',
      type: 'short',
      question: 'Explique por que dois testes que dependem um do outro são um problema, mesmo quando a suíte inteira passa.',
      keywords: [
        ['ordem', 'sequencia', 'sequência'],
        ['fragil', 'frágil', 'quebra', 'falha'],
        ['isolad', 'independen'],
      ],
      answerText: 'Quando um teste depende do estado ou do resultado deixado por outro, a aprovação da suíte só vale para a ordem em que os testes rodaram hoje: mudar a ordem de execução, rodar um teste sozinho ou repeti-lo pode quebrar a verificação. O certo é cada teste montar o próprio cenário com @BeforeEach e ser independente dos demais, para rodar em qualquer ordem, sozinho ou repetidamente, sempre com o mesmo resultado.',
      explanation: 'O ponto é que **aprovação condicionada à ordem não é garantia**: o JUnit não promete sequência entre métodos, e ela pode mudar entre execuções, máquinas e versões. Um teste que só passa depois de outro esconde o acoplamento — e o dia em que a ordem mudar (ou você precisar rodar só aquele teste para depurar), a falha aparece longe da causa. Independência (fixture próprio por teste, sem estado compartilhado mutável) transforma a suíte em algo previsível e executável de qualquer forma.',
    },
    {
      id: 'm3l13e5',
      type: 'code',
      question: 'Mesmo com o `@BeforeEach`, este código continua com um problema de isolamento. Qual?',
      code: 'class EstoqueTest {\n    private static final ControleEstoque ESTOQUE = new ControleEstoque();\n\n    @BeforeEach\n    void preparar() {\n        ESTOQUE.darEntrada("SKU-100", 10);\n    }\n\n    @Test\n    void testeA() {\n        assertTrue(ESTOQUE.darSaida("SKU-100", 5));\n    }\n\n    @Test\n    void testeB() {\n        assertTrue(ESTOQUE.darSaida("SKU-100", 10));\n        assertFalse(ESTOQUE.darSaida("SKU-100", 1), "nao deveria sobrar saldo");\n    }\n}',
      lang: 'java',
      options: [
        'O campo é static: todos os testes compartilham o mesmo estoque e o saldo acumula entre eles',
        'O @BeforeEach precisa ser estático para preencher um campo estático',
        'O JUnit ignora @BeforeEach quando o campo é private',
        'Erro de compilacao: darEntrada so pode ser chamado dentro de um metodo @Test',
      ],
      answer: 0,
      explanation: '`@BeforeEach` executa antes de cada teste, mas o campo `ESTOQUE` é **`static`**: existe um único estoque para a classe inteira. Se `testeA` roda primeiro, ele gasta 5 e deixa 5 para trás; no `testeB`, o `@BeforeEach` soma mais 10 e o estoque tem 15 — o `assertFalse` depois de tirar 10 encontra saldo sobrando e falha. A montagem repetida **não corrige** estado compartilhado. As demais alternativas são falsas: `@BeforeEach` funciona perfeitamente sem ser estático (inclusive preenchendo campo estático), a visibilidade `private` não interfere na anotação, e chamar métodos da classe sob teste dentro do gancho é exatamente o padrão.',
    },
  ],

  challenge: {
    id: 'm3l13c1',
    title: 'Suíte isolada do controle de estoque',
    fileName: 'ControleEstoqueIsoladoTest.java',
    prompt: 'Transforme a suíte do estoque em uma suíte **à prova de ordem**, no arquivo `ControleEstoqueIsoladoTest.java`. A classe `ControleEstoque` (`darEntrada(sku, quantidade)` e `darSaida(sku, quantidade)` → `boolean`) já existe no código de produção. Requisitos: (1) declare o estoque como **campo de instância** (nada de `static`) e monte o fixture no `@BeforeEach`: estoque novo com entrada de 10 unidades no SKU-100; (2) declare um `@AfterEach` que limpe a propriedade do sistema `catalogo.modo` com `System.clearProperty`; (3) escreva pelo menos **três** métodos `@Test` com `@DisplayName`, independentes entre si: um que grave `System.setProperty("catalogo.modo", "teste")` e esgote as 10 unidades com asserções, um que confirme `assertNull(System.getProperty("catalogo.modo"))` (prova de que a limpeza rodou entre os testes) e ainda esgote o saldo do fixture, e um que recuse saída de um SKU fora do fixture; (4) nenhum teste pode depender de outro nem de ordem de execução — a suíte deve passar rodando qualquer método sozinho.',
    starterCode: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

// Classe de produção disponível:
//   ControleEstoque: darEntrada(String, int), darSaida(String, int) -> boolean

class ControleEstoqueIsoladoTest {

    // 1. Campo de instância para o estoque (sem static)

    // 2. @BeforeEach: novo estoque + darEntrada("SKU-100", 10)

    // 3. @AfterEach: System.clearProperty("catalogo.modo")

    // 4. Teste que usa System.setProperty e esgota as 10 unidades

    // 5. Teste que asserta a propriedade nula e ainda esgota o fixture

    // 6. Teste que recusa saida de SKU fora do fixture
}`,
    criteria: [
      'O estoque é um campo de instância da classe de teste (sem `static`) e é recriado no `@BeforeEach` com entrada de 10 unidades no SKU-100',
      'Existe um `@AfterEach` chamando `System.clearProperty("catalogo.modo")` para restaurar a propriedade do sistema entre os testes',
      'Ao menos três métodos `@Test` com `@DisplayName` existem, e um deles grava `System.setProperty("catalogo.modo", "teste")` antes de esgotar o saldo',
      'Um teste usa `assertNull(System.getProperty("catalogo.modo"))` para provar que a limpeza anterior rodou',
      'Um teste verifica com `assertFalse` que saída em SKU fora do fixture (nunca cadastrado) é recusada',
      'Nenhum teste lê ou depende do estado deixado por outro: todos passam quando executados isoladamente, em qualquer ordem',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução usa os dois ganchos com papéis claros: o `@BeforeEach` garante **estoque novo e igual** para cada teste, e o `@AfterEach` **restaura a propriedade do sistema** que o primeiro teste altera. Os três métodos são independentes — qualquer um roda sozinho, na ordem que for, com o mesmo resultado.' },
      { t: 'code', lang: 'java', caption: 'ControleEstoqueIsoladoTest.java', code: `import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueIsoladoTest {

    private ControleEstoque estoque;

    @BeforeEach
    void montarEstoque() {
        estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 10);
    }

    @AfterEach
    void restaurarAmbiente() {
        System.clearProperty("catalogo.modo");
    }

    @Test
    @DisplayName("deveria abrir cada teste com as 10 unidades do fixture")
    void deveriaAbrirComDezUnidades() {
        System.setProperty("catalogo.modo", "teste");

        assertTrue(estoque.darSaida("SKU-100", 10));
        assertFalse(estoque.darSaida("SKU-100", 1), "SKU zerado nao permite saida");
    }

    @Test
    @DisplayName("deveria receber estoque novo e ambiente limpo")
    void deveriaReceberEstoqueNovoEAmbienteLimpo() {
        assertNull(System.getProperty("catalogo.modo"));
        assertTrue(estoque.darSaida("SKU-100", 10));
    }

    @Test
    @DisplayName("deveria recusar saida de SKU fora do fixture")
    void deveriaRecusarSkuForaDoFixture() {
        assertFalse(estoque.darSaida("SKU-200", 1));
        assertTrue(estoque.darSaida("SKU-100", 4));
    }
}` },
      { t: 'p', text: 'Conforme os três testes executam: o primeiro **suja** a propriedade `catalogo.modo` e gasta as 10 unidades; o `@AfterEach` limpa a propriedade em seguida; o segundo, que roda em qualquer posição da suíte, encontra `null` (prova da limpeza) e um fixture **novo** com 10 unidades — se o isolamento quebrasse, ele falharia aqui. O terceiro confirma que SKU-200 nunca existiu no estoque e que o SKU-100 segue com saldo. Note o que **não** aparece: nenhum campo `static`, nenhuma leitura do estado de outro teste e nenhuma suposição sobre ordem — as três propriedades que fazem a suíte passar rodada de qualquer jeito.' },
    ],
  },
}
