export default {
  id: 'm4l04',
  moduleId: 'm4',
  number: 4,
  title: 'pom.xml e gerenciamento de dependências',
  durationMinutes: 30,

  objectives: [
    'Analisar as seções do pom.xml e a função de cada uma',
    'Explicar como o Spring Boot herda versões de dependências pelo parent',
    'Descrever o processo de resolução de dependências do Maven, incluindo as transitivas',
    'Diferenciar os escopos de dependência mais usados',
    'Adicionar spring-boot-starter-validation ao projeto da TaskFlow',
  ],

  prerequisites: [
    'Ter concluído a aula "Spring Initializr, estrutura do projeto e Maven"',
    'Ter concluído a aula "Ecossistema Spring: Spring Framework e Spring Boot"',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
    'Reconhecer tags, atributos e aninhamento em um arquivo XML',
  ],

  intro: [
    { t: 'p', text: 'A aula anterior terminou com a árvore do projeto na sua tela. Um dos arquivos que você viu merece atenção especial: o **`pom.xml`**. É ele que diz ao Maven o que compilar, quais bibliotecas baixar e como gerar o JAR final — se ele estiver errado, nada no projeto funciona.' },
    { t: 'p', text: 'Quem está chegando agora costuma copiar blocos de dependências da internet sem entender duas coisas: **por que não existe `<version>` em maioria dos casos** e **de onde vêm as bibliotecas que você nem declarou**. As duas perguntas têm a mesma raiz — o gerenciamento de versões do Spring Boot — e são o núcleo desta aula.' },
    { t: 'p', text: 'Você vai ler um `pom.xml` real linha a linha, acompanhar o caminho que uma dependência percorre do Maven Central até a sua máquina, conhecer os escopos de dependência e adicionar o `spring-boot-starter-validation` que a aula 10 da TaskFlow vai usar.' },
    { t: 'note', kind: 'tip', title: 'Arquivo em mãos', text: 'Abra o `pom.xml` do projeto que você gerou na aula anterior e acompanhe a leitura. Cada bloco de código desta aula corresponde a uma seção real do seu arquivo — a comparação lado a lado vale mais do que a leitura passiva.' },
  ],

  theory: [
    { t: 'h2', text: 'O que é o pom.xml' },
    { t: 'p', text: '`pom` significa **Project Object Model**: um documento XML que descreve o projeto para o Maven. Nele ficam declarados a identidade do artefato (quem é o projeto), as dependências (de que bibliotecas ele precisa), as configurações de build (como compilar e empacotar) e os plugins que executam o trabalho. O Maven lê esse arquivo na raiz do projeto e executa o que ele descreve.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml', code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.1.2</version>
    <relativePath/>
  </parent>

  <groupId>com.javacademy</groupId>
  <artifactId>taskflow</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <name>TaskFlow</name>
  <description>TaskFlow API - API REST de tarefas</description>

  <properties>
    <java.version>21</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>` },
    { t: 'p', text: 'Percorra o arquivo em blocos. O `<parent>` aponta para o `spring-boot-starter-parent` na versão **4.1.2** e herda dele a configuração padrão. Os identificadores do projeto estão em `<groupId>com.javacademy</groupId>` e `<artifactId>taskflow</artifactId>`, que juntos formam a coordenada `com.javacademy:taskflow:0.0.1-SNAPSHOT` — é assim que o Maven se refere ao seu projeto. Em `<properties>` a propriedade `java.version` vale `21`, fazendo o compilador usar Java 21. Em `<dependencies>` estão as duas dependências do Initializr, e o `<build>` registra o `spring-boot-maven-plugin`, dono dos comandos `spring-boot:run` e do empacotamento do JAR executável.' },
    { t: 'note', kind: 'info', title: 'Por que `0.0.1-SNAPSHOT`', text: 'O sufixo `SNAPSHOT` marca uma versão em desenvolvimento, que pode ser sobrescrita a cada build. Em releases definitivos o time troca por uma versão fixa, como `1.0.0`. Não é erro nem placeholder: é a convenção do Maven para versões instáveis.' },

    { t: 'h2', text: 'O parent e a herança de versões' },
    { t: 'p', text: 'A seção `<parent>` é a peça central do gerenciamento de versões. O `spring-boot-starter-parent` é um POM publicado pela equipe do Spring que contém, entre outras coisas, uma tabela gigante de **`dependencyManagement`**: milhares de coordenadas com a versão exata compatível com o Boot 4.1.2. Quando você declara uma dependência sem `<version>`, o Maven procura nessa tabela e aplica a versão de lá.' },
    { t: 'ul', items: [
      '**`dependencyManagement` herdado** — versões de Spring, Jackson, Tomcat, JUnit, Mockito e dezenas de outras bibliotecas já resolvidas para você.',
      '**Configuração de plugins** — o `spring-boot-maven-plugin` e o compilador já chegam com parâmetros sensatos.',
      '**Propriedades padrão** — como `java.version`, que o parent usa para configurar o `maven-compiler-plugin`.',
      '**Filtragem de recursos** — substituição de placeholders em arquivos de `src/main/resources` durante o build.',
    ] },
    { t: 'p', text: 'É por isso que as dependências do bloco anterior não têm `<version>`: a versão é **herdada** e mantida em sincronia pelo próprio parent. Se você fixar uma versão à mão na dependência e depois atualizar o parent, as duas versões brigarão — o projeto até pode compilar, mas combinações não testadas entre bibliotecas são a origem clássica de `NoSuchMethodError` em produção.' },
    { t: 'note', kind: 'warn', title: 'Regra de ouro das versões', text: 'Dependência gerenciada pelo Boot: **não escreva `<version>`**. Só declare versão para bibliotecas que fogem do controle do parent — e, quando isso acontecer, vale revisar se existe uma forma alinhada ao ecossistema antes de forçar a versão.' },

    { t: 'h2', text: 'O que um starter realmente agrega' },
    { t: 'p', text: 'No `pom.xml` você viu duas linhas de starter, mas o que elas puxam por baixo? Um **starter é um pequeno POM** que só declara outras dependências — quando o Maven resolve o starter, ele resolve recursivamente tudo o que está declarado dentro dele.' },
    { t: 'ul', items: [
      '**`spring-boot-starter-webmvc`** — Spring Web e Spring MVC (atender requisições e mapear controllers), servidor Tomcat embutido e Jackson (conversão de objetos em JSON).',
      '**`spring-boot-starter-test`** — JUnit 5, Mockito, AssertJ e o suporte a testes do contexto Spring.',
      '**`spring-boot-starter-validation`** — Bean Validation com o Hibernate Validator, que fornece as anotações de restrição de campos da aula 10.',
    ] },
    { t: 'p', text: 'Ou seja: você declara uma linha e recebe um conjunto testado de bibliotecas. Essa é a promessa do Boot que a aula 1 descreviu em teoria — agora ela está materializada em XML. Vamos cumprir a promessa da aula anterior e adicionar o starter de validação ao projeto:' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (fragmento: dependência de validação)', code: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-validation</artifactId>
</dependency>` },
    { t: 'p', text: 'O bloco entra dentro de `<dependencies>`, ao lado dos outros dois. Repare que ele segue o mesmo formato: `groupId` e `artifactId` identificam o artefato (`org.springframework.boot:spring-boot-starter-validation`) e a **falta de `<version>` é intencional** — a versão vem do parent, como nas demais. O escopo não foi declarado, então vale o padrão `compile` (a próxima seção). Depois de salvar o arquivo, recarregue o projeto no seu IDE para que ele resolva as novas dependências.' },

    { t: 'h2', text: 'Como o Maven resolve uma dependência' },
    { t: 'p', text: 'Quando você roda um build, o Maven executa um processo em etapas para montar o classpath. Entender esse processo explica por que a primeira execução demora e por que depois tudo fica rápido.' },
    { t: 'ol', items: [
      'O Maven lê o `pom.xml` e monta a lista de dependências **diretas** (as que você declarou).',
      'Para cada artefato, ele consulta o **repositório local** em `~/.m2/repository` (no Windows, `C:\\Users\\seu-usuario\\.m2\\repository`).',
      'Se o arquivo não estiver lá, ele **baixa do Maven Central** (ou de outros repositórios configurados) e grava no local para reuso.',
      'Ele então resolve as **dependências transitivas** — as dependências das suas dependências — repetindo o processo até fechar a árvore completa.',
    ] },
    { t: 'p', text: 'O comando abaixo mostra o resultado final desse processo:' },
    { t: 'code', lang: 'bash', caption: 'Terminal — explorando o grau de dependências', code: `./mvnw dependency:tree

# apenas as dependências vindas do Spring Boot
./mvnw dependency:tree -Dincludes=org.springframework.boot` },
    { t: 'p', text: 'A meta `dependency:tree` imprime a árvore montada. Em um projeto recém-gerado com os três starters (webmvc, test e validation), a saída tem esta forma:' },
    { t: 'code', lang: 'plaintext', caption: 'Terminal — saída de ./mvnw dependency:tree (fragmento)', code: `[INFO] com.javacademy:taskflow:jar:0.0.1-SNAPSHOT
[INFO] +- org.springframework.boot:spring-boot-starter-webmvc:jar:4.1.2:compile
[INFO] |  +- org.springframework.boot:spring-boot-starter:jar:4.1.2:compile
[INFO] |  \\- org.springframework.boot:spring-boot-starter-tomcat:jar:4.1.2:compile
[INFO] +- org.springframework.boot:spring-boot-starter-validation:jar:4.1.2:compile
[INFO] \\- org.springframework.boot:spring-boot-starter-test:jar:4.1.2:test` },
    { t: 'p', text: 'Compare com o que você declarou: três dependências no `pom.xml`, mais itens na árvore. As linhas aninhadas sob `spring-boot-starter-webmvc` (marcadas com `|` e `.\\`) são **transitivas** — você não as pediu, mas o starter as declara e o Maven as baixa automaticamente. O sufixo final de cada linha é o **escopo**: `:compile` significa que vai para o classpath de produção e `:test` apenas para os testes.' },
    { t: 'note', kind: 'info', title: 'O repositório local é o seu cache', text: 'Cada JAR baixado fica em `~/.m2/repository` para sempre (ou até você limpar). Por isso a segunda build é instantânea: não há download. Em ambientes de integração contínua, esse cache costuma ser pré-populado ou persistido entre execuções para acelerar os builds.' },

    { t: 'h2', text: 'Escopos de dependência' },
    { t: 'p', text: 'O escopo define **em quais fases** a dependência está presente. Os quatro mais comuns:' },
    { t: 'table', headers: ['Escopo', 'Onde está presente', 'Uso típico na TaskFlow'], rows: [
      ['`compile` (padrão)', 'Compilação, testes e execução — vai para o JAR', 'Os starters `webmvc` e `validation`'],
      ['`test`', 'Apenas no classpath de testes; fica fora do JAR de produção', '`spring-boot-starter-test`'],
      ['`runtime`', 'Não é usada para compilar seu código, mas é necessária na execução', 'Drivers de banco no módulo 5'],
      ['`provided`', 'Fornecida pelo ambiente em tempo de execução (servidor, JDK)', 'Raramente usada em projeto com servidor embutido'],
    ] },
    { t: 'p', text: 'A distinção `compile` × `test` é a que mais importa agora: o `spring-boot-starter-test` existe enquanto você roda `./mvnw test` e **desaparece do JAR final** gerado por `./mvnw package`. Sem esse escopo, cada publicação levaria JUnit e Mockito para produção à toa — peso extra e superfície de segurança desnecessária.' },
    { t: 'p', text: 'Vale registrar o papel do plugin do `<build>`: o `spring-boot-maven-plugin` cria o **JAR executável**, empacotando suas classes junto com todas as dependências de escopo `compile` e com um manifesto que aponta a classe principal. É ele que permite o `java -jar target/taskflow-0.0.1-SNAPSHOT.jar` que você viu na aula 1 e o `./mvnw spring-boot:run` que você rodou na aula anterior.' },

    { t: 'h2', text: 'mvnw versus Maven instalado' },
    { t: 'p', text: 'O wrapper é composto por dois scripts (`mvnw` e `mvnw.cmd`) e pela configuração em `.mvn/wrapper/maven-wrapper.properties`. Na primeira execução, o script lê esse arquivo, baixa a versão indicada e a usa em seguida:' },
    { t: 'code', lang: 'properties', caption: 'maven-wrapper.properties', code: `distributionUrl=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip
wrapperUrl=https://repo.maven.apache.org/maven2/org/apache/maven/wrapper/maven-wrapper/3.3.2/maven-wrapper-3.3.2.jar` },
    { t: 'p', text: 'A linha `distributionUrl` é a âncora da reprodutibilidade: ela aponta para a **Apache Maven 3.9.9** exata, independentemente do que esteja instalado (ou não) na máquina de quem clona o repositório. A `wrapperUrl` baixa o próprio script auxiliar do wrapper. Por isso o conselho da aula anterior — usar `./mvnw` sempre — se sustenta: o build não depende do ambiente, e sim do projeto.' },
    { t: 'note', kind: 'tip', title: 'Se você já tem Maven instalado', text: 'Manter o `mvn` do sistema não atrapalha, mas os builds do projeto devem usar o `./mvnw`. Diferenças de versão entre as duas ferramentas produzem resultados distintos para o mesmo `pom.xml` — e "funciona na minha máquina" é exatamente o tipo de problema que o wrapper elimina.' },
  ],

  commonMistakes: [
    { title: 'Declarar `<version>` em dependência gerenciada pelo parent', text: 'Escrever `<version>4.1.2</version>` na dependência do starter é redundante e cria um ponto de conflito: ao atualizar o `spring-boot-starter-parent`, a versão fixada à mão continua antiga e as bibliotecas saem de sincronia. A correção é apagar a tag e deixar o `dependencyManagement` do parent trabalhar.' },
    { title: 'Errar o `artifactId` do starter e não perceber', text: 'Digitando `spring-boot-starter-web` (nome antigo, do Boot 3) ou `spring-boot-starter-wevmc`, o Maven falha com `Could not resolve dependencies` ou puxa a biblioteca errada. Copie o nome exato do documento da versão 4: `spring-boot-starter-webmvc`. O erro aparece no primeiro build, mas muita gente tenta "consertar" o código em vez de ler a mensagem.' },
    { title: 'Adicionar a dependência e não recarregar o projeto no IDE', text: 'O `pom.xml` muda, mas o classpath do editor só muda quando você força a reimportação (ícone de reload no Maven/Gradle da IDE). Sem isso, as classes do novo starter continuam inexistentes para o autocompletar e o código falha em vermelho mesmo com o build do terminal funcionando.' },
    { title: 'Tirar o `<scope>test</scope>` do starter de testes', text: 'Sem o escopo, o `spring-boot-starter-test` assume escopo `compile` e vai para o JAR de produção: a imagem final fica maior, bibliotecas de teste são carregadas à toa e o time de segurança pergunta por que JUnit está no runtime. Restaure `<scope>test</scope>` — é uma linha que protege o artefato final.' },
    { title: 'Limpar `~/.m2/repository` achando que resolve tudo', text: 'Apagar o repositório local força downloads novamente, mas não corrige erros de versão nem de escopo: o problema continua escrito no `pom.xml`. Use a limpeza apenas em downloads corrompidos (`./mvnw dependency:purge-local-repository`) e diagnostique conflitos com `dependency:tree`.' },
  ],

  bestPractices: [
    { title: 'Deixe o Spring Boot gerenciar as versões', text: 'Nenhuma dependência de starter deve ter `<version>`: o parent garante compatibilidade testada entre todas elas. Declare versão somente para bibliotecas externas ao ecossistema e registre no comentário do time por que aquela versão específica foi escolhida.' },
    { title: 'Comente o papel de cada dependência no `pom.xml`', text: 'Em projetos reais o `pom.xml` cresce. Um comentário de uma linha explicando para que serve cada starter ("JSON e web", "testes") reduz o tempo de leitura de qualquer pessoa que entrar no projeto — inclusive você, três meses depois.' },
    { title: 'Diagnostique conflitos com `dependency:tree`, não com tentativa e erro', text: 'Quando uma classe aparece em duas versões no classpath, a árvore de dependências mostra de onde cada uma veio e qual caminho a puxou. Esse comando transforma um erro misterioso de `NoSuchMethodError` em uma linha identificável no XML.' },
    { title: 'Mantenha o wrapper versionado no Git', text: 'Commite a pasta `.mvn/wrapper`, os scripts `mvnw` e `mvnw.cmd` e o `maven-wrapper.properties`. Assim, qualquer pessoa (ou pipeline) que clonar o repositório reproduz o mesmo build sem instalar nada previamente.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo rápido: o `pom.xml` é o manual de construção do projeto, e o Spring Boot assume boa parte dele.' },
    { t: 'ul', items: [
      'O `pom.xml` (Project Object Model) declara identidade do projeto, dependências, propriedades e plugins do build.',
      'O `<parent>` (`spring-boot-starter-parent` 4.1.2) traz o `dependencyManagement` com as versões compatíveis com o Boot.',
      'Dependências gerenciadas **não levam `<version>`**: a versão é herdada do parent.',
      'Um **starter** é um POM que agrega outras dependências: `webmvc` traz MVC, Tomcat e Jackson; `validation` traz o Hibernate Validator.',
      'A resolução segue: lista direta → repositório local `~/.m2` → download do Maven Central → **dependências transitivas**.',
      '`./mvnw dependency:tree` mostra a árvore final e o **escopo** de cada artefato.',
      'Escopo `test` fica fora do JAR de produção; escopo `compile` (padrão) vai para dentro dele.',
      'O `mvnw` usa a versão fixada em `maven-wrapper.properties`, tornando o build reproduzível entre máquinas.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Com o projeto montado e as dependências resolvidas, a aula 5 muda de assunto: você vai aprender o protocolo HTTP e o estilo REST que a TaskFlow API falará com seus clientes.' },
  ],

  exercises: [
    {
      id: 'm4l04e1',
      type: 'mc',
      question: 'Em um projeto Spring Boot, de onde vem a versão aplicada a uma dependência declarada sem a tag <version>?',
      options: [
        'Da tag <properties> do próprio pom.xml',
        'Do <parent> spring-boot-starter-parent, que mantém o gerenciamento de versões',
        'Do Maven Central, que sempre usa a versão mais recente',
        'De um arquivo de configuração do sistema operacional',
      ],
      answer: 1,
      explanation: 'O `<parent>` aponta para o `spring-boot-starter-parent`, que contém uma tabela de `dependencyManagement` com a versão testada para cada artefato; quando falta `<version>`, o Maven consulta essa tabela. A opção 1 está errada porque `<properties>` define variáveis (como `java.version`), não versões de dependências; a 3 contradiz o funcionamento do Maven, que não escolhe "a mais recente" por conta própria; a 4 não existe — versão de biblioteca nunca vem do sistema operacional.',
    },
    {
      id: 'm4l04e2',
      type: 'code',
      question: 'Um colega enviou este trecho do `pom.xml` da TaskFlow. Qual é o problema?',
      code: `<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.1.2</version>
</parent>

<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
    <version>4.1.2</version>
  </dependency>
</dependencies>`,
      lang: 'xml',
      options: [
        'Falta a tag <scope> em todas as dependências, sem ela o XML é inválido',
        'A tag <version> dentro da dependência é redundante: a versão já vem herdada do parent e pode sair de sincronia',
        'O artifactId está errado: deveria ser spring-boot-starter-web',
        'A tag <parent> precisa aparecer depois de <dependencies>',
      ],
      answer: 1,
      explanation: 'Com o `spring-boot-starter-parent` declarado, a versão da dependência é herdada automaticamente, e fixar `<version>4.1.2</version>` à mão cria um ponto de conflito para quando o parent for atualizado. `<scope>` é opcional (o padrão é `compile`), derrubando a opção 1; o artifactId correto do Boot 4 é `spring-boot-starter-webmvc`, e não o antigo `spring-boot-starter-web`, derrubando a 3; e no Maven o `<parent>` pode aparecer antes de `<dependencies>` — na verdade é a ordem esperada, derrubando a 4.',
    },
    {
      id: 'm4l04e3',
      type: 'tf',
      question: 'A dependência `spring-boot-starter-test` declarada com `<scope>test</scope>` não é incluída no JAR de produção gerado por `./mvnw package`.',
      answer: true,
      explanation: 'Escopo `test` significa que a dependência só está presente no classpath durante a execução dos testes; o empacotamento final não a inclui. É exatamente por isso que o JUnit e o Mockito ficam disponíveis em `./mvnw test` mas não viajam para produção. Se o escopo fosse `compile` (o padrão), a biblioteca entraria no JAR — por isso removê-lo por engano é um erro real, e não apenas cosmético.',
    },
    {
      id: 'm4l04e4',
      type: 'short',
      question: 'Descreva, em etapas, como o Maven resolve uma dependência declarada pela primeira vez em um projeto recém-criado.',
      keywords: [
        ['repositorio local', 'repositorio do usuario', '~/.m2', '.m2'],
        ['maven central', 'central', 'download', 'baixa', 'baixar'],
        ['transitiv', 'dependencias das dependencias', 'arvore'],
      ],
      answerText: 'Primeiro o Maven consulta o repositório local (~/.m2/repository); se o artefato não estiver lá, ele baixa do Maven Central e grava no local; em seguida resolve também as dependências daquela dependência (as transitivas), repetindo o processo até montar a árvore completa usada no build.',
      explanation: 'A resposta precisa marcar os três elementos: **repositório local** como primeira parada, **download** do repositório remoto (Maven Central) quando falta, e **dependências transitivas** resolvidas recursivamente. Dizer apenas "ele baixa da internet" de fora a etapa do cache local; dizer "baixa tudo que o pom.xml pede" ignora as transitivas, que são justamente a razão de uma única declaração puxar dezenas de JARs.',
    },
    {
      id: 'm4l04e5',
      type: 'mc',
      question: 'Qual é a função do spring-boot-maven-plugin declarado na seção <build> do pom.xml?',
      options: [
        'Baixar as dependências do Maven Central durante o build',
        'Empacotar a aplicação em um JAR executável com as dependências embutidas e permitir o comando spring-boot:run',
        'Compilar o código-fonte para bytecode automaticamente',
        'Executar os testes do projeto a cada build',
      ],
      answer: 1,
      explanation: 'O `spring-boot-maven-plugin` executa as metas específicas do Boot: `spring-boot:run` inicia a aplicação a partir do código-fonte e a meta `repackage` gera o JAR executável com tudo dentro, habilitando o `java -jar`. Baixar dependências é papel do próprio Maven (a opção 1); compilar é do `maven-compiler-plugin` (opção 3); e rodar testes é do `maven-surefire-plugin` (opção 4) — plugins que já vêm no parent, mas não são o que a pergunta perguntou.',
    },
  ],

  challenge: {
    id: 'm4l04c1',
    title: 'Completando o pom.xml da TaskFlow',
    fileName: 'pom.xml',
    prompt: 'Complete o `pom.xml` da TaskFlow API seguindo as regras de gerenciamento de dependências do Spring Boot. Requisitos: (1) mantenha o `<parent>` com `spring-boot-starter-parent` na versão 4.1.2 e a propriedade `java.version` com valor 21; (2) acrescente a dependência `spring-boot-starter-validation` **sem** a tag `<version>`; (3) mantenha `spring-boot-starter-test` com `<scope>test</scope>`; (4) adicione um comentário de uma linha acima de cada uma das três dependências explicando o papel dela no projeto; (5) mantenha o `spring-boot-maven-plugin` dentro de `<build><plugins>`. Resultado esperado: `./mvnw compile` conclui sem erros e `./mvnw dependency:tree` lista os três starters, com `spring-boot-starter-test` marcado com escopo `test`.',
    starterCode: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.1.2</version>
    <relativePath/>
  </parent>

  <groupId>com.javacademy</groupId>
  <artifactId>taskflow</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <name>TaskFlow</name>
  <description>TaskFlow API - API REST de tarefas</description>

  <properties>
    <java.version>21</java.version>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`,
    criteria: [
      'A dependência spring-boot-starter-validation aparece dentro de <dependencies> com groupId org.springframework.boot e sem nenhuma tag <version>',
      'A dependência spring-boot-starter-test mantém a tag <scope>test</scope> intacta',
      'Cada uma das três dependências tem um comentário XML de uma linha acima descrevendo sua função',
      'O <parent> continua com spring-boot-starter-parent na versão 4.1.2 e <properties> mantém java.version 21',
      'A seção <build> continua declarando o spring-boot-maven-plugin dentro de <plugins>',
      'O XML resultante está bem formado: tags de abertura e fechamento corretas e nenhum texto fora dos elementos',
    ],
    modelSolution: [
      { t: 'p', text: 'A única alteração estrutural é a nova dependência, inserida sem `<version>`; o resto do arquivo permanece como o Initializr gerou. Os comentários ficam acima de cada bloco, dentro de `<dependencies>`.' },
      {
        t: 'code',
        lang: 'xml',
        caption: 'pom.xml',
        code: `<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 https://maven.apache.org/xsd/maven-4.0.0.xsd">
  <modelVersion>4.0.0</modelVersion>

  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.1.2</version>
    <relativePath/>
  </parent>

  <groupId>com.javacademy</groupId>
  <artifactId>taskflow</artifactId>
  <version>0.0.1-SNAPSHOT</version>
  <name>TaskFlow</name>
  <description>TaskFlow API - API REST de tarefas</description>

  <properties>
    <java.version>21</java.version>
  </properties>

  <dependencies>
    <!-- Servidor embutido, mapeamento de endpoints e Jackson (JSON) -->
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>

    <!-- Bean Validation com Hibernate Validator, usado na aula 10 -->
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>

    <!-- JUnit 5, Mockito e suporte a testes: so durante os testes -->
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>`,
      },
      { t: 'p', text: 'Note que a validação entra como qualquer outra dependência de starter: coordenada completa, versão herdada. A partir de agora, `./mvnw dependency:tree` mostrará `spring-boot-starter-validation:jar:4.1.2:compile` ao lado dos demais — e as anotações de restrição da aula 10 estarão disponíveis no classpath.' },
    ],
  },
};
