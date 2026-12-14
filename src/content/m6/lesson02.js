export default {
  id: 'm6l02',
  moduleId: 'm6',
  number: 2,
  title: 'Spring Security e a SecurityFilterChain',
  durationMinutes: 36,

  objectives: [
    'Descrever o que o spring-boot-starter-security faz ao ser adicionado ao projeto',
    'Explicar o conceito de cadeia de filtros e o papel do bean SecurityFilterChain',
    'Configurar autorização, CSRF e sessão com a DSL lambda do Spring Security 7',
    'Diferenciar as regras permitAll e authenticated em requestMatchers',
    'Testar endpoints públicos e protegidos com curl e interpretar 401 e 200',
  ],

  prerequisites: [
    'Ter concluído a aula "Fundamentos de segurança: authentication e authorization"',
    'Ter concluído a aula "Inversão de Controle (IoC) e Injeção de Dependências (DI)"',
    'Ter concluído a aula "Controllers e mapeamento de endpoints"',
    'Ter concluído a aula "pom.xml e gerenciamento de dependências"',
  ],

  intro: [
    { t: 'p', text: 'Você sabe distinguir autenticação de autorização e conhece 401 e 403. Agora é hora de fazer o Spring Security entrar na TaskFlow — e a primeira coisa que ele faz é incomodar: ao adicionar o starter, **todos os endpoints passam a exigir senha**, até os de login que ainda nem existem.' },
    { t: 'p', text: 'Essa proteção automática é proposital, mas não serve para uma API JSON: o Spring tenta exibir um formulário de login em HTML, gera uma senha provisória no console e mantém sessão em cookie. O trabalho desta aula é assumir o controle, declarando um bean `SecurityFilterChain` que diz exatamente quais caminhos são públicos, quais exigem autenticação e como a proteção deve acontecer.' },
    { t: 'p', text: 'Você vai ver o que o starter configura sozinho, entender a cadeia de filtros por onde toda requisição passa, escrever a classe `SecurityConfig` com a DSL lambda do Spring Security 7, usar HTTP Basic como primeiro degrau de autenticação e testar tudo com `curl`. A autenticação por token começa nas aulas 4 e 5 — aqui o objetivo é a estrutura que vai recebê-la.' },
    { t: 'note', kind: 'warn', title: 'Spring Security 7: sem .and() e sem antMatchers', text: 'Os exemplos desta formação usam a DSL lambda da versão 7, que acompanha o Spring Boot 4.1. Métodos encadeados como .and() e seletores de caminho como antMatchers foram removidos. Aqui você escreve lambdas separadas (csrf(...), sessionManagement(...)) e usa requestMatchers. Se um tutorial antigo mostrar a sintaxe antiga, ela não funciona neste projeto.' },
  ],

  theory: [
    { t: 'h2', text: 'O que o starter muda no projeto' },
    { t: 'p', text: 'A entrada é uma dependência no `pom.xml`, igual a qualquer outra que você já adicionou. O `spring-boot-starter-security` puxa o Spring Security 7 e ativa a auto-configuração de segurança do Boot — que, sem nenhuma configuração sua, protege tudo.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (dependência de segurança)', code: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-security</artifactId>
</dependency>` },
    { t: 'p', text: 'Repare que a tag `<version>` está ausente, como em todos os starters da formação: a versão vem herdada do `spring-boot-starter-parent` (4.1.2), o mesmo mecanismo que você viu na aula 4 do módulo 4. Depois de salvar o `pom.xml`, reinicie a aplicação e observe o console.' },
    { t: 'code', lang: 'plaintext', caption: 'Console ao iniciar com o starter (fragmento)', code: `Using generated security password: 9d3f1a7c5e2b8406a1f7c3d9e5b26480
o.s.s.web.DefaultSecurityFilterChain  : Created security filter chain: anyRequest, authenticated, ...` },
    { t: 'p', text: 'A primeira linha anuncia uma **senha gerada automaticamente** para um usuário provisório chamado `user`: é a porta de entrada emergencial para você não deixar a aplicação aberta enquanto não configura nada. A segunda confirma que uma cadeia de filtros foi criada com a regra `anyRequest, authenticated` — ou seja, **todo endpoint exige autenticação por padrão**, inclusive `GET /api/tasks` e o futuro `POST /api/auth/login`. Além disso, o Boot liga um formulário de login em HTML na raiz e uma sessão em cookie, coisas que uma API JSON não usa.' },
    { t: 'note', kind: 'info', title: 'Por que a proteção vem "errada"', text: 'A configuração padrão é feita para aplicação web com página: formulário, cookie de sessão, tudo aberto por baixo de um login genérico. Como a TaskFlow é uma API REST stateless com login em JSON, o padrão é apenas o ponto de partida — você vai substituí-lo por completo nesta aula.' },

    { t: 'h2', text: 'A cadeia de filtros: por onde toda requisição passa' },
    { t: 'p', text: 'Spring Security não entra dentro dos seus controllers: ele intercepta **antes**. Cada requisição HTTP atravessa uma sequência de filtros — classes que veem o pedido, decidem algo e o repassam — até chegar ao seu código. Essa sequência é a **cadeia de filtros**, e a declaração que diz qual cadeia vale para qual aplicação é o bean `SecurityFilterChain`.' },
    { t: 'code', lang: 'plaintext', caption: 'Percurso de uma requisição na TaskFlow', code: `Requisicao HTTP
      |
      v
[ Filtro de seguranca: autentica, autoriza, checa CSRF ]
      |  (reprovada -> 401/403/403 responde aqui mesmo)
      v
[ Seu controller: TaskController -> TaskService -> TaskRepository ]` },
    { t: 'p', text: 'Repare na linha horizontal: uma requisição **reprovada nunca chega ao controller** — o 401 ou 403 é emitido pelo próprio filtro. Isso muda sua forma de pensar erros de segurança: você não escreve `if (autenticado)` dentro de `TaskController`; você declara a regra uma vez na cadeia e o restante do código só vê requisições que já passaram. Vários filtros podem existir (um para CSRF, outro para sessão, outro para o Basic) — por isso "cadeia".' },

    { t: 'h2', text: 'Declarando a SecurityFilterChain com a DSL lambda' },
    { t: 'p', text: 'A configuração da segurança mora numa classe anotada com `@Configuration` (e `@EnableWebSecurity`, que sinaliza ao Spring que existe configuração própria) contendo um método `@Bean` que recebe `HttpSecurity` e devolve `SecurityFilterChain`. É injeção de dependência no formato que você aprendeu na aula 2 do módulo 4: o Spring entrega o `HttpSecurity` pronto e você o configura.' },
    { t: 'code', lang: 'java', caption: 'SecurityConfig.java', code: `package com.javacademy.taskflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults());
        return http.build();
    }
}` },
    { t: 'p', text: 'Vamos pela ordem em que o código executa. `http.csrf(csrf -> csrf.disable())` desativa a proteção CSRF — o motivo vem na próxima seção. `sessionManagement(...)` com `SessionCreationPolicy.STATELESS` ordena que **nenhuma sessão seja criada**: o servidor não guarda estado do usuário, porque quem vai carregar o estado é o token da aula 5. Em `authorizeHttpRequests`, `requestMatchers("/api/auth/**").permitAll()` libera qualquer caminho sob `/api/auth/` (login e registro) sem autenticação, e `anyRequest().authenticated()` exige identidade em **todo o resto** — é a linha que devolve 401 para `GET /api/tasks` sem credenciais. Por fim, `httpBasic(Customizer.withDefaults())` ativa a autenticação HTTP Basic como primeiro mecanismo de credenciais, e `return http.build();` entrega a cadeia configurada ao container — sem esse retorno o bean não existe e a aplicação nem sobe.' },
    { t: 'note', kind: 'warn', title: 'A ordem das regras importa', text: 'Em authorizeHttpRequests, o Spring Security 7 avalia os especificadores na ordem em que você os escreve e o primeiro que casa decide. Por isso /api/auth/** vem antes de anyRequest: se você inverter, anyRequest casa primeiro, tudo passa a exigir autenticação e o próprio login vira inalcançável.' },

    { t: 'h2', text: 'HTTP Basic: o primeiro degrau de autenticação' },
    { t: 'p', text: 'O HTTP Basic é o mecanismo mais simples de credenciais: o cliente envia email e senha codificados em base64 no cabeçalho `Authorization` de cada requisição. Ele serve aqui como **degrau** — você consegue testar a cadeia inteira hoje, com o usuário `user` e a senha do console — e será substituído pelo token JWT nas aulas 4 a 6, quando o login passar a devolver um token em JSON.' },
    { t: 'code', lang: 'bash', caption: 'Terminal: testando a cadeia com curl', code: `# Sem credenciais: 401, emitido pelo filtro antes do controller
