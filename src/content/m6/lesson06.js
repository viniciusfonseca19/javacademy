export default {
  id: 'm6l06',
  moduleId: 'm6',
  number: 6,
  title: 'Filtros de autenticação e OncePerRequestFilter',
  durationMinutes: 34,

  objectives: [
    'Descrever o caminho de uma requisição HTTP através da cadeia de filtros do Spring Security',
    'Explicar por que a autenticação é implementada em filtro e não dentro dos controllers',
    'Implementar um JwtAuthenticationFilter herdando de OncePerRequestFilter',
    'Registrar o filtro na SecurityFilterChain com addFilterBefore antes de UsernamePasswordAuthenticationFilter',
    'Transformar um token JWT em autenticação no SecurityContextHolder e responder 401 em caso de falha',
  ],

  prerequisites: [
    'Ter concluído a aula "Spring Security e a SecurityFilterChain"',
    'Ter concluído a aula "Geração e validação de tokens JWT"',
    'Ter concluído a aula "PasswordEncoder, BCrypt e hash de senhas"',
    'Ter concluído a aula "Repositories e JpaRepository" do módulo 5',
    'Ter concluído a aula "Controllers e mapeamento de endpoints" do módulo 4',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior o `JwtService` passou a emitir e validar tokens, e os endpoints `POST /api/auth/register` e `POST /api/auth/login` começaram a devolver um token para o cliente. Só que existe um buraco no meio do caminho: **ninguém lê o cabeçalho `Authorization` das requisições que chegam**. O cliente envia o token, o servidor ignora e trata todo mundo como anônimo.' },
    { t: 'p', text: 'Esta aula constrói a peça que fecha esse buraco. Você vai entender **onde os filtros vivem** dentro do Spring Security, por que a autenticação é assunto de filtro e não de controller, escrever o `JwtAuthenticationFilter` que lê o token, carrega o usuário e preenche o `SecurityContextHolder`, registrá-lo na `SecurityFilterChain` e definir o que acontece quando o token está errado.' },
    { t: 'p', text: 'Pense em um porteiro de prédio: toda pessoa que entra passa pela recepção, mostra o crachá e só depois segue para o andar que deseja. Nenhum morador precisa verificar crachá na própria porta — quem verifica é a entrada, uma vez, para todo mundo. O filtro é essa recepção: **um único ponto por onde toda requisição passa antes de chegar aos endpoints**.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Digite o filtro com as próprias mãos em vez de copiar e colar. Depois rode a aplicação e teste com o `curl` da última seção: um token inválido deve devolver 401 com corpo JSON. O caminho feliz (token válido) fica para a aula seguinte, quando o mapa de endpoints estiver completo.' },
  ],

  theory: [
    { t: 'h2', text: 'Onde o filtro vive: a cadeia de requisição' },
    { t: 'p', text: 'Quando uma requisição chega na porta 8080, ela **não vai direto para o controller**. O Tomcat a entrega a uma sequência de filtros do servlet, e o Spring Security injeta nessa sequência o seu próprio coletor de filtros (`FilterChainProxy`), que por sua vez executa a `SecurityFilterChain` que você escreveu na aula 2. Os controllers só são alcançados no fim dessa fila.' },
    {
      t: 'code',
      lang: 'plaintext',
      caption: 'Caminho de uma requisição até o controller (diagrama)',
      code: `Cliente (curl, frontend ou app movel)
   |
   v
+--------------------------------------------------------------+
| Tomcat embutido                                              |
|   requisicao -> filtros do servlet container                 |
+--------------------------------------------------------------+
   |
   v
+--------------------------------------------------------------+
| Spring Security (FilterChainProxy monta a SecurityFilterChain) |
|                                                              |
|   CsrfFilter                                                |
|   HeaderWriterFilter                                        |
|   JwtAuthenticationFilter          <- nova nesta aula        |
|   UsernamePasswordAuthenticationFilter                       |
|   ExceptionTranslationFilter                                 |
|   AuthorizationFilter            <- aplica permitAll/auth    |
+--------------------------------------------------------------+
   |
   v
DispatcherServlet -> Controller -> Service -> Repository`,
    },
    { t: 'p', text: 'Leia o diagrama de cima para baixo. A linha `JwtAuthenticationFilter <- nova nesta aula` marca onde o nosso código entra: **antes** de `UsernamePasswordAuthenticationFilter` e, o mais importante, **antes** de `AuthorizationFilter`. É o `AuthorizationFilter` quem decide se o endpoint exige usuário autenticado — se o nosso filtro rodasse depois dele, a autorização veria um contexto vazio e rejeitaria tudo.' },
    { t: 'p', text: 'Repare também que os filtros ficam **antes** do `DispatcherServlet`. Isso significa que a autenticação acontece antes de o Spring MVC escolher qual controller atende a requisição: o mesmo filtro protege `/api/tasks`, `/api/auth/login` e qualquer endpoint que você criar amanhã.' },

    { t: 'h2', text: 'Por que a autenticação é assunto de filtro, não de controller' },
    { t: 'p', text: 'A tentação de quem está começando é ler o token dentro de cada método do controller: "aqui eu pego o cabeçalho e valido". Funciona com dois endpoints; com quinze, vira um copy-paste infinito e uma porta de entrada para esquecimentos. O filtro existe justamente para **resolver o problema uma única vez, no ponto por onde toda requisição passa**.' },
    { t: 'ul', items: [
      '**Uniformidade**: todo endpoint, inclusive os que você ainda não escreveu, é coberto automaticamente.',
      '**Camadas separadas**: o controller continua cuidando de HTTP e regras de negócio; o filtro cuida de identidade.',
      '**Testabilidade**: o filtro é uma classe isolada, com dependências explícitas (`JwtService` e `UserRepository`), testável sem subir o servidor.',
      '**Consistência de falha**: token inválido gera a mesma resposta 401 em qualquer rota, com o mesmo corpo JSON.',
    ] },
    { t: 'note', kind: 'info', title: 'A régua da camada certa', text: 'Filtro responde "quem é você". `AuthorizationFilter` responde "você pode". Controller responde "o que eu faço com seu pedido". Se uma pergunta de identidade aparecer dentro de um service ou controller, provavelmente ela subiu de camada por engano.' },

    { t: 'h2', text: 'OncePerRequestFilter e o método doFilterInternal' },
    { t: 'p', text: 'A interface `Filter` do servlet exige implementar `doFilter(request, response, chain)`. A classe abstrata `OncePerRequestFilter` faz por você a parte chata: ela envolve a chamada numa proteção que **garante uma única execução por requisição** e delega para você o método `doFilterInternal`. Essa garantia importa porque o contêiner pode atravessar a cadeia mais de uma vez na mesma requisição — por exemplo, quando uma exceção gera um despacho de erro (`ERROR dispatch`) ou quando o servlet faz despacho assíncrono. Além disso, o Spring Boot registra beans do tipo `Filter` também no contêiner do servlet; sem a proteção da classe, a sua lógica de autenticação poderia rodar em dobro.' },
    { t: 'p', text: 'A assinatura que você vai sobrescrever é esta. Repare que o filtro não conhece o `JwtService` por mágica: ele recebe as dependências pelo construtor, exatamente como os services do módulo 4.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'Contrato do JwtService usado pelo filtro (fragmento da aula 5)',
      code: `public class JwtService {

    public String generateToken(User user) {
        // assina o token com a chave privada e coloca o e-mail no campo sub
    }

    public String extractUsername(String token) {
        // faz o parse e devolve o campo sub (o e-mail do usuario)
    }

    public boolean validateToken(String token) {
        // verifica assinatura e validade; devolve false se algo estiver errado
    }
}`,
    },
    { t: 'p', text: 'Três métodos são o contrato desta aula: `extractUsername(String)` devolve o e-mail gravado no campo `sub`, `validateToken(String)` confirma assinatura e prazo, e `generateToken(User)` continua sendo usado no login. Se a sua `JwtService` tiver uma assinatura um pouco diferente (por exemplo `validateToken(token, user)`), adapte apenas a chamada: **a lógica do filtro não muda**.' },

    { t: 'h2', text: 'O JwtAuthenticationFilter completo' },
    {
      t: 'code',
      lang: 'java',
      caption: 'JwtAuthenticationFilter.java',
      code: `package com.javacademy.taskflow.security;

import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.UserRepository;
import com.javacademy.taskflow.service.JwtService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring("Bearer ".length());

        try {
            String email = jwtService.extractUsername(token);

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                User user = userRepository.findByEmail(email).orElse(null);

                if (user != null && jwtService.validateToken(token)) {
                    var authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());
                    var authentication = new UsernamePasswordAuthenticationToken(
                        user, null, List.of(authority));
                    authentication.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        } catch (JwtException e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write(
                "{\\"error\\":\\"unauthorized\\",\\"message\\":\\"Token invalido ou expirado\\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}`,
    },
    { t: 'p', text: 'Passe por cada trecho-chave. `request.getHeader("Authorization")` lê o cabeçalho; a condição `header == null || !header.startsWith("Bearer ")` cobre o caso de não haver cabeçalho e o caso de o cliente ter enviado o token sem o prefixo — nos dois, o filtro chama `filterChain.doFilter(request, response)` e devolve o fluxo, sem autenticar. A linha `String token = header.substring("Bearer ".length())` remove os sete caracteres do prefixo e deixa só o JWT. Dentro do `try`, `jwtService.extractUsername(token)` faz o parse: se a assinatura estiver errada, o token malformado ou **expirado** (`ExpiredJwtException` é subclasse de `JwtException`), a exceção cai no `catch` e a requisição termina ali, com 401 e corpo JSON — note o `return` após `getWriter().write(...)`, que **impede** o encadeamento.' },
    { t: 'p', text: 'No caminho feliz, a linha `SecurityContextHolder.getContext().getAuthentication() == null)` evita sobrescrever uma autenticação já existente; `userRepository.findByEmail(email)` carrega o `User` do banco pelo mesmo `findByEmail` que o `AuthService` usa no login; e a linha `new UsernamePasswordAuthenticationToken(user, null, List.of(authority))` cria a autenticação com o `User` como principal, sem senha (a senha só existe no momento do login) e com a lista de permissões. Por fim, `SecurityContextHolder.getContext().setAuthentication(authentication)` grava tudo no contexto da **thread atual**, que é onde o `AuthorizationFilter` vai ler em seguida.' },
    { t: 'ol', items: [
      'Ler o cabeçalho `Authorization` e sair cedo se ele não tiver o prefixo `Bearer `.',
      'Separar o token com `substring` e tentar fazer o parse com `extractUsername`.',
      'Localizar o `User` pelo e-mail devolvido no campo `sub` do token.',
      'Construir o `UsernamePasswordAuthenticationToken` com o papel do usuário.',
      'Publicar a autenticação no `SecurityContextHolder` da thread.',
      'Encadear com `filterChain.doFilter` — ou responder 401 e parar, quando o token for inválido.',
    ] },
    { t: 'p', text: 'Sobre a permissão: a linha `new SimpleGrantedAuthority("ROLE_" + user.getRole().name())` monta a string `ROLE_ADMIN` ou `ROLE_USER` a partir do enum `Role { ADMIN, USER }` da entidade `User`. O prefixo `ROLE_` não é capricho: ele é o combinado do Spring Security para o método `hasRole`, que você usa na aula 8. Guarde a fórmula `hasRole("ADMIN")` compara com a authority `ROLE_ADMIN`.' },

    { t: 'h2', text: 'Registrando o filtro na SecurityFilterChain' },
    { t: 'p', text: 'Um filtro que não está registrado na cadeia simplesmente não existe para o Spring Security. A única mudança em relação à `SecurityConfig` da aula 2 é injetar o filtro no construtor da configuração e acrescentar uma linha antes de `http.build()`:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'SecurityConfig.java — evolução da aula 2 com o filtro registrado',
      code: `package com.javacademy.taskflow.config;

import com.javacademy.taskflow.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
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
                .requestMatchers("/api/auth/register", "/api/auth/login").permitAll()
                .anyRequest().authenticated())
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}`,
    },
    { t: 'p', text: 'As linhas novas são duas. No construtor, `this.jwtAuthenticationFilter = jwtAuthenticationFilter` recebe o bean criado pelo Spring a partir da anotação `@Component` da classe do filtro. Dentro do método, `addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)` coloca o nosso filtro **imediatamente antes** de `UsernamePasswordAuthenticationFilter` — o segundo argumento é a referência de posição, não uma ordem numérica. Todo o resto continua na DSL lambda do Spring Security 7: não existe `.and()`, e cada configuração é fechada com o próprio lambda.' },
    { t: 'note', kind: 'warn', title: 'A ordem do filtro é questão de segurança', text: 'Se você registrar o filtro depois de `AuthorizationFilter` (por exemplo com `addFilterAfter`), a autorização vai rodar com o `SecurityContextHolder` vazio e rejeitar **toda** requisição com 401 — inclusive a de um token válido. O critério é simples: identidade antes de permissão, sempre.' },

    { t: 'h2', text: 'Caminhos de falha: 401 com corpo JSON' },
    { t: 'p', text: 'Toda falha de token precisa de uma resposta clara para quem chama a API. Três situações distintas merecem tratamentos distintos, e o filtro já cobre duas delas:' },
    { t: 'table', headers: ['Situação', 'O que o filtro faz', 'Resposta ao cliente'], rows: [
      ['Sem cabeçalho `Authorization`', 'Encadeia sem autenticar', 'Decidida pela autorização (próxima aula)'],
      ['Cabeçalho sem o prefixo `Bearer `', 'Encadeia sem autenticar', 'Decidida pela autorização (próxima aula)'],
      ['Token válido e usuário existente', 'Publica a autenticação no contexto', 'A própria resposta do endpoint (200 em diante)'],
      ['Token com assinatura errada, malformado ou expirado', 'Captura `JwtException` e interrompe a requisição', '401 com corpo JSON'],
      ['Token válido, mas o e-mail não existe mais no banco', 'Encadeia sem autenticar', '401 ou 403, conforme a autorização'],
    ] },
    { t: 'p', text: 'A última linha da tabela merece atenção: se o usuário foi removido entre o login e a requisição, o filtro não inventa autenticação — ele apenas não autentica, e quem responde é a autorização. Nunca monte um `User` improvisado a partir do token: o banco é a fonte da verdade sobre quem ainda existe.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — testando os caminhos de falha do filtro',
      code: `# 1) token claramente invalido: o filtro deve responder 401 com JSON
curl -i -X GET http://localhost:8080/api/tasks \\
  -H "Authorization: Bearer token-dementira.abc.def"

# resposta esperada:
# HTTP/1.1 401
# {"error":"unauthorized","message":"Token invalido ou expirado"}

# 2) token sem o prefixo Bearer: o filtro ignora o cabecalho e segue adiante
curl -i -X GET http://localhost:8080/api/tasks \\
  -H "Authorization: token-dementira"

# 3) para o caminho feliz, faca login e use o token retornado
curl -s -X POST http://localhost:8080/api/auth/login \\
  -H "Content-Type: application/json" \\
  -d '{"email":"ana@taskflow.dev","password":"segredo123"}'`,
    },
    { t: 'p', text: 'No comando 1, `-i` faz o `curl` imprimir os cabeçalhos da resposta, por isso você consegue ver `HTTP/1.1 401` e, na linha seguinte, o corpo JSON escrito pelo bloco `catch` do filtro. No comando 2 o cabeçalho não tem o prefixo `Bearer `, então o filtro nem tenta validar e devolve o fluxo: a resposta vem da camada de autorização, que você fecha na próxima aula. O comando 3 mostra como obter um token de verdade pelo `POST /api/auth/login` — guarde o valor do campo de token para usá-lo no teste da aula 7.' },
    { t: 'note', kind: 'tip', title: 'Corpo JSON consistente', text: 'Escreva o mesmo formato de erro em todos os pontos de falha de autenticação, por exemplo {"error":"unauthorized","message":"..."}. Na aula 7 você cria um `AuthenticationEntryPoint` que devolve exatamente esse formato quando o token está ausente, e o cliente passa a tratar 401 de uma forma só.' },
  ],

  commonMistakes: [
    { title: 'Esquecer de chamar chain.doFilter nas saídas normais', text: 'Se o filtro terminar `doFilterInternal` sem chamar `filterChain.doFilter(request, response)`, a requisição morre ali: nenhum filtro seguinte roda, o controller nunca é alcançado e o cliente recebe uma resposta vazia. A regra é: **encadear sempre**, exceto no caminho em que você responde 401 e faz `return` de propósito.' },
    { title: 'Fazer substring sem checar o prefixo Bearer', text: 'Chamar `header.substring(7)` direto estoura `NullPointerException` quando o cliente não envia o cabeçalho e produz um token lixo quando ele envia sem o prefixo. Por isso a primeira coisa que o filtro faz é `header == null || !header.startsWith("Bearer ")` e sair cedo do método.' },
    { title: 'Capturar Exception genérica e responder 401', text: 'Um `catch (Exception e)` esconderia bugs de programação — como um `NullPointerException` dentro do próprio filtro — atrás de uma mensagem de "token inválido", fazendo você investigar a chave de assinatura quando o erro está no seu código. Capture `JwtException`, que é exatamente a família de erros de parse e validação do jjwt.' },
    { title: 'Registrar o filtro depois de AuthorizationFilter', text: 'Com `addFilterAfter(..., AuthorizationFilter.class)`, a autorização avalia a requisição antes de a identidade ser estabelecida e rejeita tudo com 401, mesmo com token perfeito. Registre sempre **antes** de `UsernamePasswordAuthenticationFilter`, que por sua vez já está antes de `AuthorizationFilter`.' },
    { title: 'Ler o token dentro de cada controller', text: 'Copiar o trecho de leitura do cabeçalho para `AuthController`, `TaskController` e os próximos multiplica pontos de manutenção e cria divergência: um endpoint passa a aceitar o token sem prefixo enquanto outro não. Centralize no filtro: o controller recebe o usuário já autenticado, sem saber que existe JWT.' },
  ],

  bestPractices: [
    { title: 'Mantenha o filtro fino: identidade, e nada mais', text: 'O `JwtAuthenticationFilter` deve ler o cabeçalho, validar o token, carregar o usuário e publicar a autenticação. Regras de negócio (quem pode editar qual tarefa) ficam na autorização e nos services. Se o filtro começar a consultar regras de negócio, ele virou um service disfarçado.' },
    { title: 'Herdre de OncePerRequestFilter, não de Filter', text: 'Implementar `Filter` diretamente exige que você mesmo garanta a execução única por requisição e lide com despachos de erro e assíncronos. `OncePerRequestFilter` entrega essa proteção pronta e ainda deixa `shouldNotFilter` disponível para pular rotas públicas quando você precisar.' },
    { title: 'Devolva JSON previsível em toda falha de autenticação', text: 'Mensagem objetiva, campo `error` estável e **nunca** stack trace ou detalhe interno do jjwt na resposta. O cliente (e o seu próprio `curl`) agradece quando 401 sempre significa a mesma coisa, em qualquer endpoint.' },
    { title: 'Autenticação não é autorização', text: 'Ter o `SecurityContextHolder` populado apenas diz quem é o usuário. Quem decide se ele pode executar a ação é o `AuthorizationFilter` com as regras da cadeia e, mais adiante, as checagens de dono do recurso. Não confie em "está autenticado" como sinônimo de "pode acessar".' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'A requisição atravessa os filtros do servlet e a `SecurityFilterChain` **antes** de chegar ao `DispatcherServlet` e aos controllers.',
      'A autenticação mora em filtro porque é um ponto único por onde toda requisição passa: cobertura total sem repetição nos controllers.',
      '`OncePerRequestFilter` garante uma execução por requisição e delega a lógica para `doFilterInternal`.',
      'O `JwtAuthenticationFilter` lê `Authorization`, exige o prefixo `Bearer `, extrai o token e chama o `JwtService`.',
      'Com token válido e usuário existente, o filtro publica um `UsernamePasswordAuthenticationToken` no `SecurityContextHolder` da thread.',
      'As authorities nascem como `ROLE_` + nome do enum `Role`, combinando com o `hasRole` que você verá na aula 8.',
      'O registro acontece com `http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)` na DSL lambda do Spring Security 7.',
      'Token inválido, malformado ou expirado vira `JwtException` e termina em 401 com corpo JSON; a ausência de token segue adiante e é tratada pela autorização na próxima aula.',
    ] },
    { t: 'note', kind: 'info', title: 'Próximo passo', text: 'Na aula seguinte você fecha o mapa: quais endpoints ficam públicos (`/api/auth/**`) e quais exigem token (`/api/tasks/**`), o que a política STATELESS muda de verdade e o teste completo com `curl` — do registro até uma lista de tarefas retornando 200.' },
  ],

  exercises: [
    {
      id: 'm6l06e1',
      type: 'mc',
      question: 'Na TaskFlow, onde deve morar a leitura e a validação do cabeçalho Authorization de todas as requisições?',
      options: [
        'No AuthController, logo antes de chamar o AuthService',
        'Em um filtro registrado na SecurityFilterChain',
        'No TaskRepository, junto com as consultas ao banco',
        'Em um interceptor do TaskService chamado por cada método',
      ],
      answer: 1,
      explanation: 'O filtro é o ponto único atravessado por **toda** requisição, antes mesmo de o Spring MVC escolher o controller: assim, qualquer endpoint criado no futuro já nasce coberto. Ler no `AuthController` só funcionaria para as rotas de autenticação; no `TaskRepository` a lógica ficaria misturada com persistência; e um service só seria chamado nos endpoints que o utilizam, deixando os demais sem verificação.',
    },
    {
      id: 'm6l06e2',
      type: 'tf',
      question: 'Registrar o JwtAuthenticationFilter com addFilterAfter(..., AuthorizationFilter.class) produz o mesmo resultado do registro antes de UsernamePasswordAuthenticationFilter, porque o filtro popula o SecurityContextHolder de qualquer forma.',
      answer: false,
      explanation: 'A ordem é decisiva: com `addFilterAfter`, o `AuthorizationFilter` avalia a requisição **antes** de o nosso filtro rodar, encontra o `SecurityContextHolder` vazio e rejeita tudo com 401 — inclusive requisições com token perfeito. A identidade precisa ser estabelecida antes da permissão ser avaliada, por isso o registro correto é `addFilterBefore(..., UsernamePasswordAuthenticationFilter.class)`.',
    },
    {
      id: 'm6l06e3',
      type: 'code',
      question: 'Um colega escreveu o trecho abaixo dentro de um filtro de autenticação. Qual problema ele tem?',
      code: `String header = request.getHeader("Authorization");
String token = header.substring(7);
String email = jwtService.extractUsername(token);`,
      lang: 'java',
      options: [
        'NullPointerException quando o cliente não envia o cabeçalho Authorization',
        'O prefixo Bearer tem 8 caracteres, então substring(7) deixa um espaço sobrando no token',
        'extractUsername exige o token e o User como parâmetros',
        'Nenhum problema: o trecho está correto para qualquer requisição',
      ],
      answer: 0,
      explanation: '`request.getHeader` devolve `null` quando o cabeçalho não existe, e chamar `substring` sobre `null` lança `NullPointerException` antes de qualquer validação. Por isso o filtro primeiro testa `header == null || !header.startsWith("Bearer ")` e encadeia. A alternativa 2 está errada porque `Bearer ` (com espaço) tem exatamente 7 caracteres, e `extractUsername` da aula 5 recebe apenas o token.',
    },
    {
      id: 'm6l06e4',
      type: 'short',
      question: 'Explique por que o filtro chama chain.doFilter(request, response) mesmo quando a requisição não traz nenhum token.',
      keywords: [
        ['cadeia', 'encadeamento', 'filtros seguintes', 'proximo', 'continua'],
        ['requisicao', 'pedido', 'autorizacao', 'segue'],
      ],
      answerText: 'Porque ausência de token não é erro: a requisição precisa seguir pela cadeia até o AuthorizationFilter, que decide se o endpoint exige autenticação ou se é público, como /api/auth/login.',
      explanation: 'O filtro só pode **negar** quando há evidência de um token ruim. Sem cabeçalho, a decisão não é dele: encadear permite que os filtros seguintes rodem e que a autorização responda 401 em rota privada ou libere o acesso em rota pública. Falhando em chamar `chain.doFilter`, a requisição morreria no filtro e até os endpoints públicos ficariam inalcançáveis.',
    },
    {
      id: 'm6l06e5',
      type: 'mc',
      question: 'Depois que doFilterInternal termina com sucesso, o que acontece com a autenticação criada pelo filtro?',
      options: [
        'Ela fica gravada na sessão HTTP e vale para as próximas requisições do mesmo cliente',
        'Ela vale apenas durante esta requisição: o SecurityContextHolder é ligado à thread e é limpo ao final',
        'Ela é gravada em arquivo de log para auditoria futura',
        'Ela permanece em uma variável estática da classe do filtro',
      ],
      answer: 1,
      explanation: 'O `SecurityContextHolder` por padrão guarda o contexto na **thread** atual, e o Spring Security o limpa ao término do processamento — por isso a autenticação não vaza para outra requisição. Com a política STATELESS que você consolida na próxima aula, nem existe `HttpSession` para persistir nada. Gravar em log ou em campo estático não é autenticação: o log não decide nada e um campo estático compartilharia identidade entre usuários, um vazamento grave.',
    },
  ],

  challenge: {
    id: 'm6l06c1',
    title: 'Filtro de autenticação JWT',
    fileName: 'JwtAuthenticationFilter.java',
    prompt: 'Implemente o filtro JwtAuthenticationFilter da TaskFlow na pasta com.javacademy.taskflow.security. Ele deve herdar de OncePerRequestFilter e sobrescrever doFilterInternal recebendo as dependências JwtService e UserRepository pelo construtor. O comportamento esperado: (1) se o cabeçalho Authorization estiver ausente ou não começar com "Bearer ", encadeie a requisição sem autenticar; (2) em caso contrário, remova o prefixo e tente obter o e-mail com jwtService.extractUsername; (3) com e-mail válido, carregue o User pelo userRepository.findByEmail e, se ele existir e jwtService.validateToken devolver true, publique no SecurityContextHolder um UsernamePasswordAuthenticationToken tendo o User como principal e a authority "ROLE_" + nome do papel; (4) qualquer JwtException durante o parse deve interromper a requisição respondendo 401 com o corpo JSON {"error":"unauthorized","message":"Token invalido ou expirado"}; (5) nos caminhos normais, chame sempre filterChain.doFilter ao final.',
    starterCode: `package com.javacademy.taskflow.security;

import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.UserRepository;
import com.javacademy.taskflow.service.JwtService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import org.springframework.web.filter.OncePerRequestFilter;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        // escreva aqui a leitura do cabecalho, a validacao do token,
        // a carga do usuario, a publicacao no contexto e o 401 em caso de falha
    }
}`,
    criteria: [
      'Estende OncePerRequestFilter e sobrescreve doFilterInternal com a assinatura (HttpServletRequest, HttpServletResponse, FilterChain)',
      'Verifica se o cabeçalho é nulo ou se não começa com "Bearer " antes de chamar substring',
      'Chama extractUsername dentro de try e captura JwtException respondendo 401 com corpo JSON e return sem encadear',
      'Carrega o Usuário com userRepository.findByEmail e só autentica se ele existir e validateToken devolver true',
      'Constrói UsernamePasswordAuthenticationToken com o User como principal, senha nula e authority no formato ROLE_ seguido do papel',
      'Publica a autenticação no SecurityContextHolder e chama filterChain.doFilter em todos os caminhos que não respondem 401',
    ],
    modelSolution: [
      { t: 'p', text: 'A referência abaixo implementa os cinco comportamentos do enunciado. Os pontos que costumam escapar: o `return` depois do 401 (para não encadear) e a checagem de autenticação já existente antes de sobrescrever o contexto.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'JwtAuthenticationFilter.java',
        code: `package com.javacademy.taskflow.security;

import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.UserRepository;
import com.javacademy.taskflow.service.JwtService;
import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.List;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");

        if (header == null || !header.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        String token = header.substring("Bearer ".length());

        try {
            String email = jwtService.extractUsername(token);

            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                User user = userRepository.findByEmail(email).orElse(null);

                if (user != null && jwtService.validateToken(token)) {
                    var authority = new SimpleGrantedAuthority("ROLE_" + user.getRole().name());
                    var authentication = new UsernamePasswordAuthenticationToken(
                        user, null, List.of(authority));
                    authentication.setDetails(
                        new WebAuthenticationDetailsSource().buildDetails(request));
                    SecurityContextHolder.getContext().setAuthentication(authentication);
                }
            }
        } catch (JwtException e) {
            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
            response.setContentType("application/json");
            response.setCharacterEncoding("UTF-8");
            response.getWriter().write(
                "{\\"error\\":\\"unauthorized\\",\\"message\\":\\"Token invalido ou expirado\\"}");
            return;
        }

        filterChain.doFilter(request, response);
    }
}`,
      },
      { t: 'p', text: 'Para considerar o desafio concluído, registre o filtro com `http.addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)` na `SecurityConfig` e repita o teste com `curl` da aula: token inválido deve devolver 401 com o JSON acima, e uma requisição sem cabeçalho deve seguir adiante sem erro do filtro.' },
    ],
  },
};
