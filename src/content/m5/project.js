export default {
  id: 'p5',
  moduleId: 'm5',
  name: 'TaskFlow API + JPA/PostgreSQL',
  tagline: 'A TaskFlow API deixa a memória e ganha persistência real: entidades JPA, repositórios, relacionamentos e transações sobre PostgreSQL 17.',
  context:
    'No módulo 4 você entregou uma API REST completa, mas ela apaga tudo no reinício — e nenhum sistema de verdade aceita isso. Neste módulo você conecta a mesma API ao PostgreSQL 17: a `Task` vira uma entidade JPA, o repositório em memória dá lugar a um `JpaRepository` e os métodos de escrita do service ganham transação. Repare que a mudança é grande na camada de dados e quase nula no restante — os mesmos endpoints, os mesmos códigos de status e o mesmo `ApiError` continuam valendo, porque as camadas que você separou no módulo 4 estão protegendo o projeto dessa virada.',
  objective:
    'Evoluir a TaskFlow API para persistir no PostgreSQL 17 com Spring Data JPA: entidade `Task`, `JpaRepository` com derived queries e JPQL, relacionamentos e `@Transactional`, preservando o contrato REST do módulo 4.',
  description: [
    { t: 'p', text: 'A **TaskFlow API + JPA/PostgreSQL** é a versão 2 da API do módulo 4: as rotas `/api/tasks` e `/api/tasks/{id}` não mudam de nome, os status de resposta não mudam de número, e o formato do `ApiError` continua o mesmo. O que muda é **onde os dados moram**: em vez de um `Map` dentro da aplicação, as tarefas passam a viver em tabelas do PostgreSQL, escritas pelo Hibernate por meio do Spring Data JPA. Reiniciar a aplicação deixa de ser um fim — os dados esperam por você no banco.' },
    { t: 'ul', items: [
      '**Entidade**: `Task` ganha `@Entity`, `@Id` com geração automática, os enums gravados como texto e o campo `createdAt` preenchido no insert.',
      '**Repositório**: `InMemoryTaskRepository` é apagado; `TaskRepository` passa a estender `JpaRepository<Task, Long>` e herda o CRUD pronto.',
      '**Consultas**: o filtro por status e a busca por título viram derived queries (`findByStatus`, `findByTitleContainingIgnoreCase`); a listagem por prioridade é um `@Query` em JPQL.',
      '**Transação**: os métodos de escrita do service usam `@Transactional` e as consultas usam `@Transactional(readOnly = true)`.',
      '**Relacionamentos**: `Comment` aponta para `Task` com `@ManyToOne`, `Tag` se liga em `@ManyToMany` e `TaskDetail` em `@OneToOne`.',
    ] },
    { t: 'code', lang: 'properties', caption: 'application.properties', code: `spring.application.name=taskflow

# conexao com o PostgreSQL 17 instalado localmente (banco criado com CREATE DATABASE taskflow)
spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow
spring.datasource.username=postgres
spring.datasource.password=postgres

# em desenvolvimento o Hibernate cria e atualiza as tabelas sozinho
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true` },
    { t: 'p', text: 'As quatro linhas do datasource são o endereço da conexão: driver (`jdbc:postgresql:`), host e porta (`localhost:5432`), nome do banco (`taskflow`) e depois usuário e senha. A linha `spring.jpa.hibernate.ddl-auto=update` manda o Hibernate **criar o que falta e acrescentar colunas novas** sem apagar o que já existe — é a configuração típica de desenvolvimento. `show-sql=true` imprime cada SQL gerado no console, ferramenta que você usará muito neste módulo para conferir o que a JPA está fazendo em seu nome.' },
    { t: 'code', lang: 'bash', caption: 'Sessão de teste com curl: os dados sobrevivem ao reinício', code: `# com a API rodando, crie uma tarefa
curl -s -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d '{"title":"Estudar JPQL","priority":"ALTA"}'
{"id":1,"title":"Estudar JPQL","description":null,"status":"PENDENTE","priority":"ALTA","createdAt":"2026-01-15T10:30:00"}

# pare a aplicacao (Ctrl+C) e inicie de novo: o dado continua la
curl -s http://localhost:8080/api/tasks
[{"id":1,"title":"Estudar JPQL","description":null,"status":"PENDENTE","priority":"ALTA","createdAt":"2026-01-15T10:30:00"}]

# filtro por status (derived query findByStatus)
curl -s "http://localhost:8080/api/tasks?status=PENDENTE"
[{"id":1,"title":"Estudar JPQL","description":null,"status":"PENDENTE","priority":"ALTA","createdAt":"2026-01-15T10:30:00"}]

# busca pelo titulo, sem diferenciar maiuscula (findByTitleContainingIgnoreCase)
curl -s "http://localhost:8080/api/tasks/search?titulo=JPQL"
[{"id":1,"title":"Estudar JPQL","description":null,"status":"PENDENTE","priority":"ALTA","createdAt":"2026-01-15T10:30:00"}]` },
    { t: 'p', text: 'A prova central do módulo está na segunda chamada: você parou e religou a aplicação, e a tarefa continuou lá com o mesmo `id` e o mesmo `createdAt` — na versão em memória do módulo 4, essa linha teria sido `[]`. As últimas duas chamadas mostram as consultas novas filtrando no banco, e não em uma lista já carregada: o `WHERE` foi gerado pelo Spring Data a partir do nome do método ou da consulta JPQL.' },
    { t: 'table', headers: ['Aspecto', 'Módulo 4 (em memória)', 'Módulo 5 (PostgreSQL)'], rows: [
      ['Onde os dados vivem', 'Um `Map` dentro da aplicação', 'Tabelas do PostgreSQL 17 em `localhost:5432`'],
      ['Camada de dados', '`TaskRepository` (interface) + `InMemoryTaskRepository`', '`TaskRepository extends JpaRepository<Task, Long>`'],
      ['Como o `id` é gerado', '`AtomicLong` na aplicação', '`@GeneratedValue(IDENTITY)` pelo banco'],
      ['Como a busca devolve "não achei"', '`Optional` já era o contrato', '`Optional` do `findById` do Spring Data, com `orElseThrow`'],
      ['Esquema das tabelas', 'não existe', 'criado pelo Hibernate com `ddl-auto=update`'],
      ['Reiniciar a aplicação', 'apaga todas as tarefas', 'preserva tudo o que foi gravado'],
    ] },
    { t: 'note', kind: 'info', title: 'Esquema automático agora, migrations depois', text: 'Neste módulo o esquema é mantido pelo Hibernate via `spring.jpa.hibernate.ddl-auto=update`, que é o suficiente para desenvolver e estudar JPA. O caminho profissional é versionar o esquema com **Flyway** — um script SQL por migração, aplicado na ordem e registrado em uma tabela de controle — e você o encontrará como desafio extra ao final. Aqui o PostgreSQL 17 roda instalado localmente; a imagem `postgres:17-alpine` em container entra no módulo 7, junto com o Docker.' },
  ],
  functionalRequirements: [
    'Manter o CRUD completo do módulo 4 nas mesmas rotas, com os mesmos códigos 200, 201, 204, 400 e 404 e o mesmo formato de `ApiError`',
    'Persistir as tarefas no PostgreSQL: reiniciar a aplicação mantém todos os dados, inclusive os criados antes do reinício',
    'Listar tarefas filtrando por status com `GET /api/tasks?status=PENDENTE`, usando a derived query `findByStatus`',
    'Buscar por trecho do título sem diferenciar maiúsculas com `GET /api/tasks/search?titulo=spring`, usando `findByTitleContainingIgnoreCase`',
    'Listar por prioridade com `GET /api/tasks/priority/{priority}` usando um método anotado com `@Query` em JPQL',
    'Cadastrar e listar comentários de uma tarefa (`POST /api/tasks/{id}/comments` respondendo 201 e `GET /api/tasks/{id}/comments` respondendo 200), com 404 quando a tarefa não existe',
    'Manter `Tag` (`@ManyToMany`) e `TaskDetail` (`@OneToOne`) modelados e persistidos junto da tarefa, com exclusão dos comentários em cascata ao remover a tarefa',
    'Criar o esquema automaticamente em desenvolvimento com `spring.jpa.hibernate.ddl-auto=update`, sem rodar script SQL manual',
  ],
  technicalRequirements: [
    'Spring Boot 4.1.2 com Java 21 e Maven, mantendo o package `com.javacademy.taskflow` e a estrutura em camadas do módulo 4',
    'Starters `spring-boot-starter-webmvc`, `spring-boot-starter-data-jpa` e `spring-boot-starter-validation` no `pom.xml`',
    'Driver `org.postgresql:postgresql` declarado sem versão no `pom.xml` (versão gerenciada pelo Spring Boot) e PostgreSQL 17 rodando em `localhost:5432` com o banco `taskflow`',
    '`application.properties` com `spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow`, usuário, senha e `spring.jpa.hibernate.ddl-auto=update`',
    '`Task` como `@Entity` com `@Id @GeneratedValue(strategy = GenerationType.IDENTITY)`, `@Enumerated(EnumType.STRING)` em `TaskStatus` e `Priority` e `createdAt` (`LocalDateTime`) preenchido em `@PrePersist`',
    '`TaskRepository extends JpaRepository<Task, Long>` com `findByStatus`, `findByTitleContainingIgnoreCase` e um método `@Query` JPQL para prioridade',
    'Service com `@Transactional` nos métodos de escrita e `@Transactional(readOnly = true)` nas consultas',
    'Entidades `Comment` (`@ManyToOne Task`), `Tag` (`@ManyToMany Task`) e `TaskDetail` (`@OneToOne Task`), todas com construtor sem argumentos, getters e setters',
  ],
  businessRules: [
    'Todas as regras do módulo 4 continuam valendo: título obrigatório com no máximo 100 caracteres, descrição opcional com no máximo 500 e padrões PENDENTE e MEDIA',
    'O `id` é gerado pelo banco no insert (IDENTITY) e o POST não aceita `id` no corpo como forma de definir o identificador',
    '`createdAt` é preenchido uma única vez no insert e nunca muda em atualização (coluna com `updatable = false`)',
    '`status` e `priority` são gravados como texto no banco (`EnumType.STRING`), preservando a leitura direta da tabela',
    'Toda busca por id usa `Optional` com `orElseThrow` em `TaskNotFoundException`, que vira 404 — nenhum caminho devolve `null`',
    'Comentário só existe vinculado a uma tarefa existente: comentar em id inexistente responde 404 e excluir a tarefa exclui os comentários em cascata',
    '`PUT` e `DELETE` de id inexistente respondem 404 com o mesmo `ApiError` do módulo 4, e a atualização não altera `createdAt`',
  ],
  suggestedStructure: {
    lang: 'plaintext',
    code: `taskflow-api/
├── pom.xml                            # + spring-boot-starter-data-jpa e driver postgresql
├── README.md
├── src/
│   ├── main/
│   │   ├── java/com/javacademy/taskflow/
│   │   │   ├── TaskFlowApplication.java
│   │   │   ├── controller/
│   │   │   │   └── TaskController.java
│   │   │   ├── service/
│   │   │   │   └── TaskService.java           # @Transactional nas escritas
│   │   │   ├── repository/
│   │   │   │   └── TaskRepository.java        # extends JpaRepository<Task, Long>
│   │   │   ├── model/
│   │   │   │   ├── Task.java                  # @Entity
│   │   │   │   ├── TaskStatus.java
│   │   │   │   ├── Priority.java
│   │   │   │   ├── Comment.java               # @ManyToOne Task
│   │   │   │   ├── Tag.java                   # @ManyToMany
│   │   │   │   └── TaskDetail.java            # @OneToOne Task
│   │   │   ├── dto/
│   │   │   │   ├── TaskRequest.java
│   │   │   │   ├── TaskResponse.java          # ganhou createdAt
│   │   │   │   ├── CommentRequest.java
│   │   │   │   └── CommentResponse.java
│   │   │   └── exception/
│   │   │       ├── TaskNotFoundException.java
│   │   │       ├── ApiError.java
│   │   │       └── GlobalExceptionHandler.java
│   │   └── resources/
│   │       └── application.properties         # datasource do PostgreSQL
│   └── test/java/com/javacademy/taskflow/
│       ├── service/TaskServiceTest.java
│       └── repository/TaskRepositoryTest.java # teste de integração (opcional)
└── casos-de-teste.md                         # requests e respostas esperados`,
  },
  steps: [
    'Suba o PostgreSQL 17 localmente, crie o banco com `CREATE DATABASE taskflow;` e valide a conexão antes de qualquer código: erro de datasource no Boot quase sempre é url, usuário ou senha',
    'Comece copiando o projeto do módulo 4: adicione `spring-boot-starter-data-jpa` e `org.postgresql:postgresql` no `pom.xml` e escreva o `application.properties` com o endereço do banco',
    'Transforme `Task` em `@Entity`: `@Id` com `IDENTITY`, `@Enumerated(EnumType.STRING)` nos dois enums, `createdAt` preenchido em `@PrePersist` e um construtor sem argumentos',
    'Apague `InMemoryTaskRepository` e faça `TaskRepository` estender `JpaRepository<Task, Long>`: o CRUD já vem pronto, e o service deve continuar compilando sem reescrever nada',
    'Ajuste `TaskService`: mantenha o `Optional` com `orElseThrow` em toda busca e anote as escritas com `@Transactional` e as consultas com `@Transactional(readOnly = true)`',
    'Acrescente as consultas: `findByStatus` ligado ao parâmetro `?status=`, `findByTitleContainingIgnoreCase` na rota `/search` e o método `@Query` JPQL em `/priority/{priority}`',
    'Modele `Comment`, `Tag` e `TaskDetail` com os relacionamentos para `Task` e exponha o endpoint de comentários, respeitando o 404 para tarefa inexistente',
    'Rode a bateria de `curl` do módulo 4, reinicie a aplicação e confirme que os dados continuam; depois confira a tabela no cliente do PostgreSQL',
  ],
  evaluationCriteria: [
    { criterion: 'Entidade `Task` JPA correta: id com geração automática, enums como texto, `createdAt` no insert e relacionamentos mapeados', weight: 25 },
    { criterion: '`TaskRepository` com o CRUD herdado do `JpaRepository` e as consultas (duas derived queries e um `@Query` JPQL) respondendo nos endpoints', weight: 20 },
    { criterion: 'Contrato REST do módulo 4 preservado: mesmas rotas, status 200/201/204/400/404, DTOs, validação e `ApiError`', weight: 20 },
    { criterion: 'Transação correta no service: `@Transactional` nas escritas, `readOnly = true` nas consultas e `Optional` com `orElseThrow` virando 404', weight: 15 },
    { criterion: 'Relacionamentos `Comment`, `Tag` e `TaskDetail` persistidos com a propriedade de dono certa e exclusão em cascata dos comentários', weight: 10 },
    { criterion: 'Ambiente configurado: PostgreSQL 17 acessível, `application.properties` completo e dados preservados após reiniciar a aplicação', weight: 10 },
  ],
  checklist: [
    '`./mvnw spring-boot:run` conecta no PostgreSQL sem erro de datasource e o log mostra a criação das tabelas',
    'A tabela `tasks` existe no banco com as colunas `id`, `title`, `description`, `status`, `priority` e `created_at`',
    'Criar, listar, buscar, atualizar e remover tarefa respondem com exatamente os mesmos status do módulo 4',
    '`GET /api/tasks?status=PENDENTE` devolve somente as tarefas pendentes',
    '`GET /api/tasks/search?titulo=SPRING` encontra a tarefa com título "estudar spring", sem diferenciar maiúscula',
    '`GET /api/tasks/priority/ALTA` responde com as tarefas de prioridade ALTA pelo caminho do `@Query`',
    'Reiniciar a aplicação preserva as tarefas e os valores de `createdAt` já gravados',
    'O `PUT` de uma tarefa existente atualiza título, descrição, status e prioridade sem alterar `createdAt`',
    '`POST /api/tasks/999/comments` responde 404 com o `ApiError`; com id válido, responde 201 com o comentário',
    'Excluir uma tarefa remove também os comentários associados a ela no banco',
    'Os métodos de escrita do `TaskService` têm `@Transactional` e as consultas têm `@Transactional(readOnly = true)`',
    '`GET /api/tasks` continua respondendo `[]` na primeira execução, antes de qualquer POST',
  ],
  extraChallenges: [
    'Flyway: mova o esquema para `src/main/resources/db/migration/V1__create_tables.sql`, troque o `ddl-auto` para `validate` e confira que nada quebra',
    'Endpoint de tags: `POST /api/tasks/{id}/tags` reutilizando a tag existente pelo nome ou criando uma nova, sempre ligada à tarefa',
    'Paginação: troque as listagens por métodos com `Pageable` e devolva o total de itens no header `X-Total-Count`',
    'JPQL com join: crie uma consulta que devolva as tarefas com ao menos um comentário, usando `select distinct t from Task t join t.comments`',
  ],
  hints: [
    'Antes de tocar no código, valide a conexão: suba o PostgreSQL, crie o banco com `CREATE DATABASE taskflow;` e confira url, usuário e senha — quase todo erro de datasource nasce aí',
    'O coração do módulo é uma troca de implementação: o service já fala com uma interface e já usa `Optional`, então apague a classe em memória e deixe `JpaRepository` responder no lugar dela',
    'Entidade JPA exige construtor sem argumentos e métodos de acesso para todos os campos persistentes: se o Hibernate reclamar de `Unable to instantiate default constructor`, é isso que falta',
    'Anote sempre os enums com `@Enumerated(EnumType.STRING)`: sem isso, o JPA grava o índice numérico e uma reordenação do enum quebra tudo o que já estava no banco',
    'Quando o nome do método não descrever a consulta, use `@Query` em JPQL referenciando a entidade (`select t from Task t`), não a tabela — e deixe `spring.jpa.show-sql=true` ligado para ver o SQL gerado',
  ],
  solution: [
    { t: 'p', text: 'Abaixo, a solução completa da versão com JPA, arquivo por arquivo. Onde uma peça não mudou em relação ao módulo 4 (`TaskStatus`, `Priority`, `TaskRequest`, `TaskNotFoundException`, `ApiError` e o `GlobalExceptionHandler`), ela é apenas listada — o código está no seu próprio projeto, pronto para reutilizar. Os comentários apontam as decisões; compare com a sua versão antes de copiar qualquer linha.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (bloco dependencies)', code: `<dependencies>
  <!-- Atende requisicoes HTTP e converte objetos em JSON -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>

  <!-- Bean Validation dos DTOs, igual ao modulo 4 -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
  </dependency>

  <!-- Spring Data JPA e Hibernate -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>

  <!-- Driver do PostgreSQL: a versao vem gerenciada pelo Boot -->
  <dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
  </dependency>

  <!-- Testes (escopo test) -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>` },
    { t: 'p', text: 'Repare em dois pontos: o driver do PostgreSQL **não tem `<version>`** — assim como os starters, ele é versionado pelo `spring-boot-starter-parent`, e isso garante compatibilidade com a versão do Hibernate que o Boot trouxe. E o `data-jpa` é o starter que traz Spring Data JPA e Hibernate juntos: você não declara nenhuma biblioteca de persistência à mão.' },
    { t: 'code', lang: 'properties', caption: 'application.properties', code: `spring.application.name=taskflow

# endereco do PostgreSQL 17 local (banco criado com CREATE DATABASE taskflow)
spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow
spring.datasource.username=postgres
spring.datasource.password=postgres

# em desenvolvimento: cria o que falta e acrescenta colunas novas, sem apagar dados
spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.properties.hibernate.format_sql=true` },
    { t: 'p', text: 'Com este arquivo e o starter no `pom.xml`, o Boot faz o resto na subida: localiza o driver, abre a conexão, cria o `EntityManagerFactory` e, no primeiro acesso, gera as tabelas das entidades que encontrar. `show-sql=true` e `format_sql=true` deixam cada consulta visível no console — abra o log depois de um `GET /api/tasks` e você verá o `select` com o `where` do filtro. Em produção, `ddl-auto` seria `validate` ou `none`; aqui `update` é a escolha de desenvolvimento.' },
    { t: 'code', lang: 'java', caption: 'Task.java', code: `package com.javacademy.taskflow.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.JoinTable;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String title;

    @Column(length = 500)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Priority priority;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    @ManyToMany
    @JoinTable(
            name = "task_tags",
            joinColumns = @JoinColumn(name = "task_id"),
            inverseJoinColumns = @JoinColumn(name = "tag_id"))
    private Set<Tag> tags = new HashSet<>();

    @OneToOne(mappedBy = "task", cascade = CascadeType.ALL, orphanRemoval = true)
    private TaskDetail detail;

    protected Task() {
    }

    public Task(String title, String description, TaskStatus status, Priority priority) {
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
    }

    @PrePersist
    void preencherCreatedAt() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public TaskStatus getStatus() { return status; }
    public void setStatus(TaskStatus status) { this.status = status; }
    public Priority getPriority() { return priority; }
    public void setPriority(Priority priority) { this.priority = priority; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public List<Comment> getComments() { return comments; }
    public Set<Tag> getTags() { return tags; }
    public TaskDetail getDetail() { return detail; }
    public void setDetail(TaskDetail detail) { this.detail = detail; }
}` },
    { t: 'p', text: 'Cada anotação tem um destino concreto na tabela: `@Id` + `@GeneratedValue(IDENTITY)` diz que o banco gera o `id`; `@Enumerated(EnumType.STRING)` garante que o valor gravado seja `PENDENTE` e não `0`; `@Column(length = 100)` cria a coluna `varchar(100)`; e `@PrePersist` dispara `preencherCreatedAt()` logo antes do insert, o que torna `createdAt` imutável junto com `updatable = false`. O construtor `protected` sem argumentos é exigência do JPA (o Hibernate o usa para carregar as entidades) e por isso não substitui o construtor completo. Os três relacionamentos já estão declarados aqui e detalhados nas próximas três classes.' },
    { t: 'code', lang: 'java', caption: 'Comment.java', code: `package com.javacademy.taskflow.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "comments")
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 300)
    private String text;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Comment() {
    }

    public Comment(String text, Task task) {
        this.text = text;
        this.task = task;
    }

    @PrePersist
    void preencherCreatedAt() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getText() { return text; }
    public Task getTask() { return task; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}` },
    { t: 'code', lang: 'java', caption: 'Tag.java', code: `package com.javacademy.taskflow.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "tags")
public class Tag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 40)
    private String name;

    protected Tag() {
    }

    public Tag(String name) {
        this.name = name;
    }

    public Long getId() { return id; }
    public String getName() { return name; }
}` },
    { t: 'code', lang: 'java', caption: 'TaskDetail.java', code: `package com.javacademy.taskflow.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "task_details")
public class TaskDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 200)
    private String assignee;

    @Column(name = "estimated_hours")
    private Integer estimatedHours;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    protected TaskDetail() {
    }

    public TaskDetail(String assignee, Integer estimatedHours, Task task) {
        this.assignee = assignee;
        this.estimatedHours = estimatedHours;
        this.task = task;
    }

    public Long getId() { return id; }
    public String getAssignee() { return assignee; }
    public Integer getEstimatedHours() { return estimatedHours; }
    public Task getTask() { return task; }
}` },
    { t: 'p', text: 'Os três relacionamentos seguem a mesma lógica: **quem tem a chave estrangeira é o lado dono**. Em `Comment` e `TaskDetail`, a coluna `task_id` está na própria tabela, então o `@ManyToOne`/`@OneToOne` dessas classes é o dono e o mapeamento inverso fica em `Task` (`mappedBy = "task"`). Já `Tag` não tem coluna de tarefa: o `@ManyToMany` gera a tabela de junção `task_tags` com as duas chaves, declarada pelo `@JoinTable`. `FetchType.LAZY` evita carregar a tarefa inteira quando você só quer o comentário — dentro de uma transação de leitura, a tarefa é buscada no banco apenas quando o código a acessar.' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow.repository;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByStatus(TaskStatus status);

    List<Task> findByTitleContainingIgnoreCase(String titulo);

    @Query("select t from Task t where t.priority = :priority order by t.createdAt desc")
    List<Task> buscarPorPrioridade(@Param("priority") Priority priority);
}` },
    { t: 'p', text: 'Estender `JpaRepository<Task, Long>` entrega de graça `save`, `findById`, `findAll`, `delete` e `count` — assinaturas idênticas às do contrato do módulo 4, por isso o service continuou compilando. As duas primeiras consultas são **derived queries**: o Spring Data monta o SQL a partir do nome do método (`findBy` + propriedade + `ContainingIgnoreCase`), sem você escrever consulta nenhuma. A terceira é JPQL escrito à mão: repare que `select t from Task t` fala com a **entidade** (`Task`, propriedade `createdAt`), não com a tabela — o Hibernate traduz para o dialeto do PostgreSQL.' },
    { t: 'note', kind: 'info', title: 'Arquivos que vêm do módulo 4 sem mudar', text: '`TaskStatus.java`, `Priority.java`, `TaskRequest.java`, `TaskNotFoundException.java`, `ApiError.java` e `GlobalExceptionHandler.java` continuam idênticos — a validação, o 400 e o 404 não dependem de onde os dados estão guardados. Os DTOs novos e o `TaskResponse`, que ganhou `createdAt`, estão abaixo.' },
    { t: 'code', lang: 'java', caption: 'TaskResponse.java', code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;

import java.time.LocalDateTime;

public record TaskResponse(
        Long id,
        String title,
        String description,
        TaskStatus status,
        Priority priority,
        LocalDateTime createdAt) {

    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority(),
                task.getCreatedAt());
    }
}` },
    { t: 'code', lang: 'java', caption: 'CommentRequest.java', code: `package com.javacademy.taskflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record CommentRequest(
        @NotBlank(message = "texto e obrigatorio")
        @Size(max = 300, message = "texto deve ter no maximo 300 caracteres")
        String text) {
}` },
    { t: 'code', lang: 'java', caption: 'CommentResponse.java', code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Comment;

import java.time.LocalDateTime;

public record CommentResponse(Long id, String text, Long taskId, LocalDateTime createdAt) {

    public static CommentResponse from(Comment comment) {
        return new CommentResponse(
                comment.getId(),
                comment.getText(),
                comment.getTask().getId(),
                comment.getCreatedAt());
    }
}` },
    { t: 'p', text: 'O `CommentResponse` segue a mesma receita do `TaskResponse`: um record imutável montado por `from(...)`. Repare que ele devolve `taskId` em vez do objeto `Task` inteiro — a resposta de um comentário não precisa arrastar a tarefa junto, e essa é a disciplina de DTO em prática. A validação do `CommentRequest` com `@NotBlank` e `@Size` funciona com o mesmo `@Valid` no controller, sem nenhuma linha nova de código de erro.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java', code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.dto.CommentRequest;
import com.javacademy.taskflow.dto.CommentResponse;
import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.exception.TaskNotFoundException;
import com.javacademy.taskflow.model.Comment;
import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> listarTodas(TaskStatus status) {
        List<Task> tarefas = status != null
                ? repository.findByStatus(status)
                : repository.findAll();
        return tarefas.stream().map(TaskResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public TaskResponse buscarPorId(Long id) {
        return TaskResponse.from(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> buscarPorTitulo(String titulo) {
        return repository.findByTitleContainingIgnoreCase(titulo).stream()
                .map(TaskResponse::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<TaskResponse> buscarPorPrioridade(Priority priority) {
        return repository.buscarPorPrioridade(priority).stream()
                .map(TaskResponse::from)
                .toList();
    }

    @Transactional
    public TaskResponse criar(TaskRequest request) {
        Task task = new Task(
                request.title().trim(),
                request.description(),
                request.status() != null ? request.status() : TaskStatus.PENDENTE,
                request.priority() != null ? request.priority() : Priority.MEDIA);
        return TaskResponse.from(repository.save(task));
    }

    @Transactional
    public TaskResponse atualizar(Long id, TaskRequest request) {
        Task task = buscarEntidade(id);
        task.setTitle(request.title().trim());
        task.setDescription(request.description());
        if (request.status() != null) {
            task.setStatus(request.status());
        }
        if (request.priority() != null) {
            task.setPriority(request.priority());
        }
        return TaskResponse.from(repository.save(task));
    }

    @Transactional
    public void remover(Long id) {
        Task task = buscarEntidade(id);
        repository.delete(task);
    }

    @Transactional
    public CommentResponse adicionarComentario(Long taskId, CommentRequest request) {
        Task task = buscarEntidade(taskId);
        Comment comentario = new Comment(request.text().trim(), task);
        task.getComments().add(comentario);
        repository.save(task);
        return CommentResponse.from(comentario);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> listarComentarios(Long taskId) {
        return buscarEntidade(taskId).getComments().stream()
                .map(CommentResponse::from)
                .toList();
    }

    private Task buscarEntidade(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));
    }
}` },
    { t: 'p', text: 'Compare este service com o do módulo 4: as regras de negócio (trim, padrões, 404) estão **idênticas**; o que apareceu são as anotações de transação e os três métodos de consulta novos. `@Transactional(readOnly = true)` nas leituras dá uma dica ao provedor de acesso a dados (otimiza, mas não altera nada); `@Transactional` nas escritas garante que cada operação seja atômica — ou tudo é gravado, ou nada é. Em `adicionarComentario`, o comentário entra pela coleção `comments` da tarefa e o `save` da tarefa propaga a gravação por `CascadeType.ALL`. O método privado `buscarEntidade` centraliza o `Optional` com `orElseThrow`, evitando repetir o 404 em sete lugares.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java', code: `package com.javacademy.taskflow.controller;

import com.javacademy.taskflow.dto.CommentRequest;
import com.javacademy.taskflow.dto.CommentResponse;
import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.service.TaskService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<TaskResponse> listar(@RequestParam(required = false) TaskStatus status) {
        return service.listarTodas(status);
    }

    @GetMapping("/{id}")
    public TaskResponse buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
    }

    @GetMapping("/search")
    public List<TaskResponse> buscarPorTitulo(@RequestParam String titulo) {
        return service.buscarPorTitulo(titulo);
    }

    @GetMapping("/priority/{priority}")
    public List<TaskResponse> buscarPorPrioridade(@PathVariable Priority priority) {
        return service.buscarPorPrioridade(priority);
    }

    @PostMapping
    public ResponseEntity<TaskResponse> criar(@Valid @RequestBody TaskRequest request) {
        TaskResponse criada = service.criar(request);
        URI location = URI.create("/api/tasks/" + criada.id());
        return ResponseEntity.created(location).body(criada);
    }

    @PutMapping("/{id}")
    public TaskResponse atualizar(@PathVariable Long id, @Valid @RequestBody TaskRequest request) {
        return service.atualizar(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        service.remover(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/comments")
    public ResponseEntity<CommentResponse> adicionarComentario(
            @PathVariable Long id, @Valid @RequestBody CommentRequest request) {
        CommentResponse comentario = service.adicionarComentario(id, request);
        URI location = URI.create("/api/tasks/" + id + "/comments/" + comentario.id());
        return ResponseEntity.created(location).body(comentario);
    }

    @GetMapping("/{id}/comments")
    public List<CommentResponse> listarComentarios(@PathVariable Long id) {
        return service.listarComentarios(id);
    }
}` },
    { t: 'p', text: 'O controller mantém os cinco endpoints originais e acrescenta quatro rotas novas. Duas decisões merecem atenção: `@RequestParam(required = false) TaskStatus status` faz do filtro um parâmetro opcional (sem ele, o service devolve a lista inteira), e o Spring resolve `/api/tasks/search` e `/api/tasks/priority/{priority}` **antes** de `/api/tasks/{id}`, porque caminho literal tem prioridade sobre trecho de variável — sem essa regra, `search` viraria um id inválido e responderia 400.' },
    { t: 'p', text: 'Como testar o conjunto: crie duas tarefas, reinicie a aplicação e liste de novo; filtre por `?status=` e por `/search`; poste um comentário, liste os comentários e tente os mesmos com um id inexistente para conferir o 404; depois exclua a tarefa e veja no banco que os comentários foram junto. Por fim, abra o console do PostgreSQL e confira a tabela `tasks` com `SELECT * FROM tasks;` — os valores de `status` e `priority` devem estar lá como texto.' },
    { t: 'ul', items: [
      '**A troca foi só na camada de dados**: `TaskController` e as regras do `TaskService` sobreviveram porque dependiam de uma interface, não de uma implementação — é a camada de arquitetura do módulo 4 sendo cobrada.',
      '**`@Transactional` é o muro de segurança**: sem ele, cada chamada ao repositório abriria sua própria conexão e uma falha no meio deixaria o banco em estado intermediário; com ele, a operação inteira é um pacote atômico.',
      '**`Optional` continuou obrigatório**: o `findById` do `JpaRepository` devolve `Optional`, então o `orElseThrow` do módulo 4 passou a valer sem ajuste nenhum — e o 404 continua saindo do mesmo lugar.',
      '**`@Enumerated(EnumType.STRING)` protege os dados**: o banco grava `PENDENTE`, não `0`, e uma futura reordenação do enum não descarrega os registros antigos.',
      '**Próximo passo**: no módulo 6 a API ganha usuários, registro e login com Spring Security — o `User` será a primeira entidade que não pode ser lida por qualquer um, e o contrato que você mantém aqui será protegido com tokens.',
    ] },
  ],
}
