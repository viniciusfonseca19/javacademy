export default {
  id: 'm5l07',
  moduleId: 'm5',
  number: 7,
  title: 'Relacionamentos: @ManyToOne e @OneToMany',
  durationMinutes: 40,

  objectives: [
    'Traduzir uma chave estrangeira de banco em referência entre objetos Java',
    'Mapear o lado dono de um relacionamento com @ManyToOne usando @JoinColumn',
    'Mapear o lado inverso com @OneToMany e mappedBy mantendo os dois lados em sincronia',
    'Explicar o papel de cascade na coleção e o que o orphanRemoval faz',
    'Prever as tabelas e colunas que o JPA gera para um relacionamento bidirecional',
  ],

  prerequisites: [
    'Ter concluído a aula "ORM, JPA e Hibernate: criando entidades"',
    'Ter concluído a aula "Repositories e JpaRepository"',
    'Ter concluído a aula "JPQL introdutório"',
    'Ter concluído a aula "Composição e associação entre objetos" do módulo 2',
  ],

  intro: [
    { t: 'p', text: 'Até aqui a TaskFlow tem uma entidade isolada: `Task` mora sozinha na tabela `task` e nada mais existe no banco. Mas um sistema real nunca é feito de objetos soltos. **Tarefa tem comentários, projeto tem tarefas, sprint agrupa tarefas**: os dados se relacionam, e o banco relacional resolve isso com chave estrangeira — a coluna `task_id` dentro de `comment` que aponta para a linha da tarefa dona.' },
    { t: 'p', text: 'No mundo Java, aquela mesma coluna vira algo muito mais confortável: uma **referência de objeto**. Em vez de você ler `task_id` e buscar a tarefa manualmente, o `Comment` ganha um campo `Task task` e o JPA preenche sozinho. Esta aula é sobre esse truque — e sobre o preço dele: dois lados do mesmo relacionamento, um dono e um inverso, que precisam ficar em sincronia senão os dados mentem.' },
    { t: 'p', text: 'Você vai criar a entidade `Comment` ligada à `Task`, mapear `@ManyToOne` no lado que tem a chave estrangeira, mapear `@OneToMany(mappedBy = "task")` do outro lado, entender por que existe um método auxiliar `addComment`, aplicar uma cascata leve (`PERSIST` e `MERGE`) e ver exatamente quais tabelas e colunas o Hibernate cria no PostgreSQL. Ao final, a TaskFlow terá comentários de verdade e você saberá ler o esquema gerado.' },
    { t: 'note', kind: 'tip', title: 'Um modelo para este módulo inteiro', text: 'As entidades novas deste módulo — `Comment`, `Tag` e `TaskDetail` — existem para você praticar os quatro tipos de relacionamento JPA dentro do projeto que já conhece. Pense também em como desenharia um `Project` com várias `Task`: a estrutura é exatamente a mesma que você vai montar aqui.' },
  ],

  theory: [
    { t: 'h2', text: 'Do banco ao objeto: chave estrangeira vira referência' },
    { t: 'p', text: 'No banco relacional (aula 1 deste módulo), o relacionamento "um comentário pertence a uma tarefa" é modelado com uma coluna extra na tabela filha: `comment.task_id` guarda o `id` da tarefa dona, e uma **constraint de chave estrangeira** garante que esse valor aponte para uma tarefa existente. Sem JOIN, você já sabe responder: "meus comentários da tarefa 7" é `SELECT * FROM comment WHERE task_id = 7`.' },
    { t: 'table', headers: ['No banco', 'No Java (JPA)'], rows: [
      ['Coluna `task_id` na tabela `comment`', 'Campo `private Task task` na classe `Comment`'],
      ['Valor numérico da chave estrangeira', 'Referência ao objeto `Task` de verdade'],
      ['`WHERE task_id = 7`', '`comment.getTask()` devolve a tarefa completa'],
      ['Constraint garante tarefa existente', 'O mapeamento garante tipos compatíveis em tempo de compilação'],
    ] },
    { t: 'p', text: 'A consequência prática é grande: você deixa de "desnormalizar" na mão. Nada de guardar `long taskId` e fazer busca separada — a referência objetal carrega a tarefa inteira, navegável com ponto. O JPA, com a ajuda do Hibernate, cuida de ir ao banco buscar os dados quando (e só quando) você precisar deles. O resto da aula é aprender a declarar essa ligação corretamente nos dois sentidos.' },

    { t: 'h2', text: 'O lado dono: @ManyToOne em Comment' },
    { t: 'p', text: 'O relacionamento é declarado **de uma vez só**, na entidade que tem a chave estrangeira. No nosso caso, é `Comment`: é a tabela `comment` que recebe a coluna `task_id`. A anotação **`@ManyToOne`** diz "muitos comentários pertencem a uma tarefa" e o **`@JoinColumn`** nomeia a coluna gerada:' },
    { t: 'code', lang: 'java', caption: 'Comment.java', code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "comment")
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String text;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    protected Comment() {
    }

    public Comment(String text) {
        this.text = text;
        this.createdAt = LocalDateTime.now();
    }

    public void setTask(Task task) {
        this.task = task;
    }

    public Long getId() {
        return id;
    }

    public String getText() {
        return text;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Task getTask() {
        return task;
    }
}` },
    { t: 'p', text: 'Os campos `id`, `text` e `createdAt` repetem o padrão que você já conhece da `Task`. O coração está nas três linhas novas: **`@ManyToOne`** marca o tipo de relacionamento (lado "muitos"), **`@JoinColumn(name = "task_id", nullable = false)`** diz que a coluna gerada se chama `task_id` e não pode ser nula — cada comentário precisa de tarefa —, e o campo `private Task task` é a referência em si. Note também o construtor `protected Comment()`: o JPA precisa dele para instanciar a partir do resultado da consulta, e ele existe para que ninguém de fora da classe use esse caminho por engano.' },
    { t: 'note', kind: 'info', title: 'Por que existe o setTask', text: 'O método `setTask(Task task)` fica de acesso pacote de propósito: ele não faz parte da API pública do comentário, e sim da **sincronização entre os dois lados** do relacionamento, papel que quem chama será o método auxiliar da `Task`, mostrado mais adiante.' },

    { t: 'h2', text: 'O lado inverso: @OneToMany e mappedBy' },
    { t: 'p', text: 'Do lado da `Task`, você quer poder perguntar `task.getComments()` e receber a lista de comentários. Para isso existe o **`@OneToMany`** — "uma tarefa tem muitos comentários". A anotação aparece numa **coleção**, e o argumento `mappedBy` é o detalhe mais importante desta aula:' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento: relacionamento com comentários)', code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "task")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Column(length = 2000)
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Priority priority;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @OneToMany(mappedBy = "task")
    private List<Comment> comments = new ArrayList<>();` },
    { t: 'p', text: 'Compare as duas anotações: `@ManyToOne` vive em `Comment` e **não** tem `mappedBy`, porque é ele quem declara a coluna; `@OneToMany(mappedBy = "task")` vive em `Task` e aponta, por texto, para o **atributo do lado dono** — `task` é exatamente o nome do campo `private Task task` dentro de `Comment`. O `mappedBy` significa: "não gera coluna nenhuma aqui, o mapeamento de verdade está do outro lado". Por isso, no banco, **não existe coluna `task.comments`**: apenas `comment.task_id`.' },
    { t: 'table', headers: ['Lado', 'Anotação', 'Onde declara a coluna'], rows: [
      ['Dono (owning side)', '`@ManyToOne` + `@JoinColumn` em `Comment`', 'Sim: cria `comment.task_id` com a FK'],
      ['Inverso (inverse side)', '`@OneToMany(mappedBy = "task")` em `Task`', 'Não: apenas espelha o mapeamento do dono'],
    ] },
    { t: 'p', text: 'Invertendo os papéis: se você declarasse o `@ManyToOne` em `Task` apontando para `Comment` (tarefa pertence a comentário), a coluna estaria em `task` — o que não faz sentido de negócio aqui. A regra prática é simples: **quem tem a chave estrangeira é o lado dono, e é lá que o `@JoinColumn` nasce**.' },

    { t: 'h2', text: 'Mantendo os dois lados em sincronia' },
    { t: 'p', text: 'Um relacionamento bidirecional é **dois campos para a mesma ligação**, e o JPA não sincroniza sozinho quando você altera objetos em memória. Se você fizer `comment.setTask(task)` sem adicionar o comentário na lista da tarefa, o banco grava certo (o `task_id` está preenchido), mas `task.getComments()` continua vazio — e uma tela que mostre os comentários da tarefa mostra mentira.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento: comentário com sincronia)', code: `    public void comentar(Long taskId, String texto) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new NoSuchElementException("Tarefa nao encontrada: " + taskId));

        Comment comment = new Comment(texto);
        task.addComment(comment);

        taskRepository.save(task);
    }` },
    { t: 'p', text: 'O ponto central é a chamada **`task.addComment(comment)`** no quinto trecho: o método auxiliar (definido logo abaixo, na própria `Task`) adiciona o comentário à lista **e** marca `comment.setTask(this)` — os dois lados atualizados em um lugar só. Em seguida, `taskRepository.save(task)` persiste a tarefa; como a coleção tem cascata `PERSIST`, o comentário novo vai junto, sem você precisar chamar `commentRepository.save` separadamente.' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento: método auxiliar)', code: `    public void addComment(Comment comment) {
        this.comments.add(comment);
        comment.setTask(this);
    }

    public List<Comment> getComments() {
        return List.copyOf(comments);
    }` },
    { t: 'p', text: 'Repare nas linhas do método: `this.comments.add(comment)` resolve o lado da tarefa e `comment.setTask(this)` resolve o lado do comentário — **sempre juntos, nunca um sem o outro**. O `getComments` devolve uma cópia imutável com `List.copyOf`, técnica que você viu no módulo 3: quem chama não consegue bagunçar a lista interna por fora do método, o que seria outra forma de dessincronizar o par.' },
    { t: 'note', kind: 'tip', title: 'Convenção de nome do método', text: 'Adotar `addComment`, `addTag` ou `addTask` como ponto único de alteração do par transforma a sincronia em hábito da equipe. O oposto — espalhar `setTask` e `list.add` pelos services — é a origem clássica de bug "salvou no banco mas a lista vem vazia".' },

    { t: 'h2', text: 'Cascata leve e orphanRemoval' },
    { t: 'p', text: 'Sem cascata, você precisaria salvar comentário e tarefa em duas chamadas. A anotação **`cascade`** na coleção faz operações propagarem: com `CascadeType.PERSIST`, um `save` na tarefa **persiste também** os comentários pendentes na lista; com `CascadeType.MERGE`, um `save` da tarefa faz o mesmo com comentários alterados. Para a relação comentário–tarefa, esses dois são os casos corretos — e a aula 8 detalha todos os tipos e os limites da cascata.' },
    { t: 'p', text: 'O `orphanRemoval = true` (sem efeito colateral de cascata) resolve outro problema: quando você **remove** um comentário da lista e salva a tarefa, o JPA apaga o comentário órfão no banco. Sem essa propriedade, o comentário ficaria vivo com `task_id` apontando para uma tarefa que já não o lista — dado inconsistente na prática. Na TaskFlow, onde comentários não existem sem a tarefa, `orphanRemoval = true` é a escolha certa.' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento: coleção com cascata)', code: `    @OneToMany(mappedBy = "task",
               cascade = {CascadeType.PERSIST, CascadeType.MERGE},
               orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();` },
    { t: 'p', text: 'Os três argumentos trabalham juntos: `mappedBy = "task"` aponta para o lado dono, o `cascade` com `PERSIST` e `MERGE` em chaves (porque são **dois** valores) permite salvar a tarefa com os comentários, e `orphanRemoval = true` garante que tirar da lista apaga do banco. Não coloquei `REMOVE` aqui — remover a tarefa **deve** apagar os comentários junto, mas isso é o papo da cascata da próxima aula; por ora, a exclusão da tarefa em cascata é assunto do seu próprio serviço.' },

    { t: 'h2', text: 'Busca padrão, o problema N+1 e o schema gerado' },
    { t: 'p', text: 'Dois comportamentos padrão valem registrar porque eles explicam boa parte dos surtos de performance que você verá depois: **`@ManyToOne` busca EAGER por padrão** (ao ler um comentário, a tarefa vai junto na mesma hora) e **`@OneToMany` busca LAZY por padrão** (a lista de comentários só vai ao banco quando você chama `getComments()`). É o inverso do que muita gente supõe, e o ajuste fino desse comportamento é o tema central da aula 8.' },
    { t: 'p', text: 'A consequência do LAZY é a armadilha do **problema N+1**: listar 50 comentários e, para cada um, disparar uma consulta extra para carregar a tarefa — 1 leitura + 50. A solução clássica é o **fetch join** em JPQL (`SELECT c FROM Comment c JOIN FETCH c.task`), que junta tudo em uma única instrução. Você já tem a base para entender isso: é a aula 6 (JPQL) aplicada a relacionamento.' },
    { t: 'code', lang: 'java', caption: 'CommentRepository.java', code: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    @Query("SELECT c FROM Comment c WHERE c.task.id = :taskId ORDER BY c.createdAt ASC")
    List<Comment> findByTaskId(@Param("taskId") Long taskId);
}` },
    { t: 'p', text: 'A consulta da linha `SELECT c FROM Comment c WHERE c.task.id = :taskId` merece uma olhada: `c.task.id` **navega o relacionamento** no próprio JPQL — o Hibernate transforma isso em um JOIN (ou em subconsulta) com a tabela `task`, sem você escrever `JOIN` nenhum. É o equivalente JPQL do `WHERE task_id = ?` do SQL puro, só que no mundo dos objetos. E o nome do método `findByTaskId` continua derivável no formato da aula 5, com ou sem `@Query`.' },
    { t: 'code', lang: 'sql', caption: 'Esquema gerado pelo Hibernate no PostgreSQL', code: `CREATE TABLE task (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description VARCHAR(2000),
    status VARCHAR(20) NOT NULL,
    priority VARCHAR(20) NOT NULL,
    created_at TIMESTAMP NOT NULL
);

CREATE TABLE comment (
    id BIGSERIAL PRIMARY KEY,
    text VARCHAR(1000) NOT NULL,
    created_at TIMESTAMP NOT NULL,
    task_id BIGINT NOT NULL,
    CONSTRAINT fk_comment_task FOREIGN KEY (task_id) REFERENCES task (id)
);` },
    { t: 'p', text: 'O script acima é o resultado final dos dois lados do mapeamento: em `comment`, a linha `task_id BIGINT NOT NULL` veio do `@JoinColumn(name = "task_id", nullable = false)` e a constraint `fk_comment_task` (nome sugerido pelo Hibernate) garante integridade referencial — tentar inserir comentário com `task_id` inexistente é erro do banco, não da aplicação. Note que `task` **não ganhou nenhuma coluna nova**: o lado inverso `@OneToMany` é só visão em memória. Também dá para notar `created_at` em snake_case, a convenção de nomenclatura do Spring Boot aplicada aos seus atributos camelCase.' },
    { t: 'note', kind: 'warn', title: 'Apagar tarefa com comentários', text: 'Com a FK `comment.task_id` apontando para `task`, o `DELETE FROM task WHERE id = 7` falha se existirem comentários — o banco protege a integridade. Na prática você remove primeiro os comentários (no serviço, com transação da aula 9) ou usa um `ON DELETE CASCADE` no próprio banco. Esquecer isso gera o erro `violates foreign key constraint` na primeira exclusão real.' },
  ],

  commonMistakes: [
    { title: 'Colocar @JoinColumn no lado da coleção', text: 'Escrever `@OneToMany @JoinColumn` em `Task` inverte o mapeamento e gera uma coluna errada (ou nenhuma). A coluna `task_id` pertence à tabela `comment`, então `@JoinColumn` só existe ao lado do `@ManyToOne`. Do lado inverso, use `mappedBy` apontando para o nome exato do atributo dono.' },
    { title: 'Escrever o nome errado no mappedBy', text: '`mappedBy = "task"` referencia o **campo** da classe do outro lado, não a tabela nem a coluna. Se o atributo em `Comment` se chama `task`, escrever `mappedBy = "taskId"` ou `mappedBy = "comment"` quebra a associação com erro `mappedBy` desconhecido na inicialização. Confira o nome do campo letra por letra.' },
    { title: 'Setar só um lado do relacionamento', text: 'Fazer apenas `comment.setTask(task)` deixa `task.getComments()` vazio em memória, e telas que leem a lista da tarefa mostram resultado errado mesmo com o banco correto. Use sempre o método auxiliar (`task.addComment(comment)`), que atualiza os dois lados na mesma chamada.' },
    { title: 'Esquecer a cascata e tentar salvar comentário solto', text: 'Sem `cascade = CascadeType.PERSIST` na coleção, um `taskRepository.save(task)` **não** persiste os comentários pendentes da lista — eles ficam de fora e você nem recebe erro. Ou você adiciona a cascata, ou salva cada comentário explicitamente; na TaskFlow, a cascata na coleção é o caminho escolhido.' },
    { title: 'Assumir que a lista vem preenchida sem chamar getComments', text: 'Como `@OneToMany` é LAZY por padrão, a coleção só vai ao banco quando é acessada — e dentro de uma transação ativa. Fora do contexto de uma chamada de serviço (por exemplo, ao imprimir depois do fim da requisição), você pode esbarrar em erro de inicialização preguiçosa. Ajuste de busca é assunto da aula 8.' },
  ],

  bestPractices: [
    { title: 'Declare o mapeamento no lado que tem a chave estrangeira', text: 'Antes de anotar, pergunte: em qual tabela nasce a coluna da relação? Essa entidade recebe `@ManyToOne` + `@JoinColumn`, e a outra recebe `@OneToMany(mappedBy = ...)`. Esse hábito elimina metade dos erros de mapeamento antes mesmo de rodar a aplicação.' },
    { title: 'Centralize a sincronia em métodos auxiliares na entidade', text: '`addComment` (e o `removeComment` correspondente) mantêm os dois lados coerentes num único lugar. Services e controllers chamam o método e nunca mexem nos dois campos separadamente — a regra vale para qualquer relacionamento bidirecional que você modelar, inclusive um futuro `Project` com suas tarefas.' },
    { title: 'Escolha a coleção coerente com o negócio', text: 'Comentários de uma tarefa não se repetem nem têm ordem garantida pelo banco, mas `List` preserva a ordem de inserção e é o que a maioria das telas quer. Para relações em que duplicata é impossível de verdade (como tags), o `Set` da aula 8 é o tipo certo. O tipo da coleção é decisão de modelagem, não detalhe.' },
    { title: 'Restrinja a coluna já no mapeamento', text: '`nullable = false` em `@JoinColumn` e `length` em `@Column` fazem o DDL gerado já sair correto, com a constraint certa. Depois de popular o banco, mudar isso vira migração de esquema — declarar certo na primeira vez custa uma linha.' },
    { title: 'Pense no DELETE antes de popular dados', text: 'Toda FK que você cria vira uma restrição de exclusão. Antes de usar `orphanRemoval` ou apagar em cascata pelo serviço, decida qual é a regra da TaskFlow (comentário morre com a tarefa? tag é compartilhada?) e deixe a exclusão coerente com ela, dentro de transação.' },
  ],

  summary: [
    { t: 'p', text: 'Relacionamento JPA em um minuto: o banco guarda uma **chave estrangeira**, o objeto guarda uma **referência**, e você declara os dois lados — um dono e um inverso — mantendo-os em sincronia.' },
    { t: 'ul', items: [
      'O lado **dono** é o que tem a coluna da FK: `Comment` recebe `@ManyToOne` + `@JoinColumn(name = "task_id")`.',
      'O lado **inverso** é só visão: `Task` recebe `@OneToMany(mappedBy = "task")`, apontando para o atributo dono.',
      '`mappedBy` não gera coluna nenhuma — por isso a tabela `task` não muda com o relacionamento.',
      'Alterações precisam dos **dois lados**: use o método auxiliar `addComment`, que faz `comments.add` e `setTask(this)` juntos.',
      '`cascade = {PERSIST, MERGE}` faz o `save` da tarefa levar os comentários pendentes junto.',
      '`orphanRemoval = true` apaga do banco o comentário removido da lista — adequado porque comentário não vive sem a tarefa.',
      'Padrões de busca: `@ManyToOne` é **EAGER** e `@OneToMany` é **LAZY**; o ajuste fino vem na aula 8.',
      'O esquema gerado tem `comment.task_id BIGINT NOT NULL` com FK para `task` — e é isso que impede comentários órfãos.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você completa o quarteto de relacionamentos: `@OneToOne` com `TaskDetail`, `@ManyToMany` com `Tag`, e os dois temas que decidem o comportamento em memória — FetchType (LAZY/EAGER) e os tipos de cascata, incluindo quando **não** usarlos.' },
  ],

  exercises: [
    {
      id: 'm5l07e1',
      type: 'mc',
      question: 'Na relação entre Comment e Task, onde deve ser declarado o @JoinColumn(name = "task_id")?',
      options: [
        'Em Task, porque é a tarefa que possui a lista de comentários',
        'Em Comment, porque é a tabela comment que recebe a coluna task_id',
        'Em ambos, para que o JPA saiba dos dois lados',
        'Em nenhum dos dois: a coluna é criada apenas por script SQL',
      ],
      answer: 1,
      explanation: 'O `@JoinColumn` nomeia a coluna da chave estrangeira, e ela nasce na **tabela filha** — `comment` recebe `task_id`. Por isso o `@JoinColumn` acompanha o `@ManyToOne` em `Comment`. Declarar em `Task` geraria mapeamento errado (alternativa 1), e o lado inverso usa `mappedBy`, não `@JoinColumn` (alternativa 3); com `ddl-auto` habilitado, o Hibernate gera a coluna sozinho (alternativa 4).',
    },
    {
      id: 'm5l07e2',
      type: 'tf',
      question: 'Na anotação @OneToMany(mappedBy = "task") declarada em Task, a string "task" referencia o nome do atributo Task task existente na classe Comment.',
      answer: true,
      explanation: '`mappedBy` aponta para o **campo do lado dono**: em `Comment` existe `private Task task`, e é ali que o mapeamento de verdade está declarado. O valor não é nome de tabela nem de coluna — se o campo fosse chamado `tarefa`, seria `mappedBy = "tarefa"`. Errar esse nome quebra a associação na inicialização do contexto.',
    },
    {
      id: 'm5l07e3',
      type: 'code',
      question: 'O trecho abaixo pretende registrar um comentário em uma tarefa e depois listar os comentários dela. Qual afirmação está correta?',
      code: `Comment comment = new Comment("Revisar o enunciado");
comment.setTask(task);

taskRepository.save(task);

System.out.println(task.getComments().size());`,
      lang: 'java',
      options: [
        'O código funciona sempre, porque save(task) sincroniza a lista automaticamente',
        'O comentário é persistido, mas a impressão pode sair 0: o lado da lista não foi atualizado em memória',
        'O código não compila, porque setTask é private',
        'O comentário não é persistido, porque falta chamar commentRepository.save(comment)',
      ],
      answer: 1,
      explanation: 'O `comment.setTask(task)` preenche o lado do comentário (a FK vai correta no banco), mas **não** insere o comentário na coleção `comments` da tarefa — o JPA não faz essa sincronia sozinha. Então a impressão pode mostrar `0`, mesmo com a linha salva. A solução é o método auxiliar `task.addComment(comment)`. Compila (alternativa 3, o setter é de acesso pacote e o trecho está no mesmo pacote) e a cascata da coleção faz o `save(task)` persistir o comentário (alternativa 4).',
    },
    {
      id: 'm5l07e4',
      type: 'short',
      question: 'Explique o que é o lado dono de um relacionamento bidirecional e por que a sincronização dos dois lados importa na prática.',
      keywords: [
        ['chave estrangeira', 'fk', 'coluna', 'joincolumn'],
        ['dono', 'dona', 'mapeada', 'propriet'],
        ['sincroniz', 'ambos', 'lados', 'addcomment'],
      ],
      answerText: 'O lado dono é o que declara a chave estrangeira no banco, ou seja, a entidade com @ManyToOne e @JoinColumn (no nosso caso Comment, com a coluna task_id); o outro lado é só inverso, espelhando via mappedBy. Como o JPA não sincroniza os campos em memória, é preciso atualizar os dois lados juntos — por isso o método auxiliar addComment faz o comments.add e o setTask(this) na mesma chamada.',
      explanation: 'A resposta precisa marcar três ideias: **coluna/FK define quem é o dono**, **o inverso é espelho (mappedBy)** e **a sincronia em memória é responsabilidade do código** (o método auxiliar). Sem a terceira parte, você teria o banco certo e a lista da tarefa vazia — o bug clássico de relacionamento bidirecional.',
    },
    {
      id: 'm5l07e5',
      type: 'mc',
      question: 'Depois de rodar a aplicação com as entidades Task e Comment mapeadas, qual estrutura o Hibernate cria no PostgreSQL?',
      options: [
        'Uma coluna comments na tabela task, guardando os ids dos comentários em formato de lista',
        'Uma tabela comment com a coluna task_id NOT NULL e uma chave estrangeira para task',
        'Uma tabela task_comment de junção, porque listas sempre exigem tabela associativa',
        'Nenhuma tabela nova: relacionamento JPA não gera estrutura no banco',
      ],
      answer: 1,
      explanation: 'O `@JoinColumn(name = "task_id", nullable = false)` em `Comment` produz a coluna `task_id BIGINT NOT NULL` na tabela `comment`, mais a constraint de FK para `task` — é o resultado direto do lado dono. A tabela `task` fica **sem coluna nova** (alternativa 1), porque `@OneToMany` não gera nada; tabela de junção (`task_comment`) só aparece em relacionamento **muitos-para-muitos** (alternativa 3), assunto da aula 8; e sem `ddl-auto` nenhuma tabela seria criada (alternativa 4), mas o padrão do Boot gera o esquema.',
    },
  ],

  challenge: {
    id: 'm5l07c1',
    title: 'Comentários na TaskFlow',
    fileName: 'Comment.java',
    prompt: `A TaskFlow API vai permitir comentários em cada tarefa. Implemente o modelo completo do relacionamento:

1. A entidade Comment (pacote com.javacademy.taskflow) com os campos id (Long, IDENTITY), text (não nulo, até 1000 caracteres), createdAt (LocalDateTime, não nulo) e task (referência para Task), mapeada com @Entity e @Table(name = "comment").
2. O relacionamento @ManyToOne com @JoinColumn(name = "task_id", nullable = false) apontando para Task, mais construtor protegido sem argumentos (exigido pelo JPA) e um construtor público que receba apenas o texto e inicialize createdAt.
3. Em Task.java, o campo comments como List<Comment> inicializada com ArrayList, anotado com @OneToMany(mappedBy = "task"), cascade = {CascadeType.PERSIST, CascadeType.MERGE} e orphanRemoval = true.
4. Em Task, o método auxiliar addComment(Comment comment) que atualiza os dois lados (adiciona na lista e chama comment.setTask(this)), além de getComments() devolvendo cópia imutável com List.copyOf.
5. Um método no CommentRepository chamado findByTaskId(Long taskId) que devolve os comentários da tarefa em ordem crescente de createdAt, usando @Query com o parâmetro nomeado :taskId e navegando o relacionamento por c.task.id.`,
    starterCode: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "comment")
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // 1. Campo text com restricao de nao nulo e tamanho maximo

    // 2. Campo createdAt nao nulo

    // 3. Relacionamento ManyToOne com a coluna task_id

    // 4. Construtor protegido sem argumentos e construtor publico so com o texto

    // 5. Getter de task e setter de task (acesso pacote)
}`,
    criteria: [
      'A entidade Comment declara os campos id, text, createdAt e task com as anotações @Id IDENTITY, @Column adequadas e @ManyToOne',
      'O relacionamento usa @JoinColumn(name = "task_id", nullable = false), gerando a coluna da chave estrangeira na tabela comment',
      'Existe um construtor protegido sem argumentos e um construtor público que recebe o texto e define createdAt com LocalDateTime.now()',
      'Task.java contém a coleção comments com @OneToMany(mappedBy = "task"), cascade com PERSIST e MERGE e orphanRemoval = true',
      'O método addComment atualiza os dois lados do relacionamento e getComments devolve List.copyOf(comments)',
      'O CommentRepository tem findByTaskId com @Query usando c.task.id = :taskId e ORDER BY c.createdAt ASC',
    ],
    modelSolution: [
      { t: 'p', text: 'A entidade completa. Os dois construtores têm papéis distintos: o protegido é o caminho do **JPA** (ele instancia a partir do banco), e o público é o caminho da **aplicação**, que inicializa os dados de negócio.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'Comment.java',
        code: `package com.javacademy.taskflow;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

