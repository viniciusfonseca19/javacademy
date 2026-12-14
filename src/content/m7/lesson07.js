export default {
  id: 'm7l07',
  moduleId: 'm7',
  number: 7,
  title: 'Containerizando a TaskFlow API com PostgreSQL',
  durationMinutes: 42,

  objectives: [
    'Escrever um `Dockerfile` multi-stage com `eclipse-temurin:21-jdk` na etapa de build e `eclipse-temurin:21-jre` na de execução',
    'Montar um `compose.yaml` com serviços `db` (PostgreSQL 17-alpine, volume `pgdata`, healthcheck) e `app` (build local, porta 8080)',
    'Explicar por que o `SPRING_DATASOURCE_URL` aponta para `db:5432` e não para `localhost:5432`',
    'Subir a stack com `docker compose up --build` e testar os endpoints da TaskFlow com `curl`',
    'Diagnosticar falhas comuns (banco não pronto, porta ocupada, volume com schema antigo) e aplicar a correção correspondente',
  ],

  prerequisites: [
    'Ter concluído a aula "Dockerfile: construindo imagens"',
    'Ter concluído a aula "Docker Compose"',
    'Ter concluído a aula "Variáveis de ambiente e comunicação entre serviços"',
    'Ter concluído a aula "Persistindo a TaskFlow: evoluindo a API para o PostgreSQL"',
    'Ter concluído a aula "Endpoints públicos e privados com estado stateless"',
  ],

  intro: [
    { t: 'p', text: 'Nas aulas anteriores você construiu as peças separadamente: o Dockerfile multi-stage, o `compose.yaml` com banco e healthcheck, as variáveis de ambiente — e, desde os módulos 5 e 6, a **TaskFlow API completa**, com `Task` persistida em PostgreSQL e `User` protegido por JWT. Chegou a hora de montar o quebra-cabeça inteiro.' },
    { t: 'p', text: 'O objetivo desta aula é simples de enunciar e ambicioso de alcançar: **um repositório limpo, um comando e uma API rodando em container**. Nada de instalar PostgreSQL na máquina, nada de Java fora da imagem: apenas `docker compose up --build` e o sistema responde em `localhost:8080` com autenticação e persistência funcionando de ponta a ponta.' },
    { t: 'p', text: 'Você vai escrever o `Dockerfile` final da TaskFlow (build com Maven em uma etapa, execução com apenas JRE na outra), o `.dockerignore`, o `compose.yaml` completo e o exemplo de `.env`. Depois verá o passo a passo de subida, os `curl` de teste e — a parte mais valiosa — uma tabela de **falhas comuns com a correção de cada uma**, para que o primeiro erro não vire três horas de frustração.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Tenha o projeto TaskFlow aberto e o Docker em execução. Monte cada arquivo enquanto lê e só suba a stack quando chegar na seção de subida: escrever tudo antes e testar depois deixa o diagnóstico muito mais fácil.' },
  ],

  theory: [
    { t: 'h2', text: 'A stack que você vai montar' },
    { t: 'p', text: 'O sistema final é composto por cinco arquivos, cada um com uma responsabilidade única. Nenhum deles é opcional — e nenhum exige que você invente nada: tudo já foi estudado nas aulas anteriores.' },
    { t: 'table', headers: ['Arquivo', 'Papel na stack'], rows: [
      ['`Dockerfile`', 'Constrói a imagem da API em duas etapas: Maven no build, só a JVM na execução'],
      ['`.dockerignore`', 'Mantém `target/`, `.env` e arquivos pesados fora do contexto de build'],
      ['`compose.yaml`', 'Orquestra `db` e `app`: imagem, portas, volumes, ambiente e ordem de subida'],
      ['`.env`', 'Segredos e valores que mudam por máquina, fora do Git'],
      ['`application.properties`', 'Valores padrão para desenvolvimento local, com placeholders sobrescritos em container'],
    ] },
    { t: 'p', text: 'O fluxo de execução é este: o Compose lê o `compose.yaml`, baixa a imagem `postgres:17-alpine`, constrói a imagem da API a partir do `Dockerfile`, cria a rede padrão e o volume `pgdata`, espera o healthcheck do banco passar e então inicia a aplicação com as variáveis de ambiente apontando para `db:5432`. A partir daí, `docker compose ps` mostra os dois serviços vivos e a API responde na porta 8080.' },

    { t: 'h2', text: 'O Dockerfile multi-stage da TaskFlow' },
    { t: 'p', text: 'O segredo de uma imagem de aplicação Java é não levar nada além do necessário para rodar: o Maven, o JDK e o código-fonte só servem na **construção**. A técnica do **multi-stage build** usa dois `FROM` no mesmo arquivo — o primeiro monta o JAR, o segundo copia apenas o artefato e parte de uma imagem enxuta:' },
    {
      t: 'code',
      lang: 'dockerfile',
      caption: 'Dockerfile',
      code: `# ---- etapa 1: build com o JDK 21 ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
RUN chmod +x mvnw
RUN ./mvnw -q -B dependency:go-offline
COPY src src
RUN ./mvnw -q -B -DskipTests package

# ---- etapa 2: execucao com apenas o JRE 21 ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/taskflow-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`,
    },
    { t: 'p', text: 'Linha por linha: `FROM eclipse-temurin:21-jdk AS build` abre a **primeira etapa** e lhe dá um rótulo (`build`) para ser referenciada depois; `COPY mvnw .`, `COPY .mvn .mvn` e `COPY pom.xml` trazem o Maven wrapper antes do código, e o `RUN ./mvnw -q -B dependency:go-offline` cria uma **camada de cache** com as dependências já baixadas — mudar um arquivo Java não obriga a baixar tudo de novo. O `RUN chmod +x mvnw` garante permissão de execução do wrapper (o Git nem sempre preserva esse bit, principalmente em repositórios criados no Windows), e `RUN ./mvnw -q -B -DskipTests package` gera o JAR em `target/`. A segunda etapa começa em `FROM eclipse-temurin:21-jre`: ela **não tem Maven nem código-fonte**, apenas a JVM de execução. O `COPY --from=build /app/target/taskflow-0.0.1-SNAPSHOT.jar app.jar` copia o artefato da primeira etapa, `EXPOSE 8080` documenta a porta da API e o `ENTRYPOINT ["java", "-jar", "/app/app.jar"]` define o processo principal do container.' },
    { t: 'note', kind: 'warn', title: 'Se o build de dependências falhar no seu ambiente', text: 'A linha `RUN ./mvnw -q -B dependency:go-offline` é uma otimização de cache: se ela acusar erro com algum plugin do projeto, remova a linha — o build continua funcionando, apenas mais lento, pois o Maven baixará tudo na etapa do `package`. Não remova o `chmod +x mvnw` em repositórios criados no Windows.' },

    { t: 'h2', text: 'O `.dockerignore` e o `compose.yaml` completo' },
    { t: 'p', text: 'Antes do Compose, um arquivo pequeno que evita dois problemas clássicos: enviar a pasta `target/` (JARs velhos que poluem o contexto e invalidam o cache) e **enviar o `.env` para dentro da imagem**:' },
    {
      t: 'code',
      lang: 'plaintext',
      caption: '.dockerignore',
      code: `target/
.git/
.idea/
*.iml
*.log
.env`,
    },
    { t: 'p', text: 'Na linha `target/`, qualquer JAR já compilado fica fora do contexto de build — a imagem nasce do código-fonte, não de um artefato obsoleto da sua máquina. As linhas `.git/` e os arquivos de IDE diminuem o tamanho do contexto enviado ao daemon do Docker. E a linha `.env` é de segurança: mesmo que o `Dockerfile` use `COPY . .` em algum momento, **os segredos nunca entram na imagem**. Agora, o `compose.yaml` que une a stack inteira:' },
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
      JWT_SECRET: \${JWT_SECRET:?defina JWT_SECRET no arquivo .env}
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:`,
    },
    { t: 'p', text: 'Os detalhes importam: em `db`, o `environment:` cria o usuário e o banco na primeira subida da imagem oficial do Postgres, e o `volumes: - pgdata:/var/lib/postgresql/data` monta o volume declarado na raiz — é ele que garante que as tarefas sobrevivam a `docker compose down`. Em `app`, `build: .` constrói a imagem pelo Dockerfile da pasta, `ports: - "8080:8080"` publica a API na sua máquina, e a linha `SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow` usa **`db` como host** porque esse é o nome do serviço na rede do Compose — `localhost` dentro do `app` apontaria para o próprio container, onde não existe PostgreSQL. A expressão `JWT_SECRET: ${JWT_SECRET:?defina JWT_SECRET no arquivo .env}` puxa o valor do arquivo `.env` e **falha com mensagem clara** se a variável não existir, em vez de subir com um segredo fraco. Por fim, `depends_on` com `condition: service_healthy` garante que a aplicação só nasça depois que o `pg_isready` do healthcheck aprovar o banco.' },

    { t: 'h2', text: 'Subindo a stack e testando a API' },
    { t: 'p', text: 'Com os três arquivos na raiz do projeto, o ciclo de subida tem três comandos — e o primeiro é o único que exige paciência, porque constrói a imagem do zero:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — subindo a stack da TaskFlow',
      code: `docker compose up --build -d
docker compose ps
docker compose logs -f app`,
    },
    { t: 'p', text: 'Na linha `docker compose up --build -d`, a flag `--build` obriga a reconstrução da imagem da API (sem ela, o Compose usa a imagem já existente) e o `-d` roda tudo em segundo plano. Em `docker compose ps`, confirme que `db` e `app` aparecem com estado `running` — se um deles estiver parado, a correção já está na seção de falhas. O `docker compose logs -f app` segue os logs da aplicação até você ver a linha de inicialização do Spring indicando que o Tomcat subiu na porta 8080; o Ctrl+C encerra só o acompanhamento. Com a API no ar, os testes de ponta a ponta usam `curl`:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — registro, login e tarefas com curl',
      code: `# 1) cria um usuario (apenas na primeira vez)
curl -s -X POST http://localhost:8080/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"email":"aluno@javacademy.com","senha":"Segura@123"}'

# 2) faz login e copia o token do corpo da resposta
curl -s -X POST http://localhost:8080/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"aluno@javacademy.com","senha":"Segura@123"}'

# 3) cria uma tarefa com o token copiado no passo 2
curl -s -X POST http://localhost:8080/api/tasks \\
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \\
  -H "Content-Type: application/json" \\
  -d '{"titulo":"Estudar Docker","status":"PENDENTE"}'

# 4) lista as tarefas do usuario autenticado
curl -s http://localhost:8080/api/tasks \\
  -H "Authorization: Bearer SEU_TOKEN_AQUI"`,
    },
    { t: 'p', text: 'No passo 1, o `POST /api/auth/register` cria o usuário com hash BCrypt no banco — o mesmo endpoint público do módulo 6. No passo 2, o `POST /api/auth/login` devolve o JWT no corpo da resposta; **copie o valor do token** e substitua `SEU_TOKEN_AQUI` nos passos 3 e 4. No passo 3, repare no cabeçalho `Authorization: Bearer ...`: sem ele o filtro JWT responde 401, e com ele o `POST /api/tasks` grava a tarefa via JPA no PostgreSQL do container. O passo 4 lista o que foi persistido — a prova de que API, segurança e banco estão todos no mesmo sistema.' },
    { t: 'note', kind: 'info', title: 'Os campos do JSON seguem seus DTOs', text: 'Os exemplos usam `titulo` e `status` na tarefa e `email`/`senha` no auth, conforme os DTOs que você construiu nos módulos 4 e 6. Se os nomes dos seus campos forem diferentes, ajuste o payload do `curl` — a URL e os cabeçalhos continuam os mesmos.' },

    { t: 'h2', text: 'Falhas comuns e como corrigir' },
    { t: 'p', text: 'Nenhuma das falhas abaixo é sinal de que seu código Java está errado: são problemas de **montagem da stack**. Leia a tabela da esquerda para a direita: sintoma, causa provável, correção. Em qualquer dúvida, os dois comandos que esclarecem 90% dos casos são `docker compose ps` (o que está no ar?) e `docker compose logs app` (o que ele está dizendo?).' },
    { t: 'table', headers: ['Sintoma', 'Causa provável', 'Correção'], rows: [
      ['`Connection refused` ou `Unable to obtain connection` no log do `app`', 'O banco ainda inicializando, ou o `SPRING_DATASOURCE_URL` usando `localhost`', 'Confira o `depends_on` com `condition: service_healthy` e troque o host para `db:5432`'],
      ['`port is already allocated` ao subir', 'Outro container ou processo já usa 8080 (ou 5432) na máquina', 'Rode `docker compose down` para liberar, ou troque o lado esquerdo do mapeamento'],
      ['`FATAL: password authentication failed` ou tabela inexistente', 'Volume antigo com outro usuário/banco, ou schema de versão anterior do código', 'Com cuidado: `docker compose down -v` recria o volume limpo (apaga os dados)'],
      ['A aplicação sobe e cai em loop de reconexão', '`app` criado antes do Postgres estar pronto (só `depends_on` simples)', 'Acrescente `healthcheck` no `db` e `condition: service_healthy` no `app`'],
      ['Build falha com `Permission denied` no `mvnw`', 'Bit de execução perdido no clone do repositório', 'Mantenha o `RUN chmod +x mvnw` na etapa de build do Dockerfile'],
    ] },
    { t: 'p', text: 'Duas situações merecem cuidado redobrado. A primeira é a **porta ocupada**: antes de mexer no projeto, verifique com `docker compose ps` se a stack antiga já está no ar — muitos "bugs" são duas instâncias brigando pela 8080. A segunda é o **volume com schema antigo**: o `ddl-auto` do Hibernate pode não alterar uma tabela já criada por uma versão anterior do código, e aí a correção é recriar o volume. Por isso, o ciclo de parada precisa estar na sua memória muscular:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — parando a stack (com e sem perda de dados)',
      code: `docker compose down        # para e remove containers; volume pgdata permanece
docker compose down -v     # para, remove containers E apaga o volume pgdata`,
    },
    { t: 'p', text: 'Na linha `docker compose down`, os containers e a rede saem de cena, mas o volume `pgdata` continua — na próxima subida, as tarefas e o usuário continuam lá. Já a linha `docker compose down -v` adiciona a flag de volumes: **tudo o que foi persistido é apagado**. Use-a de propósito, para recomeçar do zero ou para eliminar um schema corrompido, nunca por hábito.' },

    { t: 'h2', text: 'Do seu notebook à produção honesta' },
    { t: 'p', text: 'O que você montou nesta aula é a forma canônica de rodar uma aplicação Java com banco em ambiente isolado — e é exatamente assim que muitas empresas pequenas e médias colocam sistemas no ar. Mas seria desonesto dizer que está pronto para o mundo real sem listar o que falta:' },
    { t: 'ul', items: [
      '**Registro de imagens**: em vez de `build: .` local, publique a imagem em um registry (Docker Hub, ECR, GCR) com tag de versão, para o servidor baixar em vez de construir.',
      '**TLS e proxy reverso**: produção expõe HTTPS na porta 443 (Caddy, nginx ou Traefik) em vez de HTTP cru na 8080.',
      '**Segredos gerenciados**: `JWT_SECRET` e senhas saem do `.env` e vão para um gerenciador de segredos, com rotação e auditoria.',
      '**Orquestração**: várias réplicas, atualização sem downtime e reinício automático de serviços doentes são tarefas de Kubernetes, ECS ou Swarm.',
      '**CI/CD**: testes (`./mvnw test`), build da imagem e deploy automatizados a cada push, em vez de comandos digitados no terminal.',
    ] },
    { t: 'p', text: 'Nada disso substitui o que você fez aqui: ao contrário, depende dele. O time que roda Kubernetes continua escrevendo o mesmo `Dockerfile` multi-stage e o mesmo `compose.yaml` de desenvolvimento — você aprendeu a base sobre a qual todas as camadas de produção se apoiam.' },
    { t: 'quote', text: 'Reproduzibilidade é o coração do DevOps: se o sistema só roda na máquina de alguém, ele não está pronto — e containers são a resposta prática a esse problema.' },
  ],

  commonMistakes: [
    { title: 'Escrever `localhost:5432` no `SPRING_DATASOURCE_URL` do compose', text: 'Dentro do container `app`, `localhost` aponta para ele mesmo, e ali não há PostgreSQL: a aplicação sobe e falha com conexão recusada. O host correto é o **nome do serviço** na rede do Compose — `jdbc:postgresql://db:5432/taskflow`. Esse é o erro nº1 de quem monta a stack pela primeira vez, e a mensagem de erro no log raramente aponta a causa certa.' },
    { title: 'Investigar o código Java antes de olhar `ps` e `logs`', text: 'Quando a API não responde, o culpado costuma estar em outro lugar: serviço parado, porta publicada errada, build antigo ou banco sem healthcheck. Comece sempre por `docker compose ps` (estado e portas) e `docker compose logs app` (últimas linhas do Spring). Só depois de confirmar que os dois serviços estão `running` e saudáveis vale olhar o código.' },
    { title: 'Rodar `docker compose down -v` sem perceber que apaga os dados', text: 'A flag `-v` remove os volumes nomeados declarados no arquivo — no caso, o `pgdata` com todo o conteúdo do banco. Para quem está testando, é um clique para perder as tarefas e os usuários criados. Para parar sem perda, use `docker compose down`; reserve o `-v` para quando realmente quiser recriar o schema do zero.' },
    { title: 'Construir a imagem sem `.dockerignore` completo', text: 'Sem o `.dockerignore`, a pasta `target/` (com JARs antigos) entra no contexto de build e pode até ser copiada para a imagem, gerando artefatos divergentes do código-fonte — e o `.env` com segredos vai junto para dentro da imagem, que depois é publicada em um registro. O arquivo com `target/`, `.git/` e `.env` resolve os dois problemas com seis linhas.' },
    { title: 'Inverter a ordem das portas em `ports:`', text: 'O formato é `host:container`: escrever `"8080:8081"` publica a 8080 da máquina no 8081 do container, e o `curl` em `localhost:8080` falha enquanto a aplicação está perfeitamente no ar na outra porta. Se o Compose reclamar de porta já alocada, primeiro rode `docker compose ps` para ver se é a sua própria stack antiga que está no caminho.' },
  ],

  bestPractices: [
    { title: 'Separe as etapas do Dockerfile e aproveite o cache de camadas', text: 'Copie `pom.xml` e baixe as dependências **antes** de copiar `src/`: assim, alterar código Java reutiliza a camada de dependências e o build cai de minutos para segundos. Manter Maven e JRE em estágios distintos garante que a imagem final leve apenas o JAR e a JVM — sem código-fonte, sem Maven e sem vulnerabilidades desnecessárias.' },
    { title: 'Declare `healthcheck` no banco e espere com `condition: service_healthy`', text: 'Essa dupla elimina a condição de corrida entre o Postgres inicializando e a aplicação tentando conectar. É o detalhe que separa uma stack que sobe sempre de uma que "às vezes funciona" — e essa segunda versão é a que consome horas de diagnóstico em equipe.' },
    { title: 'Suba, confira `ps`, siga `logs` — nessa ordem', text: 'Todo diagnóstico começa em `docker compose ps`: serviços rodando, portas esperadas, há quanto tempo. Depois `docker compose logs -f app` para ver a inicialização do Spring até a linha do Tomcat na porta 8080. Essa rotina de três comandos evita a armadilha de depurar Java para resolver um problema de infraestrutura.' },
    { title: 'Mantenha segredos fora do Git e fora da imagem', text: 'O `.env` fica no `.gitignore`, o `.dockerignore` impede que ele entre no contexto de build e o `compose.yaml` só referencia `JWT_SECRET` por interpolação. Essa tripla barreira garante que repositório, histórico e imagem publicada não carreguem credenciais.' },
    { title: 'Versione as imagens e documente os comandos de operação', text: 'Em um registro de imagens, use tags imutáveis (`taskflow:1.0`) em vez de `latest`, para voltar a uma versão conhecida quando algo quebrar. E documente no README os comandos do dia a dia (`up --build`, `ps`, `logs -f app`, `down`, `down -v`): quem entrar no projeto precisa saber que `-v` apaga dados.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O `Dockerfile` da TaskFlow é **multi-stage**: `eclipse-temurin:21-jdk` constrói o JAR com o Maven wrapper; `eclipse-temurin:21-jre` executa apenas `java -jar`.',
      'O `.dockerignore` mantém `target/`, `.git/` e `.env` fora do contexto de build — imagem limpa e sem segredos.',
      'O `compose.yaml` define `db` (`postgres:17-alpine`, volume `pgdata`, healthcheck com `pg_isready`) e `app` (`build: .`, porta 8080).',
      'O `SPRING_DATASOURCE_URL` usa **`db:5432`** como host: na rede do Compose, o nome do serviço é o hostname; `localhost` dentro do container é ele mesmo.',
      '`depends_on` com `condition: service_healthy` faz a API esperar o banco ficar pronto antes de subir.',
      'A subida é `docker compose up --build -d`, seguida de `docker compose ps` e `docker compose logs -f app`.',
      'Os testes usam `curl` em `/api/auth/register`, `/api/auth/login` e `/api/tasks` com o cabeçalho `Authorization: Bearer`.',
      'Diagnóstico rápido: `Connection refused` = host errado ou banco não pronto; porta ocupada = `ps`; schema antigo = `down -v` (apaga dados, use com cuidado).',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com a stack no ar, só falta o fechamento: na aula final, você refaz a jornada inteira da formação traçando o caminho de uma requisição, do `curl` até o PostgreSQL e de volta, e consolida o que precisa saber explicar para uma entrevista.' },
  ],

  exercises: [
    {
      id: 'm7l07e1',
      type: 'mc',
      question: 'Em um Dockerfile multi-stage da TaskFlow, qual etapa produz a imagem final que vai para o registro?',
      options: [
        'A etapa `build`, porque é onde o Maven compila o projeto',
        'A etapa que parte de `eclipse-temurin:21-jre`, após copiar o JAR da etapa de build',
        'A etapa que instala o Maven, pois ele é necessário para a aplicação rodar',
        'As duas etapas são mescladas em uma imagem só, com JDK e JRE',
      ],
      answer: 1,
      explanation: 'A imagem final corresponde ao **último `FROM`** do arquivo: a etapa que parte de `eclipse-temurin:21-jre` recebe apenas o JAR copiado com `COPY --from=build`. A etapa `build` (JDK + Maven + código-fonte) é descartada junto com os artefatos intermediários — ela existe só para produzir o JAR. Por isso a alternativa 1 está errada (a etapa de build não vira imagem final), a 3 também (a aplicação precisa apenas de `java -jar`, não de Maven) e a 4 contradiz o próprio mecanismo de estágios separados.',
    },
    {
      id: 'm7l07e2',
      type: 'code',
      question: 'Analise o Dockerfile abaixo. Qual afirmação está correta?',
      code: `FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY pom.xml .
RUN ./mvnw -q -B dependency:go-offline
COPY src src
RUN ./mvnw -q -B -DskipTests package

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/taskflow-0.0.1-SNAPSHOT.jar app.jar
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`,
      lang: 'dockerfile',
      options: [
        'A imagem final contém apenas a JRE 21 e o JAR, sem Maven nem código-fonte',
        'A imagem final contém o JDK, o Maven e o código-fonte, pois a primeira etapa é a base',
        'O arquivo está inválido: dois comandos FROM não são permitidos no mesmo Dockerfile',
        'O ENTRYPOINT da primeira etapa é sobrescrito pelo da segunda por conflito de sintaxe',
      ],
      answer: 0,
      explanation: 'O `COPY --from=build` da segunda etapa traz **apenas o arquivo JAR** para a imagem que está sendo construída a partir de `eclipse-temurin:21-jre` — o Maven, o JDK e o código-fonte da etapa `build` não fazem parte do resultado final, o que deixa a imagem menor e com menos superfície de ataque. Vários `FROM` são exatamente a sintaxe do multi-stage (derrubando a alternativa 3), e cada etapa tem seu próprio `ENTRYPOINT`, sem conflito algum.',
    },
    {
      id: 'm7l07e3',
      type: 'tf',
      question: 'Na URL `jdbc:postgresql://db:5432/taskflow`, o trecho `db` é o nome do serviço definido no `compose.yaml`, resolvido pela rede padrão criada pelo Compose.',
      answer: true,
      explanation: 'O Compose cria uma rede padrão e registra cada serviço como hostname nela, resolvido pelo DNS embutido do Docker. Como o serviço do banco se chama `db`, a aplicação alcança o Postgres por `db:5432` — a porta **interna** do container, sem relação com a porta 5432 publicada no host. Trocar por `localhost` faria a aplicação procurar o banco dentro dela mesma e falhar com conexão recusada.',
    },
    {
      id: 'm7l07e4',
      type: 'short',
      question: 'Explique o que `docker compose down -v` remove a mais do que `docker compose down` e por que isso exige cuidado na stack da TaskFlow.',
      keywords: [
        ['volume', 'volumes'],
        ['pgdata', 'dados', 'banco'],
        ['apaga', 'remove', 'exclui', 'perde'],
      ],
      answerText: 'O `-v` também remove os volumes nomeados declarados no compose, como o pgdata, apagando definitivamente os dados do banco; o down comum apenas para os containers e preserva os volumes.',
      explanation: 'O `docker compose down` para e remove containers e a rede padrão, mas os **volumes nomeados** ficam — por isso as tarefas e o usuário sobrevivem às paradas e subidas. A flag `-v` (volumes) estende a remoção para o `pgdata`, e com ele vai todo o conteúdo do PostgreSQL: é a ferramenta certa para recriar o schema do zero, e um erro sério quando usada por hábito, pois não há como recuperar os dados depois.',
    },
    {
      id: 'm7l07e5',
      type: 'code',
      question: 'A aplicação da stack abaixo falha com `Connection refused` ao conectar no banco. Qual linha precisa ser corrigida?',
      code: `services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: taskflow
      POSTGRES_DB: taskflow
    volumes:
      - pgdata:/var/lib/postgresql/data

  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://localhost:5432/taskflow

volumes:
  pgdata:`,
      lang: 'yaml',
      options: [
        'A linha `image: postgres:17-alpine`, porque a versão usada deveria ser a 16',
        'A linha `- pgdata:/var/lib/postgresql/data`, porque o caminho correto é /var/lib/postgresql',
        'A linha `SPRING_DATASOURCE_URL: jdbc:postgresql://localhost:5432/taskflow`, porque dentro do `app` o host correto é `db`',
        'A linha `- "8080:8080"`, porque a aplicação deveria publicar a porta 5432',
      ],
      answer: 2,
      explanation: 'O `app` roda em um container da rede do Compose, onde `localhost` é ele próprio — não há PostgreSQL ali, daí a conexão recusada. O hostname correto é o nome do serviço: `jdbc:postgresql://db:5432/taskflow`. A imagem `postgres:17-alpine` é a padronizada da formação (errando a alternativa 1), o volume `pgdata` está montado no caminho oficial do PostgreSQL (errando a 2) e a 8080 é a porta da API — a 5432 do host não tem nada a ver com o mapeamento do `app` (errando a 4).',
    },
  ],

  challenge: {
    id: 'm7l07c1',
    title: 'Dockerfile final da TaskFlow',
    fileName: 'Dockerfile',
    prompt: 'Escreva o `Dockerfile` completo da TaskFlow API usando build em duas etapas. A primeira etapa deve partir de `eclipse-temurin:21-jdk`, trabalhar em `/app`, copiar o Maven wrapper (`mvnw`), a pasta `.mvn` e o `pom.xml` antes do código-fonte, garantir permissão de execução do `mvnw`, baixar as dependências em uma camada separada (para aproveitar o cache) e então gerar o JAR com `./mvnw package` pulando os testes. A segunda etapa deve partir de `eclipse-temurin:21-jre`, copiar apenas o JAR gerado na primeira etapa com `COPY --from=build`, declarar a porta 8080 e definir o comando inicial do container como `java -jar` do JAR copiado. O objetivo é que a imagem final não contenha Maven, JDK nem código-fonte.',
    starterCode: `# etapa 1: build com o JDK 21
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app

# etapa 2: execucao com apenas o JRE 21
FROM eclipse-temurin:21-jre
WORKDIR /app`,
    criteria: [
      'A primeira etapa usa `FROM eclipse-temurin:21-jdk AS build` e define `WORKDIR /app`',
      'O `mvnw`, a pasta `.mvn` e o `pom.xml` são copiados antes de `src/`, com comando que garante permissão de execução do wrapper',
      'Existe uma camada que baixa as dependências (`dependency:go-offline` ou equivalente) antes de copiar o código-fonte, criando cache entre builds',
      'A segunda etapa usa `FROM eclipse-temurin:21-jre` e não instala Maven nem copia o código-fonte',
      'O JAR da etapa de build é trazido com `COPY --from=build` para o diretório de trabalho da etapa final',
      'A imagem final declara `EXPOSE 8080` e define `ENTRYPOINT` executando `java -jar` com o JAR copiado',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, o Dockerfile de referência. A ordem das cópias é o que garante o cache: enquanto `pom.xml` não mudar, a camada de dependências é reutilizada e apenas as etapas seguintes são reexecutadas.' },
      {
        t: 'code',
        lang: 'dockerfile',
        caption: 'Dockerfile',
        code: `# ---- etapa 1: build com o JDK 21 ----
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app
COPY mvnw .
COPY .mvn .mvn
COPY pom.xml .
RUN chmod +x mvnw
RUN ./mvnw -q -B dependency:go-offline
COPY src src
RUN ./mvnw -q -B -DskipTests package

# ---- etapa 2: execucao com apenas o JRE 21 ----
FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/taskflow-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/app.jar"]`,
      },
      { t: 'p', text: 'Repare nos detalhes que sustentam cada critério: o rótulo `AS build` permite o `COPY --from=build`, o `chmod +x mvnw` evita o erro de permissão em repositórios clonados no Windows, e `-DskipTests` acelera o build da imagem — os testes continuam rodando no seu fluxo local com `./mvnw test` antes do push. Com este arquivo na raiz do projeto, o `docker compose up --build` da aula sobe a API exatamente como você testou.' },
    ],
  },
}
