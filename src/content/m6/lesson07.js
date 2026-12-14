export default {
  id: 'm6l07',
  moduleId: 'm6',
  number: 7,
  title: 'Endpoints públicos e privados com estado stateless',
  durationMinutes: 34,

  objectives: [
    'Mapear quais endpoints da TaskFlow API são públicos e quais exigem token autenticado',
    'Consolidar o JwtAuthenticationFilter e o mapa de regras em uma única SecurityFilterChain',
    'Explicar o que a política STATELESS muda na prática e por ela escala melhor em múltiplas instâncias',
    'Distinguir os status 401 e 403 e configurar um AuthenticationEntryPoint que responde JSON',
    'Validar o ciclo completo com curl: registro, login, 401 sem token e 200 com token',
  ],

  prerequisites: [
    'Ter concluído a aula "Filtros de autenticação e OncePerRequestFilter"',
    'Ter concluído a aula "Spring Security e a SecurityFilterChain"',
    'Ter concluído a aula "Geração e validação de tokens JWT"',
    'Ter concluído a aula "Controllers e mapeamento de endpoints" do módulo 4',
    'Ter concluído a aula "Tratamento global de exceções com @RestControllerAdvice" do módulo 4',
  ],

  intro: [
    { t: 'p', text: 'Você já tem um filtro que lê o token e uma `SecurityFilterChain` que decide o que é público. O que falta é **fechar o acordo entre as duas peças**: um mapa claro de rotas liberadas e rotas protegidas, uma resposta previsível para quem chega sem identidade e a resposta certa para a pergunta "o servidor guarda estado entre uma requisição e outra?".' },
    { t: 'p', text: 'Essa pergunta tem um nome feio e uma consequência prática enorme: **stateless**. Quando a API não guarda sessão, cada requisição carrega sozinha a prova de quem é o dono. Isso muda o comportamento do Spring Security, a forma como você testa com `curl` e, mais tarde, a capacidade de rodar a TaskFlow em várias instâncias ao mesmo tempo.' },
    { t: 'p', text: 'Nesta aula você monta o mapa de endpoints da TaskFlow, escreve a `SecurityFilterChain` consolidada, entende o ciclo de vida do `SecurityContext` sem sessão, executa a caminhada completa de `curl` (registro, login, 401 sem token, 200 com token), configura o `AuthenticationEntryPoint` que padroniza o 401 e resolve o CORS para o navegador conversar com a API.' },
    { t: 'note', kind: 'tip', title: 'Pré-requisito de máquina', text: 'Deixe a aplicação rodando com `./mvnw spring-boot:run` e um terminal à mão para os comandos `curl` da seção de ponta a ponta. Ter o banco acessível e um usuário recém-criado deixa o teste muito mais rápido.' },
  ],

  theory: [
    { t: 'h2', text: 'O mapa de endpoints: público e privado' },
    { t: 'p', text: 'Toda API REST com autenticação precisa de um mapa explícito: **quem pode chamar o quê sem identidade**. Na TaskFlow a regra é simples e vale a pena decorar, porque ela segue o padrão de qualquer API que você for manter depois:' },
    { t: 'table', headers: ['Método e caminho', 'Quem pode chamar', 'Regra na cadeia'], rows: [
      ['POST /api/auth/register', 'Qualquer um (antes de ter conta)', 'permitAll()'],
      ['POST /api/auth/login', 'Qualquer um (com e-mail e senha)', 'permitAll()'],
      ['GET /api/tasks', 'Usuário autenticado com token válido', 'authenticated()'],
      ['POST /api/tasks', 'Usuário autenticado com token válido', 'authenticated()'],
      ['GET, PUT, DELETE /api/tasks/{id}', 'Usuário autenticado com token válido', 'authenticated()'],
    ] },
    { t: 'p', text: 'Duas observações. Primeiro, a rota de login **precisa** ser pública: exigir token para pedir token seria um impasse. Segundo, usamos o curinga `/api/auth/**` para cobrir tudo o que for acrescentado em `/api/auth` (por exemplo um `POST /api/auth/password` no futuro), e o curinga `anyRequest().authenticated()` para dizer "todo o resto exige identidade" — assim nenhum endpoint novo nasce aberto por acidente.' },

    { t: 'h2', text: 'A SecurityFilterChain com o mapa de regras' },
    {
      t: 'code',
      lang: 'java',
      caption: 'SecurityConfig.java — mapa de endpoints e filtro da aula 6',
      code: `package com.javacademy.taskflow.config;

import com.javacademy.taskflow.security.JwtAuthenticationFilter;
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

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}`,
    },
    { t: 'p', text: 'Analise as linhas-chave. `csrf(csrf -> csrf.disable())` desativa a proteção contra CSRF porque não há formulário nem sessão para proteger (o token de segurança está no cabeçalho `Authorization`). `sessionCreationPolicy(SessionCreationPolicy.STATELESS)` ordena que o Spring Security não crie nem leia `HttpSession`. Em `authorizeHttpRequests`, a linha `.requestMatchers("/api/auth/**").permitAll()` libera a área de autenticação e vem **antes** de `.anyRequest().authenticated()`, porque a cadeia aplica a primeira regra que casa com o caminho. Por fim, `addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)` mantém o filtro da aula anterior no lugar certo.' },
    { t: 'note', kind: 'warn', title: 'A regra que ninguém vê faltar até quebrar', text: 'Esquecer `.requestMatchers("/api/auth/**").permitAll()` faz o registro e o login responderem 401 ou 403 antes de chegar ao AuthController: o cliente não consegue nem criar conta, e a mensagem "unauthorized" induz a pensar em problema de token. Quando um endpoint de login parar de funcionar, olhe o mapa de regras primeiro.' },

    { t: 'h2', text: 'O que stateless realmente significa' },
    { t: 'p', text: '`STATELESS` não significa "a aplicação não tem estado" — o banco continua guardando tarefas. Significa que **a identidade do usuário não fica guardada entre uma requisição e outra no servidor**. Não há `HttpSession`, não há cookie de sessão e o `SecurityContext` nasce e morre dentro do ciclo de vida de uma única requisição.' },
    { t: 'table', headers: ['Aspecto', 'Com sessão (HttpSession)', 'STATELESS (JWT)'], rows: [
      ['Onde a identidade mora', 'Sessão gravada no servidor', 'Token no cliente, enviado por requisição'],
      ['O que o servidor guarda', 'Id de sessão, atributos e SecurityContext', 'Nada entre requisições'],
      ['Escala horizontal', 'Exige sessão replicada ou sessão fixada por instância', 'Qualquer instância atende qualquer requisição'],
      ['Reiniciar a aplicação', 'Derruba as sessões e desloga todo mundo', 'Nada muda para o cliente'],
      ['Custo por requisição', 'Leitura de cookie e busca da sessão', 'Parse do token já presente no cabeçalho'],
    ] },
    { t: 'p', text: 'O ciclo de vida de uma requisição em modo stateless tem quatro tempos: (1) o `JwtAuthenticationFilter` lê o token e publica a autenticação no `SecurityContextHolder` da thread; (2) o `AuthorizationFilter` lê esse contexto e aplica o mapa de regras; (3) o controller e o service trabalham com o usuário já identificado; (4) ao terminar, o Spring Security **limpa** o contexto da thread e nada é persistido. A próxima requisição recomeça do zero, com o token que o cliente enviar.' },
    { t: 'p', text: 'É por isso que a API escala: se amanhã você subir três cópias da TaskFlow atrás de um balanceador, qualquer cópia consegue validar o token e atender o pedido, porque nenhuma delas precisa saber o que as outras guardaram. Com sessão, o balanceador seria obrigado a mandar sempre o mesmo cliente para a mesma instância (sessão fixada) ou a replicar a sessão — trabalho extra e mais um ponto de falha.' },

    { t: 'h2', text: 'De ponta a ponta: o ciclo completo com curl' },
    { t: 'p', text: 'A teoria só convence quando os status batem. Execute os quatro comandos abaixo em ordem, com a aplicação no ar:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — registro, login, 401 sem token e 200 com token',
      code: `# 1) criar conta: endpoint publico, nao exige token
curl -i -X POST http://localhost:8080/api/auth/register \\
  -H "Content-Type: application/json" \\
  -d '{"name":"Ana Silva","email":"ana@taskflow.dev","password":"segredo123"}'

# 2) login: copie o token devolvido no corpo da resposta
curl -s -X POST http://localhost:8080/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"ana@taskflow.dev","password":"segredo123"}'

# 3) endpoint privado SEM token: esperado 401
curl -i http://localhost:8080/api/tasks

# 4) endpoint privado COM token: esperado 200 com a lista de tarefas
TOKEN="cole aqui o token retornado no passo 2"
curl -i http://localhost:8080/api/tasks \\
  -H "Authorization: Bearer $TOKEN"`,
    },
    { t: 'p', text: 'No passo 1, a presença de `-i` deixa você ver `HTTP/1.1 201` (ou `200`, conforme o seu `AuthController`): o `permitAll()` do mapa deixou a requisição chegar ao controller sem autenticação. No passo 2, o corpo devolvido pelo `POST /api/auth/login` traz o JWT que você guarda na variável `TOKEN`. No passo 3, a mesma URL do passo 4 responde `401` porque `anyRequest().authenticated()` encontrou o contexto vazio e o `AuthenticationEntryPoint` escreveu o JSON de erro. No passo 4, o cabeçalho `Authorization: Bearer $TOKEN` faz o filtro da aula 6 autenticar a requisição e o `GET /api/tasks` responde `200`.' },
    { t: 'note', kind: 'info', title: 'Se o passo 4 devolver 401', text: 'Confirme três coisas nesta ordem: o token foi copiado sem aspas ou espaços sobrando; o prefixo é exatamente `Bearer ` (letra maiúscula e um espaço); e o e-mail do token ainda existe no banco. Se tudo estiver certo, revise se o `JwtAuthenticationFilter` está registrado com `addFilterBefore` — sem registro, o token é ignorado.' },

    { t: 'h2', text: '401 e 403: quem responde o quê' },
    { t: 'p', text: 'Os dois status se confundem o tempo todo, mas a distinção é objetiva e guia o tratamento do cliente:' },
    { t: 'table', headers: ['Status', 'O que significa', 'Quando acontece', 'Quem responde'], rows: [
      ['401 Unauthorized', 'Não sei quem você é', 'Token ausente, malformado, expirado ou assinatura inválida', '`AuthenticationEntryPoint`'],
      ['403 Forbidden', 'Sei quem você é, mas você não pode', 'Autenticado sem papel ou sem dono do recurso', '`AccessDeniedHandler`'],
    ] },
    { t: 'p', text: 'Sem configuração explícita, o Spring Security devolve 403 até para quem chegou sem identidade, o que confunde o cliente: ele não sabe se deve fazer login de novo ou pedir permissão. Por isso instalamos um `AuthenticationEntryPoint` que traduz "não sei quem você é" em 401 com o mesmo formato de JSON usado pelo filtro da aula 6.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'RestAuthenticationEntryPoint.java',
      code: `package com.javacademy.taskflow.security;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.security.web.AuthenticationEntryPoint;

public class RestAuthenticationEntryPoint implements AuthenticationEntryPoint {

    @Override
    public void commence(HttpServletRequest request,
                         HttpServletResponse response,
                         AuthenticationException authException) throws IOException {
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        response.getWriter().write(
            "{\\"error\\":\\"unauthorized\\",\\"message\\":\\"Token ausente ou invalido\\"}");
    }
}`,
    },
    { t: 'p', text: 'A classe implementa `AuthenticationEntryPoint` e sobrescreve `commence`, o método chamado quando a autorização bloqueia por falta de identidade. As linhas `setStatus(HttpServletResponse.SC_UNAUTHORIZED)` e `setContentType("application/json")` fixam 401 e o tipo da resposta; a última linha escreve o corpo que o cliente vai ler. Para ativar, injete a classe na `SecurityConfig` e acrescente `.exceptionHandling(exception -> exception.authenticationEntryPoint(entryPoint))` logo antes de `addFilterBefore` — o mesmo ponto de ativação usado por qualquer outro ajuste da cadeia, sempre na DSL lambda, sem `.and()`.' },

    { t: 'h2', text: 'CORS: quando o cliente é um navegador' },
    { t: 'p', text: 'Se quem chama a API é o `curl`, não há mais nada a fazer. Se é um **navegador** (o front da TaskFlow rodando em `http://localhost:5173`), a política de mesma origem dele bloqueia a resposta: a página faria um pedido de origem diferente e o navegador só devolve o resultado ao código da página se a API declarar que aquela origem é bem-vinda. Na prática, o navegador ainda envia uma requisição `OPTIONS` (preflight) perguntando métodos e cabeçalhos permitidos antes do POST ou PUT de verdade.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'SecurityConfig.java (fragmento: bean CorsConfigurationSource)',
      code: `@Bean
public CorsConfigurationSource corsConfigurationSource() {
    CorsConfiguration config = new CorsConfiguration();
    config.setAllowedOrigins(List.of("http://localhost:5173"));
    config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
    config.setAllowedHeaders(List.of("Authorization", "Content-Type"));
    config.setAllowCredentials(true);

    UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
    source.registerCorsConfiguration("/api/**", config);
    return source;
}`,
    },
    { t: 'p', text: 'O bean cria uma `CorsConfiguration` com a origem do front em `setAllowedOrigins`, os métodos que a API usa em `setAllowedMethods` e, essencialmente, `setAllowedHeaders(List.of("Authorization", "Content-Type"))` — sem declarar `Authorization` como cabeçalho permitido, o navegador descarta a resposta porque o próprio envio do token já teria sido barrado. `registerCorsConfiguration("/api/**", config)` limita a regra às rotas da API. Para ligar tudo, acrescente `.cors(cors -> cors.configurationSource(corsConfigurationSource()))` na cadeia, logo após `.csrf(...)`.' },
    { t: 'note', kind: 'warn', title: 'Origem curinga é vazamento em produção', text: 'Nunca use `setAllowedOrigins(List.of("*"))` junto com `setAllowCredentials(true)` em produção: o navegador rejeita essa combinação e, mesmo que aceitasse, qualquer site poderia falar com a sua API em nome do usuário logado. Liste os domínios reais do front e mantenha `localhost:5173` apenas em desenvolvimento.' },

    { t: 'h3', text: 'Testes leves com MockMvc e @WithMockUser' },
    { t: 'p', text: 'Antes do módulo 7 fechar os testes de ponta a ponta, já dá para escrever testes rápidos de autorização: `@WithMockUser` publica uma autenticação de mentira no contexto para aquele método de teste, sem precisar de token real.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'TaskControllerTest.java (fragmento — visão geral dos testes do módulo 7)',
      code: `@Test
@WithMockUser(username = "ana@taskflow.dev", roles = "USER")
void deveListarTarefasComUsuarioAutenticado() throws Exception {
    mockMvc.perform(get("/api/tasks"))
        .andExpect(status().isOk());
}

@Test
void deveBloquearListagemSemUsuario() throws Exception {
    mockMvc.perform(get("/api/tasks"))
        .andExpect(status().isUnauthorized());
}`,
    },
    { t: 'p', text: 'No primeiro método, `@WithMockUser(roles = "USER")` simula um usuário autenticado e a espera é `isOk()`: as regras da cadeia foram satisfeitas. No segundo, a ausência de qualquer autenticação leva ao seu `AuthenticationEntryPoint`, por isso `isUnauthorized()`. Repare que nenhum dos testes monta um JWT — é a vantagem de testar a política de acesso separadamente da emissão de tokens.' },
  ],

  commonMistakes: [
    { title: 'Esquecer de liberar /api/auth/register e /api/auth/login', text: 'Sem `permitAll()` nessa rota, o `authorizeHttpRequests` derruba o pedido antes do controller e o desenvolvedor passa horas investigando "token inválido" em quem nem tem token. Lembre-se de que **as regras são avaliadas na ordem em que aparecem**: publique as rotas públicas antes de `anyRequest().authenticated()`.' },
    { title: 'Deixar o formLogin ligado junto com STATELESS', text: '`.formLogin(Customizer.withDefaults())` pressupõe página de login e sessão: o Spring Security passa a criar `HttpSession` e a servir `/login`, contrariando a política stateless e fazendo o navegador guardar cookie de sessão. Em uma API de token, não existe login por formulário — quem emite o JWT é o `POST /api/auth/login`.' },
    { title: 'Achar que stateless significa "sem autorização"', text: 'A política `STATELESS` apenas proíbe persistir identidade entre requisições; ela **não decide** quem acessa o quê. Quem decide é o mapa de `authorizeHttpRequests` somado ao `JwtAuthenticationFilter`. Tirar o `sessionCreationPolicy` e manter as regras muda pouco; tirar as regras e manter a política abre a API inteira.' },
    { title: 'Refatorar a SecurityConfig e deixar o filtro para trás', text: 'Ao reorganizar métodos ou criar uma segunda configuração, é comum perder a linha `addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)`. O resultado é sutil: login e registro funcionam, mas todo token enviado é ignorado e os endpoints privados respondem 401 mesmo com token válido.' },
    { title: 'Liberar CORS com origem curinga', text: '`setAllowedOrigins(List.of("*"))` com credenciais é rejeitado pelo navegador e, quando não é, permite que qualquer site faça requisições autenticadas em nome do usuário. Declare apenas as origens reais do front e mantenha a lista curta e revisada.' },
  ],

  bestPractices: [
    { title: 'Declare as rotas públicas uma a uma, na frente da cadeia', text: 'Prefira `requestMatchers("/api/auth/register", "/api/auth/login").permitAll()` explícito a liberar tudo o que parecer público. Uma lista nominal é revisável em cinco segundos e evita que uma rota nova como `/api/debug` herde acesso aberto por um curinga mal colocado.' },
    { title: 'Padronize o corpo de erro de autenticação', text: 'Filtro e `AuthenticationEntryPoint` devem escrever o mesmo formato (`error` + `message`). Assim o cliente trata qualquer 401 com uma única rotina de tratamento, e você não precisa de um parser diferente por tipo de falha.' },
    { title: 'Rode sempre os mesmos quatro testes ao mexer na segurança', text: 'Registro público (2xx), login devolvendo token (2xx), chamada sem token (401) e chamada com token (200). Essa caminhada de `curl` leva um minuto, cobre o mapa, o filtro, o entry point e a política stateless, e pega regressões que um teste isolado não vê.' },
    { title: 'Mantenha uma única SecurityFilterChain para a API', text: 'Várias cadeias só fazem sentido quando existem padrões de segurança realmente distintos (por exemplo API pública e painel interno com sessão). Com uma cadeia bem organizada, você lê o mapa de regras de cima a baixo e entende a política inteira sem alternar entre configurações.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O mapa da TaskFlow é curto: `/api/auth/**` com `permitAll()`, todo o resto com `authenticated()`.',
      'As regras são avaliadas na ordem escrita: rotas públicas antes de `anyRequest().authenticated()`.',
      '`SessionCreationPolicy.STATELESS` impede criação e leitura de `HttpSession`: a identidade vive só no token enviado por requisição.',
      'Sem sessão, o `SecurityContext` nasce no filtro, é lido pela autorização e é limpo ao fim de cada requisição — por isso qualquer instância atende qualquer cliente.',
      'A caminhada de `curl` confirma o contrato: registro 2xx, login devolve token, sem token 401, com token 200.',
      '401 é problema de identidade (token ausente ou inválido) e é respondido pelo `AuthenticationEntryPoint`; 403 é problema de permissão.',
      'CORS exige declarar origens, métodos e o cabeçalho `Authorization` para o navegador liberar as respostas da API.',
      '`@WithMockUser` permite testar autorização sem emitir JWT, preparando os testes do módulo 7.',
    ] },
    { t: 'note', kind: 'info', title: 'Próximo passo', text: 'Autenticar não é autorizar. Na aula seguinte você divide o acesso em dois eixos: papel (ADMIN ou USER) na cadeia e na anotação `@PreAuthorize`, e dono do recurso, com a `Task` ganhando um relacionamento com o `User` que a criou.' },
  ],

  exercises: [
    {
      id: 'm6l07e1',
      type: 'mc',
      question: 'Na SecurityFilterChain da TaskFlow, qual linha é obrigatória para permitir que um usuário novo crie conta sem possuir token?',
      options: [
        '.requestMatchers("/api/tasks").permitAll()',
        '.requestMatchers("/api/auth/**").permitAll()',
        '.anyRequest().permitAll()',
        '.requestMatchers("/api/tasks/{id}").authenticated()',
      ],
      answer: 1,
      explanation: 'O registro acontece em `POST /api/auth/register`, que está dentro de `/api/auth/**`: só a linha `.requestMatchers("/api/auth/**").permitAll()` libera essa área. Liberar `/api/tasks` abriria as tarefas para qualquer anônimo, `anyRequest().permitAll()` derrubaria a proteção inteira e exigir token em `/api/tasks/{id}` não tem relação com criação de conta.',
    },
    {
      id: 'm6l07e2',
      type: 'tf',
      question: 'Com SessionCreationPolicy.STATELESS, o Spring Security não cria nem lê HttpSession, e cada requisição precisa comprovar a identidade pelo token que envia no cabeçalho Authorization.',
      answer: true,
      explanation: 'É exatamente o contrato da política `STATELESS`: sem `HttpSession`, não há onde gravar o `SecurityContext` entre requisições, então o `SecurityContextHolder` é populado pelo `JwtAuthenticationFilter` a cada pedido e limpo ao final. A consequência prática é a escalabilidade: qualquer instância da aplicação consegue atender qualquer requisição, pois o estado viaja com o cliente no token.',
    },
    {
      id: 'm6l07e3',
      type: 'code',
      question: 'A cadeia abaixo foi publicada sem nenhuma outra regra. O que acontece com um POST /api/auth/register vindo de um cliente sem token?',
      code: `http.authorizeHttpRequests(auth -> auth
    .anyRequest().authenticated())
    .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);`,
      lang: 'java',
      options: [
        'A requisição é rejeitada com 401 ou 403 antes de chegar ao AuthController',
        'O AuthController recebe a requisição porque rota de autenticação é sempre pública',
        'O servidor responde 404, pois a rota não foi declarada na cadeia',
        'A resposta é 500, pois o filtro lança exceção ao não encontrar token',
      ],
      answer: 0,
      explanation: '`anyRequest().authenticated()` casa com **qualquer** caminho, inclusive `/api/auth/register`, e a requisição não tem autenticação no contexto: a autorização bloqueia antes do despacho para o controller. Rotas não precisam ser declaradas para existirem (derruba o 404) e o filtro não lança exceção quando falta token — ele apenas encadeia. Falta a linha `requestMatchers("/api/auth/**").permitAll()` antes de `anyRequest()`.',
    },
    {
      id: 'm6l07e4',
      type: 'short',
      question: 'Explique por que uma API stateless com JWT consegue escalar horizontalmente com várias instâncias atrás de um balanceador, e uma API com sessão em memória não.',
      keywords: [
        ['sessao', 'estado', 'memoria', 'servidor'],
        ['token', 'requisicao', 'cliente', 'comprova', 'envia'],
        ['instancia', 'qualquer', 'balanceador', 'horizontal'],
      ],
      answerText: 'Com sessão, o estado de autenticação fica no servidor e o balanceador precisaria mandar o cliente sempre para a mesma instância; com stateless, nada é guardado entre requisições e cada pedido carrega o token, então qualquer instância valida e atende o mesmo pedido.',
      explanation: 'A palavra-chave é **onde mora o estado**. Na API com `HttpSession`, o id da sessão aponta para dados gravados em uma instância específica, o que exige sessão replicada ou sessão fixada. Em modo `STATELESS`, o servidor guarda apenas o banco de dados: a identidade chega a cada requisição no cabeçalho `Authorization` e é validada pela assinatura do JWT, de modo que as instâncias são intercambiáveis.',
    },
    {
      id: 'm6l07e5',
      type: 'mc',
      question: 'Um cliente envia um token expirado para GET /api/tasks. Qual é a resposta correta e a razão?',
      options: [
        '403 Forbidden, porque o usuário já esteve autenticado antes',
        '404 Not Found, para não revelar que a rota existe',
        '401 Unauthorized, porque o servidor não consegue identificar o usuário com aquele token',
        '200 OK, devolvendo a lista vazia de tarefas',
      ],
      answer: 2,
      explanation: 'Token expirado deixa de servir como prova de identidade: o `JwtException` do filtro (ou o `AuthenticationEntryPoint`) responde **401**, que significa "não sei quem você é". O 403 ficaria para um usuário identificado tentando acessar recurso de outro, e o 404 não se aplica, pois a rota existe e o problema está na credencial. Devolver 200 esconderia uma falha de autenticação do cliente.',
    },
  ],

  challenge: {
    id: 'm6l07c1',
    title: 'Mapa de endpoints públicos e privados',
    fileName: 'SecurityConfig.java',
    prompt: 'Feche a SecurityFilterChain da TaskFlow para o módulo 6. A classe deve ficar em com.javacademy.taskflow.config e expor um bean SecurityFilterChain que, nesta ordem: desative o CSRF; defina a sessão como STATELESS; libere apenas /api/auth/** com permitAll() e exija authenticated() para qualquer outro caminho; registre o JwtAuthenticationFilter recebido pelo construtor antes de UsernamePasswordAuthenticationFilter; e instale um AuthenticationEntryPoint próprio que responda 401 com o JSON {"error":"unauthorized","message":"Token ausente ou invalido"}. Justifique no seu projeto, em comentários curtos, por que a rota de login precisa ser pública e por que a regra de rotas públicas deve vir antes de anyRequest().',
    starterCode: `package com.javacademy.taskflow.config;

import com.javacademy.taskflow.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            // 1) desative o CSRF
            // 2) configure a sessao como STATELESS
            // 3) libere /api/auth/** e exija autenticacao no resto
            // 4) registre o filtro JWT antes de UsernamePasswordAuthenticationFilter
            // 5) instale o AuthenticationEntryPoint que responde 401 em JSON

        return http.build();
    }
}`,
    criteria: [
      'O bean securityFilterChain chama csrf com disable() antes de qualquer outra configuração',
      'sessionManagement define SessionCreationPolicy.STATELESS na cadeia',
      'authorizeHttpRequests declara requestMatchers("/api/auth/**").permitAll() antes de anyRequest().authenticated()',
      'addFilterBefore recebe o jwtAuthenticationFilter e UsernamePasswordAuthenticationFilter.class como referência',
      'exceptionHandling instala um AuthenticationEntryPoint que grava SC_UNAUTHORIZED com corpo JSON {"error":"unauthorized",...}',
      'A ordem das regras garante que rotas públicas sejam avaliadas antes do curinga anyRequest().authenticated()',
    ],
    modelSolution: [
      { t: 'p', text: 'A referência abaixo reúne as cinco configurações. Note a ordem dentro de `authorizeHttpRequests`: a cadeia usa a **primeira** regra que casa com o caminho, então `/api/auth/**` precisa aparecer antes de `anyRequest()`.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'SecurityConfig.java',
        code: `package com.javacademy.taskflow.config;

import com.javacademy.taskflow.security.JwtAuthenticationFilter;
import com.javacademy.taskflow.security.RestAuthenticationEntryPoint;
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

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final RestAuthenticationEntryPoint authenticationEntryPoint;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          RestAuthenticationEntryPoint authenticationEntryPoint) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.authenticationEntryPoint = authenticationEntryPoint;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session ->
                session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/**").permitAll()
                .anyRequest().authenticated())
            .exceptionHandling(exception ->
                exception.authenticationEntryPoint(authenticationEntryPoint))
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}`,
      },
      { t: 'p', text: 'Para verificar, repita a caminhada de `curl`: registro e login devem responder 2xx, `GET /api/tasks` sem cabeçalho deve devolver `401` com o JSON do entry point, e com `Authorization: Bearer <token>` deve devolver `200`. Se o registro falhar com 401, a ordem das regras é o primeiro suspeito.' },
    ],
  },
};
