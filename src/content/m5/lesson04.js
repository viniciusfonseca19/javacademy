export default {
  id: 'm5l04',
  moduleId: 'm5',
  number: 4,
  title: 'Repositories e JpaRepository',
  durationMinutes: 36,

  objectives: [
    'Explicar o padrão repository e o papel do Spring Data na geração das implementações',
    'Declarar a interface TaskRepository estendendo JpaRepository<Task, Long>',
    'Usar os métodos herdados de CRUD escolhendo o retorno adequado para cada caso',
    'Distinguir a inserção da atualização no save() pela presença do id',
    'Substituir o InMemoryTaskRepository pelo TaskRepository sem alterar controller nem endpoints',
  ],

  prerequisites: [
    'Ter concluído a aula "ORM, JPA e Hibernate: criando entidades"',
    'Ter concluído a aula "Services e injeção de dependência por construtor" do módulo 4',
    'Entender Optional, visto na aula "Optional: tratando valores ausentes"',
    'Conhecer a arquitetura em camadas da aula "Organização em camadas e arquitetura da TaskFlow API"',
  ],

  intro: [
    { t: 'p', text: 'No módulo 4 você criou uma fronteira entre a regra de negócio e a forma de guardar dados: o `TaskService` conversava com o `InMemoryTaskRepository`, que escondia um `Map` por baixo. Essa fronteira tem nome — é o **padrão repository** —, e o módulo 5 apenas troca a implementação de baixo, mantendo o contrato em pé.' },
    { t: 'p', text: 'A novidade é o quanto de código você **não** vai escrever. Uma interface de duas linhas, estendendo `JpaRepository<Task, Long>`, recebe do Spring Data todos os métodos de CRUD já implementados: `save`, `findById`, `findAll`, `count`, `deleteById`. Na inicialização, o Spring gera a implementação que monta SQL para cada operação, usando o Hibernate que você conheceu na aula anterior.' },
    { t: 'p', text: 'Nesta aula você vê o que o Spring Data cria por baixo, pratica os métodos herdados (inclusive a diferença entre inserir e atualizar no `save`), refaz o `TaskService` para receber o novo repositório e confirma o ponto central do módulo: **controller, service e endpoints não mudam** — só o adaptador de persistência.' },
    { t: 'note', kind: 'tip', title: 'O que mudou e por quê', text: 'Do módulo 4 para cá, a única substituição é o repositório: `InMemoryTaskRepository` (memória, dados morrem com o processo) vira `TaskRepository` (implementação gerada pelo Spring Data, dados sobrevivem no PostgreSQL). O motivo é a persistência; o contrato que o service usa é o mesmo.' },
  ],

  theory: [
    { t: 'h2', text: 'O padrão repository' },
    { t: 'p', text: 'O **repository** é um objeto que abstrai a fonte de dados: ele expõe operações de leitura e escrita em termos do domínio (`listar`, `salvar`, `buscar por id`) e esconde **como** os dados são guardados. Quem consome o repository — no nosso caso, o `TaskService` — não sabe nem que existe um banco: se trocarmos a implementação por um arquivo, por uma API externa ou por um mock de teste, o service nem percebe.' },
    { t: 'p', text: 'O módulo 4 já fez exatamente isso: `TaskService` recebia uma dependência pelo construtor e o `InMemoryTaskRepository` satisfazia o contrato com um `Map`. O que muda agora é a implementação: em vez de mapa em memória, o Spring Data entrega um objeto que persiste no PostgreSQL — e os dados passam a sobreviver ao processo, que é a motivação inteira deste módulo.' },

    { t: 'h2', text: 'TaskRepository: uma interface, uma implementação que você não escreve' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TaskRepository extends JpaRepository<Task, Long> {
}` },
    { t: 'p', text: 'Leia a interface linha a linha: ela não tem corpo, só herança. `JpaRepository<Task, Long>` recebe dois parâmetros, **nesta ordem**: o tipo da entidade (`Task`) e o tipo da chave primária (`Long`). O `@Repository` marca a interface como parte da camada de persistência — o Spring a registra junto com os demais beans, do mesmo jeito que `@Service` e `@RestController` fazem com as suas camadas.' },
    { t: 'p', text: 'O que acontece na inicialização é o milagre central do Spring Data: o framework **varre o projeto por interfaces que estendem `JpaRepository`**, cria uma implementação em tempo de execução (um proxy gerado dinamicamente) e a registra no container como qualquer outro bean. Você nunca escreve, compila ou lê essa classe — ela existe apenas na memória, montando SQL para cada método chamado.' },
    { t: 'table', headers: ['Método herdado', 'O que o Spring Data executa no banco'], rows: [
      ['`save(tarefa)`', 'INSERT se o id for nulo; UPDATE se o id já existir'],
      ['`findById(id)`', 'SELECT com filtro de id, devolvendo `Optional<Task>`'],
      ['`findAll()`', 'SELECT sem filtro, devolvendo `List<Task>`'],
      ['`count()`', 'COUNT(*), devolvendo a quantidade de linhas'],
      ['`existsById(id)`', 'SELECT que responde apenas se a linha existe (boolean)'],
      ['`deleteById(id)`', 'DELETE com filtro de id'],
    ] },
    { t: 'p', text: 'A tabela acima é a tradução do que você fez à mão na primeira aula deste módulo: os mesmos `SELECT`, `INSERT`, `UPDATE` e `DELETE`, agora escritos uma vez e reutilizados por toda a aplicação. Consultas com filtro próprio (por status, por título) são o assunto da aula seguinte.' },

    { t: 'h2', text: 'Os métodos herdados na prática' },
    { t: 'p', text: 'O caso que merece atenção é o `findById`: ele devolve **`Optional<Task>`**, e não a tarefa nem `null`. A razão é a mesma que você estudou no módulo 3 — o id pode não existir, e `Optional` obriga o chamador a decidir o que fazer com a ausência. O restante dos retornos segue a lógica: uma coleção para `findAll`, um `long` para `count`, um `boolean` para `existsById`.' },
    { t: 'code', lang: 'java', caption: 'Uso dos métodos herdados (fragmento)', code: `Optional<Task> talvez = taskRepository.findById(1L);
Task tarefa = talvez.orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada"));

List<Task> todas = taskRepository.findAll();
long total = taskRepository.count();
boolean existe = taskRepository.existsById(1L);` },
    { t: 'p', text: 'Acompanhe as linhas: `findById(1L)` devolve um `Optional`, e `orElseThrow` transforma a ausência em exceção com mensagem — a mesma técnica do serviço do módulo 4; `findAll()` devolve a lista completa, pronta para o controller serializar em JSON; `count()` e `existsById(1L)` permitem responder perguntas baratas sem carregar as tarefas para a memória. O argumento `1L` é um `Long` literal: a chave primária é numérica porque a coluna é `BIGINT`.' },

    { t: 'h2', text: 'save: inserir ou atualizar' },
    { t: 'p', text: 'O `save` é o método mais usado e o que mais confunde no começo, porque ele é **um só para duas operações**. A distinção é o `id`: se o objeto ainda não tem id (valor nulo), o Spring monta um INSERT; se o id já existe, monta um UPDATE das colunas alteradas.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento dos dois usos do save)', code: `Task nova = new Task("Estudar repositories", null, TaskStatus.PENDENTE, Priority.MEDIA);
Task salva = taskRepository.save(nova);
System.out.println(salva.getId());

salva.setStatus(TaskStatus.CONCLUIDA);
taskRepository.save(salva);` },
    { t: 'p', text: 'Na primeira chamada, `new Task(...)` nasce sem `id`, então `save` executa o INSERT e **devolve o objeto com o id preenchido** pelo banco — por isso a linha seguinte pode imprimi-lo. Na segunda, o mesmo objeto já tem id: `save` detecta isso e gera um UPDATE apenas das colunas mudadas (neste caso, `status`). Repare que a segunda chamada é necessária: alterar o objeto em memória sem chamar `save` não escreve nada no banco.' },

    { t: 'h2', text: 'O que mudou na TaskFlow: apenas o adaptador' },
    { t: 'p', text: 'Chegou a hora de religar as peças. O `TaskController` continua apontando para o `TaskService`, que continua expondo `listar()`, busca por id e criação — as assinaturas não mudam. O que muda é o **tipo da dependência** no construtor do service: onde antes entrava o repositório em memória, agora entra o `TaskRepository`, gerado pelo Spring Data. É a prova de que a fronteira do módulo 4 foi bem desenhada.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento)', code: `@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> listar() {
        return taskRepository.findAll();
    }
}` },
    { t: 'p', text: 'Compare com o serviço do módulo 4: o campo `private final` e o construtor receberam um tipo novo, e `listar()` continua devolvendo `List<Task>` — só que agora a lista vem do PostgreSQL, e continua de pé depois de reiniciar a aplicação. O `InMemoryTaskRepository` sai do projeto (você pode mantê-lo apenas como referência histórica ou como dublê em testes isolados), e nenhuma linha do `TaskController` precisa ser reescrita: ele nem sabe que a troca aconteceu.' },

    { t: 'h2', text: 'Id gerado pelo banco e transações' },
    { t: 'p', text: 'Dois detalhes de comportamento completam o quadro. O `id` vem do banco porque o `@GeneratedValue(strategy = GenerationType.IDENTITY)` aponta para a coluna identidade do PostgreSQL — cada `save` de objeto novo pede um número novo ao banco, sem risco de colisão entre instâncias da aplicação. E cada operação de escrita do repositório roda **dentro de uma transação**: o Spring Data abre e fecha a transação automaticamente nos métodos de CRUD, o que garante que um INSERT não fique pela metade se algo falhar no meio. O aprofundamento — transações de vários passos com `@Transactional` explícito — é o tema da aula "Transações e @Transactional".' },
    { t: 'note', kind: 'info', title: 'Uma transação por método, por enquanto', text: 'A regra que vale até lá: cada chamada ao repositório é atômica por conta própria. Quando uma regra de negócio exigir que **duas** chamadas aconteçam juntas ou nada (por exemplo, criar tarefa e registrar log), será preciso marcar o método do serviço com `@Transactional` — e você verá por quê na aula 9.' },

    { t: 'h2', text: 'O repositório na arquitetura em camadas' },
    { t: 'p', text: 'O `TaskRepository` ocupa a camada mais baixa da arquitetura que você desenhou no módulo 4: abaixo do service, acima do banco. Ele é o único ponto do projeto que conhece JPA; o service conhece regras e o controller conhece HTTP. Uma organização possível dos pacotes, seguindo a mesma lógica de camadas, é esta:' },
    { t: 'code', lang: 'plaintext', caption: 'Estrutura de pacotes da aplicação', code: `com.javacademy.taskflow
|-- TaskFlowApplication
|-- controller   (TaskController)
|-- service      (TaskService)
|-- repository   (TaskRepository)
+-- model        (Task, TaskStatus, Priority)` },
    { t: 'p', text: 'Cada camada depende apenas da de baixo: o `controller` chama o `service`, o `service` chama o `repository` e o `repository` fala com o banco. Se amanhã você quiser trocar o PostgreSQL por outro banco, a alteração fica no repositório e na configuração de conexão — controllers, serviços, DTOs e validações continuam intocados. Manter essa disciplina é o que torna a evolução do projeto barata.' },
  ],

  commonMistakes: [
    { title: 'Inverter os parâmetros do JpaRepository', text: 'A ordem é `JpaRepository<Entidade, TipoDaChave>` — escrever `JpaRepository<Long, Task>` compila a interface, mas quebra na inicialização, quando o Spring tenta interpretar `Long` como entidade. Fixe com o exemplo canônico: `JpaRepository<Task, Long>`.' },
    { title: 'Esperar que findById devolva a tarefa diretamente', text: 'O retorno é `Optional<Task>`, e atribuir a `Task tarefa = taskRepository.findById(1L)` não compila. Trate a ausência com `orElseThrow()` (para quando a inexistência é erro), `orElse(...)` (para um valor padrão) ou `ifPresent(...)` — a decisão é da regra de negócio, e é justamente isso que o `Optional` força você a fazer.' },
    { title: 'Mudar o objeto em memória sem chamar save', text: 'Fazer `tarefa.setStatus(CONCLUIDA)` e não persistir altera apenas a instância daquela execução: no banco, o valor antigo permanece até o próximo reinício. Toda alteração que deve sobreviver precisa passar por um `save` — ou, mais adiante, pela sessão de transação do serviço.' },
    { title: 'Escrever SQL no service porque o método não existe no repository', text: 'Ao faltar uma consulta, a reação clássica é montar `String sql` dentro do serviço, quebrando a fronteira das camadas e reintroduzindo o risco de SQL injection. O caminho correto é criar o método no repositório: derived query (aula 5), `@Query` em JPQL (aula 6). O SQL continua sendo assunto da camada de persistência.' },
    { title: 'Deixar o repositório vazar para o controller', text: 'Se o controller injetar `TaskRepository` diretamente, a regra de negócio passa a morar na camada HTTP e o serviço fica órfão. Mantenha o caminho único: `controller` → `service` → `repository`. O controller só deve conhecer DTOs e o service.' },
  ],

  bestPractices: [
    { title: 'Declare o repositório como interface, nunca como classe', text: 'O Spring Data só gera implementação para interfaces que estendem `JpaRepository`. Criar uma classe `TaskRepository` com métodos próprios reabre o caminho do código manual que este módulo veio eliminar — interface vazia é o ponto de partida correto.' },
    { title: 'Use o tipo da chave primária explicitamente', text: '`Long` para o `id` da `Task` deixa a intenção escrita e garante que os métodos (`findById`, `deleteById`, `existsById`) recebam e devolvam o tipo certo. Misturar `long` e `Long` em assinaturas de repository gera confusão de sobrecarga e de nulos.' },
    { title: 'Trate o Optional na camada de serviço', text: 'Converta a ausência em exceção de domínio ou em valor padrão dentro do `TaskService`, para que o controller receba um objeto pronto. Devolver `Optional` até a camada HTTP empurra a decisão para o lugar errado e polui os DTOs.' },
    { title: 'Conte o que mudou em cada evolução do projeto', text: 'Ao integrar uma nova tecnologia, escreva em uma linha o que foi substituído e por quê (aqui: repositório em memória por JPA, por causa da durabilidade). Essa anotação vale mais que qualquer comentário de código na hora de revisar o projeto ou explicá-lo a outra pessoa.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O **padrão repository** esconde a fonte de dados atrás de uma interface: o service não sabe se há mapa, arquivo ou banco por baixo.',
      '`TaskRepository extends JpaRepository<Task, Long>` recebe, nessa ordem, a entidade e o tipo da chave primária.',
      'O Spring Data **gera a implementação na inicialização**: você escreve interface, não classe.',
      'Métodos herdados: `save`, `findById` (devolve `Optional`), `findAll`, `count`, `existsById` e `deleteById`.',
      '`save` insere quando o `id` é nulo e atualiza quando o `id` já existe — e devolve o objeto com o id preenchido.',
      'O `TaskService` mudou só no tipo do construtor: `InMemoryTaskRepository` saiu, `TaskRepository` entrou; controller e endpoints continuam iguais.',
      'O `id` é gerado pela coluna identidade do PostgreSQL e cada escrita roda em transação automática (assunto completo na aula 9).',
      'O repositório fica na base da arquitetura em camadas: é a única camada que conhece JPA.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você aprende a gramática das derived queries: escrever `findByStatus` na interface e receber um SELECT pronto, com filtros, ordenação e contagem sem digitar uma linha de SQL.' },
  ],

  exercises: [
    {
      id: 'm5l04e1',
      type: 'mc',
      question: 'Qual declaração cria corretamente um repositório JPA para a entidade Task, com chave primária do tipo Long?',
      options: [
        'interface TaskRepository extends JpaRepository<Long, Task>',
        'interface TaskRepository extends JpaRepository<Task, Long>',
        'class TaskRepository implements JpaRepository<Task, Long>',
        'abstract class TaskRepository extends JpaRepository<Task, Long>',
      ],
      answer: 1,
      explanation: 'O `JpaRepository` recebe primeiro a **entidade** e depois o **tipo da chave** (`<Task, Long>`), o que derruba a alternativa 1 com os parâmetros invertidos. O Spring Data só gera implementação para **interfaces** que estendem a interface — classe `class ... implements` e `abstract class ... extends` não são o contrato esperado, por isso as alternativas 3 e 4 falham na inicialização.',
    },
    {
      id: 'm5l04e2',
      type: 'code',
      question: 'Um colega escreveu a linha abaixo em um serviço. O que acontece ao compilar o projeto?',
      code: `Task tarefa = taskRepository.findById(1L);`,
      lang: 'java',
      options: [
        'Compila normalmente: findById devolve a tarefa ou null',
        'Não compila: findById devolve Optional<Task>, não Task',
        'Compila, mas lança exceção em tempo de execução se o id não existir',
        'Não compila porque 1L não é compatível com o tipo Long',
      ],
      answer: 1,
      explanation: 'O retorno de `findById` é `Optional<Task>`, então atribuir diretamente a `Task` é erro de **compilação** — o compilador Java não converte `Optional` em `Task`. A forma correta é `taskRepository.findById(1L).orElseThrow()` (ou `orElse` com valor padrão). Não há problema com `1L`: o literal numérico é `long` e é autoboxado para `Long`, o tipo aceito pelo método.',
    },
    {
      id: 'm5l04e3',
      type: 'tf',
      question: 'Chamar save(tarefa) em uma tarefa que já possui id gerado pelo banco resulta em um UPDATE, e não em uma nova linha.',
      answer: true,
      explanation: 'O `save` decide pela presença do `id`: com id nulo ele monta um INSERT; com id preenchido, ele gera um UPDATE das colunas alteradas daquela linha. É o que permite usar o mesmo método para criar e para modificar — desde que a alteração passe por ele, senão nada é gravado.',
    },
    {
      id: 'm5l04e4',
      type: 'short',
      question: 'Explique por que o TaskController do módulo 4 não precisou de nenhuma alteração quando o repositório passou a usar PostgreSQL.',
      keywords: [
        ['controller', 'camada', 'http', 'endpoint', 'requisicao', 'requisição'],
        ['service', 'assinatura', 'mesmo', 'igual', 'regra', 'negocio', 'negócio'],
        ['repositorio', 'repositório', 'implementacao', 'implementação', 'troca', 'substitui', 'persistencia', 'persistência'],
      ],
      answerText: 'O controller conversa apenas com o TaskService, que continua expondo os mesmos métodos com as mesmas assinaturas; quem mudou foi a implementação por baixo, do mapa em memória para o repositório JPA, sem tocar no contrato entre as camadas.',
      explanation: 'A arquitetura em camadas do módulo 4 isolou cada responsabilidade atrás de uma interface: o controller depende do service, não do repositório. Como o service manteve método por método, o endpoint `/api/tasks` seguiu funcionando sem uma única linha reescrita — exatamente o ganho que o padrão repository promete, e a razão de separarmos camadas desde o início.',
    },
    {
      id: 'm5l04e5',
      type: 'mc',
      question: 'O que o Spring Data faz na inicialização quando encontra uma interface que estende JpaRepository?',
      options: [
        'Gera uma implementação em tempo de execução, capaz de montar o SQL de cada método herdado',
        'Exige que você escreva a implementação dos métodos antes de subir a aplicação',
        'Cria automaticamente um endpoint REST para cada método da interface',
        'Converte a interface em uma entidade persistida no banco',
      ],
      answer: 0,
      explanation: 'O Spring Data **varre o projeto**, cria uma classe implementadora dinamicamente (um proxy) e a registra no container — por isso sua interface pode ficar vazia e mesmo assim `findAll()` funcionar (alternativa 2 está errada). Nenhum endpoint nasce daí (alternativa 3: isso é papel do `@RestController`) e interface não vira entidade (alternativa 4: quem marca entidade é `@Entity`).',
    },
  ],

  challenge: {
    id: 'm5l04c1',
    title: 'TaskService adaptado ao repositório JPA',
    fileName: 'TaskService.java',
    prompt: 'O `InMemoryTaskRepository` foi removido do projeto TaskFlow e substituído pela interface `TaskRepository`, que estende `JpaRepository<Task, Long>`. Reescreva a classe `TaskService` (pacote `com.javacademy.taskflow`) para que ela receba `TaskRepository` pelo construtor — injeção de dependência por construtor, com o campo `private final` e a classe anotada com `@Service` — e implemente cinco operações usando **apenas** métodos do JpaRepository: `listar()` devolvendo `List<Task>`, `buscarPorId(Long id)` devolvendo `Task` e lançando `NoSuchElementException` com mensagem quando o `Optional` estiver vazio, `criar(Task task)` persistindo com `save`, `atualizarStatus(Long id, TaskStatus novoStatus)` buscando, alterando o status e salvando de volta, e `remover(Long id)` chamando `deleteById`. Não escreva SQL, JPQL nem use `Connection` em lugar nenhum.',
    starterCode: `package com.javacademy.taskflow;

import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.stereotype.Service;

@Service
public class TaskService {

    // declare o campo final do tipo TaskRepository

    // construtor que recebe o repositório

    public List<Task> listar() {
        return null; // substitua pelo findAll do repositório
    }

    public Task buscarPorId(Long id) {
        return null; // trate o Optional com orElseThrow
    }

    public Task criar(Task task) {
        return null; // persista com save
    }

    public Task atualizarStatus(Long id, TaskStatus novoStatus) {
        return null; // busque, altere o status e salve
    }

    public void remover(Long id) {
        // remova com deleteById
    }
}`,
    criteria: [
      'O campo de dependência é private final e do tipo TaskRepository, recebido pelo construtor',
      'A classe mantém a anotação @Service e não cria nenhuma instância de repositório com new',
      'listar() devolve diretamente o findAll do repositório, sem montar coleção manual',
      'buscarPorId usa findById com orElseThrow, lançando NoSuchElementException quando o Optional está vazio',
      'atualizarStatus busca por id, chama setStatus com o novo valor e persiste com save',
      'remover chama deleteById e nenhum método da classe contém SQL, JPQL ou uso de Connection',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, o serviço completo. Repare que cada método é uma linha de delegação ao repositório, com a única exceção do `buscarPorId`, que traduz a ausência em exceção — a regra de negócio mora aqui, a persistência mora lá embaixo.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java',
        code: `package com.javacademy.taskflow;

import java.util.List;
import java.util.NoSuchElementException;
import org.springframework.stereotype.Service;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> listar() {
        return taskRepository.findAll();
    }

    public Task buscarPorId(Long id) {
        return taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));
    }

    public Task criar(Task task) {
        return taskRepository.save(task);
    }

    public Task atualizarStatus(Long id, TaskStatus novoStatus) {
        Task task = buscarPorId(id);
        task.setStatus(novoStatus);
        return taskRepository.save(task);
    }

    public void remover(Long id) {
        taskRepository.deleteById(id);
    }
}`,
      },
      { t: 'p', text: 'Três detalhes valem conferir na sua versão: o construtor é o **único** ponto de entrada da dependência (nada de `new TaskRepository`), o `atualizarStatus` reaproveita `buscarPorId` em vez de duplicar o tratamento do `Optional`, e o `save` final é obrigatório — sem ele, a mudança de status morreria na memória daquela execução.' },
    ],
  },
}
