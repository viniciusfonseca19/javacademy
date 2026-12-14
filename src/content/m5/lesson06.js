export default {
  id: 'm5l06',
  moduleId: 'm5',
  number: 6,
  title: 'JPQL introdutório',
  durationMinutes: 32,

  objectives: [
    'Explicar a diferença entre JPQL e SQL e dizer o que cada linguagem referencia',
    'Escrever consultas JPQL com @Query e parâmetros nomeados em um repositório',
    'Aplicar ordenação, contagem e expressões de construção em consultas da TaskFlow',
    'Distinguir consulta de modificação e usar @Modifying com transação ativa',
    'Reconhecer erros causados por nomes errados de entidade ou de atributo',
  ],

  prerequisites: [
    'Ter concluído a aula "Bancos relacionais e fundamentos de SQL"',
    'Ter concluído a aula "ORM, JPA e Hibernate: criando entidades"',
    'Ter concluído a aula "Repositories e JpaRepository"',
    'Ter concluído a aula "Derived queries e consultas personalizadas"',
  ],

  intro: [
    { t: 'p', text: 'Nas duas últimas aulas você criou a entidade `Task` e aprendeu a deixar o Spring Data derivar consultas a partir do nome do método: `findByStatus`, `findByPriority`, `existsByTitle`. Essa abordagem é ótima para filtros simples, mas ela tem um limite claro: **o nome do método só descreve o que o Java consegue expressar em palavras-chave**. Ordenar por duas colunas, contar por agrupamento, projetar só três campos ou atualizar registros em lote não cabem nesse formato.' },
    { t: 'p', text: 'É aí que entra o **JPQL** (Java Persistence Query Language), a linguagem de consulta do JPA. Ela parece SQL de propósito — `SELECT`, `FROM`, `WHERE`, `ORDER BY` — mas você escreve **nomes de classes e nomes de atributos**, não tabelas e colunas. O Hibernate traduz sua consulta para o SQL real do banco que estiver configurado, o que deixa seu código independente do dialeto: a mesma consulta roda em PostgreSQL, em H2 ou em qualquer outro banco suportado.' },
    { t: 'p', text: 'Nesta aula você vai ver a diferença lado a lado entre SQL e JPQL, escrever consultas nomeadas com `@Query` no `TaskRepository`, usar parâmetros nomeados, ordenar, contar, projetar com expressão de construção, executar atualizações e remoções com `@Modifying` e entender por que concatenação de string em consulta é um risco de segurança. Ao final, o seu repositório da TaskFlow terá um painel de consultas de verdade.' },
    { t: 'note', kind: 'info', title: 'Onde esta aula entra', text: 'Você já sabe montar a entidade (aula 3), usar o repositório (aula 4) e escrever derived queries (aula 5). JPQL é a camada seguinte: a mesma coisa, porém com controle total sobre a consulta. As anotações de modificação apresentadas aqui voltam na aula 9, junto com transações de verdade.' },
  ],

  theory: [
    { t: 'h2', text: 'JPQL: a mesma ideia do SQL, falando com entidades' },
    { t: 'p', text: 'JPQL não é uma invenção arbitrária: é a linguagem definida pela especificação JPA para consultar o **modelo de objetos** que você mapeou. Quando você escreve `FROM Task`, o Hibernate sabe que isso corresponde à tabela mapeada pela classe `Task` (no nosso caso, a tabela `task`), e quando você escreve `t.status`, ele traduz para a coluna correspondente. A consulta nasce no mundo dos objetos e só depois desce para o SQL.' },
    { t: 'table', headers: ['Aspecto', 'SQL', 'JPQL'], rows: [
      ['O que você referencia', 'Tabelas e colunas (`task`, `status`)', 'Entidades e atributos (`Task`, `t.status`)'],
      ['Onde é interpretado', 'Diretamente pelo banco de dados', 'Pela JPA/Hibernate, que gera o SQL do dialeto'],
      ['Portabilidade', 'Varia entre dialetos (PostgreSQL, MySQL, Oracle)', 'A mesma consulta funciona em qualquer banco suportado'],
      ['Quando você usa', 'Ferramentas de banco, scripts, `nativeQuery = true`', 'Padrão em qualquer repositório JPA'],
    ] },
    { t: 'code', lang: 'plaintext', caption: 'SQL e JPQL lado a lado', code: `-- SQL: voce fala com a tabela task
SELECT * FROM task WHERE status = 'PENDENTE' ORDER BY created_at DESC;

-- JPQL: voce fala com a classe Task
SELECT t FROM Task t WHERE t.status = 'PENDENTE' ORDER BY t.createdAt DESC;` },
    { t: 'p', text: 'Compare as duas linhas: o `SELECT *` virou `SELECT t` (o alias da entidade inteira, não as colunas), o `FROM task` virou `FROM Task` com o mesmo alias `t`, e `created_at` virou `t.createdAt` — o **nome do atributo em camelCase**, porque quem decide o nome da coluna no banco é o mapeamento da entidade, não a consulta. A tradução para snake_case (`created_at`) acontece automaticamente pela convenção de nomenclatura do Spring Boot.' },

    { t: 'h2', text: '@Query: consultas nomeadas no repositório' },
    { t: 'p', text: 'A forma padrão de escrever JPQL no Spring Data é a anotação **`@Query`** sobre um método do repositório. Diferente das derived queries, aqui **você** escreve a consulta e o Spring Data apenas a executa no momento da chamada. O repositório abaixo é a evolução direto do `TaskRepository` que você criou na aula 4:' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE t.status = :status ORDER BY t.createdAt DESC")
    List<Task> findByStatus(@Param("status") TaskStatus status);

    @Query("SELECT t FROM Task t WHERE t.priority = :priority AND t.status <> :status ORDER BY t.createdAt ASC")
    List<Task> findByPriorityExcluding(@Param("priority") Priority priority,
                                       @Param("status") TaskStatus status);

    @Query("SELECT t FROM Task t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :termo, '%')) ORDER BY t.title ASC")
    List<Task> searchByTitle(@Param("termo") String termo);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.status = :status")
    long countByStatus(@Param("status") TaskStatus status);
}` },
    { t: 'p', text: 'Percorra os métodos um por um: na primeira consulta, `SELECT t FROM Task t` devolve entidades `Task` inteiras e o `WHERE t.status = :status` filtra pelo atributo, com `ORDER BY t.createdAt DESC` garantindo as mais recentes primeiro. Na segunda, o operador `<>` é o "diferente" do JPQL (o `!=` também funciona, mas `<>` é o padrão da especificação). Na terceira, `LOWER` e `CONCAT` são **funções padrão do JPQL** que o Hibernate traduz para o equivalente do banco — no PostgreSQL, a função `lower` e a concatenação com curinga saem direto na instrução gerada. Na quarta, `COUNT(t)` devolve um `long`, formato que já vimos nas derived queries.' },
    { t: 'p', text: 'Os **parâmetros nomeados** merecem atenção: `:status` na consulta precisa de um `@Param("status")` correspondente na assinatura do método, e os nomes têm que bater exatamente. Esses parâmetros são enviados ao banco como **valores**, nunca como pedaço de consulta — esse é o detalhe que se conecta diretamente à aula 1 deste módulo, sobre injeção de SQL, e que você retoma no fim desta aula.' },
    { t: 'note', kind: 'warn', title: 'Nomes são sensíveis a maiúsculas', text: 'Em JPQL, `FROM Task` aceita a entidade como foi mapeada — `Task`, não `task` nem `TASK` — e `t.createdAt` usa o nome exato do atributo Java. Escrever `t.createdat` (sem a maiúscula) ou `FROM Taskk` gera erro na hora de criar a consulta. A maioria desses erros aparece já na inicialização da aplicação, quando o Spring Data valida os métodos do repositório.' },

    { t: 'h2', text: 'Expressões de construção: projetar só o que você precisa' },
    { t: 'p', text: 'Buscar entidades completas quando você precisa de três campos é desperdício: o Hibernate monta o objeto, dispara leituras e você descarta quase tudo. Para esses casos existe a **expressão de construção** (`SELECT new ...`): você aponta para um construtor e recebe um objeto simples com os valores escolhidos. Em Java 21, o candidato natural é um **record**:' },
    { t: 'code', lang: 'java', caption: 'TaskResumo.java', code: `package com.javacademy.taskflow;

import java.time.LocalDateTime;

public record TaskResumo(Long id, String title, TaskStatus status, LocalDateTime createdAt) {
}` },
    { t: 'p', text: 'Com o record no lugar, a consulta fica assim no repositório: `@Query("SELECT new com.javacademy.taskflow.TaskResumo(t.id, t.title, t.status, t.createdAt) FROM Task t ORDER BY t.createdAt DESC")` seguido de `List<TaskResumo> resumos();`. Três detalhes importam no trecho citado: o `new` vem **dentro** da consulta JPQL, o nome da classe é **completo** (com pacote) e a **ordem e os tipos dos argumentos** têm que bater com o construtor do record — `id` é `Long`, não `long`, porque JPQL devolve tipos ambíguos para primitivos.' },
    { t: 'note', kind: 'tip', title: 'Quando vale a pena', text: 'Use expressão de construção em listagens, painéis e relatórios, onde você só exibe alguns campos. Quando o chamador precisa da entidade completa (para editar e salvar de volta), continue devolvendo `Task` — projeção não serve para escrita.' },

    { t: 'h2', text: 'Atualização e remoção com @Modifying' },
    { t: 'p', text: 'Até agora todas as consultas eram **leituras**. JPQL também permite `UPDATE` e `DELETE`, e é aí que aparece uma regra do Spring Data: consultas de modificação precisam da anotação **`@Modifying`**, senão o método falha ao ser chamado. O retorno `int` informa quantas linhas foram afetadas:' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java (fragmento: modificações)', code: `    @Modifying
    @Query("UPDATE Task t SET t.status = :novo WHERE t.status = :atual")
    int atualizarStatus(@Param("atual") TaskStatus atual, @Param("novo") TaskStatus novo);

    @Modifying
    @Query("DELETE FROM Task t WHERE t.status = :concluida")
    int removerConcluidas(@Param("concluida") TaskStatus status);` },
    { t: 'p', text: 'No primeiro método, `SET t.status = :novo` altera a coluna de todas as linhas que casam com o `WHERE` — por exemplo, marcar tudo que está `EM_ANDAMENTO` como `PENDENTE` em uma reabertura de ciclo. No segundo, `DELETE FROM Task t` remove as linhas em massa. Note que nenhum dos dois retorna entidades: o resultado é a **contagem de linhas afetadas**, por isso o tipo `int` na assinatura.' },
    { t: 'p', text: 'Existe uma condição obrigatória para tudo isso funcionar: o método precisa rodar **dentro de uma transação ativa**. A forma canônica é colocar `@Transactional` no método do **service** que chama o repositório — nunca no controller. Isso é prévia da aula 9: por enquanto, basta fixar que `@Modifying` sem transação ativa lança `TransactionRequiredException`.' },
    { t: 'note', kind: 'warn', title: 'Modificação em massa ignora o cache', text: 'Um `UPDATE` via JPQL altera as linhas direto no banco e não atualiza as entidades que já estão na memória de persistência. Em operações do dia a dia da TaskFlow, prefira carregar a tarefa com `findById`, alterar o atributo e salvar — o caminho de modificação em massa é para lotes grandes, quando carregar tudo seria caro demais.' },

    { t: 'h2', text: 'SQL nativo com nativeQuery = true' },
    { t: 'p', text: 'JPQL resolve a grande maioria dos casos justamente porque é portátil. Mas às vezes você precisa do **banco inteiro**: funções específicas do PostgreSQL, janelas, cálculos com `JSONB` ou consultas sobre views criadas por DBA. Para isso, o `@Query` aceita `nativeQuery = true` e a string passa a ser **SQL puro**, escrito para o dialeto configurado:' },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java (fragmento: SQL nativo)', code: `    @Query(value = "SELECT status, COUNT(*) AS total FROM task GROUP BY status ORDER BY total DESC",
           nativeQuery = true)
    List<Object[]> contarPorStatusNativo();` },
    { t: 'p', text: 'Repare nas diferenças do fragmento: `value` (em vez do primeiro argumento direto) carrega o SQL com `FROM task` — **a tabela**, não a classe —, `COUNT(*)` e `GROUP BY` são sintaxe do banco e os rótulos das colunas vêm do próprio SQL. Como o JPA não conhece o formato do resultado, o retorno é uma lista de `Object[]`, em que cada array guarda `[status, total]` daquela linha. A regra de bolso: **tente JPQL primeiro; só desça para `nativeQuery` quando o JPQL não conseguir expressar o que você precisa**, aceitando que a consulta passa a depender do PostgreSQL.' },

    { t: 'h2', text: 'Segurança e erros de nome: o que observar' },
    { t: 'p', text: 'Na aula 1 deste módulo você viu o que acontece quando uma consulta SQL é montada por concatenação: o atacante envia entrada que muda o sentido do comando. Com JPQL o risco é o mesmo **se você montar a consulta juntando strings** — e a defesa também é a mesma: **sempre parâmetros**. Nas consultas `@Query` o texto é constante em tempo de compilação e os valores viajam separados, então os exemplos desta aula já são seguros por construção. Se um dia você precisar de filtros dinâmicos montados em tempo de execução, use `CriteriaBuilder` ou `EntityManager` com parâmetros tipados, e nunca juntando a entrada do usuário com o próprio texto da consulta.' },
    { t: 'code', lang: 'plaintext', caption: 'Mensagens típicas de erro (fragmento de saída)', code: `SemanticException: Unable to resolve attribute 'titulo' against entity 'Task'
IllegalQueryException: Unable to locate Entity with the given name [Taskk]` },
    { t: 'p', text: 'As duas linhas acima são o tipo de mensagem que você vai ler quando errar um nome: a primeira acusa `titulo` — escrito em português — porque o atributo real é `title`; a segunda acusa `Taskk`, com o erro de digitação no nome da entidade. A leitura correta é sempre a mesma: **JPQL valida contra o mapeamento da entidade**, então a correção está em voltar ao código da classe `Task` e conferir o nome exato dos atributos, não em mexer no banco.' },
    { t: 'note', kind: 'tip', title: 'Estratégia de depuração', text: 'Quando uma consulta falhar, abra a entidade ao lado do repositório e compare atributo por atributo. Erro de propriedade (Unable to resolve attribute) é quase sempre atributo Java errado; erro de entidade (Unable to locate Entity) é nome de classe errado ou classe sem `@Entity`.' },
  ],

  commonMistakes: [
    { title: 'Escrever JPQL com nomes de tabela e coluna', text: 'Usar `FROM task` ou `t.created_at` dentro de um `@Query` sem `nativeQuery = true` gera erro, porque JPQL só reconhece **entidades e atributos**. Se a consulta precisa de nomes de coluna, ela é SQL nativo e deve ser declarada como tal — do contrário, corrija para `FROM Task` e `t.createdAt`.' },
    { title: 'Esquecer o @Param ou errar o nome do parâmetro', text: 'A consulta usa `:status` e a assinatura não tem `@Param("status")`, ou tem `@Param("stat")`: o Spring Data não encontra o valor e falha ao criar a consulta. Confira letra por letra — os nomes são pareados exatamente, sem inferência automática.' },
    { title: 'Chamar método com @Modifying sem transação', text: 'A anotação `@Modifying` apenas autoriza o Spring Data a executar `UPDATE`/`DELETE`; ela **não abre transação**. Sem uma transação ativa (na prática, `@Transactional` no service que chama o método), a chamada lança `TransactionRequiredException`. A transação é assunto da aula 9, mas o erro aparece desde já.' },
    { title: 'Concatenar entrada do usuário dentro da consulta', text: 'Montar JPQL ou SQL juntando strings com o termo digitado pelo usuário reabre a falha de injeção de SQL estudada na aula 1. A entrada vira parte do comando e pode alterá-lo. Use sempre parâmetros (`:termo`, `@Param`), nos quais o valor viaja separado do texto da consulta.' },
    { title: 'Devolver entidade inteira onde só campos são exibidos', text: 'Listagens de painel que precisam apenas de id, título e status carregam todos os campos de cada `Task` sem necessidade. Em vez disso, crie um record como `TaskResumo` e use a expressão de construção `SELECT new ...` para projetar apenas o que a tela mostra.' },
  ],

  bestPractices: [
    { title: 'Prefira JPQL antes de considerar SQL nativo', text: 'JPQL mantém a consulta portável e alinhada ao mapeamento: se a entidade mudar de nome de coluna, nada na consulta quebra. Reserve `nativeQuery = true` para recursos que o JPQL realmente não cobre, como funções específicas do PostgreSQL ou consultas sobre views.' },
    { title: 'Use parâmetros nomeados em todas as consultas', text: '`:status`, `:termo` com `@Param` deixam a assinatura do método legível e tornam a consulta imune a injeção. Parâmetros posicionais (`?1`) funcionam, mas ficam confusos com três ou mais argumentos — em projeto de time, o nomeado é o padrão.' },
    { title: 'Declare a consulta colada ao método que a executa', text: 'Manter o JPQL no `@Query` acima do método, no próprio repositório, evita que a consulta fique escondida em service ou em utilitário. Quem lê a assinatura entende o que a consulta faz sem navegar pelo projeto.' },
    { title: 'Projete com record para listagens e relatórios', text: 'Um record como `TaskResumo` é imutável, sem construtor verboso e com equals/hashCode prontos. Combinado com a expressão de construção, ele reduz o volume lido do banco e deixa explícito, no tipo de retorno, quais campos a consulta entrega.' },
    { title: 'Confira a contagem de linhas retornado por @Modifying', text: 'Os métodos de atualização e remoção devolvem `int` com as linhas afetadas. Use esse valor: retornar 0 pode indicar que o `WHERE` não casou com nenhuma linha, o que costuma ser bug de domínio e não sucesso silencioso.' },
  ],

  summary: [
    { t: 'p', text: 'JPQL em um minuto: você escreve consultas falando com **entidades e atributos**, e a JPA traduz para o SQL do banco configurado.' },
    { t: 'ul', items: [
      'JPQL referencia `Task` e `t.createdAt`; SQL referencia `task` e `created_at` — a tradução é papel do Hibernate.',
      'Consultas nomeadas vivem no repositório com `@Query`, acima do método que as executa.',
      'Parâmetros usam `:nome` na consulta e `@Param("nome")` na assinatura; os valores nunca são concatenados ao comando.',
      '`ORDER BY`, `COUNT`, `LOWER` e `CONCAT` são clássicos do JPQL e funcionam como no SQL.',
      'Expressão de construção (`SELECT new ...`) devolve um record com só os campos necessários da listagem.',
      '`UPDATE` e `DELETE` em JPQL exigem `@Modifying` e transação ativa no service (detalhe na aula 9).',
      '`nativeQuery = true` é a saída para o que o JPQL não cobre, com o custo de amarrar a consulta ao PostgreSQL.',
      'Erro de `Unable to resolve attribute` ou `Unable to locate Entity` sempre significa nome errado em relação ao mapeamento.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você sai de uma tabela isolada para o relacionamento: `Comment` passa a apontar para `Task`, e a consulta com join deixa de ser teoria — `c.task.id` já será um caminho navegável no JPQL.' },
  ],

  exercises: [
    {
      id: 'm5l06e1',
      type: 'mc',
      question: 'Na consulta JPQL `SELECT t FROM Task t WHERE t.status = :status`, o que representa `Task` e o que representa `t.status`?',
      options: [
        'Task é o nome da tabela no banco e t.status é a coluna correspondente',
        'Task é a classe entidade mapeada e t.status é o atributo status dessa entidade',
        'Task é o nome do repositório e t.status é o método getter',
        'Task é o alias da coluna primária e t.status é uma chave estrangeira',
      ],
      answer: 1,
      explanation: 'JPQL opera no **modelo de objetos**: `FROM Task` referencia a classe entidade (cuja tabela `task` só aparece depois, na tradução para SQL) e `t.status` referencia o atributo `status` declarado na classe. A alternativa 1 descreve SQL puro, não JPQL; a 3 confunde entidade com repositório (`TaskRepository` é quem executa, não quem é referenciado); a 4 erra o papel do alias `t`, que aponta para a instância inteira da entidade.',
    },
    {
      id: 'm5l06e2',
      type: 'tf',
      question: 'Um método de repositório com consulta JPQL de atualização (`UPDATE Task t SET ...`) precisa da anotação @Modifying e precisa ser chamado com uma transação ativa para funcionar.',
      answer: true,
      explanation: 'Duas exigências, ambas reais: `@Modifying` avisa o Spring Data que a consulta altera dados (sem ele, o método falha ao ser chamado), e a execução exige **transação ativa** — na prática, o método do service que invoca o repositório anotado com `@Transactional`. Sem isso, aparece `TransactionRequiredException`. A transação é o assunto da aula 9, mas a regra já vale desde aqui.',
    },
    {
      id: 'm5l06e3',
      type: 'code',
      question: 'Um colega escreveu o método abaixo no `TaskRepository` para listar tarefas por prioridade. O que acontece quando ele roda a aplicação?',
      code: `public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE t.prioridade = :priority ORDER BY t.createdAt DESC")
    List<Task> findByPriority(@Param("priority") Priority priority);
}`,
      lang: 'java',
      options: [
        'Funciona normalmente: o JPQL aceita nomes de atributos em português ou inglês',
        'A consulta é validada na inicialização e falha, porque o atributo real da entidade é priority, não prioridade',
        'O erro só aparece quando o método é chamado, e apenas se a tabela estiver vazia',
        'Erro de compilação, porque @Query exige nativeQuery = true em consultas com parâmetro',
      ],
      answer: 1,
      explanation: 'JPQL valida os nomes contra o **mapeamento da entidade**: o atributo declarado em `Task` é `priority`, então `t.prioridade` não resolve e o Spring Data falha ao criar a consulta, já na inicialização do contexto. Não é aceitação de tradução (alternativa 1), não depende de dados na tabela (alternativa 3) e `nativeQuery` não tem nada a ver com parâmetros (alternativa 4).',
    },
    {
      id: 'm5l06e4',
      type: 'short',
      question: 'Explique, em duas frases, qual é a diferença prática entre escrever a mesma consulta em SQL e em JPQL, e por que usar parâmetros nomeados protege contra injeção de SQL.',
      keywords: [
        ['entidade', 'classe', 'atributo', 'objeto'],
        ['sql', 'tabela', 'coluna', 'banco'],
        ['parametr', 'valor', 'separad', 'inje'],
      ],
      answerText: 'Em JPQL você referencia entidades e atributos (Task, t.status) e a JPA traduz para o SQL da tabela correspondente, o que torna a consulta portável entre bancos; em SQL você escreve tabelas e colunas diretamente. Com parâmetros nomeados o valor digitado viaja separado do texto da consulta, então a entrada nunca vira parte do comando e não consegue alterá-lo.',
      explanation: 'Os dois pontos pedidos são independentes e ambos contam: a **tradução de modelo para relacional** (por isso JPQL usa `Task` e não `task`) e o **vinculo de parâmetro** (o valor é enviado como dado, não como sintaxe — é exatamente o oposto da concatenação que abre a falha de injeção vista na aula 1 deste módulo).',
    },
    {
      id: 'm5l06e5',
      type: 'mc',
      question: 'Você precisa agrupar tarefas por status com uma função específica do PostgreSQL que o JPQL não expõe. Como isso é feito no repositório?',
      options: [
        'Criando uma derived query chamada groupByStatus, porque nomes de método cobrem agrupamento',
        'Escrevendo o SQL em um arquivo .sql e importando no repositório automaticamente',
        'Usando @Query com nativeQuery = true, escrevendo o SQL puro com os nomes das tabelas',
        'Desativando o Hibernate para que o banco execute o SQL diretamente',
      ],
      answer: 2,
      explanation: '`nativeQuery = true` faz o `@Query` enviar a string como **SQL puro**, permitindo funções e sintaxe exclusivas do dialeto configurado — com o retorno típico de `List<Object[]>`, já que o JPA não conhece o formato. Derived queries (alternativa 1) só descrevem filtros pelo nome do método; não existe import automático de arquivos `.sql` em repositório (alternativa 2); e desativar o Hibernate (alternativa 4) derrubaria todo o mapeamento de entidades do módulo.',
    },
  ],

  challenge: {
    id: 'm5l06c1',
    title: 'Painel de consultas da TaskFlow',
    fileName: 'TaskRepository.java',
    prompt: `O time da TaskFlow quer um painel administrativo com estatísticas de tarefas. Sem criar novos serviços, implemente no TaskRepository quatro métodos consultados por JPQL (todos com @Query e parâmetros nomeados, nenhum com concatenação de string):

1. Listar as tarefas de um determinado status, da mais recente para a mais antiga (use ORDER BY t.createdAt DESC).
2. Contar quantas tarefas existem em um dado status, devolvendo long (use COUNT).
3. Buscar tarefas cujo título contenha um termo, ignorando diferença entre maiúsculas e minúsculas (use LOWER nas duas partes do LIKE, montando o curinga com CONCAT).
4. Devolver um resumo com id, title, status e createdAt de todas as tarefas em uma lista de um record TaskResumo, usando expressão de construção (SELECT new com o nome completo da classe).

O record TaskResumo deve ficar em um arquivo próprio, com os mesmos quatro campos na ordem citada. A interface continua estendendo JpaRepository<Task, Long>.`,
    starterCode: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    // 1. Tarefas por status, mais recentes primeiro (JPQL com @Query)

    // 2. Quantidade de tarefas em um status (JPQL com COUNT)

    // 3. Busca no titulo ignorando maiusculas/minusculas (LOWER + CONCAT)

    // 4. Resumo de tarefas via expressao de construcao (SELECT new ...)
}`,
    criteria: [
      'O método de listagem usa @Query com SELECT t FROM Task t WHERE t.status = :status e ORDER BY t.createdAt DESC',
      'O método de contagem usa COUNT(t) na consulta JPQL e devolve long recebendo o status por parâmetro nomeado',
      'A busca por título aplica LOWER tanto no atributo quanto no padrão montado com CONCAT, usando LIKE contra o parâmetro :termo',
      'A consulta de resumo usa SELECT new seguido do nome completo com pacote de TaskResumo, na ordem id, title, status, createdAt',
      'O record TaskResumo é declarado em arquivo próprio com os quatro campos na ordem exigida, e nenhum método usa nativeQuery = true',
    ],
    modelSolution: [
      { t: 'p', text: 'Primeiro o record de retorno da projeção. Repare que os tipos seguem o mapeamento: `id` é `Long` (não `long`) e `createdAt` é `LocalDateTime`, exatamente como os atributos da entidade.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskResumo.java',
        code: `package com.javacademy.taskflow;

import java.time.LocalDateTime;

public record TaskResumo(Long id, String title, TaskStatus status, LocalDateTime createdAt) {
}`,
      },
      { t: 'p', text: 'Depois a interface com as quatro consultas. O ponto crítico é a linha do `SELECT new`: o pacote completo evita ambiguidade e a ordem dos argumentos (`t.id, t.title, t.status, t.createdAt`) tem que casar item a item com o construtor do record acima.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskRepository.java',
        code: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface TaskRepository extends JpaRepository<Task, Long> {

    @Query("SELECT t FROM Task t WHERE t.status = :status ORDER BY t.createdAt DESC")
    List<Task> findByStatusOrdenadas(@Param("status") TaskStatus status);

    @Query("SELECT COUNT(t) FROM Task t WHERE t.status = :status")
    long contarPorStatus(@Param("status") TaskStatus status);

    @Query("SELECT t FROM Task t WHERE LOWER(t.title) LIKE LOWER(CONCAT('%', :termo, '%')) ORDER BY t.title ASC")
    List<Task> buscarPorTitulo(@Param("termo") String termo);

    @Query("SELECT new com.javacademy.taskflow.TaskResumo(t.id, t.title, t.status, t.createdAt) FROM Task t ORDER BY t.createdAt DESC")
    List<TaskResumo> resumos();
}`,
      },
      { t: 'p', text: 'Com esses métodos o painel cobre filtragem, estatística, busca textual e listagem enxuta — os quatro padrões de consulta que aparecem em qualquer API real, todos escritos uma única vez no repositório e reutilizados por quantos services quiser.' },
    ],
  },
};