curl -i http://localhost:8080/api/tasks

# Com credenciais Basic (usuario e senha do console): 200
curl -i -u user:9d3f1a7c5e2b8406a1f7c3d9e5b26480 http://localhost:8080/api/tasks` },
    { t: 'p', text: 'No primeiro comando, `-i` faz o `curl` imprimir a linha de status: você verá `HTTP/1.1 401` e o corpo indicando que a identidade não foi estabelecida — a resposta veio do filtro, o controller nem foi chamado. No segundo, `-u user:senha` monta o cabeçalho `Authorization: Basic ...`; com as credenciais válidas, a cadeia libera e a requisição responde `200` com a lista de tarefas. Troque um caractere da senha e o mesmo comando volta a 401: é o ciclo completo de autenticação funcionando.' },

    { t: 'h2', text: 'CSRF e sessão stateless: por que desligamos os dois' },
    { t: 'p', text: '**CSRF** (Cross-Site Request Forgery) é o ataque em que um site malicioso faz o navegador da vítima enviar uma requisição para a sua API **carregando automaticamente o cookie de sessão** — o servidor acredita que veio da vítima. A defesa clássica é um token secreto embutido em cada formulário. Note o detalhe: esse ataque depende de o navegador anexar credenciais sozinho, ou seja, depende de cookie. Como a TaskFlow é stateless e autentica pelo cabeçalho `Authorization` — que código malicioso de outro site não consegue forjar —, o CSRF perde o alvo.' },
    { t: 'table', headers: ['Decisão no SecurityConfig', 'Motivo na TaskFlow'], rows: [
      ['csrf.disable()', 'Sem cookie de sessão não há credencial automática para o ataque CSRF explorar'],
      ['SessionCreationPolicy.STATELESS', 'O servidor não guarda estado por usuário; o token da aula 5 carrega o estado'],
      ['requestMatchers("/api/auth/**").permitAll()', 'Login e registro precisam ser acessíveis justamente para obter autenticação'],
      ['anyRequest().authenticated()', 'Todo o restante, como /api/tasks, exige identidade comprovada'],
    ] },
    { t: 'p', text: 'Duas ressalvas honestas. Primeiro: desabilitar CSRF só é seguro **enquanto** não existir cookie de sessão — se um dia você voltar para autenticação por cookie, o CSRF volta a ser assunto. Segundo: stateless não é sinônimo de "não me preocupo com mais nada" (a aula 1 cobriu isso); HTTPS, CORS restrito e limite de tentativas continuam valendo. A aula 9 traz a lista completa de boas práticas.' },

    { t: 'h2', text: 'AuthenticationManager: quem confere as credenciais' },
    { t: 'p', text: 'Quando `-u user:senha` chega, alguém precisa responder "essa senha está certa?". No Spring esse alguém é o **AuthenticationManager**: objeto do container que recebe email e senha, procura o usuário e compara as credenciais, devolvendo um resultado que a cadeia transforma em liberação ou 401. Por padrão, ele usa o usuário `user` gerado no console. Nas próximas aulas você troca essa fonte: o registro da aula 3 cria usuários reais no banco, o `PasswordEncoder` compara hashes BCrypt e, da aula 6 em diante, a autenticação passa a checar o token do cabeçalho em vez de Basic.' },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A estrutura está pronta e testável com curl, mas a autenticação ainda é HTTP Basic com senha em texto no pedido. Na aula seguinte você cria a entidade User, aplica BCrypt com PasswordEncoder e aprende a guardar senha como hash — o que destrava o endpoint de registro.' },
  ],

  commonMistakes: [
    {
      title: 'Esquecer a linha anyRequest().authenticated() e deixar tudo aberto',
      text: 'Escrever apenas o requestMatchers de /api/auth/** sem a regra geral libera o resto por omissão — e a API inteira fica acessível sem login. A cadeia só protege o que a regra diz proteger: sempre que liberar algo com permitAll, complete com anyRequest().authenticated() para pegar tudo o que não foi liberado explicitamente.',
    },
    {
      title: 'Inverter a ordem das regras de autorização',
      text: 'Se anyRequest().authenticated() for escrito antes de requestMatchers("/api/auth/**").permitAll(), o especificador geral casa primeiro, tudo passa a exigir autenticação e o próprio login retorna 401. Escreva os caminhos públicos específicos primeiro e o catch-all no final — a ordem no código é a ordem de avaliação.',
    },
    {
      title: 'Copiar a sintaxe antiga com .and() e antMatchers',
      text: 'Tutoriais de versões antigas encadeiam configuração com .and() e usam antMatchers para caminhos; no Spring Security 7 esses métodos não existem mais e o código nem compila. Use a DSL lambda — métodos separados como csrf(csrf -> ...) — e requestMatchers, é a única sintaxe válida nesta formação.',
    },
    {
      title: 'Manter CSRF e sessão ativos sem perceber o que isso implica',
      text: 'Deixar o padrão ligado significa formulário de login em HTML, cookie de sessão e comportamento que não combina com uma API JSON stateless. Pior: alguns erros ficam difíceis de diagnosticar, porque a requisição é recusada ou redirecionada antes de chegar ao seu controller. Declare CSRF off e STATELESS de forma explícita e consciente.',
    },
  ],

  bestPractices: [
    {
      title: 'Centralize toda a segurança em uma única SecurityConfig',
      text: 'Uma classe @Configuration com um bean SecurityFilterChain concentra as regras de acesso da aplicação inteira. Nada de espalhar configuração de segurança por controllers: regras declaradas num lugar só são revisáveis, testáveis e fáceis de encontrar quando algo é liberado ou bloqueado por engano.',
    },
    {
      title: 'Libere somente o estritamente necessário',
      text: 'permitAll é uma exceção, não o padrão. Liste os caminhos realmente públicos (/api/auth/**) e deixe qualquerRequest().authenticated() capturar o resto. Essa postura — menor privilégio — garante que um endpoint novo criado amanhã nasce protegido, sem que ninguém precise lembrar de adicioná-lo à lista.',
    },
    {
      title: 'Teste a cadeia com curl antes de escrever o client',
      text: 'Antes de integrar com front-end ou mobile, confirme os status com comandos: 401 sem credenciais, 200 com credenciais, 401 em /api/auth/login protegida por engano. São segundos de teste que revelam ordem de regra trocada, caminho mal escrito e credencial errada — muito antes de virar bug de integração.',
    },
    {
      title: 'Declare sessionCreationPolicy.STATELESS desde o início',
      text: 'Mesmo usando HTTP Basic hoje, já grave a intenção stateless: nenhuma sessão criada, nenhum cookie de sessão. Quando o JWT entrar, nada muda na cadeia — e você evita a fase intermediária confusa em que a aplicação tem Basic e cookie de sessão ativos ao mesmo tempo, gerando identidades em duplicidade.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O `spring-boot-starter-security` protege **todos os endpoints por padrão**, gera uma senha provisória para o usuário `user` no console e oferece login em HTML — comportamento web, não o de uma API JSON.',
      'Toda requisição atravessa uma **cadeia de filtros** antes do controller: reprovadas, recebem 401/403 sem jamais chegar ao seu código.',
      'A configuração mora em um bean **`SecurityFilterChain`** dentro de uma classe `@Configuration` com `@EnableWebSecurity`, recebendo `HttpSecurity` por injeção.',
      'A **DSL lambda** do Spring Security 7 usa métodos separados (`csrf(...)`, `sessionManagement(...)`): não existe mais `.and()` nem `antMatchers`.',
      '`requestMatchers("/api/auth/**").permitAll()` libera login e registro; **`anyRequest().authenticated()`** protege todo o resto — e vem sempre depois, pois a ordem das regras importa.',
      '`csrf.disable()` + `SessionCreationPolicy.STATELESS` é a combinação certa para API JSON: sem cookie, o CSRF perde o alvo e o servidor não guarda estado por usuário.',
      'O **HTTP Basic** (`-u usuario:senha` no curl) é apenas o primeiro degrau: serve para testar a cadeia e será substituído pelo JWT nas aulas 4 a 6.',
      'O **AuthenticationManager** é quem confere as credenciais; nas próximas aulas a fonte dele vira o banco, com senha em hash BCrypt.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'A cadeia está declarada e testada, mas a senha ainda viaja em texto no Basic e vive no console. Na aula seguinte você cria a entidade User, configura o PasswordEncoder e passa a guardar e comparar senhas com hash BCrypt.' },
  ],

  exercises: [
    {
      id: 'm6l02e1',
      type: 'mc',
      question: 'Um colega adicionou spring-boot-starter-security ao pom.xml da TaskFlow e reiniciou a aplicação, sem escrever nenhuma configuração. O que acontece agora?',
      options: [
        'Nada muda: o starter só entra em ação quando existe uma SecurityConfig',
        'Todos os endpoints passam a exigir autenticação, um usuário user é criado com senha gerada no console e há um formulário de login em HTML na raiz',
        'A aplicação falha ao iniciar por falta do bean SecurityFilterChain',
        'Somente /api/tasks fica protegido; /api/auth continua aberto',
      ],
      answer: 1,
      explanation:
        'A auto-configuração do Boot cria uma cadeia padrão com a regra `anyRequest, authenticated`: **tudo** exige autenticação, inclusive rotas que ainda não existem. Em paralelo, é gerada uma senha provisória para o usuário `user` (exibida no console) e um formulário de login é publicado na raiz. A opção 1 erra porque a proteção é automática; a 3 erra porque a cadeia padrão existe sem configuração sua; a 4 erra porque sem regras explícitas não há exceção para nenhum caminho.',
    },
    {
      id: 'm6l02e2',
      type: 'code',
      question: 'Analise a configuração abaixo. Qual linha permite que POST /api/auth/login seja acessível sem autenticação?',
      code: `http
    .csrf(csrf -> csrf.disable())
    .authorizeHttpRequests(auth -> auth
        .requestMatchers("/api/auth/**").permitAll()
        .anyRequest().authenticated())
    .httpBasic(Customizer.withDefaults());`,
      lang: 'java',
      options: [
        'A linha .anyRequest().authenticated()',
        'A linha .requestMatchers("/api/auth/**").permitAll()',
        'A linha .httpBasic(Customizer.withDefaults())',
        'A linha .csrf(csrf -> csrf.disable())',
      ],
      answer: 1,
      explanation:
        '`requestMatchers("/api/auth/**").permitAll()` é a regra que casa com qualquer caminho iniciado em `/api/auth/` e o declara público — `POST /api/auth/login` cai exatamente nesse padrão. `anyRequest().authenticated()` faz o oposto (exige identidade no resto); `httpBasic` define **como** as credenciais são recebidas, não libera caminho algum; e o `csrf.disable()` lida com token de formulário, sem relação com autorização.',
    },
    {
      id: 'm6l02e3',
      type: 'tf',
      question: 'Na DSL lambda do Spring Security 7, ainda é possível intercalar configurações usando o método .and() para voltar ao objeto HttpSecurity após cada bloco.',
      answer: false,
      explanation:
        'O `.and()` pertence à sintaxe de encadeamento antiga, removida no Spring Security 7. Na DSL lambda atual cada configuração é um método próprio do `HttpSecurity` chamado em sequência — `csrf(...)`, `sessionManagement(...)`, `authorizeHttpRequests(...)`, `httpBasic(...)` — e não há necessidade de "voltar" de nada. Seguir um tutorial antigo com `.and()` resulta em erro de compilação neste projeto.',
    },
    {
      id: 'm6l02e4',
      type: 'short',
      question: 'Por que a configuração da TaskFlow desabilita o CSRF e define a sessão como STATELESS, em vez de manter os padrões do Spring Security?',
      keywords: [
        ['csrf'],
        ['stateless', 'sessao', 'sem estado', 'cookie'],
        ['json', 'token', 'cabecalho', 'authorization'],
      ],
      answerText:
        'Porque a TaskFlow é uma API JSON em estado stateless: sem cookie de sessão não há credencial automática que um ataque CSRF possa explorar, e o servidor não deve guardar estado por usuário — quem carrega o estado é o token enviado no cabeçalho Authorization a cada requisição.',
      explanation: 'A resposta precisa conectar os três pontos: o **CSRF** depende de cookie para funcionar (sem ele, o ataque não tem alvo); **STATELESS** significa que o servidor não cria sessão nem guarda estado por usuário; e a autenticação da API acontece pelo **cabeçalho** `Authorization`, enviado pelo código do cliente — algo que um site malicioso não consegue fazer o navegador anexar sozinho.',
    },
    {
      id: 'm6l02e5',
      type: 'mc',
      question: 'Em uma SecurityFilterChain, qual é a responsabilidade do especificador anyRequest().authenticated()?',
      options: [
        'Liberar todos os caminhos da aplicação, inclusive os de login',
        'Exigir autenticação para toda requisição que não foi casada por uma regra anterior',
        'Ativar a autenticação HTTP Basic nos endpoints indicados',
        'Criar uma sessão de servidor para cada usuário autenticado',
      ],
      answer: 1,
      explanation:
        '`anyRequest()` casa com **qualquer requisição** ainda não tratada e `.authenticated()` exige que ela tenha identidade — é o catch-all que mantém protegido tudo o que não foi liberado explicitamente (como `/api/auth/**`). Ele não libera nada (opção 1), não define o mecanismo de credenciais (isso é `httpBasic`, opção 3) e não tem relação com sessão: `STATELESS` justamente proíbe criar sessão (opção 4).',
    },
  ],

  challenge: {
    id: 'm6l02c1',
    title: 'SecurityConfig com página inicial pública',
    fileName: 'SecurityConfig.java',
    prompt: `A TaskFlow ganhou uma página inicial estática (index.html) e uma rota de status (/status) que devolve JSON simples sem autenticação, e a equipe decidiu que ambos devem ser públicos além de /api/auth/**. Escreva a classe SecurityConfig, no package com.javacademy.taskflow.config, com um bean @Bean SecurityFilterChain securityFilterChain(HttpSecurity http) que: libera /index.html, /status e /api/auth/** com permitAll; exige autenticação para qualquer outra requisição com anyRequest().authenticated(); desativa o CSRF; força a sessão STATELESS; mantém o HTTP Basic com Customizer.withDefaults() como mecanismo de credenciais; e devolve http.build(). Use exclusivamente a DSL lambda do Spring Security 7 — sem .and() nem antMatchers. Após escrever, teste com curl: GET /status deve responder 200 sem credenciais, enquanto GET /api/tasks deve responder 401 sem credenciais e 200 com elas.`,
    starterCode: `package com.javacademy.taskflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        // configure autorizacao, CSRF, sessao e HTTP Basic aqui
        return null;
    }
}`,
    criteria: [
      'A classe é anotada com @Configuration e @EnableWebSecurity e o método securityFilterChain é anotado com @Bean',
      'Os caminhos /index.html, /status e /api/auth/** são liberados com requestMatchers(...).permitAll() antes de qualquer regra geral',
      'A regra anyRequest().authenticated() aparece depois dos caminhos públicos e protege todo o restante',
      'O CSRF está desabilitado e a sessão está com SessionCreationPolicy.STATELESS, ambos na forma lambda',
      'O método devolve http.build() (não null) e o HTTP Basic está ativo com Customizer.withDefaults()',
      'Nenhum uso de .and() nem antMatchers: apenas a sintaxe do Spring Security 7',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução mantém a mesma estrutura da aula, acrescentando dois caminhos públicos. O ponto crítico é a ordem: os especificadores específicos vêm primeiro e o catch-all por último — se qualquerRequest subisse antes, /index.html e /status seriam bloqueados junto com o resto.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'SecurityConfig.java',
        code: `package com.javacademy.taskflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session
                .sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/index.html", "/status", "/api/auth/**").permitAll()
                .anyRequest().authenticated())
            .httpBasic(Customizer.withDefaults());
        return http.build();
    }
}`,
      },
      { t: 'p', text: 'Repare que os três caminhos públicos foram agrupados num único `requestMatchers` com três argumentos — o método aceita varargs. E lembre do teste manual: com a cadeia no ar, `curl -i http://localhost:8080/status` deve devolver 200 sem credenciais, enquanto `curl -i http://localhost:8080/api/tasks` deve devolver 401; acrescentando `-u user:senha`, o mesmo comando passa a 200.' },
    ],
  },
}
