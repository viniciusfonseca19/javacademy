export default {
  id: 'm5l02',
  moduleId: 'm5',
  number: 2,
  title: 'PostgreSQL: tipos de dados e configuração da conexão',
  durationMinutes: 36,

  objectives: [
    'Instalar o PostgreSQL 17 localmente e criar o banco taskflow usando o psql',
    'Relacionar os tipos de dados do PostgreSQL aos tipos equivalentes em Java',
    'Explicar o papel do JDBC entre a aplicação Java e o banco de dados',
    'Configurar spring.datasource.* e as dependências de persistência no pom.xml',
    'Diagnosticar uma falha de conexão a partir das mensagens exibidas no log',
  ],

  prerequisites: [
    'Ter concluído a aula "Bancos relacionais e fundamentos de SQL"',
    'Ter concluído a aula "pom.xml e gerenciamento de dependências" do módulo 4',
    'Rodar a TaskFlow API com ./mvnw spring-boot:run e ler o log de inicialização até o fim',
    'Editar arquivos de configuração do projeto, como o application.properties',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você escreveu SQL à mão no `psql` e viu o que um banco relacional faz. Agora é a hora de ligar as duas pontas: **instalar o PostgreSQL na sua máquina**, entender que tipos de dado ele oferece e como cada um conversa com um tipo do Java, e configurar a TaskFlow API para se conectar a esse banco.' },
    { t: 'p', text: 'O que muda no projeto é mínimo e cirúrgico: o `pom.xml` ganha duas dependências de persistência e o `application.properties` ganha as propriedades `spring.datasource.*`. **Nenhum endpoint, nenhuma classe de serviço e nenhuma validação é alterada** — a primeira entidade JPA só aparece na aula seguinte, quando você verá o que a conexão permite fazer.' },
    { t: 'p', text: 'Nesta aula você passa pela instalação do PostgreSQL 17 e pela criação do banco `taskflow`, monta a tabela de correspondência entre tipos do banco e tipos do Java (inclusive por que dinheiro não vai em `double`), entende as cinco etapas do JDBC, escreve a configuração do Spring e reconhece a linha de log que confirma a primeira conexão bem-sucedida.' },
    { t: 'note', kind: 'tip', title: 'Banco local, não container', text: 'Aqui o PostgreSQL é instalado na sua máquina de propósito: você vê o serviço rodando, o `psql` como cliente e o banco como processo separado. No módulo 7 este mesmo banco rodará em container, com ambiente reproduzível para toda a equipe — as propriedades que você escrever hoje são reaproveitadas lá.' },
  ],

  theory: [
    { t: 'h2', text: 'Instalando o PostgreSQL 17' },
    { t: 'p', text: 'O PostgreSQL é um banco de código aberto, mantido por uma comunidade ativa desde 1996, e a versão usada nesta formação é a **17**. Ele roda como um **serviço** (daemon): fica ligado mesmo quando nenhuma aplicação Java está aberta, escutando conexões na porta padrão `5432`. O `psql` é apenas o cliente de linha de comando que conversa com esse serviço.' },
    { t: 'ol', items: [
      'Baixe o instalador oficial em postgresql.org, escolhendo a versão 17 do seu sistema (Windows, macOS ou Linux).',
      'Execute o instalador mantendo a porta padrão 5432 e as demais opções sugeridas.',
      'Defina a senha do usuário superusuário `postgres` e **anote-a**: ela entra no application.properties daqui a pouco.',
      'Mantenha a opção de inicializar o serviço do banco junto com a máquina, para não precisar ligar tudo manualmente.',
      'Confirme a instalação abrindo um terminal e digitando `psql --version`.',
    ] },
    { t: 'code', lang: 'bash', caption: 'Terminal e psql — criando o banco taskflow', code: `# abre o cliente como superusuario (pede a senha definida no instalador)
psql -U postgres

# dentro do psql: cria o banco da aplicacao e conecta nele
CREATE DATABASE taskflow;
\\c taskflow

# lista as tabelas do banco recem-criado
\\dt` },
    { t: 'p', text: 'Leia o bloco em três etapas: `psql -U postgres` inicia o cliente informando o usuário (o instalador já deixou esse usuário na variável de ambiente `PATH`); `CREATE DATABASE taskflow;` cria o banco — repare no ponto e vírgula, sem ele o `psql` simplesmente continua esperando a linha acabar; e `\\c taskflow` e `\\dt` são **meta-comandos do próprio cliente** (começam com barra invertida), que reconectam ao banco e listam as tabelas. Se você executou o script da aula anterior, `\\dt` mostra a tabela `task`; se não, a lista sai vazia — tudo bem, ela será criada na próxima aula.' },

    { t: 'h2', text: 'Tipos de dados do PostgreSQL e seus equivalentes em Java' },
    { t: 'p', text: 'Cada coluna tem um tipo, e o tipo decide o que o banco aceita guardar e como armazena. Como o JPA vai traduzir essas colunas em campos Java (a partir da próxima aula), vale fixar a correspondência agora — ela é a ponte entre os dois mundos.' },
    { t: 'table', headers: ['PostgreSQL', 'Java', 'Uso na TaskFlow'], rows: [
      ['`BIGINT`', '`Long`', '`id` da tabela `task`, gerado pelo banco'],
      ['`VARCHAR(n)`', '`String`', '`title`, com limite explícito de 100 caracteres'],
      ['`TEXT`', '`String`', '`description`, texto de tamanho livre'],
      ['`BOOLEAN`', '`boolean`', 'flags como tarefa arquivada (usadas mais adiante)'],
      ['`NUMERIC(p,s)`', '`BigDecimal`', 'valores monetários: preço, saldo, total'],
      ['`TIMESTAMP`', '`LocalDateTime`', '`created_at`: data e hora, sem fuso'],
      ['`INTEGER`', '`int`', 'contadores pequenos, como número de tentativas'],
    ] },
    { t: 'p', text: 'Duas escolhas merecem explicação. Dinheiro nunca vai em `double`: o tipo de ponto flutuante binário não representa decimal exato — 0,1 vira um valor ligeiramente aproximado, e a diferença acumula em cada soma até virar centavos perdidos. Por isso o padrão é `NUMERIC` no banco e **`BigDecimal`** no Java: decimal exato, com escala definida. A segunda é `TIMESTAMP` com `LocalDateTime`: data e hora **sem** fuso horário, o suficiente para `created_at` quando o servidor e a aplicação operam no mesmo fuso.' },
    { t: 'p', text: 'E quanto a `TEXT` versus `VARCHAR(n)`? A diferença prática é a restrição: `VARCHAR(100)` **recusa** a inserção de um título com 101 caracteres, enquanto `TEXT` aceita qualquer tamanho. A performance entre os dois é praticamente igual nos bancos atuais. A regra é simples: quando a regra de negócio define um limite (título de até 100), use `VARCHAR` com esse limite — ele documenta e impõe a regra; quando o tamanho é livre, use `TEXT`.' },

    { t: 'h2', text: 'JDBC: a ponte entre Java e o banco' },
    { t: 'p', text: '**JDBC** (Java Database Connectivity) é a API do pacote `java.sql` que padroniza como qualquer aplicação Java fala com qualquer banco relacional: você escreve o mesmo código e troca apenas a URL e o driver. São cinco etapas — abrir uma `Connection`, preparar um statement com SQL fixo, executar, ler o resultado e fechar. O Spring faz isso por baixo dos panos, mas quem entende as cinco etapas nunca fica perdido diante de um erro de conexão.' },
    { t: 'code', lang: 'java', caption: 'ConexaoJdbc.java', code: `import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;

public class ConexaoJdbc {

    public static void main(String[] args) throws Exception {
        String url = "jdbc:postgresql://localhost:5432/taskflow";
        String usuario = "postgres";
        String senha = "minha-senha";

        try (Connection conn = DriverManager.getConnection(url, usuario, senha);
             PreparedStatement ps = conn.prepareStatement("SELECT version()")) {
            ResultSet rs = ps.executeQuery();
            if (rs.next()) {
                System.out.println(rs.getString(1));
            }
        }
    }
}` },
    { t: 'p', text: 'Acompanhe as linhas-chave: a `url` segue o padrão `jdbc:postgresql://host:porta/banco` e identifica exatamente o que você criou no `psql`; `DriverManager.getConnection(url, usuario, senha)` abre a conexão (a primeira vez que o driver entra em cena); `prepareStatement("SELECT version()")` monta o statement com **SQL fixo** — quando um valor externo entrar, ele usa o placeholder `?`, que é a defesa contra SQL injection vista na aula anterior; `executeQuery()` executa e devolve um `ResultSet`; `rs.next()` avança para a primeira linha e `rs.getString(1)` lê a primeira coluna. O `try` com recursos fecha conexão e statement automaticamente, a mesma técnica do try-with-resources do módulo 3. Para rodar este exemplo, o driver `org.postgresql:postgresql` precisa estar no classpath — é uma das dependências que você adiciona na próxima seção.' },

    { t: 'h2', text: 'Configurando a conexão no Spring Boot' },
    { t: 'p', text: 'No dia a dia, você não escreve `DriverManager` à mão: o Spring Boot cria um **bean `DataSource`** — um pool de conexões reutilizáveis — e o Spring Data JPA usa esse bean para tudo. A configuração inteira mora em `src/main/resources/application.properties`.' },
    { t: 'code', lang: 'properties', caption: 'application.properties', code: `spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow
spring.datasource.username=postgres
spring.datasource.password=minha-senha` },
    { t: 'p', text: 'As três linhas são diretas: `spring.datasource.url` recebe exatamente a mesma URL usada no exemplo de JDBC, com host, porta e nome do banco `taskflow`; `username` e `password` são as credenciais definidas na instalação. Repare que **não existe** `spring.datasource.driver-class-name`: o Spring Boot identifica o driver automaticamente pela URL, então essa linha é opcional — escreva-a apenas se quiser forçar um driver específico.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (fragmento: dependências de persistência)', code: `<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>

<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>` },
    { t: 'p', text: 'As duas dependências têm papéis diferentes. O `spring-boot-starter-data-jpa` traz o Spring Data JPA e o **Hibernate**, a implementação que fará o SQL pela sua aplicação — é ele que permite existirem repositories nas próximas aulas. Já `org.postgresql:postgresql` é o **driver JDBC** oficial, a ponte real entre a JVM e o servidor; note que ele não tem `<version>`: a versão é gerenciada pelo `spring-boot-starter-parent`, a mesma lógica do `pom.xml` que você estudou no módulo 4. O `<scope>runtime</scope>` existe porque o seu código nunca importa classes desse pacote — ele só é necessário em tempo de execução.' },
    { t: 'note', kind: 'warn', title: 'Senha no código-fonte', text: 'Para estudar, colocar a senha direto no `application.properties` é aceitável. Em projeto real, a senha não vai para o repositório: ela é fornecida por variável de ambiente ou por configuração do servidor. Guarde esse hábito desde já — credencial versionada é vazamento garantido.' },

    { t: 'h2', text: 'Por que PostgreSQL de verdade, e não H2' },
    { t: 'p', text: 'Muitos tutoriais usam o **H2**, um banco que roda dentro da própria JVM, sem instalação. Ele é ótimo para testes rápidos, mas usar o H2 como banco principal desta etapa ensinaria um dialeto diferente do que você usará em produção — e a diferença entre bancos é exatamente onde aparecem os bugs que só se descobrem tarde.' },
    { t: 'ul', items: [
      'Sintaxe e tipos variam entre dialetos: o que funciona no H2 pode falhar no PostgreSQL, e vice-versa.',
      'Conversão de datas, ordenação de texto e regras de concorrência mudam de banco para banco — são detalhes que só aparecem com o banco real em uso.',
      'O H2 continua útil em testes automatizados, onde a velocidade importa mais do que a fidelidade com o banco de produção.',
    ] },

    { t: 'h2', text: 'A primeira conexão bem-sucedida' },
    { t: 'p', text: 'Com o serviço do banco ligado, o `application.properties` preenchido e as dependências no `pom.xml`, execute `./mvnw spring-boot:run`. Se tudo estiver certo, o pool de conexões abre **antes** da aplicação ficar pronta, e o log confirma as duas coisas nesta ordem:' },
    { t: 'code', lang: 'plaintext', caption: 'Log de inicialização com a conexão ativa (fragmento)', code: `INFO 4821 --- [           main] com.zaxxer.hikari.HikariDataSource       : HikariPool-1 - Start completed.
INFO 4821 --- [           main] c.j.t.TaskFlowApplication               : Started TaskFlowApplication in 2.412 seconds` },
    { t: 'p', text: 'A primeira linha, `HikariPool-1 - Start completed`, é a confirmação de que o **pool de conexões** (HikariCP, o padrão do Spring Boot) conseguiu falar com o PostgreSQL — ou seja, URL, porta, usuário e senha estão corretos. A segunda, `Started TaskFlowApplication in 2.412 seconds`, diz que a aplicação está no ar. O número do processo e o tempo variam em cada execução; o formato das linhas pode mudar entre versões, mas o essencial é a ordem: **pool primeiro, aplicação depois**.' },
    { t: 'ul', items: [
      '`password authentication failed` para o usuário: a senha digitada no instalador não é a que está no properties.',
      '`Connection refused` na porta 5432: o serviço do banco está parado ou ele escuta em outra porta.',
      '`database taskflow does not exist`: o `CREATE DATABASE taskflow` foi pulado.',
      'Erro de `HikariPool` **antes** da linha `Started`: a aplicação não subiu — leia a exceção que aparece logo acima no log.',
    ] },

    { t: 'h2', text: 'O que vem a seguir' },
    { t: 'p', text: 'A conexão está pronta, mas a aplicação ainda não usa nada dela: não há nenhuma classe marcada para persistência. Na aula "ORM, JPA e Hibernate: criando entidades" você cria a entidade `Task` — a mesma do módulo 4, agora com anotações —, e o Hibernate passa a gerar sozinho o `CREATE TABLE` e os `INSERT` que você escreveu à mão nas aulas anteriores. O controller e o service continuam intactos; a novidade toda fica na camada de persistência.' },
  ],

  commonMistakes: [
    { title: 'Deixar o serviço do banco parado e culpar a aplicação', text: 'Antes de investigar o `application.properties`, confirme que o PostgreSQL está rodando: no Windows, verifique o serviço no gerenciador; no terminal, teste `psql --version` e tente entrar com `psql -U postgres`. Metade dos erros de conexão que parecem problema de código são simplesmente o servidor de banco desligado ou em outra porta.' },
    { title: 'Trocar o nome do banco ou da porta na URL', text: 'A URL `jdbc:postgresql://localhost:5432/taskflow` tem três partes que precisam bater com a realidade: host, porta e **nome do banco**. Digitar `taskflo` ou `taskflow_dev` gera `database does not exist`, mesmo com usuário e senha corretos. Confira o nome com `\\l` no `psql`.' },
    { title: 'Achar que o driver precisa de versão no pom.xml', text: 'Escrever `<version>` na dependência `org.postgresql:postgresql` costuma ser copia de tutorial antigo: o Spring Boot **gerencia a versão** desse driver, e uma versão escrita à mão pode inclusive conflitar com a testada pelo Boot. Deixe a linha sem `<version>`, como nos demais artefatos do projeto.' },
    { title: 'Usar double para valores monetários', text: 'Como o `double` não representa decimal exato, somas de preço arredondam para valores ligeiramente errados que crescem a cada operação. O par correto é `NUMERIC` no PostgreSQL e `BigDecimal` no Java — o JPA traduz um para o outro sem custo adicional.' },
    { title: 'Parar de ler o log depois de ver a linha Started', text: 'Avisos de conexão, propriedades desconhecidas e pool sem conectar aparecem **antes** da aplicação ficar pronta. Leia o console de cima a baixo procurando por WARN e ERROR: uma aplicação que inicia não significa uma aplicação conectada ao banco.' },
  ],

  bestPractices: [
    { title: 'Confirme o banco no terminal antes de rodar a aplicação', text: 'Um `psql -U postgres` seguido do meta-comando `\\l` leva segundos e responde se o serviço está no ar, se o banco `taskflow` existe e quais tabelas ele tem. Diagnosticar o banco separado da aplicação corta o problema pela metade.' },
    { title: 'Mantenha as credenciais em um só lugar', text: 'A URL, o usuário e a senha vivem apenas no `application.properties`. Não duplique esses valores em classes Java, em scripts ou em anotações de exemplo: quando a senha mudar, você altera um arquivo só e sabe exatamente onde procurar.' },
    { title: 'Escolha o tipo de coluna pensando na regra de negócio', text: '`VARCHAR(100)` para título com limite, `TEXT` para descrição livre, `TIMESTAMP` para datas e `BIGINT` para identificadores. Definir o tipo certo desde o primeiro `CREATE TABLE` evita refatorações de esquema mais tarde, quando já existirem dados gravados.' },
    { title: 'Use o `psql` como ferramenta de diagnóstico', text: 'Quando a aplicação reclamar de uma consulta, reproduza o SQL direto no `psql`. Se o comando falhar no banco, o problema é do SQL; se passar no banco, o problema está no código Java ou na configuração. Esse corte elimina metade das hipóteses de depuração.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O PostgreSQL 17 roda como **serviço** na porta 5432; o `psql` é o cliente de linha de comando usado para administrá-lo.',
      'O banco da TaskFlow se chama `taskflow` e é criado uma única vez com `CREATE DATABASE taskflow;`.',
      'Correspondências importantes: `BIGINT`/`Long`, `VARCHAR` e `TEXT`/`String`, `TIMESTAMP`/`LocalDateTime` e `NUMERIC`/`BigDecimal`.',
      'Dinheiro não vai em `double`: `NUMERIC` + `BigDecimal` guardam decimal exato.',
      'JDBC é a API de cinco etapas (connection, statement, execução, leitura, fechamento) que o Spring executa por baixo dos panos.',
      'O `application.properties` recebe `spring.datasource.url`, `.username` e `.password`; o driver é detectado pela URL.',
      'O `pom.xml` ganha `spring-boot-starter-data-jpa` (Spring Data + Hibernate) e `org.postgresql:postgresql` (driver, versão gerenciada pelo Boot).',
      'A linha `HikariPool-1 - Start completed` antes de `Started TaskFlowApplication` confirma a primeira conexão.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte entra o JPA: você cria a entidade `Task` com `@Entity`, mapeia os enums com `@Enumerated` e descobre o que o `ddl-auto` faz com a tabela que você criou à mão.' },
  ],

  exercises: [
    {
      id: 'm5l02e1',
      type: 'mc',
      question: 'Qual tipo do PostgreSQL corresponde ao tipo `java.time.LocalDateTime` no Java?',
      options: ['DATE', 'TIMESTAMP', 'TEXT', 'BOOLEAN'],
      answer: 1,
      explanation: 'O `TIMESTAMP` guarda data **e** hora sem fuso, exatamente o que `LocalDateTime` modela em Java — é o par usado na coluna `created_at`. `DATE` guarda apenas a data (sem hora), `TEXT` guarda texto livre e `BOOLEAN` guarda verdadeiro ou falso; nenhum dos três casa com data e hora.',
    },
    {
      id: 'm5l02e2',
      type: 'code',
      question: 'A aplicação falha ao iniciar com a mensagem `database taskflo does not exist`. Analise o arquivo e identifique o problema.',
      code: `spring.datasource.url=jdbc:postgresql://localhost:5432/taskflo
spring.datasource.username=postgres
spring.datasource.password=minha-senha`,
      lang: 'properties',
      options: [
        'A senha está exposta: credentials não podem ficar no properties',
        'A URL aponta para o banco taskflo, mas o banco criado se chama taskflow',
        'Falta a propriedade spring.datasource.driver-class-name',
        'A porta 5432 não é a porta padrão do PostgreSQL',
      ],
      answer: 1,
      explanation: 'O nome do banco vem **depois da porta** na URL, e aqui está grafado `taskflo` — letra trocada que faz o PostgreSQL reclamar de banco inexistente. O driver não precisa ser declarado, porque o Spring o detecta pela URL (o que derruba a alternativa 3); 5432 é a porta padrão (alternativa 4); e ter a senha no arquivo é ruim para produção, mas não causa falha de conexão (alternativa 1).',
    },
    {
      id: 'm5l02e3',
      type: 'tf',
      question: 'Para usar o PostgreSQL, o Spring exige que a propriedade spring.datasource.driver-class-name seja declarada no application.properties.',
      answer: false,
      explanation: 'O Spring Boot lê a URL `jdbc:postgresql://...` e **identifica o driver automaticamente** — por isso a propriedade não aparece no exemplo da aula. Declará-la é opcional e só faz sentido quando você quer forçar um driver específico; omiti-la é a prática padrão.',
    },
    {
      id: 'm5l02e4',
      type: 'short',
      question: 'Explique, em duas frases, por que valores monetários devem usar NUMERIC no PostgreSQL (BigDecimal no Java) em vez de double.',
      keywords: [
        ['decimal', 'exato', 'precisao', 'precisão', 'arredondamento'],
        ['double', 'flutuante', 'ponto flutuante', 'aproximado', 'erro'],
      ],
      answerText: 'O double é ponto flutuante binário e não representa decimais como 0,10 de forma exata, acumulando erros de arredondamento nas somas; NUMERIC e BigDecimal guardam valor decimal exato, então os centavos batem sempre.',
      explanation: 'A raiz do problema é a representação em **binário**: frações como 0,1 têm expansão infinita em ponto flutuante, e o tipo guarda a melhor aproximação possível. Em dinheiro, essa aproximação vira diferença de centavos a cada soma — por isso o par `NUMERIC`/`BigDecimal` é o padrão para preço, saldo e total.',
    },
    {
      id: 'm5l02e5',
      type: 'mc',
      question: 'Qual dependência adicionada ao pom.xml permite usar repositories JPA (interfaces de persistência) na TaskFlow API?',
      options: ['spring-boot-starter-webmvc', 'spring-boot-starter-data-jpa', 'spring-boot-starter-validation', 'org.postgresql:postgresql'],
      answer: 1,
      explanation: 'O **`spring-boot-starter-data-jpa`** traz o Spring Data JPA e o Hibernate, que são exatamente o que cria e implementa os repositories. O `org.postgresql:postgresql` é apenas o driver JDBC — sozinho, ele não oferece nenhuma interface de persistência; `webmvc` cuida de HTTP/JSON e `validation` de Bean Validation, nenhum dos dois tem relação com bancos.',
    },
  ],

  challenge: {
    id: 'm5l02c1',
    title: 'Arquivo de conexão da TaskFlow',
    fileName: 'application.properties',
    prompt: 'A TaskFlow API vai rodar na sua máquina com o PostgreSQL 17 instalado, usando o banco `taskflow`, a porta padrão 5432, o usuário `postgres` e a senha definida na instalação. Escreva o arquivo `src/main/resources/application.properties` completo para essa conexão: URL JDBC, usuário e senha, sem declarar o driver (ele é detectado pela URL). Acrescente ao menos duas propriedades adicionais de configuração — do pool de conexões ou do comportamento da aplicação em desenvolvimento — e comente **cada** propriedade do arquivo com uma linha explicando o que ela faz. O arquivo deve conter apenas propriedades e comentários, no formato chave=valor, e apontar exclusivamente para o banco e a porta informados.',
    starterCode: `# application.properties da TaskFlow API
# banco: taskflow | porta: 5432 | usuario: postgres

# conexao com o banco
spring.datasource.url=
spring.datasource.username=
spring.datasource.password=

# propriedade adicional 1 (comentario explicando)
#

# propriedade adicional 2 (comentario explicando)
#`,
    criteria: [
      'Define spring.datasource.url com jdbc:postgresql seguido de localhost, 5432 e taskflow',
      'Define spring.datasource.username com postgres e spring.datasource.password com a senha preenchida',
      'Não declara spring.datasource.driver-class-name, já que o driver é detectado pela URL',
      'Inclui ao menos duas propriedades adicionais além das três de conexão, cada uma com comentário explicando',
      'Toda propriedade está acompanhada de comentário iniciado com cerquilha no formato chave=valor',
      'Não há comandos de shell, SQL ou código Java no arquivo: apenas propriedades e comentários',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, uma versão de referência. As três primeiras linhas são obrigatórias; as demais são escolhas comuns de ambiente de estudo — o importante é que cada uma tenha comentário e que nenhuma aponte para outro banco.' },
      {
        t: 'code',
        lang: 'properties',
        caption: 'application.properties',
        code: `# Conexao com o banco local da TaskFlow
spring.datasource.url=jdbc:postgresql://localhost:5432/taskflow
spring.datasource.username=postgres
spring.datasource.password=minha-senha

# Tamanho maximo de conexoes simultaneas mantidas abertas pelo pool
spring.datasource.hikari.maximum-pool-size=10

# Tempo limite, em milissegundos, para obter uma conexao do pool
spring.datasource.hikari.connection-timeout=3000

# Mostra no console o SQL gerado pelo Hibernate, util para estudar
spring.jpa.show-sql=true`,
      },
      { t: 'p', text: 'Repare em três detalhes: a URL está idêntica à usada no `psql`, garantindo que aplicação e cliente falam com o mesmo banco; `show-sql=true` é a propriedade que deixará visível o SQL que o Hibernate gera a partir da próxima aula; e cada linha de configuração tem a sua justificativa escrita — em um projeto compartilhado, comentário é a diferença entre configuração entendida e configuração copiada.' },
    ],
  },
}
