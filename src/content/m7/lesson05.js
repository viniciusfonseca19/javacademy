export default {
  id: 'm7l05',
  moduleId: 'm7',
  number: 5,
  title: 'Docker Compose',
  durationMinutes: 40,

  objectives: [
    'Explicar qual problema o Docker Compose resolve quando vários containers precisam rodar juntos',
    'Interpretar as chaves principais de um `compose.yaml`: `services`, `image`, `build`, `ports`, `volumes`, `environment` e `depends_on`',
    'Executar os comandos do dia a dia: `docker compose up -d`, `ps`, `logs -f` e `down`',
    'Configurar um serviço PostgreSQL 17-alpine com volume nomeado, porta mapeada e healthcheck',
    'Explicar como o nome de um serviço vira hostname na rede padrão e o papel do `depends_on` com `condition: service_healthy`',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução ao Docker: containers e imagens"',
    'Ter concluído a aula "Volumes e redes no Docker"',
    'Ter concluído a aula "Dockerfile: construindo imagens"',
    'Ter concluído a aula "Executando containers: run, portas, logs e processo"',
  ],

  intro: [
    { t: 'p', text: 'Você já sabe criar um container com `docker run`, montar volume com `-v`, publicar porta com `-p` e acompanhar saída com `docker logs`. O problema é que uma aplicação de verdade raramente é um container só: a **TaskFlow API** precisa do PostgreSQL para guardar tarefas, e cada ambiente (notebook, máquina de um colega, servidor) precisa montar a mesma combinação.' },
    { t: 'p', text: 'Repetir comandos longos de `docker run` em cada máquina é lento e propenso a erro: alguém esquece o `-v`, outro usa outra senha, um terceiro não publica a porta. O **Docker Compose** resolve isso declarando o conjunto inteiro em **um único arquivo YAML** — a partir dele, um comando sobe todos os serviços conectados, na ordem certa, com volume e rede prontos.' },
    { t: 'p', text: 'Nesta aula você vai ver a estrutura do `compose.yaml` (serviços, portas, volumes, ambiente e dependências), os comandos que usará o tempo todo (`up`, `ps`, `logs`, `down`), um primeiro exemplo real com `postgres:17-alpine` e volume nomeado, e por que os nomes de serviço funcionam como endereço dentro da rede que o Compose cria. Ao final, você terá o mapa completo do arquivo que montará a TaskFlow no container na aula 7.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Tenha o Docker em execução e um terminal à mão. Digite os comandos enquanto lê: o Compose só faz sentido quando você vê `docker compose ps` mostrando dois serviços vivos ao mesmo tempo.' },
  ],

  theory: [
    { t: 'h2', text: 'O problema: vários containers e comandos gigantes' },
    { t: 'p', text: 'Imagine começar o dia de desenvolvimento da TaskFlow. Você precisa subir o banco de dados primeiro, com usuário, senha e banco criados na inicialização, com o volume apontando para o diretório de dados do PostgreSQL. Isso vira um comando como este:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — subindo o banco com docker run',
      code: `docker volume create taskflow-pgdata
docker run -d --name taskflow-db \\
  -e POSTGRES_USER=taskflow \\
  -e POSTGRES_PASSWORD=taskflow \\
  -e POSTGRES_DB=taskflow \\
  -p 5432:5432 \\
  -v taskflow-pgdata:/var/lib/postgresql/data \\
  postgres:17-alpine`,
    },
    { t: 'p', text: 'Repare no que a linha `docker run -d --name taskflow-db` concentra: três flags `-e` criando o usuário e o banco, a flag `-p 5432:5432` publicando a porta e a flag `-v taskflow-pgdata:/var/lib/postgresql/data` ligando o volume nomeado ao diretório de dados. Depois deste comando ainda faltam a API, a rede em comum entre os dois e a ordem de subida. Em seguida, você repetiria a operação na máquina de cada colega — e bastaria uma flag esquecida para o ambiente inteiro divergir.' },
    { t: 'p', text: 'É exatamente esse o problema: **o estado desejado do sistema estava escrito na sua memória e no histórico do terminal**, não em um arquivo versionado junto com o código. O Compose inverte isso: o arquivo passa a ser a fonte da verdade.' },

    { t: 'h2', text: 'O que é o Docker Compose' },
    { t: 'p', text: 'O **Docker Compose** é uma ferramenta que lê um arquivo de definição (o `compose.yaml`) descrevendo um conjunto de serviços e executa o todo: cria uma rede padrão, cria os volumes declarados, baixa ou constrói as imagens e sobe cada container conectando tudo. Na versão 2 ele é um **plugin do próprio Docker CLI**: o comando é `docker compose` (com espaço, sem hífen), e o arquivo moderno se chama `compose.yaml` — o antigo `docker-compose.yml` ainda funciona, mas é legado. A chave `version:` não existe mais: o Compose v2 ignora e ela é desnecessária.' },
    { t: 'ul', items: [
      '**Uma fonte da verdade**: o `compose.yaml` descreve a stack inteira e pode ir para o repositório Git.',
      '**Rede automática**: o Compose cria uma rede padrão e coloca todos os serviços nela, prontos para se falarem pelo nome.',
      '**Volumes nomeados**: declarados no arquivo, são criados uma única vez e reutilizados entre subidas.',
      '**Subida em ordem**: a chave `depends_on` declara quem precisa começar antes de quem.',
      '**Ciclo completo**: `up` para subir, `ps` para conferir, `logs` para observar e `down` para desmontar.',
    ] },
    { t: 'quote', text: 'O `docker run` era a anotação solta no caderno; o compose.yaml é a receita completa, testável e compartilhável com a equipe.' },

    { t: 'h2', text: 'Anatomia do compose.yaml' },
    { t: 'p', text: 'Todo arquivo começa pela chave `services:`: cada filho dela vira um container. Abaixo está um `compose.yaml` completo com o banco da TaskFlow — ele já usa imagem, ambiente, porta, volume e healthcheck:' },
    {
      t: 'code',
      lang: 'yaml',
      caption: 'compose.yaml — serviço de banco de dados',
      code: `services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: taskflow
      POSTGRES_DB: taskflow
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskflow -d taskflow"]
      interval: 5s
      timeout: 3s
      retries: 10

volumes:
  pgdata:`,
    },
    { t: 'p', text: 'Linha por linha: `services:` declara o mapa de serviços; `db:` é o nome do serviço (e futuro hostname); `image: postgres:17-alpine` diz qual imagem baixar; o bloco `environment:` é o equivalente às flags `-e` de antes; `ports:` publica a porta, sempre no formato **host na frente, container atrás** (`"5432:5432"`); `volumes:` monta o volume `pgdata` no diretório de dados do PostgreSQL; e `healthcheck.test` define o critério de saúde com o comando `pg_isready`. A chave `volumes:` no **nível raiz** é obrigatória: é ali que o volume nomeado `pgdata` é declarado, senão o Compose não sabe criá-lo.' },
    { t: 'table', headers: ['No `docker run` você usava', 'No `compose.yaml`'], rows: [
      ['-e NOME=valor', 'Bloco `environment:` do serviço'],
      ['-p host:container', 'Lista `ports:` do serviço'],
      ['-v volume:caminho', 'Lista `volumes:` do serviço + declaração em `volumes:` raiz'],
      ['--name nome', 'A própria chave do serviço (`db:`) define o nome'],
      ['Rede criada manualmente com `docker network create`', 'Rede padrão criada automaticamente pelo Compose'],
    ] },
    { t: 'p', text: 'A tabela deixa o ponto claro: **nada desaparece, tudo muda de forma**. Os flags que você digitava um por um viram chaves estruturadas, o que torna o arquivo legível por qualquer pessoa da equipe — e conferível em um code review.' },

    { t: 'h2', text: 'Comandos do dia a dia' },
    { t: 'p', text: 'Com o arquivo pronto, o ciclo de trabalho se resume a quatro comandos. Eles são executados **na pasta que contém o `compose.yaml`**:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — ciclo de vida de uma stack Compose',
      code: `docker compose up -d
docker compose ps
docker compose logs -f db
docker compose down`,
    },
    { t: 'p', text: 'Na linha `docker compose up -d`, o `-d` (detached) deixa os containers rodando em segundo plano sem prender o terminal — sem ele, os logs rolam na tela e você encerra tudo com Ctrl+C. A linha `docker compose ps` mostra cada serviço com estado (`running`), porta publicada e comando; é sempre o primeiro comando a rodar quando algo não responde. Em `docker compose logs -f db`, o `-f` faz o terminal **seguir** novas mensagens do serviço `db` (o Ctrl+C encerra apenas o acompanhamento, não o container). Por fim, `docker compose down` para e remove os containers e a rede padrão, mas **preserva os volumes nomeados**: seus dados do PostgreSQL sobrevivem à desmontagem.' },

    { t: 'h2', text: 'Serviços se comunicam pelo nome' },
    { t: 'p', text: 'Quando o Compose sobe um arquivo, ele cria uma rede padrão (visível em `docker network ls` com o nome da pasta do projeto seguido de `_default`) e conecta todos os serviços a ela. Dentro dessa rede há um DNS embutido: **o nome do serviço resolve para o IP do container**. Ou seja, qualquer serviço alcança o banco pelo hostname `db` — e `localhost`, dentro de um container, aponta para o próprio container, nunca para os vizinhos. É por isso que a URL JDBC da TaskFlow usará `db:5432` em vez de `localhost:5432` na aula 7.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — inspecionando a stack em execução',
      code: `docker network ls
docker compose ps
docker compose exec db pg_isready -U taskflow`,
    },
    { t: 'p', text: 'Em `docker network ls` você confirma que a rede padrão existe; `docker compose ps` lista os serviços do arquivo atual com suas portas; e `docker compose exec db pg_isready -U taskflow` executa o comando `pg_isready` **dentro** do container do serviço `db` — o argumento `db` ali é o nome do serviço, o mesmo que os demais containers usam na rede. Se ele responder com `accepting connections`, o banco está pronto para receber a aplicação.' },

    { t: 'h2', text: 'Ordem de subida, saúde e build da imagem' },
    { t: 'p', text: 'Existe uma diferença enorme entre **o container ter iniciado** e **o serviço estar pronto**. O `depends_on` simples garante apenas a ordem de criação: o container do `db` nasce antes do `app`, mas o Postgres pode levar alguns segundos para aceitar conexões. Para esperar de verdade, combinamos `depends_on` com o `healthcheck` que já declaramos:' },
    {
      t: 'code',
      lang: 'yaml',
      caption: 'compose.yaml (fragmento do serviço app)',
      code: `services:
  app:
    build: .
    depends_on:
      db:
        condition: service_healthy`,
    },
    { t: 'p', text: 'No bloco `depends_on:` a forma de mapa (`db:` seguido de `condition:`) diz ao Compose para **aguardar o healthcheck do `db` passar** antes de criar o `app` — `service_healthy` usa exatamente o critério definido em `healthcheck.test`. Sem a condição, você receberia o clássico erro de conexão recusada nos primeiros segundos da aplicação. Repare também na linha `build: .`: em vez de baixar uma imagem pronta com `image:`, o Compose **constrói** a imagem a partir do `Dockerfile` que está na mesma pasta do `compose.yaml` — é assim que a TaskFlow API ganha sua imagem própria:' },
    {
      t: 'code',
      lang: 'yaml',
      caption: 'compose.yaml (fragmento do serviço app com build e porta)',
      code: `services:
  app:
    build: .
    ports:
      - "8080:8080"`,
    },
    { t: 'p', text: 'A chave `build: .` manda o Compose rodar o build da imagem local (o ponto significa "contexto = pasta atual", onde está o Dockerfile); a lista `ports:` publica a porta 8080 do container na 8080 da sua máquina, para o navegador e o `curl` alcançarem a API. Quando você alterar o código da aplicação, basta rodar `docker compose up --build` para reconstruir a imagem e reiniciar o serviço com a versão nova.' },
    { t: 'note', kind: 'warn', title: 'O `depends_on` não é um reinício automático', text: 'A condição `service_healthy` vale para a **subida**. Se o banco morrer depois, o Compose não reinicia o `app` nem reordena nada — essa recuperação é tarefa de orquestradores como Kubernetes, assunto fora do escopo desta formação. Em desenvolvimento, na dúvida: `docker compose down` e `docker compose up -d`.' },
    { t: 'note', kind: 'info', title: 'E para produção?', text: 'O Compose é excelente para desenvolvimento, testes e aplicações pequenas. Escalar dezenas de réplicas, fazer atualização sem downtime e distribuir entre várias máquinas é papel de orquestradores (Docker Swarm, Kubernetes, ECS). Para o seu portfólio e para a maioria dos deploys pequenos, o `compose.yaml` que você acabou de aprender é o padrão do mercado.' },
  ],

  commonMistakes: [
    { title: 'Inverter a ordem das portas em `ports:`', text: 'O formato é sempre **host:container** (`"8080:8080"`), com o lado esquerdo sendo a porta da sua máquina. Escrever `"8080:8081"` publica a 8080 da máquina no 8081 do container, e a aplicação "não sobe" quando na verdade ela está na porta errada. Se duvidar, leia de trás para frente: "quero a porta 8080 do container disponível na 8080 da máquina".' },
    { title: 'Usar `localhost` como hostname de outro serviço', text: 'Dentro de um container, `localhost` aponta para o próprio container. Se a TaskFlow (serviço `app`) tentar conectar em `localhost:5432`, ela procura o Postgres dentro dela mesma e recebe conexão recusada. O hostname correto é o **nome do serviço** (`db:5432`), resolvido pelo DNS da rede padrão que o Compose cria.' },
    { title: 'Achar que `depends_on` sozinho garante o banco pronto', text: 'A forma simples de `depends_on` (apenas `- db`) espera apenas o **container** ser criado, não o Postgres terminar a inicialização e aceitar conexões. O resultado é a aplicação subindo cedo demais e quebrando com erro de conexão. A correção é declarar `healthcheck` no banco e usar `condition: service_healthy`.' },
    { title: 'Rodar `docker compose down -v` sem querer apagar os dados', text: 'A flag `-v` remove também os **volumes nomeados** declarados no arquivo — no caso da TaskFlow, todo o conteúdo do banco de dados. Em desenvolvimento isso às vezes é desejável ("recomeçar do zero"), mas executado por hábito custa horas de dados de teste. Para parar sem perder nada, use apenas `docker compose down`.' },
    { title: 'Escrever comandos gigantes de `docker run` para cada ambiente', text: 'Se cada máquina monta a stack de um jeito, nenhuma delas é reproduzível: alguém esquece um `-e`, outro não publica a porta e o erro só aparece depois. A alternativa é declarar tudo no `compose.yaml` versionado no Git — assim, `docker compose up -d` monta o mesmo sistema em qualquer máquina com Docker instalado.' },
  ],

  bestPractices: [
    { title: 'Use `compose.yaml` e não declare a chave `version:`', text: 'O nome `compose.yaml` é o padrão atual do Docker e dispensa o antigo `docker-compose.yml`. A chave `version:` foi descontinuada no Compose v2: mantê-la só acrescenta ruído ao arquivo. Comece todo projeto novo já com o nome e a estrutura corretos.' },
    { title: 'Declare `healthcheck` em serviços de banco e espere com `condition: service_healthy`', text: 'Essa dupla elimina a corrida clássica "a aplicação subiu antes do banco". O custo é uma linha em cada serviço e evita depender de restart manual para um problema conhecido e evitável desde a primeira subida.' },
    { title: 'Dê nomes curtos e semânticos aos serviços', text: 'O nome da chave vira hostname: prefira `db`, `app`, `cache` a nomes como `postgres-principal-v2`. Nomes curtos deixam as URLs de conexão (`jdbc:postgresql://db:5432/taskflow`) e os comandos (`docker compose logs app`) muito mais legíveis para quem entrar no projeto depois.' },
    { title: 'Mantenha os dados em volume nomeado e documente como removê-los', text: 'Volume nomeado sobrevive a `docker compose down` e a recriação do container — é o que garante que as tarefas da TaskFlow não desapareçam. Documente na equipe que a remoção total só acontece com `docker compose down -v`, para que ninguém perca dados por engano.' },
    { title: 'Confira o estado antes de investigar o código', text: 'Quando algo falhar, o primeiro comando é `docker compose ps`: ele mostra se os serviços estão `running`, com qual porta e há quanto tempo. Metade dos "bugs" de container são serviços parados, porta publicada errada ou imagem antiga — nada de código Java.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O **Docker Compose** substitui sequências longas de `docker run` por um único arquivo `compose.yaml` versionado no Git.',
      'A chave raiz `services:` lista os serviços; cada um vira um container com `image:` ou `build:`, `ports:`, `volumes:`, `environment:` e `depends_on:`.',
      'Portas seguem o formato **host:container**; volumes nomeados precisam ser declarados também em `volumes:` no nível raiz.',
      'O ciclo de trabalho é `docker compose up -d`, `ps`, `logs -f <serviço>` e `down` (que **preserva** volumes).',
      'O Compose cria uma rede padrão em que o **nome do serviço vira hostname** — `db`, nunca `localhost`, é o endereço do banco dentro da rede.',
      '`depends_on` com `condition: service_healthy` espera o healthcheck do banco antes de subir a aplicação.',
      '`build: .` constrói a imagem da aplicação a partir do Dockerfile da pasta; `docker compose up --build` força a reconstrução.',
      'O Compose cobre desenvolvimento e implantações pequenas; escala distribuída é papel de orquestradores como Kubernetes.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você aprende a tirar do código tudo o que muda entre ambientes — URL do banco, senhas e o segredo do JWT — usando variáveis de ambiente no Compose e no Spring Boot.' },
  ],

  exercises: [
    {
      id: 'm7l05e1',
      type: 'mc',
      question: 'Em um `compose.yaml`, qual chave associa a pasta do projeto (onde está o Dockerfile) a uma imagem construída localmente?',
      options: ['image:', 'build:', 'context:', 'dockerfile:'],
      answer: 1,
      explanation: 'A chave **`build: .`** instrui o Compose a construir a imagem a partir do `Dockerfile` do contexto indicado (o ponto = pasta atual do `compose.yaml`). A chave `image:` faz o oposto: baixa uma imagem pronta de um registro, como `postgres:17-alpine`. As opções `context:` e `dockerfile:` são campos que existem apenas na forma avançada de `build:` (`build: { context: ..., dockerfile: ... }`), nunca sozinhas no nível do serviço.',
    },
    {
      id: 'm7l05e2',
      type: 'tf',
      question: 'Em `ports: ["5432:5432"]`, o primeiro número corresponde à porta do host e o segundo à porta do container.',
      answer: true,
      explanation: 'O formato é **host:container**: o lado esquerdo é a porta da sua máquina e o direito é a porta dentro do container. Em `"8080:8080"` os dois coincidem, o que ajuda a mascarar o erro de inverter; já em `"5432:5433"` a máquina acessaria o Postgres pela 5432, mas o processo dentro do container estaria ouvindo na 5433. Por isso vale sempre ler a linha da direita para a esquerda: "a porta X do container disponível na Y da máquina".',
    },
    {
      id: 'm7l05e3',
      type: 'code',
      question: 'Um colega escreveu o `compose.yaml` abaixo. Qual afirmação está correta?',
      code: `services:
  db:
    image: postgres:17-alpine
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data

  app:
    image: taskflow:1.0
    ports:
      - "8080:8080"
    depends_on:
      - db

volumes:
  pgdata:`,
      lang: 'yaml',
      options: [
        'O serviço `app` se comunica com o banco pelo hostname `db`, resolvido pela rede criada pelo Compose',
        'O `app` deve usar `localhost:5432` para falar com o banco, já que as portas estão mapeadas no host',
        'A chave `volumes:` no nível raiz pode ser removida sem qualquer efeito, pois o volume já é declarado no serviço `db`',
        'A lista `depends_on: - db` garante que o Postgres esteja aceitando conexões antes de o `app` subir',
      ],
      answer: 0,
      explanation: 'A alternativa 1 está certa: o Compose coloca `db` e `app` na mesma rede padrão, em que o **nome do serviço é o hostname**. A alternativa 2 erra porque `localhost` dentro do container `app` aponta para ele mesmo. A 3 está errada: volumes nomeados precisam da declaração em `volumes:` no nível raiz, senão o Compose não os cria. A 4 confunde as coisas: `depends_on` na forma de lista garante apenas a **ordem de criação**; para esperar o banco pronto seria preciso `condition: service_healthy` com um `healthcheck`.',
    },
    {
      id: 'm7l05e4',
      type: 'short',
      question: 'Em suas palavras, qual é a diferença prática entre `docker compose up`, `docker compose up -d` e `docker compose down` no que diz respeito ao terminal e aos dados?',
      keywords: [
        ['-d', 'detached', 'segundo plano'],
        ['down', 'para', 'remove', 'desmonta'],
        ['volume', 'volumes', 'dados'],
      ],
      answerText: 'O `up` sem flags prende o terminal exibindo os logs; o `up -d` deixa os containers em segundo plano e devolve o prompt; o `down` para e remove os containers e a rede padrão, mas preserva os volumes nomeados com os dados.',
      explanation: 'Os três comandos cobrem etapas diferentes do ciclo: **subir**, **acompanhar em segundo plano** e **desmontar**. O `-d` é o que permite continuar trabalhando enquanto os serviços rodam, com acesso aos logs via `docker compose logs -f`. O `down` remove containers e rede, mas **não** remove volumes nomeados — os dados do PostgreSQL sobrevivem; a remoção deles exige a flag `-v`, que deve ser usada com consciência.',
    },
    {
      id: 'm7l05e5',
      type: 'mc',
      question: 'Você quer acompanhar em tempo real as mensagens do serviço `app` enquanto testa a API. Qual comando fazer isso?',
      options: [
        'docker compose ps app',
        'docker compose logs -f app',
        'docker compose inspect app',
        'docker compose top app',
      ],
      answer: 1,
      explanation: '`docker compose logs -f app` mostra o histórico de logs do serviço e continua **seguindo** as mensagens novas até você pressionar Ctrl+C (o acompanhamento para, o container não). O `ps` lista o estado dos serviços, o `inspect` expõe a configuração interna do container e o `top` mostra os processos em execução — nenhum deles serve para acompanhar a saída da aplicação em tempo real.',
    },
  ],

  challenge: {
    id: 'm7l05c1',
    title: 'Compose da stack TaskFlow',
    fileName: 'compose.yaml',
    prompt: 'Crie um `compose.yaml` completo para a stack da TaskFlow com dois serviços: `db` (PostgreSQL) e `app` (a API, que será construída localmente). O serviço `db` deve usar a imagem `postgres:17-alpine`, criar usuário, senha e banco `taskflow` via `environment`, publicar a porta 5432 no host, montar um volume nomeado em `/var/lib/postgresql/data` e declarar um `healthcheck` com `pg_isready`. O serviço `app` deve usar `build: .`, publicar a porta 8080, receber a URL de conexão do banco apontando para o hostname `db` e só subir depois que o `db` estiver saudável (`condition: service_healthy`). Declare o volume nomeado no nível raiz. Ao final, `docker compose up -d` deve subir a stack inteira e `docker compose ps` deve mostrar os dois serviços rodando.',
    starterCode: `services:
  db:
    # imagem, environment, ports, volumes e healthcheck

  app:
    # build, ports, environment e dependência do db

volumes:
  # declare o volume nomeado usado pelo db`,
    criteria: [
      'O serviço `db` usa a imagem `postgres:17-alpine` e define `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` com o valor `taskflow`',
      'Existe um volume nomeado declarado em `volumes:` no nível raiz e montado em `/var/lib/postgresql/data` no serviço `db`',
      'O serviço `db` declara `healthcheck` com um `test` baseado em `pg_isready` e define `interval`, `timeout` e `retries`',
      'O serviço `app` usa `build: .` e mapeia a porta `"8080:8080"` no formato host:container',
      'O `app` declara `depends_on` na forma de mapa com `condition: service_healthy` apontando para `db`',
      'O `app` define `SPRING_DATASOURCE_URL` com o valor `jdbc:postgresql://db:5432/taskflow`, usando o nome do serviço como host',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, uma versão de referência. O essencial é a separação dos dois serviços, o volume declarado na raiz e a dependência condicionada à saúde do banco — repare como cada critério acima corresponde a um bloco do arquivo.' },
      {
        t: 'code',
        lang: 'yaml',
        caption: 'compose.yaml',
        code: `services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: taskflow
      POSTGRES_DB: taskflow
    ports:
      - "5432:5432"
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskflow -d taskflow"]
      interval: 5s
      timeout: 3s
      retries: 10

  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow
      SPRING_DATASOURCE_USERNAME: taskflow
      SPRING_DATASOURCE_PASSWORD: taskflow
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:`,
      },
      { t: 'p', text: 'Dois detalhes fazem diferença na prática: o `healthcheck.test` usa `CMD-SHELL`, forma que permite passar argumentos ao `pg_isready`, e o `environment:` do `app` usa `db` como host porque os dois serviços compartilham a rede padrão do Compose. Se você montou algo parecido, a stack está pronta para a aula 7, quando o `Dockerfile` da API entra na equação.' },
    ],
  },
}
