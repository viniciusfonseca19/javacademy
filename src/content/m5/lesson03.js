export default {
  id: 'm5l03',
  moduleId: 'm5',
  number: 3,
  title: 'ORM, JPA e Hibernate: criando entidades',
  durationMinutes: 38,

  objectives: [
    'Explicar o que um ORM faz na tradução entre objetos Java e tabelas do banco',
    'Diferenciar a especificação JPA da implementação Hibernate',
    'Criar a entidade Task com @Entity, @Table, @Id, @GeneratedValue e @Column',
    'Mapear TaskStatus e Priority com @Enumerated(EnumType.STRING) e justificar a escolha',
    'Interpretar o que o spring.jpa.hibernate.ddl-auto faz e por que é opção de desenvolvimento',
  ],

  prerequisites: [
    'Ter concluído a aula "PostgreSQL: tipos de dados e configuração da conexão"',
    'Ter o banco taskflow criado e a aplicação conectando sem erros no log',
    'Ter concluído a aula "Fundamentos da Programação Orientada a Objetos" (classe, atributo e método)',
    'Conhecer enums com enum, vistos na aula "Enumerações com enum"',
  ],

  intro: [
    { t: 'p', text: 'Nas duas primeiras aulas deste módulo você criou a tabela `task` e escreveu `INSERT`, `SELECT` e `UPDATE` com as próprias mãos. Funciona — mas em uma aplicação real isso se repete dezenas de vezes por recurso, e cada consulta escrita à mão é uma oportunidade de erro de digitação. O **ORM** elimina esse trabalho: você mexe em objetos Java, e a ferramenta cuida do SQL.' },
    { t: 'p', text: 'Os nomes que você vai ouvir o tempo todo são **JPA** e **Hibernate**, e quase sempre são trocados: JPA é a **especificação** (o conjunto de anotações e interfaces padronizadas, do Jakarta EE) e Hibernate é a **implementação** que o Spring Boot usa por padrão. Entender essa diferença faz você ler documentação sem se perder.' },
    { t: 'p', text: 'Nesta aula você cria a primeira entidade do projeto — o `Task` do módulo 4, agora anotado —, vê campo por campo como ele corresponde à tabela `task`, entende por que os enums vão como `EnumType.STRING`, configura o `ddl-auto` e acompanha o caminho inverso: de uma linha do banco até um objeto Java nas suas mãos.' },
    { t: 'note', kind: 'info', title: 'O que não entra nesta aula', text: 'Relacionamentos entre entidades (`@ManyToOne`, `@OneToMany`) são a aula 7, transações e `@Transactional` são a aula 9 e os repositórios vêm na aula 4. Aqui o foco é uma entidade isolada, mapeando uma única tabela.' },
  ],

  theory: [
    { t: 'h2', text: 'ORM: a ponte entre objetos e tabelas' },
    { t: 'p', text: '**ORM** significa Object-Relational Mapping (mapeamento objeto-relacional). O problema que ele resolve é a **impedância de dois mundos**: em Java você tem classes, objetos, herança, `null` e coleções; no banco você tem tabelas, linhas, colunas e tipos próprios. Sem uma ponte, alguém precisa traduzir manualmente entre os dois — escrevendo `rs.getString("title")` e montando `new Task(...)` uma vez por consulta.' },
    { t: 'table', headers: ['No Java', 'No banco', 'Quem traduz'], rows: [
      ['Classe `Task`', 'Tabela `task`', 'A anotação `@Table`'],
      ['Objeto `Task` com valores', 'Uma linha da tabela', 'O Hibernate, ao persistir'],
      ['Atributo `title`', 'Coluna `title`', 'A anotação `@Column`'],
      ['`null`', '`NULL`', 'A própria conversão do Hibernate'],
      ['`enum TaskStatus`', 'Texto na coluna `status`', '`@Enumerated(EnumType.STRING)`'],
    ] },
    { t: 'p', text: 'Na prática, o ORM funciona assim: você chama o equivalente a `salvar(tarefa)` com um objeto em mãos, e o Hibernate **monta o SQL correspondente**, executa e devolve o objeto com o `id` preenchido. Quando você pede uma tarefa, ele lê a linha e devolve um objeto — sem que você jamais toque em `ResultSet`.' },

    { t: 'h2', text: 'JPA: a especificação. Hibernate: a implementação' },
    { t: 'p', text: '**JPA** (Jakarta Persistence, pacote `jakarta.persistence`) não é um software: é o **contrato** — as anotações (`@Entity`, `@Id`, `@Column`), as interfaces e as regras que qualquer fornecedor precisa seguir. A **Hibernate** é uma dessas implementações, a mais usada no ecossistema Spring. Trocar de implementação (Hibernate por EclipseLink, por exemplo) não deveria mudar uma linha do seu código, porque você programa contra a especificação.' },
    { t: 'ul', items: [
      '**JPA** define o vocabulário: anotações, `EntityManager`, `EntityTransaction`.',
      '**Hibernate** é a implementação que o Spring Boot configura automaticamente para você.',
      '**Spring Data JPA** é a camada de repositórios por cima da JPA — vem no starter que você adicionou na aula anterior.',
      '**Seu código** usa as anotações da JPA e não conhece classes internas do Hibernate.',
    ] },

    { t: 'h2', text: 'A entidade Task: o modelo do módulo 4 com anotações' },
    { t: 'p', text: 'O que muda em relação ao módulo 4 é pequeno e está todo em um lugar só: **uma classe nova**. O `TaskController` e o `TaskService` continuam iguais, os endpoints `/api/tasks` e `/api/tasks/{id}` não mudam — o que aparece é a marcação que liga cada campo da classe a uma coluna da tabela. Comece pelos enums, que as duas colunas de texto da aula 1 vão receber.' },
    { t: 'code', lang: 'java', caption: 'TaskStatus.java e Priority.java', code: `// TaskStatus.java
package com.javacademy.taskflow;

public enum TaskStatus {
    PENDENTE,
    EM_ANDAMENTO,
    CONCLUIDA
}

// Priority.java
package com.javacademy.taskflow;

public enum Priority {
    BAIXA,
    MEDIA,
    ALTA
}` },
    { t: 'p', text: 'Os dois arquivos são enums simples do módulo 3, sem métodos: `TaskStatus` define os três estados possíveis de uma tarefa e `Priority`, os três níveis de urgência. Por serem tipos próprios, em vez de `String` solta, o compilador passa a recusar `task.setStatus("FINALIZADA")` — erro de grafia vira falha de compilação, não registro órfão no banco. Os nomes das constantes são exatamente os valores que a coluna de texto receberá.' },
    { t: 'code', lang: 'java', caption: 'Task.java', code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "task")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title", nullable = false, length = 100)
    private String title;

    @Column(name = "description")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 10)
    private Priority priority;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Task() {
    }

    public Task(String title, String description, TaskStatus status, Priority priority) {
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public Priority getPriority() {
        return priority;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }
}` },
    { t: 'p', text: 'Percorra as linhas-chave: `@Entity` marca a classe como persistente; `@Table(name = "task")` fixa o nome da tabela sem depender de convenção; `@Id` identifica a chave primária e `@GeneratedValue(strategy = GenerationType.IDENTITY)` diz que **o banco** gera o valor, como o `BIGSERIAL` do seu script; `@Column(name = "title", nullable = false, length = 100)` reproduz as restrições que você escreveu em SQL; e `@Enumerated(EnumType.STRING)` garante que `status` guarde o **texto** da constante, não sua posição. Repare também que `id` tem apenas `getId()`: quem escreve esse valor é o banco, não o seu código.' },
    { t: 'table', headers: ['Campo Java', 'Tipo Java', 'Coluna no PostgreSQL', 'Mapeamento'], rows: [
      ['`id`', '`Long`', '`id BIGINT` (PK, gerado)', '`@Id` + `@GeneratedValue(IDENTITY)`'],
      ['`title`', '`String`', '`title VARCHAR(100) NOT NULL`', '`@Column(nullable = false, length = 100)`'],
      ['`description`', '`String`', '`description TEXT`', '`@Column` com os valores padrão'],
      ['`status`', '`TaskStatus`', '`status VARCHAR(20) NOT NULL`', '`@Enumerated(STRING)` + `@Column`'],
      ['`priority`', '`Priority`', '`priority VARCHAR(10) NOT NULL`', '`@Enumerated(STRING)` + `@Column`'],
      ['`createdAt`', '`LocalDateTime`', '`created_at TIMESTAMP NOT NULL`', '`@Column(name = "created_at")`'],
    ] },
    { t: 'p', text: 'Três regras de entidade sustentam esse código. Primeira: existe um **construtor sem argumentos** (`protected Task()`), exigido pela especificação, porque é ele que o framework usa para criar a instância antes de preencher os campos a partir da linha. Segunda: a classe **não pode ser `final`**, para que o Hibernate possa gerar as subclasses que sustentam o carregamento preguiçoso. Terceira: os campos são `private`, acessados por getters e setters — a mesma encapsulamento do módulo 2. Ferramentas como o Lombok reduzem esse boilerplate escrevendo os métodos por você, mas não o usaremos agora: a leitura do que existe na classe faz parte do aprendizado.' },
    { t: 'code', lang: 'plaintext', caption: 'Erro ao iniciar sem o construtor sem argumentos (fragmento)', code: `org.hibernate.InstantiationException: No default constructor for entity: com.javacademy.taskflow.Task` },
    { t: 'p', text: 'Essa é a mensagem que aparece na inicialização se você apagar o `protected Task()`: o Hibernate tenta instanciar a classe sem parâmetros e desiste na hora. O formato exato varia entre versões, mas a pista sempre está na mesma linha: `No default constructor for entity`. Como o problema acontece no **startup**, não é preciso chamar nenhuma endpoint para descobrir — basta tentar subir a aplicação.' },

    { t: 'h2', text: 'EnumType.STRING: por que não o padrão' },
    { t: 'p', text: 'O JPA aceita duas formas de gravar um enum: `STRING`, que armazena o nome da constante (`PENDENTE`), e `ORDINAL`, que armazena a posição (`0`, `1`, `2`) — e **`ORDINAL` é o padrão quando você omite a anotação**. Parece inofensivo até alguém inserir uma constante nova no meio do enum: `EM_ANDAMENTO` deixa de ser `1`, e todas as linhas gravadas passam a significar outra coisa, sem nenhum erro em lugar nenhum. Com `STRING`, os dados no banco continuam legíveis no `psql` e sobrevivem a qualquer reordenação. O custo é uma coluna um pouco maior — irrelevante frente à segurança.' },
    { t: 'note', kind: 'warn', title: 'Enum sem anotação é armadilha silenciosa', text: 'Escrever apenas `private TaskStatus status;` funciona: o JPA usa `ORDINAL` por padrão e o código roda. O problema é que a coluna passa a guardar `0`, `1` e `2`, invisível para quem olha o banco. Marque `@Enumerated(EnumType.STRING)` em **todo** campo de enum, sempre.' },

    { t: 'h2', text: 'ddl-auto: quem cria a tabela por enquanto' },
    { t: 'p', text: 'O Hibernate conhece a entidade inteira e sabe exatamente que tabela ela precisa. Por isso o Spring Boot oferece a propriedade `spring.jpa.hibernate.ddl-auto`, que manda o framework **ajustar o esquema do banco às entidades** na inicialização. Durante o estudo, ela dispensa o `CREATE TABLE` manual: se a tabela `task` existir, ele confere e complementa o que faltar; se não existir, ele cria.' },
    { t: 'code', lang: 'properties', caption: 'application.properties (fragmento: configuração do JPA)', code: `spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true` },
    { t: 'p', text: 'A primeira linha assume o modo `update`: cria tabelas ausentes e **altera** as existentes para casar com as entidades. As outras opções valem conhecer: `create-drop` cria tudo ao iniciar e apaga ao parar (útil em testes), `validate` apenas confere se o banco bate com as entidades, e `none` desliga qualquer ação. A segunda linha do bloco, `show-sql=true`, imprime no console cada SQL gerado pelo Hibernate — a melhor janela para você acompanhar o que esta aula descreve. Ligue-a enquanto estuda e desligue depois: ela polui o log em produção.' },
    { t: 'note', kind: 'danger', title: 'ddl-auto não é para produção', text: 'O modo `update` reescreve o esquema sem histórico, sem backup e sem possibilidade de desfazer — em um banco com dados reais, isso é inaceitável. Em produção, use `none` ou `validate` combinados com ferramentas de migração (Flyway ou Liquibase), que versionam cada mudança de tabela no código-fonte. Guarde essa regra para o dia em que o projeto sair da sua máquina.' },

    { t: 'h2', text: 'Como uma linha vira um objeto' },
    { t: 'p', text: 'O ciclo completo começa quando você pedir uma tarefa ao banco (na prática, a partir da aula 4, quando os repositórios entrarem em cena): o Hibernate executa um `SELECT`, lê cada linha devolvida, cria uma instância de `Task` pelo construtor sem argumentos e preenche os campos com os valores das colunas — uma tradução automática de `title` para `title`, `created_at` para `createdAt`. Você recebe um objeto pronto, sem nunca ver um `ResultSet`.' },
    { t: 'code', lang: 'sql', caption: 'SQL gerado pelo Hibernate ao salvar uma Task (fragmento)', code: `INSERT INTO task (title, description, status, priority, created_at)
VALUES (?, ?, ?, ?, ?)` },
    { t: 'p', text: 'O caminho inverso aparece neste `INSERT`. Repare em dois detalhes: os nomes das colunas vêm **dos `@Column`** que você escreveu na entidade, e os valores são placeholders `?`, não texto colado — o Hibernate monta a consulta fixa e depois liga cada valor por separado, o mesmo mecanismo de consulta parametrizada que protege contra SQL injection. Depois da execução, ele copia o id gerado pelo banco de volta para o campo `id` do seu objeto: é assim que `salvar()` devolve a tarefa já numerada.', },
  ],

  commonMistakes: [
    { title: 'Esquecer o construtor sem argumentos', text: 'A especificação exige que toda entidade tenha um construtor sem parâmetros, porque é ele que o framework invoca antes de preencher os campos a partir da linha. Sem ele, a aplicação falha no **startup** com `No default constructor for entity` — mantenha `protected Task()` mesmo que você nunca o chame no código.' },
    { title: 'Deixar o enum sem @Enumerated', text: 'A anotação ausente faz o JPA usar `ORDINAL`, gravando a posição da constante (0, 1, 2) em vez do texto. O código funciona até você reordenar ou inserir uma constante no meio: os dados existentes mudam de significado silenciosamente. Escreva `@Enumerated(EnumType.STRING)` em todos os campos de enum.' },
    { title: 'Declarar a entidade ou seus métodos como final', text: 'O Hibernate precisa gerar subclasses para implementar o carregamento preguiçoso e outras otimizações; classe `final` (ou método `final`) impede isso e quebra em tempo de execução. Deixe a classe e os métodos hereditáveis — nada de `public final class Task`.' },
    { title: 'Confundir @Entity com @Component', text: 'São anotações de mundos diferentes: `@Entity` diz que a classe corresponde a uma **tabela** e é entendida pelo JPA; `@Component` registra um **bean** no container do Spring para injeção de dependência. Entidade não é injetável e componente não vai ao banco — trocar uma pela outra não gera erro de compilação, apenas comportamento errado.' },
    { title: 'Confiar no ddl-auto em um banco de produção', text: 'O modo `update` altera o esquema sozinho, sem registro e sem como desfazer. Em produção, a alteração de tabela é decisão revisada e versionada com ferramentas de migração (Flyway ou Liquibase), enquanto o `ddl-auto` fica em `none` ou `validate` apenas conferindo o resultado.' },
  ],

  bestPractices: [
    { title: 'Declare tabela e colunas explicitamente', text: 'Use sempre `@Table(name = "task")` e `@Column(name = "...")`, mesmo quando o nome coincide com a convenção. A intenção fica escrita, o código sobrevive a refatorações de nome de classe e a leitura do mapeamento não depende de você conhecer as regras padrão do Hibernate.' },
    { title: 'Exponha o id apenas para leitura', text: 'Getter sem setter para o campo `id`: quem gera esse valor é o banco, e um setter público convida alguém a sobrescrever o identificador de uma tarefa já persistida. Deixe a atribuição nas mãos do `@GeneratedValue`.' },
    { title: 'Mapeie sempre enums como STRING', text: '`EnumType.STRING` torna o banco legível para qualquer pessoa que abrir o `psql`, torna o dado imune a reordenação de constantes e facilita consultas diretas em SQL. Reserve `ORDINAL` para casos de volume extremo em que a diferença de tamanho importe — praticamente nenhum.' },
    { title: 'Mantenha a entidade sem conhecimento de HTTP e JSON', text: 'A entidade fala de domínio: campos, estados e datas. Anotações de serialização e regras de validação de entrada pertencem aos DTOs do módulo 4, que já separam request de response. Essa fronteira mantém o `Task` reutilizável em serviço, teste e banco sem arrastar a camada web junto.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**ORM** traduz o vocabulário de dois mundos: classe ↔ tabela, objeto ↔ linha, atributo ↔ coluna.',
      '**JPA** é a especificação (anotações e interfaces do `jakarta.persistence`); **Hibernate** é a implementação usada pelo Spring Boot.',
      '`@Entity` marca a classe persistente e `@Table(name = "task")` fixa o nome da tabela.',
      '`@Id` identifica a chave primária e `@GeneratedValue(strategy = GenerationType.IDENTITY)` diz que o banco gera o valor.',
      '`@Column(name, nullable, length)` reproduz no Java as restrições que você escrevia em SQL.',
      'Enums usam `@Enumerated(EnumType.STRING)`: grava `PENDENTE`, não `0` — legível e imune a reordenação.',
      'A entidade precisa de construtor sem argumentos e não pode ser `final`; o `id` recebe getter sem setter.',
      '`spring.jpa.hibernate.ddl-auto=update` ajusta o esquema em desenvolvimento (produção usa migrações) e `show-sql=true` revela o SQL gerado.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você cria o `TaskRepository`, uma interface que estende `JpaRepository` e recebe do Spring Data todos os métodos de CRUD — sem escrever uma linha de SQL.' },
  ],

  exercises: [
    {
      id: 'm5l03e1',
      type: 'mc',
      question: 'O que a anotação `@Entity` faz em uma classe do projeto?',
      options: [
        'Registra a classe como bean no container do Spring, disponível para injeção',
        'Marca a classe para ser persistida como tabela no banco de dados',
        'Transforma a classe em um endpoint REST automaticamente',
        'Valida os atributos da classe antes de salvar',
      ],
      answer: 1,
      explanation: 'O `@Entity` é anotação da **JPA** e diz ao Hibernate que aquela classe corresponde a uma tabela: sem ela, os demais mapeamentos da classe são ignorados e nada é gravado. O registro como bean é papel do `@Component`/`@Service` (alternativa 1), endpoints nascem de `@RestController` (alternativa 3) e validação usa Bean Validation, como você viu no módulo 4 (alternativa 4).',
    },
    {
      id: 'm5l03e2',
      type: 'code',
      question: 'Um colega escreveu o trecho abaixo e removeu a anotação de enum por achar redundante. Qual é a consequência?',
      code: `@Entity
@Table(name = "task")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private TaskStatus status;
}`,
      lang: 'java',
      options: [
        'A aplicação não compila, porque @Enumerated é obrigatório em entidades',
        'A coluna passa a gravar a posição da constante (0, 1, 2) em vez do nome do status',
        'O campo vira uma tabela separada chamada TaskStatus',
        'Nada muda: o padrão do JPA já é gravar o nome do enum',
      ],
      answer: 1,
      explanation: 'Sem `@Enumerated`, o JPA usa o padrão **`EnumType.ORDINAL`** e grava a posição da constante na coluna — a aplicação compila e roda (derrubando a alternativa 1), mas os dados passam a ser números que mudam de significado se alguém reordenar o enum. Nada de tabela nova é criada (alternativa 3), e o padrão não é `STRING` (alternativa 4): por isso a anotação `@Enumerated(EnumType.STRING)` é obrigatória na prática.',
    },
    {
      id: 'm5l03e3',
      type: 'tf',
      question: 'A classe de uma entidade JPA pode ser declarada como final (public final class Task) sem nenhum problema, desde que os campos estejam privados.',
      answer: false,
      explanation: 'O Hibernate precisa gerar **subclasses** da entidade para implementar recursos como o carregamento preguiçoso; uma classe `final` impede essa geração e provoca falha em tempo de execução. Campos privados são exigidos (é o encapsulamento do módulo 2), mas a classe e os métodos de acesso devem poder ser estendidos.',
    },
    {
      id: 'm5l03e4',
      type: 'short',
      question: 'Explique por que toda entidade JPA precisa de um construtor sem argumentos, mesmo que seu código nunca o utilize.',
      keywords: [
        ['sem argumentos', 'padrao', 'padrão', 'vazio', 'no-arg'],
        ['instancia', 'instanciar', 'cria', 'framework', 'hibernate', 'jpa'],
        ['preenche', 'campos', 'linha', 'coluna', 'banco'],
      ],
      answerText: 'O framework precisa instanciar a classe sem conhecer os valores de negócio, para depois preencher cada campo a partir das colunas da linha lida do banco — por isso o construtor sem argumentos é obrigatório na especificação.',
      explanation: 'Quando o Hibernate lê um `SELECT`, ele não tem os argumentos do construtor de quatro parâmetros da `Task`: ele cria o objeto vazio pelo construtor sem argumentos e vai assentando `title`, `status` e os demais campos um a um. É o mesmo motivo pelo qual o erro de ausência dele aparece no startup, com a mensagem `No default constructor for entity`.',
    },
    {
      id: 'm5l03e5',
      type: 'mc',
      question: 'Qual é a relação correta entre JPA e Hibernate?',
      options: [
        'JPA é a implementação e Hibernate é a especificação',
        'JPA é a especificação e Hibernate é uma das implementações dela',
        'São dois nomes para exatamente a mesma coisa',
        'Hibernate é uma alternativa ao Spring Boot para acesso a dados',
      ],
      answer: 1,
      explanation: 'A **JPA** (Jakarta Persistence) padroniza anotações e interfaces; a **Hibernate** é a implementação dessas regras e a que o Spring Boot configura por padrão — por isso a alternativa 1 inverte os papéis e a 2 está correta. Não são sinônimos (alternativa 3): você programa contra a especificação e pode trocar de fornecedor. E Hibernate não substitui o Boot (alternativa 4): ele é uma dependência dentro do projeto montado por ele.',
    },
  ],

  challenge: {
    id: 'm5l03c1',
    title: 'Entidade Task completa',
    fileName: 'Task.java',
    prompt: 'Crie a classe `Task` do pacote `com.javacademy.taskflow` como entidade JPA da tabela `task` do banco `taskflow`. Ela deve ter os campos `id` (Long, gerado pelo banco), `title` (String, obrigatório, máximo de 100 caracteres), `description` (String, opcional), `status` (`TaskStatus`) e `priority` (`Priority`), este dois como `EnumType.STRING`, e `createdAt` (`LocalDateTime`, preenchido com a data e hora atuais na criação do objeto). A classe precisa satisfazer as três regras de entidade: ser persistente com `@Entity` e `@Table(name = "task")`, ter um construtor sem argumentos e não ser `final`. Inclua um construtor de quatro parâmetros para os campos de negócio, getters de todos os campos e setters apenas de `status` e `priority` — o `id` é gerado pelo banco e não deve ser alterável pelo código.',
    starterCode: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "task")
public class Task {

    // declare os campos: id, title, description, status, priority e createdAt

    // construtor sem argumentos exigido pela JPA

    // construtor com title, description, status e priority

    // getters de todos os campos; setters apenas de status e priority
}`,
    criteria: [
      'Declara os seis campos privados com os tipos Long, String, TaskStatus, Priority e LocalDateTime',
      'O campo id usa @Id e @GeneratedValue(strategy = GenerationType.IDENTITY) e não tem setter',
      'title usa @Column com nullable = false e length = 100 e description usa @Column sem restrição',
      'Os campos status e priority são anotados com @Enumerated(EnumType.STRING) e @Column',
      'Existe um construtor sem argumentos (protegido ou público) além do construtor de quatro parâmetros',
      'A classe não é declarada como final e createdAt recebe LocalDateTime.now() no campo ou no construtor',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, a entidade completa. O essencial é a correspondência exata entre anotações e colunas da tabela `task`, o construtor sem argumentos exigido pela JPA e o `id` sem setter — os detalhes de formatação podem variar.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'Task.java',
        code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.LocalDateTime;

@Entity
@Table(name = "task")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "title", nullable = false, length = 100)
    private String title;

    @Column(name = "description")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    @Column(name = "priority", nullable = false, length = 10)
    private Priority priority;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    protected Task() {
    }

    public Task(String title, String description, TaskStatus status, Priority priority) {
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
    }

    public Long getId() {
        return id;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public Priority getPriority() {
        return priority;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }
}`,
      },
      { t: 'p', text: 'Dois pontos que costumam escapar na primeira tentativa: o `@Column(name = "created_at")` que traduz o camelCase do Java para o snake_case da coluna, e a ausência de setter para `id` — o valor vem do `@GeneratedValue` e qualquer tentativa de atribuí-lo à mão seria um erro de modelagem disfarçado.' },
    ],
  },
}
