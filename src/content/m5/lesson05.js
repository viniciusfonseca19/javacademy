export default {
  id: 'm5l05',
  moduleId: 'm5',
  number: 5,
  title: 'Derived queries e consultas personalizadas',
  durationMinutes: 34,

  objectives: [
    'Montar nomes de método derivados seguindo a gramática findBy, countBy, existsBy e deleteBy',
    'Relacionar cada propriedade do nome do método a um campo real da entidade Task',
    'Escolher o tipo de retorno adequado: List, Optional, boolean e long',
    'Aplicar condições como Containing, IgnoreCase, GreaterThan e cláusulas de ordenação',
    'Ler a mensagem de erro causada por propriedade inexistente e saber quando usar @Query',
  ],

  prerequisites: [
    'Ter concluído a aula "Repositories e JpaRepository"',
    'Conhecer a entidade Task com os campos title, status, priority e createdAt',
    'Ter concluído a aula "Collections Framework e a interface List"',
    'Ter concluído a aula "Optional: tratando valores ausentes"',
  ],

  intro: [
    { t: 'p', text: 'O `TaskRepository` que você criou na aula anterior só responde perguntas genéricas: `findAll`, `findById`, `count`. A TaskFlow API, porém, é chamada a coisas específicas — "liste as tarefas pendentes", "ache as urgentes", "veja se já existe tarefa com esse título". Sem uma forma limpa de declarar essas consultas, você seria tentado a escrever SQL dentro do serviço, reabrindo a porta que as camadas fecharam.' },
    { t: 'p', text: 'O Spring Data oferece uma saída elegante: **derived queries** (consultas derivadas). Você escreve o nome do método com uma gramática fixa — `findByStatus`, `countByPriority` — e, na inicialização, o framework **interpreta o nome e monta o SELECT** correspondente. Consulta declarada em Java, executada no banco, sem uma linha de SQL.' },
    { t: 'p', text: 'Nesta aula você aprende a gramática, vê quais propriedades o nome pode mencionar, escolhe o tipo de retorno certo para cada caso, escreve as consultas da TaskFlow (filtros, combinações, busca por texto, contagem) e descobre o que acontece quando o nome não basta: aí entra `@Query`, com um prévia de JPQL que a próxima aula aprofunda.' },
    { t: 'note', kind: 'info', title: 'O erro mais comum é de digitação', text: 'Como a consulta vive no **nome** do método, o compilador não consegue conferir — quem confere é o Spring na inicialização. Uma propriedade escrita errada derruba a aplicação no startup com uma mensagem apontando o campo problemático; aprender a lê-la economiza horas de investigação.' },
  ],

  theory: [
    { t: 'h2', text: 'A gramática do nome do método' },
    { t: 'p', text: 'O nome de um método derivado é montado em partes, sempre nesta ordem: **prefixo** que define a operação (`findBy`, `countBy`, `existsBy`, `deleteBy`), **propriedades da entidade** separadas por `And` ou `Or`, **condições** embutidas no nome da propriedade (`Containing`, `IgnoreCase`, `GreaterThan`) e, no fim, **ordenação** (`OrderByTituloAsc`). O Spring separa o nome em palavras, monta o `WHERE` com os parâmetros na mesma ordem em que aparecem na assinatura e executa o resultado no banco.' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java (fragmento com consultas derivadas)', code: `public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByStatus(TaskStatus status);

    List<Task> findByPriorityAndStatus(Priority priority, TaskStatus status);

    List<Task> findByTitleContainingIgnoreCase(String trecho);

    Optional<Task> findByTitle(String title);

    boolean existsByTitle(String title);

    long countByStatus(TaskStatus status);
}` },
    { t: 'p', text: 'Decodifique cada linha. `findByStatus(TaskStatus status)` vira `SELECT ... WHERE status = ?` com um único parâmetro. `findByPriorityAndStatus(...)` combina as duas propriedades com **`And`** — e repare na ordem: `priority` primeiro no nome, `priority` primeiro no parâmetro. `findByTitleContainingIgnoreCase(...)` pede busca em texto: `Containing` gera `LIKE %valor%` e `IgnoreCase` compara ignorando maiúsculas, ou seja, pesquisar por "api" encontra "Estudar API". `Optional<Task> findByTitle(...)` devolve no máximo uma linha, `boolean existsByTitle(...)` responde sim ou não sem trazer dados, e `long countByStatus(...)` devolve a quantidade.' },
    { t: 'note', kind: 'warn', title: 'deleteBy tem uma regra própria', text: 'Os prefixos `findBy`, `countBy` e `existsBy` são leitura. Já `deleteBy` (e qualquer remoção derivada) **exige transação**: sem ela, o Spring Data recusa a execução. Por isso ele aparece aqui só como gramática — a transação é o assunto completo da aula "Transações e @Transactional".' },

    { t: 'h2', text: 'As propriedades precisam existir na entidade' },
    { t: 'p', text: 'As palavras depois do prefixo são nomes de **atributos Java**, não de colunas: `findByStatus` procura o campo `status`, `findByCreatedAtAfter` procura `createdAt`. Se o campo não existir, o Spring falha **na inicialização**, montando a mensagem com o nome errado e a entidade afetada — você descobre o problema antes de qualquer requisição chegar.' },
    { t: 'code', lang: 'plaintext', caption: 'Falha ao iniciar com propriedade inexistente (fragmento)', code: `Error creating bean with name 'taskRepository': Invocation of init method failed;
nested exception is java.lang.IllegalArgumentException:
Unable to locate Attribute with the given name [titel] on this ManagedType [com.javacademy.taskflow.Task]` },
    { t: 'p', text: 'Leia a mensagem de cima a baixo: `Error creating bean with name taskRepository` diz **quem** falhou (a interface de repositório), `Invocation of init method failed` indica que o erro aconteceu no momento de montar os métodos, e a última linha aponta o erro: `[titel]` é exatamente a propriedade digitada errada, e `[com.javacademy.taskflow.Task]` a entidade em que ela foi procurada. O formato varia entre versões, mas a pista sempre está no nome entre colchetes: confira letra por letra contra os campos da classe.' },

    { t: 'h2', text: 'Escolhendo o tipo de retorno' },
    { t: 'table', headers: ['Tipo de retorno', 'Quando usar'], rows: [
      ['`List<Task>`', 'A consulta pode devolver zero, uma ou várias tarefas — é o padrão da maioria'],
      ['`Optional<Task>`', 'Espera-se no máximo uma linha; use só quando o filtro for de fato único (como um título não repetido)'],
      ['`boolean`', 'Interessa apenas saber se existe; nenhum dado é carregado para a memória'],
      ['`long`', 'Interessa a quantidade de linhas, não as linhas em si'],
      ['`void`', 'Em `deleteBy`: remove o que casar com o filtro e não devolve nada'],
    ] },
    { t: 'p', text: 'Duas armadilhas se escondem nessa tabela. A primeira: `Optional<Task> findByTitle(...)` presume que o título é único — havendo duas tarefas com o mesmo título, o Spring lança exceção de resultado inesperado, porque `Optional` aceita no máximo uma linha. A segunda: trocar `List` por `Optional` (ou o contrário) compila sem reclamar e só falha em uso ou na inicialização, dependendo do caso. A regra prática: **filtro de identidade → `Optional`; filtro de seleção → `List`; pergunta de existência → `boolean`; contagem → `long`**.' },

    { t: 'h2', text: 'Condições e ordenação disponíveis nos nomes' },
    { t: 'table', headers: ['Elemento do nome', 'O que gera no SQL'], rows: [
      ['`findBy` + Propriedade', 'Filtro de igualdade: `WHERE propriedade = ?`'],
      ['`And` / `Or` entre propriedades', 'Combina filtros na ordem em que foram escritos'],
      ['`Containing`', '`LIKE` com o valor no meio: `%valor%`'],
      ['`StartsWith` / `EndsWith`', '`LIKE` com o valor no início ou no fim do texto'],
      ['`GreaterThan` / `LessThan`', 'Comparações `>` e `<` (`After` / `Before` para datas)'],
      ['`IgnoreCase`', 'Compara ignorando maiúsculas e minúsculas'],
      ['`OrderBy` + Propriedade + `Asc`/`Desc`', '`ORDER BY` na coluna indicada'],
      ['`IsNull` / `IsNotNull`', 'Filtro de ausência ou presença de valor'],
    ] },
    { t: 'p', text: 'A soma desses elementos cobre a maioria das consultas de listagem: `findByStatusOrderByCreatedAtDesc(status)` devolve as tarefas daquele estado, da mais recente para a mais antiga; `findByTitleContainingIgnoreCaseAndPriority(trecho, prioridade)` combina busca por texto com filtro de prioridade. Quando a condição não couber no nome — funções de agregação, junções entre entidades, filtros montados em tempo de execução —, a consulta deixa de ser derivada e passa para `@Query`, o próximo tópico.' },

    { t: 'h2', text: 'As consultas da TaskFlow na prática' },
    { t: 'p', text: 'Junte tudo em um uso típico de serviço: cada chamada abaixo é uma linha de Java que vira um `SELECT` executado no PostgreSQL, com os valores ligados por parâmetro — a mesma proteção contra SQL injection que você viu na primeira aula.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento: consultas derivadas em uso)', code: `List<Task> pendentes = taskRepository.findByStatus(TaskStatus.PENDENTE);

List<Task> urgentes =
        taskRepository.findByPriorityAndStatus(Priority.ALTA, TaskStatus.EM_ANDAMENTO);

List<Task> sobreApi = taskRepository.findByTitleContainingIgnoreCase("api");

boolean jaExiste = taskRepository.existsByTitle("Estudar SQL");

long totalPendentes = taskRepository.countByStatus(TaskStatus.PENDENTE);` },
    { t: 'p', text: 'Acompanhe o resultado esperado de cada linha: `pendentes` traz só as tarefas com status `PENDENTE`; `urgentes` exige **as duas** condições, prioridade `ALTA` e status `EM_ANDAMENTO`, porque o `And` do nome é conjuntivo; `sobreApi` encontra títulos como "Estudar API" mesmo pesquisando por "api"; `jaExiste` responde um booleano barato para impedir tarefa duplicada; e `totalPendentes` devolve um número para um painel, sem transferir as tarefas para a aplicação. Note o que **não** aparece: nenhum `SELECT`, nenhum `WHERE`, nenhum `ResultSet` — é a fronteira das camadas se pagando.' },

    { t: 'h2', text: 'Quando o nome não basta: @Query' },
    { t: 'p', text: 'A derived query é limitada pelo que o nome consegue expressar: filtros simples, comparações e ordenação. Consultas com junção entre entidades, agrupamentos ou condições dinâmicas (montadas conforme a requisição) não cabem na gramática — para elas, você escreve a consulta explicitamente com a anotação `@Query`.' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java (fragmento com @Query)', code: `@Query("SELECT t FROM Task t WHERE t.status = :status ORDER BY t.createdAt DESC")
List<Task> encontrarPorStatusOrdenado(@Param("status") TaskStatus status);` },
    { t: 'p', text: 'Repare nas duas diferenças em relação às derived queries. O texto entre aspas é **JPQL** (Java Persistence Query Language), não SQL: `SELECT t FROM Task t` usa o nome da **entidade** e do **atributo** (`t.status`, `t.createdAt`), não da tabela e da coluna — o Hibernate traduz JPQL para o SQL do banco que estiver configurado. E `:status` é um **parâmetro nomeado**, ligado ao argumento do método pelo `@Param`: o valor entra por parâmetro, nunca por concatenação, mantendo a consulta parametrizada. Escrever e interpretar JPQL é exatamente o tema da aula "JPQL introdutório"; aqui basta reconhecer a sintaxe e saber que ela existe como próximo degrau.' },
    { t: 'p', text: 'Existe ainda a categoria das consultas que **alteram** dados — `UPDATE` e `DELETE` escritos à mão. Elas usam `@Query` combinada com `@Modifying` e exigem transação, como qualquer escrita fora do CRUD herdado. O uso é raro na nossa API (o `save` e o `deleteById` cobrem o dia a dia), então deixamos esse trio para a aula de transações, quando você terá o contexto completo para usá-lo com segurança.' },
  ],

  commonMistakes: [
    { title: 'Digitar errado a propriedade no nome do método', text: 'Escrever `findByTitel` quando o campo é `title` passa despercebido pelo compilador — ele não enxerga a consulta — e derruba a aplicação no startup com `Unable to locate Attribute`. Ao ver esse erro, copie o nome entre colchetes e compare letra a letra com os campos da entidade.' },
    { title: 'Inverter a ordem de parâmetros em método com And', text: 'Em `findByPriorityAndStatus(Priority, TaskStatus)`, o primeiro argumento corresponde à primeira propriedade do nome. Trocar os dois faz o Spring aplicar o filtro errado em cada campo — o código compila e devolve resultados plausíveis, porém incorretos. Mantenha nome e parâmetros na mesma sequência.' },
    { title: 'Usar Optional em filtro que pode devolver várias linhas', text: 'Declarar `Optional<Task> findByTitle(...)` com títulos repetidos faz o Spring lançar exceção em tempo de execução, porque o retorno espera no máximo uma linha. Se o filtro não for garantidamente único, devolva `List<Task>` e tome a decisão de negócio na camada de serviço.' },
    { title: 'Filtrar com stream por conta própria', text: 'Chamar `findAll()` e depois filtrar em Java com `stream().filter(...)` transfere a tabela inteira para a aplicação a cada requisição. O banco é especialista em filtro: crie o método derivado, deixe o `WHERE` rodar no PostgreSQL e receba apenas as linhas que interessam.' },
    { title: 'Escrever SQL direto no serviço quando falta um método', text: 'Montar `String sql` dentro do `TaskService` quebra a camada de persistência e reintroduz o SQL injection. Antes de recorrer ao SQL, verifique se a consulta não é derivada; se não for, crie o método com `@Query` no repositório — o lugar onde o SQL pertence.' },
  ],

  bestPractices: [
    { title: 'Nomeie o método como a pergunta que ele responde', text: '`findByStatus`, `countByStatus` e `existsByTitle` se leem como frases e revelam a intenção sem abrir a interface. Nomes como `getDados`, `buscar2` ou `filtrar` obrigam quem lê a abrir o corpo — e em derived query nem corpo existe.' },
    { title: 'Devolva List por padrão e use Optional só com chave única', text: '`List` aceita zero, uma ou muitas linhas e nunca surpreende. `Optional` é uma promessa de unicidade: use-o apenas quando o filtro (um id, um título não repetido) garantir no máximo um resultado, senão a exceção vem na pior hora.' },
    { title: 'Filtre no banco, não na aplicação', text: 'Cada derived query vira `WHERE` executado no PostgreSQL, transferindo só o resultado. Filtrar em memória com streams parece mais simples, mas custa rede, memória e tempo de CPU a cada chamada — e não escala quando a tabela crescer.' },
    { title: 'Leia o erro de startup como um mapa', text: 'A mensagem do Spring aponta bean, propriedade e entidade. Organize a leitura nessa ordem: qual repositório falhou, qual nome não foi encontrado, em qual entidade foi procurado. Resolver o erro da última linha costuma ser o caminho mais curto.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**Derived query** é consulta declarada no nome do método: o Spring monta o SELECT na inicialização.',
      'A gramática é prefixo (`findBy`, `countBy`, `existsBy`, `deleteBy`) + propriedades + condições (`And`, `Containing`, `IgnoreCase`) + ordenação (`OrderBy...Desc`).',
      'As propriedades do nome devem ser **campos reais da entidade**; erro de digitação derruba a aplicação no startup.',
      'Retornos: `List` para seleção, `Optional` só quando o filtro é único, `boolean` para existência e `long` para contagem.',
      '`Containing` gera `LIKE %valor%`, `IgnoreCase` ignora caixa, `GreaterThan` gera `>` e `OrderBy` ordena no banco.',
      '`deleteBy` e demais escritas derivadas exigem transação — tema da aula 9.',
      'Quando o nome não basta (junção, agregação, filtro dinâmico), use `@Query` com JPQL e parâmetros nomeados.',
      'O próximo degrau é o JPQL, assunto da aula "JPQL introdutório".',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você escreve consultas JPQL de propósito: aprende a ler `SELECT t FROM Task t`, a usar parâmetros nomeados e a enxergar o SQL que o Hibernate gera por baixo com o `show-sql=true`.' },
  ],

  exercises: [
    {
      id: 'm5l05e1',
      type: 'mc',
      question: 'Qual nome de método deriva uma consulta que procura tarefas cujo título contenha um trecho, ignorando maiúsculas e minúsculas?',
      options: ['findByTitleLikeIgnoreCase', 'findByTitleContainingIgnoreCase', 'findByTitleIsIgnoreCase', 'searchByTitle'],
      answer: 1,
      explanation: 'A gramática exige `findBy` seguido da propriedade e da condição: **`findByTitleContainingIgnoreCase`** é o nome completo — `Containing` gera `LIKE %trecho%` e `IgnoreCase` compara sem diferenciar caixa. `findByTitleLikeIgnoreCase` não existe como sufixo (`Like` exige a própria expressão com curinga), `IsIgnoreCase` não é um operador da gramática e `searchByTitle` nem começa com o prefixo `findBy`, que o Spring exige para derivar a consulta.',
    },
    {
      id: 'm5l05e2',
      type: 'code',
      question: 'Um colega escreveu o método abaixo na interface do repositório, mas o campo na entidade se chama `title`. O que acontece ao subir a aplicação?',
      code: `public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByTitel(String titulo);
}`,
      lang: 'java',
      options: [
        'Compila e executa normalmente: o Spring ignora o nome e filtra por título',
        'A aplicação falha ao iniciar, porque não existe propriedade `titel` na entidade Task',
        'Retorna sempre lista vazia, já que nenhum campo casa com o nome',
        'Erro de compilação em `findByTitel`, porque métodos derivados precisam de @Query',
      ],
      answer: 1,
      explanation: 'O Spring resolve as propriedades do nome **na inicialização**: como `titel` não existe em `Task`, ele lança `Unable to locate Attribute with the given name [titel]` e a aplicação não sobe (alternativa 2). Não é erro de compilação (alternativas 3 e 4): o compilador Java não analisa nomes de método derivado, e o Spring não ignora a propriedade — ele falha em vez de devolver resultado errado.',
    },
    {
      id: 'm5l05e3',
      type: 'tf',
      question: 'O método `boolean existsByTitle(String titulo)` devolve a lista de tarefas com o título informado.',
      answer: false,
      explanation: 'O sufixo `exists` define o retorno **`boolean`**: o método responde se existe ao menos uma linha que satisfaz o filtro, sem carregar as tarefas para a memória. Para receber a lista, o nome seria `findByTitle` devolvendo `List<Task>` — e a diferença importa: `exists` é uma consulta bem mais barata para checar duplicidade.',
    },
    {
      id: 'm5l05e4',
      type: 'short',
      question: 'Explique a diferença entre usar findByTitleContainingIgnoreCase("api") e carregar a lista com findAll() para depois filtrar com stream().filter() em Java.',
      keywords: [
        ['banco', 'sql', 'consulta', 'jpa', 'postgre', 'gera', 'servidor'],
        ['memoria', 'memória', 'stream', 'filter', 'carrega', 'lista inteira', 'aplicacao', 'aplicação'],
      ],
      answerText: 'A derived query gera um SELECT com LIKE e aplica o filtro dentro do banco, transferindo apenas as linhas que interessam; o filtro com stream carrega a lista inteira para a memória da aplicação e filtra em Java, gastando mais rede e memória.',
      explanation: 'A divisão de trabalho é o ponto: **quem sabe filtrar é o banco**, que tem índice, estatísticas e memória para isso. Filtrar em Java funciona com poucas linhas, mas a cada requisição você puxa a tabela inteira — o custo cresce na proporção dos dados, enquanto a consulta derivada permanece constante.',
    },
    {
      id: 'm5l05e5',
      type: 'mc',
      question: 'Em qual situação você deve recorrer a @Query em vez de uma derived query?',
      options: [
        'Sempre que a consulta envolver junção entre entidades, agregação ou filtro montado em tempo de execução',
        'Apenas quando o banco em uso for PostgreSQL',
        'Nunca: a gramática de nomes cobre qualquer consulta possível',
        'Somente em interfaces anotadas com @Repository',
      ],
      answer: 0,
      explanation: 'A gramática de nomes expressa filtros simples, comparações e ordenação; **junção, agregação (`GROUP BY`, `SUM`) e condições dinâmicas** não cabem em um nome de método e pedem `@Query` (alternativa 1). O banco não influencia: JPQL é traduzido para qualquer dialeto (alternativa 2), e o `@Repository` não muda a capacidade da gramática (alternativa 4).',
    },
  ],

  challenge: {
    id: 'm5l05c1',
    title: 'Consultas derivadas da TaskFlow',
    fileName: 'TaskRepository.java',
    prompt: 'A TaskFlow API vai ganhar endpoints de consulta, e cada um deles precisa de um método no repositório. Escreva na interface `TaskRepository` (pacote `com.javacademy.taskflow`, já estendendo `JpaRepository<Task, Long>`) os métodos derivados abaixo, usando **apenas** a gramática de nomes — nenhum `@Query`, JPQL ou SQL: (1) listar tarefas por status; (2) listar tarefas combinando prioridade e status, com a ordem dos parâmetros compatível com a do nome; (3) buscar títulos que contenham um trecho, ignorando maiúsculas e minúsculas; (4) verificar se já existe tarefa com um título exato, devolvendo booleano; (5) contar tarefas de um status; (6) listar as tarefas de um status ordenadas da mais recente para a mais antiga. Use o tipo de retorno adequado em cada assinatura e declare a interface completa, com imports e package.',
    starterCode: `package com.javacademy.taskflow;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {

    // (1) tarefas de um status

    // (2) tarefas por prioridade e status (And)

    // (3) titulos que contenham o trecho, sem diferenciar caixa

    // (4) ja existe tarefa com o titulo exato? (boolean)

    // (5) quantidade de tarefas de um status (long)

    // (6) tarefas de um status, da mais recente para a mais antiga
}`,
    criteria: [
      'Declara ao menos seis métodos derivados, todos apenas com assinatura e sem corpo',
      'Inclui um findByStatus devolvendo List<Task> e recebendo TaskStatus como parâmetro',
      'Inclui um método com And combinando priority e status, com parâmetros na mesma ordem do nome',
      'Inclui a busca por título com ContainingIgnoreCase, devolvendo List<Task>',
      'Inclui um existsByTitle devolvendo boolean e um countByStatus devolvendo long',
      'Nenhum método usa @Query, JPQL, SQL ou anotação de transação',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, a interface completa. Os seis métodos cobrem os endpoints de consulta da API; o sétimo, com `OrderBy`, mostra como a ordenação também nasce do nome.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskRepository.java',
        code: `package com.javacademy.taskflow;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByStatus(TaskStatus status);

    List<Task> findByPriorityAndStatus(Priority priority, TaskStatus status);

    List<Task> findByTitleContainingIgnoreCase(String trecho);

    boolean existsByTitle(String title);

    long countByStatus(TaskStatus status);

    List<Task> findByStatusOrderByCreatedAtDesc(TaskStatus status);
}`,
      },
      { t: 'p', text: 'Conferindo os detalhes que mais se erram: `findByPriorityAndStatus` recebe `Priority` primeiro, na ordem escrita no nome; `countByStatus` devolve `long`, não `List`; e a busca com `IgnoreCase` usa `Containing` (que aplica o curinga `%` dos dois lados) — um `findByTitleIgnoreCase` puro exigiria o título exato, mudando o comportamento do endpoint.' },
    ],
  },
}
