export default {
  id: 'm5l09',
  moduleId: 'm5',
  number: 9,
  title: 'Transações e @Transactional',
  durationMinutes: 36,

  objectives: [
    'Explicar o que uma transação garante no banco usando o exemplo de uma operação da TaskFlow',
    'Definir a fronteira de transação com @Transactional no service correto',
    'Prever quando uma exceção provoca rollback e como ajustar isso com rollbackFor',
    'Aplicar readOnly = true em métodos de consulta',
    'Identificar armadilhas de proxy do @Transactional e testar o comportamento de rollback',
  ],

  prerequisites: [
    'Ter concluído a aula "Services e injeção de dependência por construtor" do módulo 4',
    'Ter concluído a aula "Relacionamentos: @ManyToOne e @OneToMany"',
    'Ter concluído a aula "ORM, JPA e Hibernate: criando entidades"',
    'Ter concluído a aula "Exceções: try, catch, finally, throw e throws" do módulo 3',
  ],

  intro: [
    { t: 'p', text: 'Você já tem entidades, relacionamentos e repositório. Falta a peça que impede o banco de ficar pela metade: a **transação**. Imagine o fluxo de encerrar uma tarefa na TaskFlow — o serviço muda o `status` para `CONCLUIDA` e registra um comentário de encerramento. Se a primeira escrita der certo e a segunda falhar (constraint, banco caindo, bug), o que fica salvo? Sem transação: a tarefa encerrada **sem** o comentário, meio caminho feito. Com transação: nada fica salvo, o rollback desfaz a primeira escrita junto.' },
    { t: 'p', text: 'É esse o contrato da **atomicidade**, um dos pilares do ACID: ou tudo de uma operação de negócio vira persistente, ou nada vira. O Spring implementa o conceito com uma anotação — `@Transactional` — que na prática é uma das mais usadas (e mais mal usadas) do ecossistema. Ela mora em uma camada específica, obedece regras de exceção surpreendentes e depende de um mecanismo de proxy que explica por que "às vezes ela não funciona".' },
    { t: 'p', text: 'Nesta aula você vai entender por que transações existem (com o exemplo acima), onde declarar `@Transactional` — e onde **nunca** declarar —, as regras de rollback para exceções checadas e não checadas, o papel do `readOnly`, o que acontece de fato no commit e no rollback, e as armadilhas práticas (autoinvocação, métodos `private`, classes `final`). Ao final, você consegue escrever um teste que força uma exceção e verifica que nada foi persistido.' },
    { t: 'note', kind: 'info', title: 'O que já sustenta isso', text: 'As entidades e o repositório das aulas 3 a 8 são executadas **dentro** de uma transação desde sempre — o Spring Data abre uma implicitamente para cada método de repositório. Esta aula explicita o mecanismo e mostra por que, a partir de agora, a fronteira certa da transação sobe para o service.' },
  ],

  theory: [
    { t: 'h2', text: 'Por que transações: ACID e o exemplo da TaskFlow' },
    { t: 'p', text: 'Banco relacional promete quatro propriedades conhecidas pela sigla **ACID**: **atomicidade** (tudo ou nada), **consistência** (o banco sai válido, com restrições respeitadas), **isolamento** (transações concorrentes não enxergam meio-trabalho uma da outra) e **durabilidade** (o que confirmou, sobrevive a queda). A que você usa no dia a dia é a atomicidade — ela é a defesa contra estado meio-feito.' },
    { t: 'p', text: 'Na TaskFlow, quase toda regra de negócio escreve **mais de uma vez**: encerrar tarefa muda `status` e insere comentário; transferir prioridade atualiza tarefa e cria evento de auditoria; remover projeto apaga tarefas e desvincula tags. Em todos os casos, o perigo é o mesmo — falhar no meio. Com duas escritas fora de transação, o banco confirma a primeira no instante em que ela acontece; a falha na segunda deixa o sistema em estado que nenhuma regra de negócio permite.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento: operação atômica)', code: `    @Transactional
    public void concluirComComentario(Long taskId, String texto) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + taskId));

        task.setStatus(TaskStatus.CONCLUIDA);
        taskRepository.save(task);

        Comment comment = new Comment(texto);
        task.addComment(comment);
        commentRepository.save(comment);
    }` },
    { t: 'p', text: 'Leia o método como uma unidade: `@Transactional` na primeira linha abre a transação; as três operações seguintes (`findById`, `save` da tarefa, `save` do comentário) executam dentro dela; e o método **completo** é a fronteira — quando ele termina, o Spring confirma (commit). Se qualquer linha lançar exceção antes do fim, o Spring desfaz **tudo** (rollback): o `status` volta a `PENDENTE` e o comentário nem chega a existir. A atomicidade está no método inteiro, não nas linhas isoladas.' },
    { t: 'note', kind: 'tip', title: 'Transação não é lock mágico', text: 'Abrir transação **não** impede outro usuário de editar a mesma tarefa ao mesmo tempo — isso é isolamento e concorrência, assunto de nível avançado. O `@Transactional` garante aqui o essencial: que a sua operação de negócio seja **atômica** na frente do próprio banco.' },

    { t: 'h2', text: 'A fronteira da transação: @Transactional no service' },
    { t: 'p', text: 'A regra de ouro: **a transação começa e termina na camada de serviço**. O service é quem conhece a operação de negócio completa ("encerrar tarefa" = duas escritas); o controller só recebe e devolve HTTP, e o repositório é execução mecânica. Colocar `@Transactional` em um lugar errado é o erro mais comum do tema:' },
    { t: 'table', headers: ['Camada', 'Colocar @Transactional?', 'Por quê'], rows: [
      ['`TaskController`', 'Nunca', 'Transação duraria só a resposta HTTP, prendendo conexão durante serialização e tratamento de erro sem necessidade'],
      ['`TaskService`', 'Sim — este é o lugar', 'A operação de negócio completa mora aqui, e o proxy do Spring intercepta a chamada externa ao método'],
      ['`TaskRepository`', 'Não é preciso', 'O Spring Data já envolve cada método de repositório em transação própria quando não existe uma ativa'],
    ] },
    { t: 'p', text: 'Há um detalhe de mecanismo que explica o "por quê" do service: o `@Transactional` é interpretado por um **proxy** — um objeto intermediário que o Spring cria ao redor da sua classe. Quem chama `service.concluirComComentario(...)` está, na verdade, chamando o proxy, que abre a transação, chama o método real e decide commit ou rollback ao final. Esse proxy é invisível, mas é a razão de várias armadilhas que aparecem na última seção.' },
    { t: 'p', text: 'Por baixo, quem controla o begin/commit/rollback é o **`TransactionManager`** do contexto (no caso da JPA, o `JpaTransactionManager`): ele abre a transação no `EntityManager`, e no commit envia o que está pendente ao banco. Você não instancia esse objeto — o Spring Boot o configura sozinho quando a dependência `spring-boot-starter-data-jpa` está no projeto.' },
    { t: 'note', kind: 'warn', title: 'Uma transação, uma conexão', text: 'Enquanto uma transação está aberta, a conexão com o banco fica reservada para ela. Métodos de service com `@Transactional` devem ser **curtos** — fazer chamada HTTP externa, processar arquivo ou dormir dentro deles segura conexão do pool e derruba o desempenho da aplicação inteira.' },

    { t: 'h2', text: 'Regras de rollback: unchecked por padrão, checked sob demanda' },
    { t: 'p', text: 'Aqui mora a surpresa que derruba muita gente: **o Spring não desfaz tudo para qualquer exceção**. O padrão é desfazer para exceções não checadas (`RuntimeException` e suas filhas) e para `Error`; para as **checadas** (`IOException`, `ParseException` e companhia), ele **confirma mesmo assim** — a transação é encerrada normalmente. A lógica é histórica: exceção checada costuma ser falha de ambiente que o método declarou tratar, não motivo para abortar o negócio.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento: ajustando rollbackFor)', code: `    @Transactional(rollbackFor = IntegracaoExternaException.class)
    public void sincronizarComExterno(Long taskId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + taskId));

        task.setStatus(TaskStatus.EM_ANDAMENTO);
        taskRepository.save(task);          // escrita 1

        integracao.enviar(task);            // pode lancar IntegracaoExternaException (checked)
    }` },
    { t: 'p', text: 'No exemplo, `IntegracaoExternaException` é **checada** (herda de `Exception`): sem o `rollbackFor`, se ela subisse pelo método, a primeira escrita já executada (a mudança de status) **ficaria confirmada** — exatamente o meio-caminho que queríamos evitar. Com `rollbackFor = IntegracaoExternaException.class`, a regra passa a ser: "essa exceção também provoca rollback". O caminho contrário existe: `noRollbackFor = ...` para uma exceção checada que você **queira** que não desfaça (caso raro).' },
    { t: 'table', headers: ['Tipo de exceção', 'Rollback por padrão?'], rows: [
      ['`RuntimeException` (`NoSuchElementException`, `IllegalStateException`, `IllegalArgumentException`)', 'Sim — desfaz tudo'],
      ['`Error` (`OutOfMemoryError`)', 'Sim — desfaz tudo'],
      ['Checadas (`IOException`, `ParseException`, `SQLException`)', '**Não** — confirma o que foi feito; use `rollbackFor`'],
    ] },
    { t: 'p', text: 'Na prática da TaskFlow, quase tudo o que você lança são exceções não checadas — o padrão já resolve. O `rollbackFor` entra quando uma checked sobe pelo seu service sem tratamento no caminho, como no exemplo da integração. Guarde a frase: **por padrão, unchecked derruba e checked não**; `rollbackFor` corrige a lista.' },

    { t: 'h2', text: 'readOnly, commit e o que acontece no meio' },
    { t: 'p', text: 'O `@Transactional` aceita atributos que afinam o comportamento. O mais útil para consultas é **`readOnly = true`**: ele avisa o provedor de persistência de que não haverá escrita, o que libera otimizações (o Hibernate pode pular verificação de dirty checking e alguns flushes) e serve como **documentação executável** — quem lê o método sabe que ele não altera dado.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento: consultas como readOnly)', code: `    @Transactional(readOnly = true)
    public List<Task> listarPorStatus(TaskStatus status) {
        return taskRepository.findByStatus(status);
    }

    @Transactional(readOnly = true)
    public Optional<Task> buscarPorId(Long id) {
        return taskRepository.findById(id);
    }` },
    { t: 'p', text: 'Os dois métodos acima são leitura pura, então `readOnly = true` é a declaração correta — e uma proteção: se alguém futuramente colocar um `save` dentro de um deles, o comportamento inesperado força a revisão do código. Para escrita, use `@Transactional` simples (com `readOnly` ausente ou `false`). E o `propagation` (atributo que decide se um método **entra** na transação de quem chamou ou **abre outra**) tem um padrão sensível para este nível: `REQUIRED`, que **reutiliza** a transação ativa se existir e cria uma se não existir — é o comportamento que faz o service inteiro funcionar como uma unidade só.' },
    { t: 'p', text: 'O ciclo completo, passo a passo: na entrada do método com `@Transactional`, o proxy pede ao `TransactionManager` uma transação (begin); cada `save` ou consulta roda nesse contexto, com as mudanças acumuladas no `EntityManager` em vez de ir ao banco linha a linha; no fim normal do método, **commit** — o pendente é enviado de uma vez e confirma; se exceção não checada subir, **rollback** — nada do que foi feito nessa transação é confirmado.' },
    { t: 'code', lang: 'plaintext', caption: 'Dois desfechos da mesma operação (fragmento)', code: `begin -> save(task): status=CONCLUIDA -> save(comment) -> FIM DO METODO -> COMMIT  => tudo persiste

begin -> save(task): status=CONCLUIDA -> save(comment): FALHA -> excecao sobe -> ROLLBACK  => nada persiste` },
    { t: 'p', text: 'As duas linhas acima resumem a aula inteira: o primeiro caminho termina no `COMMIT` e a tarefa fica encerrada **com** o comentário; o segundo encontra falha no meio e cai no `ROLLBACK`, que desfaz até o `save(task)` que já tinha parecido ter funcionado. Note que o rollback desfaz **dentro da transação atual** — operações de transações anteriores, já confirmadas, não são afetadas.' },
    { t: 'note', kind: 'info', title: 'Open Session in View, em resumo', text: 'Durante uma requisição HTTP, o Spring mantém a sessão (o `EntityManager`) aberta até o fim do atendimento — é por isso que atributos `LAZY` acessados no service funcionam. O trade-off é segurar a conexão por mais tempo; por isso transações de service devem ser curtas e leitura pesada deve ser feita com fetch join. O Boot permite desligar isso com `spring.jpa.open-in-view=false` — e aí o acesso lazy tardio falha visivelmente, o que muitas equipes preferem para pegar cedo.' },

    { t: 'h2', text: 'Armadilhas práticas e como testar o rollback' },
    { t: 'p', text: 'O proxy que torna o `@Transactional` possível também cria as armadilhas clássicas. As três que você vai encontrar:' },
    { t: 'ul', items: [
      '**Autoinvocação**: o método chama `this.algumMetodoTransacional()` — e o `this` é o objeto real, **sem proxy**. A anotação é ignorada silenciosamente; a chamada externa via bean é que passa pelo proxy.',
      '**Métodos `private`**: o Spring não intercepta métodos privados; `@Transactional` neles é ignorado. Deixe-os `public` (ou `protected`) quando forem pontos de transação.',
      '**Classe `final`**: proxies JPA/CGLIB não conseguem estender classe final; na dúvida, mantenha a classe de service aberta a herança ou use interface-based proxy.',
    ] },
    { t: 'p', text: 'A forma mais honesta de comprovar o comportamento é o **teste**: iniciar uma operação que deveria persistir, provocar falha no meio e verificar que nada ficou. O esqueleto abaixo usa o repositório para contar antes e depois:' },
    { t: 'code', lang: 'java', caption: 'TaskServiceIntegrationTest.java (fragmento: teste de rollback)', code: `    @Test
    void rollbackQuandoComentarioFalha() {
        Task salva = taskRepository.save(
                new Task("Tarefa para falhar", "", TaskStatus.PENDENTE, Priority.MEDIA));
        long antes = taskRepository.count();

        assertThrows(RuntimeException.class, () ->
                taskService.concluirComComentarioComFalha(salva.getId(), "comentario"));

        assertEquals(antes, taskRepository.count());
        assertEquals(TaskStatus.PENDENTE, taskRepository.findById(salva.getId()).get().getStatus());
    }` },
    { t: 'p', text: 'No fragmento, os três asserts cobrem as promessas da transação: o `count` não aumentou (o comentário falho não persistiu), e a tarefa lida de volta continua `PENDENTE` — o `save` anterior foi **desfeito**, não ignorado. O método `concluirComComentarioComFalha` do teste é o mesmo do exemplo da primeira seção, com uma falha provocada no fim para forçar o caminho do rollback. Rode o teste na sua máquina com `./mvnw test` e você verá a diferença na prática — a plataforma não executa código por você.' },
    { t: 'note', kind: 'tip', title: 'Onde capturar a exceção então?', text: 'Quem trata o erro e devolve o 4xx/5xx para o cliente é o controller ou o `@RestControllerAdvice` (aula 11 do módulo 4) — **fora** da transação. Capturar dentro do método `@Transactional` e engolir a exceção é o jeito de fazer o commit acontecer sem querer: se você traga e não relança, o Spring vê fim normal e confirma.' },
  ],

  commonMistakes: [
    { title: 'Colocar @Transactional no controller', text: 'A transação passaria a cobrir serialização, headers e tratamento de erro HTTP, segurando conexão do pool sem necessidade. A operação de negócio (e a transação) mora no service; o controller só orquestra HTTP. Mova a anotação para o método do service que executa a regra completa.' },
    { title: 'Achar que toda exceção desfaz a transação', text: 'Só exceções **não checadas** e `Error` provocam rollback por padrão; checadas confirmam o que foi feito. Se uma `IOException` subir pelo seu service, o meio-caminho fica salvo. Corrija com `rollbackFor = ...` no método — ou trate a checked antes de ela escapar, decidindo conscientemente o desfecho.' },
    { title: 'Engolir a exceção dentro do método transacional', text: 'Um `try/catch` que apenas imprime a exceção e chega ao fim normal do método faz o Spring **commitar** o que já foi escrito — exatamente o oposto do rollback esperado. Se o negócio falhou, relance a exceção (ou lance outra) e deixe o proxy fazer o rollback; o tratamento amigável fica na camada web.' },
    { title: 'Chamar método transacional pelo próprio objeto', text: 'Dentro da classe, `this.concluir(...)` não passa pelo proxy do Spring e a anotação é ignorada — a chamada roda sem transação e falha (ou pior, funciona por acaso sem atomicidade). Extraia a lógica para outro bean ou use `AopContext.currentProxy()` apenas se não houver alternativa de desenho.' },
    { title: 'Deixar transação aberta durante demora externa', text: 'Fazer chamada HTTP, ler arquivo grande ou dormir dentro de método `@Transactional` segura uma conexão do pool por todo esse tempo; com poucas conexões, a aplicação inteira para de atender. Mova o trabalho lento para fora da transação e mantenha o bloco curto: abrir, gravar, fechar.' },
  ],

  bestPractices: [
    { title: 'Declare @Transactional no service, em métodos públicos', text: 'A camada de serviço é a fronteira natural da operação de negócio e o ponto onde o proxy intercepta. Mantenha os métodos transacionais públicos e a classe não-final, e o mecanismo trabalha sem surpresas.' },
    { title: 'Use readOnly = true em todo método de consulta', text: 'É documentação que o compilador e o Hibernate respeitam: o método não escreve, e o provedor pode otimizar. Um save acidental dentro de `readOnly` força a revisão do código em vez de passar despercebido.' },
    { title: 'Prefira lançar a exceção a tratá-la dentro da transação', text: 'Deixe o erro subir para o proxy decidir o rollback e trate na camada web com `@RestControllerAdvice`. Separar "derrubar a operação" de "conversar com o cliente" mantém a regra de negócio limpa e o rollback garantido.' },
    { title: 'Liste rollbackFor quando checadas subirem pelo service', text: 'Ao assinar um método que pode lançar exceção checada sem tratamento, declare `rollbackFor` junto do `@Transactional` — a intenção (essa falha não pode deixar meio estado) fica escrita no próprio código.' },
    { title: 'Prove o rollback com teste de integração', text: 'Um teste que força falha no meio e verifica contagem e estado antes/depois vale mais que qualquer leitura de documentação. É a garantia de que a sua operação de negócio é mesmo atômica — e avisa quando alguém quebrar isso numa refatoração.' },
  ],

  summary: [
    { t: 'p', text: 'Transação em um minuto: a operação de negócio completa é **atômica** — commit confirma tudo, rollback desfaz tudo — e no Spring isso é declarado com `@Transactional` no service.' },
    { t: 'ul', items: [
      'ACID: atomicidade (tudo ou nada) é a propriedade que o `@Transactional` entrega no dia a dia.',
      'A fronteira da transação é o **método do service** que executa a regra de negócio completa; nunca o controller.',
      'O `@Transactional` funciona por **proxy**: chamadas externas passam por ele; autoinvocação (`this.`), `private` e `final` escapam do mecanismo.',
      'Rollback por padrão: exceções **não checadas** e `Error` desfazem; **checadas** confirmam — ajuste com `rollbackFor`.',
      '`readOnly = true` marca métodos de consulta, otimiza e documenta que não há escrita.',
      'Padrão de propagação `REQUIRED`: o service reutiliza a transação ativa ou cria uma — o método inteiro vira uma unidade.',
      'Open Session in View mantém a sessão aberta durante a requisição, permitindo acesso `LAZY` — e cobrando conexão mais tempo.',
      'Capture e trate erros **fora** da transação: capturar e engolir dentro do método faz commit sem querer.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A aula final do módulo junta tudo: você evolui a API em memória do módulo 4 para a TaskFlow persistente em PostgreSQL — dependências, configuração, entidade completa, service com `Optional` e 404, seed de dados e o fluxo completo com `curl`.' },
  ],

  exercises: [
    {
      id: 'm5l09e1',
      type: 'mc',
      question: 'Em uma aplicação com controller, service e repository, onde a anotação @Transactional deve ser declarada?',
      options: [
        'No método do controller, para cobrir a requisição HTTP inteira',
        'Nos métodos do repositório, para proteger cada consulta individualmente',
        'No método do service que executa a operação de negócio completa',
        'Na entidade JPA, para valer para todos os métodos de uma vez',
      ],
      answer: 2,
      explanation: 'A transação deve envolver **a operação de negócio inteira**, que mora no service — é ele quem sabe que "encerrar tarefa" são duas escritas. No controller (alternativa 1) a transação seguraria conexão durante a resposta HTTP sem necessidade; no repositório (alternativa 2) o Spring Data já abre transação por método quando não há uma ativa, fragmentando a operação; entidade não recebe `@Transactional` (alternativa 4).',
    },
    {
      id: 'm5l09e2',
      type: 'tf',
      question: 'Se um método @Transactional lançar uma checked exception (por exemplo, IOException) sem rollbackFor declarado, o Spring desfaz automaticamente as alterações já feitas na transação.',
      answer: false,
      explanation: 'O padrão é o contrário: **só não checadas (`RuntimeException`) e `Error` provocam rollback**. Checadas encerram a transação com commit, confirmando o que já foi escrito — por isso o `rollbackFor = IOException.class` existe para declarar a intenção contrária. É a armadilha clássica: meio estado salvo achando-se que a falha desfez tudo.',
    },
    {
      id: 'm5l09e3',
      type: 'code',
      question: 'O método abaixo faz parte de um service Spring. Por que a transação declarada em concluir() não é aplicada quando o método é chamado assim: service.encerrar(7L)?',
      code: `public void encerrar(Long taskId) {
    concluir(taskId);
}

@Transactional
public void concluir(Long taskId) {
    taskRepository.save(carregar(taskId).comStatus(TaskStatus.CONCLUIDA));
}`,
      lang: 'java',
      options: [
        'Porque @Transactional só funciona em interfaces, nunca em classes concretas',
        'Porque a chamada interna concluir() usa this e não passa pelo proxy do Spring, então a anotação é ignorada',
        'Porque o método concluir precisa ser private para a transação abrir',
        'Porque @Transactional não funciona com repositórios injetados no service',
      ],
      answer: 1,
      explanation: 'É a **autoinvocação**: dentro da classe, `concluir(taskId)` é uma chamada `this.` no objeto real, e o objeto real não tem proxy — quem intercepta é o proxy que o container injeta no chamador de fora. Por isso a anotação é ignorada silenciosamente. Alternativas 3 e 1 invertem as regras (métodos privados e classes `final` são justamente os problemáticos), e a 4 não tem relação com o mecanismo.',
    },
    {
      id: 'm5l09e4',
      type: 'short',
      question: 'Explique o que acontece quando um método com @Transactional termina normalmente e o que acontece quando uma exceção não checada sobe dele.',
      keywords: [
        ['commit', 'confirma', 'persiste'],
        ['rollback', 'desfaz', 'revert', 'abort'],
        ['metodo', 'método', 'fim', 'excecao', 'exceção'],
      ],
      answerText: 'Ao terminar normalmente, o Spring executa o commit, confirmando no banco todas as alterações feitas dentro da transação. Quando uma exceção não checada sobe pelo método, o proxy aciona o rollback, desfazendo tudo o que a transação havia escrito — nenhuma das alterações é persistida.',
      explanation: 'Os dois desfechos precisam estar claros e ligados ao **momento**: fim normal → commit (tudo confirmado de uma vez); exceção não checada → rollback (tudo desfeito). Vale completar que checadas sem `rollbackFor` seguem pelo caminho do commit — é a diferença que separa quem entende a aula de quem decora a anotação.',
    },
    {
      id: 'm5l09e5',
      type: 'mc',
      question: 'Qual declaração melhor descreve um método de listagem do service anotado com @Transactional(readOnly = true)?',
      options: [
        'O método abre uma transação de leitura que não faz nenhuma escrita, documentando a intenção e permitindo otimizações do provedor de persistência',
        'O método impede qualquer outra transação de escrever no banco enquanto ele roda',
        'O método é executado fora de transação, direto no banco, por ser mais rápido',
        'O método força o Hibernate a usar cache em memória para os resultados',
      ],
      answer: 0,
      explanation: '`readOnly = true` declara que **aquela transação** não terá escrita: o Hibernate pula verificações de alteração (dirty checking) e parte do flush, e o código documenta a intenção de forma executável. Não trava escritas de outras transações (alternativa 2 — isso seria lock/isolamento); continua dentro de transação (alternativa 3); e não liga cache por conta própria (alternativa 4).',
    },
  ],

  challenge: {
    id: 'm5l09c1',
    title: 'Service transacional da TaskFlow',
    fileName: 'TaskService.java',
    prompt: `O TaskService da TaskFlow API precisa de operações transacionais corretas. Implemente as mudanças abaixo no TaskService (classe @Service com injeção por construtor de TaskRepository e CommentRepository):

1. O método concluir(Long id, String comentario): carrega a tarefa (lançando NoSuchElementException se não existir), muda o status para CONCLUIDA, cria um Comment com o texto recebido e anexa com task.addComment. Toda a operação deve ser atômica: ou as duas escritas persistem, ou nenhuma persiste.
2. O método listarPorStatus(TaskStatus status) e o método buscarPorId(Long id): declarados com @Transactional(readOnly = true), pois são apenas consultas.
3. O método reabrir(Long id): muda o status de CONCLUIDA para EM_ANDAMENTO e apaga os comentários da tarefa via orphanRemoval (removendo cada comentário da lista), também de forma atômica.
4. Identifique nos comentários do código por que @Transactional está no service e não no controller, e por que a autoinvocação interna (this.concluir(...)) ignoraria a anotação.
5. Nenhum método pode capturar e engolir a exceção dentro da transação: os erros devem subir para o proxy decidir o rollback.`,
    starterCode: `package com.javacademy.taskflow;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final CommentRepository commentRepository;

    public TaskService(TaskRepository taskRepository, CommentRepository commentRepository) {
        this.taskRepository = taskRepository;
        this.commentRepository = commentRepository;
    }

    // 1. concluir(id, comentario): status CONCLUIDA + comentario, atomicidade garantida

    // 2. listarPorStatus e buscarPorId: apenas leitura, com readOnly = true

    // 3. reabrir(id): status EM_ANDAMENTO + remocao dos comentarios da lista

    // 4. Comentarios explicando a escolha da camada e o risco de autoinvocacao
}`,
    criteria: [
      'O método concluir está anotado com @Transactional e executa as duas escritas (status e comentário) dentro da mesma transação',
      'listarPorStatus e buscarPorId estão anotados com @Transactional(readOnly = true)',
      'O método reabrir altera o status e remove os comentários da coleção (orphanRemoval), também com @Transactional',
      'Os comentários no código explicam a escolha pelo service e o problema da autoinvocação via this',
      'Nenhum método captura e engole a exceção dentro da transação; os erros são propagados com throw/NoSuchElementException',
    ],
    modelSolution: [
      { t: 'p', text: 'A classe completa. Note a distribuição: `@Transactional` (escrita) nos métodos que alteram estado, `readOnly = true` nos de consulta, e nenhuma captura de exceção — os erros sobem para o proxy garantir o rollback.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java',
        code: `package com.javacademy.taskflow;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.NoSuchElementException;
import java.util.Optional;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final CommentRepository commentRepository;

    public TaskService(TaskRepository taskRepository, CommentRepository commentRepository) {
        this.taskRepository = taskRepository;
        this.commentRepository = commentRepository;
    }

    // A transacao fica no service porque ele conhece a operacao de negocio completa;
    // no controller ela seguraria conexao HTTP sem necessidade, e a chamada interna
    // this.concluir(id, comentario) ignoraria o @Transactional por nao passar pelo proxy do Spring.
    @Transactional
    public void concluir(Long id, String comentario) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));

        task.setStatus(TaskStatus.CONCLUIDA);

        Comment comment = new Comment(comentario);
        task.addComment(comment);

        // Se qualquer escrita falhar, a excecao sobe e o rollback desfaz as duas;
        // por isso nao existe try/catch aqui: engolir a excecao causaria commit parcial.
        taskRepository.save(task);
    }

    @Transactional(readOnly = true)
    public List<Task> listarPorStatus(TaskStatus status) {
        return taskRepository.findByStatus(status);
    }

    @Transactional(readOnly = true)
    public Optional<Task> buscarPorId(Long id) {
        return taskRepository.findById(id);
    }

    @Transactional
    public void reabrir(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + id));

        task.setStatus(TaskStatus.EM_ANDAMENTO);
        task.getComments().forEach(task::removeComment);

        taskRepository.save(task);
    }
}`,
      },
      { t: 'p', text: 'Os pontos que os critérios cobrem: `concluir` usa uma única transação para as duas escritas; `listarPorStatus` e `buscarPorId` são `readOnly = true`; `reabrir` conta com o `orphanRemoval` da coleção (aula 7) para apagar os comentários junto — o método `removeComment` citado é o par do `addComment`, definido em `Task` para remover da lista interna e limpar a referência do comentário, mantendo os dois lados em sincronia; e nenhum `try/catch` engole erro, o método falha por inteiro quando o negócio falha.' },
    ],
  },
};
