export default {
  id: 'm3l14',
  moduleId: 'm3',
  number: 14,
  title: 'Mockito: mocks, when/thenReturn e verify',
  durationMinutes: 28,

  objectives: [
    'Explicar por que um teste de unidade não deve depender de banco, arquivo ou rede',
    'Criar um dublê com mock() e programar respostas com when(...).thenReturn(...)',
    'Conferir interações do teste com verify(), times(1) e never()',
    'Configurar a suíte com @ExtendWith(MockitoExtension.class) e o campo @Mock',
    'Distinguir stubbing de verificação e escolher entre mock e objeto real',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução aos testes automatizados com JUnit 5"',
    'Ter concluído a aula "Ciclo de vida dos testes: @BeforeEach e @AfterEach"',
    'Conhecer a classe Repositorio<T> da aula "Generics: segurança de tipos em tempo de compilação"',
    'Usar a exceção ProdutoNaoEncontradoException criada na aula "Exceções personalizadas e hierarquia de erros"',
    'Ter escrito pipelines com filter e collect na aula "Stream API: filter, map e collect"',
  ],

  intro: [
    { t: 'p', text: 'Imagine o teste do `CatalogoProdutos` que precisa de um banco de dados para rodar: servidor no ar, esquema criado, dados de semente carregados. O teste fica lento, falha em máquina diferente e, quando fica vermelho, você não sabe se o bug está no seu código ou no ambiente. É exatamente o aviso que a aula 12 deixou em seus erros comuns — e desta vez você vai ver a solução.' },
    { t: 'p', text: 'O **Mockito** resolve trocando o colaborador pesado por um **dublê programável**: um objeto da mesma classe (ou interface) criado pelo próprio teste, cujos métodos **devolvem respostas montadas por você** e cujas **chamadas ficam registradas** para conferência depois. O teste passa a rodar em milissegundos, sem servidor nenhum, com o resultado sempre igual.' },
    { t: 'p', text: 'Esta aula cobre os três verbos que resolvem 90% do uso diário: **`mock()`**, que cria o dublê; **`when(...).thenReturn(...)`**, que programa a resposta de um método; e **`verify(...)`**, que confere se a chamada aconteceu (e quantas vezes). Você ainda verá como ligar tudo à suíte com `@ExtendWith(MockitoExtension.class)`, a diferença entre **programar** e **conferir**, e quando um mock não é a melhor escolha.' },
    { t: 'note', kind: 'info', title: 'Versões desta aula', text: 'A dependência usada aqui é **`org.mockito:mockito-core:5.15.2`**, com `scope` de teste, ao lado do JUnit `org.junit.jupiter:junit-jupiter:5.12.2` que você já usa. A API cobre exatamente `mock()`, `when().thenReturn()` e `verify()`. Nada de framework nesta aula: o Mockito roda puro, dentro do seu projeto Maven.' },
  ],

  theory: [
    { t: 'h2', text: 'O colaborador que não pode entrar no teste' },
    { t: 'p', text: 'Todo sistema tem partes que o teste de unidade não quer por perto: banco de dados, arquivos em disco, chamadas de rede, serviços de terceiros. Testar com o objeto real impõe três custos — **ambiente** (a máquina precisa ter tudo configurado), **velocidade** (abrir conexão leva milissegundos que viram segundos em massa) e **estado** (o que um teste gravou aparece para o próximo). Um teste assim deixa de ser unidade e vira teste de integração sem ninguém decidir isso.' },
    { t: 'p', text: 'A alternativa é **simular o colaborador**. Um *mock* é um objeto fabricado em tempo de execução que tem a mesma forma da classe real (mesmos métodos), mas cujo comportamento é **ditado pelo teste**: você diz o que ele devolve em cada método, e ele **anota tudo o que foi chamado**. A lógica de negócio continua sendo exercitada de verdade na classe sob teste; só a parte externa é encenada — como um dublê de cinema que faz o papel do rei sem ser o rei.' },
    { t: 'h2', text: 'A classe sob teste: dependência recebida, não criada' },
    { t: 'p', text: 'Mock não nasce do nada: é preciso poder **trocar** o colaborador. A regra é antiga e simples — quem precisa de um repositório o **recebe no construtor**, em vez de criar com `new` dentro do método. Abaixo, a versão do `CatalogoProdutos` que passa a depender de um `Repositorio<Produto>` (o repositório genérico da aula 4, que ganhou o método `todos()` devolvendo `List<T>`).' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutos.java', code: `import java.util.List;

public class CatalogoProdutos {
    private final Repositorio<Produto> repositorio;

    public CatalogoProdutos(Repositorio<Produto> repositorio) {
        this.repositorio = repositorio;
    }

    public void cadastrar(Produto produto) {
        repositorio.adicionar(produto);
    }

    public int total() {
        return repositorio.total();
    }

    public Produto buscarPorSku(String sku) {
        for (Produto produto : repositorio.todos()) {
            if (produto.getSku().equals(sku)) {
                return produto;
            }
        }
        throw new ProdutoNaoEncontradoException(sku);
    }

    public List<Produto> buscarPorNome(String trecho) {
        return repositorio.todos().stream()
                .filter(produto -> produto.getNome().contains(trecho))
                .toList();
    }
}` },
    { t: 'p', text: 'Leia as linhas que importam. A linha 5, `private final Repositorio<Produto> repositorio;`, guarda o colaborador como **campo**; a linha 8, `this.repositorio = repositorio;`, recebe a referência no construtor — é essa porta de entrada que o teste vai usar para passar um mock no lugar do repositório de verdade. Em `buscarPorSku`, o laço da linha 18 percorre `repositorio.todos()` e a linha 24 lança `ProdutoNaoEncontradoException` quando o SKU não aparece. Já `buscarPorNome` monta um pipeline `filter` + `toList()` (aula 10) sobre a mesma fonte. Repare no que **não** existe aqui: nenhuma chamada `new Repositorio<>()` escondida — quem instancia é o chamador.' },
    { t: 'h2', text: 'mock(): criando o dublê' },
    { t: 'p', text: 'Antes do primeiro teste, o `pom.xml` precisa da biblioteca. O bloco abaixo junta o JUnit que você já usa com o Mockito desta aula, ambos limitados ao classpath de teste pela tag `scope`.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (fragmento de dependências de teste)', code: `<dependencies>
    <!-- JUnit 5: mesma dependencia das aulas 12 e 13 -->
    <dependency>
        <groupId>org.junit.jupiter</groupId>
        <artifactId>junit-jupiter</artifactId>
        <version>5.12.2</version>
        <scope>test</scope>
    </dependency>

    <!-- Mockito: os mocks desta aula -->
    <dependency>
        <groupId>org.mockito</groupId>
        <artifactId>mockito-core</artifactId>
        <version>5.15.2</version>
        <scope>test</scope>
    </dependency>
</dependencies>` },
    { t: 'p', text: 'As linhas 11 a 15 são a novidade: `groupId` é `org.mockito`, `artifactId` é `mockito-core` e a `version` fixada é **5.15.2** — a mesma que todo mundo do curso usa, para que seu `pom.xml` seja reprodutível. As duas dependências têm `scope` de teste, então o `mvn test` as enxerga e o `mvn package` não embala nenhuma delas na aplicação. Com o Mockito no projeto, o primeiro teste já pode criar o dublê.' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutosTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.Test;

class CatalogoProdutosTest {

    @Test
    void deveriaDevolverOCadastroQuandoORepositorioTemOProduto() {
        @SuppressWarnings("unchecked")
        Repositorio<Produto> repositorio = mock(Repositorio.class);
        Produto teclado = new Produto("SKU-100", "Teclado mecanico", 250.0);
        when(repositorio.todos()).thenReturn(List.of(teclado));

        CatalogoProdutos catalogo = new CatalogoProdutos(repositorio);
        Produto achado = catalogo.buscarPorSku("SKU-100");

        assertEquals("SKU-100", achado.getSku());
    }
}` },
    { t: 'p', text: 'Decodifique o teste. A linha `Repositorio<Produto> repositorio = mock(Repositorio.class);` pede ao Mockito um novo `Repositorio` **sem executar nenhum construtor real** — por isso a anotação `@SuppressWarnings("unchecked")` na linha acima: `mock(Repositorio.class)` devolve o tipo cru (`raw`) e o javac avisaria sobre a atribuição para `Repositorio<Produto>`. A linha `when(repositorio.todos()).thenReturn(List.of(teclado));` é o **stubbing**: "quando alguém chamar `todos()`, devolva esta lista". Em seguida `new CatalogoProdutos(repositorio)` injeta o dublê na classe sob teste, `buscarPorSku("SKU-100")` executa o laço de verdade sobre a lista programada e o `assertEquals` fecha o cenário. Nenhum repositório real foi criado, gravado ou lido.' },
    { t: 'note', kind: 'warn', title: 'O que devolve um mock sem programação', text: 'Método que você **não** programou não falha: devolve o valor padrão do Mockito — `null` para objetos, `0` para números, `false` para booleano, **lista vazia** para `List` e `Optional.empty` para `Optional`. É por isso que o teste sem `when()` costuma falhar depois, com `ProdutoNaoEncontradoException` ou `NullPointerException`, em vez de acusar logo "falta stubbing": leia a primeira exceção do relatório como pista de que a resposta não foi programada.' },
    { t: 'h2', text: 'verify(): contando as chamadas' },
    { t: 'p', text: 'Programar a resposta é metade do trabalho. A outra metade é **conferir o que aconteceu**: o `verify(...)` é a asserção da *interação* — ele falha se o método não foi chamado, foi chamado outra quantidade de vezes, ou não deveria ter sido chamado. Ele roda **depois** da ação do teste, com o mock acumulando o histórico da execução.' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutosVerificacaoTest.java', code: `import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class CatalogoProdutosVerificacaoTest {

    @Test
    @DisplayName("deveria consultar o repositorio uma unica vez por busca")
    void deveriaConsultarUmaVez() {
        @SuppressWarnings("unchecked")
        Repositorio<Produto> repositorio = mock(Repositorio.class);
        when(repositorio.todos()).thenReturn(
                List.of(new Produto("SKU-100", "Teclado mecanico", 250.0)));

        CatalogoProdutos catalogo = new CatalogoProdutos(repositorio);
        catalogo.buscarPorSku("SKU-100");

        verify(repositorio, times(1)).todos();
    }

    @Test
    @DisplayName("deveria falhar sem gravar nada quando o SKU nao existe")
    void deveriaFalharSemGravar() {
        @SuppressWarnings("unchecked")
        Repositorio<Produto> repositorio = mock(Repositorio.class);
        when(repositorio.todos()).thenReturn(List.of());

        CatalogoProdutos catalogo = new CatalogoProdutos(repositorio);

        assertThrows(ProdutoNaoEncontradoException.class,
                () -> catalogo.buscarPorSku("SKU-999"));
        verify(repositorio, never()).adicionar(any(Produto.class));
    }
}` },
    { t: 'p', text: 'Olhe as duas verificações. Na linha `verify(repositorio, times(1)).todos();`, o `times(1)` exige **exatamente uma** chamada a `todos()` — o que faz sentido, porque `buscarPorSku` consulta a lista uma única vez (escrever `verify(repositorio).todos();` significa o mesmo: `times(1)` é o padrão implícito). No segundo teste, a linha `assertThrows(ProdutoNaoEncontradoException.class, ...)` cobre o caminho do SKU inexistente e, logo abaixo, `verify(repositorio, never()).adicionar(any(Produto.class))` prova que a busca **não gravou nada** no repositório: `never()` falha se `adicionar` for chamado ao menos uma vez, e `any(Produto.class)` aceita qualquer produto caso a chamada aconteça. Repare na ordem: primeiro a ação (`buscarPorSku`), depois a conferência.' },
    { t: 'h2', text: '@ExtendWith(MockitoExtension.class): o mock declarado' },
    { t: 'p', text: 'Criar o mock com `mock(...)` dentro de cada método funciona, mas repete a linha em todo teste. A extensão do Mockito para o JUnit 5 faz o trabalho de montagem: anote a classe com **`@ExtendWith(MockitoExtension.class)`** e declare campos com **`@Mock`** — antes de cada teste, o JUnit entrega esses campos já preenchidos, e o seu `@BeforeEach` só monta a classe sob teste. É a combinação natural com o ciclo de vida que você viu na aula 13.' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutosMockTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CatalogoProdutosMockTest {

    @Mock
    private Repositorio<Produto> repositorio;

    private CatalogoProdutos catalogo;

    @BeforeEach
    void configurar() {
        catalogo = new CatalogoProdutos(repositorio);
    }

    @Test
    @DisplayName("deveria devolver o produto cujo SKU foi pedido")
    void deveriaDevolverOProdutoPedido() {
        when(repositorio.todos()).thenReturn(
                List.of(new Produto("SKU-100", "Teclado mecanico", 250.0)));

        Produto achado = catalogo.buscarPorSku("SKU-100");

        assertEquals("SKU-100", achado.getSku());
        verify(repositorio).todos();
    }
}` },
    { t: 'p', text: 'Três linhas concentram a configuração. Na classe, `@ExtendWith(MockitoExtension.class)` ativa a extensão `org.mockito.junit.jupiter.MockitoExtension` para **todos** os métodos daquele teste. No campo, `@Mock private Repositorio<Produto> repositorio;` declara o dublê **tipado** — sem `raw type`, logo sem `@SuppressWarnings` — e o Mockito o instancia antes de cada teste, junto com a instância nova da classe. No `@BeforeEach`, a linha `catalogo = new CatalogoProdutos(repositorio);` recebe o mock já pronto, e o método de teste só se preocupa em programar (`when`) e conferir (`verify`). Como o campo é recriado a cada teste pelo JUnit, os mocks não vazam entre métodos — o isolamento da aula 13 vale para eles também.' },
    { t: 'h2', text: 'Stubbing ou verificação? As duas metades do teste' },
    { t: 'p', text: 'Todo teste com mock tem duas funções distintas, e confundir as duas é o erro mais caro desta aula. O **stubbing** (`when(...).thenReturn(...)`) **prepara o cenário**: diz o que o colaborador vai devolver quando chamado — ele responde "se acontecer isto, responda aquilo". A **verificação** (`verify(...)`) **avalia o comportamento**: confirma se a chamada de fato ocorreu, quantas vezes ou se nunca ocorreu. Programar não garante nada sobre o passado, e conferir não prepara nada para o futuro.' },
    { t: 'table', headers: ['Comando', 'Pergunta que ele responde', 'Exemplo no catálogo'], rows: [
      ['`mock(Repositorio.class)`', 'Quem é o dublê deste colaborador?', '`mock(Repositorio.class)` cria o repositório falso'],
      ['`when(...).thenReturn(...)`', 'O que o mock devolve quando chamado?', '`when(repositorio.todos()).thenReturn(List.of(teclado))`'],
      ['`verify(mock).metodo()`', 'O método foi chamado exatamente uma vez?', '`verify(repositorio).adicionar(teclado)` (padrão `times(1)`)'],
      ['`verify(mock, times(n))`', 'Foi chamado n vezes?', '`verify(repositorio, times(1)).todos()`'],
      ['`verify(mock, never())`', 'O método não pode ter sido chamado?', '`verify(repositorio, never()).adicionar(any())`'],
    ] },
    { t: 'p', text: 'Use a tabela como consulta rápida: a coluna do meio diz qual é a pergunta de cada verbo, e a da direita mostra a forma concreta no nosso domínio. Note que `when` trabalha com o **retorno** e `verify` trabalha com a **chamada** — por isso um mesmo método pode aparecer nos dois lugares sem conflito: um define o que ele devolve, o outro conta quantas vezes foi invocado.' },
    { t: 'h2', text: 'Mock ou objeto real? Nem tudo pede dublê' },
    { t: 'p', text: 'Mockito é ferramenta para **colaborador**, não para qualquer objeto. Objetos de valor e ajudantes simples são melhores reais: um `Produto` não tem efeito colateral, não é lento e não depende de ambiente — substituí-lo por mock só torna o teste mais verboso e mais frágil (se o construtor mudar, os mocks quebram junto). O critério é direto: o colaborador pesa, tem estado externo ou tem efeito colateral? Sim → mock. Não → objeto real com `new`.' },
    { t: 'table', headers: ['Cenário de teste', 'Escolha', 'Por quê'], rows: [
      ['Repositório que no futuro será banco de dados', '`mock(Repositorio.class)`', 'O teste de unidade não pode depender de servidor nem de estado salvo'],
      ['`ControleEstoque` em memória, usado como dado do cenário', 'Objeto real (`new ControleEstoque()`)', 'Rápido, sem ambiente e com poucas linhas: o fixture da aula 13 já faz isso'],
      ['`Produto`, `Usuario` (dados puros, sem comportamento de efeito)', 'Objeto real', 'São valores do cenário; mockar campos imutáveis não testa nada a mais'],
      ['Colaborador com regra própria (uma classe de cálculo)', 'Objeto real, com teste próprio', 'A regra merece ser testada na classe dela, não encenada em outro teste'],
    ] },
    { t: 'note', kind: 'tip', title: 'A régua em uma frase', text: 'Mocke o que está **fora** do teste (repositório, arquivo, rede) e use objetos reais para o que está **dentro** dele (dados e ajudantes puros). Se você se pegar mockando a classe que está sendo testada ou programando um stubbing que nenhum caminho usa, volte uma casa: o teste está medindo a ferramenta, não o código.' },
  ],

  commonMistakes: [
    { title: 'Tratar when() como se fosse uma verificação', text: 'Escrever `when(repositorio.todos()).thenReturn(...)` e achar que isso **prova** que `todos()` foi chamado é trocar as duas metades do teste: o `when` apenas programa a resposta futura do mock. Se a classe sob teste nunca chamar `todos()`, o stubbing fica quieto e o teste pode passar sem sentido. Para provar a chamada, use `verify(repositorio).todos();` depois da ação.' },
    { title: 'Rodar o teste sem programar o mock', text: 'Criar o mock e pular o `when()` faz o mock devolver os valores padrão (`null`, `0`, lista vazia) — e a falha aparece longe da causa, como `NullPointerException` no laço ou `ProdutoNaoEncontradoException` inesperada. Quando o relatório apontar exceção de domínio num caminho que deveria existir, confira primeiro se o `when(...).thenReturn(...)` daquele método foi escrito.' },
    { title: 'Chamar verify antes da ação', text: 'Colocar `verify(repositorio).adicionar(...)` logo após o `mock()` e antes do `catalogo.cadastrar(...)` falha sempre, com a mensagem *Wanted but not invoked*: o histórico do mock ainda está vazio. A ordem do teste é fixa — montar (stubbing), agir (chamar a classe sob teste) e só então conferir (verify).' },
    { title: 'Mockar o próprio objeto sob teste', text: 'Criar `mock(CatalogoProdutos.class)` para testar `CatalogoProdutos` anula o teste: o mock não executa o seu laço nem as suas streams, então você estaria conferindo o seu próprio stubbing. O mock substitui **colaboradores**; a classe sob teste é sempre a implementação real, montada com `new` e recebendo os mocks no construtor.' },
    { title: 'Deixar stubbing que nenhum caminho usa', text: 'Com `@ExtendWith(MockitoExtension.class)`, a suíte roda em modo estrito: um `when()` que o teste não aproveita derruba a execução com `UnnecessaryStubbingException`. O remédio é programar apenas o caminho que aquele método de teste exercita — stubbing em excesso não deixa o teste mais forte, só mais amarrado a detalhes que talvez mudem.' },
  ],

  bestPractices: [
    { title: 'Receba o colaborador pelo construtor', text: 'Deixe `CatalogoProdutos` com `this.repositorio = repositorio;` e nada de `new Repositorio<>()` dentro dos métodos. Essa única disciplina é o que permite entregar um mock no teste e, mais adiante, trocar a implementação sem mexer em quem consome — o mesmo princípio de contrato que você aplicou no módulo 2.' },
    { title: 'Programe somente o caminho do teste', text: 'Cada método de teste deve declarar os `when()` que o seu cenário realmente usa: se `buscarPorSku` só lê `todos()`, não há por que programar `total()`. Stubbing enxuto evita o erro de execução estrita e mantém visível qual interação o teste está interessado em observar.' },
    { title: 'Separe asserção de valor e verificação de chamada', text: 'Use `assertEquals`/`assertThrows` para o **resultado** (`achado.getSku()`) e `verify` para o **comportamento** (`repositorio.todos()` uma vez, `adicionar` nunca). Misturar os dois na mesma linha torna a falha ambígua: o relatório não dirá se o valor errado ou a chamada errada causou o problema.' },
    { title: 'Descreva a interação no nome do teste', text: 'Métodos como `deveriaConsultarUmaVez` e `deveriaFalharSemGravar` contam qual interação está sob julgamento; complementados pelo `@DisplayName`, dizem ao colega — e a você daqui a semanas — se a falha é de leitura ou de gravação, antes mesmo de abrir o código.' },
    { title: 'Guarde a régua mock versus real', text: 'Antes de escrever `mock(...)`, pergunte se o objeto tem efeito colateral, depende de ambiente ou será lento no futuro (repositório, arquivo, rede). Dados puros e ajudantes simples ficam reais: testes com mocks demais são mais rápidos de escrever e muito mais caros de manter.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**`mock(Classe.class)`** cria o dublê: mesmo formato da classe real, sem executar construtor nem lógica nenhuma.',
      '**`when(mock.metodo()).thenReturn(valor)`** é o **stubbing**: programa a resposta que o mock devolve quando o método for chamado.',
      '**`verify(mock).metodo()`** confirma **uma** chamada (padrão `times(1)`); **`verify(mock, times(n))`** conta n chamadas; **`verify(mock, never())`** garante que nada foi chamado.',
      'Sem programação, o mock devolve o padrão: `null`, `0`, `false`, **lista vazia**, `Optional.empty` — a falha aparece depois, não no `mock()`.',
      '**`@ExtendWith(MockitoExtension.class)`** + campo **`@Mock`** entregam os mocks prontos antes de cada teste, combinando com o `@BeforeEach` da aula 13.',
      'Ordem fixa do teste: **programar** (stubbing) → **agir** (classe sob teste) → **conferir** (`verify` ou asserção de valor).',
      'Mocke o que está **fora** do teste (repositório, arquivo, rede); objetos de valor e ajudantes puros ficam **reais**.',
      'Dependência no `pom.xml`: `org.mockito:mockito-core:5.15.2` com `scope` de teste, ao lado do `org.junit.jupiter:junit-jupiter:5.12.2`.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'O projeto do módulo 3 é o primeiro a **exigir** testes automatizados: suíte JUnit 5 com `@BeforeEach` e ao menos um teste de Mockito cobrindo `mock()`, `when().thenReturn()` e `verify()`. Os três verbos desta aula são exatamente o que a avaliação vai procurar.' },
  ],

  exercises: [
    {
      id: 'm3l14e1',
      type: 'mc',
      question: 'Em um teste, o que faz a linha `when(repositorio.todos()).thenReturn(List.of(teclado));`?',
      options: [
        'Programa o mock: quando `todos()` for chamado, ele devolve a lista contendo o teclado',
        'Executa o `todos()` do repositório real e guarda o resultado obtido',
        'Verifica se o método `todos()` foi chamado exatamente uma vez durante o teste',
        'Cria um repositório em memória e cadastra o teclado nele',
      ],
      answer: 0,
      explanation: 'O par `when(...).thenReturn(...)` é o **stubbing**: ele define a resposta que o mock devolve quando o método programado for invocado — daí o teste de busca encontrar o teclado sem nenhum repositório real. Não há execução de lógica externa (não existe repositório de verdade na linha) e não há conferência de chamada: contar chamadas é papel do `verify(...)`. Criar repositório em memória seria usar o objeto real, exatamente a alternativa ao mock.',
    },
    {
      id: 'm3l14e2',
      type: 'code',
      question: 'Nenhum `when()` foi escrito neste teste. O que acontece quando o JUnit o executa?',
      code: '@Test\nvoid deveriaEncontrarOSku() {\n    @SuppressWarnings("unchecked")\n    Repositorio<Produto> repositorio = mock(Repositorio.class);\n    CatalogoProdutos catalogo = new CatalogoProdutos(repositorio);\n\n    Produto achado = catalogo.buscarPorSku("SKU-100");\n\n    assertEquals("SKU-100", achado.getSku());\n}',
      lang: 'java',
      options: [
        'O teste falha: com a lista vazia devolvida pelo mock, buscarPorSku lança ProdutoNaoEncontradoException',
        'O teste passa, porque o mock cria um Produto automaticamente a partir do SKU informado',
        'Erro de compilacao: mock(Repositorio.class) so pode ser usado acompanhado de when',
        'O teste falha com NullPointerException, porque todos() devolve null em vez de lista vazia',
      ],
      answer: 0,
      explanation: 'Mockito não adivinha produtos: sem stubbing, `todos()` devolve o valor padrão para o tipo — e como o retorno é `List`, o padrão é **lista vazia**, não `null`. O laço de `buscarPorSku` percorre essa lista vazia, não acha o SKU e executa a linha `throw new ProdutoNaoEncontradoException(sku)`; a exceção escapa do método de teste e o JUnit o marca como falho, antes de qualquer `assertEquals`. Não há erro de compilação: `mock()` funciona isolado, e o mock jamais fabrica objetos de domínio sozinho.',
    },
    {
      id: 'm3l14e3',
      type: 'tf',
      question: 'Se um teste chama `buscarPorSku` uma única vez e esse método consulta `repositorio.todos()` uma vez, então `verify(repositorio, times(2)).todos()` faz o teste falhar.',
      answer: true,
      explanation: 'O `times(n)` do `verify` exige **exatamente** n chamadas registradas no mock: com apenas uma chamada a `todos()` no histórico, `times(2)` reporta a divergência e o teste fica vermelho. Se a intenção fosse "ao menos duas", usaria `atLeast(2)`; se fosse "uma vez", bastaria `verify(repositorio).todos()`, pois `times(1)` é o padrão. A quantidade registrada vem da execução real do teste — é a classe sob teste quem decide o número, não o `verify`.',
    },
    {
      id: 'm3l14e4',
      type: 'short',
      question: 'Explique, em uma ou duas frases, a diferença entre programar um mock com `when(...).thenReturn(...)` e conferir uma chamada com `verify(...)`.',
      keywords: [
        ['programa', 'programar', 'stubbing', 'when'],
        ['verify', 'verifica', 'confer', 'chec'],
        ['chamada', 'interacao', 'interação', 'resposta'],
      ],
      answerText: 'O when(...).thenReturn(...) é o stubbing: define a resposta que o mock devolve quando o método for chamado, preparando o cenário do teste. Já o verify(...) é a verificação: depois da ação, confirma se a chamada ocorreu, quantas vezes ou se nunca ocorreu, atuando como asserção sobre a interação com o colaborador.',
      explanation: 'As duas operações têm papéis opostos e independentes: o stubbing olha para o **futuro** do mock (o que ele vai devolver) e nunca garante que a chamada aconteça; o `verify` olha para o **passado** (o histórico registrado) e falha se a interação esperada não aparecer — ou apareceu demais, ou não deveria ter aparecido. Um teste pode existir com apenas uma das duas (só asserção de valor com stubbing, ou só verificação), mas a confusão entre elas produz testes que passam sem provar o comportamento.',
    },
    {
      id: 'm3l14e5',
      type: 'code',
      question: 'Analise o teste abaixo. Qual comportamento a última linha confirma?',
      code: '@Test\nvoid cadastrarNaoDeveConsultarORepositorio() {\n    @SuppressWarnings("unchecked")\n    Repositorio<Produto> repositorio = mock(Repositorio.class);\n    CatalogoProdutos catalogo = new CatalogoProdutos(repositorio);\n\n    catalogo.cadastrar(new Produto("SKU-100", "Teclado mecanico", 250.0));\n\n    verify(repositorio, never()).todos();\n}',
      lang: 'java',
      options: [
        'Que cadastrar gravou o produto sem consultar a lista de produtos do repositório',
        'Que o produto foi adicionado ao repositório exatamente uma vez',
        'Que o método buscarPorSku não foi chamado durante o cadastro',
        'Que o repositório real do sistema nunca será usado em nenhum teste',
      ],
      answer: 0,
      explanation: 'O `verify(repositorio, never()).todos()` falha se `todos()` for chamado ao menos uma vez — como `cadastrar` delega apenas a gravação, o teste prova que o caminho de cadastro **não lê** a lista. Para provar a gravação seria preciso `verify(repositorio).adicionar(produto)` (padrão `times(1)`), e não `never()`. `buscarPorSku` não entra em cena neste teste, então a alternativa 2 não descreve o que foi conferido; e a alternativa 4 confunde a ferramenta (o mock) com o sistema inteiro.',
    },
  ],

  challenge: {
    id: 'm3l14c1',
    title: 'Suíte com mock do repositório',
    fileName: 'CatalogoProdutosTest.java',
    prompt: 'Escreva a suíte de testes do catálogo no arquivo `CatalogoProdutosTest.java`, usando JUnit 5 e Mockito. O `CatalogoProdutos` recebe um `Repositorio<Produto>` no construtor e oferece `cadastrar(Produto)`, `total()`, `buscarPorSku(String)` (lança `ProdutoNaoEncontradoException` quando o SKU não existe) e `buscarPorNome(String)`; o `Repositorio<T>` tem `adicionar(T)`, `todos()`, `porIndice(int)` e `total()`. Requisitos: (1) anote a classe com `@ExtendWith(MockitoExtension.class)`, declare o campo `@Mock private Repositorio<Produto> repositorio;` e monte o catálogo em um `@BeforeEach`; (2) escreva ao menos **quatro** métodos `@Test` com `@DisplayName`, cobrindo: busca por SKU existente com `when(repositorio.todos()).thenReturn(...)` e asserção de valor; busca por SKU inexistente com `assertThrows(ProdutoNaoEncontradoException.class, ...)` sobre lista vazia programada; gravação conferida com `verify(repositorio).adicionar(...)` (uma vez) após `cadastrar`; e uma busca que confirme `verify(repositorio, never()).adicionar(...)`; (3) use apenas `mock()`, `when().thenReturn()`, `verify()` com `times(1)`/`never()` e as asserções do JUnit — sem `System.out` e sem instanciar o repositório real em nenhum teste.',
    starterCode: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

// Classes de produção disponíveis no projeto:
//   CatalogoProdutos: cadastrar(Produto), total(), buscarPorSku(String), buscarPorNome(String)
//   Repositorio<T>:   adicionar(T), todos(), porIndice(int), total()
//   Produto:          new Produto("SKU-100", "Teclado mecanico", 250.0)
//   ProdutoNaoEncontradoException extends RegraDeNegocioException

@ExtendWith(MockitoExtension.class)
class CatalogoProdutosTest {

    @Mock
    private Repositorio<Produto> repositorio;

    private CatalogoProdutos catalogo;

    @BeforeEach
    void configurar() {
        // injete o mock no catálogo
    }

    // 1. deveriaDevolverOProdutoQuandoOSkuExiste - when(...).thenReturn + assertEquals

    // 2. deveriaLancarExcecaoQuandoOSkuNaoExiste - lista vazia + assertThrows

    // 3. deveriaGravarOCadastroUmaUnicaVez - cadastrar + verify(repositorio).adicionar(...)

    // 4. deveriaBuscarSemGravarNada - buscarPorSku + verify(repositorio, never()).adicionar(...)
}`,
    criteria: [
      'A classe está anotada com `@ExtendWith(MockitoExtension.class)` e declara o campo `@Mock private Repositorio<Produto> repositorio;` tipado, sem `mock(...)` manual nos métodos de teste',
      'O `@BeforeEach` cria o `CatalogoProdutos` passando o mock pelo construtor, e nenhum teste instancia `new Repositorio<>()` real',
      'Existem ao menos quatro métodos `@Test` com `@DisplayName`, e um deles usa `when(repositorio.todos()).thenReturn(List.of(...))` seguido de `assertEquals` sobre o SKU devolvido',
      'O teste de SKU inexistente programa lista vazia e usa `assertThrows(ProdutoNaoEncontradoException.class, ...)` em volta de `buscarPorSku`',
      'A gravação é conferida com `verify(repositorio).adicionar(...)` ou `verify(repositorio, times(1)).adicionar(...)`, e há um teste usando `verify(repositorio, never()).adicionar(...)`',
      'Nenhum resultado é verificado com `System.out` e nenhum teste depende do estado deixado por outro (fixtures próprios por método)',
    ],
    modelSolution: [
      { t: 'p', text: 'A suíte abaixo mantém a separação da aula: o `@Mock` entrega o dublê, o `@BeforeEach` injeta na classe sob teste, cada método programa apenas o caminho que usa e fecha com asserção de valor ou verificação de chamada. Repare que os quatro cenários são independentes — qualquer um roda sozinho, em qualquer ordem.' },
      { t: 'code', lang: 'java', caption: 'CatalogoProdutosTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class CatalogoProdutosTest {

    @Mock
    private Repositorio<Produto> repositorio;

    private CatalogoProdutos catalogo;

    @BeforeEach
    void configurar() {
        catalogo = new CatalogoProdutos(repositorio);
    }

    @Test
    @DisplayName("deveria devolver o produto quando o SKU existe")
    void deveriaDevolverOProdutoQuandoOSkuExiste() {
        when(repositorio.todos()).thenReturn(
                List.of(new Produto("SKU-100", "Teclado mecanico", 250.0)));

        Produto achado = catalogo.buscarPorSku("SKU-100");

        assertEquals("SKU-100", achado.getSku());
        assertEquals("Teclado mecanico", achado.getNome());
    }

    @Test
    @DisplayName("deveria lancar excecao quando o SKU nao existe")
    void deveriaLancarExcecaoQuandoOSkuNaoExiste() {
        when(repositorio.todos()).thenReturn(List.of());

        assertThrows(ProdutoNaoEncontradoException.class,
                () -> catalogo.buscarPorSku("SKU-999"));
    }

    @Test
    @DisplayName("deveria gravar o cadastro uma unica vez")
    void deveriaGravarOCadastroUmaUnicaVez() {
        Produto teclado = new Produto("SKU-100", "Teclado mecanico", 250.0);

        catalogo.cadastrar(teclado);

        verify(repositorio, times(1)).adicionar(teclado);
    }

    @Test
    @DisplayName("deveria buscar sem gravar nada")
    void deveriaBuscarSemGravarNada() {
        when(repositorio.todos()).thenReturn(
                List.of(new Produto("SKU-100", "Teclado mecanico", 250.0)));

        catalogo.buscarPorSku("SKU-100");

        verify(repositorio, never()).adicionar(any(Produto.class));
    }
}` },
      { t: 'p', text: 'O primeiro teste prova a **leitura** (stubbing + asserção de valor), o segundo a **falha esperada** (`assertThrows` sobre lista vazia programada), o terceiro a **escrita** (`times(1)` na gravação) e o quatro a **ausência de efeito** (`never()` em `adicionar`). Se algum falhar, leia a primeira linha do relatório: as mensagens *Wanted but not invoked* e *Actual invocations* dizem exatamente quantas chamadas o mock registrou, o que basta para localizar a linha culpada sem depurador.' },
    ],
  },
}
