export default {
  id: 'm7l03',
  moduleId: 'm7',
  number: 3,
  title: 'Dockerfile: construindo imagens',
  durationMinutes: 40,

  objectives: [
    'Ler um Dockerfile reconhecendo as instruções FROM, WORKDIR, COPY, RUN, EXPOSE e CMD',
    'Explicar o que cada estágio de um build multi-stage produz e o que é descartado',
    'Justificar a ordem das instruções aproveitando o cache de camadas',
    'Configurar um .dockerignore adequado para um projeto Maven',
    'Gerar a imagem da TaskFlow com build em Java 21 e execução apenas com o JRE',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução ao Docker: containers e imagens"',
    'Ter concluído a aula "Volumes e redes no Docker"',
    'Ter concluído a aula "pom.xml e gerenciamento de dependências" e saber rodar ./mvnw package',
    'Conhecer a estrutura de pastas de um projeto Spring Boot: pom.xml, src/ e target/',
  ],

  intro: [
    { t: 'p', text: 'Até aqui você usou imagens prontas do Docker Hub. Agora é a vez oposta: transformar o **código da TaskFlow** em uma imagem própria, para que qualquer máquina rode a API sem Maven, sem JDK e sem pasta de projeto — apenas o que a aplicação precisa para executar.' },
    { t: 'p', text: 'A receita se chama **Dockerfile**: um arquivo de texto com instruções que o Docker lê de cima para baixo para montar a imagem, camada por camada. O primeiro formato que você vai ver usa uma base já pronta e copia o JAR; o formato profissional, porém, separa **build** e **execução** em dois estágios — o *multi-stage* — porque construir um projeto Java exige JDK, Maven e todas as dependências, enquanto rodar a aplicação exige apenas um JRE e o JAR.' },
    { t: 'p', text: 'Nesta aula você vai ler cada instrução de um Dockerfile, entender por que a ordem delas importa (o **cache de camadas**), escrever o Dockerfile multi-stage da TaskFlow e configurar o `.dockerignore` que mantém o contexto de build enxuto. Na aula seguinte, esse mesmo arquivo vira uma imagem executável, com portas e logs.' },
    { t: 'note', kind: 'tip', title: 'Do que você precisa por perto', text: 'Tenha aberto o projeto TaskFlow (o mesmo dos módulos 4 a 6) e o terminal na pasta raiz do projeto, onde ficam `pom.xml`, `mvnw` e as pastas `src/` e `.mvn/`. Todo o build desta aula acontece dentro do Docker: você não precisa ter o JAR pronto na máquina, só o código-fonte.' },
  ],

  theory: [
    { t: 'h2', text: 'O que é um Dockerfile' },
    { t: 'p', text: 'O Dockerfile é um arquivo de texto, geralmente chamado simplesmente de `Dockerfile` (sem extensão), que descreve como **construir** uma imagem: qual base usar, o que copiar, quais comandos executar e o que rodar quando o container inicia. Você não o "executa" — ele é a entrada do comando `docker build`, que lê as instruções de cima para baixo e materializa cada uma delas como uma camada da imagem final. Uma versão mínima da TaskFlow, para quem já tem o JAR compilado na máquina, seria esta:' },
    {
      t: 'code',
      lang: 'dockerfile',
      caption: 'Dockerfile — versão mínima usando um JAR já construído',
      code: `FROM eclipse-temurin:21-jre
WORKDIR /app
COPY target/taskflow-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]`,
    },
    { t: 'p', text: 'Instrução por instrução: `FROM eclipse-temurin:21-jre` define a **imagem base** — aqui, o Java 21 com apenas o JRE, a mesma linha de imagens que usaremos no fim do formato multi-stage. `WORKDIR /app` cria e passa a usar a pasta `/app` como diretório de trabalho de todas as instruções seguintes. `COPY target/taskflow-0.0.1-SNAPSHOT.jar app.jar` pega o arquivo do **contexto de build** (a pasta onde você roda o `docker build`) e o deposita dentro da imagem como `app.jar`. `EXPOSE 8080` **documenta** que a aplicação escuta na porta 8080 — repare que ele não publica nada no host, isso é a flag `-p`, assunto da aula 4. Por fim, `CMD ["java", "-jar", "app.jar"]` é o comando padrão executado quando o container inicia; a forma de array (JSON) é a recomendada, porque cada argumento vai separado, sem passar pela interpretação de shell.' },
    { t: 'p', text: 'Essa versão tem um defeito de conceito: ela depende de você ter rodado `./mvnw package` **antes**, na sua máquina — ou seja, o "funciona na minha máquina" voltou pela porta dos fundos. Em contrapartida, `CMD` convive com uma instrução parecida, o `ENTRYPOINT`: o `ENTRYPOINT` fixa o **comando principal** do container (argumentos passados no `docker run` entram como parâmetros dele), enquanto o `CMD` define os **argumentos padrão**, que podem ser sobrescritos por inteiro quando você digita algo depois da imagem no `docker run`. Para a TaskFlow usaremos `ENTRYPOINT` com o comando de execução da API, porque rodar a aplicação não é algo que se troca a cada container — mas os dois formatos aparecem em projetos reais.' },
    { t: 'table', headers: ['Instrução', 'O que faz', 'Exemplo no projeto'], rows: [
      ['FROM', 'Escolhe a imagem base e, com `AS`, dá nome ao estágio', '`FROM eclipse-temurin:21-jdk AS build`'],
      ['WORKDIR', 'Define o diretório de trabalho das instruções seguintes', '`WORKDIR /workspace`'],
      ['COPY', 'Copia arquivos do contexto (ou de outro estágio) para a imagem', '`COPY pom.xml ./`'],
      ['RUN', 'Executa um comando durante o **build** e grava o resultado em uma camada', '`RUN ./mvnw -q -B package -DskipTests`'],
      ['EXPOSE', 'Documenta a porta que a aplicação usa (não publica no host)', '`EXPOSE 8080`'],
      ['CMD', 'Comando padrão do container, substituível no `docker run`', '`CMD ["java", "-jar", "app.jar"]`'],
      ['ENTRYPOINT', 'Comando principal fixo do container', '`ENTRYPOINT ["java", "-jar", "app.jar"]`'],
    ] },
    { t: 'h2', text: 'Por que multi-stage no Java' },
    { t: 'p', text: 'Compilar um projeto Spring Boot é caro em termos de imagem: você precisa do **JDK 21**, do **Maven** (ou do wrapper `mvnw`) e de todas as dependências baixadas para o repositório local — alguns centenas de megabytes. Já **executar** a aplicação exige muito menos: um JRE 21 e o JAR gerado. Se você montar tudo em uma única imagem e rodar a API a partir dela, a entrega carrega código-fonte, compilador, Maven e cache de dependências que a aplicação nunca usará em produção, e qualquer pessoa que baixar a imagem leva esse peso junto.' },
    { t: 'ul', items: [
      '**Estágio de build** (`eclipse-temurin:21-jdk`): tem tudo o que compila — JDK, wrapper do Maven e dependências. Ele existe só durante o build e **não vai para a imagem final**.',
      '**Estágio de execução** (`eclipse-temurin:21-jre`): começa de uma base enxuta e recebe **apenas o JAR**, copiado do estágio anterior com `COPY --from`.',
      'Na imagem final não existe `src/`, não existe `.m2`, não existe Maven e não existe JAR de compilação antiga — o que reduz o tamanho e a superfície de ataque.',
      'A diferença de peso é perceptível: a base de build fica na casa das **centenas de MB** (JDK + ferramentas), enquanto a imagem final fica na ordem de **duas a três centenas de MB**, compostas de JRE e da própria aplicação.',
      'O build passa a acontecer **dentro** do Docker: quem clonar o repositório e rodar o `docker build` reproduz exatamente o mesmo artefato, sem depender do que tem instalado na máquina.',
    ] },
    { t: 'h2', text: 'O Dockerfile multi-stage da TaskFlow' },
    {
      t: 'code',
      lang: 'dockerfile',
      caption: 'Dockerfile — build com Maven e execução apenas com o JRE',
      code: `FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace

COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw
RUN ./mvnw -q -B dependency:go-offline

COPY src/ src/
RUN ./mvnw -q -B package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /workspace/target/taskflow-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`,
    },
    { t: 'p', text: 'O primeiro estágio vai até a linha `RUN ./mvnw -q -B package -DskipTests`. `FROM eclipse-temurin:21-jdk AS build` escolhe a base com o JDK 21 e **nomeia o estágio** de `build` — sem esse nome, não seria possível referenciar seus arquivos depois. `WORKDIR /workspace` estabelece a pasta de trabalho; em seguida as duas instruções `COPY` trazem primeiro o wrapper do Maven (`.mvn/`, `mvnw`) e o `pom.xml`, antes de qualquer linha de código. O `RUN chmod +x mvnw` existe por um motivo prático: ao copiar o wrapper de um sistema de arquivos do Windows, o bit de execução pode se perder, e o `./mvnw` falharia. O `RUN ./mvnw -q -B dependency:go-offline` usa o Maven em modo silencioso (`-q`) e sem barra de progresso (`-B`) para baixar **todas** as dependências do projeto — é a camada mais cara do build, e ela só será refeita quando o `pom.xml` mudar. Por último, `COPY src/ src/` traz o código-fonte e `RUN ./mvnw -q -B package -DskipTests` compila, executa o empacotamento e deixa o JAR pronto em `target/`; a flag `-DskipTests` pula os testes porque eles já rodam no seu fluxo de integração — se quiser testar dentro do build, troque por `./mvnw -q -B verify`.' },
    { t: 'p', text: 'O segundo estágio começa em `FROM eclipse-temurin:21-jre`: uma base nova, sem JDK, sem Maven e sem nada do estágio anterior. A linha `COPY --from=build /workspace/target/taskflow-0.0.1-SNAPSHOT.jar app.jar` é a **única ponte** entre os estágios: ela busca, dentro do estágio nomeado `build`, o arquivo gerado pelo package e o deposita como `app.jar` no diretório de trabalho. `EXPOSE 8080` documenta a porta da API e `ENTRYPOINT ["java", "-jar", "app.jar"]` fixa o comando que todo container desta imagem executará. O resultado é uma imagem que sabe rodar a TaskFlow e nada mais — sem código-fonte, sem ferramentas de compilação.' },
    { t: 'note', kind: 'warn', title: 'O nome do JAR precisa bater', text: 'A linha `COPY --from=build` aponta para `target/taskflow-0.0.1-SNAPSHOT.jar`, que é o nome padrão gerado pelo `artifactId` e pela versão do `pom.xml`. Se você alterou `<finalName>` ou a versão, o build falha com "no such file or directory" nessa linha. Confira o nome que aparece na pasta `target/` depois de um `./mvnw package` local e ajuste o caminho — é o erro mais comum de quem monta esse Dockerfile pela primeira vez.' },

    { t: 'h2', text: 'Cache de camadas: por que o pom.xml vem primeiro' },
    { t: 'p', text: 'Cada instrução do Dockerfile vira uma camada, e o Docker guarda cada camada em cache. Na hora de reconstruir, ele compara as instruções de cima para baixo: enquanto nada mudou, reaproveita a camada em cache; **na primeira instrução que difere**, invalida ela e todas as que vêm depois. Essa regra explica a ordem aparentemente estranha do nosso arquivo: `pom.xml` e dependências aparecem **antes** do código-fonte porque são as partes mais demoradas de refazer. Se você alterar um método de `TaskService`, o Docker reaproveita o download de dependências e só refaz o empacotamento; se copiasse `src/` antes do `pom.xml`, qualquer edição invalidaria até o download das bibliotecas, e o build levaria minutos de novo.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — construindo a imagem da TaskFlow',
      code: `docker build -t taskflow:1.0 .`,
    },
    { t: 'p', text: 'O `-t taskflow:1.0` dá o nome à imagem: repositório `taskflow` e tag `1.0`, a mesma tag que o Compose usará na aula 5. O ponto final não é um erro de digitação: ele é o **contexto de build**, a pasta cujos arquivos podem entrar na imagem — no caso, a raiz do projeto TaskFlow, onde o `Dockerfile` está. Na primeira execução você verá cada instrução ser executada; rodando o mesmo comando em seguida, sem alterar nada, as linhas aparecem marcadas com `CACHED`. Edite um arquivo em `src/` e rode de novo: as etapas até `dependency:go-offline` continuam em cache, e só a partir de `COPY src/ src/` o build trabalha.' },

    { t: 'h2', text: '.dockerignore: o que fica de fora do contexto' },
    { t: 'p', text: 'Antes de qualquer instrução, o Docker empacota a pasta indicada como contexto e a envia ao daemon. Sem filtro, isso inclui o histórico do Git, arquivos do IDE, execuções antigas de build e qualquer outra coisa que esteja na pasta — tempo de upload desperdiçado e, em pior caso, arquivos errados entrando na imagem. O `.dockerignore`, colocado na mesma pasta do `Dockerfile`, lista o que deve ser **excluído** do contexto:' },
    {
      t: 'code',
      lang: 'plaintext',
      caption: '.dockerignore — raiz do projeto TaskFlow',
      code: `target/
.git/
.idea/
.vscode/
*.iml
README.md`,
    },
    { t: 'p', text: 'Leia cada linha: `target/` mantém fora execuções antigas de build — em especial, evita que um JAR desatualizado seja copiado por engano; `.git/` e `.idea/`/`.vscode/`/`*.iml` descartam histórico de versão e arquivos de editor, que podem somar dezenas de megabytes; `README.md` não faz falta dentro da imagem. Repare no que **não** está na lista: `pom.xml`, `mvnw`, `.mvn/` e `src/` precisam entrar no contexto, senão o build falha. Tirar `target/` do contexto não atrapalha o `COPY --from=build`: esse caminho é lido **dentro** do estágio de build, não a partir da sua pasta — o `.dockerignore` só filtra o que vem de fora.' },
    { t: 'h2', text: 'Conferindo o resultado do build' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — listando e inspecionando a imagem construída',
      code: `docker image ls taskflow
docker history taskflow:1.0`,
    },
    { t: 'p', text: 'O primeiro comando mostra a linha `taskflow` com a tag `1.0` e o tamanho final — você deve ver um valor bem menor que o da imagem `eclipse-temurin:21-jdk` usada no build, porque o estágio de compilação não entrou na imagem: nem o JDK, nem o Maven, nem o `.m2`, nem o `src/`. O `docker history taskflow:1.0` lista as camadas com o tamanho que cada instrução acrescentou e a data de criação, o que permite confirmar visualmente que a imagem final é a soma do JRE com a camada do JAR. Se alguma instrução falhar, o `docker build` interrompe ali mesmo e aponta a linha problemática — leia as últimas mensagens do erro antes de alterar o arquivo: quase sempre o motivo é um caminho de `COPY` errado ou um `pom.xml` inexistente no contexto.' },
  ],

  commonMistakes: [
    { title: 'Copiar o código-fonte antes do pom.xml', text: 'A ordem das instruções define o cache: se `COPY src/` vier antes de `pom.xml` e das dependências, **qualquer edição em qualquer classe** invalida a camada mais demorada do build e o Maven volta a baixar tudo. Mantenha primeiro o que muda pouco (`mvnw`, `.mvn/`, `pom.xml`, dependências) e só depois o que muda a cada commit (`src/`).' },
    { title: 'Achar que `EXPOSE 8080` publica a aplicação no navegador', text: 'O `EXPOSE` é documentação: ele anota na imagem qual porta a aplicação usa, mas não abre nada na sua máquina. Para alcançar a API de fora é preciso a flag `-p` no `docker run`, na forma `host:container` — assunto da aula 4. Sem ela, `curl http://localhost:8080/api/tasks` falha mesmo com o container rodando.' },
    { title: 'Montar tudo em uma única imagem com JDK e Maven', text: 'Compilar e executar na mesma imagem funciona, mas entrega uma imagem pesada, com ferramentas que a aplicação nunca usa e com o código-fonte dentro — o oposto do isolamento que o multi-stage resolve. O estágio de build é **descartado** de propósito: o que interessa é o JAR no estágio de execução.' },
    { title: 'Errar o caminho do `COPY` ou o nome do JAR', text: 'Se o `pom.xml` tem `<finalName>` diferente ou a versão mudou, o caminho `target/taskflow-0.0.1-SNAPSHOT.jar` não existe e o build quebra com "no such file or directory". O mesmo acontece com `COPY src/` em uma pasta que não existe no contexto. Confira a estrutura real do projeto antes de escrever as instruções.' },
    { title: 'Esquecer o `.mvn/` e o `mvnw` no contexto de build', text: 'O wrapper do Maven é o que permite buildar **sem** Maven instalado — e é exatamente ele que o estágio de build usa. Se `.dockerignore` ou o contexto de build excluírem `.mvn/` e `mvnw`, o comando `./mvnw` falha dentro do build, mesmo que na sua máquina local tudo funcione.' },
  ],

  bestPractices: [
    { title: 'Ordene as instruções do menos volátil para o mais volátil', text: 'Base, wrapper e `pom.xml` primeiro; dependências em seguida; código-fonte por último. Essa ordem garante que o cache aproveite o download de dependências na maioria das edições de código e mantém o ciclo de build curto no dia a dia.' },
    { title: 'Fixe a tag das imagens de base', text: 'Use `eclipse-temurin:21-jdk` e `eclipse-temurin:21-jre` em vez de `latest`. Com tags fixas, o build de hoje reproduz o de amanhã; com `latest`, uma atualização invisível do Hub pode mudar a versão do Java e quebrar a aplicação sem nenhuma alteração no repositório.' },
    { title: 'Mantenha o .dockerignore versionado com o projeto', text: 'O `.dockerignore` faz parte da receita de build assim como o `Dockerfile`: commitado, ele garante que todos rodem o mesmo contexto. Revise-o quando o projeto ganhar pastas novas com peso — o ganho de tempo de build é imediato e evita subir segredos ou artefatos por engano.' },
    { title: 'Não embutir segredos no Dockerfile', text: 'Credenciais de banco, tokens e senhas não entram em `RUN` ou `COPY`: comandos do build ficam registrados nas camadas da imagem e podem ser inspecionados com `docker history`. Passe valores sensíveis por variáveis de ambiente no momento de rodar o container — é o formato que a aula 6 do módulo usa no Compose.' },
    { title: 'Trate os testes como etapa anterior ao build da imagem', text: 'Com `-DskipTests`, a imagem é construída mais rápido, mas nada garante que o código está correto. Rode `./mvnw test` no seu fluxo de integração (ou troque o package por `verify` quando quiser testar dentro do build) para que a imagem só nasça de código que passou nos testes.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O **Dockerfile** é a receita de build da imagem: instruções lidas de cima para baixo, cada uma gerando uma camada.',
      'Instruções essenciais: `FROM` (base), `WORKDIR` (pasta de trabalho), `COPY` (arquivos), `RUN` (comando no build), `EXPOSE` (documenta porta), `CMD`/`ENTRYPOINT` (o que roda ao iniciar).',
      '**Multi-stage** separa build e execução: `eclipse-temurin:21-jdk` compila com Maven; `eclipse-temurin:21-jre` roda apenas com o JAR.',
      'O `COPY --from=build` é a única ponte entre os estágios: leva o JAR gerado para a imagem final, sem código-fonte nem ferramentas.',
      '**Cache de camadas**: o Docker reaproveita tudo até a primeira instrução alterada — por isso `pom.xml` e dependências vêm antes de `src/`.',
      'O `.dockerignore` mantém de fora do contexto `target/`, `.git/`, pastas de IDE e o que mais não precisa entrar na imagem.',
      '`docker build -t taskflow:1.0 .` constrói a imagem; o ponto é o contexto de build e a tag fixa garante reprodutibilidade.',
      '`EXPOSE` não publica porta: quem publica é a flag `-p` do `docker run`, na aula 4.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A receita está escrita, mas ainda não virou um processo em execução. Na aula seguinte você roda essa imagem, publica a porta 8080, acompanha os logs da TaskFlow, entra no container com `docker exec` e aprende a diagnosticar porta ocupada e container que encerra imediatamente.' },
  ],

  exercises: [
    {
      id: 'm7l03e1',
      type: 'code',
      question: 'No Dockerfile abaixo, qual linha é responsável por levar o JAR compilado para a imagem final?',
      code: `FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw
RUN ./mvnw -q -B dependency:go-offline
COPY src/ src/
RUN ./mvnw -q -B package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /workspace/target/taskflow-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`,
      lang: 'dockerfile',
      options: [
        'FROM eclipse-temurin:21-jre',
        'COPY --from=build /workspace/target/taskflow-0.0.1-SNAPSHOT.jar app.jar',
        'RUN ./mvnw -q -B package -DskipTests',
        'ENTRYPOINT ["java", "-jar", "app.jar"]',
      ],
      answer: 1,
      explanation: 'A instrução `COPY --from=build ...` é a única que lê arquivos de **outro estágio**: ela busca o JAR gerado dentro do estágio nomeado `build` e o deposita na imagem do segundo estágio. O `FROM` apenas escolhe a base do estágio de execução, o `RUN ./mvnw ... package` **cria** o JAR (ainda dentro do estágio de build, que será descartado) e o `ENTRYPOINT` apenas define o comando de inicialização do container.',
    },
    {
      id: 'm7l03e2',
      type: 'mc',
      question: 'Por que o `COPY pom.xml` (e a resolução de dependências) aparece antes do `COPY src/` no estágio de build?',
      options: [
        'Porque o Maven exige que o pom.xml seja copiado antes de qualquer outra instrução do Dockerfile',
        'Para que alterações no código-fonte não invalidem o cache da camada que baixa as dependências',
        'Porque a imagem final não pode conter arquivos de código-fonte',
        'Para reduzir o número de estágios do Dockerfile',
      ],
      answer: 1,
      explanation: 'O cache de camadas é invalidado **a partir da primeira instrução alterada**. Baixar dependências é a etapa mais demorada; se ela vier depois de `COPY src/`, qualquer edição em qualquer classe a refaria do zero. Copiando `pom.xml` e resolvendo dependências primeiro, o download só é refeito quando o `pom.xml` muda. A alternativa 1 confunde ordem do Dockerfile com regra do Maven, a 3 descreve o estágio de **execução** (não o de build) e a 4 não tem relação com a ordem das instruções.',
    },
    {
      id: 'm7l03e3',
      type: 'tf',
      question: 'A imagem final produzida pelo Dockerfile multi-stage contém o código-fonte Java, o Maven e o repositório local de dependências usados durante o build.',
      answer: false,
      explanation: 'Cada `FROM` inicia um estágio com uma base própria, e apenas o que é copiado com `COPY --from` atravessa para a imagem final. Como o segundo estágio usa `eclipse-temurin:21-jre` e copia **somente** o JAR, a imagem entregue não tem `src/`, nem Maven, nem cache `.m2` — é justamente a proposta do multi-stage: deixar o peso do build para trás.',
    },
    {
      id: 'm7l03e4',
      type: 'short',
      question: 'Qual é a diferença prática entre `CMD` e `ENTRYPOINT` em um Dockerfile?',
      keywords: [
        ['entrypoint', 'principal', 'fixo', 'comando base'],
        ['cmd', 'padrao', 'argumento', 'substitu'],
        ['docker run', 'sobrescrev', 'troca', 'linha de comando'],
      ],
      answerText: 'ENTRYPOINT fixa o comando principal do container, que continua valendo mesmo quando você passa argumentos no docker run; CMD define o comando ou os argumentos padrão, que podem ser substituídos por inteiro na linha de comando.',
      explanation: 'Essa distinção muda o comportamento do `docker run`: um argumento digitado depois da imagem **sobrescreve** o `CMD`, mas com o `ENTRYPOINT` esse mesmo argumento é apenas acrescentado ao comando fixo. Por isso um container com `ENTRYPOINT ["java", "-jar", "app.jar"]` sempre executa a aplicação, enquanto o `CMD` pode virar outra coisa qualquer.',
    },
    {
      id: 'm7l03e5',
      type: 'mc',
      question: 'Qual linha deve constar no `.dockerignore` de um projeto Maven para que execuções antigas de build fiquem fora do contexto?',
      options: [
        'target/',
        '.mvn/',
        'src/',
        'pom.xml',
      ],
      answer: 0,
      explanation: 'A pasta `target/` guarda os artefatos de builds anteriores (JARs velhos, classes) que não precisam — e não devem — entrar no contexto: o build acontece **dentro** do Docker e gera o próprio `target/` no estágio de build. As outras três opções são obrigatórias para o build funcionar: sem `.mvn/` e `pom.xml` o wrapper não roda, e sem `src/` não há código para compilar.',
    },
  ],

  challenge: {
    id: 'm7l03c1',
    title: 'Dockerfile multi-stage da TaskFlow',
    fileName: 'Dockerfile',
    prompt: 'Escreva o `Dockerfile` completo da TaskFlow API, na raiz do projeto, usando build em dois estágios. Requisitos: o estágio de build deve partir de `eclipse-temurin:21-jdk`, trabalhar em um diretório próprio, copiar primeiro o wrapper do Maven e o `pom.xml`, resolver as dependências e então copiar `src/` para gerar o JAR com `./mvnw package` (pulando os testes); o estágio de execução deve partir de `eclipse-temurin:21-jre`, receber apenas o JAR gerado no estágio anterior por meio de `COPY --from`, documentar a porta 8080 e fixar o comando de inicialização da aplicação com `ENTRYPOINT`. Ao final, `docker build -t taskflow:1.0 .` deve concluir sem erro e a imagem resultante não pode conter código-fonte, Maven nem cache de dependências. Justifique em comentários curtos por que cada bloco existe na ordem em que está.',
    starterCode: `# Estagio de build: compila a TaskFlow com JDK 21 e Maven
FROM eclipse-temurin:21-jdk AS build

# Estagio de execucao: roda apenas com o JRE
FROM eclipse-temurin:21-jre
`,
    criteria: [
      'O primeiro FROM declara eclipse-temurin:21-jdk e nomeia o estágio com AS build',
      'O wrapper do Maven e o pom.xml são copiados antes de src/, preservando o cache da camada de dependências',
      'Existe uma etapa que resolve as dependências (dependency:go-offline ou equivalente) antes de copiar o código-fonte',
      'O segundo FROM declara eclipse-temurin:21-jre e nenhum COPY do contexto traz src/, pom.xml ou .mvn para esse estágio',
      'O JAR é levado para a imagem final com COPY --from=build apontando para target/taskflow-0.0.1-SNAPSHOT.jar',
      'O estágio final documenta a porta com EXPOSE 8080 e inicia a aplicação com ENTRYPOINT no formato de array',
    ],
    modelSolution: [
      { t: 'p', text: 'Referência completa. Os dois pontos que mais derrubam o build estão resolvidos: a ordem pom antes de `src/` (cache) e o caminho exato do JAR no `COPY --from`.' },
      {
        t: 'code',
        lang: 'dockerfile',
        caption: 'Dockerfile',
        code: `FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace

# wrapper + pom primeiro: a camada de dependências fica em cache
COPY .mvn/ .mvn/
COPY mvnw pom.xml ./
RUN chmod +x mvnw
RUN ./mvnw -q -B dependency:go-offline

# só agora o código muda a cada commit
COPY src/ src/
RUN ./mvnw -q -B package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app

# única ponte entre os estágios: o artefato compilado
COPY --from=build /workspace/target/taskflow-0.0.1-SNAPSHOT.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`,
      },
      { t: 'p', text: 'Repare que o `chmod +x mvnw` protege contra a perda do bit de execução quando o contexto vem de um sistema Windows, e que o `-q -B` mantém a saída do Maven legível dentro do build. Se o nome do JAR divergir do seu `pom.xml`, ajuste apenas a linha do `COPY --from` — o resto da receita continua igual.' },
    ],
  },
}
