export default {
  id: 'm7l02',
  moduleId: 'm7',
  number: 2,
  title: 'Volumes e redes no Docker',
  durationMinutes: 36,

  objectives: [
    'Explicar por que o sistema de arquivos padrão de um container é descartável',
    'Criar e reaproveitar volumes nomeados para persistir dados do PostgreSQL',
    'Distinguir volume nomeado de bind mount e indicar o uso de cada um',
    'Criar uma rede definida pelo usuário e conectar containers a ela',
    'Justificar por que `localhost` falha entre containers e o que usar no lugar',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução ao Docker: containers e imagens"',
    'Ter concluído a aula "PostgreSQL: tipos de dados e configuração da conexão" e saber os valores de usuário, senha e banco do application.properties',
    'Criar, parar e remover containers com docker run, docker stop e docker rm',
    'Entender o conceito de porta e a cadeia de conexão JDBC vista no módulo 5',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você viu que remover um container é rápido e indolor — e isso é um problema quando o container guarda o banco de dados da TaskFlow. O sistema de arquivos de um container é **descartável por desenho**: ele existe enquanto o container existe e morre junto com ele. Se o PostgreSQL gravar ali, um `docker rm` apaga o histórico inteiro das suas tarefas.' },
    { t: 'p', text: 'A solução do Docker para isso é o **volume**: uma área de dados gerenciada pelo motor, localizada fora do ciclo de vida do container. O segundo problema aparece quando dois containers precisam conversar — a API e o banco, no nosso caso. Cada container tem rede própria, e é aí que entra a **rede** do Docker, com um detalhe que derruba muita gente: dentro de um container, `localhost` é ele mesmo.' },
    { t: 'p', text: 'Nesta aula você vai ver os dados morrendo na prática, criar e reaproveitar um volume nomeado para o PostgreSQL, montar a primeira rede definida pelo usuário e entender por que a TaskFlow terá que falar com o banco pelo **nome do container**. Também fica de pé a prévia do mapeamento de portas, que a aula 4 desenvolve por completo.' },
    { t: 'note', kind: 'tip', title: 'O que você vai digitar', text: 'Todos os comandos desta aula usam apenas o terminal e a imagem `postgres:17-alpine`, baixada na aula anterior. Se você ainda não baixou, rode `docker pull postgres:17-alpine` antes de começar; os valores de usuário, senha e banco usados aqui (`taskflow`/`taskflow`) podem ser trocados pelos do seu `application.properties`.' },
  ],

  theory: [
    { t: 'h2', text: 'O sistema de arquivos do container é descartável' },
    { t: 'p', text: 'Cada container nasce com uma cópia da imagem mais uma **camada de escrita** própria, descartável, onde valem as alterações feitas em execução. Enquanto o container existe, tudo bem: arquivos criados ali estão lá. No momento do `docker rm`, a camada de escrita é apagada — e ela nunca fez parte da imagem, portada não volta em nenhum pull. O experimento abaixo deixa isso visível sem depender de banco nenhum:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — os dados não sobrevivem ao docker rm',
      code: `docker run --name docs -d alpine sleep 600
docker exec docs sh -c 'echo taskflow > /tmp/nota.txt'
docker exec docs cat /tmp/nota.txt
docker rm -f docs
docker run --name docs2 -d alpine sleep 600
docker exec docs2 cat /tmp/nota.txt
docker rm -f docs2`,
    },
    { t: 'p', text: 'A primeira linha cria um container Alpine que só fica dormindo (`sleep 600`), para podermos mexer nele; a segunda grava um arquivo dentro dele com `docker exec`; a terceira confirma o conteúdo, imprimindo `taskflow`. Depois o `docker rm -f` apaga a instância. Repare no fim: o novo container `docs2` é **a mesma imagem**, mas o `cat` falha dizendo que `/tmp/nota.txt` não existe — o arquivo morreu com o container anterior, não com a imagem. Troque `docs2` por um PostgreSQL e você tem o cenário de risco da TaskFlow: bancos, uploads e logs não podem morar aí.' },
    { t: 'h2', text: 'Volumes nomeados: dados fora do ciclo do container' },
    { t: 'p', text: 'Um **volume** é um diretório gerenciado pelo Docker, criado fora do sistema de arquivos dos containers e montado neles por um caminho. A imagem continua intacta, o container pode ser removido e recriado, e o volume continua lá — é ele quem guarda o estado. O Docker mantém os volumes em uma área própria do host e os nomina para você reutilizá-los sem decorar caminhos.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — criando, listando e inspecionando um volume',
      code: `docker volume create taskflow-pgdata
docker volume ls
docker volume inspect taskflow-pgdata`,
    },
    { t: 'p', text: '`docker volume create` registra o volume com o nome `taskflow-pgdata` (criar antes é opcional: o próprio `docker run -v` cria volumes que ainda não existem). O `docker volume ls` lista todos, e o `docker volume inspect` devolve JSON com dois detalhes úteis: o driver `local`, indicando que os dados moram na própria máquina, e o **`Mountpoint`**, o caminho real no host onde os arquivos serão gravados — você não precisa digitar esse caminho, basta usar o nome.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — PostgreSQL gravando em um volume nomeado',
      code: `docker run --name taskflow-pg \\
  -e POSTGRES_USER=taskflow \\
  -e POSTGRES_PASSWORD=taskflow \\
  -e POSTGRES_DB=taskflow \\
  -v taskflow-pgdata:/var/lib/postgresql/data \\
  -d postgres:17-alpine`,
    },
    { t: 'p', text: 'A linha com `-v taskflow-pgdata:/var/lib/postgresql/data` é o coração da aula: à esquerda dos dois-pontos está o **nome do volume**, à direita o **caminho dentro do container**. `/var/lib/postgresql/data` é o diretório que o PostgreSQL usa como *data directory* dentro da imagem oficial — tudo o que o banco grava (tabelas, WAL, configuração) passa a cair no volume. As três linhas `-e` definem usuário, senha e banco: use os mesmos valores que você configurou no `application.properties` no módulo 5, porque é a credencial que a TaskFlow usará para se conectar.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — teste de persistência: os dados sobrevivem ao docker rm',
      code: `docker exec taskflow-pg psql -U taskflow -d taskflow -c "CREATE TABLE prova (id int PRIMARY KEY);"
docker exec taskflow-pg psql -U taskflow -d taskflow -c "INSERT INTO prova VALUES (1);"
docker stop taskflow-pg
docker rm taskflow-pg
docker run --name taskflow-pg -e POSTGRES_USER=taskflow -e POSTGRES_PASSWORD=taskflow -e POSTGRES_DB=taskflow -v taskflow-pgdata:/var/lib/postgresql/data -d postgres:17-alpine
docker exec taskflow-pg psql -U taskflow -d taskflow -c "SELECT * FROM prova;"`,
    },
    { t: 'p', text: 'Leia a sequência: as duas primeiras linhas criam e populam uma tabela dentro do banco; em seguida o container é **parado e removido** — o gesto que na seção anterior apagava tudo. A quinta linha cria um container novo, do zero, apontando para o **mesmo volume** `taskflow-pgdata`. A última linha consulta a tabela `prova` e devolve a linha com o id `1`: os dados atravessaram a morte do container. Detalhe prático: logo após o `run`, o `psql` pode reclamar que o servidor ainda não está aceitando conexões, porque o PostgreSQL demora um par de segundos para iniciar — espere e execute a consulta de novo.' },
    { t: 'note', kind: 'tip', title: 'Bind mount: a outra metade da história', text: 'O `-v` também aceita um caminho do host à esquerda, por exemplo `-v C:/dev/taskflow:/app`: é um **bind mount**, que liga uma pasta sua ao container em tempo real. É o formato ideal para desenvolvimento, quando você quer editar código sem reconstruir a imagem; o **volume nomeado** é o formato para dados que o container produz, como o diretório do PostgreSQL. Confirme sempre qual dos lados é um caminho.' },
    { t: 'h2', text: 'Redes: por que `localhost` falha entre containers' },
    { t: 'p', text: 'Ao ser criado, todo container recebe uma rede isolada — inclusive a sua própria pilha de rede, com IP e interfaces próprias. Por isso, dentro de um container, `localhost` significa **ele mesmo**: se a TaskFlow rodar em um container e procurar o banco em `localhost:5432`, ela está procurando dentro do próprio container da API, onde não há PostgreSQL nenhum. Para dois containers conversarem, eles precisam estar na **mesma rede** do Docker; e nas redes criadas pelo usuário o Docker ainda mantém um **DNS interno** que resolve o nome do container, eliminando a necessidade de copiar IPs.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — rede própria e o banco conectado a ela',
      code: `docker network create taskflow-net
docker run --name taskflow-pg --network taskflow-net \\
  -e POSTGRES_USER=taskflow -e POSTGRES_PASSWORD=taskflow -e POSTGRES_DB=taskflow \\
  -v taskflow-pgdata:/var/lib/postgresql/data \\
  -d postgres:17-alpine
docker network inspect taskflow-net`,
    },
    { t: 'p', text: 'O `docker network create taskflow-net` cria a rede **definida pelo usuário** (as redes padrão, como a `bridge`, não fazem isso). A flag `--network taskflow-net` no `docker run` conecta o banco a ela no momento da criação. O `docker network inspect taskflow-net` mostra, na seção `Containers`, o nome `taskflow-pg` com o IP atribuído — esse IP pode mudar a cada recriação, e é justamente por isso que o Docker oferece resolução por nome.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — um container falando com outro pelo nome',
      code: `docker run --rm --network taskflow-net postgres:17-alpine \\
  psql -h taskflow-pg -U taskflow -d taskflow -c "SELECT 1;"`,
    },
    { t: 'p', text: 'Este comando sobre um container **descartável** (`--rm`, apagado ao terminar) que usa a imagem do PostgreSQL apenas como cliente `psql`, conectando-se em `-h taskflow-pg` — o **nome do container** na rede `taskflow-net`, resolvido pelo DNS do Docker. A resposta é uma tabela com o valor `1`, prova de que dois containers conversaram sem IP fixo. Agora o teste mental: troque `-h taskflow-pg` por `-h localhost` e o `psql` passará a procurar o servidor dentro do próprio container do cliente, e falhará com a mensagem de que o host não pôde ser traduzido ou que a conexão foi recusada. Na rede `bridge` padrão, o Docker nem oferece resolução de nomes entre containers — por isso a rede própria não é opcional neste cenário.' },
    { t: 'note', kind: 'warn', title: 'O localhost que derruba a primeira API containerizada', text: 'Quando a TaskFlow estiver em um container, a propriedade `spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow` deixará de funcionar: `localhost` ali dentro é a própria API. O banco terá que ser chamado pelo nome do container (`taskflow-pg`) na mesma rede. A aula 6 trata das variáveis de ambiente e a aula 7 monta a ligação completa na Compose — guarde o nome, ele vai voltar.' },
    { t: 'h2', text: 'Publicando portas: a ligação com o mundo de fora' },
    { t: 'p', text: 'A rede resolve a conversa **entre** containers, mas o seu navegador e o seu cliente JDBC rodam **fora** do Docker. Para isso existe o mapeamento de portas: a flag `-p`, escrita como `-p host:container`, publica a porta do container na rede da sua máquina. Em `-p 5432:5432`, o PostgreSQL escuta na porta 5432 dentro do container e você alcança esse serviço em `localhost:5432` no host — exatamente o endereço que já está no `application.properties` da TaskFlow. O caminho inverso também é possível (`-p 15432:5432`), quando você quer expor o banco em outra porta para não conflitar com um PostgreSQL instalado na máquina. A aula 4 dedica uma seção inteira a esse assunto, junto com logs e inspeção de containers em execução.' },
    { t: 'h2', text: 'O que isso muda na TaskFlow' },
    { t: 'ul', items: [
      'Os dados do PostgreSQL passam a morar no volume `taskflow-pgdata`: **`docker rm` deixa de ser perigoso** e a tabela `prova` sobrevive a recriações.',
      'As credenciais entram por `-e` no momento do `docker run`, no mesmo formato de variável de ambiente que o Docker Compose usará a partir da aula 5.',
      'A rede `taskflow-net` permite que a API chame o banco pelo **nome** `taskflow-pg`, em vez de depender de `localhost` ou de IP copiado à mão.',
      'Bind mounts (`-v caminho-da-maquina:/app`) ficam disponíveis para você editar código sem reconstruir a imagem durante o desenvolvimento.',
      'O mapeamento de portas com `-p` é a peça que falta para o host alcançar os serviços — assunto da aula 4, que também traz logs e exec.',
    ] },
  ],

  commonMistakes: [
    { title: 'Gravar os dados do banco dentro do container', text: 'O diretório de dados do PostgreSQL é **efêmero** por padrão: sem o `-v`, tudo o que o banco grava vive na camada de escrita e morre no `docker rm`. O sintoma clássico é a TaskFlow funcionando até alguém "limpar" os containers e todas as tarefas sumirem. Configure o volume no primeiro `docker run` do banco, não depois do primeiro dado perdido.' },
    { title: 'Usar `localhost` para um container falar com outro', text: 'Dentro de um container, `localhost` aponta para o próprio container, que tem pilha de rede isolada. A string `jdbc:postgresql://localhost:5432/taskflow` na API containerizada falha com erro de conexão recusada. O correto é usar o **nome do container** (`taskflow-pg`) na mesma rede, resolvido pelo DNS do Docker.' },
    { title: 'Achar que a rede padrão já resolve nomes entre containers', text: 'A `bridge` padrão isola os containers e **não** oferece resolução de nome automática entre eles; isso só acontece nas redes criadas com `docker network create`. Se os comandos falham com "could not translate host name", a primeira suspeita é a rede, não a aplicação.' },
    { title: 'Confundir bind mount com volume nomeado', text: 'Os dois usam `-v`, mas têm destinos diferentes: volume nomeado (`-v taskflow-pgdata:/var/lib/postgresql/data`) é gerenciado pelo Docker e serve para **dados produzidos pelo container**; bind mount (`-v C:/dev/taskflow:/app`) liga uma pasta sua e serve para **código em edição**. Escrever o caminho do lado errado costuma terminar em erro de permissão ou em dados gravados onde ninguém procura.' },
    { title: 'Criar um volume novo a cada execução', text: 'Se a cada tentativa você digitar um nome diferente (`taskflow-pgdata2`, `pgdata-teste`), cada `docker run` cria um banco zerado e você acha que o volume "não funciona". Mantenha o **mesmo nome** em todas as execuções: é o nome que garante a continuidade dos dados entre containers diferentes.' },
  ],

  bestPractices: [
    { title: 'Nomeie volumes e redes com o nome do projeto', text: 'Padronize `taskflow-pgdata` e `taskflow-net` em todos os comandos e documentos do projeto. Nomes consistentes permitem identificar de quem é cada recurso com `docker volume ls` e `docker network ls`, mesmo com vários projetos na mesma máquina.' },
    { title: 'Crie a rede antes de subir os containers que vão se falar', text: 'O `docker network create` é idempotente e barato: rode-o no início do fluxo e conecte cada container com `--network` no próprio `docker run`. Depois, use `docker network inspect` para conferir quem está ligado a quê antes de investigar falhas de conexão.' },
    { title: 'Teste a persistência logo após configurar o volume', text: 'Crie uma tabela, pare e recrie o container, consulte de novo — como no exemplo desta aula. Esse teste de dois minutos evita descobrir o volume mal montado apenas na primeira vez que alguém realmente precisa dos dados.' },
    { title: 'Passe credenciais por variáveis de ambiente, não por imagem', text: 'Os valores de `POSTGRES_USER`, `POSTGRES_PASSWORD` e `POSTGRES_DB` entram no `docker run` por `-e`, nunca embutidos em uma imagem própria. Assim a mesma imagem serve para desenvolvimento, testes e produção, mudando apenas a configuração — e é exatamente o formato que o Compose usará na aula 5.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O sistema de arquivos de um container é **descartável**: a camada de escrita morre no `docker rm` e nunca fez parte da imagem.',
      '**Volume nomeado** é uma área de dados gerenciada pelo Docker, fora do ciclo do container — é lá que o PostgreSQL precisa gravar.',
      'O `-v` escreve `nome-do-volume:caminho-no-container`; para o PostgreSQL oficial, o caminho é `/var/lib/postgresql/data`.',
      'Bind mount (`-v caminho-da-maquina:/app`) liga uma pasta do host ao container: ideal para editar código no desenvolvimento.',
      'Cada container tem rede própria: dentro dele, `localhost` é ele mesmo, por isso a API não encontra o banco por `localhost`.',
      'Redes definidas pelo usuário (`docker network create` + `--network`) resolvem containers pelo **nome** via DNS interno — a `bridge` padrão não faz isso.',
      'O mapeamento `-p host:container` publica serviços do Docker na sua máquina; o assunto completo é da aula 4.',
      'Credenciais entram por `-e` e podem ser as mesmas do `application.properties` da TaskFlow.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com volume e rede resolvidos, falta a receita que produz a imagem da API: na aula seguinte você escreve o Dockerfile multi-stage da TaskFlow, com um estágio de build usando Maven e um estágio de execução enxuto, apenas com o JRE.' },
  ],

  exercises: [
    {
      id: 'm7l02e1',
      type: 'mc',
      question: 'Você criou um arquivo dentro de um container e executou `docker rm` nesse container. O que aconteceu com o arquivo?',
      options: [
        'Ele foi convertido automaticamente em uma nova imagem',
        'Ele foi apagado junto com a camada de escrita do container',
        'Ele foi enviado para o Docker Hub',
        'Ele continua em um volume até você criar um volume com o mesmo nome',
      ],
      answer: 1,
      explanation: 'O arquivo viveu na **camada de escrita**, que existe apenas enquanto o container existe e é removida no `docker rm`. Ele não vira imagem (isso exigiria `docker commit`) nem vai para o Hub, que só recebe imagens com `docker push`. E nada é salvo em volume por conta própria: sem o `-v` no `docker run`, não há para onde o arquivo ser preservado — por isso a alternativa 4 descreve um comportamento que não existe.',
    },
    {
      id: 'm7l02e2',
      type: 'code',
      question: 'Um colega rodou o comando abaixo para o PostgreSQL da TaskFlow e quer garantir que os dados sobrevivam a um `docker rm` futuro. O que falta no comando?',
      code: 'docker run --name taskflow-pg -e POSTGRES_PASSWORD=taskflow -d postgres:17-alpine',
      lang: 'bash',
      options: [
        'A flag -p 5432:5432, para publicar a porta no host',
        'O par -v taskflow-pgdata:/var/lib/postgresql/data, que grava o data directory em um volume nomeado',
        'A flag --network taskflow-net, porque sem rede o volume não funciona',
        'A tag latest da imagem, já que a variante alpine não aceita volumes',
      ],
      answer: 1,
      explanation: 'O diretório `/var/lib/postgresql/data` é onde o PostgreSQL grava tudo; **sem `-v`**, esse caminho fica na camada de escrita do container e morre com ele. Com `-v taskflow-pgdata:/var/lib/postgresql/data`, os arquivos caem no volume e atravessam recriações. A porta (`-p`) e a rede (`--network`) são importantes em outros pontos do fluxo, mas não preservam dados — e a variante `alpine` aceita volumes normalmente, o que derruba a alternativa 4.',
    },
    {
      id: 'm7l02e3',
      type: 'tf',
      question: 'Dois containers conectados à rede padrão (bridge) do Docker já conseguem se resolver pelo nome automaticamente, sem precisar criar uma rede própria.',
      answer: false,
      explanation: 'A resolução de nomes pelo DNS interno do Docker é característica das **redes definidas pelo usuário** (`docker network create` + `--network`). Na `bridge` padrão os containers se enxergam por IP, mas não recebem registro de nome para um ao outro — por isso o padrão do curso é criar a `taskflow-net`. Sem isso, comandos como `psql -h taskflow-pg` falham com mensagem de host não traduzido.',
    },
    {
      id: 'm7l02e4',
      type: 'short',
      question: 'Explique por que a TaskFlow, rodando em um container, não encontra o PostgreSQL usando `localhost` como host na URL JDBC.',
      keywords: [
        ['localhost', 'proprio container', 'mesmo container', 'dentro dele'],
        ['rede', 'pilha de rede', 'isola', 'network'],
        ['nome', 'dns', 'rede definida', 'taskflow-pg'],
      ],
      answerText: 'Porque localhost dentro do container aponta para o próprio container, que tem pilha de rede isolada; para falar com o banco é preciso estar na mesma rede definida e usar o nome do container, resolvido pelo DNS do Docker.',
      explanation: 'Cada container nasce com sua própria pilha de rede, então `localhost:5432` procura o serviço **dentro** da API, onde não há PostgreSQL. A URL correta usa o nome `taskflow-pg` na rede `taskflow-net` — o DNS do Docker resolve esse nome para o IP atual do banco, que muda a cada recriação do container.',
    },
    {
      id: 'm7l02e5',
      type: 'mc',
      question: 'Para que um container da API resolva pelo nome o container `taskflow-pg` na rede `taskflow-net`, qual condição é obrigatória?',
      options: [
        'Ambos terem portas publicadas com a flag -p',
        'Ambos estarem conectados à mesma rede com --network taskflow-net',
        'Ambos rodarem exatamente a mesma imagem',
        'Ambos usarem o mesmo volume nomeado',
      ],
      answer: 1,
      explanation: 'A resolução de nome acontece **dentro de uma rede**: se os dois containers estão ligados à `taskflow-net`, o DNS interno do Docker entrega o IP um para o outro a partir do nome. Publicar portas (`-p`) serve para o mundo de fora, não entre containers; rodar a mesma imagem ou dividir volume não tem relação com rede — nenhuma dessas condições cria o registro de nome.',
    },
  ],

  challenge: {
    id: 'm7l02c1',
    title: 'Setup de persistência e rede do PostgreSQL',
    fileName: 'setup-persistencia.sh',
    prompt: 'Escreva um script de shell chamado `setup-persistencia.sh` que deixe o PostgreSQL da TaskFlow pronto para sobreviver a recriações de container. O script deve: (1) criar o volume `taskflow-pgdata` e a rede `taskflow-net`, se ainda não existirem; (2) subir o container `taskflow-pg` a partir de `postgres:17-alpine`, conectado à `taskflow-net`, com usuário, senha e banco `taskflow` e com o volume montado em `/var/lib/postgresql/data`; (3) aguardar o servidor aceitar conexões e criar uma tabela de prova com uma linha; (4) parar e remover o container; (5) recriar o container com os mesmos volume e rede; (6) consultar a tabela de prova para confirmar que a linha continua lá; (7) subir um container efêmero com `--rm` que rode `psql -h taskflow-pg` a partir da rede `taskflow-net`, provando a resolução de nome. Comente cada etapa e deixe o script pronto para ser executado de ponta a ponta por outra pessoa do time.',
    starterCode: `#!/usr/bin/env bash
set -e

# 1. volume e rede (criar somente se nao existirem)

# 2. container taskflow-pg com volume e rede

# 3. aguardar o PostgreSQL e criar a tabela de prova

# 4. parar e remover o container

# 5. recriar o container com os mesmos volume e rede

# 6. consultar a tabela de prova

# 7. testar a resolucao de nome com um container efemero
`,
    criteria: [
      'Cria o volume taskflow-pgdata e a rede taskflow-net de forma idempotente, tolerando a repetição do script',
      'Sobe o taskflow-pg com --network taskflow-net, -v taskflow-pgdata:/var/lib/postgresql/data e as três variáveis POSTGRES_* definidas',
      'Aguarda o servidor de banco estar disponível antes de executar os comandos psql de criação e consulta',
      'Remove o container com docker stop seguido de docker rm e o recria com os mesmos volume e rede antes da segunda consulta',
      'Executa uma consulta psql que prova a persistência (a linha criada antes da remoção aparece depois)',
      'Usa docker run --rm --network taskflow-net com psql -h taskflow-pg para demonstrar a resolução de nome entre containers',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, uma referência de ordem e de flags. O ponto crítico é reaproveitar sempre o **mesmo nome de volume** e a **mesma rede** — se qualquer um mudar, o teste de persistência falha.' },
      {
        t: 'code',
        lang: 'bash',
        caption: 'setup-persistencia.sh',
        code: `#!/usr/bin/env bash
set -e

echo "1. volume e rede"
docker volume create taskflow-pgdata
docker network inspect taskflow-net >/dev/null 2>&1 || docker network create taskflow-net

echo "2. subindo o banco"
docker run --name taskflow-pg --network taskflow-net \\
  -e POSTGRES_USER=taskflow -e POSTGRES_PASSWORD=taskflow -e POSTGRES_DB=taskflow \\
  -v taskflow-pgdata:/var/lib/postgresql/data \\
  -d postgres:17-alpine

echo "3. aguardando o servidor"
until docker exec taskflow-pg psql -U taskflow -d taskflow -c "SELECT 1;" >/dev/null 2>&1; do
  sleep 2
done
docker exec taskflow-pg psql -U taskflow -d taskflow -c "CREATE TABLE prova (id int PRIMARY KEY);"
docker exec taskflow-pg psql -U taskflow -d taskflow -c "INSERT INTO prova VALUES (1);"

echo "4. removendo o container"
docker stop taskflow-pg
docker rm taskflow-pg

echo "5. recriando com o mesmo volume e rede"
docker run --name taskflow-pg --network taskflow-net \\
  -e POSTGRES_USER=taskflow -e POSTGRES_PASSWORD=taskflow -e POSTGRES_DB=taskflow \\
  -v taskflow-pgdata:/var/lib/postgresql/data \\
  -d postgres:17-alpine
until docker exec taskflow-pg psql -U taskflow -d taskflow -c "SELECT 1;" >/dev/null 2>&1; do
  sleep 2
done

echo "6. persistencia"
docker exec taskflow-pg psql -U taskflow -d taskflow -c "SELECT * FROM prova;"

echo "7. resolucao de nome"
docker run --rm --network taskflow-net postgres:17-alpine \\
  psql -h taskflow-pg -U taskflow -d taskflow -c "SELECT 1;"`,
      },
      { t: 'p', text: 'O laço `until ... sleep 2` resolve o detalhe que mais confunde quem está começando: o container nasce antes do banco estar pronto. Sem ele, o `psql` falha por alguns segundos e a pessoa conclui, erradamente, que o volume ou a rede não funcionaram.' },
    ],
  },
}
