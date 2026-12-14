export default {
  id: 'm4l07',
  moduleId: 'm4',
  number: 7,
  title: 'Controllers e mapeamento de endpoints',
  durationMinutes: 36,

  objectives: [
    'Criar um controller REST com @RestController e @RequestMapping',
    'Mapear os cinco endpoints de CRUD da TaskFlow API',
    'Extrair dados da URL com @PathVariable e @RequestParam e do corpo com @RequestBody',
    'Definir códigos de status na resposta com ResponseEntity<T>',
    'Testar os endpoints com curl e interpretar status, headers e corpo',
  ],

  prerequisites: [
    'Ter concluído a aula "Métodos HTTP, códigos de status e JSON"',
    'Ter concluído a aula "HTTP e as bases de uma API REST"',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
    'Ter concluído a aula "Map e HashMap: pares chave-valor"',
    'Ter concluído a aula "Optional: tratando valores ausentes"',
  ],

  intro: [
    { t: 'p', text: 'Você já tem o projeto gerado, o `pom.xml` entendido e o vocabulário HTTP na cabeça. Falta a peça que liga tudo: o **controller**, a classe que recebe requisições da rede e devolve respostas. A partir desta aula a TaskFlow API deixa de ser uma aplicação que só espera na porta 8080 e passa a responder de verdade.' },
    { t: 'p', text: 'Na aula 2 você viu um esboço do `TaskController` para entender injeção de dependência. Agora ele volta **completo**: os cinco endpoints de CRUD (`GET`, `POST`, `PUT` e `DELETE` em `/api/tasks` e `/api/tasks/{id}`), ligados ao `TaskService` e ao `InMemoryTaskRepository` em memória que você também conheceu.' },
    { t: 'p', text: 'Você vai aprender as anotações de mapeamento (`@RestController`, `@RequestMapping`, `@GetMapping`...), como extrair dados da URL e do corpo (`@PathVariable`, `@RequestParam`, `@RequestBody`), como escolher o status com `ResponseEntity` e, no fim, testar tudo com `curl` — incluindo o que acontece quando a rota não existe.' },
    { t: 'note', kind: 'tip', title: 'O que precisa estar rodando', text: 'Tenha o projeto da aula 3 aberto com os arquivos `Task.java` (aula 6) e o `pom.xml` com `spring-boot-starter-webmvc` (aula 4). Os códigos desta aula entram em `src/main/java/com/javacademy/taskflow/`, junto com as classes que já existem.' },
  ],

  theory: [
    { t: 'h2', text: 'O papel do controller na arquitetura' },
    { t: 'p', text: 'O controller é a **camada web** da aplicação: ela fala HTTP e nada mais. Seu trabalho é receber a requisição, extrair os dados que ela traz, delegar o trabalho para o service (onde está a regra de negócio) e transformar o resultado em uma resposta com o status certo. Toda a lógica de persistência fica no repositório, e o controller não sabe como a tarefa é guardada — só que existe um `TaskService` para perguntar. Essa separação em camadas é o assunto da aula 12.' },
    { t: 'p', text: 'As anotações do Spring Web dizem ao framework qual classe e qual método atendem cada requisição. Este é o conjunto completo que você usará:' },
    { t: 'table', headers: ['Anotação', 'Função'], rows: [
      ['`@RestController`', 'Marca a classe como controller que devolve o corpo da resposta em JSON'],
      ['`@RequestMapping("/api/tasks")`', 'Define o prefixo comum do caminho para todos os métodos da classe'],
      ['`@GetMapping`', 'Atende requisições `GET` para o caminho configurado'],
      ['`@PostMapping`', 'Atende requisições `POST`'],
      ['`@PutMapping`', 'Atende requisições `PUT`'],
      ['`@DeleteMapping`', 'Atende requisições `DELETE`'],
    ] },
    { t: 'p', text: 'O `@RestController` é um atalho: equivale a `@Controller` (classe de controller) somado a `@ResponseBody` (o valor retornado pelo método vira o **corpo** da resposta, serializado em JSON pelo Jackson). É esse segundo efeito que você viu em teoria na aula anterior — aqui ele é ativado de verdade.' },

    { t: 'h2', text: 'O TaskController completo' },
    { t: 'p', text: 'A versão da aula 2 tinha só o `listar`. Agora a classe cresce para os cinco endpoints, mantendo as mesmas decisões: `@RestController` no topo, `@RequestMapping("/api/tasks")` como prefixo e **injeção pelo construtor** do `TaskService`.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java', code: `package com.javacademy.taskflow;

import java.net.URI;
import java.util.List;
import java.util.Optional;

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

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Task>> listar(
            @RequestParam(required = false) TaskStatus status) {
        return ResponseEntity.ok(service.listar(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> buscarPorId(@PathVariable Long id) {
        Optional<Task> tarefa = service.buscarPorId(id);
        return tarefa.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Task> criar(@RequestBody Task task) {
        Task criada = service.criar(task);
        URI location = URI.create("/api/tasks/" + criada.getId());
        return ResponseEntity.created(location).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> atualizar(
            @PathVariable Long id, @RequestBody Task task) {
        Optional<Task> atualizada = service.atualizar(id, task);
        return atualizada.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (!service.remover(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}` },
    { t: 'p', text: 'Leia o arquivo em três blocos. Nas **linhas de declaração**, `@RestController` e `@RequestMapping("/api/tasks")` definem a base: todo caminho desta classe começa em `/api/tasks`. No **construtor**, `this.service = service` recebe o bean `TaskService` injetado pelo Spring — o mesmo padrão da aula 2, sem nenhum `new`. Nos **métodos**, `listar` responde `GET /api/tasks`, `buscarPorId` responde `GET /api/tasks/{id}` (o `{id}` marca o trecho variável), `criar` responde `POST /api/tasks`, `atualizar` responde `PUT /api/tasks/{id}` e `remover` responde `DELETE /api/tasks/{id}`.' },
    { t: 'p', text: 'Repare em dois trechos de retorno. Em `buscarPorId`, o service devolve `Optional<Task>` (conceito do módulo 3): `tarefa.map(ResponseEntity::ok)` transforma o valor encontrado em `200 OK`, e `.orElseGet(() -> ResponseEntity.notFound().build())` cobre o caso vazio com `404`. Em `criar`, `URI.create("/api/tasks/" + criada.getId())` monta o endereço do recurso recém-criado e `ResponseEntity.created(location)` devolve `201 Created` com o header `Location` — exatamente o formato que a aula 6 mostrou.' },
    { t: 'note', kind: 'info', title: 'Task direta: por enquanto, proposital', text: 'Aqui os métodos recebem e devolvem `Task` diretamente, sem DTOs. Isso é intencional nesta fase: a prioridade é o fluxo HTTP funcionando. Na aula 9 você substituirá `TaskRequest` e `TaskResponse` nos pontos exatos em que a entidade expõe demais — a refatoração terá o que mudar e por quê.' },

    { t: 'h2', text: 'Extraindo dados: @PathVariable, @RequestParam e @RequestBody' },
    { t: 'p', text: 'Cada anotação abaixo pega uma parte diferente da requisição e injeta no parâmetro do método:' },
    { t: 'table', headers: ['Anotação', 'De onde vem o valor', 'Exemplo na TaskFlow'], rows: [
      ['`@PathVariable`', 'Do caminho da URL, no trecho entre chaves', '`/api/tasks/42` → `id` recebe `42`'],
      ['`@RequestParam`', 'Da query string (`?chave=valor`)', '`/api/tasks?status=PENDENTE` → `status` recebe `PENDENTE`'],
      ['`@RequestBody`', 'Do corpo da requisição, convertido do JSON', 'O JSON enviado no `POST` vira um objeto `Task`'],
    ] },
    { t: 'p', text: 'O `@PathVariable` funciona com conversão automática: o Spring recebe o texto `42` da URL e o transforma no `Long` declarado no parâmetro — você não escreve `Long.parseLong`. O mesmo vale para o `@RequestParam(required = false) TaskStatus status`: o texto `PENDENTE` vira o enum correspondente, e como o parâmetro é opcional, uma lista sem filtro chega com `status` igual a `null`, que o service trata. O nome lido da query string (`status`) vem do próprio nome do parâmetro, e o parent do Spring Boot já configura o compilador para preservar esses nomes.' },
    { t: 'p', text: 'O `@RequestBody` é o caminho de entrada do JSON: o Spring lê o corpo, identifica o formato pelo header `Content-Type` e pede ao Jackson para montar um `Task` chamando o construtor sem argumentos e os setters da aula 6. Se o corpo vier malformado, o campo não existir ou o enum não casar com nenhum valor, a resposta é `400 Bad Request` — sem chegar ao seu código.' },
    { t: 'note', kind: 'warn', title: 'Content-Type não é opcional', text: 'Uma requisição `POST` com corpo JSON precisa do header `Content-Type: application/json`. Sem ele, o servidor não sabe decodificar e responde erro de mídia (415) ou 400. No `curl`, lembre do par `-H "Content-Type: application/json"` sempre que usar `-d`.' },

    { t: 'h2', text: 'Escolhendo o status com ResponseEntity<T>' },
    { t: 'p', text: 'Os métodos do controller não devolvem `Task` puro: devolvem **`ResponseEntity<T>`**, um invólucro que reúne status, headers e corpo. O tipo genérico `<T>` diz o que vai no corpo — `Task`, `List<Task>` ou `Void`.' },
    { t: 'ul', items: [
      '`ResponseEntity.ok(corpo)` → **200 OK** com o JSON de retorno.',
      '`ResponseEntity.created(uri)` → **201 Created** com header `Location` apontando para o novo recurso.',
      '`ResponseEntity.noContent().build()` → **204 No Content**, sucesso sem corpo (o `DELETE` da TaskFlow).',
      '`ResponseEntity.notFound().build()` → **404 Not Found**, usado quando o id não existe.',
    ] },
    { t: 'p', text: 'Escolher o status aqui, e não devolver sempre `200`, é o que permite ao cliente reagir corretamente: um front-end verifica `201` para navegar para a tarefa criada, e `404` para mostrar "tarefa não encontrada". A semântica que você estudou na aula 6 vira código exatamente nestas linhas.' },

    { t: 'h2', text: 'A camada de serviço e o repositório em memória' },
    { t: 'p', text: 'O controller só faz sentido com as classes de trás dele. Na aula 2 mostramos versões enxutas do `TaskRepository`, do `InMemoryTaskRepository` e do `TaskService` para explicar injeção; agora elas ganham os métodos de CRUD — mesma estrutura, mais responsabilidade.' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow;

import java.util.List;
import java.util.Optional;

public interface TaskRepository {

    List<Task> findAll();

    Optional<Task> findById(Long id);

    Task save(Task task);

    void deleteById(Long id);

    boolean existsById(Long id);
}` },
    { t: 'p', text: 'A interface continua sendo o **contrato** que o service conhece: `findAll` devolve a lista, `findById` devolve `Optional<Task>` (vazio quando não há correspondência), `save` insere ou atualiza, `deleteById` remove e `existsById` confirma a existência sem carregar o objeto. O Spring injeta a implementação anotada com `@Repository`, como vimos na aula 2.' },
    { t: 'code', lang: 'java', caption: 'InMemoryTaskRepository.java', code: `package com.javacademy.taskflow;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

import org.springframework.stereotype.Repository;

@Repository
public class InMemoryTaskRepository implements TaskRepository {

    private final Map<Long, Task> tarefas = new ConcurrentHashMap<>();
    private final AtomicLong sequencia = new AtomicLong(1);

    @Override
    public List<Task> findAll() {
        return List.copyOf(tarefas.values());
    }

    @Override
    public Optional<Task> findById(Long id) {
        return Optional.ofNullable(tarefas.get(id));
    }

    @Override
    public Task save(Task task) {
        if (task.getId() == null) {
            task.setId(sequencia.getAndIncrement());
        }
        tarefas.put(task.getId(), task);
        return task;
    }

    @Override
    public void deleteById(Long id) {
        tarefas.remove(id);
    }

    @Override
    public boolean existsById(Long id) {
        return tarefas.containsKey(id);
    }
}` },
    { t: 'p', text: 'O armazenamento é o mesmo `Map<Long, Task>` com `ConcurrentHashMap` da aula 2 — os dados vivem só enquanto a aplicação roda. O que mudou: `sequencia` é um **`AtomicLong`** que gera o id da próxima tarefa com incremento seguro entre threads (`getAndIncrement` retorna o valor e já soma 1); `save` usa isso quando `task.getId()` é `null`, ou seja, quando o `POST` chegou sem id. `List.copyOf(tarefas.values())` devolve uma cópia imutável, evitando que o caller altere o mapa por acidente.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java', code: `package com.javacademy.taskflow;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

@Service
public class TaskService {

    private final TaskRepository repo;

    public TaskService(TaskRepository repo) {
        this.repo = repo;
    }

    public List<Task> listar(TaskStatus status) {
        List<Task> tarefas = repo.findAll();
        if (status == null) {
            return tarefas;
        }
        return tarefas.stream()
                .filter(tarefa -> tarefa.getStatus() == status)
                .toList();
    }

    public Optional<Task> buscarPorId(Long id) {
        return repo.findById(id);
    }

    public Task criar(Task task) {
        return repo.save(task);
    }

    public Optional<Task> atualizar(Long id, Task dados) {
        return repo.findById(id).map(existente -> {
            existente.setTitle(dados.getTitle());
            existente.setDescription(dados.getDescription());
            existente.setStatus(dados.getStatus());
            existente.setPriority(dados.getPriority());
            return repo.save(existente);
        });
    }

    public boolean remover(Long id) {
        if (!repo.existsById(id)) {
            return false;
        }
        repo.deleteById(id);
        return true;
    }
}` },
    { t: 'p', text: 'O que mudou em relação à aula 2 e por quê: `listar()` ganhou o parâmetro `TaskStatus status` porque o endpoint passou a aceitar o filtro da query string — quando é `null`, devolve tudo; quando não, usa `filter` da Stream API (módulo 3) para manter só as tarefas daquele status. `atualizar` devolve `Optional<Task>` para o controller distinguir "atualizado" (200) de "id inexistente" (404), copiando os campos recebidos sobre o objeto existente. `remover` devolve `boolean` pelo mesmo motivo: `false` vira 404, `true` vira 204.' },

    { t: 'h2', text: 'Rodando e testando com curl' },
    { t: 'p', text: 'Suba a aplicação com `./mvnw spring-boot:run` e, em outro terminal, execute os comandos abaixo na ordem. Eles cobrem os cinco endpoints e os status que a aula 6 definiu:' },
    { t: 'code', lang: 'bash', caption: 'Terminal — percorrendo o CRUD da TaskFlow', code: `# lista vazia (200 com corpo [])
curl -i http://localhost:8080/api/tasks

# cria a tarefa 1 (201 com Location)
curl -i -X POST http://localhost:8080/api/tasks \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Estudar Spring Web","description":"Aula 7","status":"PENDENTE","priority":"ALTA"}'

# busca por id e lista com filtro (200)
curl -i http://localhost:8080/api/tasks/1
curl -i "http://localhost:8080/api/tasks?status=PENDENTE"

# atualiza (200) e remove (204)
curl -i -X PUT http://localhost:8080/api/tasks/1 \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Estudar Spring Web","description":"Aula concluida","status":"EM_ANDAMENTO","priority":"ALTA"}'
curl -i -X DELETE http://localhost:8080/api/tasks/1

# id que não existe (404)
curl -i http://localhost:8080/api/tasks/999` },
    { t: 'p', text: 'Leia cada flag em conjunto com o endpoint: `-X POST/PUT/DELETE` escolhe o método (o `GET` é o padrão), `-H` envia o `Content-Type` exigido pelo `@RequestBody`, `-d` leva o corpo JSON e `-i` revela o status. Note o `?status=PENDENTE` na quarta chamada — é a query string que chega ao `@RequestParam`.' },
    { t: 'code', lang: 'plaintext', caption: 'Respostas observadas durante o teste (exemplo)', code: `HTTP/1.1 201 Created
Location: http://localhost:8080/api/tasks/1
Content-Type: application/json;charset=UTF-8

{"id":1,"title":"Estudar Spring Web","description":"Aula 7","status":"PENDENTE","priority":"ALTA"}

HTTP/1.1 404 Not Found
Content-Type: application/json;charset=UTF-8

{"timestamp":"2026-12-07T14:30:00.000+00:00","status":404,"error":"Not Found","path":"/api/tasks/999"}` },
    { t: 'p', text: 'A primeira resposta confirma a criação: `201 Created`, o `Location` apontando para `/api/tasks/1` e o objeto recém-criado no corpo, com `id` gerado pelo `AtomicLong`. A segunda mostra o 404 de um id inexistente, com o corpo de erro padrão do Spring Boot (`status`, `error` e `path`) — na aula 11 você o substituirá por um formato próprio da aplicação.' },
    { t: 'p', text: 'E quando **nenhum método** atende o caminho? A `DispatcherServlet` do Spring procura um handler em todos os controllers, não encontra mapeamento e devolve `404 Not Found` com o mesmo corpo de erro — a aplicação continua no ar, sem reiniciar. Um detalhe relacionado: se o trecho do path não converter para o tipo esperado (`/api/tasks/abc` para um `Long`), o Spring responde `400 Bad Request`, porque o pedido está malformado em vez de apontar um recurso inexistente.' },
    { t: 'note', kind: 'tip', title: 'Alternativa ao curl', text: 'O HTTPie deixa os mesmos testes mais legíveis: `http GET :8080/api/tasks`, `http POST :8080/api/tasks title="Estudar Spring Web" status=PENDENTE priority=ALTA`, `http DELETE :8080/api/tasks/1`. O protocolo, o status e o JSON são idênticos — muda só a digitação.' },
  ],

  commonMistakes: [
    { title: 'Esquecer a anotação @RestController e usar só @Service na classe', text: 'Sem `@RestController` (ou `@Controller`), o Spring não registra a classe como handler de requisições e o caminho simplesmente não existe: todo acesso devolve 404, mesmo com os métodos certos escritos. Verifique a anotação de classe antes de investigar o mapeamento de cada método.' },
    { title: 'Declarar o caminho completo em cada método, repetindo o prefixo', text: 'Com `@RequestMapping("/api/tasks")` na classe, os métodos usam `@GetMapping("/{id}")`, e não `@GetMapping("/api/tasks/{id}")`. Repetir o prefixo gera `/api/tasks/api/tasks/{id}`, rota que ninguém chama e que passa despercebida até o primeiro teste manual falhar.' },
    { title: 'Devolver `ResponseEntity.ok` em criação e remoção', text: 'Responder `200` no `POST` esconde do cliente que um recurso novo nasceu (ele esperaria `201` e o header `Location`), e `200` com corpo vazio no `DELETE` confunde quem distinguia sucesso por presença de corpo. Use `201` na criação e `204` na remoção — é o contrato que os testes da aula 6 descreveram.' },
    { title: 'Esquecer `required = false` no filtro opcional', text: 'Declarar `@RequestParam TaskStatus status` sem `required = false` faz o Spring exigir o parâmetro: `GET /api/tasks` sem query string responde `400 Bad Request`. O filtro da TaskFlow é opcional, então o parâmetro precisa aceitar ausência e chegar como `null` ao service.' },
    { title: 'Tratar `Optional` vazio com `orElse(null)` e perder o status', text: 'Se `buscarPorId` devolver `orElse(null)` e o método devolver `ResponseEntity.ok(corpoNulo)`, o cliente recebe `200` com corpo vazio para uma tarefa inexistente — o erro silencioso que a aula 6 condenou. Mantenha o `map(ResponseEntity::ok).orElseGet(() -> ResponseEntity.notFound().build())` para que o 404 seja real.' },
  ],

  bestPractices: [
    { title: 'Mantenha o controller fino: HTTP e nada mais', text: 'O controller deve conter mapeamento, extração de dados e escolha de status. Regra de negócio (`if` sobre regras da tarefa) e persistência ficam no service e no repositório — assim a mesma regra é servida por um endpoint, por um teste unitário ou por um job futuro sem ser duplicada.' },
    { title: 'Use o prefixo de classe e caminhos relativos nos métodos', text: '`@RequestMapping("/api/tasks")` no topo e `@GetMapping("/{id}")` nos métodos mantêm os caminhos DRY e a leitura imediata: olhando só a declaração da classe você sabe o recurso; olhando o método, sabe a operação.' },
    { title: 'Devolva sempre o status semanticamente correto', text: '200 para leitura, 201 + `Location` para criação, 204 para remoção e 404 para id inexistente. Essa disciplina custa uma linha por método e elimina inteiros if-espalhados pelo cliente para descobrir o que aconteceu.' },
    { title: 'Injete serviços pelo construtor e mantenha os campos `final`', text: 'O construtor único com `private final TaskService service` deixa a dependência explícita, impede atribuição tardia e facilita a criação de mocks nos testes — exatamente a prática que o módulo 3 preparou com Mockito.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo: o controller é a ponte HTTP da aplicação — mapeia caminhos, extrai dados, delega ao service e escolhe o status.' },
    { t: 'ul', items: [
      '`@RestController` = `@Controller` + `@ResponseBody`; `@RequestMapping("/api/tasks")` define o prefixo comum.',
      '`@GetMapping`, `@PostMapping`, `@PutMapping` e `@DeleteMapping` ligam cada método HTTP ao seu endpoint.',
      '`@PathVariable` lê o trecho variável do path (`{id}`), `@RequestParam` lê a query string e `@RequestBody` converte o JSON em objeto.',
      '`ResponseEntity<T>` empacota status, headers e corpo: 200, 201 com `Location`, 204 e 404.',
      'O `TaskController` delega ao `TaskService`, que usa o `InMemoryTaskRepository` (mapa em memória com `AtomicLong` gerando ids).',
      '`Optional` no service permite distinguir encontrado (200) de inexistente (404) sem exceção.',
      'Rota sem mapeamento devolve **404** com o corpo de erro padrão do Boot; path não conversível devolve **400**.',
      'Os testes manuais cobrem o CRUD com `curl -i`, `-X`, `-H` e `-d` — e `Task` segue direto até a aula 9 refatorar para DTOs.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A aula 8 aprofunda a camada de serviço e a injeção por construtor no contexto real da TaskFlow; depois vêm DTOs (aula 9), validação (aula 10) e tratamento global de erros (aula 11).' },
  ],

  exercises: [
    {
      id: 'm4l07e1',
      type: 'mc',
      question: 'Qual combinação de anotações faz a classe TaskController atender requisições sob o caminho /api/tasks?',
      options: [
        '@Service na classe e @GetMapping no método',
        '@RestController na classe e @RequestMapping("/api/tasks") no topo da classe',
        '@Repository na classe e @PostMapping em cada método',
        '@Component na classe e @RequestMapping em cada método, sem anotação de classe',
      ],
      answer: 1,
      explanation: '`@RestController` registra a classe como controller que devolve JSON e `@RequestMapping("/api/tasks")` define o prefixo do caminho para todos os métodos — juntos, eles produzem os endpoints `/api/tasks...`. `@Service` e `@Repository` são para camadas de negócio e persistência (opções 1 e 3), não para atender HTTP. `@Component` sozinho não transforma a classe em controller, e repetir o mapping em cada método sem o prefixo de classe é possível, mas perde a leitura por recurso que a opção 2 oferece.',
    },
    {
      id: 'm4l07e2',
      type: 'code',
      question: 'Analise o método do TaskController. Ao chegar a requisição `GET /api/tasks/42`, qual valor é passado ao parâmetro `id`?',
      code: `@GetMapping("/{id}")
public ResponseEntity<Task> buscarPorId(@PathVariable Long id) {
    return service.buscarPorId(id)
            .map(ResponseEntity::ok)
            .orElseGet(() -> ResponseEntity.notFound().build());
}`,
      lang: 'java',
      options: ['O número 42 como Long', 'A string "/api/tasks/42"', 'Um objeto Task montado na URL', 'O valor null, pois o path não é query string'],
      answer: 0,
      explanation: 'O `@PathVariable` extrai o trecho que ocupa `{id}` no caminho — o texto `42` — e o Spring o converte automaticamente para o tipo `Long` do parâmetro, então `id` vale `42`. A opção 2 está errada porque o parâmetro recebe apenas o trecho variável, não o caminho inteiro; a 3 confunde entrada com saída: `Task` é o que o método devolve, não o que recebe; a 4 erra porque valores ausentes em path variable não existem — se `42` não estivesse no caminho, a rota `/{id}` simplesmente não seria casada.',
    },
    {
      id: 'm4l07e3',
      type: 'tf',
      question: '`@RequestBody` converte o corpo JSON da requisição em um objeto Java antes de o método do controller executar.',
      answer: true,
      explanation: 'Essa é a função exata da anotação: o Spring lê o corpo, valida o `Content-Type` e usa o Jackson para instanciar o objeto (construtor sem argumentos) e chamar os setters, entregando o objeto pronto ao método. Se o JSON for inválido ou um valor não casar com o tipo, a conversão falha antes da sua linha de código e o cliente recebe `400 Bad Request` — por isso o método só roda com dados já convertidos.',
    },
    {
      id: 'm4l07e4',
      type: 'short',
      question: 'Diferencie `@PathVariable` de `@RequestParam` dando um exemplo de URL da TaskFlow para cada um.',
      keywords: [
        ['pathvariable', 'trecho do caminho', 'variavel do caminho'],
        ['query string', 'query', 'parametro'],
        ['exemp', '/api/tasks'],
      ],
      answerText: '@PathVariable lê um trecho do próprio caminho, como o 42 de /api/tasks/42; @RequestParam lê pares chave-valor da query string, como status=PENDENTE em /api/tasks?status=PENDENTE — o primeiro identifica um recurso, o segundo filtra a busca.',
      explanation: 'A resposta precisa separar as origens: **caminho (path)** para `@PathVariable` e **query string** para `@RequestParam`, com um exemplo concreto de cada. Dizer que um é obrigatório e o outro não é fica incompleto (o `@RequestParam` pode ser obrigatório em outros cenários); dizer que ambos vêm do corpo erra — o corpo é domínio do `@RequestBody`.',
    },
    {
      id: 'm4l07e5',
      type: 'mc',
      question: 'Uma requisição chega em um caminho que nenhum método de nenhum controller mapeou. O que a aplicação faz?',
      options: [
        'Retorna 200 com uma lista vazia, para não quebrar o cliente',
        'Encerra a aplicação para evitar comportamento indefinido',
        'Retorna 404 com o corpo de erro padrão do Spring Boot, mantendo a aplicação no ar',
        'Retorna 500, pois a falha é do servidor ao localizar o handler',
      ],
      answer: 2,
      explanation: 'Sem handler correspondente, o Spring não encontra rota e devolve **404 Not Found** com o corpo de erro padrão (timestamp, status, error e path), enquanto o servidor continua rodando. A opção 1 mentiria ao cliente (não há sucesso); a 2 contradiz o desenho do servidor embutido, que só para com Ctrl+C; a 3 troca a semântica: 500 é para exceção dentro da aplicação, e rota inexistente é um problema do pedido, não do processamento.',
    },
  ],

  challenge: {
    id: 'm4l07c1',
    title: 'Checagens defensivas no TaskController',
    fileName: 'TaskController.java',
    prompt: 'Estenda o `TaskController` da TaskFlow com checagens defensivas, enquanto a validação formal de entrada ainda não existe (ela chega na aula 10 com Bean Validation). Requisitos: (1) em `criar`, antes de chamar `service.criar`, verifique se `task.getTitle()` é `null` ou está em branco com `isBlank()` e, nesse caso, devolva `400 Bad Request` com `ResponseEntity.badRequest().build()` sem seguir adiante; (2) mantenha o `POST` com título válido devolvendo `201 Created` com header `Location`; (3) mantenha o `PUT` e o `DELETE` devolvendo `404` quando o service indicar que o id não existe; (4) mantenha o `GET` da lista com `200` e o filtro opcional por status; (5) adicione um comentário no método `criar` explicando que a checagem manual será substituída pelas anotações de validação na aula 10. Saída esperada dos testes: `curl -X POST ... -d \'{"title":"   ","priority":"ALTA"}\'` responde 400; o mesmo comando com `title` preenchido responde 201 com o objeto criado no corpo.',
    starterCode: `package com.javacademy.taskflow;

import java.net.URI;
import java.util.List;
import java.util.Optional;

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

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Task>> listar(
            @RequestParam(required = false) TaskStatus status) {
        return ResponseEntity.ok(service.listar(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> buscarPorId(@PathVariable Long id) {
        Optional<Task> tarefa = service.buscarPorId(id);
        return tarefa.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Task> criar(@RequestBody Task task) {
        // adicione a checagem do titulo antes de criar
        Task criada = service.criar(task);
        URI location = URI.create("/api/tasks/" + criada.getId());
        return ResponseEntity.created(location).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> atualizar(
            @PathVariable Long id, @RequestBody Task task) {
        Optional<Task> atualizada = service.atualizar(id, task);
        return atualizada.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (!service.remover(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}`,
    criteria: [
      'O método criar testa task.getTitle() com null ou isBlank() antes de qualquer chamada ao service',
      'Quando o título está ausente ou em branco, criar devolve ResponseEntity.badRequest().build() e não chama service.criar',
      'O método criar continua devolvendo 201 com header Location quando o título é válido',
      'Os métodos atualizar e remover continuam devolvendo 404 quando o service indica id inexistente',
      'O método listar mantém 200 com a lista e o filtro opcional de status sem parâmetro obrigatório',
      'Existe comentário no método criar mencionando que a checagem será substituída por validação na aula 10',
    ],
    modelSolution: [
      { t: 'p', text: 'A única mudança de comportamento está em `criar`: a guarda de título vem antes do `service.criar`, e um `return` antecipado impede a criação. Os demais métodos permanecem como estavam — a checagem aproveita o fluxo de status já existente.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskController.java',
        code: `package com.javacademy.taskflow;

import java.net.URI;
import java.util.List;
import java.util.Optional;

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

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<Task>> listar(
            @RequestParam(required = false) TaskStatus status) {
        return ResponseEntity.ok(service.listar(status));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> buscarPorId(@PathVariable Long id) {
        Optional<Task> tarefa = service.buscarPorId(id);
        return tarefa.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Task> criar(@RequestBody Task task) {
        // Checagem manual: sera substituida por anotacoes de validacao
        // (Bean Validation) na aula 10 deste modulo.
        if (task.getTitle() == null || task.getTitle().isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        Task criada = service.criar(task);
        URI location = URI.create("/api/tasks/" + criada.getId());
        return ResponseEntity.created(location).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> atualizar(
            @PathVariable Long id, @RequestBody Task task) {
        Optional<Task> atualizada = service.atualizar(id, task);
        return atualizada.map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (!service.remover(id)) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.noContent().build();
    }
}`,
      },
      { t: 'p', text: 'Com a aplicação no ar, `curl -i -X POST http://localhost:8080/api/tasks -H "Content-Type: application/json" -d \'{"title":"   ","priority":"ALTA"}\'` agora devolve `400 Bad Request`, enquanto um título preenchido segue gerando `201 Created`. A guarda é propositalmente simples: na aula 10 ela sai deste método e vira `@NotBlank` no DTO, com o `spring-boot-starter-validation` que você adicionou na aula 4 fazendo o trabalho.' },
    ],
  },
};
