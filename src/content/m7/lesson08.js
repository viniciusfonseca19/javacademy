export default {
  id: 'm7l08',
  moduleId: 'm7',
  number: 8,
  title: 'Revisão da arquitetura e testes finais',
  durationMinutes: 38,

  objectives: [
    'Relacionar cada módulo da formação com as peças concretas da TaskFlow API',
    'Rastrear o caminho completo de uma requisição HTTP até o PostgreSQL e de volta como JSON',
    'Identificar a responsabilidade de cada camada e das classes que a implementam',
    'Consolidar os erros mais comuns do curso e as formas de evitá-los',
    'Definir um plano de prática para continuar aprendendo depois do curso',
  ],

  prerequisites: [
    'Ter concluído a aula "Organização em camadas e arquitetura da TaskFlow API"',
    'Ter concluído a aula "Persistindo a TaskFlow: evoluindo a API para o PostgreSQL"',
    'Ter concluído a aula "Boas práticas de segurança em APIs Java"',
    'Ter concluído a aula "Containerizando a TaskFlow API com PostgreSQL"',
    'Ter executado os testes do projeto com `./mvnw test` pelo menos uma vez',
  ],

  intro: [
    { t: 'p', text: 'Sete módulos atrás, você escrevia laços e métodos em arquivos avulsos. Hoje existe uma **API REST completa rodando em containers**: usuários se registram com senha hasheada em BCrypt, recebem um JWT assinado, criam tarefas que são validadas, autorizadas, persistidas em PostgreSQL e devolvidas como JSON — tudo em uma imagem construída por você, subida com um único comando.' },
    { t: 'p', text: 'Esta é a última aula do curso, e ela não introduz nada de novo: ela **costura**. Você vai reler a jornada módulo a módulo, traçar o caminho exato de uma requisição desde o `curl` até o banco e de volta, montar um checklist do que precisa conseguir explicar, consolidar os erros que mais apareceram no caminho e definir como continuar crescendo depois daqui.' },
    { t: 'p', text: 'A melhor forma de aproveitar é colocar o sistema que você construiu em funcionamento enquanto lê: rode a TaskFlow com `docker compose up --build -d`, faça o `curl` da seção de rastreamento e acompanhe cada etapa no seu próprio código. A arquitetura deixa de ser um diagrama abstrato quando é o **seu** filtro, o **seu** controller e o **seu** banco respondendo na sua máquina.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Tenha o projeto aberto e, se puder, uma folha em branco: enquanto o texto descreve o caminho de uma requisição, desenhe as setas e escreva o nome das classes. Quem consegue desenhar o fluxo sem consultar consegue explicá-lo em uma entrevista.' },
  ],

  theory: [
    { t: 'h2', text: 'A jornada inteira: do `main` do m1 ao container do m7' },
    { t: 'p', text: 'Cada módulo da formação acrescentou uma camada de conhecimento **sem descartar a anterior**. A tabela abaixo é o mapa de bolso: do seu lado esquerdo, o módulo; no meio, o conceito central; à direita, onde ele vive no sistema que está rodando agora na sua máquina.' },
    { t: 'table', headers: ['Módulo', 'O que você aprendeu', 'Onde isso vive na TaskFlow'], rows: [
      ['m1 — Java Fundamentals', 'Sintaxe, tipos, condicionais, laços, métodos e arrays', 'Validações, DTOs, laços e contagens nos services'],
      ['m2 — POO', 'Classes, encapsulamento, herança, interfaces e SOLID', 'A modelagem das entidades e a separação controller/service/repository'],
      ['m3 — Java Intermediário', 'Collections, exceções, Optional, streams, JUnit e Mockito', '`List<Task>` no retorno dos endpoints, `@RestControllerAdvice` e a suíte de testes'],
      ['m4 — Spring Boot', 'IoC, injeção de dependência, HTTP, REST e Maven', '`TaskController`, `TaskService`, DTOs, `pom.xml` com os starters'],
      ['m5 — Spring Data JPA', 'SQL, PostgreSQL, entidades, repositories e transações', 'Entidade `Task`, `TaskRepository` e `@Transactional` gravando no banco'],
      ['m6 — Spring Security', 'BCrypt, JWT, filtros e autorização', '`User` com `Role`, `JwtService`, filtro JWT e a `SecurityFilterChain`'],
      ['m7 — Docker', 'Imagens, Dockerfile, volumes, redes e Compose', '`Dockerfile` multi-stage, `compose.yaml`, volume `pgdata` e a rede padrão'],
    ] },
    { t: 'p', text: 'Repare em uma propriedade desta tabela: **os módulos anteriores nunca viraram "código velho"**. Os laços do m1 rodam dentro dos services do m4; as exceptions do m3 são tratadas pelo advice do m4; o repository do m5 só existe porque a injeção de dependência do m4 o entrega pronto. Se algum ponto da lista lhe parece distante, esta é a hora de voltar ao módulo correspondente — a revisão é parte do aprendizado, não sinal de fracasso.' },

    { t: 'h2', text: 'O caminho de uma tarefa, passo a passo' },
    { t: 'p', text: 'Agora o exercício central desta aula: seguir uma requisição real de ponta a ponta. Tome o `POST /api/tasks` autenticado — a operação mais representativa do sistema, pois atravessa segurança, web, regra de negócio e persistência:' },
    { t: 'ol', items: [
      'O `curl` envia os bytes para `localhost:8080` com o cabeçalho `Authorization: Bearer <token>`.',
      'O Tomcat embutido recebe a conexão e o Spring MVC monta a requisição HTTP dentro do contexto.',
      'O `JwtAuthenticationFilter` lê o cabeçalho, valida assinatura e expiração com o `JwtService` e coloca o usuário autenticado no `SecurityContext`.',
      'A `SecurityFilterChain` aplica as regras: `/api/auth/**` é público, `/api/tasks` exige autenticação — token inválido morre aqui, com 401, **antes** de chegar ao controller.',
      'O Spring MVC localiza o método do `TaskController` correspondente a `POST /api/tasks` e injeta o corpo JSON no DTO de entrada.',
      'O controller delega ao `TaskService`, que aplica as regras de negócio e chama o `TaskRepository`.',
      'O Spring Data JPA traduz a chamada em SQL e o PostgreSQL grava a linha no volume `pgdata`.',
      'A entidade volta pela mesma cadeia, é convertida em JSON pelo Jackson e o `curl` imprime a resposta com status 201.',
    ] },
    { t: 'p', text: 'Os passos 1 a 8 acontecem em milissegundos. Para ver a entrada dessa cadeia, use o mesmo conjunto de comandos da aula anterior — registre, autentique, crie e liste:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — a ponta de entrada da cadeia',
      code: `curl -s -X POST http://localhost:8080/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"aluno@javacademy.com","senha":"Segura@123"}'

curl -s -X POST http://localhost:8080/api/tasks \\
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \\
  -H "Content-Type: application/json" \\
  -d '{"titulo":"Revisar a arquitetura","status":"PENDENTE"}'

curl -s http://localhost:8080/api/tasks \\
  -H "Authorization: Bearer SEU_TOKEN_AQUI"`,
    },
    { t: 'p', text: 'No primeiro bloco, o `POST /api/auth/login` dispara a autenticação: o `AuthService` compara a senha com o hash BCrypt e o `JwtService` devolve o token. Nas linhas do segundo bloco, o cabeçalho `Authorization: Bearer ...` é o que percorre o filtro JWT descrito nos passos 3 e 4 — sem ele, a resposta é 401 e o controller nunca é alcançado. Já o terceiro bloco, `GET /api/tasks` com o mesmo token, percorre o caminho inverso: do banco de volta para o JSON na tela.' },
    { t: 'note', kind: 'info', title: 'Ler os códigos de status como diagnóstico', text: '**401** diz que o filtro rejeitou a autenticação (token ausente, inválido ou expirado); **400** indica dados rejeitados pela validação do DTO; **403** significa autenticado, mas sem permissão para o recurso; **500** é erro inesperado do servidor — procure o stacktrace nos logs. Cada código aponta para uma camada diferente da cadeia.' },

    { t: 'h2', text: 'As camadas por dentro: segurança, web e configuração' },
    { t: 'p', text: 'O rastreamento mencionou três classes centrais. Revisá-las juntas é a melhor forma de fixar a arquitetura — começando pela porta de entrada web:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'TaskController.java (fragmento)',
      code: `package com.javacademy.taskflow.task;

import java.util.List;

import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.javacademy.taskflow.user.User;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<TaskResponse> listar(@AuthenticationPrincipal User usuario) {
        return taskService.listarDoUsuario(usuario);
    }
}`,
    },
    { t: 'p', text: 'As linhas-chave: `@RestController` marca a classe como provedora de respostas JSON; `@RequestMapping("/api/tasks")` fixa o prefixo de URL que o filtro protege; a injeção **por construtor** do `TaskService` é o padrão de dependência desde o módulo 4; e o parâmetro `@AuthenticationPrincipal User usuario` puxa o usuário autenticado pelo filtro JWT — a ponte exata entre a camada de segurança e a de negócio. Note que o método não conhece `TaskRepository` nem SQL: essa fronteira é o que a torna testável com Mockito.' },
    { t: 'p', text: 'A segunda peça é a configuração de segurança, com o DSL lambda do Spring Security 7 — sem `.and()`, encadeando lambdas em cada bloco:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'SecurityConfig.java',
      code: `package com.javacademy.taskflow.security;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtFilter) {
        this.jwtFilter = jwtFilter;
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        return http
                .csrf(csrf -> csrf.disable())
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
                        .anyRequest().authenticated())
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
}`,
    },
    { t: 'p', text: 'Nas linhas centrais: `.requestMatchers("/api/auth/register", "/api/auth/login").permitAll()` abre exatamente os dois endpoints públicos do sistema; `.anyRequest().authenticated()` fecha todo o resto — é o que exige o token em `/api/tasks`; `.addFilterBefore(jwtFilter, ...)` coloca o filtro JWT **antes** da autenticação padrão, concretizando o passo 4 do rastreamento; e `SessionCreationPolicy.STATELESS` desliga a sessão do servidor, porque o estado vive no token. As lambdas (`csrf -> csrf.disable()`) são a sintaxe do Security 7: cada bloco configura um aspecto sem o antigo `.and()`.' },
    { t: 'p', text: 'A terceira peça é a configuração que amarra tudo — o arquivo que o Docker do módulo 7 sobrescreve em container:' },
    {
      t: 'code',
      lang: 'properties',
      caption: 'application.properties',
      code: `spring.application.name=taskflow
server.port=8080

spring.datasource.url=\${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/taskflow}
spring.datasource.username=\${SPRING_DATASOURCE_USERNAME:taskflow}
spring.datasource.password=\${SPRING_DATASOURCE_PASSWORD:taskflow}

jwt.secret=\${JWT_SECRET:segredo-local-somente-para-desenvolvimento}`,
    },
    { t: 'p', text: 'As linhas de datasource mostram a fronteira entre os dois mundos que você estudou: com as variáveis ausentes, valem os padrões e a aplicação roda no notebook com `localhost:5432`; dentro do Compose, o `environment:` injeta `SPRING_DATASOURCE_URL=jdbc:postgresql://db:5432/taskflow` e o mesmo arquivo passa a apontar para o container do banco. A última linha, `jwt.secret`, é o segredo que o `JwtService` lê via `@Value` — fora do código, fora do Git, dentro do ambiente.' },

    { t: 'h2', text: 'O sistema que você tem agora' },
    { t: 'p', text: 'Tudo isso se materializa em uma árvore de arquivos que você é capaz de justificar linha por linha — cada diretório corresponde a um módulo do curso:' },
    {
      t: 'code',
      lang: 'plaintext',
      caption: 'Árvore do projeto TaskFlow',
      code: `taskflow/
├── Dockerfile
├── .dockerignore
├── compose.yaml
├── .env
├── pom.xml
└── src/
    ├── main/
    │   ├── java/com/javacademy/taskflow/
    │   │   ├── TaskFlowApplication.java
    │   │   ├── config/SecurityConfig.java
    │   │   ├── security/JwtService.java
    │   │   ├── security/JwtAuthenticationFilter.java
    │   │   ├── user/User.java
    │   │   ├── user/Role.java
    │   │   ├── task/Task.java
    │   │   ├── task/TaskController.java
    │   │   ├── task/TaskService.java
    │   │   └── task/TaskRepository.java
    │   └── resources/application.properties
    └── test/java/com/javacademy/taskflow/
        └── TaskFlowApplicationTests.java`,
    },
    { t: 'p', text: 'Os quatro arquivos da raiz (`Dockerfile`, `.dockerignore`, `compose.yaml`, `.env`) são a herança do módulo 7; o `pom.xml` concentra os starters dos módulos 4 a 6; os pacotes `security` e `config` vêm do módulo 6, `task` e `user` dos módulos 4 e 5; e o `application.properties` costura configuração local com variáveis de ambiente. Se você fosse explicar o projeto a alguém hoje, esta árvore seria o diagrama inicial — e o ritual final de verificação é este:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — ritual de verificação do projeto',
      code: `./mvnw test
docker compose up --build -d
docker compose ps
docker compose down`,
    },
    { t: 'p', text: 'Na linha `./mvnw test`, a suíte (JUnit 5 e Mockito do módulo 3) confirma que a lógica de negócio continua correta; `docker compose up --build -d` reconstrói a imagem com o código atual e sobe a stack; `docker compose ps` confirma `db` e `app` rodando; e `docker compose down` encerra o dia sem apagar o volume `pgdata`. Rotineiro assim, o checklist de saúde de um projeto vira um hábito de trinta segundos.' },

    { t: 'h2', text: 'Checklist: o que você precisa conseguir explicar' },
    { t: 'p', text: 'Antes de encerrar, faça o auto-teste. Para cada item abaixo, você deveria ser capaz de explicar em até dois minutos, **sem olhar o material** — com um exemplo concreto da TaskFlow:' },
    { t: 'ul', items: [
      '**m1**: a diferença entre tipos primitivos e referência, o que é uma conversão e como um erro de compilação é lido.',
      '**m2**: como encapsulamento protege o estado de `Task`, quando usar interface em vez de herança e o que a injeção de dependência tem a ver com SOLID.',
      '**m3**: por que `List`, `Set` e `Map` existem, como uma stream transforma dados, o que `@Transactional` garante e como um teste com Mockito isola o service.',
      '**m4**: o que acontece do `@RequestMapping` ao retorno do controller, por que DTOs separam request/response e como o `@RestControllerAdvice` devolve 400.',
      '**m5**: como uma entidade JPA vira tabela, o que o `JpaRepository` faz sem você escrever SQL e por que a transação fecha sozinha.',
      '**m6**: como o BCrypt compara senhas, o que o JWT carrega, em que ponto o filtro entra e como o controle por dono do recurso funciona.',
      '**m7**: como a imagem multi-stage é montada, o que o `compose.yaml` declara e por que o datasource aponta para `db:5432` em container.',
    ] },
    { t: 'p', text: 'Se algum item vacilar, não é derrota: é o **mapa da sua próxima revisão**. Os módulos continuam disponíveis, e as aulas daquele ponto em diante serão bem mais rápidas com o contexto do resto já consolidado.' },

    { t: 'h2', text: 'Depois do curso: como continuar crescendo' },
    { t: 'p', text: 'Um curso termina; a prática de engenheiro de software continua. As cinco direções abaixo, na ordem em que as apresento, têm o maior retorno sobre o tempo investido para alguém que acabou de concluir esta formação:' },
    { t: 'ul', items: [
      '**Construa projetos pequenos e completos**: uma API de despesas, um controle de biblioteca, um gerenciador de treinos — com JWT, banco e container. O escopo importa menos que terminá-lo e colocá-lo no GitHub.',
      '**Faça os testes antes do deploy**: mantenha `./mvnw test` verde a cada mudança; escrever um teste antes de implementar um comportamento é a prática que mais separa júnior de pleno.',
      '**Leia documentação oficial e código alheio**: `docs.spring.io`, `docs.docker.com` e projetos como o Spring PetClinic. Ler código bom acelera mais do que qualquer tutorial.',
      '**Explique o que você aprendeu**: escreva um artigo, grave uma apresentação ou simplesmente desenhe o fluxo para alguém. Se não consegue explicar, não está consolidado — e essa aula deu o modelo exato do que explicar.',
      '**Acompanhe as versões com calma**: Java 21 é LTS, Spring Boot 4.1 é o padrão da formação; novidades de cada release lhe parecerão naturais em cima dessa base.',
    ] },
    { t: 'p', text: 'E o conselho que eu gostaria de ter ouvido no fim do meu próprio primeiro curso: **não espere se sentir pronto**. A sensação de "ainda não sei o suficiente" acompanha todo mundo que cresce — a diferença está em quem continua construindo. Você chegou até aqui com um sistema inteiro funcionando, capaz de rastrear cada linha do caminho que ele percorre. Isso já é muito mais do que a maioria diz saber.' },
    { t: 'quote', text: 'A arquitetura não é o diagrama que você desenhou; é a soma das decisões que consegue justificar. Continue construindo, continue perguntando, e volte a este projeto sempre que quiser medir o quanto já caminhou.' },
  ],

  commonMistakes: [
    { title: 'Copiar código sem entender referência e objeto', text: 'Este é o erro que mais cobra preço lá na frente: passar `Task` por parâmetro sem perceber que está passando uma referência faz com que duas partes do programa mudem o mesmo objeto, e o bug aparece em outro lugar do fluxo. Antes de copiar qualquer trecho novo, pergunte o que é atribuído, o que é copiado e o que é compartilhado — os módulos 1 e 2 existem exatamente para isso.' },
    { title: 'Deixar stacktrace vazar como resposta para o cliente', text: 'Uma exceção não tratada devolve 500 com detalhes internos (nomes de classe, SQL, caminhos) para quem chamou a API: é ruído para o usuário e informação útil para um atacante. O caminho certo, do módulo 3 em diante, é capturar na camada certa e responder com JSON de erro previsível pelo `@RestControllerAdvice` — deixe o detalhe completo apenas no log do servidor.' },
    { title: 'Esconder regra de negócio dentro do controller', text: 'Quando o controller consulta o repository, valida regra de estado e monta resposta de uma vez, ele vira impossível de testar com Mockito e impossível de reutilizar. A arquitetura que você montou separa: controller recebe e delega, service decide, repository persiste. Se um método do controller passar de poucas linhas, provavelmente uma decisão de negócio está no lugar errado.' },
    { title: 'Versionar senha de banco e segredo JWT no repositório', text: 'Credencial no `application.properties` vai para o histórico do Git para sempre e viaja para dentro de qualquer imagem construída. O padrão desta formação resolve isso com placeholders e variáveis de ambiente: `SPRING_DATASOURCE_PASSWORD` e `JWT_SECRET` chegam pelo entorno, o `.env` fica no `.gitignore` e o `.dockerignore` impede que ele entre na imagem.' },
    { title: 'Concluir que "funciona na minha máquina" é suficiente', text: 'Sem testes automatizados e sem ambiente reproduzível, você não tem sistema — tem uma coincinidência local. A dupla que encerra este curso é provar a lógica com `./mvnw test` e provar a montagem com `docker compose up --build`: os dois comandos rodam em qualquer máquina com as mesmas versões e devolvem o mesmo comportamento.' },
  ],

  bestPractices: [
    { title: 'Desenhe o fluxo de uma requisição antes de codificar uma feature nova', text: 'Antes de escrever o endpoint, decida qual camada recebe, quem decide e quem persiste — e atualize o desenho depois. Esse hábito, exercitado nesta aula, evita o acúmulo de lógica no lugar errado e é exatamente o que os entrevistadores pedem quando perguntam "descreva a arquitetura do seu projeto".' },
    { title: 'Mantenha a suíte verde a cada mudança', text: 'Rode `./mvnw test` antes de commitar, não depois de quebrar. Testes que rodam em segundos viram rede de segurança: você refatora com confiança, e o Mockito isola as dependências para o teste falhar apontando a causa certa, não o banco que não está no ar.' },
    { title: 'Leia o log inteiro antes de alterar qualquer linha de código', text: 'Os logs do Spring dizem a camada que falhou: porta ocupada, placeholder não resolvido, conexão recusada, bean não encontrado. Alterar código no escuro para consertar um problema de infraestrutura é o erro que mais tempo consome — confira primeiro `docker compose ps` e as últimas linhas do `logs -f app`.' },
    { title: 'Estude pela documentação oficial e por código de projeto real', text: 'Tutoriais ensinam o caminho feliz; a documentação de Spring, JPA e Docker ensina as exceções. Ler o código de um projeto open source (o Spring PetClinic é o clássico) mostra como as decisões que você tomou em miniatura se comportam em escala de produção.' },
    { title: 'Versione o ambiente junto com o código', text: 'O `compose.yaml` no Git, o `.env.example` documentando as variáveis e o `.dockerignore` completo fazem o projeto nascer reproduzível: quem clonar sobe a stack com um comando. Ambiente montado à mão, sem registro, é a primeira coisa que se perde quando o projeto muda de máquina ou de equipe.' },
  ],

  summary: [
    { t: 'p', text: 'Fechamento do curso em um minuto:' },
    { t: 'ul', items: [
      'A formação foi uma construção progressiva: **m1/m2** deram a linguagem e a modelagem, **m3** collections/testes, **m4** REST com Spring, **m5** persistência, **m6** segurança e **m7** containers — tudo na mesma TaskFlow API.',
      'O caminho de um `POST /api/tasks` é: `curl` → Tomcat → filtro JWT → `SecurityFilterChain` → `TaskController` → `TaskService` → `TaskRepository` → PostgreSQL → JSON (status 201).',
      'Os códigos de status leem a cadeia: **401** falhou no filtro, **400** na validação, **403** na autorização, **500** no servidor.',
      'As camadas têm fronteiras claras: o controller delega por injeção de construtor, o service decide, o repository persiste — cada uma testável de forma isolada.',
      'A configuração final usa placeholders `${VAR:padrão}`: roda em `localhost` no notebook e aponta para `db:5432` em container, sem mudar o código.',
      'O sistema no ar se verifica em quatro comandos: `./mvnw test`, `docker compose up --build -d`, `docker compose ps` e `docker compose down`.',
      'Os erros mais caros do curso: referência entendida como cópia, stacktrace vazado, regra de negócio no controller, segredo versionado e "funciona na minha máquina".',
      'Para continuar: construa projetos completos, mantenha testes verdes, leia documentação e código alheio, e explique o que aprendeu.',
    ] },
    { t: 'note', kind: 'tip', title: 'A palavra final', text: 'Você chegou ao fim com um sistema real, testado e containerizado — e com a capacidade de rastrear cada decisão nele. Guarde este projeto como referência, volte a ele em cada nova conquista técnica e lembre-se: o que separa profissionais não é o que sabem hoje, é a constância com que continuam aprendendo. Parabéns pela jornada — e bons estudos por aí.' },
  ],

  exercises: [
    {
      id: 'm7l08e1',
      type: 'mc',
      question: 'Uma requisição chega com um JSON inválido em `/api/tasks` e o Bean Validation rejeita um campo obrigatório. Qual componente da arquitetura transforma essa rejeição em uma resposta HTTP 400 padronizada?',
      options: [
        'O `TaskRepository`, que valida antes de persistir',
        'O `@RestControllerAdvice` de tratamento global de exceções',
        'O `JwtAuthenticationFilter`, que inspeciona o corpo da requisição',
        'O PostgreSQL, que recusa a linha inválida',
      ],
      answer: 1,
      explanation: 'A validação com `@Valid` lança `MethodArgumentNotValidException`, e quem a captura é o handler global do módulo 4, anotado com `@RestControllerAdvice`, que devolve o corpo de erro com status 400. O repository só é alcançado depois de a validação passar (errando a opção 1); o filtro JWT trabalha com o cabeçalho de autenticação, não com o corpo (errando a 3); e o banco nem recebe a requisição, pois a falha acontece antes da camada de persistência (errando a 4).',
    },
    {
      id: 'm7l08e2',
      type: 'code',
      question: 'Analise o trecho de `TaskService` abaixo. Qual afirmação está correta?',
      code: `@Service
public class TaskService {

    private final TaskRepository repository;

    public TaskService(TaskRepository repository) {
        this.repository = repository;
    }

    public List<Task> listarDoUsuario(Long usuarioId) {
        return repository.findByUsuarioId(usuarioId);
    }
}`,
      lang: 'java',
      options: [
        'A classe viola a arquitetura em camadas, porque services não podem conhecer repositories',
        'A injeção pelo construtor faz o container do Spring fornecer o repositório, e a consulta é executada pelo JPA no banco',
        'O método `listarDoUsuario` roda antes do filtro JWT, pois services têm prioridade no ciclo do Spring',
        'O Spring cria uma nova instância de `TaskRepository` a cada chamada de `listarDoUsuario`',
      ],
      answer: 1,
      explanation: 'O construtor recebendo `TaskRepository` é a injeção de dependência do módulo 4: o container do Spring resolve a instância (criada pelo Spring Data JPA) e a entrega pronta ao service. A opção 1 inverte a arquitetura — service conhecer repository é exatamente o desenho certo; a 2 erra porque o filtro JWT trabalha antes do **controller**, não do service; e a 4 é falsa porque existe uma única instância do repositório, compartilhada pelo container de beans.',
    },
    {
      id: 'm7l08e3',
      type: 'tf',
      question: 'Na TaskFlow, o filtro JWT roda antes do controller: sem um token válido, uma requisição a `/api/tasks` recebe 401 sem jamais alcançar o método do `TaskController`.',
      answer: true,
      explanation: 'O `JwtAuthenticationFilter` é registrado com `addFilterBefore(...)` na `SecurityFilterChain`, e a regra `anyRequest().authenticated()` é avaliada antes do despacho para o controller. Token ausente, com assinatura errada ou expirado interrompe a cadeia ali mesmo com 401 — é o passo 4 do caminho descrito nesta aula. Isso significa que o controller pode assumir um usuário autenticado, e o `@AuthenticationPrincipal` só recebe valor depois dessa triagem.',
    },
    {
      id: 'm7l08e4',
      type: 'short',
      question: 'Descreva, em ordem, o caminho de uma requisição GET `/api/tasks` autenticada, desde o `curl` até a resposta JSON, citando pelo menos três componentes que a requisição atravessa.',
      keywords: [
        ['filtro', 'filter', 'jwt'],
        ['controller'],
        ['servico', 'service'],
        ['repository', 'jpa', 'banco', 'postgres'],
        ['json', 'resposta'],
      ],
      answerText: 'O curl envia a requisição com o cabeçalho Authorization; o filtro JWT valida o token e autentica o usuário; o controller recebe e delega ao service; o service usa o repository (Spring Data JPA) para consultar o PostgreSQL; a lista de tarefas volta convertida em JSON na resposta.',
      explanation: 'O percurso atravessa as camadas na ordem em que foram construídas ao longo do curso: segurança (filtro JWT e SecurityFilterChain), web (Tomcat, Spring MVC e o `TaskController`), negócio (`TaskService`) e persistência (`TaskRepository` com JPA). O retorno segue a ordem inversa, com o Jackson serializando a coleção de `Task` em JSON — exatamente o oposto do `POST`, que entra como JSON e sai como entidade persistida.',
    },
    {
      id: 'm7l08e5',
      type: 'mc',
      question: 'Em qual módulo da formação a TaskFlow API passou a exigir token JWT nos endpoints de `/api/tasks`?',
      options: [
        'm4 — Spring Boot e Spring Web',
        'm5 — Spring Data JPA e PostgreSQL',
        'm6 — Spring Security e JWT',
        'm7 — Docker e Finalização',
      ],
      answer: 2,
      explanation: 'A proteção com autenticação por token nasce no **módulo 6**: foi lá que o `User` com `Role`, o hash BCrypt, o `JwtService`, o filtro JWT e a `SecurityFilterChain` com endpoints públicos e privados foram construídos. O m4 criou os endpoints, o m5 os persistiu em banco e o m7 os containerizou — nenhum deles introduziu autenticação. Por isso a ordem certa é 0: m4, 1: m5, 2: m6 e 3: m7.',
    },
  ],

  challenge: {
    id: 'm7l08c1',
    title: 'Documentando a arquitetura da TaskFlow',
    fileName: 'ARQUITETURA.md',
    prompt: 'Escreva o documento `ARQUITETURA.md` da TaskFlow API, como o que você entregaria a um novo integrante da equipe. Ele deve conter: uma visão geral do sistema (framework, banco, autenticação e como roda); as camadas com pelo menos uma classe real da TaskFlow em cada uma (segurança, web, negócio e persistência); o caminho passo a passo de um `GET /api/tasks` autenticado, do `curl` ao PostgreSQL e de volta como JSON; a configuração, citando `SPRING_DATASOURCE_URL` e `JWT_SECRET` e explicando por que o host é `localhost` fora de container e `db` dentro dele; os comandos para rodar testes e subir a stack; e ao menos cinco erros comuns do curso com a correção correspondente. Use listas e títulos markdown — o objetivo é que o documento se sustente sozinho, sem depender deste curso.',
    starterCode: `# TaskFlow API — Arquitetura

## Visão geral

## Camadas e classes

## O caminho de um GET /api/tasks

## Configuração e variáveis de ambiente

## Como rodar

## Erros comuns e correções`,
    criteria: [
      'Lista as quatro camadas (segurança, web, negócio e persistência) com pelo menos uma classe real da TaskFlow em cada uma',
      'Descreve o caminho de um GET /api/tasks em ordem, mencionando o filtro JWT, o controller, o service e o acesso JPA ao PostgreSQL',
      'Explica a troca de host: `localhost:5432` fora de container e `db:5432` dentro da rede do Compose, com o motivo (nome do serviço como hostname)',
      'Cita as variáveis `SPRING_DATASOURCE_URL` e `JWT_SECRET`, indicando onde cada uma é definida (compose ou `.env`, fora do Git)',
      'Registra os comandos de verificação: `./mvnw test`, `docker compose up --build -d` e `docker compose ps`',
      'Inclui ao menos cinco erros comuns, cada um com sua correção correspondente em uma linha',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, uma versão de referência do documento. O formato exato pode variar — o que importa é que cada seção se sustente sozinho para quem nunca viu este curso.' },
      {
        t: 'code',
        lang: 'plaintext',
        caption: 'ARQUITETURA.md',
        code: `# TaskFlow API — Arquitetura

## Visao geral
API REST de tarefas em Spring Boot 4.1.2 e Java 21, com PostgreSQL 17,
autenticacao por JWT (jjwt 0.12.6) e deploy em containers com Docker Compose.

## Camadas e classes
- seguranca: SecurityConfig, JwtAuthenticationFilter, JwtService
- web: TaskController, DTOs de request/response, GlobalExceptionHandler
- negocio: TaskService (regras e autorizacao por dono)
- persistencia: Task, TaskRepository (Spring Data JPA)

## O caminho de um GET /api/tasks
1. curl envia a requisicao com o cabecalho Authorization: Bearer <token>
2. Tomcat embutido recebe e o Spring MVC despacha a rota
3. JwtAuthenticationFilter valida assinatura e expiração, autenticando o usuario
4. SecurityFilterChain exige autenticacao para /api/tasks
5. TaskController recebe a chamada e delega ao TaskService
6. TaskService consulta o TaskRepository
7. O Spring Data JPA executa o SELECT no PostgreSQL (servico db, volume pgdata)
8. A lista vira JSON (Jackson) e volta com status 200

## Configuracao e variaveis de ambiente
- Fora de container: SPRING_DATASOURCE_URL = jdbc:postgresql://localhost:5432/taskflow
- Em container: o host e o nome do servico db na rede do Compose
- JWT_SECRET definido no arquivo .env, que fica fora do Git
- SPRING_PROFILES_ACTIVE alterna os perfis dev e prod

## Como rodar
- testes: ./mvnw test
- local: ./mvnw spring-boot:run
- stack completa: docker compose up --build -d
- parar preservando dados: docker compose down

## Erros comuns e correcoes
- Connection refused no app: host localhost dentro do container (use db)
- port already allocated: rode docker compose ps antes de investigar
- 401 Unauthorized: token ausente, invalido ou expirado no filtro
- Could not resolve placeholder: variavel de ambiente ausente sem padrao
- Tabela inexistente: volume com schema antigo (docker compose down -v apaga dados)`,
      },
      { t: 'p', text: 'Repare no que torna o documento autossuficiente: cada seção responde uma pergunta que um colega faria ("o que é?", "como roda?", "onde está o erro?"), e o rastreamento usa os mesmos nomes de classe que existem no repositório. Com esse arquivo no Git, o conhecimento que você consolidou nesta aula deixa de depender da sua memória — e passa a depender apenas da leitura.' },
    ],
  },
}
