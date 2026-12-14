export default {
  id: 'm4l10',
  moduleId: 'm4',
  number: 10,
  title: 'Bean Validation: validando dados de entrada',
  durationMinutes: 30,

  objectives: [
    'Instalar o spring-boot-starter-validation no projeto TaskFlow',
    'Aplicar anotações de restrição nos componentes do TaskRequest',
    'Disparar a validação com @Valid no parâmetro anotado com @RequestBody',
    'Interpretar a resposta 400 devolvida pelo Spring quando uma restrição falha',
    'Combinar validação declarativa no DTO com as invariantes mantidas no service',
  ],

  prerequisites: [
    'Ter concluído a aula "DTOs: separando request e response"',
    'Ter concluído a aula "pom.xml e gerenciamento de dependências"',
    'Ter concluído a aula "Controllers e mapeamento de endpoints"',
    'Ter concluído a aula "Métodos HTTP, códigos de status e JSON"',
  ],

  intro: [
    { t: 'p', text: 'O `TaskRequest` que você criou na aula anterior aceita qualquer coisa. Um JSON sem `title`, com `priority` esquecido ou com um título de 500 caracteres entra sem resistência e só encontra o primeiro obstáculo dentro do `TaskService`, quando a regra antiga dispara `IllegalArgumentException` — e uma exceção sem tratamento chega ao cliente como **500**, como se o servidor tivesse falhado por culpa do próprio servidor.' },
    { t: 'p', text: 'Os dados ruins deveriam morrer na fronteira, com uma resposta `400 Bad Request` dizendo exatamente o que está errado. É para isso que existe **Bean Validation**: anotações declarativas nos campos do DTO que o Spring executa automaticamente antes de qualquer regra de negócio rodar.' },
    { t: 'p', text: 'Nesta aula você adiciona a dependência correta ao `pom.xml`, aplica as anotações `@NotBlank`, `@Size`, `@NotNull`, `@Min` e `@Max` no `TaskRequest`, aprende onde o `@Valid` precisa ser escrito para a validação acontecer, vê o corpo JSON que o Spring devolve quando uma restrição falha e entende por que a checagem dentro do service continua de pé.' },
    { t: 'note', kind: 'tip', title: 'Duas linhas de defesa', text: 'Pense na validação como o porteiro do prédio: ela recusa o que é visivelmente inválido antes de deixar a pessoa subir. As regras de negócio do service continuam lá porque algumas coisas só se descobrem depois — como transições de status que dependem do estado atual da tarefa.' },
  ],

  theory: [
    { t: 'h2', text: 'Validar na fronteira, não no fundo' },
    { t: 'p', text: 'A fronteira da aplicação é o ponto onde dados externos e não confiáveis entram. Tudo o que vem de um cliente HTTP pode estar errado: ausente, vazio, grande demais, em formato errado. Quando você aceita esses dados e os empurra para camadas internas, cada camada precisa se defender sozinha — e acaba não se defendendo.' },
    { t: 'ul', items: [
      '**Falha rápida**: o problema é reportado no primeiro milissegundo, antes de qualquer acesso ao repositório.',
      '**Resposta consistente**: toda entrada inválida vira `400` com o mesmo formato, em vez de erros diferentes a cada camada.',
      '**Service focado no negócio**: o service deixa de repetir checagens de forma e passa a se preocupar com regras de verdade.',
      '**Contrato documentado no código**: as anotações dizem, ao lado do campo, o que a API aceita — sem precisar consultar planilha.',
    ] },
    { t: 'p', text: 'Bean Validation é a especificação (Jakarta Bean Validation) e o Spring Boot a traz implementada por padrão em um starter próprio. A regra é simples e vale para o resto da carreira: **toda funcionalidade nova começa no `pom.xml`**.' },

    { t: 'h2', text: 'Instalando o spring-boot-starter-validation' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (dependência de validação)', code: `<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>

  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-validation</artifactId>
  </dependency>
</dependencies>` },
    { t: 'p', text: 'Os dois starters aparecem juntos para deixar claro o papel de cada um: o `webmvc` atende requisições e converte JSON, o `validation` é quem fornece as anotações de restrição e o motor que as verifica. Repare que a dependência **não declara `<version>`** — a versão 4.1.2 é herdada do `spring-boot-starter-parent`, exatamente como você viu na aula de gerenciamento de dependências. Sem esta linha, as anotações não existem no classpath e o código nem compila.' },

    { t: 'h2', text: 'As anotações de restrição que você vai usar' },
    { t: 'table', headers: ['Anotação', 'O que rejeita', 'Exemplo de uso'], rows: [
      ['@NotNull', 'valor nulo', 'prioridade deve ser enviada'],
      ['@NotBlank', 'nulo, vazio e só com espaços', 'title deve conter texto de verdade'],
      ['@Size(max = 100)', 'texto com mais caracteres que o limite', 'title com no máximo 100 caracteres'],
      ['@Min(1) / @Max(5)', 'número fora da faixa', 'prioridade numérica entre 1 e 5'],
      ['@Pattern(regexp = ...)', 'texto que não bate com a expressão regular', 'código no formato AAA-0000'],
    ] },
    { t: 'p', text: 'A distinção mais importante é entre `@NotNull` e `@NotBlank`. Em `@NotNull`, a string `"   "` passa: ela não é nula, tem três espaços. Já `@NotBlank` exige que sobrem caracteres depois de ignorar os espaços — é a anotação certa para textos que o usuário digita. `@Pattern` entra aqui só como menção: ele resolve formatos específicos com expressão regular, mas qualquer regra além do simples rapidamente fica ilegível e melhor migraria para o service.' },
    { t: 'code', lang: 'java', caption: 'TaskRequest.java (com validação)', code: `package com.javacademy.taskflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.javacademy.taskflow.model.Priority;

public record TaskRequest(
        @NotBlank(message = "o titulo e obrigatorio")
        @Size(max = 100, message = "o titulo deve ter no maximo 100 caracteres")
        String title,
        @Size(max = 500, message = "a descricao deve ter no maximo 500 caracteres")
        String description,
        @NotNull(message = "a prioridade e obrigatoria")
        Priority priority) {
}` },
    { t: 'p', text: 'Leia declaração por declaração. Em `title`, o `@NotBlank` rejeita ausência e espaços em branco e o `@Size(max = 100)` impede títulos gigantes; em `description`, apenas o limite de tamanho — o campo pode ficar de fora do JSON; em `priority`, o `@NotNull` cumpre a escolha feita na aula anterior (recusar a requisição em vez de assumir um padrão). O atributo `message` personaliza o texto devolvido ao cliente — sem ele, o Bean Validation usaria mensagens padrão em inglês. Os `@Min` e `@Max` da tabela valem para campos numéricos (como um `Integer priority` ou um campo `score`): como aqui a prioridade é o enum `Priority`, o `@NotNull` já basta — mas guarde o par para o dia em que um número com faixa aparecer na sua API.' },

    { t: 'h2', text: 'Disparando a validação com @Valid' },
    { t: 'p', text: 'Escrever as anotações no record ainda não faz nada: falta dizer ao Spring para **verificar** aquele objeto. A marcação é `@Valid` no parâmetro que recebe o corpo da requisição — não na classe, não no método, no parâmetro.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java (fragmento dos endpoints de criação e atualização)', code: `    @PostMapping
    public ResponseEntity<TaskResponse> criar(@Valid @RequestBody TaskRequest request) {
        TaskResponse criada = service.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> atualizar(@PathVariable Long id, @Valid @RequestBody TaskRequest request) {
        return service.atualizar(id, request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }` },
    { t: 'p', text: 'Nas duas assinaturas, `@Valid` acompanha `@RequestBody`: primeiro o Jackson converte o JSON em `TaskRequest`, depois as restrições declaradas no record são executadas e só então o método continua. Em `criar`, se algo falhar, a linha `service.criar(request)` **nunca é alcançada** — a validação acontece antes do service, na entrada. O import da anotação é `org.springframework.validation.annotation.Valid`.' },
    { t: 'note', kind: 'warn', title: 'Esquecer o @Valid é o erro mais comum', text: 'Sem ele, as anotações ficam no código sem efeito algum: o JSON inválido chega ao service e a regra antiga continua sendo a única defesa. Se você alterou o record e nada mudou nas respostas, confira o `@Valid` primeiro — é o detalhe que mais se perde.' },

    { t: 'h2', text: 'O que acontece quando a validação falha' },
    { t: 'ol', items: [
      'O Jackson desserializa o corpo da requisição em `TaskRequest`.',
      'O Spring executa as restrições anotadas nos componentes do record.',
      'Ao encontrar violação, lança `MethodArgumentNotValidException` com todos os erros de campo.',
      'O DispatcherServlet converte a exceção em `400 Bad Request` e devolve um corpo JSON de erro.',
    ] },
    { t: 'p', text: 'Enviando `{"title": "  ", "priority": "ALTA"}` para o `POST /api/tasks`, a resposta chega com status `400` e este corpo — é o formato padrão do Spring Boot, gerado automaticamente sem que você escreva uma linha:' },
    { t: 'code', lang: 'json', caption: 'Resposta padrão do Spring Boot para a violação (400)', code: `{
  "timestamp": "2026-05-05T14:32:11.482Z",
  "status": 400,
  "error": "Bad Request",
  "path": "/api/tasks"
}` },
    { t: 'p', text: 'O corpo confirma o status e o caminho, mas **não diz qual campo falhou**: o detalhe por campo (`title`, `priority`, mensagem de cada um) fica dentro da `MethodArgumentNotValidException`, que por padrão não é exposta. O servidor registra os erros no log, e você consegue recuperá-los por `getBindingResult()`. É exatamente essa lacuna que a aula seguinte fecha, com um handler que devolve o padrão abaixo:' },
    { t: 'code', lang: 'json', caption: 'Formato padronizado de erro que a aula 11 montará (referência)', code: `{
  "timestamp": "2026-05-05T14:32:11.482Z",
  "status": 400,
  "message": "dados invalidos na requisicao",
  "path": "/api/tasks",
  "fieldErrors": [
    { "field": "title", "message": "o titulo e obrigatorio" },
    { "field": "priority", "message": "a prioridade e obrigatoria" }
  ]
}` },

    { t: 'h2', text: 'Defesa em profundidade: o service continua vigiando' },
    { t: 'p', text: 'Com `@NotBlank` no DTO, a checagem de título dentro de `TaskService.criar` parece redundante — mas ela continua de pé por um motivo de projeto: **a invariante pertence a quem a formula**. O DTO valida a forma dos dados recebidos por HTTP; o service valida as regras do negócio, e ele pode ser chamado por outro caminho no futuro (um job, uma fila, um teste) que não passa pelo controller.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java (fragmento do método criar)', code: `    public TaskResponse criar(TaskRequest request) {
        if (request.title() == null || request.title().isBlank()) {
            throw new IllegalArgumentException("titulo da tarefa e obrigatorio");
        }
        Task task = request.toEntity();
        task.setStatus(TaskStatus.PENDENTE);
        return TaskResponse.from(repository.save(task));
    }` },
    { t: 'p', text: 'As duas linhas de defesa cobrem camadas diferentes: o `@NotBlank` recusa a entrada com `400` e mensagem de campo; a checagem do service protege qualquer outro chamador com `IllegalArgumentException`. Quando as duas existem, o erro que o cliente vê é o `400` da fronteira — a do service só apareceria se alguém acessasse o service diretamente.' },
    { t: 'h3', text: 'Validando caminho e parâmetros de consulta (por cima)' },
    { t: 'p', text: 'O `@Valid` do corpo não cobre `@PathVariable` nem `@RequestParam`: para eles, a técnica é colocar `@Validated` na classe do controller e a anotação de restrição direto no parâmetro — por exemplo, `@PathVariable @Min(1) Long id` rejeita ids menores que 1 com `400`. É o mesmo mecanismo de Bean Validation em outro ponto de entrada, e você usará apenas em casos pontuais: na TaskFlow, os cinco endpoints trabalham com ids livres e o corpo é onde a validação importa.' },
    { t: 'note', kind: 'info', title: 'O que fica para a aula 11', text: 'O Spring já devolve 400 quando a validação falha, mas o corpo padrão não identifica os campos e cada tipo de exceção gera um formato diferente. A próxima aula padroniza tudo isso em um único corpo de erro, tratado em um ponto só da aplicação.' },
  ],

  commonMistakes: [
    { title: 'Esquecer o @Valid no parâmetro do controller', text: 'As anotações no record são apenas declarações: sem `@Valid` ao lado de `@RequestBody`, o Spring não executa nenhuma restrição e o JSON inválido segue direto para o service. É o erro mais frequente desta aula — confira o parâmetro antes de investigar qualquer outra coisa.' },
    { title: 'Confundir @NotNull com @NotBlank', text: 'Em um campo com `@NotNull`, a string `"   "` passa, porque ela não é nula — e o usuário digitou só espaços. Para textos digitados pelo cliente, use `@NotBlank`, que também rejeita o valor vazio e o que sobra depois de ignorar os espaços.' },
    { title: 'Escrever @Valid na classe TaskRequest', text: 'A validação é disparada **no ponto de entrada**, então a marcação pertence ao parâmetro que recebe o corpo. Anotar a classe não tem efeito algum no Spring MVC e cria a falsa sensação de que a proteção está ativa enquanto requisições inválidas continuam entrando.' },
    { title: 'Esperar que o corpo padrão de erro traga os campos', text: 'A resposta 400 padrão traz apenas `timestamp`, `status`, `error` e `path`: o nome do campo que falhou não aparece, embora esteja dentro da exceção. Clientes que dependem daquele JSON ficam sem saber o que corrigir até a padronização da aula 11 ser implementada.' },
    { title: 'Apagar a regra do service ao anotar o DTO', text: 'Remover a checagem de título do `TaskService.criar` porque "o DTO já valida" enfraquece a aplicação: qualquer chamada futura que contorne o controller fica sem defesa. Mantenha as duas linhas — a fronteira recusa cedo, o service protege a invariante.' },
  ],

  bestPractices: [
    { title: 'Validar sempre no DTO da fronteira', text: 'Coloque as restrições junto do dado que recebe o cliente: em `TaskRequest`, o objeto que representa a entrada. Assim o contrato fica legível em um lugar só e qualquer novo endpoint que reutilize o record herda a validação automaticamente.' },
    { title: 'Escrever mensagens de erro em português com o atributo message', text: 'A mensagem padrão do Bean Validation sai em inglês e não ajuda quem consome a API. Declare `message = "o titulo e obrigatorio"` na própria anotação: o texto vira documentação viva e chega pronto para o cliente.' },
    { title: 'Usar a anotação mais específica para cada regra', text: '`@NotBlank` para texto digitado, `@NotNull` para valor obrigatório, `@Size` para limite de caracteres e faixas numéricas com `@Min`/`@Max`. Evite `@Pattern` para regras de negócio simples: expressão regular escondida em anotação é código que ninguém mantém.' },
    { title: 'Manter as invariantes de negócio no service', text: 'A validação declarativa cobre forma; o service cobre sentido. Regras que dependem de contexto — transição de status, unicidade, limite por usuário — não cabem em anotação e devem continuar em código de negócio, mesmo com o DTO bem validado.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo em um minuto:' },
    { t: 'ul', items: [
      'Bean Validation recusa dados inválidos na fronteira, antes de qualquer regra de negócio ou acesso ao repositório.',
      'A dependência obrigatória é `spring-boot-starter-validation` no `pom.xml`, sem `<version>`.',
      '`@NotBlank` rejeita nulo, vazio e espaços; `@NotNull` rejeita apenas nulo — essa é a distinção que mais se erra.',
      '`@Size` limita o tamanho do texto; `@Min` e `@Max` limitam números; `@Pattern` cobre formatos específicos.',
      'As anotações ficam nos componentes do `TaskRequest`, e `@Valid` vai no parâmetro `@RequestBody` do controller.',
      'A violação gera `MethodArgumentNotValidException`, convertida em `400` com corpo padrão sem detalhe de campo.',
      'A checagem de título permanece no `TaskService`: fronteira valida forma, service garante a invariante.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A aula 11 ataca o outro lado do erro: exceções de negócio como `TaskNotFoundException` e falhas inesperadas, tratadas em um ponto único por `@RestControllerAdvice` com um corpo JSON padronizado.' },
  ],

  exercises: [
    {
      id: 'm4l10e1',
      type: 'mc',
      question: 'Qual anotação impede que um campo de texto receba valor nulo OU apenas espaços em branco?',
      options: ['@NotNull', '@NotBlank', '@Size(min = 1)', '@Pattern'],
      answer: 1,
      explanation: 'O `@NotBlank` rejeita três casos: valor nulo, string vazia e string composta só por espaços — é a escolha certa para texto digitado pelo usuário. O `@NotNull` deixa `"   "` passar porque o valor não é nulo; `@Size(min = 1)` conta caracteres e também aceita espaços; `@Pattern` exige adesão a uma expressão regular, não é o instrumento para isso.',
    },
    {
      id: 'm4l10e2',
      type: 'code',
      question: 'O endpoint `POST /api/tasks` recebe o corpo abaixo, com `@Valid` no parâmetro. Qual é a resposta esperada?',
      code: `public record TaskRequest(
        @NotBlank(message = "o titulo e obrigatorio")
        String title,
        @NotNull(message = "a prioridade e obrigatoria")
        Priority priority) {
}

// corpo enviado pelo cliente:
// { "title": "   ", "priority": "ALTA" }`,
      lang: 'java',
      options: [
        '201 Created, com a tarefa criada e status PENDENTE',
        '400 Bad Request, com erro de validação apontando o campo title',
        '500 Internal Server Error, porque o service lança exceção',
        '404 Not Found, porque nenhum id foi enviado',
      ],
      answer: 1,
      explanation: 'A string `"   "` não é nula, mas o `@NotBlank` a rejeita por conter só espaços. O Spring executa as restrições antes de chamar o service, lança `MethodArgumentNotValidException` e responde `400`. A alternativa 3 descreveria o comportamento sem a validação (a regra do service viria `IllegalArgumentException` sem tratamento), e `201`/`404` não se aplicam porque a criação nem começa.',
    },
    {
      id: 'm4l10e3',
      type: 'tf',
      question: 'As anotações de restrição escritas nos componentes do TaskRequest têm efeito mesmo quando o parâmetro do controller não está anotado com @Valid.',
      answer: false,
      explanation: 'Sem `@Valid` no parâmetro anotado com `@RequestBody`, o Spring não executa as restrições: elas ficam declaradas no record, mas nenhum motor as verifica naquele ponto da requisição. O JSON inválido segue direto para o service, e só a regra de negócio antiga (que pode virar `500`) tenta defender a aplicação.',
    },
    {
      id: 'm4l10e4',
      type: 'short',
      question: 'Explique, em uma ou duas frases, a diferença entre @NotNull e @NotBlank e qual deles você usaria no título de uma tarefa.',
      keywords: [
        ['null', 'nulo'],
        ['espaco', 'espaço', 'em branco', 'vazio', 'blank'],
        ['title', 'titulo', 'título'],
      ],
      answerText: '@NotNull rejeita apenas o valor nulo, enquanto @NotBlank rejeita nulo, string vazia e string só com espaços. No título de uma tarefa, o certo é @NotBlank, porque o usuário pode enviar apenas espaços e ainda assim não digitar nada.',
      explanation: 'A diferença está no caso `"   "`: ele passa no `@NotNull` (há um valor) e falha no `@NotBlank` (não há texto de verdade). Por isso campos digitados usam `@NotBlank` — e, se o campo fosse um objeto obrigatório sem noção de texto, `@NotNull` seria a anotação correta.',
    },
    {
      id: 'm4l10e5',
      type: 'mc',
      question: 'Com o @NotBlank declarado no TaskRequest, por que a checagem de título dentro do TaskService.criar continua existindo?',
      options: [
        'Porque o Bean Validation só funciona em aplicações que usam banco de dados',
        'Porque o service pode ser chamado por outra fronteira que não passa pelo controller, e a invariante é responsabilidade dele',
        'Porque o @Valid só valida o primeiro componente do record',
        'Porque anotações de validação não têm efeito sobre records, apenas sobre classes tradicionais',
      ],
      answer: 1,
      explanation: 'Essa é a ideia de defesa em profundidade: o DTO protege a entrada HTTP, mas o service é quem formula a regra e pode ser invocado por um teste, um job ou outra camada no futuro. As demais alternativas são falsas: o Bean Validation não depende de banco, `@Valid` percorre todos os componentes validáveis e as anotações funcionam em records — foi exatamente o que você aplicou no `TaskRequest`.',
    },
  ],

  challenge: {
    id: 'm4l10c1',
    title: 'Validando a entrada da TaskFlow',
    fileName: 'TaskRequest.java',
    prompt: 'Proteja a fronteira da TaskFlow API com Bean Validation. Adicione ao record TaskRequest as restrições que impedem título nulo ou em branco (com limite de 100 caracteres), descrição com no máximo 500 caracteres e prioridade obrigatória, cada uma com mensagem personalizada em português. Depois ajuste o TaskController para que os endpoints POST /api/tasks e PUT /api/tasks/{id} disparem a validação com @Valid. Por fim, liste no seu caderno qual resposta a API devolve para {"title": "  "} e por qual mecanismo do Spring ela é gerada.',
    starterCode: `package com.javacademy.taskflow.dto;

import com.javacademy.taskflow.model.Priority;

public record TaskRequest(String title, String description, Priority priority) {
}

// TaskController.java (trecho a ajustar)
//
// @PostMapping
// public ResponseEntity<TaskResponse> criar(@RequestBody TaskRequest request) {
//     TaskResponse criada = service.criar(request);
//     return ResponseEntity.status(HttpStatus.CREATED).body(criada);
// }`,
    criteria: [
      'O TaskRequest declara @NotBlank em title, com message personalizado indicando que o título é obrigatório',
      'O TaskRequest declara @Size com max = 100 em title e max = 500 em description, ambos com message',
      'O TaskRequest declara @NotNull em priority com message personalizado em português',
      'O parâmetro de criar e o de atualizar no TaskController estão anotados com @Valid além de @RequestBody',
      'As anotações vêm de jakarta.validation.constraints e @Valid de org.springframework.validation.annotation.Valid',
      'Nenhuma regra de negócio foi removida do TaskService ao adicionar as restrições no DTO',
    ],
    modelSolution: [
      { t: 'p', text: 'As restrições ficam declaradas na própria assinatura do record: quem lê o `TaskRequest` enxerga o contrato sem sair do arquivo. As mensagens personalizadas substituem os textos padrão em inglês do Bean Validation.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskRequest.java',
        code: `package com.javacademy.taskflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import com.javacademy.taskflow.model.Priority;

public record TaskRequest(
        @NotBlank(message = "o titulo e obrigatorio")
        @Size(max = 100, message = "o titulo deve ter no maximo 100 caracteres")
        String title,
        @Size(max = 500, message = "a descricao deve ter no maximo 500 caracteres")
        String description,
        @NotNull(message = "a prioridade e obrigatoria")
        Priority priority) {
}`,
      },
      { t: 'p', text: 'No controller, `@Valid` acompanha `@RequestBody` nos dois endpoints que recebem corpo. A partir daí, um JSON sem título devolve `400` com a mensagem `o titulo e obrigatorio` antes mesmo de o service ser chamado.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskController.java (fragmento dos endpoints com validação)',
        code: `    @PostMapping
    public ResponseEntity<TaskResponse> criar(@Valid @RequestBody TaskRequest request) {
        TaskResponse criada = service.criar(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(criada);
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> atualizar(@PathVariable Long id, @Valid @RequestBody TaskRequest request) {
        return service.atualizar(id, request)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }`,
      },
    ],
  },
}
