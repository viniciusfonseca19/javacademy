export default {
  id: 'm6l08',
  moduleId: 'm6',
  number: 8,
  title: 'Controle de acesso: autorização por papel e por dono do recurso',
  durationMinutes: 34,

  objectives: [
    'Aplicar autorização por papel na SecurityFilterChain com hasRole respeitando o prefixo ROLE_',
    'Proteger métodos de serviço com @PreAuthorize depois de habilitar @EnableMethodSecurity',
    'Evolver a entidade Task com um relacionamento de dono usando @ManyToOne User owner',
    'Obter o usuário autenticado a partir do SecurityContextHolder em um helper reutilizável',
    'Implementar checagem de dono no TaskService respondendo 403 sem revelar recurso alheio',
  ],

  prerequisites: [
    'Ter concluído a aula "Endpoints públicos e privados com estado stateless"',
    'Ter concluído a aula "Filtros de autenticação e OncePerRequestFilter"',
    'Ter concluído a aula "Fundamentos de segurança: authentication e authorization"',
    'Ter concluído a aula "Relacionamentos: @ManyToOne e @OneToMany" do módulo 5',
    'Ter concluído a aula "Derived queries e consultas personalizadas" do módulo 5',
  ],

  intro: [
    { t: 'p', text: 'Até aqui a TaskFlow responde a uma pergunta só: **você é quem diz ser?**. Isso é autenticação, e ela foi resolvida pelo filtro da aula 6. Falta a pergunta que protege o dado de verdade: **você pode fazer isso com esse recurso?** Um token válido não deveria permitir que qualquer usuário leia, edite ou apague a tarefa de outra pessoa.' },
    { t: 'p', text: 'Essa segunda pergunta tem duas dimensões que quase sempre aparecem juntas em sistemas reais. A primeira é o **papel** (papel): ADMIN pode tudo, USER opera no seu espaço. A segunda é a **propriedade** (dono): mesmo entre usuários com o mesmo papel, cada um só mexe no que é seu. Esta aula trata das duas, com os mecanismos do Spring Security para cada uma.' },
    { t: 'p', text: 'Você vai usar `hasRole` na cadeia de filtros, proteger métodos com `@PreAuthorize`, evoluir a entidade `Task` para carregar um `owner` apontando para o `User`, criar um helper que lê o usuário atual do `SecurityContextHolder` e escrever a checagem de dono no `TaskService` — terminando com uma regra clara e definitiva para responder 404 ou 403.' },
    { t: 'note', kind: 'tip', title: 'A pergunta que separa iniciante de profissional', text: 'Quando você receber uma API nova para revisar, a segunda pergunta depois de "está autenticado?" é "quem pode acessar o quê?". Se a resposta for "qualquer um autenticado", a API tem um problema de autorização esperando para virar incidente.' },
  ],

  theory: [
    { t: 'h2', text: 'Dois eixos da autorização' },
    { t: 'p', text: 'Antes de escrever código, separe os dois eixos: eles respondem perguntas diferentes, usam mecanismos diferentes e falham de formas diferentes. Misturar os dois num `if` só é a origem dos bugs de permissão mais difíceis de achar.' },
    { t: 'table', headers: ['Eixo', 'Pergunta que responde', 'Onde é declarado', 'Exemplo na TaskFlow'], rows: [
      ['Papel (role)', 'Este usuário tem permissão para a operação?', 'Cadeia de filtros e anotação de método', 'Só ADMIN lista todas as tarefas'],
      ['Dono (ownership)', 'Este recurso pertence a este usuário?', 'Código do service, com o usuário atual como referência', 'USER só edita tarefa que criou'],
    ] },
    { t: 'p', text: 'A autorização por papel é **declarativa**: você escreve a regra uma vez, na configuração, e o Spring aplica. A autorização por dono é **imperativa**: o service precisa comparar o recurso com o usuário atual, porque só o seu código sabe o que significa "dono" naquele contexto. Por isso as duas seções seguintes têm ferramentas diferentes.' },

    { t: 'h2', text: 'Eixo do papel: na cadeia e nos métodos' },
    { t: 'p', text: 'Comece pela cadeia. A TaskFlow ganha um endpoint administrativo de listagem (`GET /api/tasks/admin`) que devolve **todas** as tarefas de **todos** os usuários. Ele precisa ficar atrás de `hasRole("ADMIN")`, e a linha entra junto das demais regras, antes de `anyRequest()`:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'SecurityConfig.java (fragmento: regra de papel na cadeia)',
      code: `.authorizeHttpRequests(auth -> auth
    .requestMatchers("/api/auth/**").permitAll()
    .requestMatchers("/api/tasks/admin").hasRole("ADMIN")
    .anyRequest().authenticated())`,
    },
    { t: 'p', text: 'Duas leituras obrigatórias. A primeira é de **ordem**: a cadeia aplica a primeira regra que casa com o caminho, então `/api/tasks/admin` tem de aparecer antes de `anyRequest().authenticated()` — caso contrário, qualquer usuário autenticado passaria. A segunda é do **prefixo**: `hasRole("ADMIN")` compara internamente com a authority `ROLE_ADMIN`, e é por isso que o filtro da aula 6 monta `"ROLE_" + user.getRole().name()`. O contrato foi fechado lá.' },
    { t: 'table', headers: ['Método', 'Authority comparada', 'Quando usar'], rows: [
      ['hasRole("ADMIN")', 'ROLE_ADMIN (prefixo adicionado automaticamente)', 'Papéis no padrão ROLE_*, o caso do enum Role'],
      ['hasAuthority("ADMIN")', 'ADMIN (literal, sem prefixo)', 'Permissões granulares sem convenção de prefixo'],
      ['hasAnyRole("ADMIN", "USER")', 'ROLE_ADMIN ou ROLE_USER', 'Vários papéis liberados para a mesma rota'],
    ] },
    { t: 'p', text: 'O erro clássico aqui é escrever `hasAuthority("ROLE_ADMIN")` sem entender a diferença, ou `hasAuthority("ADMIN")` quando o filtro gravou `ROLE_ADMIN` — e receber 403 para sempre, sem conseguir explicar. Regra prática: **se a authority nasceu com `ROLE_`, use `hasRole`**; se nasceu sem prefixo, use `hasAuthority`.' },
    { t: 'p', text: 'A cadeia protege a rota, mas e se alguém criar outro caminho que chama o mesmo service? É aí que entra a proteção **em método**, com a anotação `@PreAuthorize`. Primeiro, adicione `@EnableMethodSecurity` na sua `SecurityConfig` para que as anotações passem a valer; depois, marque o método:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'TaskService.java (fragmento: método protegido por anotação)',
      code: `@PreAuthorize("hasRole('ADMIN')")
public List<Task> listAll() {
    return taskRepository.findAll();
}`,
    },
    { t: 'p', text: 'Repare nas aspas: a expressão `@PreAuthorize` é uma string Java, e dentro dela o valor do papel usa **aspas simples** — `hasRole(\'ADMIN\')` — porque as aspas duplas já estão ocupadas pela string. O Spring avalia essa expressão (uma linguagem chamada SpEL) **antes** de entrar no método: sem o papel exigido, o acesso é negado com `AccessDeniedException` e o método nem é executado. Com `@EnableMethodSecurity` na configuração, `GET /api/tasks/admin` passa a ter duas travas: a da rota e a do método.' },
    { t: 'note', kind: 'tip', title: 'Defesa em profundidade, não redundância', text: 'Proteger a rota com `hasRole` e o método com `@PreAuthorize` parece duplicado, mas é intencional: se alguém esquecer a regra de URL ao adicionar uma rota nova, ou expor o service por outro caminho, a segunda trava continua de pé. Em regra de segurança, camada que sobra pesa menos do que camada que falta.' },

    { t: 'h2', text: 'Eixo do dono: a Task ganha um relacionamento' },
    { t: 'p', text: 'Até o módulo 5, a `Task` tinha `id`, `title`, `description`, `status`, `priority` e `createdAt` — e nenhum campo dissesse **quem a criou**. Sem isso, o service não tem como comparar tarefa com usuário: qualquer autenticado que conhecesse um `id` pegaria a tarefa de outro. É por isso que a entidade evolui agora: **o que mudou e por quê** — adicionamos um dono porque dono é pré-requisito para autorizar por propriedade.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'Task.java (fragmento: campos de negócio e o novo relacionamento owner)',
      code: `@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;

    private String description;

    @Enumerated(EnumType.STRING)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    private LocalDateTime createdAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "owner_id")
    private User owner;

    protected Task() {
    }

    public User getOwner() {
        return owner;
    }

    public void setOwner(User owner) {
        this.owner = owner;
    }
}`,
    },
    { t: 'p', text: 'O bloco novo é o final da classe. `@ManyToOne` diz que **muitas tarefas pertencem a um usuário** (relacionamento visto no módulo 5); `@JoinColumn(name = "owner_id")` cria a coluna estrangeira `owner_id` na tabela `tasks`; e `fetch = FetchType.LAZY)` evita carregar o `User` inteiro toda vez que só interessa saber o id. Os getters e setters de `owner` permitem que o service leia e atribua o dono.' },
    { t: 'note', kind: 'warn', title: 'Dados antigos precisam de dono', text: 'Tarefas criadas antes desta alteração ficam com `owner_id` nulo e fariam a checagem falhar de forma feia. Em um banco real, faça a migração junto com a mudança: adicione a coluna, aponte os registros existentes para um usuário (ou os descarte, se forem de teste) e só então exija `NOT NULL`. Esquecer a migração é o jeito mais comum de transformar um deploy em incidente.' },

    { t: 'h2', text: 'Quem é o usuário atual e como o service o usa' },
    { t: 'p', text: 'O filtro da aula 6 publicou o `User` como principal da autenticação no `SecurityContextHolder`. Basta ler de volta — e, como várias classes vão fazer isso, o certo é extrair um helper de uma vez só:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'SecurityUtils.java',
      code: `package com.javacademy.taskflow.security;

import com.javacademy.taskflow.model.User;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

public final class SecurityUtils {

    private SecurityUtils() {
    }

    public static User currentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();

        if (authentication == null || !(authentication.getPrincipal() instanceof User user)) {
            throw new IllegalStateException("Nenhum usuario autenticado no contexto");
        }

        return user;
    }
}`,
    },
    { t: 'p', text: 'Três detalhes. O construtor privado impede instanciar uma classe só de utilitário. A condição `authentication == null` cobre o caso de contexto vazio, e o padrão `instanceof User user` (Java 16+, já seu) cobre o caso de principal ser outra coisa — como a string `anonymousUser`. Em vez de devolver `null` e causar `NullPointerException` três camadas abaixo, o helper falha alto com `IllegalStateException`, apontando a causa exata. Chamado apenas em rotas autenticadas, essa exceção é uma rede de segurança, não um caminho normal.' },

    { t: 'h2', text: 'A checagem de dono no TaskService' },
    { t: 'p', text: 'Agora os dois eixos se encontram no service. Repare que a comparação usa **ids**: `task.getOwner().getId().equals(current.getId())` é mais barato e mais seguro do que comparar objetos inteiros, que poderiam vir de contextos de persistência diferentes.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'TaskService.java',
      code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.Role;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.TaskRepository;
import com.javacademy.taskflow.security.SecurityUtils;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> listMine() {
        User current = SecurityUtils.currentUser();
        return taskRepository.findByOwner(current);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public List<Task> listAll() {
        return taskRepository.findAll();
    }

    public Task getById(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Tarefa nao encontrada"));

        User current = SecurityUtils.currentUser();
        boolean admin = current.getRole() == Role.ADMIN;
        boolean owner = task.getOwner().getId().equals(current.getId());

        if (!admin && !owner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acesso negado a esta tarefa");
        }

        return task;
    }

    public Task create(Task task) {
        task.setOwner(SecurityUtils.currentUser());
        return taskRepository.save(task);
    }

    public void delete(Long id) {
        Task task = getById(id);
        taskRepository.delete(task);
    }
}`,
    },
    { t: 'p', text: 'Leia os métodos em ordem. `listMine` usa o helper e a derived query `findByOwner(User)` que você criou no módulo 5: cada usuário enxerga só o que é seu. `listAll` é o alvo do `@PreAuthorize("hasRole(\'ADMIN\')")`. Em `getById`, as linhas `orElseThrow` respondem **404 quando a tarefa não existe**, e a comparação `!admin && !owner` responde **403 quando existe mas não é sua** — é a regra de status da próxima seção, aplicada em um ponto único que `get`, `put` e `delete` reaproveitam. Em `create`, a linha `task.setOwner(SecurityUtils.currentUser())` define o dono **no servidor**: o cliente nem envia esse campo.' },
    { t: 'table', headers: ['Operação', 'USER', 'ADMIN'], rows: [
      ['GET /api/tasks (listMine)', 'Lista as próprias tarefas', 'Lista as próprias tarefas'],
      ['GET /api/tasks/admin (listAll)', '403 na rota', 'Lista todas as tarefas'],
      ['POST /api/tasks (create)', 'Cria com owner = ele mesmo', 'Cria com owner = ele mesmo'],
      ['GET, PUT, DELETE /api/tasks/{id}', 'Só se for dono da tarefa (senão 403)', 'Pode com qualquer tarefa'],
    ] },

    { t: 'h2', text: '404 ou 403: a regra que você adota' },
    { t: 'p', text: 'Aqui mora uma discussão que aparece em code review de qualquer projeto. Se você devolver 404 para tarefas de outras pessoas, ninguém descobre que elas existem — mas também quebra o contrato do cliente, que não consegue mais distinguir "digitei o id errado" de "não tenho permissão". A proteção real **não está no código de status**: está na checagem que impede a leitura. Escondê-la atrás de um 404 só ajuda se os ids forem adivinháveis — e ids sequenciais são.' },
    { t: 'table', headers: ['Cenário', 'Status', 'Por quê'], rows: [
      ['Tarefa não existe para ninguém', '404 Not Found', 'O recurso pedido não existe de fato'],
      ['Tarefa existe e o usuário é dono ou ADMIN', '200 (ou 201/204)', 'Identidade e permissão confirmadas'],
      ['Tarefa existe, usuário autenticado, mas não é dono', '403 Forbidden', 'Identidade ok, permissão negada'],
      ['Requisição sem token ou com token inválido', '401 Unauthorized', 'Sem identidade não se avalia permissão'],
    ] },
    { t: 'quote', text: 'Regra da TaskFlow: 404 quando o recurso não existe para ninguém; 403 quando existe mas o usuário atual não é dono nem ADMIN. Não troque 403 por 404 para parecer mais seguro — mantenha a checagem forte e o status honesto.' },
    { t: 'note', kind: 'info', title: 'Quando o 404 escondido faz sentido', text: 'Se um dia os ids da TaskFlow virarem UUIDs (não previsíveis), devolver 404 para quem não é dono passa a ser uma política defensável, porque enumerar ids deixa de ser trivial. A escolha em si não é o ponto: escolha **uma** regra, documente e aplique igual em todos os endpoints — o que quebra a confiança do cliente é status que muda de significado a cada rota.' },
  ],

  commonMistakes: [
    { title: 'Confiar no owner enviado pelo cliente', text: 'Aceitar um campo `ownerId` vindo do JSON de `POST /api/tasks` é entregar a autorização ao cliente: qualquer um poderia criar tarefa "em nome" de outro usuário ou alterar o dono de uma existente. O dono **sempre** é atribuído no servidor a partir de `SecurityUtils.currentUser()`, e o campo nem deve existir no DTO de entrada.' },
    { title: 'Checar apenas autenticação e achar que autorização veio junto', text: 'A regra `anyRequest().authenticated()` garante que existe um usuário, não que ele pode acessar aquele recurso. Se o service não compara o dono da tarefa com o usuário atual, qualquer autenticado lê, edita e apaga tarefas alheias apenas conhecendo o `id` — e o teste manual com um token "funciona", escondendo o vazamento.' },
    { title: 'Escrever hasAuthority("ADMIN") onde o filtro gravou ROLE_ADMIN', text: '`hasAuthority` compara literalmente, sem adicionar prefixo: com a authority `ROLE_ADMIN`, a comparação com `ADMIN` nunca casa e toda rota `hasAuthority("ADMIN")` devolve 403 mesmo para administradores. Como o filtro monta `"ROLE_" + role`, use `hasRole("ADMIN")` — ou use `hasAuthority("ROLE_ADMIN")`, que é a mesma coisa, mas escreva sempre uma das duas formas.' },
    { title: 'Comparar o usuário atual com o id vindo da URL', text: 'Ler `/{userId}/tasks` e confiar nele como "o usuário atual" permite que qualquer autenticado assuma a identidade de outro. O parâmetro de rota diz **qual recurso** foi pedido; quem é o usuário vem sempre do `SecurityContextHolder`, via `SecurityUtils.currentUser()`.' },
    { title: 'Devolver 404 para tudo que não é seu, sem decidir a política', text: 'Misturar 404 em uma rota e 403 em outra deixa o cliente sem saber se o id está errado ou se falta permissão. Defina a regra uma vez (404 para inexistente, 403 para não dono) e reaproveite o mesmo `getById` do service em `get`, `put` e `delete` para ela valer em todos.' },
  ],

  bestPractices: [
    { title: 'Centralize a checagem de dono em um único método', text: 'Faça `getById` carregar, validar 404 e validar 403, e deixe `get`, `put` e `delete` chamarem só ele. Um ponto único de decisão elimina a chance de um endpoint esquecer a regra e facilita revisão: mudou a política, mudou em um lugar só.' },
    { title: 'Guarde o dono no servidor, jamais no payload', text: 'Atribuir `owner` com `SecurityUtils.currentUser()` dentro de `create` torna inócua qualquer tentativa de forjar a autentoria. Aplique o mesmo princípio ao resto: campos como `createdAt`, `status` inicial e `id` também são decididos pelo servidor.' },
    { title: 'Proteja rota e método quando o risco for alto', text: 'Para operações administrativas (listar tudo, apagar em massa), use `hasRole` na cadeia **e** `@PreAuthorize` no service. São duas camadas independentes: a primeira bloqueia o acesso cedo, a segunda protege mesmo que a configuração de URL seja reescrita por engano.' },
    { title: 'Compare por id, não por objeto completo', text: '`task.getOwner().getId().equals(current.getId())` é previsível e barato. Comparar `User` inteiros com `equals` herdado pode falhar quando os objetos vêm de sessões de persistência diferentes, e carregar relacionamentos inteiros só para comparar desperdiça consultas.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Autorização tem dois eixos: **papel** (declarativo, na cadeia e em anotação) e **dono** (imperativo, no service).',
      '`hasRole("ADMIN")` compara com `ROLE_ADMIN`: o prefixo é automático, e por isso o filtro grava `"ROLE_" + role`.',
      'A cadeia aplica a primeira regra que casa: `/api/tasks/admin` com `hasRole("ADMIN")` vem antes de `anyRequest().authenticated()`.',
      '`@PreAuthorize("hasRole(\'ADMIN\')")` protege o método antes dele executar, desde que `@EnableMethodSecurity` esteja na configuração.',
      'A `Task` ganhou `@ManyToOne User owner` com a coluna `owner_id`: sem dono registrado, não existe o que comparar.',
      '`SecurityUtils.currentUser()` lê o principal do `SecurityContextHolder` e falha alto quando não há usuário autenticado.',
      'Em `create`, o dono é atribuído no servidor; em `getById`, 404 para inexistente e 403 para tarefa alheia de usuário comum.',
      'A regra escolhida vale para todas as rotas: status honesto, proteção na checagem e não em um 404 cosmético.',
    ] },
    { t: 'note', kind: 'info', title: 'Próximo passo', text: 'Na aula final do módulo você junta tudo em um checklist: HTTPS, segredos fora do repositório, expiração de token, validação de entrada, logs que não vazam e uma revisão antes e depois das melhorias aplicadas à TaskFlow.' },
  ],

  exercises: [
    {
      id: 'm6l08e1',
      type: 'mc',
      question: 'O filtro da TaskFlow grava a authority "ROLE_ADMIN" para um administrador. Qual comparação na cadeia funciona corretamente com esse valor?',
      options: [
        'hasAuthority("ADMIN")',
        'hasRole("ADMIN")',
        'hasAuthority("ROLE_ADMIN") ou hasRole("ADMIN")',
        'Nenhuma: roles não podem ser comparadas na cadeia de filtros',
      ],
      answer: 2,
      explanation: '`hasRole("ADMIN")` adiciona o prefixo `ROLE_` automaticamente e casa com `ROLE_ADMIN`; `hasAuthority("ADMIN")` compara literalmente com `ADMIN` e **nunca** casa com `ROLE_ADMIN`, gerando 403 permanente. Como `hasAuthority` não adiciona nada, `hasAuthority("ROLE_ADMIN")` também funciona — por isso as duas formas da alternativa 3 estão corretas. A alternativa 4 é falsa: comparar authorities na cadeia é exatamente o trabalho do `authorizeHttpRequests`.',
    },
    {
      id: 'm6l08e2',
      type: 'code',
      question: 'Um colega implementou a criação de tarefas assim. Qual é o problema de segurança?',
      code: `@PostMapping
public Task criar(@RequestBody TaskDto dto) {
    Task task = new Task();
    task.setTitle(dto.title());
    task.setOwner(userRepository.findById(dto.ownerId()).orElseThrow());
    return taskRepository.save(task);
}`,
      lang: 'java',
      options: [
        'O dono vem do payload: qualquer autenticado pode criar tarefa em nome de outro usuário',
        'O método não valida o título, então o banco recusa a gravação',
        'Falta o @Transactional, sem o qual o save não persiste nada',
        'O endpoint precisa de @GetMapping para devolver o objeto criado',
      ],
      answer: 0,
      explanation: 'A linha `task.setOwner(userRepository.findById(dto.ownerId())...)` confia em um valor enviado pelo cliente: trocar `ownerId` no JSON basta para assinar tarefas a outra pessoa — ou para esconder tarefas em uma conta que não é a dele. O dono deve vir de `SecurityUtils.currentUser()` no servidor. As demais alternativas tratam de outros aspectos: validação de título é papel do Bean Validation (módulo 4), `save` do `JpaRepository` já grava sem `@Transactional` explícito em operação simples, e o retorno de `POST` não precisa de anotação de leitura.',
    },
    {
      id: 'm6l08e3',
      type: 'tf',
      question: 'Se a SecurityFilterChain exige authenticated() em /api/tasks/{id}, um usuário comum já não consegue editar a tarefa de outro usuário, porque o Spring Security compara o dono do recurso automaticamente.',
      answer: false,
      explanation: '`authenticated()` responde apenas "existe um usuário identificado"; ele **não** sabe o que é dono de tarefa, conceito que só existe no seu domínio. Sem a checagem `task.getOwner().getId().equals(current.getId())` no `TaskService`, qualquer autenticado com o `id` certo edita tarefa alheia. Donança é regra de negócio e precisa ser escrita por você, na camada de serviço.',
    },
    {
      id: 'm6l08e4',
      type: 'short',
      question: 'Por que o dono da tarefa deve ser definido no servidor, em vez de aceitar o campo enviado pelo cliente no JSON?',
      keywords: [
        ['servidor', 'contexto', 'autenticado', 'securitycontextholder', 'usuario atual'],
        ['client', 'payload', 'confiar', 'falsific', 'manipul'],
      ],
      answerText: 'Porque o servidor já sabe quem é o usuário autenticado no contexto, e aceitar o dado do cliente permitiria forjar a autentoria da tarefa trocando o campo no payload.',
      explanation: 'O valor enviado pelo cliente é **afirmação**, não prova: qualquer um pode alterar o JSON antes de enviar. Já o principal disponível em `SecurityUtils.currentUser()` veio do token validado pelo filtro, que conferiu assinatura e carregou o usuário no banco. Definir `owner` no servidor fecha a porta para criação de tarefas em nome de terceiros e para reatribuição de dono em tarefas existentes.',
    },
    {
      id: 'm6l08e5',
      type: 'mc',
      question: 'Dentro do TaskService, como obter de forma segura o usuário que fez a requisição atual?',
      options: [
        'Ler o caminho /api/tasks/{userId} da URL e buscar esse id no banco',
        'Chamar SecurityUtils.currentUser(), que lê o principal publicado no SecurityContextHolder pelo filtro',
        'Receber o e-mail em um campo do corpo da requisição e fazer login de novo',
        'Usar uma variável estática na classe TaskService guardada no último login',
      ],
      answer: 1,
      explanation: 'O `JwtAuthenticationFilter` já publicou o `User` validado no `SecurityContextHolder` da thread, então `SecurityUtils.currentUser()` devolve a identidade autenticada com custo zero e sem nova consulta. Ler o id da URL é assumir que o cliente diz a verdade sobre quem é; e-mail no payload não prova nada; variável estática compartilharia identidade entre requisições de usuários diferentes, um vazamento grave.',
    },
  ],

  challenge: {
    id: 'm6l08c1',
    title: 'Checagem de dono no TaskService',
    fileName: 'TaskService.java',
    prompt: 'Implemente a autorização por dono do recurso no TaskService da TaskFlow (pacote com.javacademy.taskflow.service). O service recebe um TaskRepository no construtor e um Task com o relacionamento @ManyToOne User owner já criado. Requisitos: (1) um método getById(Long id) que busca a tarefa, devolve 404 quando ela não existe e, quando existe, devolve 403 se o usuário atual (obtido com SecurityUtils.currentUser()) não for dono nem tiver papel ADMIN; (2) um método create(Task task) que define o dono com o usuário atual antes de salvar, ignorando qualquer valor de dono venha do cliente; (3) um método listMine() que devolve apenas as tarefas do usuário atual; (4) um método listAll() protegido com @PreAuthorize("hasRole(\'ADMIN\')") que devolve todas; (5) um método delete(Long id) que reaproveita getById para não repetir a regra. Use ResponseStatusException com HttpStatus.NOT_FOUND e HttpStatus.FORBIDDEN.',
    starterCode: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.repository.TaskRepository;
import com.javacademy.taskflow.security.SecurityUtils;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    // 1) getById: 404 se nao existir, 403 se nao for dono nem ADMIN
    // 2) create: dono sempre igual ao usuario autenticado
    // 3) listMine: tarefas do usuario atual
    // 4) listAll: apenas para ROLE_ADMIN, com @PreAuthorize
    // 5) delete: reaproveita getById para validar acesso
}`,
    criteria: [
      'getById usa findById com orElseThrow devolvendo ResponseStatusException de NOT_FOUND quando a tarefa não existe',
      'getById compara o id do dono da tarefa com o id do usuário atual e lança FORBIDDEN quando não é dono e não é ADMIN',
      'A condição de acesso aceita o caminho de administrador (Role.ADMIN) além do caminho de dono',
      'create atribui o dono a partir de SecurityUtils.currentUser() antes do save, sem ler dono do payload',
      'listAll é anotado com @PreAuthorize usando hasRole(\'ADMIN\') e listMine filtra pelo usuário atual',
      'delete carrega a tarefa por getById antes de remover, reaproveitando a mesma checagem de acesso',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo a versão de referência. O ponto central é `getById`: ele concentra 404 e 403, e os demais métodos o reaproveitam — `delete` nem mesmo precisa de checagem própria.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskService.java',
        code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.Role;
import com.javacademy.taskflow.model.Task;
import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.TaskRepository;
import com.javacademy.taskflow.security.SecurityUtils;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;

    public TaskService(TaskRepository taskRepository) {
        this.taskRepository = taskRepository;
    }

    public List<Task> listMine() {
        User current = SecurityUtils.currentUser();
        return taskRepository.findByOwner(current);
    }

    @PreAuthorize("hasRole('ADMIN')")
    public List<Task> listAll() {
        return taskRepository.findAll();
    }

    public Task getById(Long id) {
        Task task = taskRepository.findById(id)
            .orElseThrow(() -> new ResponseStatusException(
                HttpStatus.NOT_FOUND, "Tarefa nao encontrada"));

        User current = SecurityUtils.currentUser();
        boolean admin = current.getRole() == Role.ADMIN;
        boolean owner = task.getOwner().getId().equals(current.getId());

        if (!admin && !owner) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Acesso negado a esta tarefa");
        }

        return task;
    }

    public Task create(Task task) {
        task.setOwner(SecurityUtils.currentUser());
        return taskRepository.save(task);
    }

    public void delete(Long id) {
        Task task = getById(id);
        taskRepository.delete(task);
    }
}`,
      },
      { t: 'p', text: 'Para conferir na prática: crie duas contas, crie uma tarefa com a primeira e tente `GET /api/tasks/{id}` com o token da segunda — o esperado é `403` com a mensagem de acesso negado; consulte o mesmo id com o token da dona e com um administrador, e ambos devem receber `200`.' },
    ],
  },
};
