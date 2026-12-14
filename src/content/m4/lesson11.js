export default {
  id: 'm4l11',
  moduleId: 'm4',
  number: 11,
  title: 'Tratamento global de exceções com @RestControllerAdvice',
  durationMinutes: 34,

  objectives: [
    'Explicar por que try/catch repetido em cada endpoint é um antipadrão',
    'Criar uma classe de tratamento global com @RestControllerAdvice',
    'Mapear TaskNotFoundException para 404 e IllegalArgumentException para 400',
    'Montar um corpo de erro padronizado com o record ApiError',
    'Evitar vazar detalhes internos na resposta de erro 500',
  ],

  prerequisites: [
    'Ter concluído a aula "Bean Validation: validando dados de entrada"',
    'Ter concluído a aula "Services e injeção de dependência por construtor"',
    'Ter concluído a aula "Exceções personalizadas e hierarquia de erros" do módulo 3',
    'Ter concluído a aula "Métodos HTTP, códigos de status e JSON"',
  ],

  intro: [
    { t: 'p', text: 'O erro "tarefa não encontrada" na TaskFlow é sinalizado hoje por um `Optional` vazio e por um retorno `false`, e cada método do controller traduz isso em `404` à sua maneira. Já o `IllegalArgumentException` lançado pelo service não é traduzido por ninguém: ele sobe, o Spring não acha tratamento e o cliente recebe um `500 Internal Server Error` — como se a falha fosse do servidor, quando na verdade o problema estava nos dados enviados.' },
    { t: 'p', text: 'A tentação é envolver cada endpoint em um `try/catch`. Funciona no terceiro endpoint e vira manutenção pura no décimo: o mesmo bloco copiado, respostas de erro que nunca ficam iguais e um `catch (Exception)` escondendo bugs. Existe uma forma canônica de resolver isso no Spring, e ela trata todos os erros da aplicação em um lugar só.' },
    { t: 'p', text: 'Nesta aula você cria a `TaskNotFoundException` (conectando com as exceções personalizadas do módulo 3), monta um record `ApiError` para o corpo do erro, escreve a classe `GlobalExceptionHandler` com `@RestControllerAdvice` e aprende como o Spring escolhe o handler certo — e por que o `500` nunca pode devolver o que aconteceu por dentro.' },
    { t: 'note', kind: 'info', title: 'A ideia de uma linha', text: 'Em vez de cada método capturar exceções, o método **lança** e uma classe única **captura e responde**. Quem executa a operação não sabe (nem deve saber) como o erro virará JSON.' },
  ],

  theory: [
    { t: 'h2', text: 'O custo dos erros espalhados' },
    { t: 'p', text: 'Repare no preço atual da abordagem sem tratamento. Em `GET /api/tasks/42`, quando não existe tarefa com esse id, o `Optional` vazio vira `ResponseEntity.notFound().build()` — ok. Mas quando o `TaskService.criar` lança `IllegalArgumentException`, nada captura: a exceção chega ao DispatcherServlet e o Spring responde `500`, sem dizer ao cliente que o campo `title` era o problema.' },
    { t: 'p', text: 'A saída que a maioria dos iniciantes tenta é envolver o corpo de cada endpoint assim:' },
    { t: 'code', lang: 'java', caption: 'TaskController.java (tentativa de tratamento com try/catch em cada método)', code: `package com.javacademy.taskflow.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.javacademy.taskflow.dto.TaskRequest;
import com.javacademy.taskflow.dto.TaskResponse;
import com.javacademy.taskflow.service.TaskService;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService service;

    public TaskController(TaskService service) {
        this.service = service;
    }

    @PostMapping
    public ResponseEntity<TaskResponse> criar(@RequestBody TaskRequest request) {
        try {
            TaskResponse criada = service.criar(request);
            return ResponseEntity.status(HttpStatus.CREATED).body(criada);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().build();
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}` },
    { t: 'p', text: 'O método `criar` virou metade código de negócio e metade código de defesa. E os problemas se acumulam: o `PUT`, o `DELETE` e qualquer endpoint futuro repetirão exatamente os mesmos dois blocos `catch`; as respostas de erro saem sem corpo, então o cliente não sabe o que corrigir; e o `catch (Exception)` engole qualquer bug inesperado, transformando um defeito de código em um `400` ou `500` silencioso no log.' },

    { t: 'h2', text: 'Um ponto de tratamento para toda a aplicação' },
    { t: 'p', text: 'O Spring MVC percorre um caminho fixo quando uma exceção sobe: ela sai do método do controller ou do service, chega ao `DispatcherServlet` e, se ninguém capturou, o container procura um método **`@ExceptionHandler`** capaz de tratá-la. Os handlers podem ficar na própria classe do controller ou — é aqui que interessa — em uma classe única, anotada com **`@RestControllerAdvice`**, que vale para todos os controllers da aplicação.' },
    { t: 'ul', items: [
      '**Um lugar só**: a política de erro do projeto é escrita uma vez e atende todos os endpoints.',
      '**Resposta consistente**: todo erro sai no mesmo formato de JSON, com status, mensagem e caminho.',
      '**Controller limpo**: os métodos deixam de misturar lógica de negócio com blocos de captura.',
      '**Reaproveitamento**: um novo controller nasce já coberto pelo advice, sem escrever nada.',
    ] },
    { t: 'p', text: 'A classe de advice combina duas anotações: `@RestControllerAdvice` equivale a `@Controller` + `@ResponseBody`, ou seja, os métodos devolvem o corpo diretamente em JSON; `@ExceptionHandler(Tipo.class)` diz qual exceção cada método absorve.' },

    { t: 'h2', text: 'A exceção de negócio: TaskNotFoundException' },
    { t: 'p', text: 'Você escreveu exceções personalizadas no módulo 3, no estilo `ProdutoNaoEncontradoException`. A TaskFlow aplica o mesmo padrão: uma classe própria para o caso "tarefa não existe", lançada pelo service.' },
    { t: 'code', lang: 'java', caption: 'TaskNotFoundException.java', code: `package com.javacademy.taskflow.exception;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(Long id) {
        super("tarefa nao encontrada: " + id);
    }
}` },
    { t: 'p', text: 'Três escolhas merecem atenção. Estende `RuntimeException`, portanto é **unchecked**: nenhuma assinatura de método precisa declarar `throws`, e o service continua limpo. O construtor recebe o `id` e monta a mensagem com `super(...)`, então quem capturar tem o contexto na mão. E vive no pacote `exception`, separado das camadas de negócio — a exceção é um contrato de erro, não um domínio.' },
    { t: 'p', text: 'Existe uma forma mais curta de devolver `404`: anotar a própria exceção com `@ResponseStatus(HttpStatus.NOT_FOUND)`. Ela resolve o status, mas **não dá controle sobre o corpo** da resposta — você fica com o JSON padrão do Spring. Como o objetivo aqui é um formato próprio, o `@RestControllerAdvice` é o caminho. Um detalhe prático: para deixar o `404` acontecer, o service agora lança a exceção em vez de devolver `Optional`: `repository.findById(id).orElseThrow(() -> new TaskNotFoundException(id))` — e `remover` deixa de devolver `boolean`, porque "não encontrado" deixou de ser um retorno para virar uma exceção.' },

    { t: 'h2', text: 'O handler global com @RestControllerAdvice' },
    { t: 'p', text: 'Antes dos handlers, o corpo: um record único, usado por todas as respostas de erro, para que o cliente sempre receba o mesmo formato. O componente `fieldErrors` fica vazio na maioria dos casos e é preenchido quando a falha é de validação.' },
    { t: 'code', lang: 'java', caption: 'ApiError.java', code: `package com.javacademy.taskflow.exception;

import java.time.Instant;
import java.util.List;

public record ApiError(
        Instant timestamp,
        int status,
        String message,
        String path,
        List<CampoInvalido> fieldErrors) {

    public record CampoInvalido(String field, String message) {
    }
}` },
    { t: 'p', text: 'O `Instant timestamp` marca quando o erro ocorreu, `status` espelha o código HTTP, `message` explica em uma frase o problema, `path` indica qual rota falhou e `fieldErrors` carrega os detalhes da validação. O record aninhado `CampoInvalido` serializa como `{"field": "title", "message": "o titulo e obrigatorio"}` — exatamente o formato prometido na aula 10.' },
    { t: 'code', lang: 'java', caption: 'GlobalExceptionHandler.java', code: `package com.javacademy.taskflow.exception;

import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<ApiError> naoEncontrada(TaskNotFoundException ex, HttpServletRequest request) {
        ApiError erro = new ApiError(Instant.now(), 404, ex.getMessage(), request.getRequestURI(), List.of());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> validacao(MethodArgumentNotValidException ex, HttpServletRequest request) {
        List<ApiError.CampoInvalido> campos = ex.getBindingResult().getFieldErrors().stream()
                .map(erro -> new ApiError.CampoInvalido(erro.getField(), erro.getDefaultMessage()))
                .toList();
        ApiError erro = new ApiError(Instant.now(), 400, "dados invalidos na requisicao",
                request.getRequestURI(), campos);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> argumentoInvalido(IllegalArgumentException ex, HttpServletRequest request) {
        ApiError erro = new ApiError(Instant.now(), 400, ex.getMessage(), request.getRequestURI(), List.of());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> inesperada(Exception ex, HttpServletRequest request) {
        log.error("erro inesperado em {}", request.getRequestURI(), ex);
        ApiError erro = new ApiError(Instant.now(), 500, "erro inesperado no servidor",
                request.getRequestURI(), List.of());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(erro);
    }
}` },
    { t: 'p', text: 'Percorra os métodos um a um. `naoEncontrada` devolve `404` com a própria mensagem da exceção (`tarefa nao encontrada: 42`) e `List.of()` em `fieldErrors`. `validacao` é o handler do Bean Validation: a linha `ex.getBindingResult().getFieldErrors()` recupera justamente os detalhes que o corpo padrão do Spring escondia, e o `stream().map(...).toList()` os converte no record aninhado. `argumentoInvalido` transforma o `IllegalArgumentException` do service em `400` com a mensagem da regra. E `inesperada` é a rede: registra o erro **com stack trace no log** via `log.error(...)` e devolve ao cliente apenas uma frase genérica.' },
    { t: 'table', headers: ['Exceção', 'Status', 'De quem vem'], rows: [
      ['TaskNotFoundException', '404', 'Service, quando a tarefa não existe'],
      ['MethodArgumentNotValidException', '400', 'Spring, ao falhar o @Valid do corpo'],
      ['IllegalArgumentException', '400', 'Service, quando a regra de negócio rejeita os dados'],
      ['Exception (genérica)', '500', 'Bug inesperado — detalhe fica no log'],
    ] },

    { t: 'h2', text: 'Como o Spring escolhe o handler' },
    { t: 'p', text: 'Quando uma exceção é lançada, o Spring procura o `@ExceptionHandler` cujo tipo declarado seja o **mais próximo** na hierarquia dela. `TaskNotFoundException` casa com o método `naoEncontrada`; um `IllegalArgumentException` casa com `argumentoInvalido`; qualquer outra coisa desce até o `inesperada`, porque `Exception` é ancestral de todas. A ordem em que os métodos aparecem no arquivo não interfere em nada — só a especificidade do tipo importa.' },
    { t: 'ol', items: [
      'O Spring compara o tipo da exceção lançada com os tipos declarados em cada `@ExceptionHandler`.',
      'Escolhe o mais específico: uma `TaskNotFoundException` jamais cairia no handler de `Exception` enquanto existir o dela.',
      'Se nenhuma classe de advice tiver handler compatível, o Spring devolve o `500` padrão com o corpo genérico do Boot.',
      'Com várias classes de advice na aplicação, o desempate pode ser controlado com `@Order` — mas com uma única classe, isso não surge.',
    ] },

    { t: 'h2', text: 'O service e o controller depois da mudança' },
    { t: 'p', text: 'Com o tratamento centralizado, o service volta a falar em exceções e o controller perde as cadeias de tradução. Em `buscarPorId`, o `orElseThrow` substitui o `Optional` que viajava até a camada de HTTP; em `atualizar`, o mesmo; em `remover`, a checagem `if (!repository.existsById(id)) throw new TaskNotFoundException(id)` substitui o retorno `boolean`.' },
    { t: 'code', lang: 'json', caption: 'Resposta de GET /api/tasks/42 quando a tarefa não existe', code: `{
  "timestamp": "2026-05-05T14:41:03.117Z",
  "status": 404,
  "message": "tarefa nao encontrada: 42",
  "path": "/api/tasks/42",
  "fieldErrors": []
}` },
    { t: 'p', text: 'O JSON acima é produzido pelo handler `naoEncontrada` — note `fieldErrors` vazio, já que não há campos para apontar em uma ausência de recurso. O controller, por sua vez, encolheu: `buscarPorId` vira `ResponseEntity.ok(service.buscarPorId(id))`, `remover` vira `service.remover(id)` seguido de `ResponseEntity.noContent().build()`, e desapareceram todos os `.orElse(ResponseEntity.notFound().build())` — o `404` agora nasce da exceção, em um ponto só, com corpo incluído.' },
    { t: 'ul', items: [
      '**Mudou**: `buscarPorId` e `atualizar` do service devolvem `TaskResponse` direto, sem `Optional`. **Por quê**: "não encontrado" é exceção, e exceção não precisa ser empacotada em retorno.',
      '**Mudou**: `remover` passou de `boolean` para `void`. **Por quê**: quem não existir lança `TaskNotFoundException`, então não há falso para testar.',
      '**Mudou**: os endpoints não capturam nada. **Por quê**: a captura acontece no `GlobalExceptionHandler`, que ainda padroniza o corpo.',
      '**Não mudou**: rotas, status de sucesso e a validação com `@Valid`. **Por quê**: o advice só entra quando uma exceção é lançada.',
    ] },
    { t: 'note', kind: 'warn', title: 'O 500 nunca conta o que aconteceu por dentro', text: 'Mensagem de exceção pode conter nome de classe, caminho de arquivo ou até SQL. Devolver isso ao cliente é informação de graça para quem tenta explorar a aplicação. Registre o detalhe no log com `log.error` e mande ao cliente apenas "erro inesperado no servidor" — foi o que fez o método `inesperada`.' },
    { t: 'note', kind: 'tip', title: 'Uma variante padrão da especificação', text: 'O Jakarta Bean Validation e o Spring também oferecem `ProblemDetail`, o corpo definido pela RFC 9457, que traz `type`, `title`, `status` e `detail`. Para a TaskFlow, o record `ApiError` basta e deixa o formato explícito; se um dia sua API precisar interoperar com consumidores que esperam ProblemDetail, o Spring o devolve com poucas linhas no mesmo advice.' },
  ],

  commonMistakes: [
    { title: 'Copiar try/catch para cada endpoint', text: 'O bloco repetido multiplica manutenção e produz respostas de erro que nunca ficam idênticas. Quando a política muda (um campo novo no corpo, outro status), você terá dez pontos para corrigir em vez de um. Capture no `@RestControllerAdvice` e deixe os métodos lançarem.' },
    { title: 'Devolver a mensagem original da exceção no 500', text: 'Mensagem de exceção inesperada pode revelar nomes de classes, caminhos de arquivo ou instruções SQL. Registre o detalhe no log com `log.error` e devolva ao cliente apenas uma frase genérica — a segurança da aplicação começa por não contar como ela é feita por dentro.' },
    { title: 'Achar que a ordem dos métodos do advice define o handler', text: 'O Spring escolhe o `@ExceptionHandler` pelo **tipo mais próximo** na hierarquia da exceção lançada; a posição do método no arquivo é irrelevante. Se você reorganizar a classe e o comportamento "mudar", a causa é outra — confira se algum handler está declarado com um tipo genérico demais.' },
    { title: 'Lançar exceção pronta de HTTP no service', text: 'Escrever `throw new ResponseStatusException(NOT_FOUND)` dentro do service amarra a regra de negócio ao Spring MVC e torna o service difícil de testar sem web. Lançe exceções de domínio (`TaskNotFoundException`) e deixe o advice decidir status e corpo.' },
  ],

  bestPractices: [
    { title: 'Criar uma exceção por caso de negócio relevante', text: '`TaskNotFoundException`, `TituloInvalidoException`, `TransicaoInvalidaException`: nomes de exceção documentam os fracassos possíveis do sistema e permitem que cada uma receba status e mensagem próprios no advice, em vez de tratar tudo como erro genérico.' },
    { title: 'Padronizar um único corpo de erro para toda a API', text: 'O record `ApiError` garante que `404`, `400` e `500` cheguem no mesmo formato. Consumidores escrevem um parser e param de adaptar código a cada endpoint — e a documentação da API descreve um único contrato de erro.' },
    { title: 'Registrar no log e responder com mensagem genérica', text: 'No handler genérico, `log.error(...)` com a exceção preserva o diagnóstico para quem mantém o sistema, enquanto o cliente vê apenas "erro inesperado no servidor". O detalhe é para a equipe; a cortesia é para o consumidor.' },
    { title: 'Manter o handler mais específico e o genérico como última rede', text: 'Declare `@ExceptionHandler(Exception.class)` apenas no final da política e com a resposta mais conservadora. Ele não deve virar lixeira: se uma exceção nova cair sempre nele, crie um handler próprio para tratá-la com o status correto.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo em um minuto:' },
    { t: 'ul', items: [
      'Try/catch em cada endpoint duplica código e gera respostas de erro inconsistentes; o Spring oferece tratamento centralizado.',
      '`@RestControllerAdvice` marca a classe única que absorve exceções de todos os controllers; `@ExceptionHandler(Tipo.class)` define qual método trata qual exceção.',
      '`TaskNotFoundException` estende `RuntimeException`, é lançada pelo service e vira `404` com corpo controlado.',
      'O record `ApiError` (timestamp, status, message, path, fieldErrors) padroniza todos os erros da API.',
      'O Spring escolhe o handler pelo tipo mais específico — a ordem dos métodos na classe não importa.',
      '`MethodArgumentNotValidException` devolve os erros de campo que o corpo padrão do Spring escondia.',
      'O `500` registra o detalhe no log e devolve mensagem genérica: nada de vazar o que acontece por dentro.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A aula 12 fecha o módulo com a visão de conjunto: responsabilidade de cada camada, estrutura de pacotes e o percurso completo de um POST /api/tasks pela TaskFlow API pronta.' },
  ],

  exercises: [
    {
      id: 'm4l11e1',
      type: 'mc',
      question: 'Qual anotação marca a classe que concentra handlers de exceção para todos os controllers de uma aplicação Spring MVC?',
      options: ['@RestController', '@RestControllerAdvice', '@Service', '@ExceptionHandler'],
      answer: 1,
      explanation: 'O `@RestControllerAdvice` é a classe compartilhada de tratamento: vale para todos os controllers e já devolve o corpo em JSON. O `@RestController` cria endpoints, o `@Service` marca camada de negócio e o `@ExceptionHandler` é colocado **nos métodos** da classe de advice, nunca na classe — ele diz qual exceção cada método absorve.',
    },
    {
      id: 'm4l11e2',
      type: 'code',
      question: 'O `GET /api/tasks/42` lança a exceção abaixo. Qual é a resposta que o cliente recebe?',
      code: `@ExceptionHandler(TaskNotFoundException.class)
public ResponseEntity<ApiError> naoEncontrada(TaskNotFoundException ex, HttpServletRequest request) {
    ApiError erro = new ApiError(Instant.now(), 404, ex.getMessage(), request.getRequestURI(), List.of());
    return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
}

// no servico, ao buscar a tarefa:
throw new TaskNotFoundException(42L);`,
      lang: 'java',
      options: [
        '500 Internal Server Error com o stack trace da exceção',
        '404 Not Found com corpo ApiError cujo message é "tarefa nao encontrada: 42"',
        '400 Bad Request listando os campos inválidos da requisição',
        '200 OK com o corpo vazio, porque o handler não declara status de erro',
      ],
      answer: 1,
      explanation: 'O `@ExceptionHandler(TaskNotFoundException.class)` casa com a exceção lançada, o método monta `ApiError` com status `404` e usa `ex.getMessage()` — que o construtor da exceção preencheu com o id — e devolve `ResponseEntity.status(HttpStatus.NOT_FOUND)`. O `500` só ocorreria se nenhum handler específico existisse; `400` com campos é o caso do Bean Validation; e `200` é impossível porque o método declara `404` explicitamente.',
    },
    {
      id: 'm4l11e3',
      type: 'tf',
      question: 'A ordem em que os métodos @ExceptionHandler aparecem na classe GlobalExceptionHandler decide qual deles será executado quando uma exceção é lançada.',
      answer: false,
      explanation: 'O Spring seleciona o handler cujo tipo declarado seja o **mais próximo** na hierarquia da exceção lançada: `TaskNotFoundException` cai no handler dela mesmo, e só o que não casa com nenhum específico desce para o `Exception`. Reordenar os métodos no arquivo não muda nenhum comportamento.',
    },
    {
      id: 'm4l11e4',
      type: 'short',
      question: 'Explique por que o handler da exceção genérica deve registrar o erro no log e devolver ao cliente apenas uma mensagem genérica.',
      keywords: [
        ['log', 'registr', 'servidor', 'arquivo'],
        ['generica', 'genérica', 'basica', 'unica'],
        ['vazamento', 'interna', 'seguranca', 'segurança', 'stack', 'detalhe'],
      ],
      answerText: 'A mensagem original pode revelar informações internas, como nomes de classes, estrutura do banco ou o stack trace, e esse conteúdo não deve chegar a um cliente externo. Por isso o detalhe completo é registrado no log do servidor com log.error e a resposta traz apenas uma mensagem genérica com o status 500.',
      explanation: 'O princípio é separar audiências: **diagnóstico** (completo, para a equipe, no log) e **comunicação** (mínima, segura, para quem chamou a API). Devolver a exceção inteira transforma um bug em uma falha de segurança e ainda expõe o funcionamento interno da aplicação.',
    },
    {
      id: 'm4l11e5',
      type: 'mc',
      question: 'Em qual classe a TaskNotFoundException deve ser lançada quando o id informado não corresponde a nenhuma tarefa?',
      options: [
        'No controller, logo antes de chamar o service',
        'No service, ao não encontrar a tarefa no repositório',
        'Na classe GlobalExceptionHandler, que gera o erro',
        'No repositório, que devolve null em vez de Optional',
      ],
      answer: 1,
      explanation: 'A ausência da tarefa é uma constatação de **negócio**, e o `TaskService` é quem tem esse contexto — ele lança `orElseThrow(() -> new TaskNotFoundException(id))` e o controller continua sem capturar nada. O controller já sabe que o recurso não existe quando o service lança, o advice é quem transforma a exceção em `404`, e o repositório continua devolvendo `Optional`, seu formato natural de "achei ou não achei".',
    },
  ],

  challenge: {
    id: 'm4l11c1',
    title: 'Tratamento global de erros da TaskFlow',
    fileName: 'GlobalExceptionHandler.java',
    prompt: 'Centralize o tratamento de erros da TaskFlow API. Crie a exceção TaskNotFoundException estendendo RuntimeException, no pacote exception, cujo construtor receba o Long id e monte a mensagem "tarefa nao encontrada: " seguida do id. Crie também o record ApiError com os componentes timestamp (Instant), status (int), message (String), path (String) e fieldErrors (lista de erros de campo) e a classe GlobalExceptionHandler anotada com @RestControllerAdvice contendo quatro métodos: um para TaskNotFoundException (404), um para MethodArgumentNotValidException (400 devolvendo os erros de campo), um para IllegalArgumentException (400) e um para Exception genérica (500, com o detalhe no log e mensagem genérica na resposta). Ajuste o TaskService para lançar a exceção em buscarPorId, atualizar e remover.',
    starterCode: `package com.javacademy.taskflow.exception;

import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class GlobalExceptionHandler {

    // declare aqui os metodos com @ExceptionHandler,
    // cada um devolvendo ResponseEntity<ApiError>
}`,
    criteria: [
      'Existe TaskNotFoundException estendendo RuntimeException, no pacote exception, com a mensagem contendo o id da tarefa',
      'Existe o record ApiError com os cinco componentes timestamp, status, message, path e fieldErrors',
      'O GlobalExceptionHandler está anotado com @RestControllerAdvice e declara quatro métodos com @ExceptionHandler',
      'O handler de TaskNotFoundException devolve 404 com corpo ApiError, e o de Exception devolve 500 sem expor a mensagem original',
      'O handler de MethodArgumentNotValidException recupera os erros de campo com getBindingResult() e os devolve em fieldErrors',
      'O TaskService lança TaskNotFoundException em buscarPorId, atualizar e remover, sem devolver Optional nem boolean nesses casos',
    ],
    modelSolution: [
      { t: 'p', text: 'Comece pelas duas peças de dados: a exceção de negócio e o corpo padronizado. As duas são classes pequenas e sem dependência do Spring (o `@RestControllerAdvice` só entra na terceira).' },
      {
        t: 'code',
        lang: 'java',
        caption: 'TaskNotFoundException.java',
        code: `package com.javacademy.taskflow.exception;

public class TaskNotFoundException extends RuntimeException {

    public TaskNotFoundException(Long id) {
        super("tarefa nao encontrada: " + id);
    }
}`,
      },
      {
        t: 'code',
        lang: 'java',
        caption: 'ApiError.java',
        code: `package com.javacademy.taskflow.exception;

import java.time.Instant;
import java.util.List;

public record ApiError(
        Instant timestamp,
        int status,
        String message,
        String path,
        List<CampoInvalido> fieldErrors) {

    public record CampoInvalido(String field, String message) {
    }
}`,
      },
      { t: 'p', text: 'Depois, a classe que absorve as exceções. Repare que cada método declara o tipo exato que trata, que o `HttpServletRequest` fornece o caminho da rota e que o handler genérico é o único que escreve no log.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'GlobalExceptionHandler.java',
        code: `package com.javacademy.taskflow.exception;

import java.time.Instant;
import java.util.List;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import jakarta.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(TaskNotFoundException.class)
    public ResponseEntity<ApiError> naoEncontrada(TaskNotFoundException ex, HttpServletRequest request) {
        ApiError erro = new ApiError(Instant.now(), 404, ex.getMessage(), request.getRequestURI(), List.of());
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(erro);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiError> validacao(MethodArgumentNotValidException ex, HttpServletRequest request) {
        List<ApiError.CampoInvalido> campos = ex.getBindingResult().getFieldErrors().stream()
                .map(erro -> new ApiError.CampoInvalido(erro.getField(), erro.getDefaultMessage()))
                .toList();
        ApiError erro = new ApiError(Instant.now(), 400, "dados invalidos na requisicao",
                request.getRequestURI(), campos);
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ApiError> argumentoInvalido(IllegalArgumentException ex, HttpServletRequest request) {
        ApiError erro = new ApiError(Instant.now(), 400, ex.getMessage(), request.getRequestURI(), List.of());
        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(erro);
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiError> inesperada(Exception ex, HttpServletRequest request) {
        log.error("erro inesperado em {}", request.getRequestURI(), ex);
        ApiError erro = new ApiError(Instant.now(), 500, "erro inesperado no servidor",
                request.getRequestURI(), List.of());
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(erro);
    }
}`,
      },
    ],
  },
}
