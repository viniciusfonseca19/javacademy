export default {
  id: 'm4l06',
  moduleId: 'm4',
  number: 6,
  title: 'Métodos HTTP, códigos de status e JSON',
  durationMinutes: 34,

  objectives: [
    'Distinguir os métodos HTTP GET, POST, PUT, PATCH e DELETE e suas semânticas',
    'Explicar idempotência e métodos seguros de leitura',
    'Classificar os códigos de status 2xx, 3xx, 4xx e 5xx e escolher os da TaskFlow',
    'Ler e escrever JSON e explicar como o Jackson converte objetos Java',
    'Interpretar requisições e respostas da TaskFlow usando curl',
  ],

  prerequisites: [
    'Ter concluído a aula "HTTP e as bases de uma API REST"',
    'Ter concluído a aula "Spring Initializr, estrutura do projeto e Maven"',
    'Ter concluído a aula "Enumerações com enum", usada nos status das tarefas',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você viu a forma de uma requisição e de uma resposta HTTP. Agora falta o **vocabulário**: que verbos o cliente usa para pedir (GET, POST, PUT, DELETE), que números o servidor devolve para dizer como foi (200, 404, 500) e como os dados são escritos no corpo (JSON).' },
    { t: 'p', text: 'Esses três conjuntos trabalham juntos e formam o contrato da sua API. Escolher `POST` em vez de `GET` para criar algo, responder `201` em vez de `200` e escrever o corpo em JSON com chaves em camelCase não é frescura: é o que permite ao time do front-end, a um aplicativo mobile e a um colega de outro serviço saberem o esperado **sem ler o seu código Java**.' },
    { t: 'p', text: 'Você vai aprender a semântica de cada método (incluindo a regra da idempotência), mapear os códigos de status que a TaskFlow API usará, escrever JSON válido e entender como o Jackson transforma a sua classe `Task` em JSON — e vice-versa.' },
    { t: 'note', kind: 'tip', title: 'Guarde estes três na parede', text: 'Método = **o que** o cliente quer fazer. Status = **como** foi o resultado. JSON = **o que** viaja no corpo. Se em algum momento da aula você se perder, volte para essa frase.' },
  ],

  theory: [
    { t: 'h2', text: 'Métodos HTTP: o que cada um significa' },
    { t: 'p', text: 'O método (ou verbo) da primeira linha da requisição declara a **intenção** do cliente. O servidor usa essa intenção, junto com a URL, para decidir o que fazer — é a "interface uniforme" do REST em ação.' },
    { t: 'table', headers: ['Método', 'Significado', 'Exemplo na TaskFlow'], rows: [
      ['GET', 'Ler um recurso ou coleção, sem alterar nada', '`GET /api/tasks` lista as tarefas'],
      ['POST', 'Criar um novo recurso dentro de uma coleção', '`POST /api/tasks` cria uma tarefa'],
      ['PUT', 'Substituir por completo um recurso existente', '`PUT /api/tasks/1` regrava a tarefa 1'],
      ['PATCH', 'Alterar apenas parte de um recurso', 'Existe no protocolo, mas a TaskFlow usa PUT neste módulo'],
      ['DELETE', 'Remover um recurso', '`DELETE /api/tasks/1` apaga a tarefa 1'],
    ] },
    { t: 'p', text: 'Repare que o **mesmo endereço** (`/api/tasks`) recebe ações diferentes conforme o método: `GET` devolve a lista e `POST` cria. Essa é a elegância do design REST — a URL diz **o quê**, o método diz **o que fazer**. O PATCH merece nota: ele é o irmão mais granular do PUT (atualiza campos específicos), mas adotamos PUT por simplicidade neste módulo.' },

    { t: 'h2', text: 'Métodos seguros e idempotentes' },
    { t: 'p', text: 'Dois conceitos parecem sutis e explicam decisões reais de projeto:' },
    { t: 'ul', items: [
      '**Método seguro** — não altera estado no servidor. `GET`, `HEAD` e `OPTIONS` são seguros: pedir a lista de tarefas dez vezes deixa o banco exatamente como estava.',
      '**Idempotência** — repetir a mesma requisição produz o mesmo estado final da primeira vez. `GET`, `PUT` e `DELETE` são idempotentes; `POST` não é.',
    ] },
    { t: 'p', text: 'Pense na rede instável: se o `DELETE /api/tasks/1` chegar duas vezes porque o cliente não recebeu a confirmação, tudo bem — na segunda a tarefa já não existe e o resultado final é o mesmo. Agora, se um `POST /api/tasks` chegar duas vezes, você terá **duas tarefas** criadas. Por isso bibliotecas HTTP e gateways costumam retentar automaticamente requisições idempotentes e ter cuidado redobrado com as que não são.' },
    { t: 'note', kind: 'warn', title: 'Retentativa cega em POST', text: 'Se o seu cliente reenviar um POST após um timeout, poderá duplicar o recurso. Estratégias como chave de idempotência (o cliente manda um identificador único e o servidor ignora repetições) existem justamente para isso — não veremos isso na TaskFlow, mas saiba que o problema é real em produção.' },

    { t: 'h2', text: 'Códigos de status: o resultado em uma linha' },
    { t: 'p', text: 'Toda resposta começa com um código de três dígitos que o cliente lê **antes** de qualquer corpo. Os dígitos iniciais dizem a faixa:' },
    { t: 'table', headers: ['Faixa', 'Significado', 'Exemplo'], rows: [
      ['2xx', 'Sucesso: o pedido foi aceito e processado', '`200 OK`, `201 Created`, `204 No Content`'],
      ['3xx', 'Redirecionamento ou cache: o recurso está em outro lugar', '`301 Moved Permanently`, `304 Not Modified`'],
      ['4xx', 'Erro do **cliente**: a requisição está errada ou pede algo inexistente', '`400 Bad Request`, `404 Not Found`'],
      ['5xx', 'Erro do **servidor**: algo falhou no seu código, não no pedido', '`500 Internal Server Error`'],
    ] },
    { t: 'p', text: 'A pergunta que acerta o código quase sempre é: **o problema está no pedido ou dentro do servidor?** Pedir `/api/tasks/999` é um pedido válido sobre algo inexistente (400? não — 404). Mandar um JSON malformado é um pedido ruim (400). Se o `TaskService` lançar uma exceção não tratada, o cliente não tem culpa (500).' },
    { t: 'p', text: 'Estes são os códigos que a TaskFlow API usará deste módulo até o 7:' },
    { t: 'table', headers: ['Código', 'Quando a TaskFlow responde'], rows: [
      ['`200 OK`', '`GET` de lista ou de tarefa encontrada, com o corpo no JSON'],
      ['`201 Created`', '`POST` que criou uma tarefa, com header `Location` apontando para o novo recurso'],
      ['`204 No Content`', '`DELETE` concluído: sucesso sem corpo de resposta'],
      ['`400 Bad Request`', 'JSON malformado ou campo com valor inválido no corpo'],
      ['`401 Unauthorized`', 'Sem credenciais válidas — entra de verdade no módulo 6, com JWT'],
      ['`403 Forbidden`', 'Autenticado, mas sem permissão — também do módulo 6'],
      ['`404 Not Found`', 'Tarefa com id inexistente ou caminho não mapeado'],
      ['`500 Internal Server Error`', 'Exceção não tratada dentro da aplicação'],
    ] },
    { t: 'p', text: 'Os códigos `401` e `403` aparecem na tabela como **adiantamento**: a TaskFlow ainda não tem autenticação, então nenhum endpoint os devolverá neste módulo — você os usará quando o Spring Security entrar no módulo 6. Os demais sete você aplicará nos testes da aula 7.' },
    { t: 'note', kind: 'info', title: '400 ou 404? Não confunda', text: '`400` diz "sua requisição está malformada" (corpo inválido, parâmetro ilegível). `404` diz "o recurso que você pediu não existe". Trocar os dois faz o cliente tratar errado: um formulário não mostra o erro de campo quando recebe 404, e uma busca por id inexistente recebe um feedback enganoso quando recebe 400.' },

    { t: 'h2', text: 'JSON: a sintaxe em si' },
    { t: 'p', text: 'JSON (**JavaScript Object Notation**) é um formato leve de dados construído com seis tipos de valor: **objeto** (`{}`), **array** (`[]`), **string** (`""`), **número**, **booleano** (`true`/`false`) e **null**. Um documento combina esses tipos livremente:' },
    { t: 'code', lang: 'json', caption: 'Documento JSON de exemplo com todos os tipos de valor', code: `{
  "id": 42,
  "title": "Estudar Spring Web",
  "description": null,
  "status": "EM_ANDAMENTO",
  "prioridade": "ALTA",
  "concluida": false,
  "etiquetas": ["maven", "http"]
}` },
    { t: 'p', text: 'Lendo o exemplo: `id` é número (sem aspas), `title` e `status` são strings, `description` é `null` (a ausência de valor), `concluida` é booleano e `etiquetas` é um array de strings dentro de chaves. Note que os **valores textuais sempre usam aspas duplas** — inclusive as chaves.' },
    { t: 'ul', items: [
      'Chaves **sempre** entre aspas duplas; aspas simples são erro de sintaxe.',
      'Nada de vírgula no fim do último elemento de objeto ou array.',
      'Sem comentários: JSON não aceita `//` nem `/* */`.',
      'Nomes de campo em **camelCase** (`description`, `priority`), espelhando os atributos Java.',
      'A formatação (espaços, quebras de linha) é irrelevante; o formato compacto também é válido.',
    ] },
    { t: 'note', kind: 'warn', title: 'JSON não é JavaScript', text: 'O formato foi inspirado na sintaxe de objetos do JavaScript, mas é independente de linguagem — é por isso que serve para Java, Python, aplicativos móveis e tudo mais. Aceitar aspas simples "porque JavaScript aceita" é o erro de JSON mais comum do iniciante.' },

    { t: 'h2', text: 'Do objeto Java ao JSON: o Jackson' },
    { t: 'p', text: 'Escrever JSON à mão dentro de cada endpoint é receita para bug. O Spring Web traz o **Jackson**, uma biblioteca que serializa objetos Java em JSON e desserializa JSON de volta em objetos, usando **reflexão sobre os getters e setters**. A ideia é simples: cada getter vira uma chave, cada setter aceita uma chave.' },
    { t: 'p', text: 'Para a TaskFlow, o objeto que trafega é a classe `Task`, com os enums que você conheceu no módulo 3:' },
    { t: 'code', lang: 'java', caption: 'Task.java (com TaskStatus e Priority)', code: `package com.javacademy.taskflow;

enum TaskStatus {
    PENDENTE,
    EM_ANDAMENTO,
    CONCLUIDA
}

enum Priority {
    BAIXA,
    MEDIA,
    ALTA
}

public class Task {

    private Long id;
    private String title;
    private String description;
    private TaskStatus status;
    private Priority priority;

    public Task() {
    }

    public Task(Long id, String title, String description,
                TaskStatus status, Priority priority) {
        this.id = id;
        this.title = title;
        this.description = description;
        this.status = status;
        this.priority = priority;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public TaskStatus getStatus() {
        return status;
    }

    public void setStatus(TaskStatus status) {
        this.status = status;
    }

    public Priority getPriority() {
        return priority;
    }

    public void setPriority(Priority priority) {
        this.priority = priority;
    }
}` },
    { t: 'p', text: 'Três detalhes do código importam para a conversão. O **construtor sem argumentos** (`public Task()`) é exigido na desserialização: para montar um objeto a partir de JSON, o Jackson precisa instanciá-lo antes de chamar os setters. Os **getters** (`getTitle`, `getStatus`) são a fonte das chaves de saída, e os **setters** (`setTitle`, `setStatus`) são o alvo das chaves de entrada. Os enums ficam no mesmo arquivo como tipos de pacote para o exemplo ficar autocontido — em projeto real, cada um ficaria no seu próprio arquivo.' },
    { t: 'p', text: 'Agora veja a ponte completa. Uma instância criada com `new Task(1L, "Estudar Spring Web", "Aulas 5 a 7", TaskStatus.PENDENTE, Priority.ALTA)` é convertida para este JSON:' },
    { t: 'code', lang: 'json', caption: 'JSON gerado a partir de um objeto Task (exemplo)', code: `{
  "id": 1,
  "title": "Estudar Spring Web",
  "description": "Aulas 5 a 7",
  "status": "PENDENTE",
  "priority": "ALTA"
}` },
    { t: 'p', text: 'A mapeia direto: `getId()` vira a chave `id` com valor numérico (o `Long` perde as aspas), `getTitle()` vira `title`, e os enums viram **o nome literal** — `TaskStatus.PENDENTE` aparece como `"PENDENTE"`. O inverso também vale: ao receber este JSON, o Jackson cria um `Task` (pelo construtor sem argumentos), chama `setStatus("PENDENTE")` convertendo o texto para o enum, e falha com `400 Bad Request` se o texto não corresponder a nenhum valor.' },
    { t: 'note', kind: 'info', title: 'Onde isso será ligado', text: 'Nesta aula o Jackson é teoria: a conversão acontece de verdade quando um endpoint devolver um objeto — é o `@ResponseBody` implícito no `@RestController`, e o `@RequestBody` que recebe o JSON da requisição. Ambos entram em detalhe na aula 7, quando o `TaskController` passar a existir.' },

    { t: 'h2', text: 'A conversa completa com curl' },
    { t: 'p', text: 'Os comandos abaixo são os que você usará na prática **a partir da aula 7**, quando os endpoints existirem. Eles mostram a forma completa do diálogo: método, headers, corpo JSON e status de volta.' },
    { t: 'code', lang: 'bash', caption: 'Terminal — conversando com a TaskFlow API', code: `# cria uma tarefa: método POST com corpo JSON
curl -i -X POST http://localhost:8080/api/tasks \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Estudar Spring Web","description":"Aulas 5 a 7","status":"PENDENTE","priority":"ALTA"}'

# consulta a lista: método GET, sem corpo
curl -i http://localhost:8080/api/tasks

# consulta uma tarefa inexistente para ver o erro
curl -i http://localhost:8080/api/tasks/999` },
    { t: 'p', text: 'Cada flag tem função definida: `-X POST` escolhe o método, `-H "Content-Type: application/json"` avisa que o corpo é JSON (sem isso, o servidor não sabe decodificar), `-d` escreve o corpo e `-i` exibe a linha de status com os headers. Repare que o `GET` não precisa de `-X` nem de corpo — é o padrão do `curl`.' },
    { t: 'p', text: 'As respostas, por sua vez, terão esta forma:' },
    { t: 'code', lang: 'plaintext', caption: 'Respostas de exemplo da TaskFlow', code: `HTTP/1.1 201 Created
Location: http://localhost:8080/api/tasks/1
Content-Type: application/json;charset=UTF-8

{"id":1,"title":"Estudar Spring Web","description":"Aulas 5 a 7","status":"PENDENTE","priority":"ALTA"}

HTTP/1.1 404 Not Found
Content-Type: application/json;charset=UTF-8

{"timestamp":"2026-12-07T14:02:11.123+00:00","status":404,"error":"Not Found","path":"/api/tasks/999"}` },
    { t: 'p', text: 'Na primeira resposta, o `201 Created` combina com o `POST` e o header **`Location`** aponta para o endereço da tarefa recém-criada — o cliente pode segui-lo para buscar detalhes. Na segunda, o `404 Not Found` vem com o corpo de erro padrão do Spring Boot, que informa `status`, `error` e o `path` pedido; na aula 11 você substituirá esse formato por um corpo de erro da sua aplicação.' },
    { t: 'note', kind: 'tip', title: 'Alternativa ao curl', text: 'Se a sintaxe do `curl` parecer verbosa, o **HTTPie** oferece uma versão legível: `http POST localhost:8080/api/tasks title="Estudar Spring Web" priority=ALTA` e `http localhost:8080/api/tasks`. A ferramenta muda, o protocolo continua exatamente o mesmo.' },
  ],

  commonMistakes: [
    { title: 'Devolver sempre `200 OK`, inclusive quando deu errado', text: 'Se o id não existe e você responde 200 com um corpo dizendo "não encontrado", o cliente não tem como distinguir sucesso de falha de forma padronizada. Use `404` para recurso inexistente, `400` para requisição inválida e `200` apenas em sucesso — a semântica do código é o contrato que o front-end consome.' },
    { title: 'Criar recursos com GET ou listar com POST', text: '`GET` deve ser seguro e sem efeito colateral: um crawler ou um refresh do navegador pode reexecutá-lo. Enviar dados de criação em GET obriga a colocar tudo na URL (tamanho limitado e dados expostos em logs). Criação é `POST` na coleção; leitura é `GET`.' },
    { title: 'Escrever JSON com aspas simples ou vírgula final', text: '`{\'title\': \'tarefa\',}` é JavaScript, não JSON: o Jackson rejeita o corpo e o cliente recebe `400 Bad Request`. Use aspas duplas em chaves e valores e não coloque vírgula depois do último elemento — valide o JSON em uma ferramenta antes de colar no `curl -d`.' },
    { title: 'Esquecer o header `Content-Type: application/json`', text: 'Sem esse header, o servidor não sabe que o corpo está em JSON e pode falhar ao tentar ler a requisição, devolvendo erro de mídia não suportada ou `400`. No `curl`, sempre use `-H "Content-Type: application/json"` junto com `-d`.' },
    { title: 'Achar que enum vira objeto JSON complexo', text: 'Os campos `status` e `priority` viram strings simples com o nome da constante (`"PENDENTE"`), porque é assim que o Jackson serializa enums por padrão. Esperar um objeto como `{"name":"PENDENTE"}` leva a comparações erradas do lado do cliente — confie no formato e confira com um `curl -i`.' },
  ],

  bestPractices: [
    { title: 'Escolha o status antes de escrever o endpoint', text: 'Antes de codificar um método, decida as saídas: sucesso de leitura (200), criação (201), remoção (204), id inexistente (404), corpo inválido (400). Essa lista, escrita antes, vira os casos de teste da aula 7 e evita a refatoração tardia de todos os `return 200`.' },
    { title: 'Use `curl -i` em todo teste manual', text: 'Ver apenas o corpo esconde o status e os headers, que são metade da resposta. `-i` mostra `201 Created`, `Location` e `Content-Type` — justamente os detalhes que o cliente do front-end depende para funcionar.' },
    { title: 'Padronize o JSON desde o primeiro objeto', text: 'camelCase nas chaves, enums como strings maiúsculas, `id` numérico e `null` explícito quando não há valor. Definir o formato uma vez e seguir em todos os endpoints evita que cada rota invente seu próprio contrato.' },
    { title: 'Considere idempotência ao projetar retentativas', text: '`GET`, `PUT` e `DELETE` podem ser retentados com segurança; `POST` exige cuidado. Essa consciência guia a escolha de métodos e, mais adiante, a implementação de proteção contra duplicação em fluxos críticos.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo: método diz a intenção, status diz o resultado e JSON escreve o dado.' },
    { t: 'ul', items: [
      '`GET` lê, `POST` cria, `PUT` substitui, `PATCH` altera parte e `DELETE` remove.',
      '**Idempotente** = repetir não muda o resultado final (`GET`, `PUT`, `DELETE`); `POST` cria de novo a cada chamada.',
      'Faixas de status: **2xx** sucesso, **3xx** redirecionamento, **4xx** erro do cliente, **5xx** erro do servidor.',
      'A TaskFlow usa 200 (leitura), 201 + `Location` (criação), 204 (remoção), 400, 404 e 500; 401/403 chegam no módulo 6.',
      'JSON aceita objeto, array, string, número, booleano e null — sempre com **aspas duplas** e sem vírgula final.',
      'O **Jackson** converte getters em chaves de saída e setters em chaves de entrada; enums viram o nome literal (`"PENDENTE"`).',
      '`@RequestBody` e `@ResponseBody` são os pontos de ligação JSON ↔ Java — o detalhe é da aula 7.',
      '`curl -i -X POST -H "Content-Type: application/json" -d ...` é a receita completa de um teste manual.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A aula 7 é a virada: você cria o `TaskController` de verdade, ligando anotações do Spring, service e repositório em memória para os cinco endpoints da TaskFlow.' },
  ],

  exercises: [
    {
      id: 'm4l06e1',
      type: 'mc',
      question: 'Um cliente quer criar uma nova tarefa em POST /api/tasks. Qual código de status a TaskFlow deve devolver em caso de sucesso?',
      options: ['200 OK', '201 Created', '204 No Content', '400 Bad Request'],
      answer: 1,
      explanation: '`201 Created` indica que um novo recurso foi criado — é o código semanticamente correto para `POST` com sucesso, e costuma vir acompanhado do header `Location`. `200 OK` descreve sucesso genérico (o caso do `GET`); `204 No Content` é sucesso sem corpo, usado no `DELETE`; e `400 Bad Request` indica erro do cliente, o oposto de sucesso.',
    },
    {
      id: 'm4l06e2',
      type: 'tf',
      question: 'Repetir a mesma requisição PUT /api/tasks/1 com o mesmo corpo produz sempre o mesmo estado final da tarefa — a operação é idempotente.',
      answer: true,
      explanation: 'Idempotência significa que repetir a operação não altera o resultado após a primeira aplicação: o `PUT` substitui a tarefa 1 por completo, e reenviar o mesmo corpo deixa ela igual. É por isso que retentativas de rede em `PUT` (e em `DELETE`) são seguras. O `POST`, em contraste, criaria uma nova tarefa a cada chamada e por isso não é idempotente.',
    },
    {
      id: 'm4l06e3',
      type: 'code',
      question: 'Um cliente enviou este corpo para POST /api/tasks e recebeu 400 Bad Request. Qual é o problema de sintaxe?',
      code: `{
  "title": "Estudar HTTP",
  "priority": 'ALTA',
  "status": "PENDENTE"
}`,
      lang: 'json',
      options: [
        'A chave priority usa aspas simples, e JSON exige aspas duplas',
        'O campo title não pode conter espaços',
        'Falta o campo id no objeto',
        'O campo status não aceita o valor PENDENTE',
      ],
      answer: 0,
      explanation: 'JSON só aceita **aspas duplas** em chaves e valores: `\'ALTA\'` é sintaxe inválida e o parsing falha, gerando `400 Bad Request`. Espaços dentro de strings são perfeitamente válidos, derrubando a opção 2; `id` é opcional no corpo de criação (o servidor o gera), derrubando a opção 3; e `PENDENTE` é exatamente um valor do enum `TaskStatus`, derrubando a opção 4.',
    },
    {
      id: 'm4l06e4',
      type: 'short',
      question: 'Explique o que é idempotência em métodos HTTP e dê um exemplo de operação idempotente e outro de não idempotente na TaskFlow.',
      keywords: [
        ['idempot', 'mesmo resultado', 'estado final igual'],
        ['delete', 'put'],
        ['repet', 'novamente', 'várias vezes', 'varias vezes'],
      ],
      answerText: 'Idempotência é a propriedade de uma operação cuja repetição mantém o mesmo estado final: DELETE /api/tasks/1 remove a tarefa e repetir não muda nada (idempotente), enquanto POST /api/tasks cria uma tarefa nova a cada chamada (não idempotente).',
      explanation: 'A resposta precisa definir idempotência (**repetir produz o mesmo estado final**) e citar os exemplos pedidos. Falhar em marcar a definição torna a frase incompleta; trocar os exemplos — dizer que `POST` é idempotente — é o erro clássico: cada `POST` gera um recurso distinto, então o estado final muda a cada chamada.',
    },
    {
      id: 'm4l06e5',
      type: 'mc',
      question: 'Uma requisição GET /api/tasks/999 chega a um id que não existe no sistema. Qual status a TaskFlow deve responder?',
      options: ['200 OK', '400 Bad Request', '404 Not Found', '500 Internal Server Error'],
      answer: 2,
      explanation: '`404 Not Found` é o código de recurso inexistente: o pedido estava bem formado, mas a tarefa 999 não existe. `200` indicaria sucesso (errado, não há o que devolver); `400` é para requisição malformada, como JSON inválido — aqui o problema não está no formato do pedido; `500` seria culpa do servidor, como uma exceção não tratada, e não de um id inexistente.',
    },
  ],

  challenge: {
    id: 'm4l06c1',
    title: 'Classificador de códigos de status',
    fileName: 'RespostaHttp.java',
    prompt: 'Escreva a classe `RespostaHttp` com um record de dois componentes: `status` (int) e `corpo` (String). Requisitos: (1) o construtor compacto do record deve rejeitar status fora da faixa 100 a 599 lançando `IllegalArgumentException` com a mensagem `Status fora da faixa 100-599: <valor>`; (2) o método `classe()` deve usar uma switch expression com `->` sobre `status / 100` e devolver `sucesso`, `redirecionamento`, `erro do cliente` ou `erro do servidor`; (3) o método `mensagem()` deve mapear 200 → `OK`, 201 → `Created`, 204 → `No Content`, 400 → `Bad Request`, 401 → `Unauthorized`, 403 → `Forbidden`, 404 → `Not Found` e 500 → `Internal Server Error`, devolvendo `Sem descricao documentada` para os demais; (4) o `main` deve imprimir uma tabela com as oito linhas esperadas no formato `200 | sucesso | OK`, e demonstrar o erro com um `try/catch` ao criar `new RespostaHttp(999, "")`, imprimindo a mensagem capturada.',
    starterCode: `public class RespostaHttp {

    // declare o record com os componentes status e corpo

    // implemente o construtor compacto com a validacao da faixa

    // implemente classe() com switch expression sobre status / 100

    // implemente mensagem() com os oito codigos mapeados

    public static void main(String[] args) {
        int[] codigos = {200, 201, 204, 400, 401, 403, 404, 500};
        // imprima a tabela: status | classe | mensagem

        // demonstre o IllegalArgumentException com status 999
    }
}`,
    criteria: [
      'Declara um record RespostaHttp com exatamente dois componentes: status (int) e corpo (String)',
      'O construtor compacto lança IllegalArgumentException quando o status é menor que 100 ou maior que 599',
      'O método classe() usa switch expression com setas (->) sobre status / 100 e cobre as quatro classes 2 a 5',
      'O método mensagem() mapeia os oito códigos da TaskFlow e devolve o texto padrão para códigos não listados',
      'O main imprime uma linha por código da lista {200, 201, 204, 400, 401, 403, 404, 500} no formato status | classe | mensagem',
      'Existe um try/catch que captura a exceção de new RespostaHttp(999, "") e imprime a mensagem de erro',
    ],
    modelSolution: [
      { t: 'p', text: 'A validação mora no **construtor compacto do record**, que roda antes de qualquer objeto existir — assim nenhum estado inválido escapa. A switch expression sobre `status / 100` traduz a faixa de uma vez, e o `default` cobre qualquer valor fora das faixas conhecidas.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'RespostaHttp.java',
        code: `public class RespostaHttp {

    public record RespostaHttp(int status, String corpo) {

        public RespostaHttp {
            if (status < 100 || status > 599) {
                throw new IllegalArgumentException(
                    "Status fora da faixa 100-599: " + status);
            }
        }

        public String classe() {
            return switch (status / 100) {
                case 2 -> "sucesso";
                case 3 -> "redirecionamento";
                case 4 -> "erro do cliente";
                case 5 -> "erro do servidor";
                default -> "faixa desconhecida";
            };
        }

        public String mensagem() {
            return switch (status) {
                case 200 -> "OK";
                case 201 -> "Created";
                case 204 -> "No Content";
                case 400 -> "Bad Request";
                case 401 -> "Unauthorized";
                case 403 -> "Forbidden";
                case 404 -> "Not Found";
                case 500 -> "Internal Server Error";
                default -> "Sem descricao documentada";
            };
        }
    }

    public static void main(String[] args) {
        int[] codigos = {200, 201, 204, 400, 401, 403, 404, 500};
        for (int codigo : codigos) {
            RespostaHttp r = new RespostaHttp(codigo, "");
            System.out.println(r.status() + " | " + r.classe() + " | " + r.mensagem());
        }

        try {
            new RespostaHttp(999, "");
        } catch (IllegalArgumentException e) {
            System.out.println("Erro capturado: " + e.getMessage());
        }
    }
}`,
      },
      { t: 'p', text: 'O `main` gera oito linhas como `404 | erro do cliente | Not Found` e, no fim, `Erro capturado: Status fora da faixa 100-599: 999`. Repare que a validação antecipa no construtor o que, na API, viraria um `500` se fosse deixada passar — defensar a entrada cedo é mais barato do que tratar o estrago depois.' },
    ],
  },
};
