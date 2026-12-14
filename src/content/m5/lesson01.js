export default {
  id: 'm5l01',
  moduleId: 'm5',
  number: 1,
  title: 'Bancos relacionais e fundamentos de SQL',
  durationMinutes: 36,

  objectives: [
    'Explicar por que dados guardados em memória desaparecem quando a aplicação encerra',
    'Descrever o modelo relacional usando tabelas, colunas, chaves primárias e estrangeiras',
    'Escrever comandos CREATE TABLE, INSERT, SELECT, UPDATE e DELETE em SQL',
    'Aplicar WHERE, ORDER BY e LIMIT para filtrar, ordenar e limitar resultados de uma consulta',
    'Reconhecer o risco do SQL injection e o papel das consultas parametrizadas',
  ],

  prerequisites: [
    'Ter concluído a aula "Organização em camadas e arquitetura da TaskFlow API"',
    'Ter a TaskFlow API do módulo 4 rodando com TaskController, TaskService e InMemoryTaskRepository',
    'Conseguir abrir um terminal e executar comandos um a um, conferindo a saída',
    'Entender classes, enums e a interface List, vistos nos módulos 2 e 3',
  ],

  intro: [
    { t: 'p', text: 'No módulo 4 você construiu a TaskFlow API guardando as tarefas em um `Map<Long, Task>` dentro do `InMemoryTaskRepository`. Funcionou bem para estudar HTTP e REST, mas a falha é estrutural: **o mapa vive dentro do processo da aplicação**. Quando você para o `./mvnw spring-boot:run`, tudo o que foi criado some — a próxima execução começa com a lista vazia.' },
    { t: 'p', text: 'A solução do mundo real é um **banco de dados**: um processo dedicado, que organiza a informação em disco e continua de pé mesmo depois de desligar tudo. No módulo 5, apenas uma peça do projeto muda: o repositório em memória dá lugar a um banco **PostgreSQL**. O `TaskController` e o `TaskService` que você já escreveu continuam exatamente como estão.' },
    { t: 'p', text: 'Antes de ligar a aplicação no banco, você precisa falar a língua dele: **SQL**. Nesta aula você revisa o modelo relacional (tabelas, linhas, colunas, chaves), cria a tabela `task` com as mesmas colunas do objeto `Task` do módulo 4 e pratica os comandos de escrita e leitura no `psql` — `INSERT`, `SELECT` com `WHERE`, `ORDER BY` e `LIMIT`, `UPDATE` e `DELETE`. Ao final, entende por que `NULL` pede tratamento próprio e por que concatenar texto em consulta é perigoso.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Os comandos SQL são para você digitar, não apenas ler. Abra um editor de SQL (o `psql` ou o DBeaver) e execute cada bloco na ordem, conferindo o resultado antes de seguir. Se o PostgreSQL ainda não está instalado na sua máquina, acompanhe a leitura agora e execute depois — a instalação e a criação do banco `taskflow` são o assunto da aula seguinte.' },
  ],

  theory: [
    { t: 'h2', text: 'Por que a memória não basta' },
    { t: 'p', text: 'O `InMemoryTaskRepository` do módulo 4 resolveu bem o problema didático, mas herda todos os limites de um `Map` dentro de uma JVM: ele morre com o processo e existe em uma cópia por processo. Um sistema de verdade precisa de **durabilidade** (os dados sobrevivem a reinícios), **disponibilidade** (outras ferramentas enxergam os mesmos dados) e **consulta histórica** (responder perguntas sobre o passado sem varrer tudo em memória).' },
    { t: 'ul', items: [
      'Reiniciar a aplicação para corrigir um bug apaga todas as tarefas criadas.',
      'Duas instâncias da API rodando ao mesmo tempo enxergam mapas diferentes, cada uma com o seu.',
      'Perguntas do tipo "quantas tarefas foram concluídas este mês?" exigiriam varrer o mapa inteiro a cada requisição.',
      'Outras ferramentas (um painel, um script, outro serviço) não conseguem ler o mapa sem acessar o processo Java.',
    ] },
    { t: 'p', text: 'A saída é gravar os dados em um **banco de dados relacional**: um processo separado, estável, que guarda informação em disco e responde a perguntas mesmo depois de desligar a máquina. O módulo 5 inteiro existe para fazer essa troca — e você vai perceber que a arquitetura em camadas do módulo 4 foi justamente o preparo para isso.' },

    { t: 'h2', text: 'O modelo relacional: tabelas, linhas e colunas' },
    { t: 'p', text: 'O modelo relacional foi proposto por Edgar F. Codd em 1970 e continua sendo a base da maioria dos bancos em produção. Ele organiza dados em **tabelas**: cada tabela declara um conjunto fixo de **colunas** (as características que serão guardadas) e acumula **linhas** (um valor concreto por coluna, ou seja, um registro). Para a TaskFlow, a tabela `task` tem as colunas `id`, `title`, `description`, `status`, `priority` e `created_at`.' },
    { t: 'table', headers: ['Conceito', 'O que é', 'Exemplo na TaskFlow'], rows: [
      ['Tabela', 'Estrutura que define nomes e tipos de colunas; o "molde" do que será guardado', 'A tabela `task`'],
      ['Linha (registro)', 'Um conjunto de valores, um para cada coluna da tabela', 'A tarefa "Revisar documentação da API"'],
      ['Coluna (campo)', 'Uma característica única, com nome e tipo de dado', '`title`, do tipo `VARCHAR(100)`'],
      ['Chave primária (PK)', 'Coluna que identifica a linha de forma única e nunca se repete', '`id`'],
      ['Chave estrangeira (FK)', 'Coluna que aponta para a chave primária de outra tabela', '`task_id`, apontando para uma linha de `task`'],
    ] },
    { t: 'p', text: 'A **chave primária** garante que cada linha tenha identidade própria: sem ela, duas tarefas com o mesmo título seriam indistinguíveis. A **chave estrangeira** é o que liga tabelas entre si e permite os relacionamentos do modelo: **um-para-um** (`1:1`), **um-para-muitos** (`1:N`) e **muitos-para-muitos** (`N:N`). Nesta aula trabalhamos com uma tabela só; os relacionamentos de verdade da TaskFlow chegam na aula "Relacionamentos: @ManyToOne e @OneToMany".' },

    { t: 'h2', text: 'SQL: uma linguagem, vários dialetos' },
    { t: 'p', text: '**SQL** (Structured Query Language) é a linguagem padrão para consultar e manipular bancos relacionais. O padrão ANSI define um núcleo comum — `SELECT`, `WHERE`, `CREATE TABLE`, `INSERT`, `UPDATE`, `DELETE` funcionam em qualquer banco —, mas cada implementação tem o seu **dialet**: PostgreSQL, MySQL/MariaDB, Oracle, SQL Server e SQLite divergem em tipos de dado, funções e formas de limitar resultados. Por exemplo, limitar linhas é `LIMIT` no PostgreSQL, `TOP` no SQL Server e `FETCH FIRST` no padrão mais recente. Os exemplos desta formação usam **PostgreSQL**, e você os executa no **`psql`**, o cliente de linha de comando que acompanha o banco.' },
    { t: 'note', kind: 'info', title: 'Ambiente de prática', text: 'Todos os blocos SQL desta aula são scripts para rodar no `psql` (ou em qualquer editor, como o DBeaver), conectados a um banco de teste. Os nomes de colunas são exatamente os campos da classe `Task` do módulo 4 — nada foi inventado aqui.' },

    { t: 'h2', text: 'CREATE TABLE e INSERT: criando e preenchendo a tabela' },
    { t: 'p', text: 'O comando `CREATE TABLE` declara a estrutura de uma tabela: coluna por coluna, com o tipo de dado e as restrições. Este é o DDL (Data Definition Language) — ele descreve **o que** existe, enquanto `INSERT`, `UPDATE` e `DELETE` são DML, que mexem **nos dados**.' },
    { t: 'code', lang: 'sql', caption: 'Criação da tabela task (script para psql)', code: `CREATE TABLE task (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    description TEXT,
    status      VARCHAR(20) NOT NULL,
    priority    VARCHAR(10) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);` },
    { t: 'p', text: 'Linha por linha: `id BIGSERIAL PRIMARY KEY` cria uma coluna inteira grande que **o próprio PostgreSQL preenche automaticamente** a cada nova linha e a marca como chave primária; `VARCHAR(100)` aceita no máximo 100 caracteres, enquanto `TEXT` não impõe limite — usamos `TEXT` em `description` porque descrições têm tamanho variável; `NOT NULL` obriga o preenchimento (por isso `description` fica sem essa restrição: é opcional); e `DEFAULT now()` grava o horário atual quando o valor não é informado. Repare que `status` e `priority` estão como texto por ora: na aula "ORM, JPA e Hibernate: criando entidades" eles passam a ser controlados pelos enums `TaskStatus` e `Priority`.' },
    { t: 'code', lang: 'sql', caption: 'Inserindo as primeiras tarefas (script para psql)', code: `INSERT INTO task (title, description, status, priority, created_at)
VALUES ('Revisar documentacao da API', 'Conferir os exemplos dos endpoints',
        'PENDENTE', 'ALTA', now());

INSERT INTO task (title, description, status, priority, created_at)
VALUES ('Corrigir bug no cadastro', NULL, 'EM_ANDAMENTO', 'MEDIA', now());` },
    { t: 'p', text: 'Em cada `INSERT`, a lista de colunas entre parênteses diz **o que** será preenchido e a palavra-chave `VALUES` traz os valores **na mesma ordem**. Textos vão entre aspas simples, números sem aspas, e `NULL` declara explicitamente a ausência de valor — foi o caso da segunda tarefa, cuja `description` ficou vazia de propósito. Execute o script e depois rode `SELECT * FROM task;` para conferir: o `id` já veio preenchido pelo banco.' },

    { t: 'h2', text: 'SELECT com WHERE, ORDER BY e LIMIT' },
    { t: 'p', text: 'O `SELECT` é a consulta (DQL): ele lê linhas e devolve um resultado. Três cláusulas cobrem 90% das consultas do dia a dia — `WHERE` filtra, `ORDER BY` ordena e `LIMIT` corta.' },
    { t: 'code', lang: 'sql', caption: 'Consulta de tarefas pendentes e urgentes (script para psql)', code: `SELECT id, title, status, priority, created_at
FROM task
WHERE status = 'PENDENTE'
  AND priority = 'ALTA'
ORDER BY created_at DESC
LIMIT 10;` },
    { t: 'p', text: 'Veja o percurso: `SELECT id, title, status, priority, created_at` escolhe as colunas do resultado (usar `*` é prático para exploração, mas em código de aplicação é melhor pedir só o que se precisa); `FROM task` diz de qual tabela vêm as linhas; `WHERE` filtrando `status` por PENDENTE e `priority` por ALTA (os valores textuais vão entre aspas simples no SQL) mantém apenas as linhas que satisfazem **as duas** condições; `ORDER BY created_at DESC` ordena da mais recente para a mais antiga (o padrão é `ASC`, ascendente); e `LIMIT 10` devolve no máximo 10 linhas — no PostgreSQL, a forma de paginar. Outros dialetos escrevem esse último passo de forma diferente, como já vimos.' },
    { t: 'p', text: 'Dentro do `WHERE` você tem um vocabulário curto e poderoso: comparações (`=`, `<>`, `<`, `>`, `>=`, `<=`), intervalos com `BETWEEN`, correspondência de texto com `LIKE` e o curinga `%` (por exemplo, títulos que começam com Revisar), pertinência a uma lista com `IN` seguido dos valores entre aspas simples, e os conectivos `AND`, `OR` e `NOT`. Tudo isso é combinável, desde que você use parênteses para deixar a precedência explícita.' },

    { t: 'h2', text: 'UPDATE e DELETE: o WHERE é obrigatório na prática' },
    { t: 'p', text: '`UPDATE` altera colunas de linhas existentes; `DELETE` remove linhas. Os dois aceitam qualquer número de colunas ou linhas — e é exatamente aí que mora o perigo: **sem `WHERE`, o banco não tem filtro e aplica a operação na tabela inteira**.' },
    { t: 'code', lang: 'sql', caption: 'Atualização e remoção pontuais (script para psql)', code: `UPDATE task
SET status = 'CONCLUIDA'
WHERE id = 1;

DELETE FROM task
WHERE id = 2;` },
    { t: 'p', text: 'No `UPDATE`, `SET status` com o valor CONCLUIDA (entre aspas simples no SQL) define o novo valor e o `WHERE id = 1` restringe a operação a uma única linha. No `DELETE FROM task WHERE id = 2`, a cláusula `WHERE` faz o mesmo trabalho. Se você remover o `WHERE` dos dois, a primeira linha transforma **todas** as tarefas em concluídas e a segunda apaga **a tabela inteira** — em produção, sem backup, é o tipo de acidente que encerra projeto. Por isso a regra de ouro: **todo `UPDATE` e todo `DELETE` nasce com `WHERE`**. A proteção final (transações com confirmação) é o tema da aula "Transações e @Transactional".' },

    { t: 'h2', text: 'NULL, JOIN e a ameaça do SQL injection' },
    { t: 'p', text: 'O terceiro tópico da aula junta três assuntos que aparecem na primeira semana de uso real do banco: valores ausentes, consultas entre tabelas e a segurança das consultas.' },
    { t: 'code', lang: 'sql', caption: 'Tarefas sem descrição (script para psql)', code: `SELECT id, title, description
FROM task
WHERE description IS NULL
ORDER BY id;` },
    { t: 'p', text: 'Repare na linha `WHERE description IS NULL`: em SQL, `NULL` significa "valor desconhecido ou ausente" e **não é igual a nada** — nem a si próprio. Por isso `WHERE description = NULL` não retorna uma única linha: a comparação resulta em valor desconhecido, que o `WHERE` trata como falso. A sintaxe correta é `IS NULL` e, para o caso oposto, `IS NOT NULL`. O mesmo vale para um `UPDATE` que defina a coluna como `NULL` e para qualquer filtro envolvendo ausência de valor.' },
    { t: 'p', text: 'Agora o `JOIN`: até aqui só existiu a tabela `task`, mas nada impede a TaskFlow de ter uma segunda tabela, como `task_comment` (comentários de uma tarefa). Relacionar as duas é o trabalho do `JOIN`, sempre acompanhado da cláusula `ON`, que combina linhas de tabelas diferentes por meio de uma chave estrangeira — no exemplo, `task_comment.task_id` apontando para `task.id`.' },
    { t: 'code', lang: 'sql', caption: 'Comentários de tarefas com JOIN (script completo para psql)', code: `CREATE TABLE task_comment (
    id         BIGSERIAL PRIMARY KEY,
    task_id    BIGINT NOT NULL REFERENCES task (id),
    body       TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT now()
);

INSERT INTO task_comment (task_id, body)
VALUES (1, 'Documento conferido, falta o exemplo de DELETE.');

INSERT INTO task_comment (task_id, body)
VALUES (1, 'Adicionar exemplo de PATCH na revisao.');

SELECT t.title AS tarefa, c.body AS comentario
FROM task t
JOIN task_comment c ON c.task_id = t.id
WHERE t.id = 1
ORDER BY c.created_at;` },
    { t: 'p', text: 'Três marcas merecem atenção: `REFERENCES task (id)` cria a chave estrangeira e impede inserir comentário de tarefa inexistente; `FROM task t` e `JOIN task_comment c` dão apelidos às tabelas, usados como `t.title` e `c.body` na seleção; e `JOIN task_comment c ON c.task_id = t.id` é a condição de combinação — só linhas cujos ids batem entram no resultado. Esse é o ponto de partida dos relacionamentos JPA; o aprofundamento (e o mesmo raciocínio traduzido em anotações) é a aula "Relacionamentos: @ManyToOne e @OneToMany".' },
    { t: 'p', text: 'Por fim, a segurança. Muita gente monta consulta concatenando texto em Java: a string da consulta nasce fixa, mas o valor digitado pelo usuário é colado no meio dela com `+`. Se o usuário enviar um texto que fecha a aspa, acrescenta um `DROP TABLE task` e termina com comentário de linha, o banco recebe **duas** instruções — e a segunda apaga a tabela. Esse é o **SQL injection**, o ataque mais comum a aplicações web. A defesa é não misturar dados na consulta: usar **consultas parametrizadas**, em que o valor vai separado (via placeholder `?`) e nunca é interpretado como comando. O JDBC oferece isso via `PreparedStatement`, e o JPA — que você começa na próxima aula — já nasce parametrizado: é uma das razões principais para o módulo 5 migrar de `String` concatenada para repositórios.' },
  ],

  commonMistakes: [
    { title: 'Esquecer o WHERE em UPDATE e DELETE', text: 'Sem a cláusula `WHERE`, o banco aplica a operação em **todas** as linhas da tabela: um `UPDATE` vira atualização em massa e um `DELETE` apaga a tabela inteira. Antes de executar em um banco que tenha dados importantes, rode o mesmo filtro em um `SELECT` e confira quais linhas seriam afetadas.' },
    { title: 'Comparar colunas com NULL usando igualdade', text: 'Escrever `WHERE description = NULL` não retorna nada, porque `NULL` não é igual a nenhum valor — nem a si próprio. A comparação com `NULL` produz valor desconhecido, tratado como falso pelo `WHERE`. Use sempre `IS NULL` ou `IS NOT NULL` quando o assunto for ausência de valor.' },
    { title: 'Achar que id pode ser preenchido à mão de forma segura', text: 'Informar o `id` manualmente em um `INSERT` funciona, mas quebra assim que duas pessoas inserem ao mesmo tempo: você escolhe um número que outra inserção já pegou. Deixe o banco gerar a chave com `BIGSERIAL` (e, mais adiante, com `@GeneratedValue`) — é para isso que ela existe.' },
    { title: 'Concatenar a entrada do usuário na consulta SQL', text: 'Montar SQL com `+` ou `String.format` permite que qualquer pessoa feche a aspa e acrescente comandos: é o SQL injection. A consulta deve ser fixa e os valores entram por placeholder (`PreparedStatement`) — no JPA isso acontece automaticamente nos repositories.' },
    { title: 'Copiar comandos de outro dialet e esperar o mesmo resultado', text: '`LIMIT` do PostgreSQL não existe no SQL Server, que usa `TOP`; tipos como `BIGSERIAL` também são específicos. Ao consultar material da internet, identifique primeiro o banco de origem do exemplo — nesta formação, todos os comandos são para PostgreSQL.' },
  ],

  bestPractices: [
    { title: 'Peça apenas as colunas que o código realmente usa', text: 'Em vez de `SELECT *`, liste os campos: a consulta fica mais legível, transfere menos dados e não quebra quando uma coluna é renomeada ou removida. O `*` é aceitável para exploração interativa, não para código de aplicação.' },
    { title: 'Confirme o filtro com SELECT antes de rodar UPDATE ou DELETE', text: 'Reaproveite a condição do `WHERE` em um `SELECT` e veja quais linhas seriam tocadas. Se o resultado não for exatamente o esperado, nada foi alterado ainda — o banco só muda quando o comando de escrita é executado.' },
    { title: 'Use nomes de coluna e tabela em snake_case, coerentes com o resto do projeto', text: '`created_at`, `task_id` e `title` seguem o padrão dos bancos e o que o JPA vai gerar por padrão. Manter o mesmo nome no objeto Java e na coluna (só mudando para snake_case) reduz surpresas de mapeamento nas próximas aulas.' },
    { title: 'Padronize os valores de status e priority desde já', text: 'Gravar `pendente`, `Pendente` e `PENDENTE` na mesma coluna parece inofensivo até um filtro de status PENDENTE não encontrar nada. Use sempre as letras maiúsculas dos enums `TaskStatus` e `Priority` — na aula 3, o `@Enumerated` vai garantir isso no código.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Dados em um `Map` morrem com o processo: por isso a TaskFlow passa a persistir em um banco relacional.',
      'O modelo relacional organiza tudo em **tabelas** (estrutura), **linhas** (registros) e **colunas** (campos), com **chave primária** única e **chave estrangeira** ligando tabelas.',
      'SQL é o padrão ANSI; cada banco (PostgreSQL, MySQL, Oracle) tem o seu dialet — aqui, todos os exemplos são PostgreSQL.',
      '`CREATE TABLE` define a estrutura; `INSERT` adiciona linhas, com colunas e valores na mesma ordem.',
      '`SELECT` combina `WHERE` (filtro), `ORDER BY` (ordenação) e `LIMIT` (tamanho do resultado).',
      '`UPDATE` e `DELETE` **sempre** levam `WHERE`, senão a operação atinge a tabela inteira.',
      '`NULL` nunca é igual a nada: o filtro correto é `IS NULL` / `IS NOT NULL`.',
      '`JOIN` com a cláusula `ON` combina tabelas pela chave estrangeira; concatenar texto em consulta abre a porta do SQL injection — o JPA fecha essa porta nas próximas aulas.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você instala o PostgreSQL 17 na sua máquina, cria o banco `taskflow`, conhece os tipos de dados e sua relação com os tipos do Java, e configura a conexão da TaskFlow no `application.properties`.' },
  ],

  exercises: [
    {
      id: 'm5l01e1',
      type: 'mc',
      question: 'Na tabela `task` da TaskFlow, qual coluna deve ser a chave primária?',
      options: ['title', 'description', 'id', 'status'],
      answer: 2,
      explanation: 'A **chave primária** precisa identificar cada linha de forma única e imutável, e é para isso que serve o `id` gerado pelo banco. `title` pode se repetir (duas tarefas podem se chamar "Revisar API"), `description` é opcional e `status` é compartilhado por várias tarefas — nenhum dos três serve como identidade.',
    },
    {
      id: 'm5l01e2',
      type: 'tf',
      question: 'A consulta `SELECT * FROM task WHERE description = NULL` retorna todas as tarefas em que a descrição não foi preenchida.',
      answer: false,
      explanation: 'Em SQL, `NULL` não é igual a nenhum valor — nem a si próprio. A comparação com o valor ausente resulta em valor desconhecido, que o `WHERE` trata como falso, e a consulta devolve **nenhuma linha**. A forma correta é `WHERE description IS NULL`.',
    },
    {
      id: 'm5l01e3',
      type: 'code',
      question: 'Considere o script e a consulta abaixo. Qual é o resultado devolvido?',
      code: `CREATE TABLE task (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(100) NOT NULL,
    status VARCHAR(20) NOT NULL,
    priority VARCHAR(10) NOT NULL
);

INSERT INTO task (title, status, priority) VALUES ('Estudar SQL', 'PENDENTE', 'ALTA');
INSERT INTO task (title, status, priority) VALUES ('Revisar PR', 'EM_ANDAMENTO', 'ALTA');
INSERT INTO task (title, status, priority) VALUES ('Fechar sprint', 'PENDENTE', 'BAIXA');

SELECT title
FROM task
WHERE priority = 'ALTA'
ORDER BY title DESC;`,
      lang: 'sql',
      options: [
        'Revisar PR e depois Estudar SQL',
        'Estudar SQL e depois Revisar PR',
        'Apenas Estudar SQL',
        'Apenas Fechar sprint',
      ],
      answer: 0,
      explanation: 'O filtro de prioridade ALTA descarta "Fechar sprint" e mantém "Estudar SQL" e "Revisar PR". O `ORDER BY title DESC` ordena o texto em ordem alfabética **decrescente**, ou seja, do final para o começo do alfabeto: "Revisar PR" começa com **R**, que vem depois de **E**, por isso aparece primeiro. A alternativa 3 falha ao ignorar a segunda linha filtrada e a 4 confunde `priority` com `status`.',
    },
    {
      id: 'm5l01e4',
      type: 'short',
      question: 'Explique, em uma ou duas frases, por que um `UPDATE` sem a cláusula `WHERE` é perigoso em um banco compartilhado.',
      keywords: [
        ['where', 'filtro', 'condicao', 'condição', 'cláusula', 'clausula'],
        ['todos', 'toda', 'todas', 'integra', 'inteira', 'linha', 'registro', 'banco inteiro'],
      ],
      answerText: 'Sem o `WHERE` não há filtro, então o `SET` é aplicado a todas as linhas da tabela de uma só vez, alterando dados que deveriam mudar apenas em um registro.',
      explanation: 'O banco não tem como adivinhar a sua intenção: ele executa a operação em **cada linha** da tabela quando nenhuma condição restringe o comando. Em um banco compartilhado, isso significa alterar registros de outras pessoas e de outras telas do sistema — por isso todo `UPDATE` e todo `DELETE` deve nascer com `WHERE`.',
    },
    {
      id: 'm5l01e5',
      type: 'mc',
      question: 'Uma função da TaskFlow API recebe o título digitado pelo usuário e quer buscar tarefas com esse título. Qual prática evita o ataque de SQL injection?',
      options: [
        'Concatenar o valor digitado na string da consulta',
        'Usar uma consulta parametrizada, com o valor informado separadamente do comando',
        'Remover aspas simples da entrada com replace antes de concatenar',
        'Limitar o tamanho do campo de texto no HTML da página',
      ],
      answer: 1,
      explanation: 'A consulta parametrizada separa **comando** de **dado**: o banco recebe o SQL fixo e o valor como um parâmetro, que nunca é interpretado como instrução — é a defesa padrão contra SQL injection, oferecida pelo `PreparedStatement` do JDBC e usada automaticamente pelos repositories do JPA. Concatenar (alternativa 1) é exatamente a falha; escapar aspas (alternativa 3) é remendo que sempre acaba encontrando um caso novo; limitar o HTML (alternativa 4) não protege quem chama a API direto.',
    },
  ],

  challenge: {
    id: 'm5l01c1',
    title: 'Script SQL inicial da TaskFlow',
    fileName: 'taskflow-schema.sql',
    prompt: 'Escreva um script SQL completo, de ponta a ponta, para rodar no `psql` (ou no DBeaver) conectado ao banco da TaskFlow. O script deve: (1) criar a tabela `task` com as colunas `id`, `title`, `description`, `status`, `priority` e `created_at`, usando `id` como chave primária gerada pelo banco e `description` como único campo que aceita ausência de valor; (2) inserir ao menos quatro tarefas de exemplo, cobrindo os status `PENDENTE`, `EM_ANDAMENTO` e `CONCLUIDA` e pelo menos dois níveis de prioridade, com uma delas sem descrição; (3) rodar três consultas — as tarefas pendentes ordenadas por título, as tarefas sem descrição e a contagem de tarefas concluídas. Cada consulta precisa filtrar pelo menos uma linha, e o arquivo inteiro deve executar sem erro de sintaxe.',
    starterCode: `-- taskflow-schema.sql
-- Execute com: psql -U postgres -d taskflow -f taskflow-schema.sql

-- 1) Criacao da tabela task

-- 2) Quatro tarefas de exemplo (uma sem description)

-- 3) Consulta: tarefas PENDENTE ordenadas por titulo

-- 4) Consulta: tarefas sem descricao (IS NULL)

-- 5) Consulta: contagem de tarefas CONCLUIDA`,
    criteria: [
      'A tabela é criada com CREATE TABLE e define id como BIGSERIAL PRIMARY KEY',
      'title, status, priority e created_at são declarados NOT NULL e description não tem essa restrição',
      'São inseridas ao menos quatro tarefas, usando os três status PENDENTE, EM_ANDAMENTO e CONCLUIDA',
      'A consulta de pendentes combina WHERE status com ORDER BY em uma coluna da tabela',
      'A consulta de descrições ausentes usa IS NULL e não uma comparação com igualdade',
      'A contagem usa COUNT(*) acompanhado de WHERE status igual a CONCLUIDA',
    ],
    modelSolution: [
      { t: 'p', text: 'Uma versão de referência está abaixo. O essencial é a coerência entre as restrições da tabela, os valores inseridos e os filtros das consultas — a ordem das colunas no `INSERT` precisa bater com a lista de colunas declarada.' },
      {
        t: 'code',
        lang: 'sql',
        caption: 'taskflow-schema.sql',
        code: `CREATE TABLE task (
    id          BIGSERIAL PRIMARY KEY,
    title       VARCHAR(100) NOT NULL,
    description TEXT,
    status      VARCHAR(20) NOT NULL,
    priority    VARCHAR(10) NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT now()
);

INSERT INTO task (title, description, status, priority)
VALUES ('Revisar documentacao da API', 'Conferir os exemplos dos endpoints', 'PENDENTE', 'ALTA');

INSERT INTO task (title, description, status, priority)
VALUES ('Corrigir bug no cadastro', NULL, 'EM_ANDAMENTO', 'MEDIA');

INSERT INTO task (title, description, status, priority)
VALUES ('Fechar sprint 12', 'Resumo entregue ao time', 'CONCLUIDA', 'ALTA');

INSERT INTO task (title, description, status, priority)
VALUES ('Atualizar README', NULL, 'PENDENTE', 'BAIXA');

SELECT title, priority
FROM task
WHERE status = 'PENDENTE'
ORDER BY title;

SELECT id, title
FROM task
WHERE description IS NULL
ORDER BY id;

SELECT COUNT(*) AS total_concluidas
FROM task
WHERE status = 'CONCLUIDA';`,
      },
      { t: 'p', text: 'Repare nos detalhes que separam um script que roda de um que falha: os valores de `status` seguem o formato maiúsculo dos enums, `NULL` aparece explícito apenas onde a descrição é opcional, o `ORDER BY` usa coluna existente e cada consulta carrega o seu próprio `WHERE`. Se a primeira consulta não devolver as duas tarefas pendentes, revise o valor gravado em `status`.' },
    ],
  },
}
