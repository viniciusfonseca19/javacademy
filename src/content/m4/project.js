export default {
  id: 'p4',
  moduleId: 'm4',
  name: 'TaskFlow API v1 (em memória)',
  tagline: 'A primeira versão da TaskFlow API: CRUD completo em camadas, com validação e tratamento global de erros, sem banco de dados.',
  context:
    'Nas aulas deste módulo você viu as peças separadas: inversão de controle, injeção de dependência, Maven, HTTP, controllers, services, DTOs, Bean Validation e tratamento de exceções. Sozinhas, cada uma parece simples; o projeto é a primeira vez que elas precisam conversar dentro do mesmo sistema. Aqui você monta a TaskFlow API v1 do zero, seguindo a arquitetura em camadas da aula 12, e sai do módulo com uma API REST funcional, verificada por curl e coberta por testes unitários do service. Os dados ficam em memória de propósito: a persistência em banco é assunto do módulo 5, e separar as duas curvas evita que você tente resolver tudo ao mesmo tempo.',
  objective:
    'Construir a TaskFlow API v1: uma API REST de tarefas com CRUD completo, arquitetura em camadas, validação de entrada e tratamento global de erros, mantendo os dados apenas em memória.',
  description: [
    { t: 'p', text: 'A **TaskFlow API v1** é uma API REST que gerencia tarefas: cada tarefa tem título, descrição, status e prioridade. Ela expõe as cinco operações de CRUD em duas rotas — `/api/tasks` e `/api/tasks/{id}` — e devolve sempre JSON. Enquanto a aplicação estiver rodando, os dados vivem em um `Map` dentro do repositório; parar o programa zera tudo, e esse é o comportamento esperado desta versão: o foco do módulo é a arquitetura, não o armazenamento.' },
    { t: 'ul', items: [
      '**Listar**: `GET /api/tasks` responde 200 com o array de tarefas, que é `[]` quando nada foi criado.',
      '**Buscar**: `GET /api/tasks/{id}` responde 200 com a tarefa ou 404 com o corpo `ApiError` quando o id não existe.',
      '**Criar**: `POST /api/tasks` valida o JSON, gera o id e responde 201 com o header `Location` e a tarefa criada.',
      '**Atualizar**: `PUT /api/tasks/{id}` aplica as mudanças e responde 200 com a tarefa nova; id inexistente responde 404.',
      '**Remover**: `DELETE /api/tasks/{id}` responde 204 sem corpo; tentar remover de novo responde 404.',
    ] },
    { t: 'code', lang: 'bash', caption: 'Sessão de teste com curl (exemplo de comportamento)', code: `# criar uma tarefa sem informar status
curl -i -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d '{"title":"Estudar Spring Boot","description":"Aulas 7 a 12","priority":"ALTA"}'

HTTP/1.1 201 Created
Location: /api/tasks/1
Content-Type: application/json

{"id":1,"title":"Estudar Spring Boot","description":"Aulas 7 a 12","status":"PENDENTE","priority":"ALTA"}

# titulo vazio: a Bean Validation responde 400
curl -i -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d '{"title":""}'

HTTP/1.1 400 Bad Request
{"status":400,"message":"Dados invalidos","timestamp":"2026-01-15T10:30:00","campos":["title: titulo e obrigatorio"]}

# id que nao existe
curl -i http://localhost:8080/api/tasks/999

HTTP/1.1 404 Not Found
{"status":404,"message":"Tarefa nao encontrada: id 999","timestamp":"2026-01-15T10:31:00","campos":[]}` },
    { t: 'p', text: 'A sessão acima mostra o contrato que você precisa entregar. Repare em três detalhes: o POST **não enviou `status`** e a API o completou como `PENDENTE` antes de responder; o 400 devolve a lista de campos inválidos em `campos`, e não um HTML genérico; e o 404 traz a mensagem com o id pedido. Nenhuma das respostas contém stack trace — o `@RestControllerAdvice` é quem garante isso.' },
    { t: 'table', headers: ['Método e rota', 'Sucesso', 'Erros esperados', 'Camada que decide'], rows: [
      ['`GET /api/tasks`', '200 com array JSON', 'nenhum', '`TaskController.listar`'],
      ['`GET /api/tasks/{id}`', '200 com a tarefa', '404 quando o id não existe', '`TaskController.buscarPorId`'],
      ['`POST /api/tasks`', '201 com `Location` e corpo', '400 na validação do corpo', '`TaskController.criar`'],
      ['`PUT /api/tasks/{id}`', '200 com a tarefa atualizada', '400 na validação, 404 id inexistente', '`TaskController.atualizar`'],
      ['`DELETE /api/tasks/{id}`', '204 sem corpo', '404 id inexistente', '`TaskController.remover`'],
    ] },
    { t: 'p', text: 'Por baixo dos endpoints, a requisição atravessa três camadas. O `TaskController` traduz HTTP em chamadas de serviço (recebe e devolve DTOs, escolhe o status da resposta); o `TaskService` concentra as regras de negócio (aplica os padrões `PENDENTE` e `MEDIA`, aplica `trim`, lança `TaskNotFoundException`); e o `TaskRepository` é o contrato de persistência, implementado por `InMemoryTaskRepository` com `ConcurrentHashMap` e `AtomicLong`. Cada camada só conversa com a vizinha **por injeção de construtor** — nenhuma classe cria a outra com `new`.' },
    { t: 'note', kind: 'warn', title: 'Os dados somem ao reiniciar', text: 'Reiniciar a aplicação apaga todas as tarefas: não há arquivo nem banco nesta versão, e isso é proposital. No módulo 5 você troca `InMemoryTaskRepository` por um repositório JPA sobre PostgreSQL **sem mexer no controller nem no service** — exatamente a recompensa de separar as camadas agora.' },
  ],
  functionalRequirements: [
    'Listar todas as tarefas em `GET /api/tasks`, respondendo 200 com array JSON (vazio `[]` quando não há tarefas)',
    'Buscar por identificador em `GET /api/tasks/{id}`, respondendo 200 com a tarefa ou 404 com o corpo `ApiError`',
    'Criar tarefas com `POST /api/tasks`, respondendo 201 com o header `Location` apontando para a nova tarefa e o corpo com o id gerado',
    'Atualizar a tarefa inteira com `PUT /api/tasks/{id}`, respondendo 200 com a tarefa atualizada ou 404 para id inexistente',
    'Remover tarefas com `DELETE /api/tasks/{id}`, respondendo 204 sem corpo no sucesso e 404 quando o id não existe',
    'Validar a entrada com Bean Validation (`@NotBlank` no título, `@Size` em título e descrição) e responder 400 com a lista de campos em `campos`',
    'Serializar tudo em JSON com os campos `id`, `title`, `description`, `status` e `priority`, gravando os enums como texto (`PENDENTE`, `ALTA` e assim por diante)',
    'Manter os dados somente em memória durante a execução da aplicação, sem arquivo e sem banco de dados',
  ],
  technicalRequirements: [
    'Java 21 LTS e Spring Boot 4.1.2 com `spring-boot-starter-parent`, usando os starters `spring-boot-starter-webmvc` e `spring-boot-starter-validation` no `pom.xml` (mais `spring-boot-starter-test` com escopo `test`), construído e executado pelo Maven wrapper `./mvnw`',
    'Package base `com.javacademy.taskflow` dividida em subpacotes `controller`, `service`, `repository`, `model`, `dto` e `exception`',
    'Modelo de domínio com a classe `Task` e as enumerações `TaskStatus` (PENDENTE, EM_ANDAMENTO, CONCLUIDA) e `Priority` (BAIXA, MEDIA, ALTA)',
    'DTOs `TaskRequest` e `TaskResponse` escritos como records, com `TaskResponse` montado por um método estático `from(Task)`',
    'Camada de dados como interface `TaskRepository` com a implementação `InMemoryTaskRepository` anotada com `@Repository` e baseada em `Map<Long, Task>`',
    'Injeção de dependência apenas por construtor em controller e service, sem `new` de componentes Spring e sem `@Autowired` em campo',
    '`@RestControllerAdvice` com `@ExceptionHandler` devolvendo o record `ApiError` para `TaskNotFoundException` (404) e `MethodArgumentNotValidException` (400)',
    'Testes unitários de `TaskService` com JUnit 5 e Mockito, mockando `TaskRepository` pelo construtor',
  ],
  businessRules: [
    '`title` é obrigatório: não pode ficar vazio depois do `trim` e aceita no máximo 100 caracteres',
    '`description` é opcional e aceita no máximo 500 caracteres; `status` e `priority` podem ser omitidos na criação',
    'Na criação, tarefa sem `status` nasce como PENDENTE e sem `priority` nasce como MEDIA; na atualização, campo omitido mantém o valor atual',
    '`status` só aceita PENDENTE, EM_ANDAMENTO ou CONCLUIDA e `priority` só BAIXA, MEDIA ou ALTA: qualquer outro texto responde 400',
    'O `id` é gerado pela API em sequência crescente a partir de 1 no POST; enviar `id` no corpo não tem efeito',
    'Atualizar ou remover um id inexistente responde 404, e remover uma tarefa existente responde 204 sem corpo',
    'A listagem sempre responde 200, inclusive com o array `[]` — tarefa ausente não é erro de rota',
  ],
  suggestedStructure: {
    lang: 'plaintext',
    code: `taskflow-api/
├── pom.xml                        # webmvc + validation + test (Boot 4.1.2)
├── README.md                      # como rodar a API e a bateria de curl
├── src/
│   ├── main/
│   │   ├── java/com/javacademy/taskflow/
│   │   │   ├── TaskFlowApplication.java
│   │   │   ├── controller/
│   │   │   │   └── TaskController.java
│   │   │   ├── service/
│   │   │   │   └── TaskService.java
│   │   │   ├── repository/
│   │   │   │   ├── TaskRepository.java         # interface: o contrato
│   │   │   │   └── InMemoryTaskRepository.java # implementacao em memoria
│   │   │   ├── model/
│   │   │   │   ├── Task.java
│   │   │   │   ├── TaskStatus.java
│   │   │   │   └── Priority.java
│   │   │   ├── dto/
│   │   │   │   ├── TaskRequest.java
│   │   │   │   └── TaskResponse.java
│   │   │   └── exception/
│   │   │       ├── TaskNotFoundException.java
│   │   │       ├── ApiError.java
│   │   │       └── GlobalExceptionHandler.java
│   │   └── resources/
│   │       └── application.properties
│   └── test/java/com/javacademy/taskflow/service/
│       └── TaskServiceTest.java
└── casos-de-teste.md             # requests e respostas esperados`,
  },
  steps: [
    'Gere o projeto no Spring Initializr com Spring Boot 4.1.2, Java 21, Maven e os pacotes `spring-boot-starter-webmvc` e `spring-boot-starter-validation`, e confirme que `./mvnw spring-boot:run` sobe na porta 8080',
    'Modele primeiro o domínio: escreva `TaskStatus`, `Priority` e a classe `Task` (com getters e setters) no pacote `model` — nenhum endpoint existe antes disso',
    'Crie a interface `TaskRepository` e a implementação `InMemoryTaskRepository` com `ConcurrentHashMap` para guardar e `AtomicLong` para gerar o id, sempre devolvendo `Optional` nas buscas',
    'Implemente `TaskService` com injeção por construtor: `listarTodas`, `buscarPorId`, `criar`, `atualizar` e `remover`, aplicando `trim`, os padrões de status e prioridade e o `orElseThrow` com `TaskNotFoundException`',
    'Escreva os records `TaskRequest` (com `@NotBlank` e `@Size`) e `TaskResponse` (com o método estático `from(Task)`), mantendo a validação fora do service',
    'Implemente `TaskController` com os cinco endpoints, `@Valid` no corpo do POST e do PUT, `ResponseEntity.created` para o 201 e `ResponseEntity.noContent` para o 204',
    'Adicione `TaskNotFoundException`, o record `ApiError` e o `GlobalExceptionHandler` com `@RestControllerAdvice`, tratando 404 e 400 em um lugar só',
    'Escreva os testes de `TaskService` com Mockito e percorra a bateria de `curl` da descrição, conferindo status, headers e corpo de cada resposta',
  ],
  evaluationCriteria: [
    { criterion: 'Arquitetura em camadas: controller, service e repositório isolados, ligados por injeção de construtor e sem acesso cruzado', weight: 25 },
    { criterion: 'CRUD completo nos cinco endpoints com os códigos 200, 201, 204 e o header `Location` no POST', weight: 20 },
    { criterion: 'Validação de entrada com Bean Validation respondendo 400 com o record `ApiError` e os campos em `campos`', weight: 20 },
    { criterion: 'Tratamento global: `TaskNotFoundException` virando 404 em um único `@RestControllerAdvice`, sem stack trace na resposta', weight: 15 },
    { criterion: 'Modelagem fiel: `Task` com os dois enums, DTOs record separando request de response e enums serializados como texto', weight: 10 },
    { criterion: 'Testes unitários de `TaskService` com JUnit 5 e Mockito cobrindo criação com padrões e busca por id inexistente', weight: 10 },
  ],
  checklist: [
    'A aplicação sobe com `./mvnw spring-boot:run` e o log confirma `Tomcat started on port 8080`',
    '`GET /api/tasks` na primeira chamada responde 200 com o corpo `[]`',
    '`POST /api/tasks` com JSON válido responde 201, traz o header `Location: /api/tasks/1` e devolve o id gerado',
    '`POST` sem `title` responde 400 com `ApiError` listando o campo em `campos`, e não um HTML de erro do Tomcat',
    '`POST` com `title` de 101 caracteres é recusado com 400 pela regra de `@Size`',
    '`GET /api/tasks/999` responde 404 com `status`, `message`, `timestamp` e `campos` no corpo',
    '`PUT /api/tasks/1` devolve 200 com os valores atualizados, e omitir `status` no corpo mantém o valor atual',
    '`DELETE /api/tasks/1` devolve 204 sem corpo, e repetir a mesma chamada devolve 404',
    'Enviar `"status":"URGENTE"` no JSON responde 400, porque o valor está fora do enum',
    'Nenhum endpoint devolve stack trace nem corpo HTML de erro padrão em nenhuma situação',
    '`TaskController` não referencia `TaskRepository`, e `TaskService` não tem anotação web nenhuma (`@RestController`, `@RequestMapping`)',
    '`./mvnw test` executa os testes de `TaskService` e todos passam',
  ],
  extraChallenges: [
    'Filtro por status: acrescente `GET /api/tasks?status=PENDENTE` usando `@RequestParam(required = false)` no controller e filtrando a lista no service',
    'Ordenação por prioridade: devolva a listagem com ALTA primeiro, MEDIA em seguida e BAIXA por último, sem alterar o repositório',
    'Atualização parcial: crie `PATCH /api/tasks/{id}/status` aceitando um corpo como {"status":"EM_ANDAMENTO"} e mudando apenas o status',
    'Endpoint de resumo: `GET /api/tasks/summary` devolvendo o total de tarefas e a contagem por status e por prioridade em um único JSON',
  ],
  hints: [
    'Antes de escrever código, desenhe as três camadas no papel: o controller só repassa, o service decide e o repositório guarda — se algum método não caber nessa divisão, refaça o desenho',
    'Comece pelo model e pelo repositório em memória: um `Map<Long, Task>` junto com um `AtomicLong` resolvem armazenamento e id sem uma linha de framework',
    'O controller nunca instancia o service: declare o campo como `final`, inicialize no construtor e deixe o container do Spring injetar a dependência',
    'Para o 404, lance `TaskNotFoundException` no service e trate uma única vez no `GlobalExceptionHandler` — o mesmo handler cuida do 400 capturando `MethodArgumentNotValidException`',
    'Para o 201 use `ResponseEntity.created(URI.create("/api/tasks/" + id))` e para o 204 use `ResponseEntity.noContent().build()`: DELETE nunca devolve corpo',
  ],
  solution: [
    { t: 'p', text: 'Abaixo, uma implementação completa de referência, organizada arquivo por arquivo na ordem em que você deveria tê-los construído. Os comentários apontam a decisão de cada bloco; use o código para comparar decisões com a sua versão, não para copiar às cegas — a leitura linha a linha é metade do exercício. As classes de aplicação (`TaskFlowApplication`) e a configuração vieram do Spring Initializr e não são repetidas aqui.' },
    { t: 'code', lang: 'java', caption: 'TaskStatus.java', code: `package com.javacademy.taskflow.model;

public enum TaskStatus {
    PENDENTE,
    EM_ANDAMENTO,
    CONCLUIDA
}` },
    { t: 'code', lang: 'java', caption: 'Priority.java', code: `package com.javacademy.taskflow.model;

public enum Priority {
    BAIXA,
    MEDIA,
    ALTA
}` },
    { t: 'p', text: 'As enumerações vêm antes de tudo porque o domínio manda no resto: os nomes que você escrever aqui são exatamente os que aparecem no JSON (`"EM_ANDAMENTO"`) e nos testes. Nenhuma das duas tem comportamento — são vocabulário tipado, e é isso que impede valores como `"URGENTE"` de entrar na API.' },
    { t: 'code', lang: 'java', caption: 'Task.java', code: `package com.javacademy.taskflow.model;

public class Task {

    private Long id;
    private String title;
    private String description;
    private TaskStatus status;
    private Priority priority;

    public Task() {
    }

    public Task(Long id, String title, String description, TaskStatus status, Priority priority) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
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
}` },
    { t: 'p', text: 'A classe é deliberadamente simples: dados, um construtor completo e os acessores. O construtor **sem argumentos** parece inútil agora, mas é o que o Jackson e futuras ferramentas usam para instanciar a classe — deixe-o desde já. Os acessores em uma linha são apenas estilo: o que importa é que `Task` não conhece Spring, HTTP nem JSON. Ela é um objeto de domínio puro, testável sem subir servidor.' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow.repository;

import com.javacademy.taskflow.model.Task;

import java.util.List;
import java.util.Optional;

public interface TaskRepository {

    List<Task> findAll();

    Optional<Task> findById(Long id);

    Task save(Task task);

    void deleteById(Long id);
}` },
    { t: 'code', lang: 'java', caption: 'InMemoryTaskRepository.java', code: `package com.javacademy.taskflow.repository;

import com.javacademy.taskflow.model.Task;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

@Repository
public class InMemoryTaskRepository implements TaskRepository {

    private final Map<Long, Task> store = new ConcurrentHashMap<>();
    private final AtomicLong sequence = new AtomicLong(1);

    @Override
    public List<Task> findAll() {
        return List.copyOf(store.values());
    }

    @Override
    public Optional<Task> findById(Long id) {
        return Optional.ofNullable(store.get(id));
    }

    @Override
    public Task save(Task task) {
        if (task.getId() == null) {
            task.setId(sequence.getAndIncrement());
        }
        store.put(task.getId(), task);
        return task;
    }

    @Override
    public void deleteById(Long id) {
        store.remove(id);
    }
}` },
    { t: 'p', text: 'A interface é o contrato e a classe é apenas uma implementação: é essa separação que permitirá, no módulo 5, trocar a implementação por uma baseada em JPA sem tocar no service. Repare em três detalhes: `findById` devolve `Optional` (nunca `null`), o `save` gera o id só quando ele é `null` (POST) e o `findAll` devolve uma **cópia imutável** com `List.copyOf`, para que ninguém altere o estado interno do repositório por fora.' },
    { t: 'code', lang: 'java', caption: 'TaskRequest.java', code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.TaskStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record TaskRequest(
        @NotBlank(message = "titulo e obrigatorio")
        @Size(max = 100, message = "titulo deve ter no maximo 100 caracteres")
        String title,
        @Size(max = 500, message = "descricao deve ter no maximo 500 caracteres")
        String description,
        TaskStatus status,
        Priority priority) {
}` },
    { t: 'code', lang: 'java', caption: 'TaskResponse.java', code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;

public record TaskResponse(Long id, String title, String description, TaskStatus status, Priority priority) {

    public static TaskResponse from(Task task) {
        return new TaskResponse(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getStatus(),
                task.getPriority());
    }
}` },
    { t: 'p', text: 'O `TaskRequest` é o que **entra**: `@NotBlank` barra título nulo ou vazio e `@Size` impõe os limites, tudo resolvido pela validação antes de o service ser chamado — por isso o `@Valid` no controller. O `TaskResponse` é o que **sai**: o método estático `from(Task)` é o único ponto onde o modelo vira JSON, e é nele que você decide quais campos expor. Separar os dois evita o erro clássico de devolver a entidade crua e ficar refugindo contrato depois.' },
    { t: 'code', lang: 'java', caption: 'TaskNotFoundException.java', code: `package com.javacademy.taskflow.exception;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(Long id) {
        super("Tarefa nao encontrada: id " + id);
    }
}` },
    { t: 'code', lang: 'java', caption: 'ApiError.java', code: `package com.javacademy.taskflow.exception;

import java.time.LocalDateTime;
import java.util.List;

public record ApiError(int status, String message, LocalDateTime timestamp, List<String> campos) {
}` },
    { t: 'code', lang: 'java', caption: 'GlobalExceptionHandler.java', code: `package com.javacademy.taskflow.exception;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.LocalDateTime;
import java.util.List;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<ApiError> tratarTarefaNaoEncontrada(TaskNotFoundException ex) {
        ApiError erro = new ApiError(404, ex.getMessage(), LocalDateTime.now(), List.of());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> tratarValidacao(MethodArgumentNotValidException ex) {
        List<String> campos = ex.getBindingResult().getFieldErrors().stream()
                .map(erro -> erro.getField() + ": " + erro.getDefaultMessage())
                .toList();
        ApiError erro = new ApiError(400, "Dados invalidos", LocalDateTime.now(), campos);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    }
}` },
    { t: 'p', text: 'Este trio é o coração do tratamento de erros. O service **lança** `TaskNotFoundException` sem conhecer HTTP; o `@RestControllerAdvice` **traduz** exceção em status e corpo, uma única vez para a aplicação inteira; e o `ApiError` garante que 404 e 400 tenham o mesmo formato. O segundo handler desempacota `MethodArgumentNotValidException` — a exceção que o Spring devolve quando o `@Valid` reprova o corpo — e transforma cada violação de campo em uma linha do array `campos`.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java', code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.exception.TaskNotFoundException;
import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<TaskResponse> listarTodas() {
        return repository.findAll().stream()
                .map(TaskResponse::from)
                .toList();
    }

    public TaskResponse buscarPorId(Long id) {
        Task task = repository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));
        return TaskResponse.from(task);
    }

    public TaskResponse criar(TaskRequest request) {
        Task task = new Task(
                null,
                request.title().trim(),
                request.description(),
                request.status() != null ? request.status() : TaskStatus.PENDENTE,
                request.priority() != null ? request.priority() : Priority.MEDIA);
        return TaskResponse.from(repository.save(task));
    }

    public TaskResponse atualizar(Long id, TaskRequest request) {
        Task task = repository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));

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

    public void remover(Long id) {
        repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id));
        repository.deleteById(id);
    }
}` },
    { t: 'p', text: 'O service é a única classe que conhece as regras de negócio: o `trim`, os padrões `PENDENTE` e `MEDIA`, a recusa de id inexistente e o formato da resposta. Repare que **nenhum método devolve `null`** — ou devolve um `TaskResponse`, ou lança `TaskNotFoundException`, e o advice cuida do resto. Note também que `remover` primeiro consulta e depois apaga: a consulta é o que transforma um id inexistente em 404 antes de qualquer efeito colateral.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java', code: `package com.javacademy.taskflow.controller;

import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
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
    public List<TaskResponse> listar() {
        return service.listarTodas();
    }

    @GetMapping("/{id}")
    public TaskResponse buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id);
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
}` },
    { t: 'p', text: 'O controller é fininho de propósito: mapeia rota para método, aplica `@Valid` nos corpos de POST e PUT e escolhe o status da resposta. Quando o método devolve um objeto simples, o Spring responde 200; quando devolve `ResponseEntity`, **você** decide — `created(location)` monta o 201 com o header `Location`, e `noContent().build()` monta o 204 sem corpo. O id chega pelo caminho com `@PathVariable Long id`, convertido de `String` para `Long` automaticamente.' },
    { t: 'code', lang: 'java', caption: 'TaskServiceTest.java', code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.exception.TaskNotFoundException;
import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class TaskServiceTest {

    private TaskRepository repository;
    private TaskService service;

    @BeforeEach
    void configurar() {
        repository = mock(TaskRepository.class);
        service = new TaskService(repository);
    }

    @Test
    void criarDeveAplicarPadroesQuandoStatusEPrioridadeNaoChegam() {
        TaskRequest request = new TaskRequest("Estudar Spring", null, null, null);
        when(repository.save(any(Task.class))).thenAnswer(gatilho -> {
            Task salva = gatilho.getArgument(0);
            salva.setId(1L);
            return salva;
        });

        TaskResponse response = service.criar(request);

        assertEquals(1L, response.id().longValue());
        assertEquals("Estudar Spring", response.title());
        assertEquals(TaskStatus.PENDENTE, response.status());
        assertEquals(Priority.MEDIA, response.priority());
        verify(repository).save(any(Task.class));
    }

    @Test
    void criarDeveRemoverEspacosDoTitulo() {
        TaskRequest request = new TaskRequest("  Estudar streams  ", null, TaskStatus.EM_ANDAMENTO, null);
        when(repository.save(any(Task.class))).thenAnswer(gatilho -> {
            Task salva = gatilho.getArgument(0);
            salva.setId(2L);
            return salva;
        });

        TaskResponse response = service.criar(request);

        assertEquals("Estudar streams", response.title());
        assertEquals(TaskStatus.EM_ANDAMENTO, response.status());
        assertEquals(Priority.MEDIA, response.priority());
    }

    @Test
    void buscarPorIdComIdInexistenteDeveLancarTaskNotFoundException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(TaskNotFoundException.class, () -> service.buscarPorId(99L));
    }
}` },
    { t: 'p', text: 'Como testar o conjunto: suba a aplicação e percorra a bateria de `curl` da descrição; depois adicione mais duas tarefas, liste, atualize uma, remova outra e confirme os status de cada chamada. Em paralelo, rode `./mvnw test` para ver os três testes passando — eles exercitam o service **sem** servidor, porque o mock de `TaskRepository` substitui a implementação em memória. Se algum teste falhar, o stack trace aponta o método exato do service a revisar.' },
    { t: 'ul', items: [
      '**Por que uma interface no repositório**: o service depende do contrato `TaskRepository`, não da classe `InMemoryTaskRepository`. Essa é a alavanca que o módulo 5 usará para trocar a persistência sem quebrar nada.',
      '**Por que `Optional` em `findById`**: o tipo obriga quem chama a deciduir o que fazer quando não há valor. O `orElseThrow` transforma essa decisão em uma única linha, e o 404 nasce ali.',
      '**Por que `ApiError` é um record**: records são imutáveis e serializam direto para JSON — o corpo do erro vira exatamente o objeto declarado, sem getter manual.',
      '**Por que validação fica no DTO**: o service recebe dados já válidos e pode concentrar-se nas regras (trim, padrões, transição de id), em vez de repetir checagens de formato.',
      '**Próximo passo**: guarde este projeto. No módulo 5 o `InMemoryTaskRepository` dá lugar a um repositório JPA sobre PostgreSQL, e o restante da estrutura permanece de pé — exatamente como uma arquitetura em camadas deve se comportar.',
    ] },
  ],
}