@Entity
@Table(name = "comment")
public class Comment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 1000)
    private String text;

    @Column(nullable = false)
    private LocalDateTime createdAt;

    @ManyToOne
    @JoinColumn(name = "task_id", nullable = false)
    private Task task;

    protected Comment() {
    }

    public Comment(String text) {
        this.text = text;
        this.createdAt = LocalDateTime.now();
    }

    public void setTask(Task task) {
        this.task = task;
    }

    public Long getId() {
        return id;
    }

    public String getText() {
        return text;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public Task getTask() {
        return task;
    }
}`,
      },
      { t: 'p', text: 'Em `Task.java`, os campos e métodos novos — repare no `cascade` entre chaves, porque são dois valores, e no `mappedBy` apontando para o atributo `task` do arquivo acima.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'Task.java (fragmento: comentários)',
        code: `    @OneToMany(mappedBy = "task",
               cascade = {CascadeType.PERSIST, CascadeType.MERGE},
               orphanRemoval = true)
    private List<Comment> comments = new ArrayList<>();

    public void addComment(Comment comment) {
        this.comments.add(comment);
        comment.setTask(this);
    }

    public List<Comment> getComments() {
        return List.copyOf(comments);
    }`,
      },
      { t: 'p', text: 'Por fim, a consulta do repositório. `c.task.id` navega a referência declarada com `@ManyToOne`, e o Hibernate traduz isso para um JOIN com a tabela `task` — nenhuma coluna nova é necessária do lado da tarefa.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'CommentRepository.java',
        code: `package com.javacademy.taskflow;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface CommentRepository extends JpaRepository<Comment, Long> {

    @Query("SELECT c FROM Comment c WHERE c.task.id = :taskId ORDER BY c.createdAt ASC")
    List<Comment> findByTaskId(@Param("taskId") Long taskId);
}`,
      },
    ],
  },
};
