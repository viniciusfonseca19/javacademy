export default {
  id: 'm5l08',
  moduleId: 'm5',
  number: 8,
  title: '@OneToOne, @ManyToMany, FetchType e cascades',
  durationMinutes: 38,

  objectives: [
    'Mapear um relacionamento 1:1 com @OneToOne e @JoinColumn',
    'Mapear um relacionamento N:N com @ManyToMany e a tabela de junção gerada',
    'Distinguir FetchType.LAZY de EAGER e prever o custo de cada escolha',
    'Distinguir os tipos de cascata e decidir quando não aplicar cascata',
    'Resolver exclusões de entidades que possuem referências e restrições de FK',
  ],

  prerequisites: [
    'Ter concluído a aula "Relacionamentos: @ManyToOne e @OneToMany"',
    'Ter concluído a aula "JPQL introdutório"',
    'Ter concluído a aula "Set e HashSet: elementos sem repetição" do módulo 3',
    'Ter concluído a aula "ORM, JPA e Hibernate: criando entidades"',
  ],

  intro: [
    { t: 'p', text: 'A aula anterior deu a você o formato básico de relacionamento: um lado dono com `@ManyToOne` e um inverso com `@OneToMany(mappedBy)`. Mas a TaskFlow ainda tem dois desenhos por modelar. **Uma tarefa pode ter uma página de detalhes** (anotações longas, checklist) — isso é 1:1. **Uma tarefa pode ter várias tags, e uma tag serve várias tarefas** — isso é N:N, o tipo que sempre surpreende porque exige uma tabela inteira nova nas costas.' },
    { t: 'p', text: 'Além dos dois tipos novos, esta aula ataca as duas decisões que governam o comportamento de qualquer relacionamento em produção: **onde os objetos são carregados** (FetchType, com a diferença prática entre `LAZY` e `EAGER`) e **o que se propaga junto na operação** (os tipos de cascata, incluindo a regra de quando **não** usarlos). São temas que parecem detalhe de anotação e viram causa de lentidão e de perda de dados em projetos reais.' },
    { t: 'p', text: 'Você vai criar `TaskDetail` ligada 1:1 à `Task`, `Tag` relacionada N:N com tarefas, ler o esquema com tabela de junção que o Hibernate gera, entender o que acontece na memória com busca preguiçosa e adivinhar o erro `LazyInitializationException`, e fechar com um guia de cascata que serve de referência para o resto da sua carreira com JPA.' },
    { t: 'note', kind: 'info', title: 'Modelo do módulo', text: '`TaskDetail` e `Tag` são entidades de prática dentro da TaskFlow. Pense também em como ficaria um `Project` ligado 1:1 a um `ProjectSettings` ou N:N com `Tag`: os mesmos padrões desta aula se aplicam sem mudar uma linha de anotação.' },
  ],

  theory: [
    { t: 'h2', text: '@OneToOne: um detalhe para cada tarefa' },
    { t: 'p', text: 'O relacionamento **um-para-um** existe quando cada registro de um lado corresponde a exatamente um do outro. Na TaskFlow, a `Task` pode ter uma página de detalhes com anotações longas e um checklist — e cada `TaskDetail` pertence a uma única tarefa. A declaração fica no lado que carrega a coluna da chave estrangeira, exatamente como no `@ManyToOne`, com a diferença de que **a coluna é única**:' },
    { t: 'code', lang: 'java', caption: 'TaskDetail.java', code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "task_detail")
public class TaskDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 4000)
    private String notes;

    @Column(length = 2000)
    private String checklist;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", unique = true)
    private Task task;

    protected TaskDetail() {
    }

    public TaskDetail(String notes, String checklist) {
        this.notes = notes;
        this.checklist = checklist;
    }

    public Long getId() {
        return id;
    }

    public String getNotes() {
        return notes;
    }

    public String getChecklist() {
        return checklist;
    }

    public Task getTask() {
        return task;
    }

    public void setTask(Task task) {
        this.task = task;
    }
}` },
    { t: 'p', text: 'As linhas novas explicam o formato: **`@OneToOne`** declara o tipo, e o **`@JoinColumn(name = "task_id", unique = true)`** cria a coluna de FK com **restrição de unicidade** — é o `unique` que impede duas linhas de `task_detail` apontando para a mesma tarefa, garantindo o "para cada tarefa, no máximo um detalhe". O `fetch = FetchType.LAZY` no campo já antecipa a discussão sobre FetchType: por padrão, 1:1 do lado dono é `EAGER`, e escolhemos `LAZY` aqui porque um detalhe pesado não precisa ser carregado junto com toda tarefa lida.' },
    { t: 'p', text: 'Do lado da `Task`, o espelho usa `mappedBy` como sempre: `@OneToOne(mappedBy = "task") private TaskDetail detail;`. Há uma variante clássica em que o detalhe **reutiliza o próprio id da tarefa** como chave primária (chamada *shared primary key*, implementada com `@MapsId`): o `task_detail.id` seria igual ao `task.id`, eliminando a coluna extra. Mantivemos ids separados por clareza didática — em termos de anotação, a diferença é concentrada no `@JoinColumn`.' },

    { t: 'h2', text: '@ManyToMany: tags compartilhadas entre tarefas' },
    { t: 'p', text: 'O **muitos-para-muitos** é o relacionamento mais delicado: cada tarefa tem várias tags e cada tag serve várias tarefas. Nenhuma das tabelas pode receber a coluna da outra — imagine `task` com uma coluna `tags`: ela guardaria quantos valores? A solução relacional é a **tabela de junção** (`task_tags`), com uma linha por par tarefa-tag. No JPA, quem declara essa tabela é o **lado dono**:' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento: tags, dono da tabela de junção)', code: `    @ManyToMany
    @JoinTable(
        name = "task_tags",
        joinColumns = @JoinColumn(name = "task_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new HashSet<>();` },
    { t: 'p', text: 'Cada pedaço tem função definida: **`@ManyToMany`** marca o tipo; **`@JoinTable(name = "task_tags")`** escolhe o nome da tabela de junção; **`joinColumns`** diz qual coluna aponta para o lado dono (`task_id`) e **`inverseJoinColumns`** qual aponta para o outro lado (`tag_id`). Na `Tag`, o espelho é o de sempre: `@ManyToMany(mappedBy = "tags") private Set<Task> tasks = new HashSet<>();`, sem nenhuma anotação de coluna.' },
    { t: 'code', lang: 'java', caption: 'Tag.java', code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "tag")
public class Tag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @ManyToMany(mappedBy = "tags")
    private Set<Task> tasks = new HashSet<>();

    protected Tag() {
    }

    public Tag(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Set<Task> getTasks() {
        return tasks;
    }
}` },
    { t: 'p', text: 'Repare que `Tag` é a **inversa** aqui: `mappedBy = "tags"` aponta para o campo `tags` da `Task`, e por isso a tabela `tag` ganha apenas `id` e `name` — nenhuma coluna de tarefa. O `unique = true` em `name` evita tags duplicadas (`backend`, `Backend`, `BACKEND` seriam três linhas sem ele), e o construtor protegido continua sendo o caminho do JPA. Quem quiser adicionar tag pela tarefa ganha um método auxiliar `addTag(Tag tag)`, que faz `tags.add(tag)` e `tasks.add(this)` — a mesma disciplina de sincronia do `addComment`.' },

    { t: 'h2', text: 'Set ou List nas relações muitos-para-muitos' },
    { t: 'p', text: 'A escolha do tipo da coleção não é estética. Em N:N, o banco guarda cada par em uma linha de `task_tags`, e **duplicatas não fazem sentido**: a mesma tag na mesma tarefa duas vezes é o mesmo par. O `Set` modela isso fielmente — sem repetição e sem ordem garantida, exatamente como você viu no módulo 3 com `HashSet`.' },
    { t: 'table', headers: ['Tipo', 'Comportamento', 'Quando usar em N:N'], rows: [
      ['`Set<Tag>`', 'Sem duplicatas, sem ordem garantida', 'Padrão para tags e associações sem ordem — é a escolha da TaskFlow'],
      ['`List<Tag>`', 'Permite duplicatas e preserva ordem', 'Só com `@OrderColumn`/`@CollectionTable` extras; senão, o par repetido pode gerar linha duplicada na junção'],
    ] },
    { t: 'p', text: 'Na prática, muitos projetos usam `List` em N:N e só descobrem o problema quando um `add` repetido vira uma segunda linha em `task_tags`. A regra que sigo: **se a ordem não é requisito, `Set`**. Se a ordem for requisito, declare `List` conscientemente e aceite o custo do mapeamento de ordenação. Nos 1:1 e no `@OneToMany` de comentários, `List` continua perfeitamente adequado, porque ali a ordem de inserção é informação útil.' },

    { t: 'h2', text: 'FetchType: o que acontece na memória com LAZY e EAGER' },
    { t: 'p', text: 'Toda associação é carregada segundo um **FetchType**, e a diferença não é de sintaxe — é de **quantas consultas rodaram e quantos objetos estão na memória**. `EAGER` diz "carrega já, junto com o dono"; `LAZY` diz "carrega só quando alguém pedir". O Hibernate não avisa com uma mensagem: ele dispara consultas silenciosamente, e é por isso que esse tema aparece em toda revisão de performance.' },
    { t: 'table', headers: ['FetchType', 'Comportamento', 'Padrão JPA'], rows: [
      ['`EAGER`', 'Consulta extra (ou JOIN) no momento em que o objeto dono é lido, sempre', 'Padrão de `@ManyToOne` e `@OneToOne` do lado dono'],
      ['`LAZY`', 'Cria um proxy (objeto-estrebaria); a consulta só roda ao acessar o atributo', 'Padrão de coleções: `@OneToMany` e `@ManyToMany`'],
    ] },
    { t: 'p', text: 'Por que os padrões são invertidos? Porque **toda consulta a mais tem custo**: para coleções, o risco de N+1 (uma leitura por linha) é tão alto que o padrão escolhe a preguiça; já para `@ManyToOne`, a referência é usada em quase todo acesso ao filho, então buscar junto evita idas extras. Existe uma exceção famosa: no `@OneToOne` o padrão é `EAGER` justamente porque "existe um só" — e por isso escolhemos `LAZY` explicitamente na `TaskDetail`.' },
    { t: 'note', kind: 'warn', title: 'LazyInitializationException, em uma frase', text: 'Se você acessar um atributo `LAZY` **depois** de a sessão do JPA já ter sido fechada (o fim da requisição, por exemplo), o Hibernate não pode ir mais ao banco e lança erro de inicialização preguiçosa. A correção é ler o dado dentro do serviço — enquanto a sessão está viva — ou usar fetch join/`EntityGraph`. O Spring mantém a sessão aberta durante a requisição (abordagem da aula 9), o que adia o problema, não o elimina.' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento: FetchType explícito)', code: `    @OneToMany(mappedBy = "task", fetch = FetchType.LAZY)
    private List<Comment> comments = new ArrayList<>();

    @ManyToOne(fetch = FetchType.EAGER)
    private Task task;` },
    { t: 'p', text: 'Os dois atributos acima estão **explícitos** apenas para você enxergar o padrão: o primeiro (`LAZY` em coleção) e o segundo (`EAGER` em dono) são exatamente o que o JPA já faria sem nenhuma palavra `fetch`. A utilidade prática de escrevê-los é documentar a decisão no código — e de repente inverter uma delas, como fizemos com `@OneToOne(fetch = FetchType.LAZY)` na `TaskDetail`, quando o comportamento padrão não serve ao caso.' },

    { t: 'h2', text: 'Cascade types: o que propagar — e o que nunca propagar' },
    { t: 'p', text: 'Cascata responde a uma pergunta: **ao salvar/apagar o dono, o que fazer com o associado?** A anotação `cascade` aceita um ou mais tipos, e `ALL` é apenas a soma de todos eles. Usar os tipos certos é a diferença entre código elegante e código que apaga dado de outros usuários.' },
    { t: 'table', headers: ['Tipo de cascata', 'Propaga a operação do dono para o associado'], rows: [
      ['`PERSIST`', 'Salvar (insert) também persiste o associado pendente'],
      ['`MERGE`', 'Atualizar (update) também mescla o associado alterado'],
      ['`REMOVE`', 'Apagar (delete) também apaga o associado'],
      ['`REFRESH`', 'Reler do banco também relê o associado'],
      ['`DETACH`', 'Desanexar da sessão também desanexa o associado'],
      ['`ALL`', 'Todos os anteriores de uma vez — o mais perigoso quando usado sem critério'],
    ] },
    { t: 'p', text: 'O guia de decisão da aula anterior se mantém e se completa: **cascata é para associação com existência própria fraca**. O `TaskDetail` morre com a `Task` (tudo que a tarefa tem de detalhe é dela) — `cascade = {PERSIST, MERGE}` na `Task` é correto. Agora veja o contra-exemplo dentro da própria TaskFlow:' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento: padrão a evitar com tags)', code: `    // ERRADO: tag e compartilhada entre tarefas
    @ManyToMany(cascade = {CascadeType.PERSIST, CascadeType.MERGE, CascadeType.REMOVE})
    @JoinTable(
        name = "task_tags",
        joinColumns = @JoinColumn(name = "task_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new HashSet<>();` },
    { t: 'p', text: 'O trecho acima propaga `REMOVE` do lado das tags: apagar **uma** tarefa apagaria as `Tag` associadas — inclusive `backend`, que pode estar em outras vinte tarefas. O resultado é dado destruído ou violação de FK em `task_tags`, dependendo do estado. A regra prática, então: **não use cascata em associação com entidade compartilhada ou de ciclo de vida próprio** (tags, categorias, produtos); `PERSIST` e `MERGE` são aceitáveis quando o objeto só existe dentro do dono; `REMOVE` exige que o associado **não possa existir sem o dono** (caso do `TaskDetail`).' },
    { t: 'note', kind: 'tip', title: 'Pergunta de bolso antes de escrever cascade', text: '"Se eu apagar o dono, esse associado deve morrer?" Se sim e ele não serve para mais nada, `REMOVE` pode entrar. "Esse associado é usado por outro registro?" Se sim, cascata de escrita é aceitável (PERSIST/MERGE) e de exclusão é proibida. Tags e comentários de outros contextos caem na segunda pergunta — por isso nossa `Task` usa cascatas apenas em `PERSIST` e `MERGE`.' },

    { t: 'h2', text: 'Excluir com referências: o banco trava antes de você' },
    { t: 'p', text: 'Com FKs em `comment.task_id`, `task_detail.task_id` e `task_tags`, o `DELETE` de uma tarefa passa a ser operação **coordinada**: o banco recusa qualquer exclusão que deixe referência órfã. A mensagem clássica é `violates foreign key constraint` — e ela é boa notícia: o banco está fazendo o trabalho dele.' },
    { t: 'code', lang: 'sql', caption: 'Esquema das relações novas no PostgreSQL', code: `CREATE TABLE task_detail (
    id BIGSERIAL PRIMARY KEY,
    notes VARCHAR(4000),
    checklist VARCHAR(2000),
    task_id BIGINT NOT NULL UNIQUE,
    CONSTRAINT fk_detail_task FOREIGN KEY (task_id) REFERENCES task (id)
);

CREATE TABLE tag (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL UNIQUE
);

CREATE TABLE task_tags (
    task_id BIGINT NOT NULL,
    tag_id BIGINT NOT NULL,
    CONSTRAINT pk_task_tags PRIMARY KEY (task_id, tag_id),
    CONSTRAINT fk_tt_task FOREIGN KEY (task_id) REFERENCES task (id),
    CONSTRAINT fk_tt_tag FOREIGN KEY (tag_id) REFERENCES tag (id)
);` },
    { t: 'p', text: 'Leia cada tabela com o mapeamento em mãos: `task_detail.task_id` tem `UNIQUE` (o detalhe é 1:1) e FK para `task`; `tag` não tem coluna de tarefa (é o lado inverso do N:N); e `task_tags` nasce com **chave primária composta** por `(task_id, tag_id)` — é ela que impede o par duplicado e materializa o "muitos-para-muitos" em linhas. Na prática de exclusão, a ordem segura é apagar na sequência das dependências (junção → detalhe → comentário → tarefa) **dentro de uma transação** — a transação é exatamente o que você estuda na aula seguinte.' },
    { t: 'note', kind: 'info', title: 'Lado dono, recapitulado', text: 'Em qualquer relacionamento JPA vale o mesmo mapa: quem tem a coluna no banco é o **dono** (`@ManyToOne`, `@OneToOne` com `@JoinColumn`, `@ManyToMany` com `@JoinTable`); quem só espelha usa `mappedBy` (`@OneToMany`, `@OneToOne` e `@ManyToMany` inversos). Antes de anotar, pergunte em qual tabela a coluna viveria — a resposta diz o lado.' },
  ],

  commonMistakes: [
    { title: 'Usar CascadeType.ALL por reflexo', text: '`ALL` inclui `REMOVE`, e apagar o dono apaga o associado em cascata. Em relacionamento com entidade **compartilhada** (uma `Tag` usada por várias tarefas) isso destrói dado de outros registros ou viola FK. Escreva apenas os tipos que a operação precisa: na TaskFlow, `PERSIST` e `MERGE` para tags e comentários; `REMOVE` só para `TaskDetail`.' },
    { title: 'Esquecer o unique no @JoinColumn do 1:1', text: 'Sem `unique = true`, a coluna `task_id` de `task_detail` aceita duas linhas apontando para a mesma tarefa — o mapeamento 1:1 quebra silenciosamente no banco. O `@OneToOne` sozinho não cria restrição de unicidade; é o `@JoinColumn` quem garante, e vale conferir o esquema gerado depois da primeira subida.' },
    { title: 'Confundir o lado dono do ManyToMany', text: 'Declarar `@JoinTable` nos dois lados duplica a tabela de junção no mapeamento e gera erro; declarar só no lado inverso faz a coluna nascer na tabela errada. O `@JoinTable` aparece **uma única vez**, no lado que escolheu `Set<Tag> tags` sem `mappedBy` — no nosso desenho, em `Task`.' },
    { title: 'Assumir que LAZY sempre resolve performance', text: 'Trocar tudo para `LAZY` sem ler a aplicação troca consultas demais por `LazyInitializationException` — o atributo tenta carregar depois que a sessão fechou. O plano é: manter o padrão, medir, e carregar sob demanda dentro do serviço ou com fetch join quando um caso real exigir.' },
    { title: 'Apagar tarefa sem tratar as tabelas filhas', text: 'Com FK em `comment`, `task_detail` e `task_tags`, o `DELETE` da tarefa falha com `violates foreign key constraint` se houver qualquer referência. A exclusão precisa remover (ou desvincular) as dependências antes, de forma atômica — tarefa solta, dependências orfas, é o cenário que a transação da aula 9 existe para evitar.' },
  ],

  bestPractices: [
    { title: 'Escolha Set em associação N:N sem ordem', text: '`Set<Tag>` modela o par único que a tabela de junção representa e evita linha duplicada por `add` repetido. Só use `List` em N:N quando a ordem for requisito explícito, com o mapeamento de ordenação declarado conscientemente.' },
    { title: 'Declare o fetch que você quer, mesmo que seja o padrão', text: 'Escrever `fetch = FetchType.LAZY` na coleção e `fetch = FetchType.EAGER` no dono documenta a decisão para quem ler o código e aparece em diff quando alguém inverte. Decisão implícita é decisão que ninguém revisa.' },
    { title: 'Use cascatas de escrita com parcimônia e exclusão com medo', text: '`PERSIST` e `MERGE` economizam chamadas de `save` quando o associado só existe dentro do dono. `REMOVE` e `ALL` mudam o significado do seu `DELETE`: só entrem quando o associado morrer junto por regra de negócio escrita e combinada com o time.' },
    { title: 'Leia o esquema gerado depois de mapear', text: 'Rodar a aplicação e conferir as tabelas criadas (`task_detail` com UNIQUE, `task_tags` com PK composta) confirma que o mapeamento mental bate com o banco real. Divergência encontrada aqui custa segundos; encontrada em produção, custa migração.' },
    { title: 'Resolva a exclusão na ordem das dependências', text: 'Antes do primeiro `DELETE FROM task` em produção, trace quem referencia a tarefa (junção, detalhe, comentário) e garanta remoção ou desvinculação na sequência correta, dentro de transação. Restrição de FK não é obstáculo: é o teste de integridade do seu modelo.' },
  ],

  summary: [
    { t: 'p', text: 'Esta aula fechou o catálogo de relacionamentos da TaskFlow e as duas chaves de comportamento que acompanham qualquer mapeamento: **o que carregar** e **o que propagar**.' },
    { t: 'ul', items: [
      '`@OneToOne` + `@JoinColumn(unique = true)` modela o detalhe 1:1 da tarefa; a variante shared primary key usa o id da tarefa como PK do detalhe.',
      '`@ManyToMany` exige tabela de junção: `@JoinTable(name = "task_tags")` com `joinColumns` e `inverseJoinColumns` declara ela no lado dono.',
      'O lado inverso de N:N é `@ManyToMany(mappedBy = "tags")` — sem coluna nenhuma na tabela `tag`.',
      '`Set` é o tipo natural de N:N (par único); `List` exige cuidado extra para não duplicar linha na junção.',
      'FetchType `EAGER` carrega junto (padrão de `@ManyToOne`/`@OneToOne`), `LAZY` carrega sob demanda (padrão de coleções).',
      '`LazyInitializationException` = acessar dado `LAZY` depois que a sessão fechou; a correção é ler dentro do serviço.',
      'Cascata `PERSIST`/`MERGE` serve a associação fraca; `REMOVE`/`ALL` só quando o associado morre com o dono — **nunca** em tag compartilhada.',
      'Toda FK vira restrição de exclusão: apagar tarefa exige tratar `task_tags`, `task_detail` e `comment` em ordem, dentro de transação.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com os relacionamentos prontos, a aula 9 ataca o que os sustenta: transações. Você vai entender por que `@Transactional` mora no service, o que faz uma exceção desfazer tudo e como `readOnly` deixa as consultas mais seguras.' },
  ],

  exercises: [
    {
      id: 'm5l08e1',
      type: 'mc',
      question: 'Na relação N:N entre Task e Tag, qual anotação cria a tabela de junção task_tags com as colunas task_id e tag_id?',
      options: [
        '@OneToMany(mappedBy = "tags") declarado em Task',
        '@ManyToMany com @JoinTable(name = "task_tags", joinColumns = ..., inverseJoinColumns = ...) declarado em Task',
        '@JoinColumn(name = "task_id") declarado em Tag',
        '@ManyToMany(cascade = CascadeType.ALL) declarado em Tag',
      ],
      answer: 1,
      explanation: 'A tabela de junção é declarada no **lado dono** com `@JoinTable`, informando `joinColumns` (coluna do próprio lado: `task_id`) e `inverseJoinColumns` (coluna do outro: `tag_id`). `mappedBy` (alternativa 1) é o lado inverso e não gera tabela; `@JoinColumn` sozinho (alternativa 3) cria FK em tabela simples, não tabela de junção; e cascata (alternativa 4) não tem relação com a criação da tabela — além disso, `ALL` em tag seria o erro discutido na aula.',
    },
    {
      id: 'm5l08e2',
      type: 'tf',
      question: 'Aplicar CascadeType.ALL na coleção de tags da Task significa que apagar uma única tarefa apaga também as Tag associadas, mesmo que outras tarefas usem as mesmas tags.',
      answer: true,
      explanation: '`ALL` inclui `REMOVE`, que propaga a exclusão do dono para o associado. Como `Tag` é **compartilhada** entre tarefas, apagar uma tarefa destruiria tags usadas por outros registros — ou violaria a FK de `task_tags`. Essa é exatamente a razão de a `Task` da aula usar cascatas apenas de `PERSIST` e `MERGE`, deixando `REMOVE` de fora nas associações compartilhadas.',
    },
    {
      id: 'm5l08e3',
      type: 'code',
      question: 'Um colega mapeou a relação 1:1 entre Task e TaskDetail assim. Qual é o problema do mapeamento?',
      code: `@OneToOne(fetch = FetchType.EAGER)
@JoinColumn(name = "task_id")
private Task task;`,
      lang: 'java',
      options: [
        'Falta o unique = true na coluna, então o banco aceita duas linhas de task_detail apontando para a mesma tarefa',
        'FetchType EAGER não é permitido em @OneToOne; o JPA exige LAZY',
        'O @JoinColumn deve ficar em Task, não em TaskDetail',
        'O campo deveria ser List<TaskDetail>, porque detalhe pode ser vários',
      ],
      answer: 0,
      explanation: 'A unicidade do 1:1 vem do **`unique = true`** no `@JoinColumn`: sem ele, a constraint não é criada e nada impede duas linhas com o mesmo `task_id`, quebrando a relação no banco. `EAGER` é permitido (é até o **padrão** do 1:1 — a alternativa 2 inverte isso); o `@JoinColumn` fica no lado da tabela que recebe a coluna, ou seja, `task_detail` (alternativa 3); e o formato 1:1 é justamente o contrário de coleção (alternativa 4).',
    },
    {
      id: 'm5l08e4',
      type: 'short',
      question: 'Explique a diferença prática entre FetchType EAGER e LAZY e cite o erro que aparece quando um atributo LAZY é acessado fora de contexto.',
      keywords: [
        ['carrega', 'consulta', 'memoria', 'memória', 'busca'],
        ['nao', 'não', 'sob demanda', 'preguicos', 'preguiços', 'laz'],
        ['lazyinitialization', 'inicializacao', 'inicialização', 'sessao', 'sessão'],
      ],
      answerText: 'EAGER carrega o associado imediatamente junto com o objeto dono, gerando a consulta no momento da leitura; LAZY cria um proxy e só vai ao banco quando o atributo é acessado. Se o acesso LAZY ocorrer depois que a sessão do JPA já foi fechada, o Hibernate não consegue buscar e lança LazyInitializationException.',
      explanation: 'As duas ideias precisam estar separadas: **quando a consulta acontece** (junto vs sob demanda) e a **consequência prática do LAZY tardio** (a exceção de inicialização preguiçosa, nome que inclusive já entrega a resposta). Vale ainda marcar que o padrão é LAZY para coleções e EAGER para referências simples, pois é a base para diagnosticar N+1.',
    },
    {
      id: 'm5l08e5',
      type: 'mc',
      question: 'Após mapear TaskDetail (1:1 com Task), qual estrutura o Hibernate cria para representar esse relacionamento?',
      options: [
        'Uma coluna task_detail na tabela task, guardando o id do detalhe',
        'Uma tabela task_detail com coluna task_id UNIQUE e chave estrangeira para task',
        'Uma tabela de junção task_task_detail com duas colunas',
        'Nenhuma estrutura nova: 1:1 usa o mesmo id em ambas as tabelas por padrão',
      ],
      answer: 1,
      explanation: 'O lado dono (`TaskDetail` com `@JoinColumn(name = "task_id", unique = true)`) gera a coluna `task_id` **dentro de `task_detail`**, com restrição de unicidade e FK para `task` — é o que garante "no máximo um detalhe por tarefa". A tabela `task` não ganha coluna nova (alternativa 1); tabela de junção é de N:N (alternativa 3); e o shared primary key (reutilizar o id) é uma **variante opcional** com `@MapsId`, não o comportamento padrão (alternativa 4).',
    },
  ],

  challenge: {
    id: 'm5l08c1',
    title: 'Detalhes e tags na TaskFlow',
    fileName: 'TaskDetail.java',
    prompt: `Complete o modelo de relacionamentos da TaskFlow API com as entidades novas:

1. A entidade TaskDetail (pacote com.javacademy.taskflow, tabela task_detail) com id (Long, IDENTITY), notes (String até 4000), checklist (String até 2000) e a referência task, usando @OneToOne(fetch = FetchType.LAZY) com @JoinColumn(name = "task_id", unique = true). Inclua construtor protegido sem argumentos e construtor público recebendo notes e checklist.
2. Em Task.java, o campo detail anotado com @OneToOne(mappedBy = "task"), e um método setDetail(TaskDetail detail) que atualiza os dois lados (atribui o campo da tarefa e chama detail.setTask(this)).
3. A entidade Tag (tabela tag) com id, name (não nulo e único) e o conjunto tasks como Set<Task>, anotado com @ManyToMany(mappedBy = "tags").
4. Em Task.java, o conjunto tags como Set<Tag> inicializado com HashSet, sendo o lado dono: @ManyToMany com @JoinTable(name = "task_tags", joinColumns = @JoinColumn(name = "task_id"), inverseJoinColumns = @JoinColumn(name = "tag_id")). Crie também o método addTag(Tag tag) que sincroniza os dois lados.
5. Justifique em comentários no código por que Task usa cascatas apenas de PERSIST e MERGE (e não REMOVE) nas suas associações.`,
    starterCode: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "task_detail")
public class TaskDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 1. Campos notes (ate 4000) e checklist (ate 2000)

    // 2. Relacionamento 1:1 LAZY com coluna task_id unica

    // 3. Construtor protegido sem argumentos e construtor publico com notes e checklist

    // 4. Getter de task e setTask (usado pela Task para manter os dois lados)
}`,
    criteria: [
      'TaskDetail declara @OneToOne(fetch = FetchType.LAZY) com @JoinColumn(name = "task_id", unique = true) apontando para Task',
      'A entidade possui construtor protegido sem argumentos e construtor público que recebe notes e checklist',
      'Task.java declara @OneToOne(mappedBy = "task") no campo detail, com método setDetail sincronizando os dois lados',
      'Tag.java possui name com nullable = false e unique = true e o conjunto tasks como Set<Task> com @ManyToMany(mappedBy = "tags")',
      'Task.java declara tags como Set<Tag> com @JoinTable(name = "task_tags") especificando joinColumns e inverseJoinColumns',
      'O método addTag sincroniza Task e Tag, e há comentário justificando por que não se usa CascadeType.REMOVE nas associações',
    ],
    modelSolution: [
      { t: 'p', text: 'A entidade 1:1 com o `unique` no `@JoinColumn` — o detalhe que materializa a unicidade no banco — e o `LAZY` explícito para não carregar anotações pesadas junto de cada tarefa lida.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskDetail.java',
        code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "task_detail")
public class TaskDetail {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(length = 4000)
    private String notes;

    @Column(length = 2000)
    private String checklist;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "task_id", unique = true)
    private Task task;

    protected TaskDetail() {
    }

    public TaskDetail(String notes, String checklist) {
        this.notes = notes;
        this.checklist = checklist;
    }

    public Long getId() {
        return id;
    }

    public String getNotes() {
        return notes;
    }

    public String getChecklist() {
        return checklist;
    }

    public Task getTask() {
        return task;
    }

    public void setTask(Task task) {
        this.task = task;
    }
}`,
      },
      { t: 'p', text: 'Em `Task.java`, o lado inverso do 1:1, o lado dono do N:N e os métodos auxiliares. O comentário no fim responde à pergunta da cascata: tag é compartilhada, então `REMOVE` fica de fora.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'Task.java (fragmento: detalhe e tags)',
        code: `    @OneToOne(mappedBy = "task")
    private TaskDetail detail;

    @ManyToMany
    @JoinTable(
        name = "task_tags",
        joinColumns = @JoinColumn(name = "task_id"),
        inverseJoinColumns = @JoinColumn(name = "tag_id")
    )
    private Set<Tag> tags = new HashSet<>();

    public void setDetail(TaskDetail detail) {
        this.detail = detail;
        detail.setTask(this);
    }

    public void addTag(Tag tag) {
        this.tags.add(tag);
        tag.getTasks().add(this);
    }

    // Cascatas desta entidade sao apenas PERSIST e MERGE nos comentarios:
    // tag e compartilhada entre tarefas, entao REMOVE destruiria dado de
    // outros registros; detail morreria com a tarefa, mas a exclusao em si
    // e resolvida na ordem das FKs dentro de uma transacao (aula 9).`,
      },
      { t: 'p', text: 'Por fim, a entidade `Tag` como lado inverso: `mappedBy = "tags"` aponta para o conjunto dono em `Task`, e o `unique` em `name` impede duplicatas de rótulo no banco.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'Tag.java',
        code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.ManyToMany;
import jakarta.persistence.Table;

import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "tag")
public class Tag {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @ManyToMany(mappedBy = "tags")
    private Set<Task> tasks = new HashSet<>();

    protected Tag() {
    }

    public Tag(String name) {
        this.name = name;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public Set<Task> getTasks() {
        return tasks;
    }
}`,
      },
    ],
  },
};
