export default {
  id: 'm4l12',
  moduleId: 'm4',
  number: 12,
  title: 'Organização em camadas e arquitetura da TaskFlow API',
  durationMinutes: 34,

  objectives: [
    'Descrever a responsabilidade de cada camada da TaskFlow API',
    'Mapear a direção de dependência entre controller, service e repository',
    'Organizar os pacotes do projeto em controller, service, repository, dto, model e exception',
    'Apontar o que cada camada não deve fazer',
    'Reconstruir o fluxo de um POST /api/tasks por todas as camadas',
  ],

  prerequisites: [
    'Ter concluído a aula "Tratamento global de exceções com @RestControllerAdvice"',
    'Ter concluído a aula "Services e injeção de dependência por construtor"',
    'Ter concluído a aula "DTOs: separando request e response"',
    'Ter concluído a aula "Bean Validation: validando dados de entrada"',
  ],

  intro: [
    { t: 'p', text: 'Nas onze aulas anteriores você construiu a TaskFlow API por partes: subiu o Spring, entendeu HTTP, escreveu o controller, extraiu o service, criou os DTOs, validou a entrada e centralizou o tratamento de erros. Cada peça chegou com sua justificativa — e agora é a hora de olhar o quebra-cabeça inteiro.' },
    { t: 'p', text: 'Arquitetura não é diagrama bonito: é o conjunto de decisões que você consegue explicar. **Por que o controller não fala com o Map? Por que o repository não devolve JSON? Por que existem dois objetos para a mesma tarefa?** Se você souber responder, consegue manter o projeto — e é isso que separa um código que sobrevive ao primeiro mês de produção de um que precisa ser reescrito.' },
    { t: 'p', text: 'Nesta aula você revisa a responsabilidade e os limites de cada camada, confere a direção em que as dependências apontam, vê a estrutura de pacotes da API pronta, acompanha o percurso completo de um `POST /api/tasks` do portão HTTP até o `Map` em memória e fecha o módulo com um recorte de tudo o que foi construído.' },
    { t: 'note', kind: 'tip', title: 'O ponto de virada do curso', text: 'Esta é a última aula da API em memória. A partir do módulo 5, os dados ganham persistência real com PostgreSQL — e a grande prova de que a arquitetura desta aula valeu será trocar o repositório sem tocar no resto.' },
  ],

  theory: [
    { t: 'h2', text: 'Por que existem camadas' },
    { t: 'p', text: 'Uma camada é um conjunto de classes com a **mesma razão para mudar**. O controller muda quando o contrato HTTP muda; o service muda quando a regra de negócio muda; o repository muda quando o armazenamento muda. Agrupar por essa razão transforma um monte de arquivos em uma estrutura que qualquer pessoa do time consegue navegar.' },
    { t: 'ul', items: [
      '**Testabilidade**: o service é testado com mocks, sem Spring e sem servidor; o repository pode ser trocado por uma implementação fake em teste.',
      '**Troca de implementação**: o `InMemoryTaskRepository` sai e uma versão de banco entra sem afetar service e controller.',
      '**Trabalho em paralelo**: duas pessoas mexem em camadas diferentes do mesmo fluxo com conflito mínimo.',
      '**Entrada de quem chega ao projeto**: quem nunca viu o código sabe onde procurar: regra em `service`, formato em `dto`, erro em `exception`.',
    ] },

    { t: 'h2', text: 'As camadas da TaskFlow e seus limites' },
    { t: 'table', headers: ['Camada', 'Classe', 'Responsabilidade', 'Não faz'], rows: [
      ['Controller', 'TaskController', 'Mapear rotas, ler parâmetros, delegar e escolher o status HTTP', 'Regra de negócio, acesso a dados, captura de exceção'],
      ['Service', 'TaskService', 'Regras de negócio, orquestração e mapeamento entre DTO e entidade', 'Conhecer JSON, HttpServletRequest ou ResponseEntity'],
      ['Repository', 'TaskRepository e InMemoryTaskRepository', 'Guardar, buscar, atualizar e remover tarefas', 'Decidir status HTTP ou aplicar regra de negócio'],
      ['DTO', 'TaskRequest e TaskResponse', 'Representar a entrada e a saída da API', 'Guarda de estado ou lógica de negócio'],
      ['Model', 'Task, TaskStatus e Priority', 'O modelo de dados do domínio', 'Depender de qualquer camada acima'],
      ['Exception', 'TaskNotFoundException e GlobalExceptionHandler', 'Naming dos fracassos e resposta JSON de erro', 'Ser lançada fora de situações de negócio reais'],
    ] },
    { t: 'p', text: 'A coluna "não faz" é a mais importante: os limites são definidos pelo que a camada **recusa** fazer. Repare também na direção do conhecimento: o controller sabe que existe o service, o service sabe que existe o repository — e nenhuma das camadas de baixo sabe quem está acima. Essa seta é a arquitetura em uma linha:' },
    { t: 'code', lang: 'plaintext', caption: 'Direção das dependências da TaskFlow', code: `   requisicao HTTP
         |
         v
   +----------------+        conhece         +----------------+
   | TaskController | ----------------------> |  TaskService   |
   +----------------+                         +----------------+
                                                      |  conhece
                                                      v
                                            +--------------------+
                                            |  TaskRepository    |  (interface)
                                            +--------------------+
                                                      ^
                                                      |  implementa
                                            +--------------------+
                                            | InMemoryTaskRepository |
                                            +--------------------+` },
    { t: 'p', text: 'As setas apontam sempre para baixo, no sentido do conhecimento. A implementação em memória é apontada de baixo para cima apenas porque ela **implementa** a interface que o service conhece — quem injeta o objeto é o container do Spring, pelo construtor, e nenhum import liga o repositório ao controller. Quando o módulo 5 trocar a implementação, nenhuma seta dessa figura muda.' },

    { t: 'h2', text: 'A estrutura de pacotes da API pronta' },
    { t: 'code', lang: 'plaintext', caption: 'Árvore de arquivos do projeto TaskFlow (módulo 4 concluído)', code: `src/main/java/com/javacademy/taskflow/
|-- TaskFlowApplication.java
|-- controller/
|   |-- TaskController.java
|-- service/
|   |-- TaskService.java
|-- repository/
|   |-- TaskRepository.java
|   |-- InMemoryTaskRepository.java
|-- dto/
|   |-- TaskRequest.java
|   |-- TaskResponse.java
|-- model/
|   |-- Task.java
|   |-- TaskStatus.java
|   |-- Priority.java
|-- exception/
|   |-- TaskNotFoundException.java
|   |-- GlobalExceptionHandler.java` },
    { t: 'p', text: 'Todos os pacotes nascem do pacote base `com.javacademy.taskflow`, o mesmo da `TaskFlowApplication`. O padrão é **uma classe principal por pacote, nomeada pelo que ela é**: `controller` guarda o ponto de entrada HTTP, `service` a regra, `repository` o contrato e a implementação de dados, `dto` os objetos de fronteira, `model` o domínio e `exception` as exceções de negócio com o advice. Separar `model` de `dto` é o que permite a entidade `Task` nunca aparecer no JSON.' },
    { t: 'note', kind: 'info', title: 'Por que o GlobalExceptionHandler fica em exception', text: 'O advice trata exceções, não atende rotas: ele não é um controller nem uma regra de negócio. Mantê-lo ao lado das exceções que ele absorve deixa visível, em um diretório só, toda a política de erros da aplicação.' },

    { t: 'h2', text: 'O que cada camada não deve fazer' },
    { t: 'p', text: 'Os erros de arquitetura quase sempre são excessos: alguém precisou de um dado em um lugar e puxou a referência pelo caminho mais curto. Estes são os quatro desvios que mais aparecem, e como reconhecê-los:' },
    { t: 'ul', items: [
      '**Controller chamando o repositório diretamente**: o método tem `@Autowired` de `InMemoryTaskRepository` e contém `if` de regra — sinal de que a lógica nunca saiu do ponto de entrada.',
      '**Service devolvendo `ResponseEntity` ou `HttpStatus`**: a regra de negócio virou refém do HTTP e não pode ser reutilizada fora de uma requisição.',
      '**Repository decidindo status ou mensagem de erro**: o `save` devolvendo `404` mistura armazenamento com contrato — quem decide isso é o service (lançando exceção) e o advice (traduzindo em status).',
      '**Regra escondida em DTO ou enum**: um `TaskRequest` com `if` de negócio ou um `TaskStatus` que "valida" entradas coloca a decisão no lugar errado, longe de onde ela é testada.',
    ] },
    { t: 'note', kind: 'warn', title: 'A regra do teste revela o desvio', text: 'Se para testar uma regra você precisa de `@SpringBootTest`, porta ou JSON, a regra está na camada errada. Regra de negócio deve rodar em um teste unitário com `new TaskService(mock(TaskRepository.class))` — exatamente o padrão da aula de services.' },

    { t: 'h2', text: 'Tour: o percurso de um POST /api/tasks' },
    { t: 'p', text: 'Acompanhe uma criação de ponta a ponta. O cliente envia `{"title": "Escrever relatorio", "description": "Versao final", "priority": "ALTA"}` para `POST /api/tasks`:' },
    { t: 'ol', items: [
      'O Tomcat entrega a requisição ao `DispatcherServlet`, que localiza o método pelo `@PostMapping` de `TaskController`.',
      'O Jackson desserializa o corpo no `TaskRequest` — os campos `id` e `status` simplesmente não têm onde cair.',
      'O `@Valid` executa as restrições do record; havendo violação, `MethodArgumentNotValidException` vira `400` pelo advice.',
      'O método `criar` do controller chama `service.criar(request)` e nada mais — corpo de três linhas.',
      'O service aplica a regra do título, monta a entidade com `request.toEntity()` e define `TaskStatus.PENDENTE`.',
      'O service chama `repository.save(task)`: o `InMemoryTaskRepository` gera o id, guarda no `Map` e devolve a tarefa.',
      'O service converte o resultado em `TaskResponse` com `TaskResponse.from(...)`.',
      'O controller envolve o resultado em `ResponseEntity.status(HttpStatus.CREATED)`.',
      'O Jackson serializa o record em JSON e o `201` volta pelo mesmo caminho, em sentido contrário.',
    ] },
    { t: 'p', text: 'Os dois últimos passos merecem destaque: o JSON que o cliente recebe nasce do `TaskResponse`, não da `Task`, e nenhuma linha dos passos 4 a 8 importa de `jakarta.servlet` ou `org.springframework.http` **dentro do service**. É a arquitetura se comportando como foi desenhada.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java (fragmento do método criar)', code: `    @PostMapping
    public ResponseEntity<TaskResponse> criar(@Valid @RequestBody TaskRequest request) {
        TaskResponse criada = service.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }` },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento do método criar)', code: `    public TaskResponse criar(TaskRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("titulo da tarefa e obrigatorio");
        }
        Task task = request.toEntity();
        task.setStatus(TaskStatus.PENDENTE);
        return TaskResponse.from(repository.save(task));
    }` },
    { t: 'p', text: 'Os dois fragmentos contam a divisão inteira: no controller, os tipos são de HTTP (`@Valid`, `ResponseEntity`, `HttpStatus`); no service, os tipos são de negócio (`Task`, `TaskStatus`, `IllegalArgumentException`). Entre eles, apenas um objeto de fronteira circula — o `TaskRequest` que entra e o `TaskResponse` que sai.' },
    { t: 'code', lang: 'json', caption: 'Resposta 201 do POST /api/tasks', code: `{
  "id": 1,
  "title": "Escrever relatorio",
  "description": "Versao final",
  "status": "PENDENTE",
  "priority": "ALTA"
}` },
    { t: 'p', text: 'Este é o contrato v1 da TaskFlow API: `201` com a tarefa criada, `200` em listagem e busca, `204` em remoção, `404` com `ApiError` quando a tarefa não existe, `400` com `ApiError` e `fieldErrors` quando a entrada é inválida e `500` com mensagem genérica para bugs.' },

    { t: 'h2', text: 'Recapitulando o módulo 4' },
    { t: 'table', headers: ['Aula', 'Tema', 'O que ficou pronto'], rows: [
      ['1', 'Ecossistema Spring', 'Mapa: Framework, Boot, starters e a TaskFlow API'],
      ['2', 'IoC e Injeção de Dependências', 'Container que cria e conecta os objetos'],
      ['3', 'Spring Initializr e Maven', 'Projeto gerado e árvore de pastas'],
      ['4', 'pom.xml e dependências', 'Starters versionados pelo parent'],
      ['5', 'HTTP e REST', 'A API passa a falar o protocolo da web'],
      ['6', 'Métodos HTTP, status e JSON', 'Vocabulário completo: 200, 201, 204, 400, 404'],
      ['7', 'Controllers', 'Endpoints mapeados em TaskController'],
      ['8', 'Services e DI por construtor', 'Regras extraídas para TaskService'],
      ['9', 'DTOs', 'TaskRequest e TaskResponse na fronteira'],
      ['10', 'Bean Validation', 'Entrada recusada com 400 e mensagens de campo'],
      ['11', '@RestControllerAdvice', 'GlobalExceptionHandler com ApiError'],
      ['12', 'Camadas e arquitetura', 'A API v1 completa, organizada e explicável'],
    ] },
    { t: 'p', text: 'A API v1 tem cinco rotas — `GET/POST /api/tasks` e `GET/PUT/DELETE /api/tasks/{id}` — atendidas por um controller fino, um service com as regras, um repositório em memória atrás de uma interface, dois DTOs validados e uma política única de erros. Nada de mágica: cada peça existe por uma razão que você escreveu nas aulas anteriores.' },
    { t: 'h3', text: 'O que vem no módulo 5' },
    { t: 'p', text: 'A persistência em memória tem um defeito conhecido: os dados morrem junto com o processo. O módulo 5 substitui a implementação `InMemoryTaskRepository` por uma versão apoiada em JPA e PostgreSQL — e é aqui que a arquitetura paga a conta: a interface `TaskRepository` continua igual, o `TaskService` não muda, o `TaskController` não muda, os DTOs e o advice continuam exatamente como estão.' },
    { t: 'ul', items: [
      '**Muda**: a implementação do repositório e a configuração de conexão do projeto.',
      '**Não muda**: a interface `TaskRepository`, porque o service já depende do contrato.',
      '**Não muda**: regras, DTOs, validação e tratamento de erros — estão acima do armazenamento.',
      '**Muda depois**: o módulo 6 coloca autenticação na frente dos endpoints e o módulo 7 coloca a aplicação inteira em contêiner.',
    ] },
    { t: 'note', kind: 'tip', title: 'Checklist de arquitetura para reusar', text: 'Antes de considerar uma feature pronta, pergunte: o controller delega? o service conhece HTTP? o repository devolve DTO? a regra tem teste unitário? o erro novo tem handler? Se todas as respostas estiverem certas, a camada está no lugar — e é assim que você revisa qualquer projeto em que entrar depois desta formação.' },
  ],

  commonMistakes: [
    { title: 'Deixar o controller chamar o repositório diretamente', text: 'Pular o service economiza três linhas e custa a regra de negócio: ela nasce no ponto de entrada, não pode ser testada sem HTTP e se repete no próximo endpoint. O controller conversa apenas com o service — sem exceção, mesmo quando a operação parece trivial.' },
    { title: 'Fazer o service devolver ResponseEntity ou HttpStatus', text: 'Esses tipos pertencem ao Spring MVC. Quando aparecem na assinatura de um método de negócio, a regra passa a depender de uma requisição para ser usada e o teste unitário precisa fabricar HTTP. O service devolve `TaskResponse` ou `void`; o controller escolhe o status.' },
    { title: 'Colocar regra de negócio no DTO ou no enum', text: 'Um `if` dentro do `TaskRequest` ou uma validação escondida em `TaskStatus` tira a decisão do lugar onde ela é testada e documentada. DTO descreve formato, enum nomeia valores — a regra vive no service, que é quem tem contexto para aplicá-la.' },
    { title: 'Inverter a direção das dependências', text: 'Um repository que importa o controller, um service que instancia um DTO de outro domínio ou qualquer "camada de baixo" conhecendo a de cima forma um ciclo: o código compila, mas fica impossível de testar e trocar. As setas apontam sempre para baixo, do HTTP em direção aos dados.' },
  ],

  bestPractices: [
    { title: 'Agrupar as classes por camada dentro do domínio', text: 'Sob `com.javacademy.taskflow`, os pacotes `controller`, `service`, `repository`, `dto`, `model` e `exception` mantêm cada responsabilidade em um endereço previsível. Para achar a regra de criação de tarefa, você sabe de antemão em qual pasta procurar.' },
    { title: 'Manter uma classe, um motivo para mudar', text: 'Controller muda com HTTP, service com regra, repository com armazenamento. Quando uma única classe recebe mudanças de dois tipos diferentes, é o sinal de que ela abriu mão de uma fronteira — e a refatoração é separar as responsabilidades antes de acrescentar mais.' },
    { title: 'Cobrir o service com testes unitários e deixar o advice cuidar dos erros', text: 'O `TaskServiceTest` com mocks protege as regras em milissegundos, enquanto o `GlobalExceptionHandler` garante que qualquer exceção escapada vire resposta padronizada. São as duas redes de segurança: uma evita o erro, a outra evita a resposta feia.' },
    { title: 'Seguir a mesma receita em cada endpoint novo', text: 'Componentes no DTO, validação declarada, método no service, mapeamento fino no controller e tratamento de erro herdado do advice. Com a receita fixa, uma feature nova leva minutos e o review consiste em conferir a lista — não em reinventar a estrutura.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo em um minuto:' },
    { t: 'ul', items: [
      'Cada camada existe por ter uma razão própria para mudar: HTTP, negócio, armazenamento, formato, domínio e erros.',
      'As dependências apontam para baixo: o controller conhece o service, o service conhece a interface do repository, e o repositório não sabe quem o chama.',
      'Os pacotes da API ficam sob `com.javacademy.taskflow` em `controller`, `service`, `repository`, `dto`, `model` e `exception`.',
      'Os limites são definidos pelo que a camada recusa fazer: sem regra no controller, sem `ResponseEntity` no service, sem status HTTP no repository.',
      'O `POST /api/tasks` percorre nove passos — da rota ao `Map` e de volta — e devolve `201` com o `TaskResponse`.',
      'O contrato v1: `200`, `201`, `204` no sucesso; `400` e `404` com `ApiError`; `500` genérico para bugs.',
      'O módulo 5 troca apenas a implementação do repositório: interface, service, DTOs, validação e advice ficam intactos.',
    ] },
    { t: 'note', kind: 'info', title: 'Fim do módulo 4', text: 'Você concluiu a primeira versão da TaskFlow API — em memória, testável e organizada em camadas. No próximo módulo, o mesmo código ganha persistência real: SQL, PostgreSQL e JPA entrarão exatamente no lugar do `Map`, sem desmontar o que foi construído aqui.' },
  ],

  exercises: [
    {
      id: 'm4l12e1',
      type: 'mc',
      question: 'Qual das classes da TaskFlow pode importar ResponseEntity e HttpStatus sem quebrar a arquitetura em camadas?',
      options: ['TaskService', 'InMemoryTaskRepository', 'TaskController', 'Task'],
      answer: 2,
      explanation: 'O `ResponseEntity` e o `HttpStatus` são tipos do Spring MVC e pertencem à fronteira HTTP, onde fica o `TaskController` — é ele quem monta `201`, `204` e `404`. No `TaskService` esse import é desvio de arquitetura, no `InMemoryTaskRepository` seria ainda pior (o repositório nem sabe que HTTP existe) e a entidade `Task` é domínio puro, sem dependência de framework.',
    },
    {
      id: 'm4l12e2',
      type: 'tf',
      question: 'O InMemoryTaskRepository pode devolver ResponseEntity.notFound() para indicar ao chamador que a tarefa não existe.',
      answer: false,
      explanation: 'O repository é a camada mais baixa: ele não conhece Spring MVC nem status HTTP. O formato dele é `Optional<Task>` ou `void`, e a decisão "isso é um 404" é do service (que lança `TaskNotFoundException`) traduzida pelo `GlobalExceptionHandler`. Permitir `ResponseEntity` no repository amarraria o armazenamento ao protocolo e impediria reutilizá-lo fora de uma API web.',
    },
    {
      id: 'm4l12e3',
      type: 'code',
      question: 'Um colega escreveu esta classe para o pacote repository. Qual afirmação está correta sobre ela?',
      code: `package com.javacademy.taskflow.repository;

