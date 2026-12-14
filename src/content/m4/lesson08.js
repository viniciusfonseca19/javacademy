export default {
  id: 'm4l08',
  moduleId: 'm4',
  number: 8,
  title: 'Services e injeção de dependência por construtor',
  durationMinutes: 34,

  objectives: [
    'Explicar a responsabilidade da camada de serviço em uma API REST',
    'Extrair as regras de negócio do controller para um TaskService',
    'Aplicar injeção de dependência por construtor com campos final',
    'Comparar injeção por construtor, por setter e por campo e justificar a escolha',
    'Testar o TaskService com JUnit e Mockito sem subir o contexto do Spring',
  ],

  prerequisites: [
    'Ter concluído a aula "Controllers e mapeamento de endpoints"',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
    'Ter criado os endpoints GET e POST da TaskFlow API com @RestController',
    'Ter concluído o módulo 3, inclusive a aula "Mockito: mocks, when/thenReturn e verify"',
  ],

  intro: [
    { t: 'p', text: 'A versão da TaskFlow API que você terminou na aula anterior responde requisições, devolve JSON e acerta os códigos de status. Funciona. O problema é que, para conseguir isso, os métodos do `TaskController` acumularam o que deveria ser regra de negócio: checar o título, definir o status inicial, localizar a tarefa, apagar o registro. Tudo misturado com código que só faz sentido falando HTTP.' },
    { t: 'p', text: 'O sintoma clássico aparece quando você quer testar a regra "título não pode ficar vazio" e descobre que precisa montar uma requisição POST, subir o servidor e inspecionar a resposta. Não faz sentido: a regra não tem nada a ver com HTTP. Ela pertence a uma camada própria, e esta aula é sobre criá-la: o **service**.' },
    { t: 'p', text: 'Você vai separar as três responsabilidades da aplicação, extrair a lógica do controller para um `TaskService`, aplicar a injeção de dependência por construtor do jeito recomendado pelo Spring moderno e terminar escrevendo um teste unitário do service que roda sem o Spring, usando as habilidades de Mockito do módulo 3.' },
    { t: 'note', kind: 'tip', title: 'O que muda no seu projeto', text: 'Ao final desta aula, o `TaskController` terá apenas métodos que traduzem HTTP em chamadas de serviço, e toda a lógica da TaskFlow viverá no `TaskService`. Nenhum endpoint novo é criado: é a mesma API, reorganizada por dentro.' },
  ],

  theory: [
    { t: 'h2', text: 'As três camadas e o que cada uma faz' },
    { t: 'p', text: 'Uma API REST bem organizada costuma se dividir em três camadas, e cada camada responde uma pergunta diferente. Quando você entende qual pergunta a classe responde, fica fácil decidir onde colocar cada trecho de código.' },
    { t: 'table', headers: ['Camada', 'Pergunta que ela responde', 'Classe da TaskFlow'], rows: [
      ['Controller', 'Como a requisição HTTP chega e o que volta na resposta?', 'TaskController'],
      ['Service', 'Quais regras de negócio se aplicam a esta operação?', 'TaskService'],
      ['Repository', 'Onde os dados são guardados e recuperados?', 'InMemoryTaskRepository'],
    ] },
    { t: 'p', text: 'A separação não é enfeite: cada camada muda por um motivo diferente. O controller muda quando o contrato HTTP muda; o service muda quando a regra de negócio muda; o repository muda quando o armazenamento muda. E ele vai mudar: no módulo 5, o `Map` em memória da TaskFlow é substituído por PostgreSQL. Se as regras estiverem espalhadas por todas as camadas, essa troca vira uma reforma geral.' },

    { t: 'h2', text: 'O controller da aula anterior acumulava trabalho demais' },
    { t: 'p', text: 'Veja o núcleo do `TaskController` como ele ficou depois da aula de controllers. Repare no método `criar`: ele decide se a requisição é válida e qual status inicial a tarefa recebe. São decisões de negócio disfarçadas de código HTTP.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java (versão da aula de controllers, com a lógica no controller)', code: `package com.javacademy.taskflow.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.InMemoryTaskRepository;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final InMemoryTaskRepository repository;

    public TaskController(InMemoryTaskRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<Task> listar() {
        return repository.findAll();
    }

    @PostMapping
    public ResponseEntity<Task> criar(@RequestBody Task task) {
        if (task.getTitle() == null || task.getTitle().isBlank()) {
            return ResponseEntity.badRequest().build();
        }
        task.setStatus(TaskStatus.PENDENTE);
        Task salva = repository.save(task);
        return ResponseEntity.status(HttpStatus.CREATED).body(salva);
    }
}` },
    { t: 'p', text: 'Duas linhas do método `criar` são regras de negócio em lugar errado. Na linha `if (task.getTitle() == null || task.getTitle().isBlank())` o controller decide o que é uma tarefa válida; na linha `task.setStatus(TaskStatus.PENDENTE)` ele decide como uma tarefa nasce. O restante (ler o corpo com `@RequestBody`, responder `201` com `HttpStatus.CREATED`) é de fato trabalho de HTTP.' },
    { t: 'p', text: 'Os demais métodos da classe (PUT e DELETE, que você escreveu na mesma aula) seguem o mesmo padrão e repetem problemas parecidos:' },
    { t: 'ul', items: [
      'A regra só pode ser exercitada por meio de uma requisição HTTP: não há como testá-la diretamente com JUnit.',
      'O método de atualização precisa repetir a checagem de título, e repetição é onde defeitos nascem.',
      'Se a regra mudar para "título deve ter ao menos 3 caracteres", você terá que localizar e corrigir cada método do controller.',
      'O próprio nome `criar` entrega a confusão: criar é ação de negócio, não de transporte.',
    ] },

    { t: 'h2', text: 'Extraindo a lógica para o TaskService' },
    { t: 'p', text: 'A correção é mover cada regra para uma classe de serviço. Anotada com `@Service`, ela é registrada no container do Spring e recebe suas dependências pelo construtor. Este é o `TaskService` completo da TaskFlow:' },
    { t: 'code', lang: 'java', caption: 'TaskService.java', code: `package com.javacademy.taskflow.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> listar() {
        return repository.findAll();
    }

    public Optional<Task> buscarPorId(Long id) {
        return repository.findById(id);
    }

    public Task criar(Task task) {
        if (task.getTitle() == null || task.getTitle().isBlank()) {
            throw new IllegalArgumentException("titulo da tarefa e obrigatorio");
        }
        task.setStatus(TaskStatus.PENDENTE);
        return repository.save(task);
    }

    public Optional<Task> atualizar(Long id, Task dados) {
        return repository.findById(id).map(existente -> {
            existente.setTitle(dados.getTitle());
            existente.setDescription(dados.getDescription());
            existente.setPriority(dados.getPriority());
            return repository.save(existente);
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
    { t: 'p', text: 'Leia o código com calma: a anotação `@Service` registra a classe como bean; o construtor recebe a dependência `TaskRepository`; em `criar`, a regra do título virou `throw new IllegalArgumentException(...)` e o status inicial `PENDENTE` foi definido antes do `save`; em `atualizar`, o `map` do `Optional` (uma habilidade do módulo 3) só executa quando a tarefa existe; e `remover` devolve `false` quando não há o que apagar, sinal que o controller traduz em `404`.' },
    { t: 'p', text: 'Duas decisões deste código mudarão nas próximas aulas, e vale saber por quê agora. A checagem de título será substituída por anotações declarativas no DTO (aula 10), e os casos "não encontrado", hoje sinalizados por `Optional` vazio e retorno `false`, virarão uma exceção própria tratada em um único ponto (aula 11). A versão simples deixa a evolução visível.' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java (interface extraída nesta aula)', code: `package com.javacademy.taskflow.repository;

import java.util.List;
import java.util.Optional;

import com.javacademy.taskflow.model.Task;

public interface TaskRepository {

    List<Task> findAll();

    Optional<Task> findById(Long id);

    Task save(Task task);

    void deleteById(Long id);

    boolean existsById(Long id);
}` },
    { t: 'p', text: 'O `TaskService` depende da **interface**, não da classe concreta. O `InMemoryTaskRepository` da aula anterior passa a declarar `implements TaskRepository` — se os nomes dos seus métodos diferirem dos da interface, ajuste a interface para o que você já tem, porque o contrato é seu. O único método realmente novo é `existsById(Long)`: ele responde se há tarefa com aquele id sem carregar o objeto. Com a abstração no lugar, o módulo 5 troca a implementação por uma versão de banco sem alterar uma linha do service.' },

    { t: 'h2', text: 'Injeção de dependência por construtor, do jeito certo' },
    { t: 'p', text: 'Na aula de IoC você viu que o construtor é a forma recomendada de injeção. Três detalhes fazem diferença na prática e aparecem no código acima: **campo `final`**, **um único construtor** e **nenhuma anotação**. O `final` garante que a dependência seja fixa desde a criação; um único construtor remove qualquer ambiguidade; e, com um único construtor, o Spring o utiliza automaticamente — o `@Autowired` é dispensável, exatamente como você aprendeu na aula 2.' },
    { t: 'p', text: 'O controller refatorado fica assim. Repare que a palavra `InMemoryTaskRepository` desapareceu da classe: ele agora conhece apenas o serviço.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java (versão com injeção por construtor e delegação)', code: `package com.javacademy.taskflow.controller;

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

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<Task> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Task> criar(@RequestBody Task task) {
        Task criada = service.criar(task);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> atualizar(@PathVariable Long id, @RequestBody Task task) {
        return service.atualizar(id, task)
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
    { t: 'p', text: 'Nas linhas `private final TaskService service;` e o construtor logo abaixo, a dependência chega pronta e imutável. Em `criar`, a única tarefa do método é chamar `service.criar(task)` e escolher o status `201` — a regra do título saiu daqui. Em `buscarPorId` e `atualizar`, a expressão encadeada `.map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build())` traduz um `Optional` vazio em `404`, trabalho legítimo de HTTP.' },
    { t: 'table', headers: ['Forma de injeção', 'Como fica a dependência', 'Problema'], rows: [
      ['Por construtor (recomendada)', 'Campo final, entregue na criação, fixa para sempre', 'Nenhum: exige apenas um construtor público'],
      ['Por setter', 'Campo mutável, atribuído depois da criação', 'Pode ser trocada depois de pronto, deixando o objeto inconsistente'],
      ['Por campo (@Autowired)', 'Campo oculto, preenchido por reflexão', 'Impede o final, esconde o que a classe precisa e só funciona com o container'],
    ] },

    { t: 'h2', text: 'Controller fino, service no centro' },
    { t: 'p', text: 'O princípio que guia a refactor é conhecido como **controller fino**: o controller é a fronteira HTTP da aplicação, e tudo o que não for tradução de requisição em chamada (ou de resultado em status) deve estar em outra parte.' },
    { t: 'ul', items: [
      '**Pode** mapear rotas, ler `@PathVariable` e `@RequestBody`, delegar ao service e escolher o status da resposta.',
      '**Não pode** validar regras de negócio, acessar o `Map` do repositório diretamente ou decidir transições de status.',
      '**Não pode** montar `new` de dependências: quem cria objetos é o container, pelo construtor.',
      '**Deve** ser pequeno o bastante para ser lido de cima a baixo em poucos segundos.',
    ] },
    { t: 'note', kind: 'info', title: 'Por que não é "controller gordo, service fino"', text: 'Se a regra de negócio mora no controller, ela fica presa ao HTTP: não reaproveita em outro endpoint, em lote ou em teste. Se mora no service, qualquer fronteira futura (uma fila, um job, outro endpoint) usa a mesma regra sem duplicar.' },

    { t: 'h2', text: 'Testando o service sem subir o Spring' },
    { t: 'p', text: 'Agora o ganho fica concreto. Como `TaskService` recebe `TaskRepository` pelo construtor, um teste JUnit consegue instanciá-lo passando um mock — exatamente a técnica de `mock()`, `when().thenReturn()` e `verify()` que você praticou no módulo 3. Nenhum servidor, nenhuma porta, nenhum contexto do Spring.' },
    { t: 'code', lang: 'java', caption: 'TaskServiceTest.java', code: `package com.javacademy.taskflow.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;

class TaskServiceTest {

    private TaskRepository repository;
    private TaskService service;

    @BeforeEach
    void setUp() {
        repository = mock(TaskRepository.class);
        service = new TaskService(repository);
    }

    @Test
    void criarDeveDefinirStatusPendente() {
        Task tarefa = new Task();
        tarefa.setTitle("Escrever relatorio da reuniao");
        when(repository.save(any(Task.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        Task criada = service.criar(tarefa);

        assertEquals(TaskStatus.PENDENTE, criada.getStatus());
        verify(repository).save(tarefa);
    }

    @Test
    void criarDeveRecusarTituloEmBranco() {
        Task tarefa = new Task();
        tarefa.setTitle("   ");

        assertThrows(IllegalArgumentException.class, () -> service.criar(tarefa));
        verify(repository, never()).save(any(Task.class));
    }

    @Test
    void buscarPorIdDevolveVazioQuandoNaoExiste() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertEquals(Optional.empty(), service.buscarPorId(99L));
    }
}` },
    { t: 'p', text: 'A linha `repository = mock(TaskRepository.class)` cria um dublê do repositório, e `service = new TaskService(repository)` injeta esse dublê pelo construtor — sem anotação, sem container. Em `criarDeveDefinirStatusPendente`, o bloco `when(repository.save(...)).thenAnswer(invocation -> invocation.getArgument(0))` faz o mock devolver a própria tarefa recebida, porque o `save` real devolve a tarefa com id. Em `criarDeveRecusarTituloEmBranco`, `verify(repository, never()).save(...)` garante que a regra falhou **antes** de tocar o repositório.' },
    { t: 'note', kind: 'tip', title: 'O que este teste prova', text: 'Repare que nenhum importa classe do Spring nem usa `@SpringBootTest`. Os três testes rodam em milissegundos porque a única coisa que importa aqui é a lógica do `TaskService` — e essa é a prova de que a extração para a camada de serviço valeu a pena.' },
  ],

  commonMistakes: [
    { title: 'Esconder regra de negócio no controller', text: 'Quando a checagem de título fica dentro do método `criar`, ela só é exercitada por meio de uma requisição HTTP e tende a ser repetida no PUT. Mova a regra para o service: o controller deve receber, delegar e responder — nada além disso.' },
    { title: 'Instanciar dependências com new dentro das classes', text: 'Se o `TaskService` criar seu próprio `new InMemoryTaskRepository()`, você perde a troca de implementação do módulo 5 e não consegue injetar um mock no teste. Deixe o container entregar a dependência pelo construtor.' },
    { title: 'Devolver ResponseEntity dos métodos do service', text: 'Tipos de HTTP como `ResponseEntity` e `HttpStatus` pertencem ao controller. No momento em que o service os devolve, a regra de negócio fica presa ao transporte e passa a exigir uma requisição HTTP até mesmo em teste unitário.' },
    { title: 'Esquecer o campo final nas dependências', text: 'Sem `final`, alguém pode reatribuir `service` ou `repository` depois da criação do objeto, deixando o estado da camada mutável e surpreendente. O `final` documenta que a dependência é fixa desde o construtor.' },
    { title: 'Testar o service subindo o servidor', text: 'Escrever um teste de regra de negócio montando `POST /api/tasks` e inspecionando a resposta transforma um teste de milissegundos em um teste de segundos, acoplado ao HTTP. Com o mock injetado pelo construtor, a mesma regra é verificada isoladamente.' },
  ],

  bestPractices: [
    { title: 'Manter o controller fino por princípio, não por gosto', text: 'Um controller saudável tem métodos curtos: converte parâmetros, chama um ou dois métodos do service e escolhe o status HTTP. Se um método do controller passar de uma dúzia de linhas, provavelmente ali existe regra que deve subir para o service.' },
    { title: 'Declarar dependências como final com um único construtor', text: 'Essa combinação dispensa `@Autowired`, garante imutabilidade e faz a assinatura da classe ler como a lista do que ela precisa. Com uma única forma de construir a instância, um teste nunca erra a ordem dos argumentos.' },
    { title: 'Nomear métodos do service como verbos de negócio', text: 'Use `criar`, `listar`, `buscarPorId`, `atualizar` e `remover` — os mesmos verbos que aparecem na conversa com o time de produto. Nomes como `processarRequisicao` revelam que a camada errada está sendo implementada.' },
    { title: 'Cobrir a regra de negócio com teste unitário logo de primeira', text: 'Assim que um método de regra novo nascer no service, escreva o teste com mock injetado pelo construtor, como no `TaskServiceTest` desta aula. Regra sem teste volta a quebrar silenciosamente na primeira refatoração.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo em um minuto:' },
    { t: 'ul', items: [
      'O controller cuida do HTTP, o service das regras de negócio e o repository do armazenamento — cada camada muda por um motivo diferente.',
      '`TaskService`, anotado com `@Service`, concentra `criar`, `listar`, `buscarPorId`, `atualizar` e `remover`.',
      'A regra "título obrigatório" e o status inicial `PENDENTE` saíram do controller e passaram a morar no service.',
      'Injeção por construtor significa campo `final` + único construtor; nesse cenário, `@Autowired` é dispensável.',
      'O service depende da interface `TaskRepository`, não da implementação em memória.',
      'O controller fino delega e traduz resultados: `Optional` vazio vira 404, `true` vira 204.',
      'O `TaskServiceTest` instancia o service com um mock do repositório e testa as regras sem Spring e sem servidor.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte, a entidade `Task` deixa de transitar livremente entre as camadas na fronteira da API: entram os DTOs `TaskRequest` e `TaskResponse`, com o que muda no controller e o porquê de cada mudança.' },
  ],

  exercises: [
    {
      id: 'm4l08e1',
      type: 'mc',
      question: 'Em uma API organizada em camadas, onde deve viver a regra "o título da tarefa não pode ser vazio"?',
      options: [
        'No método do controller que recebe o JSON da requisição',
        'Na camada de serviço, no TaskService',
        'Dentro do InMemoryTaskRepository, no momento de salvar',
        'No enum TaskStatus, junto com os valores possíveis',
      ],
      answer: 1,
      explanation: 'A regra é de negócio, e o **service** é a camada responsável por elas. O controller só traduz HTTP, o repository apenas guarda dados (não decide o que é uma tarefa válida) e o enum é uma enumeração de valores, sem lógica de validação. Colocar a regra no service permite testá-la com JUnit e reaproveitá-la em qualquer fronteira.',
    },
    {
      id: 'm4l08e2',
      type: 'tf',
      question: 'Em uma classe Spring com um único construtor, a anotação @Autowired no construtor é obrigatória para que a injeção de dependência funcione.',
      answer: false,
      explanation: 'Desde o Spring 4.3, quando a classe tem **um único construtor**, o container o utiliza automaticamente — a anotação é dispensável. `@Autowired` só continua obrigatório quando existem dois ou mais construtores e o Spring precisa saber qual deles usar. Acrescentar a anotação sem necessário apenas polui o código.',
    },
    {
      id: 'm4l08e3',
      type: 'code',
      question: 'Analise a classe abaixo e diga qual afirmação está correta sobre ela.',
      code: `@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> listar() {
        return repository.findAll();
    }
}`,
      lang: 'java',
      options: [
        'O campo repository poderia perder o modificador final sem nenhuma consequência para a classe',
        'A dependência é entregue pelo Spring pelo construtor e fica fixa desde a criação do objeto',
        'É obrigatório escrever @Autowired antes do construtor para ele ser reconhecido',
        'O Spring criaria uma nova instância de TaskRepository a cada chamada de listar()',
      ],
      answer: 1,
      explanation: 'O `final` no campo `private final TaskRepository repository` garante que a dependência seja atribuída uma única vez, no construtor, e nunca mais mude — essa é a vantagem da injeção por construtor. A alternativa 1 ignora a proteção do `final`; a 2 está errada porque com um único construtor nenhuma anotação é necessária; a 4 erra porque beans do Spring têm escopo singleton por padrão, então uma única instância do repositório é compartilhada.',
    },
    {
      id: 'm4l08e4',
      type: 'short',
      question: 'Por que a injeção de dependência por construtor melhora a testabilidade de um service? Responda em uma ou duas frases.',
      keywords: [
        ['construtor'],
        ['mock', 'mockito', 'instancia', 'instância', 'passa', 'cria'],
        ['teste', 'testavel', 'testável', 'isolado', 'sem spring'],
      ],
      answerText: 'Porque o construtor permite instanciar o service passando diretamente um mock do repositório, sem subir o container do Spring — o teste exercita apenas a lógica da classe, de forma isolada e rápida.',
      explanation: 'Com a dependência recebida pelo construtor, o teste controla o que entra: `new TaskService(mock(TaskRepository.class))`. Não há campo privado a contornar nem contexto do Spring a carregar, e por isso o teste roda em milissegundos cobrindo apenas a regra de negócio.',
    },
    {
      id: 'm4l08e5',
      type: 'mc',
      question: 'Qual destes trechos NÃO deveria aparecer dentro dos métodos do TaskService?',
      options: [
        'Uma chamada a repository.findAll() para listar as tarefas',
        'O lançamento de IllegalArgumentException quando o título está em branco',
        'A palavra ResponseEntity na assinatura de um método que devolve o resultado',
        'Uma comparação de status para aplicar uma regra de transição',
      ],
      answer: 2,
      explanation: '`ResponseEntity` é um tipo do Spring MVC: pertence ao HTTP, portanto ao controller. Quando o service devolve esse tipo, a regra de negócio fica acoplada ao transporte e só pode ser exercitada através de uma requisição. As demais opções são legítimas no service: acessar o repositório, lançar exceção de negócio e comparar status são exatamente as funções dessa camada.',
    },
  ],

  challenge: {
    id: 'm4l08c1',
    title: 'Extraindo o service do controller',
    fileName: 'TaskService.java',
    prompt: 'A TaskFlow API tem o TaskController criando, listando, atualizando e removendo tarefas com toda a regra de negócio dentro dos métodos HTTP. Extraia essa lógica para uma classe TaskService anotada com @Service, recebida pelo construtor do controller em um campo final. O service deve expor os métodos listar(), buscarPorId(Long), criar(Task), atualizar(Long, Task) e remover(Long), manter a regra de título obrigatório (lançando IllegalArgumentException quando o título for nulo ou em branco) e definir o status PENDENTE em toda criação. O controller continua respondendo os mesmos códigos de status de antes: 200, 201, 204 e 404. Use a interface TaskRepository como tipo da dependência.',
    starterCode: `package com.javacademy.taskflow.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    // refatore: injete TaskService pelo construtor, em um campo final

    // os metodos listar, buscarPorId, criar, atualizar e remover
    // continuam aqui, mas apenas delegando ao service e escolhendo o status HTTP
}

// crie a classe TaskService no pacote com.javacademy.taskflow.service
// com os cinco metodos pedidos e a regra de titulo obrigatorio`,
    criteria: [
      'Existe a classe TaskService anotada com @Service, no pacote com.javacademy.taskflow.service, com os cinco métodos pedidos',
      'O TaskService recebe TaskRepository pelo construtor, em um campo final, sem nenhuma anotação @Autowired',
      'O TaskController recebe TaskService pelo construtor em campo final e não contém mais a regra de título vazio nem a atribuição de status PENDENTE',
      'O método criar do service lança IllegalArgumentException quando o título é nulo ou só contém espaços em branco',
      'O método criar define TaskStatus.PENDENTE antes de chamar o repositório',
      'Nenhum comando new de repositório ou service aparece dentro de controller ou service',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução concentra as decisões de negócio no service e mantém o controller como tradutor de HTTP. O ponto central é o método `criar`: a regra saiu do endpoint e passou a ser uma exceção de negócio.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java',
        code: `package com.javacademy.taskflow.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.TaskStatus;
import com.javacademy.taskflow.repository.TaskRepository;

@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> listar() {
        return repository.findAll();
    }

    public Optional<Task> buscarPorId(Long id) {
        return repository.findById(id);
    }

    public Task criar(Task task) {
        if (task.getTitle() == null || task.getTitle().isBlank()) {
            throw new IllegalArgumentException("titulo da tarefa e obrigatorio");
        }
        task.setStatus(TaskStatus.PENDENTE);
        return repository.save(task);
    }

    public Optional<Task> atualizar(Long id, Task dados) {
        return repository.findById(id).map(existente -> {
            existente.setTitle(dados.getTitle());
            existente.setDescription(dados.getDescription());
            existente.setPriority(dados.getPriority());
            return repository.save(existente);
        });
    }

    public boolean remover(Long id) {
        if (!repository.existsById(id)) {
            return false;
        }
        repository.deleteById(id);
        return true;
    }
}`,
      },
      { t: 'p', text: 'O controller resultante fica enxuto: cada método apenas chama o service e traduz o resultado. O `Optional` vazio vira `404`, o retorno `true` de `remover` vira `204` e a criação devolve `201` com a tarefa já persistida.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskController.java',
        code: `package com.javacademy.taskflow.controller;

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

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @GetMapping
    public List<Task> listar() {
        return service.listar();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Task> buscarPorId(@PathVariable Long id) {
        return service.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Task> criar(@RequestBody Task task) {
        Task criada = service.criar(task);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Task> atualizar(@PathVariable Long id, @RequestBody Task task) {
        return service.atualizar(id, task)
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
}`,
      },
    ],
  },
}
