export default {
  id: 'm4l05',
  moduleId: 'm4',
  number: 5,
  title: 'HTTP e as bases de uma API REST',
  durationMinutes: 34,

  objectives: [
    'Descrever o modelo cliente-servidor e o ciclo requisição-resposta do HTTP',
    'Explicar o papel dos headers, das portas e do estado na comunicação web',
    'Definir REST e relacionar os conceitos HTTP, REST e JSON',
    'Interpretar as partes de uma URL e mapear os recursos da TaskFlow API',
  ],

  prerequisites: [
    'Ter concluído a aula "Spring Initializr, estrutura do projeto e Maven"',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
    'Ter concluído a aula "Ecossistema Spring: Spring Framework e Spring Boot"',
    'Saber executar comandos no terminal e usar o `curl` para baixar arquivos',
  ],

  intro: [
    { t: 'p', text: 'Até aqui a TaskFlow API existe só na sua máquina: pastas, classes e um servidor esperando na porta 8080. Para virar um produto, ela precisa **conversar com quem a usa** — navegador, aplicativo de celular, outro serviço. O idioma dessa conversa é o **HTTP**, e aprender a lê-lo é o que separa quem escreve classes Java de quem constrói APIs.' },
    { t: 'p', text: 'Dois conceitos aparecerão o tempo todo e convém separar desde o começo: **HTTP** é o protocolo (as regras de como as mensagens viajam) e **REST** é um estilo de organizar recursos por cima desse protocolo. O **JSON**, por sua vez, é apenas o formato em que os dados são escritos dentro das mensagens. Confundir os três gera respostas confusas em entrevistas e decisões ruins no projeto.' },
    { t: 'p', text: 'Nesta aula você vai dissecar uma requisição e uma resposta HTTP do jeito que elas chegam na rede, entender a URL como endereço de recurso, ver os princípios do REST e conhecer o modelo de recursos da TaskFlow API (`/api/tasks` e `/api/tasks/{id}`). Os métodos HTTP e os códigos de status ficam para a aula seguinte — aqui está a fundação.' },
    { t: 'note', kind: 'tip', title: 'Analogia para a aula inteira', text: 'Pense num restaurante: o **cliente** (navegador ou app) faz um **pedido** ao **servidor** (sua API) por um **protocolo** (HTTP), escrevendo o pedido em papel padronizado (JSON) e recebendo uma **resposta** com um código que diz se deu certo. REST é a regra da casa: pratos identificados por número (recursos) e o garçom não guarda memória entre pedidos.' },
  ],

  theory: [
    { t: 'h2', text: 'HTTP: o protocolo por trás de tudo' },
    { t: 'p', text: 'HTTP (**HyperText Transfer Protocol**) é o protocolo de aplicação usado na web. Ele define o formato das **mensagens de requisição** que o cliente envia e das **mensagens de resposta** que o servidor devolve. O modelo é sempre o mesmo: uma requisição, uma resposta — o cliente pergunta, o servidor responde, e a conexão pode se encerrar em seguida.' },
    { t: 'p', text: 'O HTTP roda **por cima do TCP**, que cuida do transporte confiável dos bytes entre as máquinas, e o **HTTPS** é o mesmo HTTP protegido por TLS (criptografia e certificados). Quando você acessa `http://localhost:8080`, o navegador fala com o processo do Tomcat que subiu com a TaskFlow na aula 3 — porta 8080 é apenas o número que identifica aquele processo dentro da máquina.' },
    { t: 'table', headers: ['Termo', 'Papel na comunicação'], rows: [
      ['URL', 'Endereço completo do que se quer acessar'],
      ['HTTP', 'Regras das mensagens: requisição, resposta, headers, corpo'],
      ['TCP', 'Transporte confiável dos bytes entre cliente e servidor'],
      ['TLS/HTTPS', 'Camada de criptografia; em produção, todo tráfego público usa'],
      ['Porta', 'Número que aponta para o processo certo na máquina (8080 na TaskFlow)'],
    ] },
    { t: 'p', text: 'Quem fala HTTP é quase tudo: o navegador ao carregar páginas, o aplicativo do celular ao chamar uma API, o `curl` no terminal e até um microserviço chamando outro. Isso significa que **entender HTTP é independente de linguagem**: a mesma inspeção que você fará com a TaskFlow vale para uma API escrita em Python, Go ou Node.' },

    { t: 'h2', text: 'Anatomia de uma requisição e de uma resposta' },
    { t: 'p', text: 'Uma requisição HTTP em texto bruto tem três partes: a **linha de requisição**, os **headers** e, opcionalmente, um **corpo**. Veja o que o `curl` envia ao pedir a lista de tarefas:' },
    { t: 'code', lang: 'plaintext', caption: 'Requisição HTTP enviada ao TaskFlow (exemplo em texto bruto)', code: `GET /api/tasks HTTP/1.1
Host: localhost:8080
Accept: application/json
User-Agent: curl/8.5.0` },
    { t: 'p', text: 'A primeira linha é o coração do pedido: **`GET`** é o método (o que o cliente quer fazer), **`/api/tasks`** é o caminho do recurso e **`HTTP/1.1`** é a versão do protocolo. Em seguida vêm os **headers**, pares `chave: valor` com metadados — `Host` diz qual máquina atender (obrigatório em HTTP/1.1), `Accept` informa o formato que o cliente espera receber e `User-Agent` identifica a ferramenta. Uma requisição sem corpo termina aqui.' },
    { t: 'p', text: 'A resposta tem a mesma lógica, trocando a linha de requisição por uma **linha de status**:' },
    { t: 'code', lang: 'plaintext', caption: 'Resposta HTTP do TaskFlow (exemplo em texto bruto)', code: `HTTP/1.1 200 OK
Content-Type: application/json; charset=UTF-8
Date: Mon, 05 Dec 2026 14:02:11 GMT

[
  {"id": 1, "title": "Estudar Spring Web", "status": "PENDENTE", "priority": "ALTA"}
]` },
    { t: 'p', text: 'A linha **`HTTP/1.1 200 OK`** traz a versão e o **código de status** (200 = sucesso), que a aula 6 detalhará. Os headers da resposta dizem ao cliente o que vem a seguir: `Content-Type: application/json` avisa que o corpo está em JSON, e `Date` marca o horário. Depois da **linha em branco** que separa headers de corpo, vem o dado em si — a lista de tarefas serializada.' },
    { t: 'note', kind: 'info', title: 'Veja você mesmo', text: 'O comando `curl -v http://localhost:8080/api/tasks` imprime exatamente esse diálogo: o que foi enviado, os headers trocados e o corpo recebido. No navegador, as abas **Network** e **DevTools** mostram a mesma coisa com um clique em **Preserve log**. Depurar API sem olhar headers é trabalhar às cegas.' },

    { t: 'h2', text: 'A URL: o endereço do recurso' },
    { t: 'p', text: 'A URL (**Uniform Resource Locator**) identifica **onde** está um recurso. Ela é formada por esquema, host, porta, caminho e, opcionalmente, uma query string. Para a TaskFlow, a forma típica é:' },
    { t: 'table', headers: ['Parte da URL', 'Valor no exemplo', 'Função'], rows: [
      ['Esquema', '`http`', 'Protocolo usado (https seria o mesmo HTTP com TLS)'],
      ['Host', '`localhost`', 'Máquina de destino — no desenvolvimento, a sua'],
      ['Porta', '`8080`', 'Processo do servidor que subiu com a aplicação'],
      ['Caminho (path)', '`/api/tasks`', 'Qual recurso está sendo pedido'],
      ['Query string', '`status=PENDENTE`', 'Parâmetros opcionais de filtragem ou configuração'],
    ] },
    { t: 'p', text: 'Repare na separação de papéis: o **path** aponta o **recurso** (o que você quer), enquanto a **query string** ajusta **como** quer (filtros, paginação). Essa divisão é o que permite a uma única URL — `/api/tasks` — representar a coleção inteira ou um recorte dela, como você verá na aula 6 com os métodos HTTP.' },
    { t: 'code', lang: 'bash', caption: 'Terminal — observando HTTP com curl', code: `# mostra status, headers e corpo de uma resposta real
curl -i https://start.spring.io

# da aula 7 em diante, aponta para a TaskFlow rodando na sua máquina
curl -i http://localhost:8080/api/tasks` },
    { t: 'p', text: 'A flag `-i` inclui a linha de status e os headers na saída — sem ela, o `curl` mostra só o corpo e você não vê o `200 OK` nem o `Content-Type`. O primeiro comando funciona hoje contra um site público; o segundo passa a funcionar quando o controller da TaskFlow existir (aula 7). Com `-v` você ainda vém o tráfego detalhado de handshake e headers enviados.' },

    { t: 'h2', text: 'REST: o estilo por cima do protocolo' },
    { t: 'p', text: 'REST (**Representational State Transfer**) é um **estilo arquitetural** proposto por Roy Fielding na tese de doutorado de 2000. Ele não é protocolo nem biblioteca: é um conjunto de restrições que, quando seguidas, produzem APIs previsíveis, escaláveis e fáceis de evoluir.' },
    { t: 'ul', items: [
      '**Cliente-servidor** — papéis separados: quem pede e quem atende evoluem de forma independente.',
      '**Sem estado (stateless)** — cada requisição carrega tudo o que o servidor precisa saber; nada fica guardado entre uma chamada e outra.',
      '**Cacheável** — a resposta diz se pode ser guardada, evitando reprocessar o que não mudou.',
      '**Interface uniforme** — recursos endereçáveis por URL e operações expressas pelos métodos HTTP, do jeito que todos os clientes já entendem.',
      '**Código sob demanda** (opcional) — o servidor pode enviar instruções executáveis, como JavaScript; APIs de dados em geral dispensam isso.',
    ] },
    { t: 'p', text: 'A restrição que mais muda o seu código é a **statelessness**: o servidor não guarda "sessão" nenhuma entre requisições. Se a API precisar saber quem você é, a própria requisição tem de trazer essa informação — é a base do token que o módulo 6 adicionará. Já o **HATEOAS** (links para explorar recursos dentro das respostas) é previsto pelo REST completo, mas APIs práticas usam pouca ou nenhuma dele; não vale travar o estudo nele agora.' },
    { t: 'quote', text: 'REST não é uma tecnologia que se instala: é um conjunto de decisões de design que você toma ao modelar URLs e operações.' },

    { t: 'h2', text: 'HTTP, REST e JSON: três coisas diferentes' },
    { t: 'p', text: 'Com os três conceitos na mesa, a relação fica simples:' },
    { t: 'table', headers: ['Conceito', 'O que é', 'Exemplo concreto'], rows: [
      ['HTTP', 'Protocolo de comunicação: define mensagens, headers e status', 'A linha `GET /api/tasks HTTP/1.1` e a resposta `200 OK`'],
      ['REST', 'Estilo de design: organiza o sistema em recursos endereçáveis', 'Usar `/api/tasks` para a coleção e `/api/tasks/42` para um item'],
      ['JSON', 'Formato de escrita de dados usado nos corpos das mensagens', '`{"id": 42, "title": "Estudar Spring"}`'],
    ] },
    { t: 'p', text: 'HTTP é o **canal**, REST é a **organização** e JSON é o **conteúdo** escrito no corpo. Nada obriga a usar JSON (pode ser XML ou texto puro) nem a ser REST (existem APIs RPC bem resolvidas), mas a combinação HTTP + REST + JSON virou o padrão de fato do mercado — e é exatamente a que a TaskFlow API usará, com o Spring MVC traduzindo cada camada para o seu código Java.' },
    { t: 'note', kind: 'warn', title: 'Não confunda "REST" com "web service"', text: 'Toda API REST usa HTTP, mas nem toda API que usa HTTP é REST: um endpoint que recebe `POST /api/tasks/executarAcao` com qualquer coisa no corpo e devolve sempre `200` está apenas usando HTTP, sem seguir o estilo. O restante deste módulo mostra o caminho REST de verdade.' },

    { t: 'h2', text: 'Os recursos da TaskFlow API' },
    { t: 'p', text: 'Modelar uma API REST começa por responder: **quais são os recursos?** Na TaskFlow, o recurso central é a **tarefa**, e ela aparece em duas formas: a **coleção** (todas as tarefas) e o **item** (uma tarefa identificada). É isso que as URLs abaixo expressam:' },
    { t: 'table', headers: ['Recurso', 'URL', 'O que representa'], rows: [
      ['Coleção de tarefas', '`/api/tasks`', 'O conjunto de todas as tarefas do sistema'],
      ['Item (uma tarefa)', '`/api/tasks/{id}`', 'Uma tarefa específica, identificada pelo id numérico'],
      ['Autenticação (módulo 6)', '`/api/auth/register` e `/api/auth/login`', 'Registro e login dos usuários — fora do escopo deste módulo'],
    ] },
    { t: 'p', text: 'O prefixo `/api` marca que o caminho pertence a uma interface de programação (e não a páginas HTML); o plural `tasks` indica coleção; e `{id}` é um **trecho variável**: na URL real ele é substituído por um número, como `/api/tasks/42`. Essa convenção de nomenclatura vale para o projeto inteiro — o módulo 5 trocará o armazenamento em memória por banco, mas as URLs não mudarão.' },
    { t: 'code', lang: 'json', caption: 'Recurso tarefa da TaskFlow em JSON (exemplo)', code: `{
  "id": 42,
  "title": "Estudar Spring Web",
  "description": "Completar as aulas 5 a 7 do módulo 4",
  "status": "PENDENTE",
  "priority": "ALTA"
}` },
    { t: 'p', text: 'Este é o formato em que uma tarefa trafega: `id` é numérico, `title` e `description` são textos, e `status` e `priority` são os valores dos enums `TaskStatus` e `Priority` escritos como texto. As chaves seguem **camelCase**, a mesma convenção dos campos Java — na aula 6 você verá o Jackson fazendo essa ponte automaticamente, e na aula 7 o primeiro endpoint que devolve esta resposta.' },
    { t: 'note', kind: 'tip', title: 'O que vem a seguir', text: 'A aula 6 apresenta os métodos HTTP (GET, POST, PUT, DELETE), os códigos de status (200, 201, 404...) e a sintaxe do JSON em detalhe. A aula 7 transforma este modelo em código: o `TaskController` da TaskFlow passa a responder em `/api/tasks` de verdade.' },
  ],

  commonMistakes: [
    { title: 'Tratar HTTP, REST e JSON como sinônimos', text: 'São camadas distintas: HTTP é o protocolo de transporte das mensagens, REST é o estilo de design dos recursos e JSON é o formato do corpo. Dizer "nossa API é HTTP porque retorna JSON" mistura os três e esconde a pergunta importante — se o design é REST, as URLs representam recursos e as operações usam os métodos HTTP corretamente.' },
    { title: 'Achar que o servidor guarda o contexto entre requisições', text: 'O HTTP é stateless: cada mensagem precisa se bastar. Quando um comportamento "só funciona na primeira chamada", quase sempre alguém introduziu estado no servidor (uma variável de instância, por exemplo) esquecendo que qualquer cliente pode chegar a qualquer momento. Passe o necessário em cada requisição, como filtros no path ou dados no corpo.' },
    { title: 'Colocar ações nas URLs em vez de usar recursos', text: 'Caminhos como `/api/tasks/criar` ou `/api/tasks/deletar/42` desistem do estilo REST: a operação deveria ser expressa pelo método HTTP (POST, DELETE) sobre o recurso `/api/tasks` ou `/api/tasks/42`. URLs desse tipo quebram caches, confundem clientes e envelhecem mal quando uma nova operação surge.' },
    { title: 'Esquecer a porta ou o esquema ao testar', text: '`localhost` sem porta usa a 80, e a TaskFlow roda na **8080**; `https://localhost:8080` falha porque o servidor de desenvolvimento não tem certificado TLS. Mensagens de "connection refused" ou timeouts quase sempre têm essa causa simples antes de qualquer erro de código.' },
    { title: 'Assumir que JSON é obrigatório no REST', text: 'O REST define uma interface uniforme, não o formato do corpo: XML, texto e até binário são válidos, desde que o `Content-Type` declare o formato. No nosso projeto usamos JSON por padrão porque é o padrão da indústria e o Spring já o suporta, mas isso é uma escolha, não uma regra do estilo.' },
  ],

  bestPractices: [
    { title: 'Modele URLs como substantivos de recursos', text: 'Use plural para coleções (`/api/tasks`) e caminho com id para itens (`/api/tasks/42`), deixando que os métodos HTTP expressem as ações. Essa disciplina mantém a API previsível para qualquer cliente que chegue depois.' },
    { title: 'Depure sempre com headers visíveis', text: '`curl -i` (ou `curl -v`) e a aba de rede do navegador mostram status, `Content-Type` e demais headers. Metade dos problemas de integração — corpo vazio, tipo errado, cache estranho — se revela na primeira linha desses headers.' },
    { title: 'Padronize o prefixo `/api` desde o primeiro endpoint', text: 'Reservar `/api` para a interface de programação evita colisão com páginas, arquivos estáticos ou outros serviços no mesmo host, e deixa claro, em qualquer log, o que é tráfego de máquina. É uma decisão barata de tomar agora e cara de mudar depois.' },
    { title: 'Assuma statelessness ao desenhar cada requisição', text: 'Antes de guardar qualquer coisa na aplicação pensando em "próxima requisição", pergunte: o dado pode ser enviado pelo cliente? Essa hábito prepara o terreno para autenticação por token no módulo 6 e evita escalabilidade quebrada em produção.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo: HTTP é o canal, REST é o desenho e JSON é o conteúdo da conversa entre cliente e servidor.' },
    { t: 'ul', items: [
      'O HTTP segue o ciclo **requisição → resposta**, roda sobre o TCP e, em produção, aparece como HTTPS (HTTP + TLS).',
      'Uma requisição tem linha de requisição, **headers** e corpo opcional; a resposta tem linha de status, headers e corpo.',
      'A **URL** separa esquema, host, porta, **path** (o recurso) e **query string** (parâmetros).',
      'A TaskFlow escuta na porta **8080** em `localhost`, durante o desenvolvimento.',
      'REST é um conjunto de restrições: cliente-servidor, **stateless**, cache, interface uniforme e código sob demanda.',
      'HTTP, REST e JSON são camadas diferentes: protocolo, estilo de design e formato de dados.',
      'Os recursos da TaskFlow são `/api/tasks` (coleção) e `/api/tasks/{id}` (item), com JSON em camelCase.',
      '`curl -i` e `curl -v` são as ferramentas mínimas para inspecionar a conversa na prática.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 6 você aprende o vocabulário completo: o que cada método HTTP significa, quais códigos de status a TaskFlow usa e como o Jackson transforma objetos Java em JSON.' },
  ],

  exercises: [
    {
      id: 'm4l05e1',
      type: 'mc',
      question: 'Qual afirmação relaciona corretamente HTTP, REST e JSON?',
      options: [
        'HTTP é um formato de dados, REST é um protocolo e JSON é um estilo arquitetural',
        'HTTP é o protocolo de comunicação, REST é um estilo de organizar recursos por cima dele e JSON é um formato usado nos corpos das mensagens',
        'JSON é obrigatório para qualquer API ser considerada REST',
        'REST substitui o HTTP: APIs REST não usam o protocolo HTTP',
      ],
      answer: 1,
      explanation: 'A opção 2 descreve a relação correta: HTTP transporta as mensagens, REST define o desenho em recursos endereçáveis e JSON escreve o conteúdo do corpo. A 1 embaralha os papéis; a 3 está errada porque o REST não impõe formato de corpo (XML também seria válido); a 4 nega o óbvio — na prática, APIs REST rodam justamente sobre HTTP, que é o transporte delas.',
    },
    {
      id: 'm4l05e2',
      type: 'tf',
      question: 'Em HTTP, o servidor não guarda estado entre requisições: cada mensagem precisa conter tudo o que é necessário para ser entendida.',
      answer: true,
      explanation: 'Essa é a restrição **stateless** do HTTP (e do REST): o servidor não mantém memória de conversas anteriores. Por isso uma API autenticada precisará enviar a identificação do usuário a cada requisição — é o motivo de existir o token no módulo 6. Se o servidor guardasse estado, escalonar para várias instâncias ficaria difícil, porque a próxima requisição poderia cair em outra máquina sem o contexto.',
    },
    {
      id: 'm4l05e3',
      type: 'code',
      question: 'Analise a requisição abaixo. Qual é o caminho (path) do recurso solicitado?',
      code: `GET /api/tasks/42 HTTP/1.1
Host: localhost:8080
Accept: application/json`,
      lang: 'plaintext',
      options: ['GET', 'HTTP/1.1', '/api/tasks/42', 'localhost:8080'],
      answer: 2,
      explanation: 'O caminho é a segunda parte da primeira linha, tudo entre o método e a versão do protocolo: `/api/tasks/42`. `GET` é o método (o que se quer fazer), `HTTP/1.1` é a versão do protocolo e `localhost:8080` é host e porta, que identificam a máquina e o processo — não o recurso. Em uma URL completa, o path seria exatamente esse trecho depois da porta.',
    },
    {
      id: 'm4l05e4',
      type: 'short',
      question: 'Explifique o que significa dizer que HTTP e REST são stateless e por isso uma API autenticada precisa enviar identificação em cada requisição.',
      keywords: [
        ['stateless', 'sem estado', 'nao guarda', 'não guarda'],
        ['cada requisicao', 'toda requisicao', 'mensagem', 'requisicao individual'],
        ['token', 'credenciais', 'informacao', 'informação', 'identificacao', 'identificação'],
      ],
      answerText: 'Stateless quer dizer que o servidor não guarda informações da conversa entre uma requisição e outra: cada nova mensagem deve trazer tudo o que for preciso para ser processada, por isso a API autenticada envia o token ou as credenciais a cada chamada.',
      explanation: 'A resposta precisa marcar que **o servidor não mantém contexto** e que **cada requisição se basta**. Dizer "stateless significa que a página não recarrega" confunde com outra coisa; dizer "por isso usa-se cookie de sessão" iria contra a ideia, pois cookie de sessão justamente faz o servidor guardar estado — o caminho REST escolhido é o token enviado sempre.',
    },
    {
      id: 'm4l05e5',
      type: 'mc',
      question: 'Na URL `http://localhost:8080/api/tasks?status=PENDENTE`, qual elemento é a query string?',
      options: ['status=PENDENTE', '/api/tasks', 'localhost:8080', 'http'],
      answer: 0,
      explanation: 'A query string é o trecho que vem após o `?` e traz parâmetros chave-valor: `status=PENDENTE`. `/api/tasks` é o **path**, que identifica o recurso; `localhost:8080` é host e porta, que localizam o servidor; e `http` é o esquema do protocolo. Essa separação importa porque filtros mudam sem alterar o endereço do recurso.',
    },
  ],

  challenge: {
    id: 'm4l05c1',
    title: 'Analisador de URL de recursos',
    fileName: 'AnalisaUrl.java',
    prompt: 'Escreva a classe `AnalisaUrl` que decompõe uma URL da TaskFlow e classifica o recurso pedido. O programa lê a URL de `args[0]` e, quando nenhum argumento for passado, usa `http://localhost:8080/api/tasks/42?status=PENDENTE` como padrão. Use `java.net.URI` para extrair e imprimir, um por linha: `esquema`, `host`, `porta` (ou `porta: padrao` quando a URL não declara porta), `caminho` e `query`. Em seguida, verifique o último segmento do caminho: se for um número, imprima `recurso: item (id=<numero>)`; caso contrário, imprima `recurso: colecao`. Exemplo de saída para a URL padrão: `esquema: http`, depois `host: localhost`, `porta: 8080`, `caminho: /api/tasks/42`, `query: status=PENDENTE` e por fim `recurso: item (id=42)`. Use apenas a biblioteca padrão e Java 21.',
    starterCode: `import java.net.URI;

public class AnalisaUrl {

    public static void main(String[] args) {
        String texto = args.length > 0
            ? args[0]
            : "http://localhost:8080/api/tasks/42?status=PENDENTE";

        URI url = URI.create(texto);

        // imprima esquema, host, porta, caminho e query

        // classifique o recurso: colecao ou item (id numerico)
    }
}`,
    criteria: [
      'Usa URI.create (ou new URI) para analisar a URL em vez de fatiar a string com indexOf manualmente',
      'Imprime esquema, host, caminho e query a partir dos métodos do URI, um valor por linha',
      'Trata a porta ausente imprimindo um marcador como porta: padrao em vez de -1',
      'Extrai o último segmento do caminho e testa se ele é composto apenas de dígitos',
      'Imprime recurso: item (id=42) para caminho com id numérico e recurso: colecao para /api/tasks',
      'Funciona com qualquer URL passada em args[0], não apenas com a URL padrão',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução usa a API `java.net.URI`, que já faz o parsing correto por você: `getScheme`, `getHost`, `getPort`, `getPath` e `getQuery`. A classificação sai do último segmento do path, isolado com `substring` após a última barra e testado com `chars().allMatch(Character::isDigit).' },
      {
        t: 'code',
        lang: 'java',
        caption: 'AnalisaUrl.java',
        code: `import java.net.URI;

public class AnalisaUrl {

    public static void main(String[] args) {
        String texto = args.length > 0
            ? args[0]
            : "http://localhost:8080/api/tasks/42?status=PENDENTE";

        URI url = URI.create(texto);

        System.out.println("esquema: " + url.getScheme());
        System.out.println("host: " + url.getHost());
        System.out.println("porta: " + (url.getPort() == -1 ? "padrao" : url.getPort()));
        System.out.println("caminho: " + url.getPath());
        System.out.println("query: " + url.getQuery());

        String caminho = url.getPath();
        String ultimo = caminho.substring(caminho.lastIndexOf('/') + 1);
        boolean numerico = !ultimo.isEmpty()
            && ultimo.chars().allMatch(Character::isDigit);

        if (numerico) {
            System.out.println("recurso: item (id=" + ultimo + ")");
        } else {
            System.out.println("recurso: colecao");
        }
    }
}`,
      },
      { t: 'p', text: 'Rode `java AnalisaUrl.java` sem argumentos para ver a saída padrão e depois com `java AnalisaUrl.java "http://localhost:8080/api/tasks?priority=ALTA"` para confirmar a classificação `recurso: colecao`. Essa leitura segmentada da URL é exatamente o que o Spring fará sozinho na aula 7 com `@PathVariable` — entender o manual é o primeiro passo para confiar na automação.' },
    ],
  },
};