import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Repository;

import com.javacademy.taskflow.controller.TaskController;
import com.javacademy.taskflow.model.Task;

@Repository
public class InMemoryTaskRepository {

    private final List<Task> tarefas = new ArrayList<>();
    private final TaskController controller;

    public InMemoryTaskRepository(TaskController controller) {
        this.controller = controller;
    }

    public List<Task> findAll() {
        return List.copyOf(tarefas);
    }
}`,
      lang: 'java',
      options: [
        'O código está correto: em arquitetura em camadas, qualquer classe pode conhecer qualquer outra',
        'A dependência está invertida: a camada de baixo importa e recebe a camada de cima, formando um ciclo com o controller',
        'O código não compila porque a anotação @Repository não aceita construtor com parâmetros',
        'O problema é usar List em vez de Map: o repositório da TaskFlow deveria guardar pares chave-valor',
      ],
      answer: 1,
      explanation: 'O `import com.javacademy.taskflow.controller.TaskController` faz o repository apontar para cima — e como o controller já conhece o service, que conhece o repository, forma-se um ciclo. A regra é que as setas apontem para baixo, jamais de baixo para cima. O `@Repository` aceita construtor normalmente (é assim que a injeção por construtor funciona), e o `List` é escolha de implementação, não violação de camadas.',
    },
    {
      id: 'm4l12e4',
      type: 'short',
      question: 'Descreva em uma ou duas frases a direção das dependências entre as três camadas principais da TaskFlow API.',
      keywords: [
        ['controller'],
        ['service'],
        ['repository', 'repositorio', 'dados'],
      ],
      answerText: 'As dependências apontam sempre para baixo: o controller conhece e chama o service, o service conhece e chama o repository, e o repository não sabe quem o utiliza — ele apenas expõe o contrato de armazenamento.',
      explanation: 'Essa direção é o que permite trocar camadas isoladamente: como nada de baixo importa de cima, você substitui o repositório em memória sem tocar no service, e o service sem tocar no controller. O ciclo (repositório importando controller) destrói essa liberdade e é o desvio mais caro de corrigir depois.',
    },
    {
      id: 'm4l12e5',
      type: 'mc',
      question: 'No módulo 5, quando a TaskFlow passar a persistir em PostgreSQL, o que deve mudar na arquitetura construída neste módulo?',
      options: [
        'O TaskController será reescrito para falar com o banco diretamente',
        'Apenas a implementação do repositório será substituída, mantendo interface, service, DTOs e advice',
        'O TaskService deixará de existir, porque o banco cuidará das regras de negócio',
        'Os DTOs serão removidos e a entidade Task voltará a ser a resposta dos endpoints',
      ],
      answer: 1,
      explanation: 'O contrato `TaskRepository` foi criado exatamente para isso: o `InMemoryTaskRepository` sai de cena e uma implementação apoiada em JPA entra no lugar, sem que o `TaskService`, o `TaskController`, os DTOs ou o `GlobalExceptionHandler` mudem. As demais opções descartam as decisões das aulas anteriores — o banco não aplica regra de negócio, o controller não conversa com persistência e devolver a entidade reintroduziria o acoplamento que os DTOs eliminaram.',
    },
  ],

  challenge: {
    id: 'm4l12c1',
    title: 'Endpoint de conclusão respeitando as camadas',
    fileName: 'TaskService.java',
    prompt: 'Adicione à TaskFlow API o endpoint POST /api/tasks/{id}/concluir, que marca uma tarefa como CONCLUIDA. A feature deve atravessar todas as camadas no lugar certo: o controller apenas mapeia a rota, recebe o id como @PathVariable e delega; o service localiza a tarefa (lançando TaskNotFoundException quando não existir), aplica a regra de negócio — tarefa já CONCLUIDA não pode ser concluída duas vezes, então lance IllegalArgumentException —, altera o status para CONCLUIDA, salva no repositório e devolve um TaskResponse com o status atualizado; o repository só é usado para buscar e salvar. Nenhum tipo de HTTP pode aparecer no service, e o endpoint responde 200 com o TaskResponse.',
    starterCode: `package com.javacademy.taskflow.service;

