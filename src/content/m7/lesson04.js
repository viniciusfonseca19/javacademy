export default {
  id: 'm7l04',
  moduleId: 'm7',
  number: 4,
  title: 'Executando containers: run, portas, logs e processo',
  durationMinutes: 36,

  objectives: [
    'Mapear portas com a flag -p e prever qual endereço o host usa para falar com o container',
    'Acompanhar a saída de um container com docker logs, --tail e -f',
    'Inspecionar um container em execução com docker exec, docker inspect e docker stats',
    'Aplicar política de reinício e remover containers e imagens com segurança',
    'Diagnosticar porta ocupada, container que encerra imediatamente e banco inacessível',
  ],

  prerequisites: [
    'Ter concluído a aula "Dockerfile: construindo imagens" e ter a imagem taskflow:1.0 construída',
    'Ter concluído a aula "Volumes e redes no Docker" e ter o container taskflow-pg com volume pronto',
    'Rodar a TaskFlow localmente com ./mvnw spring-boot:run e testar GET /api/tasks',
    'Reconhecer no log do Spring Boot as linhas de inicialização e os erros vistos no módulo 4',
  ],

  intro: [
    { t: 'p', text: 'Você construiu a imagem da TaskFlow na aula anterior, mas imagem parada não serve para nada: é preciso transformá-la em um processo em execução, com a porta certa publicada e um jeito de observar o que acontece lá dentro. Esta aula é o dia a dia do uso do Docker — `docker run`, `docker logs`, `docker exec` — e o motivo de tantas dúvidas de iniciante virem de detalhes simples, como a ordem das portas no `-p`.' },
    { t: 'p', text: 'Você vai subir a API, conversar com ela pelo `localhost:8080/api/tasks`, aprender a seguir os logs em tempo real, entrar dentro do container para inspecionar arquivos e processos, consultar estado e consumo com `docker inspect` e `docker stats`, e montar um roteiro de diagnóstico para os três problemas mais comuns: porta ocupada, container que encerra logo após subir e aplicação que não encontra o banco.' },
    { t: 'p', text: 'Um aviso de planejamento: rodar um container de cada vez funciona para aprender, mas a TaskFlow precisa de API e banco juntos, ligados na mesma rede, com a política certa de reinício e sem digitar dez flags toda vez. Essa é exatamente a proposta do **Docker Compose**, que você estuda na aula seguinte — os comandos desta aula são as peças que o Compose automatiza.' },
    { t: 'note', kind: 'tip', title: 'Antes de começar', text: 'Tenha em mãos a imagem `taskflow:1.0` (construída na aula 3) e, para a última seção, o container `taskflow-pg` da aula 2, com volume e rede `taskflow-net`. Se ainda faltar algum deles, execute os comandos da aula correspondente antes de seguir.' },
  ],

  theory: [
    { t: 'h2', text: 'Rodando a imagem: `docker run`, portas e o primeiro `curl`' },
    { t: 'p', text: 'O `docker run` que você usou para o `hello-world` agora recebe as flags do projeto: um nome, uma porta publicada e execução em segundo plano. A imagem é a mesma que o `docker build -t taskflow:1.0 .` deixou pronta na aula anterior — repare que o `docker run` recebe **nome com tag**, não o caminho do Dockerfile.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — subindo a API e testando o endpoint',
      code: `docker run --name taskflow-api -p 8080:8080 -d taskflow:1.0
docker ps
curl http://localhost:8080/api/tasks`,
    },
    { t: 'p', text: 'Na primeira linha, `--name taskflow-api` fixa o nome usado por todos os comandos seguintes, `-p 8080:8080` publica a porta e `-d` devolve o prompt com o container em segundo plano. No `docker ps`, a coluna `PORTS` mostra `0.0.0.0:8080->8080/tcp`: a seta lê-se "da porta 8080 do host para a porta 8080 do container". A terceira linha fala com a aplicação **de fora do Docker**, pelo mesmo endereço de sempre — se a sua TaskFlow ainda é a versão em memória do módulo 4, você recebe `200 OK` com a lista de tarefas em JSON. Se você já a evoluiu para o PostgreSQL (módulo 5), a API provavelmente falha ao iniciar ou ao atender, porque `localhost` dentro do container é a própria API: é o comportamento esperado, e as aulas 5 a 7 resolvem a ligação com o banco. Em qualquer caso, os comandos desta aula continuam sendo os mesmos.' },
    { t: 'p', text: 'A ordem do `-p` é sempre **host na frente, container atrás** — o mesmo formato do Compose (`"8080:8080"`). Publicar `-p 8081:8080` significa: a aplicação continua escutando em 8080 dentro do container, mas você a alcança em `http://localhost:8081` no navegador. Essa tradução é o que permite rodar várias instâncias da mesma imagem em portas diferentes da máquina, e também manter o código da aplicação indiferente ao ambiente: ele continua achando que escuta na 8080. O `EXPOSE` do Dockerfile só documenta a intenção; quem cria o caminho de fato é este `-p`.' },
    { t: 'note', kind: 'warn', title: 'Erro: port is already allocated', text: 'Se o `docker run` falhar com `Bind for 0.0.0.0:8080 failed: port is already allocated`, outra coisa já está usando a 8080 — muitas vezes a própria TaskFlow rodando com `./mvnw spring-boot:run` ou um container esquecido. Rode `docker ps` para enxergar o culpado e pare o que não for usar, ou publique em outra porta com `-p 8081:8080`. Não adianta repetir o comando: a porta continua ocupada.' },

    { t: 'h2', text: 'Logs: a janela para dentro do processo' },
    { t: 'p', text: 'Um container em segundo plano não mostra nada no seu terminal — e é justamente ali que estão as mensagens de inicialização, os erros e as requisições atendidas. O `docker logs` lê a saída (stdout e stderr) que o processo principal já gravou, sem precisar entrar no container: é o primeiro comando a rodar quando "algo não funciona".' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — lendo e acompanhando os logs da API',
      code: `docker logs taskflow-api
docker logs --tail 50 taskflow-api
docker logs -f taskflow-api`,
    },
    { t: 'p', text: 'O primeiro comando imprime o histórico completo — útil quando você quer ver desde a abertura do banner do Spring; o `--tail 50` mostra apenas as últimas 50 linhas, para não afogar a saída em projetos com log verboso; e o `-f` (**follow**) fica preso ao arquivo de log, mostrando cada linha nova em tempo real — você verá as requisições do `curl` aparecerem ali, e o `Ctrl+C` encerra o acompanhamento **sem** parar o container. Procure as linhas do Spring Boot que você já conhece do módulo 4: `Tomcat started on port 8080` confirma que a API subiu, e qualquer `ERROR` antes de `Started TaskFlowApplication` explica por que o endpoint não responde. Importante: os logs continuam disponíveis mesmo depois que o container encerrou — é o que permite investigar containers que já não estão em execução.' },
    { t: 'h2', text: 'Entrando no container com `docker exec`' },
    { t: 'p', text: 'Logs mostram o que o processo escreveu; para **olhar por dentro** — arquivos, variáveis, versões — existe o `docker exec`, que executa um comando adicional em um container que já está rodando. Com `bash` e as flags `-it` (entrada interativa + terminal), você ganha um shell dentro do container da TaskFlow:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — shell interativo dentro do container',
      code: `docker exec -it taskflow-api bash
ls -l /app
java -version
exit`,
    },
    { t: 'p', text: 'O prompt muda para algo como `root@<id>:/app#`: você está **dentro** do container, com o sistema de arquivos dele na mão. O `ls -l /app` deve mostrar apenas o `app.jar` — a prova visual de que o estágio de execução do Dockerfile não levou código-fonte nem Maven, como você garantiu na aula anterior. O `java -version` confirma o Java 21 da base `eclipse-temurin:21-jre`, e o `exit` encerra a sessão **sem parar** o container: ele continua em `docker ps`. Para um comando rápido, sem abrir shell, use a forma não interativa — `docker exec taskflow-api ls /app` executa e já devolve o resultado. O `-it` é dispensável quando não há interação: ele só é obrigatório para comandos que esperam leitura ou mostram tela, como o `psql` da última seção.' },

    { t: 'h2', text: 'Estado, consumo e ciclo de vida' },
    { t: 'p', text: 'Além de logs e shell, o Docker oferece duas visões rápidas: o `docker inspect` devolve **tudo** que o motor sabe sobre o container (configuração, variáveis, redes, IP, estado), em JSON; o `docker stats` mostra o **consumo em tempo real** de CPU e memória de todos os containers em execução.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — estado atual e consumo de recursos',
      code: `docker inspect --format "{{.State.Status}}" taskflow-api
docker stats --no-stream`,
    },
    { t: 'p', text: 'O `--format` do `inspect` extrai apenas o campo que interessa — aqui, o estado da linha `.State.Status`, que devolve `running` enquanto a aplicação viver (também pode devolver `exited` com o código de saída, quando o processo morre). O `docker stats` imprime uma tabela com `CPU %` e `MEM %` por container; o `--no-stream` tira **uma única amostra** e encerra, em vez de atualizar a tela continuamente — o formato ideal para colar em um relatório ou comparar rapidamente o peso de dois containers.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — reinício automático, remoção forçada e a imagem que permanece',
      code: `docker rm -f taskflow-api
docker run --name taskflow-api -p 8080:8080 --restart unless-stopped -d taskflow:1.0
docker image ls taskflow`,
    },
    { t: 'p', text: 'A primeira linha remove o container **sem esperar** o processo encerrar graciosamente: é o caminho mais rápido para desfazer um `docker run` com erro. A segunda recria a API com `--restart unless-stopped`, uma política que manda o Docker religar o container quando a máquina reinicia ou o processo cai — e que só desliga quando você pede explicitamente com `docker stop`. Para uma API em desenvolvimento local isso evita o "por que meu container sumiu depois do reboot"; a mesma flag será herdada pela aplicação no Compose. A última linha confirma o ponto que já vimos duas vezes: a imagem `taskflow:1.0` continua lá, intacta, pronta para gerar quantos containers você quiser.' },

    { t: 'h2', text: 'Quando algo dá errado: o roteiro de diagnóstico' },
    { t: 'ol', items: [
      '**O container não aparece no `docker ps`**: rode `docker ps -a`. Se o status for `Exited (código)`, o processo morreu — e os logs continuam lá, com `docker logs <nome>`.',
      '**Sobe e cai em seguida**: leia `docker logs <nome>` antes de qualquer outra coisa. Na TaskFlow, a mensagem clássica é de conexão recusada com o PostgreSQL, porque o `localhost` dentro do container é a própria API (conceito da aula 2).',
      '**Erro de porta no `docker run`**: outro processo ocupa a porta da esquerda do `-p`. Identifique com `docker ps` ou troque a porta publicada.',
      '**A API responde, mas uma chamada falha**: `500` aponta para erro da aplicação (veja os logs com `-f`); conexão recusada aponta para serviço parado ou porta errada.',
    ] },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — abrindo o psql dentro do container do banco',
      code: `docker exec -it taskflow-pg psql -U taskflow -d taskflow`,
    },
    { t: 'p', text: 'Este comando entra no container `taskflow-pg` e executa o cliente `psql` de forma interativa, com usuário e banco já informados: dentro do prompt você digita `\\dt` para listar as tabelas e consultas nas tabelas que aparecerem para conferir os dados que a API grava — a forma mais rápida de separar "o banco não recebeu" de "a API não enviou". Encerre com `\\q`. Se o container do banco não estiver no ar, o próprio erro (`no such container`) já diz qual serviço falta ligar. Guarde este fluxo: **logs da API, depois `exec` no banco, depois a rede** — e saiba que a partir da aula 5 o Docker Compose sobe os dois serviços de uma vez, com `docker compose up`, `docker compose logs` e `docker compose exec` no lugar dos comandos soltos que você usou hoje.' },
  ],

  commonMistakes: [
    { title: 'Inverter a ordem das portas no `-p`', text: 'Escrever `-p 8080:8081` achando que "8080 é da aplicação" publica a porta errada e o navegador responde "connection refused". A regra é fixa: **primeiro o host, depois o container**. Se a aplicação escuta em 8080 e você quer abrir em 8081, o comando é `-p 8081:8080`.' },
    { title: 'Concluir que o container sumiu quando o `docker ps` fica vazio', text: 'O `docker ps` lista apenas o que está em execução. Um container que encerrou — por erro de conexão, porta ou exceção — continua existindo em `docker ps -a`, com status `Exited`, e seus logs continuam acessíveis. Pular essa consulta faz a pessoa recriar o container em duplicidade enquanto a causa real do erro fica sem investigação.' },
    { title: 'Tentar digitar comandos no terminal do container como se fosse o próprio computador', text: 'O shell do `docker exec` é **efêmero e isolado**: não existe o seu projeto, não existe o seu banco e `localhost` ali dentro é o container. Também é comum esquecer que `exit` apenas fecha a sessão — o container continua rodando, consumindo recursos, até você removê-lo com `docker rm`.' },
    { title: 'Usar `docker logs` em um container que nunca foi criado com nome', text: 'Sem `--name`, o Docker gera um identificador aleatório e todos os comandos de suporte passam a depender de copiar hashes de uma lista para outra. Nomear desde o `docker run` (`--name taskflow-api`) transforma o fluxo de diagnóstico em comandos previsíveis que você digita de cabeça.' },
    { title: 'Ler apenas a última linha do erro', text: 'Mensagens como "port is already allocated" ou "connection refused" aparecem no meio de um stack trace longo. Ler o log de cima a baixo — ou com `--tail 100` quando for grande — evita tratar sintoma em vez de causa: a porta ocupada, por exemplo, tem a ver com um processo externo, não com o código da aplicação.' },
  ],

  bestPractices: [
    { title: 'Sempre que algo falhar, comece por `docker ps -a` e `docker logs`', text: 'Essa dupla responde as duas primeiras perguntas de qualquer incidente: o container existe e qual foi o estado final, e o processo disse o quê antes de morrer. Só depois vale inspecionar com `docker inspect` ou entrar com `docker exec` — a ordem evita investigar a imagem errada ou o container errado.' },
    { title: 'Publique apenas as portas que precisam ser alcançadas de fora', text: 'Serviços internos, como o PostgreSQL da TaskFlow, não precisam de `-p 5432:5432` para conversar com a API na mesma rede — publicar desnecessariamente expõe o banco na sua máquina e abre espaço para conflitos de porta. Publique o que o navegador e o `curl` precisam; o resto fica na rede interna.' },
    { title: 'Use `-f` dos logs para observar e `--tail` para revisar', text: 'Durante um teste, deixe `docker logs -f` aberto em uma janela e execute as requisições em outra: você vê a entrada chegar em tempo real. Para revisar um incidente anterior, `--tail 100` devolve só o trecho relevante, sem afogar a leitura em milhares de linhas de log.' },
    { title: 'Defina a política de reinício desde o primeiro `docker run`', text: '`--restart unless-stopped` evita que um reboot da máquina deixe a API fora do ar sem ninguém perceber. Em ambiente de desenvolvimento você pode omiti-la para facilitar a depuração, mas decida conscientemente: sem política, o container simplesmente não volta sozinho.' },
    { title: 'Trate `docker rm -f` como rotina de limpeza, não como erro', text: 'Containers de teste podem ser removidos à força com segurança, desde que os dados importantes estejam em um volume nomeado. Combine com `docker image ls` antes de `docker rmi` e você mantém a máquina limpa sem perder nada que importe.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '`docker run --name X -p host:container -d imagem` cria e inicia um container em segundo plano — a **ordem das portas é host primeiro**.',
      'A coluna `PORTS` do `docker ps` mostra a tradução `0.0.0.0:8080->8080/tcp`: do host para o container.',
      '`docker logs` lê a saída do processo, mesmo depois de o container encerrar; `--tail N` corta o histórico e `-f` acompanha em tempo real.',
      '`docker exec -it <nome> bash` abre um shell **dentro** do container; `exit` fecha a sessão sem parar o container.',
      '`docker inspect --format` extrai campos de estado (`.State.Status`); `docker stats --no-stream` mostra CPU e memória em uma amostra.',
      '`docker rm -f` remove sem espera; `--restart unless-stopped` religa o container após reboot ou queda; a imagem permanece em `docker image ls`.',
      'Diagnóstico na ordem: `docker ps -a` para achar o container, `docker logs` para achar a causa, porta errada ou rede para o sintoma.',
      'Para ver os dados do banco, `docker exec -it taskflow-pg psql -U taskflow -d taskflow` entra direto no `psql` — e a aula 5 troca todos os comandos soltos por Docker Compose.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Você já sabe construir, rodar, observar e diagnosticar um container — mas ainda são comandos soltos, repetidos a cada máquina. Na aula seguinte, o Docker Compose descreve a stack inteira da TaskFlow (API, banco, rede e volume) em um único arquivo `compose.yaml`.' },
  ],

  exercises: [
    {
      id: 'm7l04e1',
      type: 'code',
      question: 'A TaskFlow escuta na porta 8080 dentro do container, e você quer abrir a aplicação em `http://localhost:8081` na sua máquina. Qual é o comando correto?',
      code: 'docker run --name taskflow-api -p 8081:8080 -d taskflow:1.0',
      lang: 'bash',
      options: [
        'http://localhost:8080/api/tasks, porque a porta do container é sempre a que vale no host',
        'http://localhost:8081/api/tasks, porque a porta à esquerda do -p é a do host',
        'http://localhost:8080/api/tasks, porque a ordem do -p é container:host',
        'http://taskflow-api:8081/api/tasks, porque é preciso usar o nome do container no navegador',
      ],
      answer: 1,
      explanation: 'No formato `-p host:container`, o número da **esquerda** é o que fica aberto na sua máquina: com `-p 8081:8080`, a aplicação continua escutando em 8080 dentro do container e é alcançada em `localhost:8081` do host. A alternativa 1 inverte a ordem, a 3 descreve o formato errado e a 4 confunde resolução de nomes **entre containers** (rede da aula 2) com acesso a partir do navegador, que usa `localhost`.',
    },
    {
      id: 'm7l04e2',
      type: 'mc',
      question: 'Você criou um container da API com `docker run -d` e ele não aparece em `docker ps` logo em seguida. Qual é o primeiro passo do diagnóstico?',
      options: [
        'Construir a imagem de novo com `docker build`',
        'Rodar `docker ps -a` para ver o estado e depois `docker logs <nome>` para ler a saída do processo',
        'Reiniciar a máquina para limpar o ambiente',
        'Apagar a imagem com `docker rmi` e baixar outra vez',
      ],
      answer: 1,
      explanation: 'Um container que encerrou continua registrado: `docker ps -a` mostra o status `Exited (código)`, e os logs do processo — disponíveis mesmo depois do encerramento — dizem o motivo (porta ocupada, exceção, falha de conexão com o banco). Rebuildar a imagem não muda nada, porque a falha quase sempre está na **execução**; reiniciar a máquina só esconde o sintoma, e apagar a imagem obriga a refazer o build sem trazer nenhuma informação nova.',
    },
    {
      id: 'm7l04e3',
      type: 'tf',
      question: 'Ao digitar `exit` dentro do shell aberto com `docker exec -it taskflow-api bash`, o container taskflow-api é encerrado junto com a sessão.',
      answer: false,
      explanation: 'O `docker exec` cria um **processo adicional** dentro do container que já está rodando; o `exit` encerra apenas esse processo (o shell), enquanto o processo principal da aplicação continua vivo — por isso o container segue aparecendo em `docker ps`. Para parar de verdade seria preciso `docker stop taskflow-api` (ou `docker rm -f`).',
    },
    {
      id: 'm7l04e4',
      type: 'short',
      question: 'Qual é a diferença entre usar `docker logs -f taskflow-api` e `docker exec -it taskflow-api bash` para acompanhar a aplicação?',
      keywords: [
        ['logs', 'saida', 'console', 'stdout', 'mensagem'],
        ['exec', 'shell', 'dentro', 'terminal', 'inspecionar'],
        ['comando', 'arquivo', 'processo', 'adicion'],
      ],
      answerText: 'docker logs -f mostra em tempo real a saída que o processo principal já registrou, sem entrar no container; docker exec -it abre um shell interativo dentro do container rodando, para inspecionar arquivos e rodar comandos extras sem parar a aplicação.',
      explanation: 'Os dois observam o container, mas por ângulos diferentes: o `logs` **lê** o que a aplicação escreveu (é a janela para o console do Spring Boot), enquanto o `exec` **age** por dentro — você digita comandos, lista `/app`, verifica a versão do Java. Um não substitui o outro: erros de aplicação aparecem nos logs; arquivos e configuração interna só com `exec`.',
    },
    {
      id: 'm7l04e5',
      type: 'mc',
      question: 'Ao subir a API apareceu `Bind for 0.0.0.0:8080 failed: port is already allocated`. Qual é a causa mais provável?',
      options: [
        'A imagem taskflow:1.0 não foi encontrada localmente',
        'Outro processo ou container já está usando a porta 8080 da máquina',
        'O container foi criado sem volume e por isso não sobe',
        'A API precisa do PostgreSQL instalado na máquina para abrir a porta',
      ],
      answer: 1,
      explanation: 'A mensagem vem do Docker tentando **vincular** a porta 8080 do host a um endereço que já está ocupado — muitas vezes pela própria TaskFlow rodando com `./mvnw spring-boot:run` ou por um container esquecido (ache o culpado com `docker ps`). A alternativa 1 produziria um erro de pull, não de bind; a 3 se resolveria com `-v` e geraria erro diferente; e a 4 confunde publicação de porta com conectividade de banco.',
    },
  ],

  challenge: {
    id: 'm7l04c1',
    title: 'Rotina de execução e diagnóstico da API',
    fileName: 'rodar-api.sh',
    prompt: 'Escreva um script de shell chamado `rodar-api.sh` que execute a rotina completa de subida da TaskFlow em container, do zero a um diagnóstico básico. O script deve: (1) remover um container `taskflow-api` antigo, se existir, sem travar caso não exista; (2) subir a imagem `taskflow:1.0` com o nome `taskflow-api`, porta `8080:8080` publicada, execução em segundo plano e política `--restart unless-stopped`; (3) listar os containers para confirmar que está `Up` e mostrar a coluna de portas; (4) acompanhar as últimas 30 linhas de log até identificar a inicialização do Tomcat; (5) consultar o estado do container com `docker inspect --format` e o consumo com `docker stats --no-stream`; (6) testar `http://localhost:8080/api/tasks` com `curl`; (7) abrir um comando único com `docker exec` para listar o conteúdo de `/app` no container; (8) encerrar com instruções de limpeza (`docker rm -f`) e de leitura de logs de um container que já parou. Comente cada etapa para que o arquivo sirva como roteiro de suporte da API containerizada.',
    starterCode: `#!/usr/bin/env bash
set -e

# 1. remove o container antigo, se existir

# 2. sobe a API com nome, porta e politica de reinicio

# 3. confirma que o container esta Up

# 4. mostra as ultimas 30 linhas de log

# 5. estado (inspect) e consumo (stats)

# 6. testa o endpoint /api/tasks

# 7. lista o conteudo de /app dentro do container

# 8. instrucoes de limpeza e de leitura de logs
`,
    criteria: [
      'A remoção do container antigo usa `docker rm -f` e tolera a ausência dele, sem abortar o script quando não existe',
      'O `docker run` usa nome taskflow-api, mapeamento 8080:8080 na ordem host:container, flag -d e política --restart unless-stopped',
      'O script consulta logs com `--tail 30` e usa `docker inspect --format` com `.State.Status` para confirmar o estado',
      'Há uma chamada de `curl` para http://localhost:8080/api/tasks antes do encerramento do script',
      'Existe um `docker exec` sem interatividade listando o conteúdo de /app dentro do container',
      'O final menciona explicitamente `docker rm -f taskflow-api` como limpeza e `docker logs` como leitura de histórico',
    ],
    modelSolution: [
      { t: 'p', text: 'Uma referência de roteiro. Os detalhes que garantem robustez: remover sem falhar se não existir, sempre inspecionar antes de concluir e separar o que é verificação de estado do que é leitura de saída.' },
      {
        t: 'code',
        lang: 'bash',
        caption: 'rodar-api.sh',
        code: `#!/usr/bin/env bash
set -e

echo "1. removendo container antigo (se houver)"
docker rm -f taskflow-api 2>/dev/null || true

echo "2. subindo a API"
docker run --name taskflow-api -p 8080:8080 --restart unless-stopped -d taskflow:1.0

echo "3. status"
docker ps --filter name=taskflow-api

echo "4. ultimas 30 linhas de log"
docker logs --tail 30 taskflow-api

echo "5. estado e consumo"
docker inspect --format "{{.State.Status}}" taskflow-api
docker stats --no-stream

echo "6. testando o endpoint"
curl -s -o /dev/null -w "HTTP %{http_code}\\n" http://localhost:8080/api/tasks

echo "7. conteudo de /app no container"
docker exec taskflow-api ls -l /app

echo "8. limpeza e leitura de historico"
echo "Para remover: docker rm -f taskflow-api"
echo "Para ler o historico: docker logs --tail 100 taskflow-api"`,
      },
      { t: 'p', text: 'Dois detalhes merecem atenção: o `2>/dev/null || true` faz o script continuar quando o container ainda não existe, e o `-w "HTTP %{http_code}"` do `curl` transforma o resultado em um código de status legível — se aparecer `000`, a conexão nem foi estabelecida (container parado ou porta errada); qualquer outro número revela o comportamento real da API.' },
    ],
  },
}
