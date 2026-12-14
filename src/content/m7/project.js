export default {
  id: 'p7',
  moduleId: 'm7',
  name: 'TaskFlow API em containers com Docker Compose',
  tagline: 'A API e o PostgreSQL rodando juntos em containers, com um comando para subir, ver logs e parar tudo.',
  context:
    'Você tem hoje a TaskFlow API completa: endpoints REST do módulo 4, persistência no PostgreSQL do módulo 5 e autenticação com JWT do módulo 6 — tudo rodando na sua máquina, com JDK e Maven instalados à mão. Este projeto fecha a formação transformando esse código em um artefato reproduzível: uma imagem Docker contendo a aplicação e um Docker Compose que sobe a API e o banco com um único comando, em qualquer máquina que tenha o Docker instalado. Nada do que você construiu muda de comportamento; muda o lugar onde ele roda.',
  objective:
    'Empacotar a TaskFlow API em imagem Docker multi-stage e orquestrar a aplicação e o PostgreSQL com Docker Compose, incluindo volume persistente, healthcheck e configuração por variáveis de ambiente.',
  description: [
    { t: 'p', text: 'O **TaskFlow API em containers** não altera o código das aulas anteriores: ele muda a forma de entregar. Hoje, para rodar sua API em outra máquina, você teria que instalar o JDK, o Maven e o PostgreSQL na versão certa e repetir os passos do README — com margem para erro em cada um deles. Com Docker, o build da aplicação vira uma imagem versionada e o ambiente inteiro (banco, rede, volumes e variáveis) passa a ser descrito em arquivos do repositório: `Dockerfile` para a imagem e `compose.yaml` para a orquestração.' },
    { t: 'ul', items: [
      '**`Dockerfile` multi-stage**: um primeiro estágio compila com o Maven wrapper (`./mvnw package`) sobre `eclipse-temurin:21-jdk` e um segundo estágio roda o JAR com `eclipse-temurin:21-jre`, sem levar código-fonte nem ferramentas de build.',
      '**`compose.yaml`**: define o serviço `db` (`postgres:17-alpine` com volume e healthcheck) e o serviço `app` (imagem construída a partir do `Dockerfile`, porta `8080:8080`).',
      '**Persistência**: o volume nomeado `pgdata` mantém os dados do banco mesmo depois que os containers são removidos.',
      '**Configuração por ambiente**: URL do banco, credenciais e `JWT_SECRET` chegam por variáveis de ambiente — nada disso é gravado na imagem nem no repositório.',
      '**Ciclo de operação**: `docker compose up --build` para subir, `docker compose logs -f` para observar e `docker compose down` para parar limpo.',
    ] },
    { t: 'code', lang: 'plaintext', caption: 'Terminal — ciclo completo: subir, testar, parar e subir de novo', code: `# sobe banco e aplicacao, construindo a imagem quando necessario
$ docker compose up --build
 ✔ Network javacademy_default   Created
 ✔ Container taskflow-db        Healthy
 ✔ Container taskflow-app       Started

# a API responde, mas exige token como no modulo 6
$ curl -i localhost:8080/api/tasks
HTTP/1.1 401 Unauthorized

# logs da aplicacao em tempo real (Ctrl+C encerra o acompanhamento, nao o container)
$ docker compose logs -f app
app  | Started TaskFlowApplication in 2.310 seconds

# para tudo e sobe de novo: os dados continuam la
$ docker compose down
 ✔ Container taskflow-app   Removed
 ✔ Container taskflow-db    Removed
 ✔ Network javacademy_default  Removed

$ docker compose up -d
$ curl -i localhost:8080/api/tasks -H "Authorization: Bearer TOKEN_DA_ANA"
HTTP/1.1 200 OK
[{"id":1,"title":"Estudar Docker","status":"PENDENTE","priority":"ALTA"}]` },
    { t: 'p', text: 'O ponto que costuma derrubar quem está começando é o **nome do host**. Dentro da rede criada pelo Compose, cada serviço é alcançável pelo nome dele: a aplicação conecta em `db`, não em `localhost`. Escrever `localhost` dentro do container da aplicação significa "eu mesmo", e o PostgreSQL não está ali — ele é outro container. Por isso `SPRING_DATASOURCE_URL` aponta para `jdbc:postgresql://db:5432/taskflow`, enquanto `localhost:8080` continua sendo o caminho certo **do seu computador** para a porta publicada da aplicação. São dois espaços de rede diferentes: o da máquina hospedeira e o dos containers.' },
    { t: 'table', headers: ['Peça', 'O que define', 'Por que existe'], rows: [
      ['`Dockerfile`', 'Como a imagem da aplicação é construída', 'Repetir o mesmo build em qualquer máquina, sem depender do ambiente de quem compila'],
      ['`.dockerignore`', 'O que fica de fora do contexto de build', 'Evitar mandar `target/`, `.git` e `.env` para o daemon Docker a cada build'],
      ['Serviço `db`', 'Imagem `postgres:17-alpine`, volume `pgdata` e healthcheck', 'Banco isolado da máquina e com dados que sobrevivem aos containers'],
      ['Serviço `app`', 'Build a partir do projeto, porta `8080:8080` e dependência do banco saudável', 'Subir a API somente quando o PostgreSQL já aceitar conexões'],
      ['Volume `pgdata`', 'Ponto de montagem `/var/lib/postgresql/data`', 'Guardar o estado do banco fora do ciclo de vida dos containers'],
      ['Variáveis de ambiente', '`SPRING_DATASOURCE_*` e `JWT_SECRET`', 'Separar configuração de código e manter segredos fora da imagem e do Git'],
    ] },
    { t: 'p', text: 'A regra de persistência é direta: `docker compose down` remove containers e rede, mas **não** remove volumes nomeados — por isso os dados continuam no ar. Apenas `docker compose down -v` apaga o volume e, com ele, o banco. Já a regra de configuração vale para todos os ambientes: o `application.properties` continua no repositório, mas sem valores secretos; quem executa decide os valores. Um segredo escrito dentro da imagem acompanha a imagem para sempre — quem tiver acesso ao repositório da imagem tem o segredo.' },
    { t: 'note', kind: 'warn', title: 'Segredos ficam fora do Git', text: 'Crie o arquivo `.env` na raiz com as variáveis necessárias (comece por `JWT_SECRET` com pelo menos 32 caracteres) e coloque-o no `.gitignore`. Versione apenas um `.env.example`, com os nomes das variáveis e nenhum valor. O Compose lê o `.env` automaticamente para interpolar o `compose.yaml`.' },
  ],
  functionalRequirements: [
    'O comando `docker compose up --build` a partir da raiz do projeto constrói a imagem da API e sobe juntos a aplicação e o PostgreSQL, sem nenhum comando adicional',
    'A API responder em `localhost:8080/api/tasks`, exigindo JWT exatamente como nos endpoints privados do módulo 6',
    'O serviço `db` usar a imagem `postgres:17-alpine`, com o volume nomeado `pgdata` montado em `/var/lib/postgresql/data` e healthcheck baseado em `pg_isready`',
    'O serviço `app` iniciar somente depois do banco estar saudável, por meio de `depends_on` com `condition: service_healthy`',
    'As configurações de banco e de segurança chegarem por variáveis de ambiente: `SPRING_DATASOURCE_URL` com o hostname `db`, credenciais e `JWT_SECRET`',
    'Os dados criados sobreviverem a `docker compose down` seguido de um novo `docker compose up -d`, sem perda de tarefas ou de usuários',
    '`docker compose logs -f` exibir os logs da aplicação e do banco em tempo real, e `docker compose down` parar tudo limpo, sem containers órfãos',
    'A imagem final conter apenas o JRE e o JAR: sem código-fonte, sem Maven e sem segredos embutidos',
  ],
  technicalRequirements: [
    'Dockerfile multi-stage: estágio de build em `eclipse-temurin:21-jdk` executando `./mvnw package` e estágio final em `eclipse-temurin:21-jre` executando `java -jar`',
    '`.dockerignore` listando `target/`, `.git`, `.env` e demais arquivos que não precisam entrar no contexto de build',
    'compose.yaml no formato do Compose v2, sem chave `version:`, com os serviços `db` e `app` na mesma rede padrão',
    'Volume nomeado `pgdata` para persistência e healthcheck do banco com `pg_isready`, além de `depends_on` com `condition: service_healthy` na aplicação',
    'Mapeamento `8080:8080` na aplicação e `SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/taskflow` apontando para o hostname do serviço do banco',
    'Configuração da aplicação sem valores fixos: o `application.properties` usa placeholders de variável de ambiente e é sobrescrito pelo ambiente do Compose',
    'Domínio dos comandos do ciclo de vida: `docker compose up --build`, `logs -f`, `ps`, `down` e `down -v`',
  ],
  businessRules: [
    'Dentro da rede do Compose o hostname de um serviço é o nome dele: a aplicação conecta em `db`, e `localhost` dentro do container da aplicação aponta para a própria aplicação',
    'O volume `pgdata` mantém o banco após `docker compose down`; apenas `docker compose down -v` remove o volume e apaga os dados',
    'Nenhum segredo vai para a imagem nem para o repositório: `JWT_SECRET` e credenciais saem do ambiente (arquivo `.env` ignorado pelo Git ou variáveis do shell)',
    'O banco precisa estar saudável antes de a API iniciar, senão o JPA falha na subida da aplicação',
    'O mesmo `docker compose up --build` deve funcionar em qualquer máquina com Docker, sem instalar JDK nem Maven na máquina que executa',
    'A imagem final deve ficar enxuta: código-fonte e ferramentas de build existem apenas no estágio intermediário do Dockerfile',
  ],
  suggestedStructure: {
    lang: 'plaintext',
    code: `taskflow-api/
├── Dockerfile                     # multi-stage: jdk compila, jre roda
├── .dockerignore                  # target/, .git e .env fora do contexto
├── compose.yaml                   # servicos db + app, volume e healthcheck
├── .env.example                   # modelo sem valores: JWT_SECRET=
├── pom.xml
├── mvnw / mvnw.cmd                # Maven wrapper usado dentro da imagem
├── src/main/java/com/javacademy/taskflow/   # aplicacao completa dos modulos 4 a 6
├── src/main/resources/
│   └── application.properties     # le variaveis de ambiente
├── .gitignore                     # inclui .env
└── README.md                      # comandos: up, logs, down e teste com curl`,
  },
  steps: [
    'Feche o ciclo do módulo 6 localmente: rode `./mvnw package` e confira que o JAR gerado em `target/` sobe com `java -jar` — esse é exatamente o artefato que a imagem vai conter',
    'Escreva o `.dockerignore` (`target/`, `.git`, `.env`, `README.md`) e perceba o efeito no tamanho do contexto de build antes de escrever o Dockerfile',
    'Monte o estágio de build do Dockerfile a partir de `eclipse-temurin:21-jdk`: copie `mvnw` e `pom.xml` primeiro, resolva as dependências em uma camada própria e só depois copie `src/`, para o cache do Docker não rebaixar a cada mudança de código',
    'Adicione o estágio final em `eclipse-temurin:21-jre` com `COPY` do JAR, `EXPOSE 8080` e `ENTRYPOINT java -jar`; valide a imagem isoladamente com `docker build` e `docker run` antes de seguir',
    'Escreva o `compose.yaml` com o serviço `db` (imagem `postgres:17-alpine`, volume `pgdata` e healthcheck com `pg_isready`) e confirme que `docker compose up db` deixa o banco saudável',
    'Acrescente o serviço `app` com `build: .`, porta `8080:8080`, `depends_on` com `condition: service_healthy` e as variáveis `SPRING_DATASOURCE_URL`, credenciais e `JWT_SECRET`',
    'Confirme que o `application.properties` não precisa mudar: os placeholders locais continuam valendo e o ambiente do Compose sobrescreve as propriedades de banco por variável de ambiente',
    'Suba com `docker compose up --build`, faça o fluxo completo de registro, login e tarefas, valide a persistência com `down` e novo `up -d`, e documente o ciclo no `README.md`',
  ],
  evaluationCriteria: [
    { criterion: 'Dockerfile multi-stage correto: build com Maven wrapper e runtime somente com JRE e JAR', weight: 25 },
    { criterion: 'compose.yaml com serviços db e app, healthcheck, depends_on service_healthy e volume nomeado', weight: 25 },
    { criterion: 'Configuração por variáveis de ambiente, com hostname db correto e nenhum segredo no repositório', weight: 20 },
    { criterion: 'Persistência e ciclo de vida: dados sobrevivem ao down e logs e down funcionam como documentado', weight: 15 },
    { criterion: 'Documentação e organização: .dockerignore, .env.example e README com os comandos do ciclo', weight: 15 },
  ],
  checklist: [
    'O `docker compose up --build` a partir da raiz sobe banco e aplicação sem nenhum comando adicional',
    'O log mostra o banco saudável antes de a API iniciar (dependência com `condition: service_healthy`)',
    'O `curl localhost:8080/api/tasks` sem token responde 401, provando que a API segue atrás do mesmo filtro do módulo 6',
    'Registro, login e criação de tarefa funcionam pela API publicada na porta 8080',
    'O `application.properties` versionado não contém URL, usuário, senha ou segredo fixos',
    'O repositório contém apenas `.env.example` com nomes de variáveis e nenhum valor, e o `.env` real está no `.gitignore`',
    'O `docker compose down` para os dois containers e a rede sem erro e sem deixar container órfão no `docker compose ps`',
    'Após `down` e novo `up -d`, as tarefas e usuários criados continuam lá (volume `pgdata`)',
    'O README aponta `docker compose down -v` como a única forma de apagar os dados',
    'A imagem final não contém código-fonte nem Maven: o estágio de build não aparece na imagem entregue',
    'O `.dockerignore` impede `target/`, `.git` e `.env` de entrarem no contexto de build',
  ],
  extraChallenges: [
    'Backup automático: script que executa `pg_dump` antes do `docker compose down` e restaura o arquivo no próximo `up`',
    'Build multi-arquitetura: usar `docker buildx` para gerar imagens `linux/amd64` e `linux/arm64` a partir do mesmo Dockerfile',
    'Imagem ainda menor: trocar o estágio final por `eclipse-temurin:21-alpine` e comparar o tamanho das duas imagens',
    'Automação do empacotamento: script bash que sobe o compose, roda os testes de integração da API e derruba tudo ao final',
    'Publicação em servidor: registrar a imagem em um registry (Docker Hub ou GHCR) e subir o mesmo `compose.yaml` em uma máquina remota',
  ],
  hints: [
    'Valide cada peça isoladamente: primeiro o JAR na sua máquina, depois a imagem com `docker run`, e só então o compose — assim você sabe em qual camada está o problema',
    'No Dockerfile, copie `pom.xml` e `mvnw` antes de `src/` e resolva as dependências em uma camada própria: qualquer mudança no código não deve invalidar o cache das dependências',
    'Dentro do Compose o hostname é o nome do serviço: `jdbc:postgresql://db:5432/taskflow` — com `localhost` ali, a aplicação procura o banco dentro do próprio container dela',
    'O healthcheck do banco combinado com `depends_on` e `condition: service_healthy` evita a corrida em que a API sobe antes do PostgreSQL aceitar conexões',
    'Passe o `JWT_SECRET` pelo ambiente (arquivo `.env` ignorado pelo Git ou variável exportada no shell) e mantenha no `compose.yaml` apenas a referência `${JWT_SECRET}`: segredo escrito no repositório é vazamento garantido',
  ],
  solution: [
    { t: 'p', text: 'Abaixo, a solução de referência do empacotamento, na ordem em que os arquivos são usados: o Dockerfile constrói a imagem, o `.dockerignore` enxuga o contexto, o `compose.yaml` orquestra os dois serviços e o ambiente entrega a configuração. O código da aplicação continua sendo o do módulo 6 — nenhum arquivo Java é alterado neste projeto.' },
    { t: 'code', lang: 'dockerfile', caption: 'Dockerfile', code: `# Estagio 1: compilacao com Maven wrapper
FROM eclipse-temurin:21-jdk AS build
WORKDIR /app

COPY mvnw mvnw.cmd ./
COPY pom.xml .
RUN chmod +x mvnw && ./mvnw -q dependency:go-offline

COPY src ./src
RUN ./mvnw package -DskipTests

# Estagio 2: runtime enxuto, sem fonte e sem Maven
FROM eclipse-temurin:21-jre
WORKDIR /app

COPY --from=build /app/target/taskflow-0.0.1-SNAPSHOT.jar app.jar

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]` },
    { t: 'p', text: 'O `AS build` nomeia o primeiro estágio para que o `COPY --from=build` copie dele apenas o que interessa: o JAR. A ordem dos `COPY` do estágio de compilação é deliberada — `mvnw` e `pom.xml` antes de `src/` — porque o Docker guarda cada camada em cache: mudar uma classe Java só reexecuta a partir de `COPY src`, mantendo a camada de dependências (`dependency:go-offline`) intacta. O `RUN chmod +x mvnw` garante o bit de execução mesmo quando o repositório foi clonado no Windows. No estágio final, a base é `eclipse-temurin:21-jre` (não o JDK): compilar exige JDK, rodar não — e é assim que a imagem entregue fica sem compilador, sem Maven e sem código-fonte.' },
    { t: 'code', lang: 'plaintext', caption: '.dockerignore', code: `target/
.git/
.gitignore
.env
.env.example
compose.yaml
README.md
.idea/
.vscode/
*.iml` },
    { t: 'code', lang: 'yaml', caption: 'compose.yaml', code: `services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_DB: taskflow
      POSTGRES_USER: taskflow
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:-taskflow}
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U taskflow -d taskflow"]
      interval: 5s
      timeout: 5s
      retries: 10

  app:
    build: .
    ports:
      - "8080:8080"
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow
      SPRING_DATASOURCE_USERNAME: taskflow
      SPRING_DATASOURCE_PASSWORD: \${POSTGRES_PASSWORD:-taskflow}
      JWT_SECRET: \${JWT_SECRET}
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:` },
    { t: 'p', text: 'Lendo o arquivo de cima para baixo: o serviço `db` usa a imagem oficial em base Alpine, cria o banco `taskflow` e monta o volume `pgdata` no diretório de dados do PostgreSQL — dado fora do container é dado que sobrevive ao container. O healthcheck faz o Docker perguntar ao `pg_isready` a cada 5 segundos; enquanto a resposta não for positiva, o container do banco não é considerado saudável. Em `app`, `build: .` manda o Docker usar o `Dockerfile` da pasta atual, a chave `ports` publica a porta do container na máquina (`8080:8080`) e `depends_on` com `condition: service_healthy` segura a subida da aplicação até o banco estar pronto. As variáveis em `environment` são o contrato de configuração: o Compose interpola `${JWT_SECRET}` e `${POSTGRES_PASSWORD:-taskflow}` — o primeiro vem do `.env`, o segundo tem valor padrão local e pode ser sobrescrito.' },
    { t: 'code', lang: 'properties', caption: 'application.properties (o mesmo do módulo 6, sem alterações)', code: `spring.application.name=taskflow-api

# Banco local: em producao o ambiente do Compose sobrescreve estes valores
spring.datasource.url=\${DB_URL:jdbc:postgresql://localhost:5432/taskflow}
spring.datasource.username=\${DB_USER:taskflow}
spring.datasource.password=\${DB_PASSWORD:taskflow}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false

# Segredo lido do ambiente: no compose ele vem da variavel JWT_SECRET
taskflow.jwt.secret=\${JWT_SECRET}
taskflow.jwt.expiration-minutes=60` },
    { t: 'p', text: 'A força desse arquivo é justamente não ter mudado. Rodando fora do Docker, os valores padrão dos placeholders apontam para o PostgreSQL da sua máquina. Dentro do Compose, a variável `SPRING_DATASOURCE_URL` tem precedência maior que o arquivo de propriedades — o mecanismo de vinculação relaxada do Spring mapeia `SPRING_DATASOURCE_URL` para `spring.datasource.url` — e a URL passa a apontar para o hostname `db`. Ou seja: o container recebe a configuração por variável de ambiente, e o repositório continua sem endereço, senha ou segredo fixo.' },
    { t: 'code', lang: 'bash', caption: 'Terminal — ciclo de operação do projeto', code: `# constroi a imagem e sobe banco e aplicacao
docker compose up --build

# em outro terminal: acompanha os logs em tempo real
docker compose logs -f

# testa a API publicada na porta 8080
curl -i localhost:8080/api/tasks
curl -i -X POST localhost:8080/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Ana","email":"ana@exemplo.com","password":"segredo123"}'

# para tudo: os dados permanecem no volume pgdata
docker compose down

# sobe de novo e confirma que cadastro e tarefas continuam la
docker compose up -d
curl -i -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' -d '{"email":"ana@exemplo.com","password":"segredo123"}'

# estado atual: containers, portas e imagens
docker compose ps
docker images

# apaga os dados de proposito: o unico caminho que remove o volume
docker compose down -v` },
    { t: 'p', text: 'Rode a bateria na ordem acima uma vez inteira. Se o `up --build` falhar no meio, comece pela camada que parou: erro de compilação é do estágio `build` do Dockerfile; erro de conexão com o banco é de configuração ou de healthcheck; e porta ocupada é do mapeamento `8080:8080`. Depois do `down -v`, repita o `up` e veja o cadastro sumir — é a prova de que o volume era o responsável pela persistência, e não o container.' },
    { t: 'p', text: 'Este é o projeto final da formação. Ele reempacota tudo o que você construiu — a API REST do módulo 4, o PostgreSQL do módulo 5 e o JWT do módulo 6 — e fecha o percurso que começou na lógica de programação do módulo 1. Não há código novo de negócio aqui: o que este projeto entrega é a garantia de que o seu código roda igual em qualquer máquina com Docker, com o ambiente descrito em arquivos que qualquer colega clona e executa.' },
    { t: 'ul', items: [
      '**m1 e m2**: lógica, métodos e desenho em classes — a base que sustenta cada serviço deste projeto.',
      '**m3**: collections, lambdas e testes — o que você usa para conferir o comportamento da API antes de empacotar.',
      '**m4**: a API REST com Spring Boot e os endpoints `/api/tasks` que agora respondem dentro do container.',
      '**m5**: persistência em PostgreSQL — hoje isolada no volume `pgdata`, atrás do serviço `db`.',
      '**m6**: autenticação e autorização com JWT — hoje exigidas pela API publicada na porta 8080, com `JWT_SECRET` vindo do ambiente.',
      '**m7**: containers, imagens e compose — a camada que transforma o seu projeto em ambiente reproduzível.',
      '**O que fica como próximo passo natural**: versionar a imagem em um registry, configurar integração contínua para rodar `docker compose up --build` nos testes e estudar orquestração em escala (Kubernetes) quando a aplicação exigir mais de uma máquina.',
    ] },
  ],
}
