export default {
  id: 'm4l09',
  moduleId: 'm4',
  number: 9,
  title: 'DTOs: separando request e response',
  durationMinutes: 32,

  objectives: [
    'Explicar por que expor a entidade Task diretamente nos endpoints é um risco de acoplamento',
    'Criar os records TaskRequest e TaskResponse na camada dto',
    'Mapear dados entre entidade e DTO nos métodos do service',
    'Refatorar o controller para consumir DTOs no lugar da entidade',
    'Distinguir os cenários em que a entidade basta daqueles que exigem um DTO',
  ],

  prerequisites: [
    'Ter concluído a aula "Services e injeção de dependência por construtor"',
    'Ter concluído a aula "Controllers e mapeamento de endpoints"',
    'Ter concluído a aula "Métodos HTTP, códigos de status e JSON"',
    'Ter concluído a aula "Ecossistema Spring: Spring Framework e Spring Boot", que apresenta a TaskFlow API',
  ],

  intro: [
    { t: 'p', text: 'Depois da aula anterior, o `TaskService` concentra as regras e o `TaskController` apenas delega. Só que um detalhe continua teimoso: a **entidade `Task`** atravessa a fronteira da aplicação inteira. Ela entra pelo `@RequestBody` e sai serializada na resposta, como se o formato interno do seu código fosse automaticamente o contrato da sua API.' },
    { t: 'p', text: 'Isso parece inofensivo até o dia em que você adiciona um campo interno na `Task` — um `createdAt`, um contador de tentativas — e descobre que o JSON mudou sozinho, sem ninguém ter pedido. Clientes quebram, e você nem sabia que havia publicado aquilo. É o acoplamento operando em silêncio.' },
    { t: 'p', text: 'Nesta aula você cria dois objetos pequenos e imutáveis, os **DTOs** (`TaskRequest` para entrada e `TaskResponse` para saída), entende como o mapeamento entre entidade e DTO acontece no service e refatora o controller da aula anterior. No fim, você saberá dizer exatamente o que mudou, por que mudou e quando ainda faz sentido usar a entidade direto.' },
    { t: 'note', kind: 'info', title: 'DTO não é palavra de moda', text: 'DTO (Data Transfer Object) é um padrão de projeto com mais de duas décadas: um objeto que existe apenas para carregar dados entre fronteiras. Na TaskFlow ele resolve um problema concreto — separar o formato que a aplicação usa por dentro do formato que ela promete por fora.' },
  ],

  theory: [
    { t: 'h2', text: 'Por que expor a entidade é um problema' },
    { t: 'p', text: 'Hoje, o JSON que a TaskFlow devolve é literalmente a entidade `Task` serializada pelo Jackson: os campos do objeto viram as chaves do documento. Funciona, mas significa que **o contrato da sua API é definido por acidente**, pela forma como a classe está escrita agora.' },
    { t: 'ul', items: [
      '**Acoplamento**: renomear um campo ou mudar a estrutura da `Task` altera a resposta da API, e clientes que você nem conhece passam a receber outro formato.',
      '**Exposição acima do combinado**: qualquer campo novo da entidade aparece no JSON sem que você tenha decidido isso — inclusive campos que não deveriam sair.',
      '**Versionamento difícil**: para mudar o formato da resposta hoje você mexe na entidade, usada por service, repository e testes, em vez de mexer em um objeto do contrato.',
      '**O futuro do módulo 5**: quando a `Task` ganhar relacionamentos e ciclo de vida de persistência, devolver a entidade diretamente expõe detalhes internos e exige que o objeto esteja totalmente carregado antes de serializar.',
    ] },
    { t: 'p', text: 'A saída é tratar a fronteira da aplicação como um ponto de contrato: quem entra fala `TaskRequest`, quem sai fala `TaskResponse`, e a entidade continua circulando apenas por dentro.' },

    { t: 'h2', text: 'DTO: um objeto para cada lado da fronteira' },
    { t: 'p', text: 'Em Java moderno, o formato ideal para um DTO é o **`record`**: imutável, sem setters, com construtor e acessores gerados pela linguagem. Se você ainda não usou `record`, a ideia é simples — a declaração lista os componentes e a JVM cria para você o construtor, os métodos de leitura `titulo()` e o `equals`/`hashCode`/`toString`.' },
    { t: 'table', headers: ['Campo', 'TaskRequest (entra)', 'TaskResponse (sai)'], rows: [
      ['id', 'não: quem gera é o servidor', 'sim'],
      ['title', 'sim', 'sim'],
      ['description', 'sim', 'sim'],
      ['status', 'não: nasce PENDENTE por regra de negócio', 'sim'],
      ['priority', 'sim', 'sim'],
    ] },
    { t: 'code', lang: 'java', caption: 'TaskRequest.java', code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;

public record TaskRequest(String title, String description, Priority priority) {

    public Task toEntity() {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setPriority(priority);
        return task;
    }
}` },
    { t: 'p', text: 'Na linha `public record TaskRequest(String title, String description, Priority priority)` você declara os três campos que o cliente pode enviar — nem `id`, nem `status`, porque eles são decisões do servidor. O método `toEntity()` não faz parte dos componentes: records podem ter métodos adicionais, e este cria a entidade interna a partir dos dados recebidos, sem copiar campo por campo em cada canto do código.' },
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
    { t: 'p', text: 'O `TaskResponse` tem todos os cinco campos, inclusive `id` e `status`, porque a resposta é o retrato completo da tarefa após a operação. O método estático `from(Task task)` centraliza a transformação entidade → DTO: como ele recebe a entidade por parâmetro, o mapeamento acontece em um lugar só, e um dia você adiciona um campo à resposta alterando apenas esta classe.' },
    { t: 'code', lang: 'json', caption: 'Corpo enviado no POST /api/tasks', code: `{
  "title": "Revisar proposta",
  "description": "Ler as 12 paginas e marcar as pendencias",
  "priority": "ALTA"
}` },
    { t: 'code', lang: 'json', caption: 'Resposta 201 devolvida pela API', code: `{
  "id": 1,
  "title": "Revisar proposta",
  "description": "Ler as 12 paginas e marcar as pendencias",
  "status": "PENDENTE",
  "priority": "ALTA"
}` },
    { t: 'p', text: 'Compare os dois documentos: o pedido não tem `id` nem `status`, e mesmo que o cliente os envie eles são ignorados, porque o record de entrada nem tem esses componentes. A resposta traz `id` gerado pelo repositório e `status` `PENDENTE`, definido pela regra de negócio que você moveu para o service na aula anterior.' },
    { t: 'note', kind: 'tip', title: 'Campos ausentes chegam como null', text: 'Se o JSON não trouxer `priority`, o componente chega com `null` — record não tem valor padrão. Isso cria duas escolhas para o service: assumir um padrão (por exemplo, tratar `priority` nula como `MEDIA`) ou recusar a requisição. A segunda opção fica declarativa na aula 10, com Bean Validation.' },

    { t: 'h2', text: 'Mapeando entidade e DTO no service' },
    { t: 'p', text: 'Quem deve fazer a tradução? O **service**, porque ele é a fronteira interna da aplicação: recebe DTO do controller, trabalha com a entidade junto ao repositório e devolve DTO. Assim, a entidade `Task` simplesmente não sai do pacote de negócio.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (versão com DTOs)', code: `package com.javacademy.taskflow.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<TaskResponse> listar() {
        return repository.findAll().stream()
                .map(TaskResponse::from)
                .toList();
    }

    public Optional<TaskResponse> buscarPorId(Long id) {
        return repository.findById(id).map(TaskResponse::from);
    }

    public TaskResponse criar(TaskRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("titulo da tarefa e obrigatorio");
        }
        Task task = request.toEntity();
        task.setStatus(TaskStatus.PENDENTE);
        return TaskResponse.from(repository.save(task));
    }

    public Optional<TaskResponse> atualizar(Long id, TaskRequest request) {
        return repository.findById(id).map(existente -> {
            existente.setTitle(request.title());
            existente.setDescription(request.description());
            existente.setPriority(request.priority());
            return TaskResponse.from(repository.save(existente));
        });
    }

    public boolean remover(Long id) {
        if (!repository.existsById(id)) {
            return false;
        }
        repository.deleteById(id);
        return true;
    }
}` },
    { t: 'p', text: 'As assinaturas contam a história: `criar` agora recebe `TaskRequest` e devolve `TaskResponse`. Em `criar`, a linha `Task task = request.toEntity()` monta a entidade, `task.setStatus(TaskStatus.PENDENTE)` aplica a regra de negócio e `TaskResponse.from(repository.save(task))` devolve o resultado já traduzido. Em `listar`, o `stream().map(TaskResponse::from).toList()` converte a lista inteira com o mesmo método centralizado. A regra do título continuou intacta — ela lê `request.title()` agora, mas continua sendo regra de negócio no service.' },

    { t: 'h2', text: 'Refatorando o controller: o que mudou e por quê' },
    { t: 'p', text: 'Com o service falando DTO, o controller recebe `TaskRequest` no corpo das requisições e devolve `TaskResponse`. Este é o mesmo `TaskController` da aula anterior, com as mudanças aplicadas:' },
    { t: 'code', lang: 'java', caption: 'TaskController.java (versão com DTOs)', code: `package com.javacademy.taskflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<TaskResponse> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<TaskResponse> criar(@RequestBody TaskRequest request) {
        TaskResponse criada = service.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> atualizar(@PathVariable Long id, @RequestBody TaskRequest request) {
        return service.atualizar(id, request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> remover(@PathVariable Long id) {
        if (service.remover(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}` },
    { t: 'p', text: 'Nas linhas `@RequestBody TaskRequest request` o Jackson deserializa o JSON em um objeto de três componentes, e nas assinaturas `List<TaskResponse>` e `ResponseEntity<TaskResponse>` o tipo já declara o formato da saída. Repare que desapareceu qualquer referência a `Task` na classe: o controller não sabe mais como a tarefa é representada por dentro.' },
    { t: 'ul', items: [
      '**Mudou**: o tipo de entrada deixou de ser `Task` e passou a ser `TaskRequest`. **Por quê**: o cliente não deve conseguir enviar `id` ou `status` — quem atribui esses valores é o servidor.',
      '**Mudou**: o tipo de saída deixou de ser `Task` e passou a ser `TaskResponse`. **Por quê**: o contrato da API passa a ser um objeto declarado, não um efeito colateral da estrutura da entidade.',
      '**Mudou**: os métodos do service devolvem DTO. **Por quê**: assim a entidade fica confinada ao núcleo da aplicação e não vaza para fora por nenhum outro caminho.',
      '**Não mudou**: rotas, códigos de status, `Optional` vazio em 404 e a regra de título. **Por quê**: DTOs mexem no formato dos dados, não no comportamento da API.',
    ] },

    { t: 'h2', text: 'Quando a entidade basta e quando o DTO é obrigatório' },
    { t: 'p', text: 'DTO não é obrigatório em todo lugar. A pergunta certa é: **este objeto está cruzando uma fronteira?** Entre camadas internas, a entidade é o formato natural e mais econômico.' },
    { t: 'table', headers: ['Situação', 'Formato recomendado', 'Motivo'], rows: [
      ['Service ↔ repository', 'Entidade Task', 'É o modelo de dados do negócio, sem tradução necessária'],
      ['Corpo da requisição HTTP', 'TaskRequest', 'O cliente não decide id, status nem campos internos'],
      ['Resposta HTTP', 'TaskResponse', 'O contrato é declarado, estável e independente da entidade'],
      ['Testes unitários do service', 'Conforme o método', 'Teste de regra usa o mesmo formato que a aplicação usa'],
    ] },
    { t: 'note', kind: 'warn', title: 'Não crie um DTO para cada camada', text: 'Copiar `Task` três vezes só para trocar o nome é ruído, não arquitetura. Use DTO onde há fronteira — entrada e saída da API. Se um dia surgir uma segunda fronteira (um consumidor de fila, por exemplo), crie o DTO naquele momento.' },
  ],

  commonMistakes: [
    { title: 'Devolver a entidade Task diretamente no endpoint', text: 'Enquanto o método devolver `Task`, o JSON da API será um reflexo da estrutura interna da classe: cada campo novo muda o contrato sem aviso. Declare `TaskResponse` como tipo de retorno e mantenha a entidade dentro da aplicação.' },
    { title: 'Aceitar id e status no corpo da requisição', text: 'Se o `@RequestBody` for uma `Task`, o cliente pode enviar `{"id": 999, "status": "CONCLUIDA"}` e tentar definir valores que pertencem ao servidor. O `TaskRequest` sem esses componentes torna a tentativa impossível, porque o JSON extra é simplesmente ignorado.' },
    { title: 'Esquecer de mapear um campo e mutilar a resposta', text: 'Ao adicionar um campo à entidade, quem mapeia à mão tende a esquecer de copiá-lo para o DTO e o cliente passa a receber `null` sem perceber. Centralize o mapeamento em `from(Task)` e `toEntity()` para que a alteração tenha um único lugar para ser conferida.' },
    { title: 'Criar um DTO novo para cada método', text: 'Ter `CriarTarefaDTO`, `ListaTarefaDTO` e `AtualizaTarefaDTO` praticamente idênticos multiplica arquivos e confunde quem lê. Enquanto o formato for o mesmo, reutilize `TaskRequest` e `TaskResponse`; crie outro só quando o contrato realmente divergir.' },
  ],

  bestPractices: [
    { title: 'Usar record para os DTOs', text: 'O `record` elimina getters, setters, construtor e `equals`/`hashCode` manual, além de deixar a imutabilidade explícita na declaração. Para objetos que só carregam dados, ele é mais curto e mais difícil de usar errado do que uma classe tradicional.' },
    { title: 'Centralizar o mapeamento em métodos próprios', text: 'Deixe `TaskResponse.from(Task)` e `TaskRequest.toEntity()` responsáveis pela tradução. Assim o mapeamento aparece uma vez, é testável isoladamente e a alteração de um campo novo não exige vasculhar todos os métodos do service.' },
    { title: 'Nomear os DTOs revelando a intenção', text: 'O sufixo `Request`/`Response` diz de imediato em qual direção o objeto viaja. Nomes como `TaskDTO1` ou `TaskJson` obrigam quem lê a abrir o código para descobrir para que serve cada um.' },
    { title: 'Declarar o contrato com o tipo de retorno', text: 'Assinaturas como `List<TaskResponse>` e `ResponseEntity<TaskResponse>` documentam o formato da API no próprio código. Quando alguém alterar o record, o compilador aponta todos os pontos afetados — é o versionamento barato que a entidade exposta não oferece.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo em um minuto:' },
    { t: 'ul', items: [
      'Devolver a entidade faz o contrato da API depender da estrutura interna da classe — acoplamento silencioso que quebra clientes.',
      'DTO é um objeto que carrega dados através de uma fronteira; na TaskFlow são dois: `TaskRequest` (entra) e `TaskResponse` (sai).',
      '`TaskRequest` tem só `title`, `description` e `priority`: `id` e `status` são decisões do servidor.',
      '`TaskResponse` tem todos os cinco campos, porque a resposta é o retrato completo da tarefa.',
      'O mapeamento acontece no service, por meio de `TaskRequest.toEntity()` e `TaskResponse.from(task)`.',
      'O controller passou a declarar `@RequestBody TaskRequest` e retornar `TaskResponse`, sem referenciar a entidade.',
      'Entre service e repository continua circulando a entidade `Task`: DTO é para fronteira, não para tudo.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'O `TaskRequest` aceita qualquer JSON malformado hoje — título nulo passa direto até a regra do service. Na aula 10, Bean Validation recusa a requisição na fronteira, antes mesmo do service ser chamado.' },
  ],

  exercises: [
    {
      id: 'm4l09e1',
      type: 'mc',
      question: 'Um cliente envia um POST para /api/tasks. Qual campo NÃO deve existir no corpo enviado, mas aparece na resposta 201?',
      options: ['title', 'description', 'status', 'priority'],
      answer: 2,
      explanation: 'O `status` nasce por regra de negócio (`PENDENTE`, definido no service), portanto não pode vir do cliente: ele pertence apenas ao `TaskResponse`. `title`, `description` e `priority` são exatamente os três componentes do `TaskRequest` e por isso podem ser enviados no corpo.',
    },
    {
      id: 'm4l09e2',
      type: 'code',
      question: 'Um colega criou o record abaixo e disse que lê o título com request.getTitle(). Qual é a forma correta de ler o componente title de uma instância request?',
      code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;

public record TaskRequest(String title, String description, Priority priority) {
}`,
      lang: 'java',
      options: ['request.getTitle()', 'request.title()', 'request.titulo()', 'request.obterTitle()'],
      answer: 1,
      explanation: 'Para cada componente, o `record` gera automaticamente um método de leitura com **o mesmo nome do componente**, sem o prefixo `get`: `title()`, `description()` e `priority()`. Por isso `getTitle()` não existe (é o padrão de classe tradicional com getters), `titulo()` erra o nome e `obterTitle()` não é gerado pela linguagem.',
    },
    {
      id: 'm4l09e3',
      type: 'tf',
      question: 'Antes do uso de DTOs, a resposta da TaskFlow API era a própria entidade Task serializada, de modo que qualquer campo novo adicionado à classe aparecia automaticamente no JSON devolvido.',
      answer: true,
      explanation: 'Essa é exatamente a armadilha: o Jackson serializa os campos da entidade, então o contrato da API mudava junto com a classe, sem que ninguém tivesse decidido publicar aquele dado. Com `TaskResponse`, a resposta passa a ser declarada em um record — adicionar um campo na entidade não altera o JSON a menos que você também o adicione ao DTO.',
    },
    {
      id: 'm4l09e4',
      type: 'short',
      question: 'Explique a diferença entre o corpo enviado no POST /api/tasks e o corpo devolvido no 201, e por que essa diferença existe.',
      keywords: [
        ['requisicao', 'request', 'envia', 'post'],
        ['resposta', 'response', '201', 'devolve'],
        ['id', 'status'],
      ],
      answerText: 'O corpo do POST traz apenas title, description e priority, enquanto a resposta 201 devolve todos os campos, incluindo o id gerado e o status PENDENTE. A diferença existe porque id e status são decisões do servidor: o cliente não pode escolher esses valores.',
      explanation: 'Os dois documentos têm formatos distintos de propósito: o `TaskRequest` limita o que o cliente envia e o `TaskResponse` retrata o estado completo após a operação. Sem essa separação, o cliente poderia enviar `id` ou `status` junto com o JSON e tentar controlar valores que pertencem à regra de negócio.',
    },
    {
      id: 'm4l09e5',
      type: 'mc',
      question: 'Numa API organizada com DTOs, o que deve circular entre o TaskService e o InMemoryTaskRepository?',
      options: [
        'TaskResponse, para o repositório já guardar o formato da resposta',
        'TaskRequest, para o repositório montar a entidade a partir do pedido',
        'A entidade Task, que é o modelo de dados do negócio',
        'Um Map de String para Object montado a partir do JSON recebido',
      ],
      answer: 2,
      explanation: 'DTO vive na **fronteira** da aplicação. Entre service e repository não há fronteira: as duas camadas trabalham no mesmo modelo, a entidade `Task`. Passar `TaskResponse` para baixo criaria tradução desnecessária, `TaskRequest` derrubaria a responsabilidade de montar a entidade para o repositório e um `Map` perde a segurança de tipos que você conquistou com classes.',
    },
  ],

  challenge: {
    id: 'm4l09c1',
    title: 'DTOs na fronteira da TaskFlow',
    fileName: 'TaskRequest.java',
    prompt: 'Crie os DTOs da TaskFlow API e refatore a fronteira para usá-los. Declare o record TaskRequest com os componentes title, description e priority, incluindo o método toEntity() que devolve uma Task montada, sem id e sem status. Declare o record TaskResponse com os cinco componentes id, title, description, status e priority e o método estático from(Task). Depois ajuste TaskService e TaskController para que a entrada seja TaskRequest e a saída seja TaskResponse, mantendo rotas, códigos de status e a regra de título obrigatório exatamente como estavam antes da refatoração.',
    starterCode: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;

public record TaskRequest(String title, String description, Priority priority) {

    // implemente o metodo toEntity() aqui
}`,
    criteria: [
      'TaskRequest declara exatamente os componentes title, description e priority, sem id e sem status',
      'TaskRequest possui o método toEntity() que devolve uma Task com title, description e priority copiados',
      'TaskResponse declara os cinco componentes e expõe o método estático from(Task) preenchendo todos eles',
      'O TaskService devolve TaskResponse em listar, buscarPorId, criar e atualizar, preservando a regra de título e o status PENDENTE',
      'O TaskController declara TaskRequest no @RequestBody e TaskResponse nos retornos, sem referenciar a classe Task',
      'Rotas e códigos de status (200, 201, 204 e 404) permanecem inalterados após a refatoração',
    ],
    modelSolution: [
      { t: 'p', text: 'Os dois records completos ficam assim. Note que a entrada não tem `id` nem `status`, e que cada um carrega o próprio método de tradução na direção em que trabalha.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskRequest.java',
        code: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;
import com.javacademy.taskflow.model.Task;

public record TaskRequest(String title, String description, Priority priority) {

    public Task toEntity() {
        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setPriority(priority);
        return task;
    }
}`,
      },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskResponse.java',
        code: `package com.javacademy.taskflow.dto;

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
}`,
      },
      { t: 'p', text: 'No service, a criação passa a montar a entidade pela entrada e a devolver pela saída. O restante da classe segue o mesmo padrão: `listar` usa `stream().map(TaskResponse::from)` e `buscarPorId` usa `map(TaskResponse::from)` sobre o `Optional`.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java (fragmento do método criar)',
        code: `    public TaskResponse criar(TaskRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("titulo da tarefa e obrigatorio");
        }
        Task task = request.toEntity();
        task.setStatus(TaskStatus.PENDENTE);
        return TaskResponse.from(repository.save(task));
    }`,
      },
    ],
  },
}
