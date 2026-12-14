export default {
  id: 'm5l10',
  moduleId: 'm5',
  number: 10,
  title: 'Persistindo a TaskFlow: evoluindo a API para o PostgreSQL',
  durationMinutes: 38,

  objectives: [
    'Mapear cada peça da API em memória do módulo 4 para a sua equivalente persistente',
    'Configurar pom.xml e application.properties para Spring Data JPA com PostgreSQL',
    'Adaptar o service para Optional do repositório com resposta 404 coerente',
    'Explicar por que o controller sobrevive intacto à migração',
    'Executar o fluxo completo da API persistente e diagnosticar falhas comuns de migração',
  ],

  prerequisites: [
    'Ter concluído a aula "Organização em camadas e arquitetura da TaskFlow API" do módulo 4',
    'Ter concluído a aula "Repositories e JpaRepository"',
    'Ter concluído a aula "Relacionamentos: @ManyToOne e @OneToMany"',
    'Ter concluído a aula "Transações e @Transactional"',
  ],

  intro: [
    { t: 'p', text: 'Este é o capítulo de fechamento do módulo. A TaskFlow API nasceu no módulo 4 guardando tarefas num `Map` em memória — funcional, testável e ótimo para aprender REST, mas com um defeito fatal: **reiniciou a aplicação, perdeu tudo**. Nas aulas 3 a 9 deste módulo você construiu, peça por peça, o arsenal para corrigir isso: entidade, repositório, consultas JPQL, relacionamentos e transações.' },
    { t: 'p', text: 'Agora o trabalho é de **evolução**, não de reescrita. Você vai percorrer o projeto do módulo 4 trocando cada componente pelo equivalente persistente: dependência no `pom.xml`, configuração de conexão, entidade no lugar do objeto solto, repositório no lugar do mapa, service adaptado para `Optional` — e o controller, a grande revelação, **sem nenhuma mudança**. Essa última parte é o teste final da arquitetura em camadas que você montou.' },
    { t: 'p', text: 'Ao final você terá a API completa rodando contra o PostgreSQL, um seed de dados de demonstração, o fluxo de `curl` com POST, GET, PUT e DELETE, a lista do que mudou e por quê, e o diagnóstico das falhas clássicas de migração. Também verá o horizonte: no módulo 6, segurança protege esses endpoints; no módulo 7, o Docker empacota tudo isso em ambiente reproduzível.' },
    { t: 'note', kind: 'info', title: 'Requisito da aula', text: 'Ter um PostgreSQL 17 rodando (local ou em máquina acessível) e a TaskFlow do módulo 4 à mão. Se você ainda não tem o banco, a aula 2 deste módulo cobriu a instalação e a criação do banco `taskflow` — retome ela antes de continuar.' },
  ],

  theory: [
    { t: 'h2', text: 'O ponto de partida: a API em memória do módulo 4' },
    { t: 'p', text: 'Antes de trocar peças, vale relembrar como a TaskFlow do módulo 4 estava montada: `TaskController` recebia HTTP e devolvia JSON, `TaskService` aplicava regra de negócio usando DTOs, e `InMemoryTaskRepository` guardava tudo num `Map<Long, Task>` com um `ConcurrentHashMap`. A arquitetura em camadas (aula 12 do módulo 4) existia justamente para que **só a camada de dados mudasse quando o banco chegasse** — e é exatamente o que você faz agora.' },
    { t: 'table', headers: ['Peça do módulo 4 (em memória)', 'Peça do módulo 5 (persistente)', 'O que mudou'], rows: [
      ['`spring-boot-starter-webmvc` no pom', '+ `spring-boot-starter-data-jpa` e driver `postgresql`', 'Dependências novas; versões herdadas do parent'],
      ['`Map<Long, Task>` no repositório', 'Tabela `task` no PostgreSQL, criada pelo Hibernate', 'Dados sobrevivem a reinícios'],
      ['`InMemoryTaskRepository` (classe)', '`TaskRepository extends JpaRepository<Task, Long>` (interface)', 'Implementação passa a ser do Spring Data'],
      ['`Map.get` + `null` no service', '`findById` devolvendo `Optional` + 404 explícito', 'Ausência vira decisão de API, não `null`'],
      ['`Map.put` / `remove`', '`save` / `deleteById`', 'Escritas viram SQL executado no banco'],
      ['`TaskController` e DTOs', '**Idênticos**', 'Nenhuma mudança: a recompensa das camadas'],
    ] },
    { t: 'p', text: 'Repare na última linha da tabela: controller e DTOs não mudam porque eles **nunca** falaram com o armazenamento. O service é o único ponto de contato do repositório, e ele já foi desenhado para trocar implementações (aula 2 do módulo 4, injeção de dependência). Migração bem-feita é isso: trocar o motor sem parar o carro.' },

    { t: 'h2', text: 'Dependências e configuração: pom.xml e application.properties' },
    { t: 'p', text: 'A primeira parada é o `pom.xml`. O starter `spring-boot-starter-data-jpa` traz Spring Data JPA, Hibernate e todo o suporte a transações — a mesma peça que você usou em todas as aulas deste módulo. O driver do PostgreSQL vem separado, e como o Boot gerencia versões, nenhuma linha de `<version>` é necessária:' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (fragmento das dependências novas)', code: `<dependencies>
  <!-- Ja existia no m4: atende HTTP e converte JSON -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>

  <!-- NOVO: Spring Data JPA + Hibernate + suporte a transacoes -->
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
  </dependency>

  <!-- NOVO: driver JDBC do PostgreSQL (versao gerenciada pelo Boot) -->
  <dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
  </dependency>
</dependencies>` },
    { t: 'p', text: 'O `scope` do driver é `runtime`: ele não é necessário para compilar (nenhum código importa classe do driver), apenas para rodar. Depois das dependências, a conexão vai para o `application.properties` — a propriedade `spring.datasource.url` segue o padrão JDBC (`jdbc:postgresql://host:porta/banco`) e é a primeira suspeita quando a aplicação não sobe:' },
    { t: 'code', lang: 'properties', caption: 'application.properties', code: `spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow
spring.datasource.username=postgres
spring.datasource.password=postgres

spring.jpa.hibernate.ddl-auto=update
spring.jpa.show-sql=true
spring.jpa.open-in-view=false` },
    { t: 'p', text: 'Cada linha tem função: as três primeiras abrem a conexão com o banco `taskflow` na porta padrão 5432; `ddl-auto=update` pede ao Hibernate para **criar/atualizar as tabelas** conforme as entidades (em desenvolvimento; produção usa migração de esquema gerenciada); `show-sql=true` imprime o SQL gerado, o melhor professor de tradução JPQL→SQL que existe; e `open-in-view=false` desliga o Open Session in View (a aula 9 discutiu o trade-off) para forçar você a ler tudo dentro do serviço, antes do fim da requisição.' },
    { t: 'note', kind: 'warn', title: 'Credenciais e porta', text: '`localhost:5432`, usuário e senha têm que ser os do **seu** PostgreSQL — se você criou o banco com outro usuário na aula 2, refaça a conta aqui. Trocar de porta também é comum quando outra instância do banco já ocupa a 5432: confira com `netstat -ano | findstr 5432` antes de culpar o código.' },

    { t: 'h2', text: 'A entidade Task no lugar do mapa em memória' },
    { t: 'p', text: 'A classe `Task` do módulo 4 era um POJO com id, título, descrição, status, prioridade e data. Agora ela ganha as anotações que você praticou na aula 3 — cada `@Column` define a restrição no DDL, cada `@Enumerated(STRING)` garante que o enum vira texto legível na tabela, e o `@Id` com `IDENTITY` deixa o banco gerar a chave:' },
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

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    protected Task() {
    }

    public Task(String title, String description, TaskStatus status, Priority priority) {
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
        this.createdAt = LocalDateTime.now();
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

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }
}` },
    { t: 'p', text: 'Três detalhes do arquivo merecem destaque. O **`protected Task()`** é obrigatório: é o construtor que o Hibernate usa ao ler uma linha do banco (não confie nele para criar dados de negócio). O **`protected`/`public` com argumentos** continua sendo o caminho da aplicação, e nele você já inicializa `createdAt` — a coluna `created_at` nasce preenchida. E o `@Column(nullable = false)` em `title`, `status`, `priority` e `createdAt` faz o DDL sair com as constraints certas sem você escrever uma linha de SQL: a entidade **é** a documentação do esquema.' },
    { t: 'note', kind: 'tip', title: 'E os relacionamentos?', text: 'Nesta aula o foco é a migração da tarefa em si. `Comment`, `Tag` e `TaskDetail` (aulas 7 e 8) entram da mesma forma: declare os campos com as anotações, adicione as coleções à `Task` e o Hibernate cria `comment`, `tag` e `task_tags` junto — o `ddl-auto=update` cuida disso no primeiro boot.' },

    { t: 'h2', text: 'Service e repository: Optional, 404 e o resto que se mantém' },
    { t: 'p', text: 'O repositório vira uma interface de uma linha — todo o comportamento de CRUD vem do `JpaRepository`, e os métodos customizados da aula 6 (`@Query`) são acrescentados quando precisar:' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {
}` },
    { t: 'p', text: 'O `TaskService` é onde a migração exige decisão de código. O `Map.get` devolvia `null` quando o id não existia, e o service repassava o null adiante. O `findById` do JPA devolve **`Optional`**, e o `orElseThrow` transforma ausência em exceção — que o tratador global de exceções (aula 11 do módulo 4) converte em 404:' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento: método buscarPorId)', code: `    @Transactional(readOnly = true)
    public TaskDTO buscarPorId(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));
        return toDTO(task);
    }` },
    { t: 'p', text: 'O percurso do fragmento: `findById(id)` devolve `Optional<Task>` — vazio se não houver linha —; o `orElseThrow` com `NoSuchElementException` encerra o método na hora em que o id não existe, e a mensagem alimenta o corpo do 404 que o `@RestControllerAdvice` já devolve (padrão do módulo 4). Se a linha existe, `toDTO(task)` faz a mesma conversão DTO que existia antes: **o resto do service — criação, atualização, listagem, regra de negócio — muda só na origem dos dados**, e os métodos de escrita trocam `map.put` por `save`. Por isso o `@Transactional` da aula 9 passa a morar aqui, no service.' },
    { t: 'p', text: 'E o controller? **Não muda.** Ele continua recebendo `TaskDTO`, chamando `taskService` e devolvendo `ResponseEntity` — porque nunca soube se o dado vinha de um `HashMap` ou do PostgreSQL. Esse é o retorno prático da arquitetura em camadas do módulo 4: o custo da migração foi concentrado onde a mudança é natural (configuração e camada de dados), e a superfície HTTP — contrato com o cliente — ficou estável.' },

    { t: 'h2', text: 'Execução: dados iniciais e o fluxo completo com curl' },
    { t: 'p', text: 'Banco configurado e entidades prontas, a aplicação cria as tabelas no primeiro boot. Para não começar com a tela vazia, um `CommandLineRunner` semeia dados de demonstração — ele roda uma vez, após o contexto estar pronto:' },
    { t: 'code', lang: 'java', caption: 'TaskFlowDataSeeder.java', code: `package com.javacademy.taskflow;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class TaskFlowDataSeeder implements CommandLineRunner {

    private final TaskRepository taskRepository;

    public TaskFlowDataSeeder(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Override
    public void run(String[] args) {
        if (taskRepository.count() == 0) {
            taskRepository.save(new Task("Estudar JPQL",
                    "Revisar consultas com @Query", TaskStatus.EM_ANDAMENTO, Priority.ALTA));
            taskRepository.save(new Task("Revisar o modulo 4",
                    "Controllers, services e DTOs", TaskStatus.PENDENTE, Priority.MEDIA));
        }
    }
}` },
    { t: 'p', text: 'A linha `if (taskRepository.count() == 0)` é o que torna o seed **idempotente**: ele só semeia num banco vazio, então reiniciar a aplicação não duplica dados — algo que o `Map` em memória nem precisava se preocupar. Com a aplicação no ar (`./mvnw spring-boot:run`), o fluxo completo da API pode ser exercitado. As requisições abaixo usam `curl` e mostram as respostas reais do contrato:' },
    { t: 'code', lang: 'bash', caption: 'Terminal — fluxo completo da TaskFlow persistente', code: `# 1. Criar tarefa (201 Created, devolve o JSON com id gerado pelo banco)
curl -X POST http://localhost:8080/api/tasks \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Escrever o artigo","description":"Rascunho inicial","status":"PENDENTE","priority":"ALTA"}'

# 2. Listar todas (200, inclui as do seed e a criada acima)
curl http://localhost:8080/api/tasks

# 3. Buscar uma por id (200, ou 404 se nao existir)
curl http://localhost:8080/api/tasks/1

# 4. Atualizar (200 — PUT completo substitui os campos enviados)
curl -X PUT http://localhost:8080/api/tasks/1 \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Escrever o artigo","description":"Revisado","status":"EM_ANDAMENTO","priority":"MEDIA"}'

# 5. Remover (204 No Content — e a linha some da tabela task)
curl -X DELETE http://localhost:8080/api/tasks/1` },
    { t: 'p', text: 'Percorra o fluxo: no passo 1, o POST devolve `201` com o corpo contendo `"id": 3` (ou o próximo da sequência) — o valor veio do `IDENTITY` do banco, não de um contador em memória. No passo 3, busque o mesmo id **depois de reiniciar a aplicação**: a tarefa continua lá, eis a diferença central deste módulo. No passo 4, o PUT devolve `200` com o status já `EM_ANDAMENTO`; no passo 5, o `DELETE` responde `204` e uma nova listagem (passo 2) não mostra mais o registro. Se algum passo devolver erro, comece pela seção seguinte.' },

    { t: 'h2', text: 'O que mudou, armadilhas da migração e o que vem a seguir' },
    { t: 'p', text: 'Faça o balanço: as dependências e a configuração mudaram, a entidade ganhou anotações, o repositório virou interface de uma linha, o service adaptou leitura para `Optional` com 404 e ganhou `@Transactional` — e **controller e DTOs continuaram intactos**. Cada troca correspondia a uma aula deste módulo: 2 (conexão), 3 (entidade), 4 e 5 (repositório), 6 (consultas), 7 e 8 (relacionamentos), 9 (transações). O módulo inteiro foi uma migração conduzida peça a peça.' },
    { t: 'p', text: 'As falhas abaixo concentram 90% dos problemas de primeira execução. Leia a mensagem de erro por inteiro antes de mudar qualquer linha — ela quase sempre aponta a causa:' },
    { t: 'table', headers: ['Sintoma', 'Causa provável', 'Correção'], rows: [
      ['`Connection refused: localhost:5432`', 'PostgreSQL parado ou em outra porta', 'Suba o serviço do banco e confira a porta com o cliente'],
      ['`password authentication failed`', 'Usuário/senha diferentes dos do `application.properties`', 'Alinhe credenciais com as do seu PostgreSQL'],
      ['`relation "task" does not exist`', '`ddl-auto` ausente/desenabilitado ou banco errado', 'Defina `spring.jpa.hibernate.ddl-auto=update` e confirme o banco na URL'],
      ['Aplicação sobe mas lista vazia sem erro', 'Apontando para banco diferente do que você popula', 'Confira a URL, usuário e banco no log de conexão'],
      ['`NoSuchBeanDefinitionException` no repositório', 'Entidade/repositório fora do pacote escaneado', 'Mova para `com.javacademy.taskflow`, sob `TaskFlowApplication`'],
    ] },
    { t: 'p', text: 'Vale destacar a última linha da tabela: o `@SpringBootApplication` faz varredura de componentes **a partir do próprio pacote**, e repositories são beans. Uma classe criada em outro pacote (fora de `com.javacademy.taskflow`) simplesmente não é encontrada — o erro aparece na inicialização, mencionando o tipo que faltou. Depois que a lista estiver limpa e o fluxo de `curl` passando, você tem uma API persistente: é o momento de olhar adiante.' },
    { t: 'p', text: 'Dois módulos se abrem a partir daqui. No **módulo 6, Spring Security e JWT**, os endpoints que você protegerá são exatamente estes: `/api/tasks` passa a exigir token autenticado, e entidade `User` entra no modelo — nada disso foi antecipado aqui de propósito. No **módulo 7, Docker**, a mesma aplicação e o mesmo PostgreSQL são empacotados em imagens e subidos com Docker Compose: a configuração de conexão que você escreveu em `application.properties` passará a apontar para o serviço do compose. Cada módulo usa esta API como base — por isso a migração precisava ficar sólida.' },
    { t: 'note', kind: 'tip', title: 'Antes de seguir', text: 'Rode o fluxo de `curl` completo, reinicie a aplicação e liste de novo: dados persistindo é a prova de que o módulo cumpriu a promessa. Se algum passo falhou, use a tabela de armadilhas e o `show-sql=true` para enxergar o SQL — a tradução JPQL→SQL na tela fecha o ciclo de todas as aulas.' },
  ],

  commonMistakes: [
    { title: 'Esquecer o driver do PostgreSQL no pom.xml', text: 'Ter `spring-boot-starter-data-jpa` sem o `org.postgresql:postgresql` faz a aplicação falhar na inicialização com erro de classe não encontrada ou driver não registrado para a URL `jdbc:postgresql://`. Toda funcionalidade começa no `pom.xml` — adicione o driver com `scope runtime` antes de mexer em qualquer propriedade.' },
    { title: 'Assumir que o banco é criado mesmo sem ddl-auto', text: 'Sem `spring.jpa.hibernate.ddl-auto=update` (ou com valor `none`), o Hibernate não gera nada e o primeiro `SELECT` falha com `relation "task" does not exist`. Em desenvolvimento, mantenha o `update`; em produção, o esquema passa a ser gerido por migrações — mas essa é outra configuração, não o default silencioso.' },
    { title: 'Tratar Optional como se fosse null antigo', text: 'Copiar o código do módulo 4 e comparar `task == null` depois do `findById` não compila: o retorno é `Optional<Task>`. O padrão correto é `orElseThrow` com uma exceção que o tratador global converte em 404. Deixar `orElse(null)` repassa o null e derruba o serviço na conversão de DTO, com erro confuso.' },
    { title: 'Esquecer que o controller deve continuar igual', text: 'A tentação de "melhorar" o controller durante a migração abre mão do ganho da arquitetura e espalha mudanças pelo contrato HTTP. Controller e DTOs não tocam no armazenamento: qualquer ajuste deles aqui é sinal de que a mudança está sendo feita na camada errada — volte ao service.' },
    { title: 'Culpar o código antes de conferir conexão e credenciais', text: 'A grande maioria dos erros de primeira execução é de infraestrutura: banco parado, porta errada, usuário ou senha trocados, banco diferente do que o script populou. Leia a mensagem inteira, confira `spring.datasource.url`, usuário e senha, e só depois investigue entidade e mapeamento.' },
  ],

  bestPractices: [
    { title: 'Migre uma camada por vez e valide a cada troca', text: 'Dependência, configuração, entidade, repositório, service: cada etapa deve deixar a aplicação subindo antes da próxima. Quando algo quebra, você sabe exatamente qual troca causou — muito melhor do que trocar tudo e descobrir o problema com dez mudanças pendentes.' },
    { title: 'Use show-sql em desenvolvimento como ferramenta de aprendizado', text: 'Ver o SQL gerado para cada `save` e `findById` amarra o JPQL da aula 6 ao banco real e revela consultas inesperadas (como N+1). Desligue em produção: o log polui e revela estrutura do esquema sem necessidade.' },
    { title: 'Deixe o seed idempotente com uma checagem de estado', text: 'A guarda `count() == 0` permite reiniciar a aplicação quantas vezes quiser sem duplicar dados de demonstração. Dados de teste devem ser reproduzíveis — em ambiente compartilhado, seed sem guarda é fonte de dúvida sobre a origem de cada linha.' },
    { title: 'Faça do 404 uma decisão única no service', text: 'Centralizar a ausência em `orElseThrow` (e o mapeamento da exceção no `@RestControllerAdvice`) evita resposta 404 espalhada por métodos. Quem chegar a essa regra em um lugar, reaproveita o tratador em todos os endpoints — inclusive nos que o módulo 6 vai proteger.' },
    { title: 'Reinicie e liste: prove a persistência antes de avançar', text: 'O teste real da migração é sobreviver a um restart. Antes de seguir para o módulo 6, perca o dado, reinicie, recupere: se ele volta, o módulo 5 fez o que prometeu; se não, use o `show-sql` e a tabela de armadilhas agora, não na véspera da entrega.' },
  ],

  summary: [
    { t: 'p', text: 'Fechamento do módulo: a TaskFlow API saiu do `Map` em memória e passou a persistir no PostgreSQL — **evoluindo cada camada, sem reescrever a arquitetura**.' },
    { t: 'ul', items: [
      'Dependências novas no `pom.xml`: `spring-boot-starter-data-jpa` e driver `org.postgresql:postgresql` (`scope runtime`), sem `<version>`.',
      'Conexão em `application.properties`: URL `jdbc:postgresql://localhost:5432/taskflow`, credenciais, `ddl-auto=update` e `show-sql=true`.',
      '`Task` virou entidade (`@Entity`, `@Id` IDENTITY, `@Enumerated(STRING)`, `@Column` com restrições) e ganhou construtor protegido para o JPA.',
      '`TaskRepository` é `interface extends JpaRepository<Task, Long>` — CRUD pronto, consultas extras com `@Query` quando precisar.',
      'O service trocou `Map.get` por `findById` + `orElseThrow`, produzindo 404 coerente; escritas usam `save` e `deleteById`.',
      '**Controller e DTOs não mudaram** — a recompensa da arquitetura em camadas do módulo 4.',
      'Seed com `CommandLineRunner` idempotente (`count() == 0`) garante dados de demonstração sem duplicar.',
      'Falhas clássicas: porta 5432 parada, credenciais erradas, `ddl-auto` ausente, entidade fora do pacote escaneado.',
    ] },
    { t: 'note', kind: 'info', title: 'Para onde vamos', text: 'Módulo 6: Spring Security e JWT protegem exatamente estes endpoints e introduzem a entidade `User`. Módulo 7: Docker empacota a aplicação e o PostgreSQL em ambiente reproduzível. A TaskFlow persistente é a base dos dois.' },
  ],

  exercises: [
    {
      id: 'm5l10e1',
      type: 'mc',
      question: 'Quais dependências devem ser adicionadas ao pom.xml da TaskFlow para persistir no PostgreSQL com Spring Data JPA?',
      options: [
        'Apenas spring-boot-starter-data-jpa, porque o driver vem embutido nele',
        'spring-boot-starter-data-jpa e org.postgresql:postgresql (scope runtime)',
        'Apenas org.postgresql:postgresql e spring-boot-starter-webmvc',
        'spring-boot-starter-jdbc e uma classe ManualDriver escrita à mão',
      ],
      answer: 1,
      explanation: 'O `spring-boot-starter-data-jpa` traz Spring Data, Hibernate e transações, mas **não** inclui driver de banco: o `org.postgresql:postgresql` é obrigatório, normalmente com `scope runtime` (só é preciso na execução). O driver não vem embutido (alternativa 1); webmvc já existe e não resolve conexão (alternativa 3); e não se escreve driver manual (alternativa 4).',
    },
    {
      id: 'm5l10e2',
      type: 'tf',
      question: 'Após migrar a TaskFlow para o PostgreSQL, o TaskController precisa ser alterado para buscar os dados no TaskRepository diretamente.',
      answer: false,
      explanation: 'O controller **não muda**: ele nunca falou com o armazenamento, apenas com o service. Buscar dados no repositório a partir do controller misturaria camadas — o inverso do desenho do módulo 4 — e espalharia a dependência de persistência pela API. O `TaskService` continua sendo o único ponto de contato do `TaskRepository`, e é nele que a migração concentrou as mudanças de código.',
    },
    {
      id: 'm5l10e3',
      type: 'code',
      question: 'Este é o método do service no módulo 4, quando o repositório era um Map. Após a migração (findById devolve Optional), qual é a implementação correta de buscarPorId?',
      code: `public TaskDTO buscarPorId(Long id) {
    Task task = taskRepository.findById(id);
    if (task == null) {
        return null;
    }
    return toDTO(task);
}`,
      lang: 'java',
      options: [
        'Manter o código como está, porque Optional se comporta como null nas comparações',
        'Substituir por taskRepository.findById(id).orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id)), devolvendo toDTO(task) depois',
        'Trocar apenas if (task == null) por if (task.isEmpty()), mantendo o restante do método',
        'Envolver tudo em try/catch(Exception e) e devolver null no catch',
      ],
      answer: 1,
      explanation: 'Com `Optional`, a ausência é tratada na própria chamada: `orElseThrow` lança `NoSuchElementException` com mensagem clara, que o `@RestControllerAdvice` converte em **404** — resposta coerente para id inexistente. Manter a comparação com `null` nem compila (alternativa 1); `isEmpty()` exigiria reescrever o restante, pois `task` deixou de ser `Task` (alternativa 3); e engolir com `catch` devolvendo null reproduz o pior padrão do código antigo (alternativa 4).',
    },
    {
      id: 'm5l10e4',
      type: 'short',
      question: 'Explique por que o TaskController da TaskFlow não precisou de nenhuma alteração quando a aplicação passou a usar PostgreSQL, e o que isso revela sobre a arquitetura em camadas.',
      keywords: [
        ['controller', 'http', 'endpoint'],
        ['service', 'camada', 'desacopl'],
        ['repositori', 'banco', 'armazen', 'fonte dos dados'],
      ],
      answerText: 'O controller só depende do TaskService e dos DTOs, nunca do armazenamento, então a troca do Map pelo PostgreSQL aconteceu inteiramente abaixo dele, na camada de dados. Isso revela que a arquitetura em camadas cumpriu seu papel: cada responsabilidade está isolada e a mudança de implementação do repositório não propagou para as demais camadas nem alterou o contrato HTTP.',
      explanation: 'A resposta precisa mostrar a **cadeia de dependência** (controller → service → repositório) e a consequência (mudança confinada à camada de dados, contrato estável). É o conceito de baixo acoplamento do módulo 4 pagando a conta na prática: o custo da migração foi proporcional ao que mudou, não ao tamanho do sistema.',
    },
    {
      id: 'm5l10e5',
      type: 'mc',
      question: 'A aplicação sobe, mas qualquer consulta falha com `relation "task" does not exist`. Qual é a correção mais provável?',
      options: [
        'Adicionar @Entity na classe Task, porque a anotação está faltando',
        'Definir spring.jpa.hibernate.ddl-auto=update e confirmar que a URL aponta para o banco esperado',
        'Trocar a porta do servidor HTTP, porque 8080 conflita com o banco',
        'Remover o @GeneratedValue, pois é ele que impede a criação da tabela',
      ],
      answer: 1,
      explanation: 'A mensagem diz que **a tabela não existe** no banco consultado: ou o Hibernate nunca criou (falta `ddl-auto=update`, ou está em `none`) ou a URL aponta para outro banco. Essa é a combinação correta de correção. Sem `@Entity` a aplicação nem iniciaria (alternativa 1); a porta do HTTP não tem relação com a do banco (alternativa 3); e `@GeneratedValue` define como a chave nasce, não se a tabela existe (alternativa 4).',
    },
  ],

  challenge: {
    id: 'm5l10c1',
    title: 'Migração final da TaskFlow',
    fileName: 'TaskService.java',
    prompt: `Você recebeu o TaskService do módulo 4, que persiste em memória com um Map<Long, Task>. Refatore-o para a versão persistente com Spring Data JPA, mantendo o contrato HTTP inalterado:

1. Substitua o Map e os métodos auxiliares de armazenamento pela injeção de TaskRepository (interface extends JpaRepository<Task, Long>), via construtor.
2. listar(): devolve a conversão para DTO de taskRepository.findAll(), na mesma ordem de lógica do código original.
3. buscarPorId(Long id): usa findById com orElseThrow lançando NoSuchElementException com mensagem informando o id não encontrado — ausência vira 404 via tratador global, não null.
4. criar(TaskDTO dto): monta a entidade com os dados do DTO e persiste com taskRepository.save, devolvendo o DTO de resposta com o id gerado pelo banco.
5. atualizar(Long id, TaskDTO dto): localiza com findById + orElseThrow, atualiza os campos da entidade (mantendo createdAt original) e salva com save.
6. remover(Long id): localiza com findById + orElseThrow e chama taskRepository.delete(task).
7. Declare os métodos de leitura com @Transactional(readOnly = true) e os de escrita com @Transactional, explicando em comentários por que o controller não mudou.

O controller e os DTOs permanecem exatamente como estão no módulo 4 — a restrição central deste desafio.`,
    starterCode: `package com.javacademy.taskflow;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class TaskService {

    private final Map<Long, Task> tarefas = new ConcurrentHashMap<>();
    private long proximoId = 1;

    public List<TaskDTO> listar() {
        return tarefas.values().stream().map(this::toDTO).toList();
    }

    public TaskDTO buscarPorId(Long id) {
        Task task = tarefas.get(id);          // devolvia null: era tratado adiante
        return toDTO(task);
    }

    public TaskDTO criar(TaskDTO dto) {
        Task task = new Task(dto.title(), dto.description(), dto.status(), dto.priority());
        task.setId(proximoId++);
        tarefas.put(task.getId(), task);
        return toDTO(task);
    }

    public TaskDTO atualizar(Long id, TaskDTO dto) {
        Task task = tarefas.get(id);
        task.setTitle(dto.title());
        task.setDescription(dto.description());
        task.setStatus(dto.status());
        task.setPriority(dto.priority());
        return toDTO(task);
    }

    public void remover(Long id) {
        tarefas.remove(id);
    }

    private TaskDTO toDTO(Task task) {
        return new TaskDTO(task.getId(), task.getTitle(), task.getDescription(),
                task.getStatus(), task.getPriority());
    }
}`,
    criteria: [
      'O Map, o campo proximoId e a lógica de contador desaparecem; o serviço recebe TaskRepository pelo construtor',
      'buscarPorId, atualizar e remover usam findById com orElseThrow (não retornam null nem tratam Optional com get solto)',
      'criar e atualizar persistem com taskRepository.save, e remover usa taskRepository.delete sobre a entidade carregada',
      'Os métodos de leitura estão com @Transactional(readOnly = true) e os de escrita com @Transactional',
      'Os comentários do código explicam a ausência de mudança no controller e o papel do orElseThrow no 404',
      'A assinatura pública dos métodos (nomes, parâmetros e DTOs) permanece idêntica à do código original do módulo 4',
    ],
    modelSolution: [
      { t: 'p', text: 'A versão persistente mantém as mesmas assinaturas e o mesmo `toDTO`; o que muda é a fonte dos dados (`TaskRepository` no lugar do `Map`) e o tratamento de ausência (`orElseThrow` no lugar do `null`). Os comentários destacam as decisões exigidas nos critérios.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java',
        code: `package com.javacademy.taskflow;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    // O Map virou o TaskRepository: a camada de dados foi substituida,
    // mas este service continua sendo o unico ponto que fala com ela.
    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    @Transactional(readOnly = true)
    public List<TaskDTO> listar() {
        return taskRepository.findAll().stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public TaskDTO buscarPorId(Long id) {
        // Optional do findById vira 404: a ausencia sobe como excecao e o
        // @RestControllerAdvice (m4l11) converte NoSuchElementException em 404.
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));
        return toDTO(task);
    }

    @Transactional
    public TaskDTO criar(TaskDTO dto) {
        Task task = new Task(dto.title(), dto.description(), dto.status(), dto.priority());
        // O id vem do IDENTITY do banco, nao de um contador em memoria.
        Task salva = taskRepository.save(task);
        return toDTO(salva);
    }

    @Transactional
    public TaskDTO atualizar(Long id, TaskDTO dto) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));
        task.setTitle(dto.title());
        task.setDescription(dto.description());
        task.setStatus(dto.status());
        task.setPriority(dto.priority());
        // save de entidade existente atualiza (merge) a linha correspondente.
        return toDTO(taskRepository.save(task));
    }

    @Transactional
    public void remover(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));
        taskRepository.delete(task);
    }

    private TaskDTO toDTO(Task task) {
        return new TaskDTO(task.getId(), task.getTitle(), task.getDescription(),
                task.getStatus(), task.getPriority());
    }
}`,
      },
      { t: 'p', text: 'O controller **não recebe nenhuma alteração**: ele continua chamando `listar`, `buscarPorId`, `criar`, `atualizar` e `remover` com os mesmos DTOs. Essa estabilidade é a prova do desenho em camadas — a migração inteira coube no service e na camada de dados, e o contrato HTTP (rotas, códigos de status, JSON) sobreviveu intacto.' },
      { t: 'p', text: 'Com este serviço e o `pom.xml`/`application.properties` da aula, a TaskFlow está persistente: os cinco endpoints respondem contra o PostgreSQL, dados sobrevivem a reinícios, e os métodos de escrita rodam dentro de transação com rollback garantido para exceções não checadas. É a base que os módulos 6 (segurança) e 7 (Docker) vão proteger e empacotar.' },
    ],
  },
};
