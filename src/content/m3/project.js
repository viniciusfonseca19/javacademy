export default {
  id: 'p3',
  moduleId: 'm3',
  name: 'Sistema de Gestão de Produtos e Usuários',
  tagline: 'Um catálogo com estoque, usuários e uma suíte de testes em JUnit 5 e Mockito.',
  context:
    'Uma loja precisa controlar o que vende e quem opera o sistema: produtos com preço e status, estoque por SKU e usuários com perfis diferentes de acesso. Montar isso com listas soltas funciona até o primeiro bug aparecer no dia seguinte — e é aí que os testes automatizados entram. Este projeto fecha o módulo 3 reunindo collections, generics, enums, exceções de domínio, lambdas e streams em um sistema único, entregue junto com uma suíte de testes que você mesmo escreve: JUnit 5 para o comportamento das regras e Mockito para os colaboradores que o sistema não quer por perto.',
  objective:
    'Construir um sistema de catálogo e estoque em Java 21 com repositório genérico, exceções de domínio e relatórios em streams, acompanhado de testes automatizados com JUnit 5 e Mockito.',
  description: [
    { t: 'p', text: 'O **Sistema de Gestão de Produtos e Usuários** é um programa de console que mantém um catálogo de produtos, o estoque de cada SKU e a base de usuários do sistema, tudo **em memória** e tudo testado. Ele exibe um menu, lê a escolha do usuário e executa as operações de cadastro, entrada e saída de estoque, busca, relatório e remoção — e fecha com uma suíte de testes que prova que as regras de negócio continuam valendo.' },
    { t: 'ul', items: [
      '**Cadastro de produto**: SKU único, nome, preço e status inicial `ATIVO`, com recusa de SKU repetido e de preço negativo.',
      '**Estoque por SKU**: entrada soma saldo, saída desconta, quantidade não positiva é recusada e saída acima do saldo lança exceção de domínio.',
      '**Busca**: por SKU exato (lançando `ProdutoNaoEncontradoException` quando não existe) e por trecho do nome com stream.',
      '**Usuários**: e-mail único e perfil `ADMIN`, `EDITOR` ou `LEITOR` — só `ADMIN` pode remover produto do catálogo.',
      '**Relatório**: unidades em estoque, valor total em dinheiro e contagem por status, montados com Stream API.',
      '**Testes**: suíte JUnit 5 com fixture por teste e suíte Mockito programando o repositório com `when().thenReturn()` e conferindo com `verify()`.',
    ] },
    { t: 'code', lang: 'plaintext', caption: 'Sessão de exemplo no terminal', code: `$ mvn test
[INFO] Tests run: 9, Failures: 0, Errors: 0, Skipped: 0
[INFO] BUILD SUCCESS

$ java -cp target/classes com.javacademy.catalogo.Main
=== Catalogo de Produtos ===
1) Cadastrar produto
2) Entrada de estoque
3) Saida de estoque
4) Buscar por SKU
5) Relatorio
0) Sair
Opcao: 1
SKU: SKU-100
Nome: Teclado mecanico
Preco: 250.0
Produto cadastrado: SKU-100 (ATIVO)

Opcao: 2
SKU: SKU-100
Quantidade: 10
Entrada registrada: saldo atual 10

Opcao: 5
Unidades em estoque: 10
Valor em estoque: R$ 2500.00
ATIVO: 1 | ESGOTADO: 0 | DESCONTINUADO: 0

Opcao: 3
SKU: SKU-100
Quantidade: 15
Erro: saldo insuficiente para SKU-100: pediu 15, tem 10

Opcao: 0
Ate logo!` },
    { t: 'p', text: 'A sessão acima mostra o comportamento esperado em cada ponto de contato. Repare no penúltimo bloco: a tentativa de retirar 15 unidades de um saldo de 10 **não derruba o programa** — a `EstoqueInsuficienteException` é lançada dentro do serviço, capturada na fronteira do menu e convertida em mensagem de erro, e o saldo permanece intacto em 10. É o padrão que a aula "Exceções personalizadas e hierarquia de erros" ensinou: quem lança não formata mensagem, quem chama decide o que fazer.' },
    { t: 'table', headers: ['Peça do projeto', 'Aula que ensinou o conceito'], rows: [
      ['`Repositorio<T>`', 'Generics: segurança de tipos em tempo de compilação'],
      ['`StatusProduto` e `PerfilUsuario`', 'Enums: constantes com comportamento'],
      ['`RegraDeNegocioException` e herdeiras', 'Exceções personalizadas e hierarquia de erros'],
      ['Relatórios com `filter`, `map` e `reduce`', 'Stream API: filter, map e collect e Reduce, ordenação'],
      ['`ControleEstoqueTest` com `@BeforeEach`', 'Ciclo de vida dos testes: @BeforeEach e @AfterEach'],
      ['`CatalogoProdutosTest` com `@Mock`', 'Mockito: mocks, when/thenReturn e verify'],
    ] },
    { t: 'note', kind: 'info', title: 'Nota de versão', text: 'Este projeto usa a linha pura do Maven: `org.junit.jupiter:junit-jupiter:5.12.2` e `org.mockito:mockito-core:5.15.2`. Se um dia você montar o mesmo projeto com Spring Boot 4.1, o gestor de dependências do Boot passa a gerenciar a **linha 6.x** do JUnit Jupiter — a API (`org.junit.jupiter.api`) é exatamente a mesma que você usou aqui, então nenhum teste precisa ser reescrito.' },
  ],

  functionalRequirements: [
    'Cadastrar produto com SKU único, nome, preço e status inicial ATIVO, recusando SKU repetido e preço negativo',
    'Registrar entrada de estoque por SKU com quantidade positiva, somando ao saldo já existente naquele SKU',
    'Registrar saída de estoque por SKU, descontando o saldo e recusando quantidade acima do disponível com exceção de domínio',
    'Buscar produto por SKU exato, lançando ProdutoNaoEncontradoException quando o SKU não existe no catálogo',
    'Buscar produto por trecho do nome e listar produtos por status usando Stream API com filter e toList',
    'Cadastrar usuário com nome, e-mail único (comparação sem diferenciar maiúsculas) e perfil ADMIN, EDITOR ou LEITOR',
    'Permitir remoção de produto do catálogo somente quando o usuário responsável tem perfil ADMIN',
    'Gerar relatório com unidades totais em estoque, valor total em estoque e contagem de produtos por status',
    'Executar a bateria completa de testes com mvn test antes de considerar qualquer etapa concluída',
  ],

  technicalRequirements: [
    'Java 21 e Maven, com a estrutura padrão src/main/java e src/test/java e encoding UTF-8 configurado no pom.xml',
    'pom.xml com org.junit.jupiter:junit-jupiter:5.12.2, org.mockito:mockito-core:5.15.2 e org.mockito:mockito-junit-jupiter:5.15.2, todos com scope de teste',
    'Pacotes com.javacademy.catalogo.{modelo, repositorio, excecao, servico} em src/main/java e os testes no mesmo pacote sob src/test/java',
    'Classe genérica Repositorio<T> com List<T> interna e métodos adicionar(T), remover(T), todos(), porIndice(int) e total()',
    'Classe ControleEstoque baseada em Map<String, Integer>, com saldoDe(String) devolvendo 0 para SKU nunca visto',
    'Serviços CatalogoProdutos e ControleUsuarios recebendo o Repositorio correspondente no construtor, sem criar instância interna',
    'Testes JUnit 5 com @Test, @BeforeEach, @DisplayName, assertEquals e assertThrows, cada um independente dos demais',
    'Testes Mockito com @ExtendWith(MockitoExtension.class), campo @Mock, programação when().thenReturn() e verificação verify()',
  ],

  businessRules: [
    'SKU é a chave do catálogo: cadastrar produto com SKU já existente lança RegraDeNegocioException com a mensagem do conflito',
    'Nome e SKU não podem ficar vazios e preço não pode ser negativo; a validação acontece no construtor de Produto antes de qualquer gravação',
    'Estoque só aceita entrada de quantidade maior que zero; saída acima do saldo lança EstoqueInsuficienteException carregando SKU, quantidade pedida e saldo atual',
    'Produto inexistente lança ProdutoNaoEncontradoException, que herda de RegraDeNegocioException e pode ser capturada por um único catch na fronteira',
    'Quando uma saída zera o saldo do SKU, o status do produto correspondente passa automaticamente para ESGOTADO',
    'E-mail de usuário é único no sistema e a comparação ignora diferença entre maiúsculas e minúsculas; perfil é obrigatório no cadastro',
    'Apenas usuário com perfil ADMIN pode remover produto; EDITOR cadastra e consulta, LEITOR apenas consulta',
  ],

  suggestedStructure: {
    lang: 'plaintext',
    code: `catalogo-usuarios/
├── pom.xml                        # JUnit 5.12.2, Mockito 5.15.2 (scope test)
└── src
    ├── main/java/com/javacademy/catalogo/
    │   ├── Main.java              # menu do console e captura das exceções
    │   ├── modelo/
    │   │   ├── Produto.java       # sku, nome, preco, status (mudarStatus)
    │   │   ├── Usuario.java       # nome, email, perfil + eAdmin()
    │   │   ├── StatusProduto.java # ATIVO, ESGOTADO, DESCONTINUADO + descricao
    │   │   └── PerfilUsuario.java # ADMIN, EDITOR, LEITOR
    │   ├── repositorio/
    │   │   └── Repositorio.java   # generico: adicionar, remover, todos, porIndice, total
    │   ├── excecao/
    │   │   ├── RegraDeNegocioException.java
    │   │   ├── ProdutoNaoEncontradoException.java
    │   │   └── EstoqueInsuficienteException.java
    │   └── servico/
    │       ├── ControleEstoque.java   # Map<String, Integer>
    │       ├── CatalogoProdutos.java  # recebe Repositorio<Produto>
    │       ├── ControleUsuarios.java  # recebe Repositorio<Usuario>
    │       └── RelatorioEstoque.java  # unidades, valor e contagem por status
    └── test/java/com/javacademy/catalogo/
        ├── ControleEstoqueTest.java   # JUnit puro: fixture e assertThrows
        └── CatalogoProdutosTest.java  # Mockito: @Mock, when/thenReturn, verify`,
  },

  steps: [
    'Crie o projeto Maven com a estrutura src/main/java e src/test/java e adicione no pom.xml as três dependências de teste: junit-jupiter 5.12.2, mockito-core 5.15.2 e mockito-junit-jupiter 5.15.2',
    'Escreva os enums StatusProduto (com a descricao de cada estado) e PerfilUsuario, e em seguida as classes de modelo Produto e Usuario com construtor validado e getters',
    'Crie a hierarquia de exceções: RegraDeNegocioException como base, ProdutoNaoEncontradoException recebendo o SKU e EstoqueInsuficienteException recebendo SKU, quantidade pedida e saldo atual',
    'Implemente o Repositorio<T> genérico com List<T> interna e devolvendo cópia imutável em todos(), para que o encapsulamento do módulo 2 não vaze',
    'Implemente o ControleEstoque sobre Map<String, Integer> com darEntrada, darSaida e saldoDe, mantendo todas as regras de quantidade dentro da própria classe',
    'Implemente CatalogoProdutos e ControleUsuarios recebendo o repositório no construtor, e monte o RelatorioEstoque com filter, map, sum e reduce',
    'Escreva a suíte JUnit com @BeforeEach montando o fixture e testes cobrindo entrada, recusa de saída, SKU desconhecido e exceção lançada com assertThrows',
    'Escreva a suíte Mockito com @Mock Repositorio<Produto>, programando apenas o caminho de cada teste e conferindo gravações com verify; rode mvn test e só avance com tudo verde',
  ],

  evaluationCriteria: [
    { criterion: 'Modelagem completa: enums tipados, modelo validado no construtor e Repositorio<T> genérico reutilizado por produtos e usuários', weight: 20 },
    { criterion: 'Controle de estoque sobre Map com validação de quantidade, saldo insuficiente em exceção de domínio e saldo de SKU desconhecido em zero', weight: 20 },
    { criterion: 'Catálogo e usuários com exceções hierarquizadas, regra de perfil ADMIN na remoção e relatórios montados com Stream API', weight: 20 },
    { criterion: 'Suíte JUnit com fixture no @BeforeEach, asserções de valor e assertThrows cobrindo cada exceção prevista nas regras', weight: 20 },
    { criterion: 'Suíte Mockito com @Mock tipado, programação quando().thenReturn() e verificação verify() sem instanciar o repositório real', weight: 15 },
    { criterion: 'Estrutura Maven em pacotes organizada, sem dependências faltando e com mvn test executando sem nenhuma falha', weight: 5 },
  ],

  checklist: [
    'mvn test executa sem falhas e roda ao menos nove testes distribuídos entre as duas suítes',
    'Cadastrar dois produtos com o mesmo SKU lança RegraDeNegocioException com mensagem informando o SKU conflitante',
    'Entrada de quantidade zero ou negativa é recusada antes de alterar qualquer saldo no Map',
    'Saída acima do saldo lança EstoqueInsuficienteException e o saldo permanece exatamente como estava',
    'Busca por SKU inexistente lança ProdutoNaoEncontradoException, capturável por um único catch de RegraDeNegocioException',
    'Quando uma saída zera o saldo do SKU, o status do produto correspondente aparece como ESGOTADO no relatório',
    'Relatório mostra unidades totais, valor total em estoque e contagem por status, usando Stream API em vez de laços manuais',
    'Usuário com perfil EDITOR tentando remover produto é recusado pela regra de perfil antes de tocar no catálogo',
    'E-mail repetido é recusado mesmo quando a diferença entre as duas entradas é apenas maiúscula e minúscula',
    'Nenhum teste da suíte Mockito instancia Repositorio real: todos usam o campo @Mock injetado no construtor',
    'Cada teste roda sozinho, em qualquer ordem e pode ser repetido sem alterar resultado (isolamento da aula 13)',
  ],

  extraChallenges: [
    'Exportação em CSV: gere um arquivo relatorio.csv com SKU, nome, preço, saldo e status usando PrintWriter, sem alterar as classes de serviço',
    'Testes parametrizados: refaça um dos testes de estoque com @ParameterizedTest e @CsvSource, cobrindo de uma vez várias quantidades válidas e inválidas',
    'Busca avançada: acrescente filtro por faixa de preço (entre dois valores) e ordenação por nome com thenComparing, ambos em streams',
    'Repositório em arquivo: crie uma segunda implementação de Repositorio<T> que persiste em arquivo e troque a injeção no Main — os testes existentes continuam verdes sem mudança',
    'Cobertura de testes: adicione o JaCoCo ao pom.xml e verifique qual porcentagem do código de serviço a sua suíte alcança',
  ],

  hints: [
    'Monte primeiro o modelo e o repositório genérico: sem Produto, Usuario e Repositorio<T> prontos, nem o estoque nem os testes têm onde se apoiar',
    'Receba o Repositorio<Produto> no construtor do CatalogoProdutos — é exatamente essa porta que o Mockito vai usar para entregar o dublê no lugar do repositório de verdade',
    'Deixe a mensagem da exceção morar no construtor: new EstoqueInsuficienteException(sku, solicitado, saldo) compõe o texto sozinho e garante o mesmo formato em todo o sistema',
    'Para o relatório, encadene a fonte com filter por status, map para preço multiplicado pelo saldo e reduce com 0.0 e Double::sum — o total sai em uma linha legível',
    'No teste Mockito, programe apenas o caminho que aquele método exercita: um when() que ninguém aproveita derruba a suíte com UnnecessaryStubbingException',
    'Rode mvn test a cada etapa concluída: o primeiro teste vermelho é sempre mais barato do que a pilha de mudanças acumulada no final',
  ],

  solution: [
    { t: 'p', text: 'Abaixo, uma implementação completa de referência, comentada decisão por decisão. Ela usa exatamente o material do módulo: enums tipados, repositório genérico, exceções hierarquzadas, serviços recebendo colaborador no construtor e relatórios em streams. Se você já terminou o seu, use este código apenas para comparar decisões e conferir os casos de teste.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml', code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.javacademy</groupId>
    <artifactId>catalogo-usuarios</artifactId>
    <version>1.0.0</version>

    <properties>
        <maven.compiler.release>21</maven.compiler.release>
        <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
    </properties>

    <dependencies>
        <!-- JUnit 5: mesma linha das aulas 12 e 13 -->
        <dependency>
            <groupId>org.junit.jupiter</groupId>
            <artifactId>junit-jupiter</artifactId>
            <version>5.12.2</version>
            <scope>test</scope>
        </dependency>

        <!-- Mockito: API mock(), when().thenReturn() e verify() -->
        <dependency>
            <groupId>org.mockito</groupId>
            <artifactId>mockito-core</artifactId>
            <version>5.15.2</version>
            <scope>test</scope>
        </dependency>

        <!-- A extensao MockitoExtension mora aqui, em mockito-junit-jupiter -->
        <dependency>
            <groupId>org.mockito</groupId>
            <artifactId>mockito-junit-jupiter</artifactId>
            <version>5.15.2</version>
            <scope>test</scope>
        </dependency>
    </dependencies>
</project>` },
    { t: 'p', text: 'As três dependências têm `scope` de teste: o `mvn test` as enxerga e o `mvn package` não embala nenhuma delas na aplicação. Repare no comentário da última: a classe `MockitoExtension`, usada pelo `@ExtendWith`, vive no artefato **`mockito-junit-jupiter`** — é por isso que ele acompanha o `mockito-core`, com a mesma versão 5.15.2 para manter o conjunto reprodutível.' },
    { t: 'code', lang: 'java', caption: 'StatusProduto.java, PerfilUsuario.java e Usuario.java', code: `// ---- Arquivo: StatusProduto.java ----
public enum StatusProduto {
    ATIVO("disponivel para venda"),
    ESGOTADO("sem saldo em estoque"),
    DESCONTINUADO("fora de linha");

    private final String descricao;

    StatusProduto(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}

// ---- Arquivo: PerfilUsuario.java ----
public enum PerfilUsuario {
    ADMIN,
    EDITOR,
    LEITOR
}

// ---- Arquivo: Usuario.java ----
public class Usuario {
    private final String nome;
    private final String email;
    private final PerfilUsuario perfil;

    public Usuario(String nome, String email, PerfilUsuario perfil) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("nome nao pode ficar vazio");
        }
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("email invalido: " + email);
        }
        if (perfil == null) {
            throw new IllegalArgumentException("perfil e obrigatorio");
        }
        this.nome = nome;
        this.email = email;
        this.perfil = perfil;
    }

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public PerfilUsuario getPerfil() {
        return perfil;
    }

    public boolean eAdmin() {
        return perfil == PerfilUsuario.ADMIN;
    }
}` },
    { t: 'p', text: 'Os dois enums são o tipo do dado, não texto solto: `StatusProduto` carrega uma `descricao` final construída uma única vez (o padrão da aula de enums), e `PerfilUsuario` é comparado com `==` em `eAdmin()` — comparação de constantes de enum é segura porque não existem duas instâncias do mesmo valor. No construtor de `Usuario`, as três validações rodam **antes** dos atribuíções: se qualquer uma falhar, o objeto nasce ou inteiro ou não nasce, evitando meio-cadastro.' },
    { t: 'code', lang: 'java', caption: 'RegraDeNegocioException.java, ProdutoNaoEncontradoException.java e EstoqueInsuficienteException.java', code: `// ---- Arquivo: RegraDeNegocioException.java ----
public class RegraDeNegocioException extends RuntimeException {

    public RegraDeNegocioException(String mensagem) {
        super(mensagem);
    }
}

// ---- Arquivo: ProdutoNaoEncontradoException.java ----
public class ProdutoNaoEncontradoException extends RegraDeNegocioException {

    public ProdutoNaoEncontradoException(String sku) {
        super("produto nao encontrado para o SKU " + sku);
    }
}

// ---- Arquivo: EstoqueInsuficienteException.java ----
public class EstoqueInsuficienteException extends RegraDeNegocioException {

    private final String sku;
    private final int solicitado;
    private final int saldo;

    public EstoqueInsuficienteException(String sku, int solicitado, int saldo) {
        super("saldo insuficiente para " + sku + ": pediu " + solicitado + ", tem " + saldo);
        this.sku = sku;
        this.solicitado = solicitado;
        this.saldo = saldo;
    }

    public String getSku() {
        return sku;
    }

    public int getSolicitado() {
        return solicitado;
    }

    public int getSaldo() {
        return saldo;
    }
}` },
    { t: 'p', text: 'A hierarquia inteira nasce de `RegraDeNegocioException`, então a fronteira do sistema pode capturar qualquer regra com um único `catch (RegraDeNegocioException e)` e continuar pedindo a próxima opção do menu. Os construtores das subclasses fazem o trabalho pesado: `ProdutoNaoEncontradoException(String sku)` monta a mensagem sozinha, e `EstoqueInsuficienteException` guarda SKU, quantidade pedida e saldo como campos — dados que um relatório de erro ou um log podem consultar depois, sem reparsing do texto.' },
    { t: 'code', lang: 'java', caption: 'Repositorio.java e ControleEstoque.java', code: `// ---- Arquivo: Repositorio.java ----
import java.util.ArrayList;
import java.util.List;

public class Repositorio<T> {

    private final List<T> itens = new ArrayList<>();

    public void adicionar(T item) {
        itens.add(item);
    }

    public boolean remover(T item) {
        return itens.remove(item);
    }

    public List<T> todos() {
        return List.copyOf(itens);
    }

    public T porIndice(int indice) {
        return itens.get(indice);
    }

    public int total() {
        return itens.size();
    }
}

// ---- Arquivo: ControleEstoque.java ----
import java.util.HashMap;
import java.util.Map;

public class ControleEstoque {

    private final Map<String, Integer> saldoPorSku = new HashMap<>();

    public void darEntrada(String sku, int quantidade) {
        if (quantidade <= 0) {
            throw new IllegalArgumentException("quantidade deve ser positiva: " + quantidade);
        }
        saldoPorSku.merge(sku, quantidade, Integer::sum);
    }

    public void darSaida(String sku, int quantidade) {
        if (quantidade <= 0) {
            throw new IllegalArgumentException("quantidade deve ser positiva: " + quantidade);
        }
        int saldo = saldoDe(sku);
        if (quantidade > saldo) {
            throw new EstoqueInsuficienteException(sku, quantidade, saldo);
        }
        saldoPorSku.put(sku, saldo - quantidade);
    }

    public int saldoDe(String sku) {
        return saldoPorSku.getOrDefault(sku, 0);
    }
}` },
    { t: 'p', text: 'Em `Repositorio<T>`, o parâmetro `T` é usado no campo, nos parâmetros e no retorno — nunca `List<Object>` por dentro, como alertou a aula de generics — e `todos()` devolve `List.copyOf(itens)`, uma cópia imutável: quem recebe não consegue alterar a lista interna por acidente. Já o `ControleEstoque` concentra todas as regras de saldo no próprio objeto: `merge` soma a entrada, `getOrDefault` devolve zero para SKU nunca visto (por isso `darSaida` de SKU desconhecido lança a exceção com saldo 0 em vez de estourar `NullPointerException`), e a checagem `quantidade > saldo` acontece antes de qualquer mutação do mapa.' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutos.java e ControleUsuarios.java', code: `// ---- Arquivo: CatalogoProdutos.java ----
import java.util.Comparator;
import java.util.List;

public class CatalogoProdutos {

    private final Repositorio<Produto> repositorio;

    public CatalogoProdutos(Repositorio<Produto> repositorio) {
        this.repositorio = repositorio;
    }

    public void cadastrar(Produto produto) {
        for (Produto existente : repositorio.todos()) {
            if (existente.getSku().equalsIgnoreCase(produto.getSku())) {
                throw new RegraDeNegocioException("SKU ja cadastrado: " + produto.getSku());
            }
        }
        repositorio.adicionar(produto);
    }

    public void remover(String sku, Usuario responsavel) {
        if (!responsavel.eAdmin()) {
            throw new RegraDeNegocioException("remocao restrita ao perfil ADMIN");
        }
        Produto produto = buscarPorSku(sku);
        repositorio.remover(produto);
    }

    public Produto buscarPorSku(String sku) {
        for (Produto produto : repositorio.todos()) {
            if (produto.getSku().equalsIgnoreCase(sku)) {
                return produto;
            }
        }
        throw new ProdutoNaoEncontradoException(sku);
    }

    public List<Produto> buscarPorNome(String trecho) {
        return repositorio.todos().stream()
                .filter(produto -> produto.getNome().toLowerCase().contains(trecho.toLowerCase()))
                .toList();
    }

    public List<Produto> porStatus(StatusProduto status) {
        return repositorio.todos().stream()
                .filter(produto -> produto.getStatus() == status)
                .toList();
    }

    public List<Produto> maisCarosPrimeiro() {
        return repositorio.todos().stream()
                .sorted(Comparator.comparingDouble(Produto::getPreco).reversed())
                .toList();
    }

    public List<Produto> todos() {
        return repositorio.todos();
    }
}

// ---- Arquivo: ControleUsuarios.java ----
import java.util.List;

public class ControleUsuarios {

    private final Repositorio<Usuario> repositorio;

    public ControleUsuarios(Repositorio<Usuario> repositorio) {
        this.repositorio = repositorio;
    }

    public void cadastrar(Usuario usuario) {
        for (Usuario existente : repositorio.todos()) {
            if (existente.getEmail().equalsIgnoreCase(usuario.getEmail())) {
                throw new RegraDeNegocioException("email ja cadastrado: " + usuario.getEmail());
            }
        }
        repositorio.adicionar(usuario);
    }

    public List<Usuario> porPerfil(PerfilUsuario perfil) {
        return repositorio.todos().stream()
                .filter(usuario -> usuario.getPerfil() == perfil)
                .toList();
    }
}` },
    { t: 'p', text: 'A mesma classe `Repositorio<T>` atende os dois serviços com tipos diferentes — `Repositorio<Produto>` no catálogo e `Repositorio<Usuario>` no controle de usuários —, e é a prova prática da aula de generics: um único código, zero casts, segurança garantida pelo compilador. Note também o que o construtor **não** faz: nenhum `new Repositorio<>()` aparece dentro de `CatalogoProdutos`. O colaborador vem de fora, e é essa porta que o Mockito intercepta nos testes. Por fim, `remover` valida o perfil **antes** de buscar o produto: regra de autorização barata na camada de serviço, sem depender de exceção de busca para dizer que o usuário não pode.' },
    { t: 'code', lang: 'java', caption: 'ControleEstoqueTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class ControleEstoqueTest {

    private ControleEstoque estoque;

    @BeforeEach
    void montarEstoque() {
        estoque = new ControleEstoque();
        estoque.darEntrada("SKU-100", 10);
    }

    @Test
    @DisplayName("deveria somar entradas do mesmo SKU")
    void deveriaSomarEntradas() {
        estoque.darEntrada("SKU-100", 5);

        assertEquals(15, estoque.saldoDe("SKU-100"));
    }

    @Test
    @DisplayName("deveria recusar saida acima do saldo sem alterar nada")
    void deveriaRecusarSaidaAcimaDoSaldo() {
        assertThrows(EstoqueInsuficienteException.class,
                () -> estoque.darSaida("SKU-100", 11));

        assertEquals(10, estoque.saldoDe("SKU-100"));
    }

    @Test
    @DisplayName("deveria recusar quantidade nao positiva na entrada")
    void deveriaRecusarQuantidadeNaoPositiva() {
        assertThrows(IllegalArgumentException.class,
                () -> estoque.darEntrada("SKU-200", 0));
    }

    @Test
    @DisplayName("deveria devolver zero para SKU nunca cadastrado")
    void deveriaDevolverZeroParaSkuDesconhecido() {
        assertEquals(0, estoque.saldoDe("SKU-404"));
    }
}` },
    { t: 'p', text: 'O `@BeforeEach` garante que cada teste começa com um estoque novo de 10 unidades no SKU-100 — o isolamento da aula 13, sem campo `static` nenhum. Os quatro métodos são independentes: o de saída recusada usa `assertThrows` **e** confirma em seguida que o saldo continua 10 (a exceção não pode ter mutado nada), o de quantidade inválida prova que a validação roda antes do mapa, e o último cobre o caso de SKU desconhecido que o `getOrDefault` resolve. Qualquer um roda sozinho, em qualquer ordem.' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutosTest.java', code: `import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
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
    void montarCatalogo() {
        catalogo = new CatalogoProdutos(repositorio);
    }

    @Test
    @DisplayName("deveria cadastrar produto no repositorio")
    void deveriaCadastrarProduto() {
        Produto produto = new Produto("SKU-100", "Teclado mecanico", 250.0, StatusProduto.ATIVO);

        catalogo.cadastrar(produto);

        verify(repositorio).adicionar(produto);
    }

    @Test
    @DisplayName("deveria lancar excecao quando o SKU nao existe")
    void deveriaLancarExcecaoQuandoSkuNaoExiste() {
        when(repositorio.todos()).thenReturn(List.of());

        assertThrows(ProdutoNaoEncontradoException.class,
                () -> catalogo.buscarPorSku("SKU-404"));
    }

    @Test
    @DisplayName("deveria devolver o produto programado no repositorio")
    void deveriaDevolverProdutoProgramado() {
        Produto produto = new Produto("SKU-100", "Teclado mecanico", 250.0, StatusProduto.ATIVO);
        when(repositorio.todos()).thenReturn(List.of(produto));

        assertEquals("Teclado mecanico", catalogo.buscarPorSku("SKU-100").getNome());
    }

    @Test
    @DisplayName("deveria recusar remocao de usuario sem perfil ADMIN")
    void deveriaRecusarRemocaoSemPerfilAdmin() {
        Usuario editor = new Usuario("Ana", "ana@exemplo.com", PerfilUsuario.EDITOR);

        assertThrows(RegraDeNegocioException.class,
                () -> catalogo.remover("SKU-100", editor));

        verify(repositorio, org.mockito.Mockito.never()).remover(org.mockito.ArgumentMatchers.any());
    }
}` },
    { t: 'p', text: 'A suíte fecha o ciclo do módulo. O campo `@Mock private Repositorio<Produto> repositorio;` é instanciado pelo `MockitoExtension` antes de cada teste, e o `@BeforeEach` apenas injeta o dublê no construtor do catálogo — o mesmo fixture da aula 13, agora com um colaborador programável. Cada método programa **só o caminho que usa**: o de cadastro não precisa de `when()` porque o mock devolve lista vazia por padrão, o de busca inexistente programa `List.of()` e confere com `assertThrows`, e o último mistura asserção de regra com `verify(..., never())` para provar que a recusa nem chegou a tocar no repositório. Repare ainda na importação estática: `verify` e `when` vêm de `org.mockito.Mockito`, enquanto `ArgumentMatchers.any()` é qualificado no ponto de uso — ambos foram apresentados na aula de Mockito.' },
    { t: 'ul', items: [
      '**Decisão de design**: `CatalogoProdutos` e `ControleUsuarios` não criam o próprio repositório — recebem pelo construtor. É o que permite ao teste entregar o `@Mock` e ao `Main` entregar o repositório real, sem mudar uma linha de serviço.',
      '**Por que `List.copyOf`**: devolver a lista interna em `todos()` entregaria o encapsulamento do módulo 2 de bandeja; a cópia imutável impede que qualquer chamador altere o catálogo por acidente.',
      '**Por que exceção em vez de `boolean`**: devolver `false` na saída insuficiente obriga o chamador a lembrar de checar; a exceção de domínio interrompe o fluxo com dados estruturados e é capturada uma única vez na fronteira.',
      '**Próximo passo**: os serviços já estão prontos para ganhar persistência — nos módulos 4 a 7 a TaskFlow API seguirá o mesmo desenho, com controller, service e repositório no lugar do menu de console.',
    ] },
  ],
}