import org.springframework.stereotype.Service;

import com.javacademy.taskflow.repository.TaskRepository;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    // implemente aqui o metodo concluir(Long id)
}`,
    criteria: [
      'O TaskController declara POST /api/tasks/{id}/concluir com o id recebido como @PathVariable, devolvendo ResponseEntity<TaskResponse>',
      'O TaskService implementa concluir(Long id) que busca no repositório e lança TaskNotFoundException quando a tarefa não existe',
      'O método concluir lança IllegalArgumentException quando a tarefa já está com status CONCLUIDA',
      'O status CONCLUIDA é atribuído no service, que salva a tarefa no repositório e devolve um TaskResponse',
      'O service não referencia ResponseEntity, HttpStatus, HttpServletRequest nem nenhum outro tipo do pacote org.springframework.web',
      'O controller do novo endpoint não contém regra: apenas chama service.concluir(id) e devolve 200 com o resultado',
    ],
    modelSolution: [
      { t: 'p', text: 'Toda a decisão de negócio fica no service: a busca com exceção, a proteção contra dupla conclusão e a atualização do status. Note que nenhum tipo de HTTP aparece no método — ele devolve o DTO e pronto.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java (fragmento do método concluir)',
        code: `    public TaskResponse concluir(Long id) {
        Task task = repository.findById(id)
                .orElseThrow(() -> new TaskNotFoundException(id));
        if (task.getStatus() == TaskStatus.CONCLUIDA) {
            throw new IllegalArgumentException("tarefa ja esta concluida: " + id);
        }
        task.setStatus(TaskStatus.CONCLUIDA);
        return TaskResponse.from(repository.save(task));
    }`,
      },
      { t: 'p', text: 'O controller repete a receita dos demais endpoints: mapear, delegar, escolher o status. Como `TaskNotFoundException` e `IllegalArgumentException` já têm handler no `GlobalExceptionHandler`, nenhum try/catch é necessário — os erros saem como `404` e `400` automaticamente.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskController.java (fragmento do endpoint de conclusão)',
        code: `    @PostMapping("/{id}/concluir")
    public ResponseEntity<TaskResponse> concluir(@PathVariable Long id) {
        TaskResponse concluida = service.concluir(id);
        return ResponseEntity.ok(concluida);
    }`,
      },
    ],
  },
}
