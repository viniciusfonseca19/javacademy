export default {
  id: 'm7l01',
  moduleId: 'm7',
  number: 1,
  title: 'Introdução ao Docker: containers e imagens',
  durationMinutes: 36,

  objectives: [
    'Explicar por que o mesmo programa roda em uma máquina e falha em outra',
    'Diferenciar máquina virtual de container e indicar o papel do kernel compartilhado',
    'Distinguir os conceitos de imagem, container e registro (registry)',
    'Executar os comandos básicos do Docker: run, pull, ps, stop e rm',
    'Reconhecer tags de imagem e o papel do Docker Hub no projeto TaskFlow',
  ],

  prerequisites: [
    'Ter concluído o módulo 6, com a TaskFlow API completa e protegida por JWT',
    'Ter concluído a aula "Persistindo a TaskFlow: evoluindo a API para o PostgreSQL"',
    'Rodar a TaskFlow localmente com ./mvnw spring-boot:run e testar GET /api/tasks',
    'Sentir-se confortável no terminal: digitar comandos no PowerShell ou no prompt de comando',
  ],

  intro: [
    { t: 'p', text: 'Você já deve ter ouvido a frase "funciona na minha máquina". Ela parece piada, mas descreve um problema caro: a sua TaskFlow sobe com `./mvnw spring-boot:run`, responde em `/api/tasks`, e quando alguém clona o mesmo repositório a aplicação falha — porque essa máquina tem Java 17 em vez de 21, não tem o PostgreSQL instalado, ou tem a porta 5432 ocupada por outro serviço.' },
    { t: 'p', text: 'O Docker ataca o problema de um jeito direto: em vez de exigir que cada máquina esteja montada do jeito certo, você **empacota a aplicação junto com tudo o que ela precisa** — runtime, configuração, bibliotecas — e roda esse pacote em qualquer computador que tenha o Docker instalado. Esse pacote em execução é o **container**; a receita que o produz é a **imagem**.' },
    { t: 'p', text: 'Nesta aula você vai separar os três conceitos centrais (imagem, container e registro), entender por que containers pesam muito menos que máquinas virtuais, conhecer o Docker Hub e executar os comandos de primeiro contato: `docker run`, `docker pull`, `docker ps`, `docker stop` e `docker rm`. É a base das três aulas seguintes, nas quais você monta os fundamentos para rodar a TaskFlow API e o PostgreSQL em qualquer máquina.' },
    { t: 'note', kind: 'tip', title: 'Preparando o ambiente', text: 'Instale o Docker Desktop (Windows ou macOS) ou o Docker Engine (Linux) antes de começar, e confirme com `docker version` no terminal: se ele listar a versão do cliente e do servidor, você está pronto para acompanhar os comandos da aula. Sem Docker instalado, leia agora e execute os comandos assim que puder — nenhum deles exige o projeto TaskFlow aberto.' },
  ],

  theory: [
    { t: 'h2', text: 'O problema que os containers resolveram' },
    { t: 'p', text: 'Um programa Java nunca roda sozinho: ele depende de uma versão do JDK, de um Maven, de um banco de dados, de portas livres e de variáveis de ambiente. Quando cada máquina monta essas peças por conta própria, a combinação vira um quebra-cabeça. Em um projeto real há pelo menos três fontes de divergência: o **sistema operacional e as versões de runtime** (Java 21 aqui, Java 17 acolá), os **serviços externos** (PostgreSQL instalado em uma máquina e ausente em outra, porta 5432 já ocupada) e a **configuração** (credenciais, variáveis e caminhos gravados no `application.properties` de forma diferente em cada ambiente).' },
    { t: 'ul', items: [
      '**Sistema e versões**: a imagem do Docker fixa o sistema base e a versão do Java, então não existe "na minha máquina tem Java 21".',
      '**Serviços externos**: o PostgreSQL pode rodar como mais um container, sem instalação manual em cada estação.',
      '**Configuração**: o que é ambiente vai em variáveis e arquivos de configuração, não em passos manuais que ninguém documentou.',
    ] },
    { t: 'h2', text: 'Máquinas virtuais e containers' },
    { t: 'p', text: 'A solução antiga para isolar ambientes era a **máquina virtual**: um hipervisor cria um computador inteiro por cima do hardware, com sistema operacional convidado próprio. Funciona, mas cobra caro — cada VM carrega o próprio kernel, ocupa centenas de megabytes ou gigabytes e demora minutos para ligar. O **container** vai pelo caminho oposto: ele isola um processo no sistema hospedeiro, compartilhando o **mesmo kernel**. Um container Linux usa *namespaces* (para separar rede, sistema de arquivos e processos) e *cgroups* (para limitar CPU e memória), o que explica por que ele liga em segundos e ocupa quase nada além da aplicação. No Windows e no macOS, como o kernel do Docker precisa ser o do Linux, o Docker Desktop mantém uma pequena VM Linux em segundo plano — você não interage com ela, apenas usa o `docker` como ponto de entrada.' },
    { t: 'table', headers: ['Aspecto', 'Máquina virtual', 'Container'], rows: [
      ['Sistema operacional', 'Kernel próprio completo (convidado)', 'Compartilha o kernel do hospedeiro'],
      ['Peso', 'Centenas de MB a GB', 'Apenas a aplicação e suas dependências'],
      ['Ligação', 'Minutos', 'Segundos'],
      ['Isolamento', 'Fortíssimo: hardware simulado', 'Boa, no nível de processo, mas compartilha o kernel'],
      ['Uso típico', 'Rodar outro sistema operacional ou workloads isolados com segurança máxima', 'Empacotar e transportar aplicações com o mesmo comportamento em todo lugar'],
    ] },
    { t: 'h2', text: 'Imagem, container e registro' },
    { t: 'p', text: 'Os três conceitos se confundem no começo, e a ordem lógica ajuda: um **registro** (registry) guarda imagens; uma **imagem** é um modelo somente leitura, empilhada em camadas; um **container** é uma instância em execução criada a partir dessa imagem. A imagem não roda — ela é o molde. O container é o molde com vida: tem processo em execução, sistema de arquivos próprio em escrita e, quando você o remove, a imagem continua intacta.' },
    { t: 'table', headers: ['Conceito', 'Natureza', 'Exemplo no curso'], rows: [
      ['Registro', 'Estoque remoto de imagens', 'Docker Hub, onde fica a imagem `postgres:17-alpine`'],
      ['Imagem', 'Modelo somente leitura, em camadas', '`eclipse-temurin:21-jdk`, `postgres:17-alpine`'],
      ['Container', 'Instância em execução da imagem', 'Um container chamado `taskflow-pg` rodando o PostgreSQL'],
    ] },
    { t: 'h2', text: 'Docker Hub e o primeiro contato com o engine' },
    { t: 'p', text: 'O **Docker Hub** é o registro público padrão do Docker: um armazém na internet onde imagens ficam publicadas para qualquer máquina baixar. Imagens de sistemas e bancos famosos (`postgres`, `openjdk`, `eclipse-temurin`, `hello-world`) têm versões oficiais mantidas por seus próprios projetos; você também pode ter um registro próprio, mas isso só importa quando for publicar imagens da TaskFlow. O comando `docker run` já faz o caminho inteiro: procura a imagem **localmente**, baixa do Hub se faltar, cria o container a partir dela e inicia o processo.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — saída resumida de docker run hello-world',
      code: `$ docker run hello-world
Unable to find image 'hello-world:latest' locally
latest: Pulling from library/hello-world
0e03bdcc26d7: Pull complete
Status: Downloaded newer image for hello-world:latest

Hello from Docker!
This message shows that your installation appears to be working correctly.`,
    },
    { t: 'p', text: 'Leia a saída de cima para baixo: a linha `Unable to find image hello-world:latest locally` confirma que o Docker procurou primeiro na sua máquina; `Pulling from library/hello-world` mostra que ele foi ao Docker Hub buscar a imagem oficial (o prefixo `library/` é implícito nas imagens oficiais); `Pull complete` é uma linha por camada baixada, assunto da seção sobre camadas; e o texto `Hello from Docker!` vem de dentro de um container de verdade que foi criado, executado e encerrado ali na frente.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — baixando a imagem do PostgreSQL e listando imagens',
      code: `docker pull postgres:17-alpine
docker image ls`,
    },
    { t: 'p', text: 'O `docker pull` é opcional — um `docker run` com a mesma tag faria o download automaticamente —, mas deixá-lo explícito ajuda a separar **baixar** de **executar**. Em seguida, `docker image ls` lista o que existe localmente nas colunas `REPOSITORY`, `TAG`, `IMAGE ID` e `SIZE`: você verá `postgres` com a tag `17-alpine`. Durante o pull também aparecem várias linhas `... Pull complete`, uma por camada: imagens não são blocos únicos, são pilhas de camadas, e é isso que torna downloads seguintes rápidos.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — criando um container e listando os containers',
      code: `docker run --name pg-demo -e POSTGRES_PASSWORD=demo -d postgres:17-alpine
docker ps
docker ps -a`,
    },
    { t: 'p', text: 'Na primeira linha, `--name pg-demo` dá um nome ao container (sem ele, o Docker gera um nome aleatório), `-e POSTGRES_PASSWORD=demo` passa uma variável de ambiente — obrigatória na imagem oficial do PostgreSQL — e `-d` deixa o processo rodando **desanexado** do terminal, devolvendo o prompt para você. O `docker ps` lista apenas o que está em execução, com a coluna `STATUS` mostrando algo como `Up 4 seconds`; o `docker ps -a` acrescenta os que já pararam, com `Exited (0) ...` — é o comando que você consulta quando um container "some".' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — parando e removendo um container',
      code: `docker stop pg-demo
docker rm pg-demo
docker ps -a`,
    },
    { t: 'p', text: 'O `docker stop` pede ao processo principal para encerrar (envia um sinal e espera alguns segundos antes de forçar), e o `docker rm` apaga de vez a **instância** — por isso o terceiro comando não mostra mais `pg-demo`. Repare no que **não** aconteceu: a imagem `postgres:17-alpine` continua em `docker image ls`. Remover a imagem seria outro comando, `docker rmi`, e ele é raro no dia a dia porque imagens baixadas de novo ficam em cache.' },
    { t: 'h2', text: 'Camadas: por que imagens são leves de transportar' },
    { t: 'p', text: 'Uma imagem não é um arquivo único: ela é uma **pilha de camadas**, cada uma registrando uma alteração de sistema de arquivos. Quando você baixa `postgres:17-alpine`, o Docker traz a base Alpine, depois os pacotes do PostgreSQL, depois a configuração — e para cada camada mostra `Pull complete`. Se uma camada já existe localmente (porque outra imagem usa a mesma base), ela nem é baixada de novo. Por isso imagens que partilham a mesma base ocupam espaço uma única vez no disco e downloads seguintes são rápidos.' },
    { t: 'ul', items: [
      'Camadas são **somente leitura**: o que muda durante a execução vai para a camada de escrita do container, apagada junto com ele (tema da aula 2).',
      'Imagens com a mesma base **compartilham camadas**, ocupando espaço uma só vez no disco.',
      'O `SIZE` do `docker image ls` é a soma das camadas — daí a diferença entre `postgres:17-alpine` e a variante completa.',
      'Ao recriar uma imagem com poucas mudanças, o Docker reaproveita as camadas que não mudaram: é o **cache de camadas**, usado a fundo na aula do Dockerfile.',
    ] },
    { t: 'h2', text: 'Quando o Docker compensa — e o plano da TaskFlow' },
    { t: 'ul', items: [
      '**Vale muito quando**: você precisa do mesmo comportamento em desenvolvimento, testes e produção; quer testar outra versão de Java ou de PostgreSQL sem desinstalar nada; quer subir serviços sem instalar binários na máquina; ou precisa entregar algo que roda em qualquer computador com Docker.',
      '**Vale menos quando**: o objetivo é aprender sintaxe Java, rodar um script curto ou uma aplicação de desktop que precisa de tela e GPU — nesses casos um processo normal resolve melhor.',
      'O Docker **não substitui o Java nem o Maven**: ele empacota o que você já construiu nos módulos anteriores e garante que o pacote abra igual em qualquer lugar.',
    ] },
    { t: 'p', text: 'No projeto desta formação, o objetivo final é a **TaskFlow API** (Spring Boot 4.1.2 com Java 21) e o **PostgreSQL 17** subindo em qualquer máquina com um único comando, sem pedir a ninguém que instale nada. As três próximas aulas constroem os fundamentos nessa ordem: volumes e redes para persistir e conectar (aula 2), o Dockerfile multi-stage para gerar a imagem da API (aula 3) e a execução com portas, logs e inspeção (aula 4). A partir da aula 5, o Docker Compose passa a ligar tudo de uma vez.' },
  ],

  commonMistakes: [
    { title: 'Tratar imagem e container como sinônimos', text: 'A imagem é o **modelo somente leitura**; o container é a **instância em execução** criada a partir dela. Daí vêm comportamentos que parecem estranhos no começo: você pode remover todos os containers e a imagem continua em `docker image ls`, e pode criar quantos containers quiser a partir da mesma imagem ao mesmo tempo.' },
    { title: 'Achar que `docker rm` apaga os dados ou a imagem', text: 'O `docker rm` apaga apenas a instância. A imagem permanece em cache, e qualquer dado gravado no sistema de arquivos padrão do container se perde junto com ele. Se o container guarda um banco de dados, você precisa de um **volume** desde o primeiro `docker run` — é exatamente o que a aula 2 resolve.' },
    { title: 'Concluir que o container sumiu ao ver um `docker ps` vazio', text: 'O `docker ps` mostra só o que está em execução. Um container que encerrou por erro continua existindo e só aparece em `docker ps -a`, com o status `Exited`. Pular essa etapa faz muita gente recriar containers em duplicidade enquanto o diagnóstico do problema original fica escondido.' },
    { title: 'Rodar `postgres:latest` e confiar que sempre será a mesma coisa', text: 'A tag `latest` muda sempre que uma nova imagem é publicada: o que funcionou ontem pode subir outra versão hoje. Em um projeto que precisa ser reproduzível, fixe a versão na tag (`postgres:17-alpine`) — é a diferença entre "roda em qualquer máquina" e "roda em qualquer máquina, até a próxima atualização do Hub".' },
    { title: 'Instalar PostgreSQL e várias versões de Java na máquina para acompanhar o módulo', text: 'Não é preciso. A proposta do Docker é justamente evitar instalar serviços de infraestrutura no sistema hospedeiro: o banco sobe como container e é removido com um comando. Deixe na máquina apenas o que você usa para **desenvolver** o código (JDK, Maven, editor).' },
  ],

  bestPractices: [
    { title: 'Fixe sempre a tag da imagem', text: 'Escreva `postgres:17-alpine` em vez de `postgres` ou `postgres:latest`. Uma tag fixa torna o ambiente reproduzível: a imagem que roda na sua máquina é a mesma que roda na máquina do colega e em produção, sem surpresa de versão.' },
    { title: 'Nomeie os containers desde o `docker run`', text: 'Use `--name taskflow-pg` sempre que criar um container. Sem nome, o Docker gera identificadores aleatórios e todos os comandos seguintes (`docker logs`, `docker exec`, `docker stop`) passam a depender de copiar e colar hashes — nome consistente é o que mantém o fluxo de trabalho legível.' },
    { title: 'Prefira imagens oficiais e variantes menores quando couber', text: 'Imagens oficiais do Hub (`postgres`, `eclipse-temurin`) são mantidas e documentadas; variantes como `17-alpine` reduzem tamanho e superfície de ataque. Quando a variante não tiver o que você precisa, use a padrão e documente a escolha no README do projeto.' },
    { title: 'Confira antes de remover', text: 'Antes de `docker rm` ou `docker rmi`, rode `docker ps -a` e `docker image ls` para ter certeza do que será apagado. Em ambiente de desenvolvimento isso evita perder um container com dados ainda não copiados para um volume.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O Docker resolve o "funciona na minha máquina" ao **empacotar a aplicação com tudo o que ela precisa** e rodar esse pacote igual em qualquer máquina.',
      '**Máquina virtual** tem sistema operacional próprio e pesa muito; **container** isola um processo compartilhando o kernel do hospedeiro, por isso liga em segundos.',
      'Os três conceitos: **registro** (estoque, ex.: Docker Hub), **imagem** (modelo somente leitura em camadas) e **container** (instância em execução da imagem).',
      '`docker run` procura a imagem localmente, baixa do Hub se faltar, cria o container e inicia o processo.',
      '`docker ps` lista containers em execução; `docker ps -a` também mostra os que já pararam, com o status `Exited`.',
      '`docker stop` encerra o processo e `docker rm` apaga a instância — a imagem permanece em `docker image ls`.',
      'Imagens são **pilhas de camadas** compartilhadas: daí o cache, o tamanho menor das variantes Alpine e a rapidez dos pulls seguintes.',
      'Tag fixa (`postgres:17-alpine`) é o que garante que a TaskFlow rode do mesmo jeito na sua máquina, na do colega e em produção.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você descobre o preço de guardar dados dentro de um container — eles são apagados com o `docker rm` — e aprende a resolver isso com volumes nomeados e redes, preparando o PostgreSQL da TaskFlow para sobreviver a reinícios.' },
  ],

  exercises: [
    {
      id: 'm7l01e1',
      type: 'mc',
      question: 'Qual afirmação descreve corretamente a relação entre imagem e container no Docker?',
      options: [
        'São sinônimos: dois nomes para a mesma coisa',
        'A imagem é um modelo somente leitura; o container é uma instância em execução criada a partir dela',
        'O container é criado primeiro e vira imagem assim que é parado',
        'Imagem só existe no registro remoto; localmente só existem containers',
      ],
      answer: 1,
      explanation: 'A **imagem** é o molde empilhado em camadas e somente leitura; o **container** é o molde em uso, com processo em execução e camada de escrita própria. Por isso a opção 1 está errada (peças distintas), a 3 inverte a ordem — parar um container não gera imagem: isso exigiria `docker commit` — e a 4 é falsa porque imagens ficam no cache local, visíveis em `docker image ls`, mesmo sem conexão com o Hub.',
    },
    {
      id: 'm7l01e2',
      type: 'tf',
      question: 'Depois de executar `docker rm taskflow-pg`, é preciso baixar novamente a imagem `postgres:17-alpine` antes de criar outro container com ela.',
      answer: false,
      explanation: 'O `docker rm` apaga apenas a **instância** (o container). A imagem continua gravada no cache local e aparece em `docker image ls`, então um novo `docker run postgres:17-alpine` parte imediatamente dela. Para apagar a imagem seria preciso o comando `docker rmi postgres:17-alpine`, que não foi executado — e mesmo assim o próximo `run` simplesmente baixaria tudo de novo.',
    },
    {
      id: 'm7l01e3',
      type: 'code',
      question: 'Um colega executou os comandos abaixo em ordem. O que o último comando lista?',
      code: `docker pull postgres:17-alpine
docker run --name pg-a -e POSTGRES_PASSWORD=demo -d postgres:17-alpine
docker stop pg-a
docker ps -a`,
      lang: 'bash',
      options: [
        'Somente os containers em execução, todos com status "Up"',
        'Todos os containers já criados, incluindo pg-a com status "Exited"',
        'Somente as imagens locais, já que os containers foram parados',
        'Nada: docker ps -a não lista containers que foram parados',
      ],
      answer: 1,
      explanation: '`docker ps -a` é o "all": ele lista os containers em execução **e** os que pararam. Como o terceiro comando parou `pg-a`, ele aparece na lista com status `Exited (0)` — a alternativa 1 descreve o `docker ps` simples (sem `-a`), a 3 confunde container com imagem, que seria consultada com `docker image ls`, e a 4 nega justamente o comportamento que dá o `-a` ao comando.',
    },
    {
      id: 'm7l01e4',
      type: 'short',
      question: 'Por que, em um projeto que vai para produção, é melhor usar `postgres:17-alpine` do que `postgres:latest`?',
      keywords: [
        ['17', 'versao fixa', 'fixa a versao', 'pin'],
        ['latest', 'muda', 'atualiza', 'movel'],
        ['reprodut', 'previs', 'mesmo comportamento', 'surpresa'],
      ],
      answerText: 'Porque a tag 17-alpine fixa a versão do banco que será usada, enquanto latest muda conforme novas imagens são publicadas, o que quebra a reprodutibilidade do ambiente e pode introduzir mudanças inesperadas em produção.',
      explanation: 'Tag é a "versão" da imagem. Com `postgres:17-alpine`, qualquer máquina baixa exatamente a mesma base — requisito central do Docker: **reprodução do ambiente**. Já `latest` é um apontador móvel: amanhã ele pode apontar para o PostgreSQL 18, e a aplicação que funcionava passaria a falhar sem nenhuma mudança no seu código.',
    },
    {
      id: 'm7l01e5',
      type: 'mc',
      question: 'Em uma máquina que ainda nunca usou Docker, você digita `docker run postgres:17-alpine`. O que acontece?',
      options: [
        'O comando falha: é obrigatório rodar `docker pull` antes de qualquer `docker run`',
        'O Docker baixa a imagem do Hub se ela não existir localmente e cria um container a partir dela',
        'O comando instala o PostgreSQL no sistema operacional da máquina',
        'O comando cria apenas a imagem, sem chegar a criar um container',
      ],
      answer: 1,
      explanation: '`docker run` faz tudo: verifica o cache local, baixa do registro quando falta e só então cria e inicia o container — foi exatamente isso que a saída `Unable to find image ... locally` mostrou no exemplo com `hello-world`. A alternativa 1 erra porque o pull implícito é convenção do próprio `run`; a 3 descreve instalação nativa, que é justamente o que o Docker evita; e a 4 contradiz o nome do comando: ele roda, não apenas baixa.',
    },
  ],

  challenge: {
    id: 'm7l01c1',
    title: 'Script de primeiro contato com o Docker',
    fileName: 'docker-checklist.sh',
    prompt: 'Escreva um script de shell chamado `docker-checklist.sh` que exercite, em ordem, tudo o que esta aula apresentou. O script deve: (1) confirmar que o daemon está acessível com `docker version`; (2) rodar o `hello-world` e deixar a saída visível no terminal; (3) baixar a imagem `postgres:17-alpine`; (4) listar as imagens locais; (5) criar um container chamado `pg-checklist` com a variável `POSTGRES_PASSWORD` definida e rodando em segundo plano; (6) listar os containers em execução; (7) parar e remover `pg-checklist`; (8) listar tudo de novo para provar que a instância saiu e que a imagem permanece. Termine com uma mensagem final dizendo qual comando você usaria para ver um container que já parou. Use comentários numerados explicando cada etapa, para que o arquivo sirva também como referência rápida dos comandos básicos.',
    starterCode: `#!/usr/bin/env bash
set -e

# 1. confirma que o Docker esta acessivel

# 2. roda o hello-world

# 3. baixa a imagem do PostgreSQL

# 4. lista as imagens locais

# 5. cria o container pg-checklist em segundo plano

# 6. lista os containers em execucao

# 7. para e remove o container

# 8. lista de novo e imprime a mensagem final
`,
    criteria: [
      'O script executa docker version no início e aborta se o daemon não estiver acessível (set -e ou teste explícito)',
      'Roda o hello-world e depois o docker pull postgres:17-alpine antes de qualquer docker run com essa imagem',
      'Cria o container com o nome exato pg-checklist, a variável POSTGRES_PASSWORD e a flag -d',
      'Usa docker ps para listar em execução e docker ps -a após a remoção, mostrando o contraste entre os dois',
      'Chama docker stop e depois docker rm sobre pg-checklist, na ordem, antes de listar as imagens com docker image ls',
      'Contém comentários numerados correspondentes às 8 etapas e uma mensagem final citando docker ps -a',
    ],
    modelSolution: [
      { t: 'p', text: 'Um caminho possível está abaixo. O essencial é a sequência — baixar antes de rodar, parar antes de remover e usar `ps -a` para enxergar o container que já encerrou.' },
      {
        t: 'code',
        lang: 'bash',
        caption: 'docker-checklist.sh',
        code: `#!/usr/bin/env bash
set -e

echo "1. verificando o Docker"
docker version

echo "2. primeiro container"
docker run hello-world

echo "3. baixando a imagem"
docker pull postgres:17-alpine

echo "4. imagens locais"
docker image ls

echo "5. criando o container"
docker run --name pg-checklist -e POSTGRES_PASSWORD=demo -d postgres:17-alpine

echo "6. containers em execucao"
docker ps

echo "7. parando e removendo"
docker stop pg-checklist
docker rm pg-checklist

echo "8. depois da remocao"
docker ps -a
docker image ls

echo "Para ver um container que ja parou, use: docker ps -a"`,
      },
      { t: 'p', text: 'Repare no contraste entre as etapas 6 e 8: o `docker ps` deixa de listar `pg-checklist`, mas o `docker image ls` continua mostrando `postgres:17-alpine` — prova de que remover o container não remove a imagem. É esse detalhe que sustenta a distinção entre imagem e container usada nas próximas aulas.' },
    ],
  },
}
