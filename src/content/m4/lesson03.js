export default {
  id: 'm4l03',
  moduleId: 'm4',
  number: 3,
  title: 'Spring Initializr, estrutura do projeto e Maven',
  durationMinutes: 36,

  objectives: [
    'Gerar o projeto TaskFlow no Spring Initializr com os metadados corretos',
    'Descrever a função de cada pasta e arquivo presentes na estrutura gerada',
    'Diferenciar Maven e Gradle e justificar a escolha do Maven nesta formação',
    'Executar a aplicação com o Maven Wrapper e interpretar o log de inicialização',
    'Relacionar a pasta src/main/java com o package com.javacademy.taskflow',
  ],

  prerequisites: [
    'Ter concluído a aula "Ecossistema Spring: Spring Framework e Spring Boot"',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
    'Saber compilar e executar um programa Java com javac e java no terminal',
    'Reconhecer a estrutura básica de um arquivo XML, como tags e atributos',
  ],

  intro: [
    { t: 'p', text: 'Nas duas aulas anteriores você viu o mapa do ecossistema Spring e a teoria de inversão de controle. Agora é hora de **criar o projeto de verdade**: a pasta no seu disco com tudo o que você precisa para escrever, compilar e rodar a TaskFlow API.' },
    { t: 'p', text: 'O ponto de partida é o **Spring Initializr** (start.spring.io), a ferramenta oficial que gera o esqueleto de um projeto Spring Boot em segundos. O problema é que a pasta que chega parece um labirinto se ninguém te mostrar o que cada item faz: `src/main/java`, `src/test`, `pom.xml`, `mvnw`, `.mvn/wrapper`. É exatamente isso que esta aula destrincha.' },
    { t: 'p', text: 'Você vai gerar o projeto com os metadados exatos desta formação (Maven, Java 21, Spring Boot 4.1.2), percorrer a árvore de arquivos item por item, entender por que usamos Maven e não Gradle, e rodar a aplicação pela primeira vez com o Maven Wrapper até ler a linha `Started TaskFlowApplication` no console.' },
    { t: 'note', kind: 'tip', title: 'Para acompanhar', text: 'Abra `start.spring.io` em outra aba e faça cada passo junto com a aula. O projeto gerado é o mesmo que você usará até o módulo 7, então vale perder dez minutos agora para não refazer nada depois.' },
  ],

  theory: [
    { t: 'h2', text: 'O Spring Initializr: de onde vem o projeto' },
    { t: 'p', text: 'O **Spring Initializr** é uma ferramenta web mantida pela equipe do Spring que gera um projeto Spring Boot já configurado. Você informa algumas escolhas (build, linguagem, versão, dependências) e recebe um arquivo `.zip` com a árvore completa. Ele existe como site (`start.spring.io`), como API HTTP (que você verá logo abaixo) e como plugin dentro de IDEs como IntelliJ e VS Code.' },
    { t: 'p', text: 'A grande vantagem é que o Initializr aplica as **combinações testadas entre si**: a versão do Boot, a versão do Java e os artefatos dos starters vêm coerentes. Montar o mesmo projeto manualmente exigiria você baixar dezenas de JARs e acertar compatibilidades na mão.' },
    { t: 'table', headers: ['Campo no Initializr', 'Valor usado nesta formação', 'Por quê'], rows: [
      ['Project', 'Maven', 'Gera o `pom.xml` e o wrapper `mvnw` que usaremos no módulo inteiro'],
      ['Language', 'Java', 'A formação é em Java 21'],
      ['Spring Boot', '4.1.2', 'Versão fixada no CONTENT_SPEC desta plataforma'],
      ['Group', 'com.javacademy', 'Raiz do package do projeto'],
      ['Artifact', 'taskflow', 'Nome do JAR gerado: `taskflow-0.0.1-SNAPSHOT.jar`'],
      ['Name', 'TaskFlow', 'O Initializr usa esse nome para criar a classe `TaskFlowApplication`'],
      ['Package name', 'com.javacademy.taskflow', 'Package da classe principal e de todo o código'],
      ['Packaging', 'Jar', 'Aplicação com servidor embutido, empacotada como JAR executável'],
      ['Java', '21', 'LTS, versão oficial desta formação'],
    ] },
    { t: 'p', text: 'Repare na linha do **Artifact**: o valor `taskflow` é o que aparece no nome do JAR final (`target/taskflow-0.0.1-SNAPSHOT.jar`), exatamente o arquivo que a aula 1 mostrou no comando `java -jar`. E a linha do **Name** explica a origem da classe que você já viu: o Initializr capitaliza o nome e acrescenta `Application`, gerando `TaskFlowApplication` dentro do package `com.javacademy.taskflow`.' },
    { t: 'note', kind: 'warn', title: 'Não troque o Boot por uma versão antiga', text: 'Se o site oferecer outras versões, mantenha **4.1.2** (ou a mais próxima da série 4.1.x). Projetos em Boot 3.x usam `spring-boot-starter-web` em vez de `spring-boot-starter-webmvc` e geram um código que não bate com os exemplos deste módulo.' },

    { t: 'h2', text: 'Passo a passo para gerar o projeto' },
    { t: 'ol', items: [
      'Acesse `start.spring.io` e deixe **Maven**, **Java** e a versão **4.1.2** do Boot selecionados.',
      'Preencha Group `com.javacademy`, Artifact `taskflow`, Name `TaskFlow` e Package `com.javacademy.taskflow`.',
      'Clique em **Add dependencies** e pesquise por **Spring Web**: em Boot 4 esse item adiciona o starter `spring-boot-starter-webmvc`.',
      'Confirme que o campo de dependências também lista **spring-boot-starter-test**, incluído automaticamente para os testes.',
      'Clique em **Generate** (ou pressione Ctrl+Enter) para baixar o `taskflow.zip`.',
      'Descompacte em uma pasta de trabalho sua e abra essa pasta (não um arquivo solto) no seu editor.',
    ] },
    { t: 'p', text: 'O pacote já vem com o starter de testes porque o Initializr considera que todo projeto sério tem testes — e, de fato, o módulo 3 inteiro foi sobre JUnit e Mockito. A única dependência que você adiciona manualmente é o **Spring Web**, que entrega o servidor embutido e o suporte a JSON.' },
    { t: 'code', lang: 'bash', caption: 'Terminal — gerar o mesmo projeto pela API do Initializr', code: `curl https://start.spring.io/starter.zip \\
  -d type=maven-project \\
  -d language=java \\
  -d bootVersion=4.1.2 \\
  -d groupId=com.javacademy \\
  -d artifactId=taskflow \\
  -d name=TaskFlow \\
  -d packageName=com.javacademy.taskflow \\
  -d javaVersion=21 \\
  -d dependencies=webmvc \\
  -o taskflow.zip` },
    { t: 'p', text: 'Esse comando faz **exatamente** o mesmo que a interface web, só que por linha de comando: cada `-d` corresponde a um campo da tabela de metadados. Repare em `-d dependencies=webmvc`, que adiciona o starter da web, e em `-d name=TaskFlow`, que garante a classe `TaskFlowApplication`. Essa forma é muito usada em integração contínua, onde não existe alguém clicando na tela.' },
    { t: 'p', text: 'Seja qual for o caminho escolhido, o conteúdo do `.zip` é idêntico. Vamos abri-lo.' },

    { t: 'h2', text: 'A estrutura do projeto, pasta por pasta' },
    { t: 'code', lang: 'plaintext', caption: 'Árvore de arquivos do projeto TaskFlow', code: `taskflow/
├── .gitignore
├── .mvn/
│   └── wrapper/
│       ├── maven-wrapper.jar
│       └── maven-wrapper.properties
├── HELP.md
├── mvnw
├── mvnw.cmd
├── pom.xml
└── src/
    ├── main/
    │   ├── java/
    │   │   └── com/
    │   │       └── javacademy/
    │   │           └── taskflow/
    │   │               └── TaskFlowApplication.java
    │   └── resources/
    │       └── application.properties
    └── test/
        └── java/
            └── com/
                └── javacademy/
                    └── taskflow/
                        └── TaskFlowApplicationTests.java` },
    { t: 'ul', items: [
      '**`src/main/java`** — raiz de todo o código de produção. Aqui dentro, as pastas espelham o package ponto a ponto: `com/javacademy/taskflow` corresponde a `package com.javacademy.taskflow`.',
      '**`src/main/resources`** — arquivos que não são código, mas acompanham a aplicação: `application.properties` (configuração), mensagens e estáticos. Eles entram no classpath junto com as classes.',
      '**`src/test/java`** — raiz dos testes. O `TaskFlowApplicationTests.java` gerado é o teste de fumaça que submete o contexto Spring; ele roda com `./mvnw test`.',
      '**`pom.xml`** — o arquivo de build do Maven: dependências, versões e plugins. É o assunto inteiro da aula seguinte.',
      '**`mvnw` e `mvnw.cmd`** — o Maven Wrapper: o Maven "embutido" no projeto, para Linux/macOS e para Windows respectivamente.',
      '**`.mvn/wrapper`** — onde ficam a versão do Maven usada pelo wrapper e o jar que o baixa. Commite essa pasta no Git.',
      '**`.gitignore` e `HELP.md`** — o primeiro lista o que não deve ir para o repositório (como `target/`); o segundo é um guia rápido gerado pelo Initializr.',
    ] },
    { t: 'p', text: 'Duas ausências importantes. A primeira: **não existe pasta `target/`** ainda — ela só aparece depois do primeiro build, onde o Maven coloca classes compiladas e o JAR pronto, e é sempre regenerada (por isso o `.gitignore` a exclui do versionamento). A segunda: você não vai criar nenhuma pasta de dependências à mão; o Maven cuida disso, como a próxima seção explica.' },
    { t: 'note', kind: 'info', title: 'Onde seus códigos vão morar', text: 'Todo código que escreveremos no módulo 4 nasce dentro de `src/main/java/com/javacademy/taskflow/`: `TaskController`, `TaskService`, `InMemoryTaskRepository` e os demais. Se um arquivo ficar em outro lugar, o package na primeira linha não bate com a pasta e o projeto perde a organização que o Spring espera.' },

    { t: 'h2', text: 'Maven e Gradle: por que usamos Maven aqui' },
    { t: 'p', text: 'O Initializr oferece dois sistemas de build e você precisa escolher um. Os dois fazem o mesmo trabalho essencial — resolver dependências, compilar, testar e empacotar — mas organizam esse trabalho de formas diferentes.' },
    { t: 'table', headers: ['Aspecto', 'Maven', 'Gradle'], rows: [
      ['Arquivo de build', '`pom.xml` em XML', '`build.gradle` em Groovy ou Kotlin DSL'],
      ['Estilo', 'Declarativo: você descreve o que quer, o Maven diz como', 'Mais imperativo: você escreve tarefas com lógica'],
      ['Comandos', 'Ciclo de metas (`compile`, `test`, `package`)', 'Tarefas (`build`, `test`, `assemble`)'],
      ['Wrapper', '`mvnw` / `mvnw.cmd`', '`gradlew` / `gradlew.bat`'],
      ['Peso no mercado Java', 'Padrão histórico na maioria das empresas e na documentação do Spring', 'Muito usado em projetos Android e em times que preferem DSL'],
    ] },
    { t: 'p', text: 'Escolhemos **Maven** por três motivos práticos: a documentação oficial do Spring Boot usa `pom.xml` como padrão, a sintaxe XML declarativa é fácil de ler enquanto você ainda está aprendendo o que é dependência, e a maioria das vagas Java espera que você saia ler um `pom.xml`. Se você já trabalha com Gradle, fique tranquilo: os conceitos desta aula (dependências, escopos, wrapper, ciclo de build) são os mesmos e se traduzem diretamente.' },

    { t: 'h2', text: 'Rodando pela primeira vez' },
    { t: 'p', text: 'Dentro da pasta `taskflow`, o comando abaixo compila o projeto, resolve as dependências e inicia a aplicação:' },
    { t: 'code', lang: 'bash', caption: 'Terminal — iniciar a TaskFlow API pelo wrapper', code: `# Linux e macOS
./mvnw spring-boot:run

# Windows (PowerShell e CMD)
.\\mvnw.cmd spring-boot:run` },
    { t: 'p', text: 'O prefixo `./` (ou `.\\` no Windows) é obrigatório: sem ele, o shell procura um programa chamado `mvnw` nos diretórios do sistema e não encontra. O argumento `spring-boot:run` é uma **meta** (goal) do plugin do Spring Boot dentro do Maven: ela compila a classe principal e a executa com o classpath completo do projeto — por isso você não precisa passar `-cp` nem lembrar de nenhum JAR manualmente.' },
    { t: 'p', text: 'Na **primeira execução**, espere alguns minutos: o Maven ainda não tem as dependências e baixa tudo do Maven Central para a sua pasta local `~/.m2/repository`. Execuções seguintes usam o que já está em cache. Ao final, o console imprime algo nesta forma:' },
    { t: 'code', lang: 'plaintext', caption: 'Saída do console — linhas relevantes de um início bem-sucedido', code: ` :: Spring Boot ::                (v4.1.2)

INFO 21840 --- [           main] c.j.t.TaskFlowApplication          : Starting TaskFlowApplication using Java 21
INFO 21840 --- [           main] o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat initialized with port 8080 (http)
INFO 21840 --- [           main] o.s.b.w.embedded.tomcat.TomcatWebServer  : Tomcat started on port 8080 (http) with context path "/"
INFO 21840 --- [           main] c.j.t.TaskFlowApplication          : Started TaskFlowApplication in 1.843 seconds` },
    { t: 'p', text: 'Leia as linhas na ordem: **`Starting TaskFlowApplication using Java 21`** confirma a versão do JDK em uso; **`Tomcat initialized with port 8080 (http)`** diz que o servidor embutido foi criado na porta padrão; **`Tomcat started on port 8080`** significa que ele já está aceitando conexões; e **`Started TaskFlowApplication in 1.843 seconds`** é o marco final — o container do Spring terminou de subir e a API está no ar. Para parar, pressione Ctrl+C no terminal.' },
    { t: 'p', text: 'Você pode confirmar que o processo está vivo abrindo `http://localhost:8080` no navegador. Ainda não há endpoints (o controller chega na aula 7), então verá a página de erro padrão do Spring Boot — o importante é que **algo** respondeu na porta 8080. Se nada responder, volte ao console e confira se a linha `Started TaskFlowApplication` apareceu.' },
    { t: 'note', kind: 'tip', title: 'O wrapper substitui o Maven instalado', text: 'Não é preciso instalar Maven na máquina: o `mvnw` baixa sozinho a versão registrada em `.mvn/wrapper/maven-wrapper.properties`. Isso garante que você, seu colega e o servidor de build usem exatamente a mesma versão. A aula seguinte mostra o `pom.xml` linha a linha.' },
  ],

  commonMistakes: [
    { title: 'Escolher uma versão de Spring Boot diferente de 4.1.2 no Initializr', text: 'Projetos gerados em 3.x usam o starter `spring-boot-starter-web` e têm outra organização de módulos. Como toda a formação escreve `spring-boot-starter-webmvc` e espera as convenções do Boot 4, trocar a versão faz os exemplos não baterem com o seu projeto. Confira a versão antes de clicar em Generate.' },
    { title: 'Rodar `mvnw` sem o prefixo de caminho', text: 'Digitando apenas `mvnw spring-boot:run`, o shell não encontra o script porque ele está na pasta atual e essa pasta não está no PATH. No Linux e no macOS use `./mvnw`; no Windows use `.\\mvnw.cmd`. Se aparecer "comando não encontrado", quase sempre é isso.' },
    { title: 'Editar arquivos dentro da pasta `target/`', text: 'Tudo em `target/` é apagado e recriado a cada build: classes, recursos e o JAR final. Corrigir um `.class` lá dentro é trabalho perdido. Altere sempre o código em `src/main/java` e deixe o Maven regenerar o resto.' },
    { title: 'Criar o projeto abrindo um arquivo em vez da pasta', text: 'Abrir apenas o `pom.xml` ou um `.java` isolado faz o editor não reconhecer a raiz de fontes, e você perde autocompletar de dependências, navegação entre pacotes e execução de testes. Abra sempre a pasta `taskflow` como raiz do projeto no seu IDE.' },
    { title: 'Ignorar o console assim que a aplicação "parece" rodar', text: 'Erros de porta ocupada, dependência ausente ou falha de auto-configuração aparecem antes da linha `Started TaskFlowApplication`. Se essa linha não existir, a aplicação não subiu — leia o log de cima a baixo procurando `ERROR` antes de tentar qualquer requisição.' },
  ],

  bestPractices: [
    { title: 'Fixe os metadados do projeto e guarde-os com o time', text: 'Maven, Java 21, Boot 4.1.2, Group `com.javacademy`, Artifact `taskflow`: essa combinação deve ser idêntica para todo mundo. Anote-a no README do repositório para que um novo integrante gere um projeto compatível sem perguntar.' },
    { title: 'Use sempre o Maven Wrapper e não o Maven do sistema', text: 'O `mvnw` lê a versão desejada de `.mvn/wrapper/maven-wrapper.properties`, então o build fica reproduzível entre máquinas. Se o `mvn` da sua máquina for de outra versão, ele pode tratar o `pom.xml` de formas diferentes e gerar "funciona na minha máquina".' },
    { title: 'Versione o projeto inteiro, exceto `target/`', text: 'O `.gitignore` gerado já cobre `target/`, `*.iml` e outros artefatos de IDE. Confirme isso antes do primeiro commit: subir uma pasta de build polui o repositório e cria conflitos desnecessários em pull requests.' },
    { title: 'Leia a árvore antes de escrever a primeira classe', text: 'Saber que `src/main/resources` guarda configuração e que `src/test/java` guarda testes evita erros bobos depois, como criar um `application.properties` na raiz ou colocar um teste em `src/main`. Dez segundos olhando a estrutura economizam uma hora de depuração.' },
  ],

  summary: [
    { t: 'p', text: 'Em um minuto: o projeto TaskFlow nasce no Spring Initializr e chega pronto para codar.' },
    { t: 'ul', items: [
      'O **Spring Initializr** (`start.spring.io`) gera o esqueleto do projeto com combinações já testadas de Boot, Java e starters.',
      'Metadados da formação: **Maven, Java 21, Spring Boot 4.1.2**, Group `com.javacademy`, Artifact `taskflow`, package `com.javacademy.taskflow`.',
      '`src/main/java` guarda o código de produção, `src/main/resources` a configuração e `src/test/java` os testes.',
      'As pastas **espelham o package**: `com/javacademy/taskflow` = `package com.javacademy.taskflow`.',
      '`pom.xml` descreve o build; `mvnw` é o Maven Wrapper, que baixa a versão fixada em `.mvn/wrapper`.',
      '**Maven foi escolhido** por ser o padrão da documentação Spring e do mercado Java; Gradle é alternativa válida com os mesmos conceitos.',
      '`./mvnw spring-boot:run` (ou `.\\mvnw.cmd spring-boot:run` no Windows) compila e inicia a aplicação na porta 8080.',
      'O sucesso do início é a linha **`Started TaskFlowApplication in ... seconds`** seguida do anúncio do Tomcat na porta 8080.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você abre o `pom.xml` linha a linha: parent, properties, dependências, escopos e resolução de dependências — e adiciona o `spring-boot-starter-validation` que a aula 10 vai usar.' },
  ],

  exercises: [
    {
      id: 'm4l03e1',
      type: 'mc',
      question: 'Qual conjunto de metadados no Spring Initializr gera exatamente o projeto da TaskFlow API usado nesta formação?',
      options: [
        'Project: Gradle, Language: Java, Boot 4.1.2, Java 17',
        'Project: Maven, Language: Java, Boot 4.1.2, Java 21, Group com.javacademy, Artifact taskflow',
        'Project: Maven, Language: Kotlin, Boot 4.1.2, Java 21',
        'Project: Maven, Language: Java, Boot 4.1.2, Java 26',
      ],
      answer: 1,
      explanation: 'A combinação correta é **Maven, Java 21 e Boot 4.1.2** com Group `com.javacademy` e Artifact `taskflow`, que produz o JAR `taskflow-0.0.1-SNAPSHOT.jar` e a classe `TaskFlowApplication`. A opção 1 está errada porque usa Gradle (geraria `build.gradle`) e Java 17, que não é a versão da formação; a 3 usa Kotlin, que exige sintaxe e build diferentes; a 4 pede Java 26, que não é LTS nem o padrão deste curso.',
    },
    {
      id: 'm4l03e2',
      type: 'tf',
      question: 'No projeto gerado, a pasta `src/main/java/com/javacademy/taskflow` corresponde exatamente ao package declarado na primeira linha de `TaskFlowApplication.java`.',
      answer: true,
      explanation: 'A primeira linha da classe é `package com.javacademy.taskflow;` e cada ponto do package vira uma pasta dentro da raiz de fontes `src/main/java`. Essa correspondência é o que organiza o projeto e é exigida pela convenção de qualquer ferramenta Java: quebrá-la confunde leitura de código, navegação do IDE e varredura de componentes do Spring.',
    },
    {
      id: 'm4l03e3',
      type: 'code',
      question: 'Analise a árvore do projeto. Qual caminho está correto para a classe principal da aplicação?',
      code: `taskflow/
├── pom.xml
└── src/
    ├── main/
    │   ├── java/
    │   │   └── TaskFlowApplication.java
    │   └── resources/
    └── test/
        └── java/
            └── com/javacademy/taskflow/TaskFlowApplicationTests.java`,
      lang: 'plaintext',
      options: [
        'src/main/java/TaskFlowApplication.java',
        'src/main/java/com/javacademy/taskflow/TaskFlowApplication.java',
        'src/test/java/com/javacademy/taskflow/TaskFlowApplication.java',
        'src/main/resources/com/javacademy/taskflow/TaskFlowApplication.java',
      ],
      answer: 1,
      explanation: 'A classe principal é código de produção, então precisa ficar em `src/main/java`, e as pastas devem espelhar o package `com.javacademy.taskflow` — ou seja, `src/main/java/com/javacademy/taskflow/TaskFlowApplication.java`. A opção 1 falha porque ignora a estrutura de pastas do package; a 3 aponta para `src/test/java`, que é exclusivo de testes; a 4 coloca uma classe em `src/main/resources`, pasta reservada para arquivos como `application.properties`, não para `.java`.',
    },
    {
      id: 'm4l03e4',
      type: 'short',
      question: 'Explique a diferença entre o Maven instalado na máquina (`mvn`) e o wrapper do projeto (`./mvnw`).',
      keywords: [
        ['wrapper', 'mvnw'],
        ['versao', 'version', 'fixada', 'pinned', 'maven-wrapper.properties'],
        ['mesma', 'reproduz', 'equipe', 'ambiente', 'computador'],
      ],
      answerText: 'O `mvnw` é o Maven Wrapper embutido no projeto: ele baixa e usa exatamente a versão registrada em `.mvn/wrapper/maven-wrapper.properties`, então toda a equipe e o build de integração compilam com a mesma versão; o `mvn` é o programa instalado na máquina, cuja versão pode variar de uma pessoa para outra.',
      explanation: 'A resposta precisa marcar que o **wrapper pertence ao projeto** e que ele **fixa a versão**. Dizer apenas "um é terminal e o outro é gráfico" está errado: os dois são comandos de linha. O ponto prático é reprodutibilidade — com `mvnw`, o comportamento do build não depende de quem roda nem da máquina usada.',
    },
    {
      id: 'm4l03e5',
      type: 'mc',
      question: 'Durante a execução de `./mvnw spring-boot:run`, aparece a linha `Started TaskFlowApplication in 1.843 seconds`. O que ela confirma?',
      options: [
        'O código-fonte foi compilado para bytecode',
        'O container do Spring subiu, o Tomcat está ouvindo na porta 8080 e a aplicação está pronta para receber requisições',
        'O Tomcat foi instalado separadamente na máquina',
        'Todos os testes automatizados do projeto passaram',
      ],
      answer: 1,
      explanation: '`Started TaskFlowApplication` é o marco final da inicialização: container de beans criado, auto-configuração aplicada e servidor embutido ativo na porta 8080, pronto para HTTP. A opção 1 descreve apenas uma etapa anterior (a compilação), não o estado da aplicação; a 3 contradiz o Spring Boot, que embute o Tomcat dentro do próprio JAR; a 4 confunde subida da aplicação com execução de testes, que acontece em `./mvnw test`.',
    },
  ],

  challenge: {
    id: 'm4l03c1',
    title: 'Verificador da estrutura do projeto',
    fileName: 'VerificadorEstrutura.java',
    prompt: 'Escreva a classe `VerificadorEstrutura` que confere se um diretório tem a estrutura esperada do projeto TaskFlow. O programa recebe a raiz do projeto como primeiro argumento (`args[0]`) e usa `.` (diretório atual) quando nenhum argumento é passado. Para cada um dos cinco caminhos obrigatórios — `pom.xml`, `mvnw`, `src/main/java/com/javacademy/taskflow/TaskFlowApplication.java`, `src/main/resources/application.properties` e `src/test/java/com/javacademy/taskflow/TaskFlowApplicationTests.java` — imprima uma linha alinhada com o caminho e o status `OK` ou `AUSENTE`, usando `Files.exists`. Ao final, imprima `Arquivos ausentes: N`. Exemplo de saída com a estrutura completa: `pom.xml                                     OK` seguido de `Arquivos ausentes: 0`. Use apenas a biblioteca padrão (`java.nio.file`) e Java 21: nenhuma classe do Spring pode ser usada.',
    starterCode: `import java.nio.file.Files;
import java.nio.file.Path;

public class VerificadorEstrutura {

    public static void main(String[] args) {
        Path raiz = Path.of(args.length > 0 ? args[0] : ".");

        // liste aqui os cinco caminhos obrigatorios do projeto TaskFlow

        int ausentes = 0;
        // percorra os caminhos, imprima OK/AUSENTE e conte os ausentes

        System.out.println("Arquivos ausentes: " + ausentes);
    }
}`,
    criteria: [
      'Declara um array com os cinco caminhos: pom.xml, mvnw, src/main/java/com/javacademy/taskflow/TaskFlowApplication.java, src/main/resources/application.properties e src/test/java/com/javacademy/taskflow/TaskFlowApplicationTests.java',
      'Lê a raiz de args[0] com fallback para "." quando o argumento não é informado',
      'Usa Files.exists(raiz.resolve(caminho)) para testar cada caminho declarado',
      'Percorre os caminhos com um laço (for, forEach ou stream) e imprime uma linha por caminho com OK ou AUSENTE',
      'Imprime ao final a contagem total de ausentes no formato Arquivos ausentes: N',
      'O código compila em Java 21 usando apenas classes da biblioteca padrão, sem nenhuma dependência do Spring',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução percorre um array de caminhos, testa cada um com `Files.exists` sobre `raiz.resolve(...)` e soma os ausentes. Repare que o separador `/` funciona em qualquer sistema operacional dentro de `Path.of` e `resolve`.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'VerificadorEstrutura.java',
        code: `import java.nio.file.Files;
import java.nio.file.Path;

public class VerificadorEstrutura {

    public static void main(String[] args) {
        Path raiz = Path.of(args.length > 0 ? args[0] : ".");

        String[] esperados = {
            "pom.xml",
            "mvnw",
            "src/main/java/com/javacademy/taskflow/TaskFlowApplication.java",
            "src/main/resources/application.properties",
            "src/test/java/com/javacademy/taskflow/TaskFlowApplicationTests.java"
        };

        int ausentes = 0;
        for (String caminho : esperados) {
            boolean existe = Files.exists(raiz.resolve(caminho));
            System.out.printf("%-60s %s%n", caminho, existe ? "OK" : "AUSENTE");
            if (!existe) {
                ausentes++;
            }
        }

        System.out.println("Arquivos ausentes: " + ausentes);
    }
}`,
      },
      { t: 'p', text: 'Execute `java VerificadorEstrutura.java ..` apontando para a pasta do projeto gerado: com a árvore correta, a última linha será `Arquivos ausentes: 0`. Mover um arquivo de lugar e rodar de novo mostra imediatamente qual estrutura quebrou — o mesmo cuidado que você terá ao organizar o código do módulo 4.' },
    ],
  },
};
