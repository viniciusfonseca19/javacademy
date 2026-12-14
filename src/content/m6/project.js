export default {
  id: 'p6',
  moduleId: 'm6',
  name: 'TaskFlow API com Spring Security e JWT',
  tagline: 'A TaskFlow API ganha cadastro com senha em hash, login com JWT e regras de acesso por papel e por dono da tarefa.',
  context:
    'Você terminou o módulo 5 com a TaskFlow API persistindo tarefas no PostgreSQL, mas qualquer pessoa com a URL da API conseguia listar, criar e apagar tarefas — inclusive as dos outros usuários. Em um sistema real, isso é inaceitável: cada operação precisa saber quem pediu e se aquele pedido é permitido. Este projeto fecha essa lacuna dentro da mesma aplicação Spring Boot que você já conhece: você adiciona o starter de segurança, cria a entidade `User`, emite tokens JWT no login e faz cada endpoint responder pelo dono e pelo papel de quem chamou, sem trocar a arquitetura em camadas construída nos módulos 4 e 5.',
  objective:
    'Proteger a TaskFlow API com Spring Security 7: cadastro com senha em hash BCrypt, login que emite JWT, filtro de autenticação em cada requisição e autorização por papel (ADMIN e USER) e por dono da tarefa.',
  description: [
    { t: 'p', text: 'A **TaskFlow API + Security/JWT** mantém a arquitetura em camadas que você montou nos módulos 4 e 5 — controllers, services, repositories e entidades — e acrescenta uma camada de segurança na frente delas. O teste de partida é simples de reproduzir: hoje, qualquer pessoa que saiba a URL da API lista, cria e apaga tarefas; depois deste projeto, a mesma requisição responde `401` sem token, e um usuário comum só enxerga as tarefas que são dele.' },
    { t: 'ul', items: [
      '`POST /api/auth/register` — rota pública; recebe nome, email e senha, grava o usuário com a senha **já convertida em hash BCrypt** e devolve um JWT de acesso.',
      '`POST /api/auth/login` — rota pública; valida email e senha, e devolve um novo JWT com prazo de validade.',
      '`GET /api/tasks` — rota privada; lista as tarefas do usuário autenticado (um ADMIN vê todas).',
      '`POST /api/tasks` — rota privada; cria a tarefa e grava o usuário autenticado como dono, ignorando qualquer dono enviado no corpo da requisição.',
      '`GET /api/tasks/{id}`, `PUT /api/tasks/{id}` e `DELETE /api/tasks/{id}` — rotas privadas, restritas ao dono da tarefa ou a um ADMIN.',
      '`GET /api/tasks/all` — rota privada exclusiva de ADMIN, protegida por `@PreAuthorize` no service.',
    ] },
    { t: 'code', lang: 'plaintext', caption: 'Terminal — fluxo completo de autenticação da TaskFlow API', code: `# 1) registro publico: 201 Created e o token na resposta
$ curl -i -X POST localhost:8080/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Ana Souza","email":"ana@exemplo.com","password":"segredo123"}'
HTTP/1.1 201 Created
{"token":"eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmVAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiJ9.AssinaturaDoToken","type":"Bearer","expiresIn":3600}

# 2) sem token o endpoint privado fecha: 401
$ curl -i localhost:8080/api/tasks
HTTP/1.1 401 Unauthorized

# 3) com o token no header Authorization: Bearer a lista volta: 200
$ curl -i localhost:8080/api/tasks -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmVAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiJ9.AssinaturaDoToken'
HTTP/1.1 200 OK
[{"id":1,"title":"Estudar JWT","status":"PENDENTE","priority":"ALTA"}]

# 4) tarefa de outro usuario tentada por um usuario comum: 403
$ curl -i localhost:8080/api/tasks/9 -H 'Authorization: Bearer tokenDeBruno'
HTTP/1.1 403 Forbidden

# 5) id que nao existe: 404
$ curl -i localhost:8080/api/tasks/999 -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhbmVAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiJ9.AssinaturaDoToken'
HTTP/1.1 404 Not Found` },
    { t: 'p', text: 'Repare nos códigos de status: **401** significa "não sei quem você é" — sem token, token inválido ou token expirado — e acontece antes de qualquer regra de negócio; **403** significa "eu sei quem você é, mas esta tarefa não é sua", e só aparece depois da autenticação; **404** significa que a tarefa nem existe. Essa separação não é detalhe cosmético: é o contrato que um front-end usa para decidir se redireciona para a tela de login ou exibe "acesso negado".' },
    { t: 'table', headers: ['Classe', 'Responsabilidade'], rows: [
      ['`SecurityConfig`', 'Define a cadeia de filtros: o que é público, o que exige token, sessão STATELESS e o `PasswordEncoder`'],
      ['`JwtService`', 'Gera, assina e valida tokens; é a única classe que conhece o segredo e o prazo de validade'],
      ['`JwtAuthenticationFilter`', 'Roda a cada requisição, lê o header `Authorization` e popula o `SecurityContext`'],
      ['`AuthService`', 'Executa o register (hash BCrypt) e o login (comparação de senha e emissão de token)'],
      ['`AuthController`', 'Expõe as duas rotas públicas em `/api/auth`'],
      ['`TaskService`', 'Aplica a regra de dono e de papel antes de ler, alterar ou excluir qualquer tarefa'],
    ] },
    { t: 'p', text: 'As regras de acesso ficam no **service**, não no controller: `TaskService` carrega a tarefa, compara o dono com o usuário autenticado e devolve 403 quando não há direito — assim, qualquer endpoint novo já nasce protegido. O segredo que assina os tokens vem de **variável de ambiente ou propriedade externa**, nunca escrito no código: segredo commitado no repositório é considerado vazado e precisa ser trocado.' },
    { t: 'note', kind: 'tip', title: 'Antes de começar', text: 'Confirme que a API do módulo 5 sobe normalmente e que o PostgreSQL está no ar. Em seguida acrescente o `spring-boot-starter-security` e as dependências do jjwt ao `pom.xml`: só esse starter já faz o Spring Security bloquear todos os endpoints por padrão, e transformar esse bloqueio no comportamento controlado do projeto é a primeira etapa dos passos abaixo.' },
  ],
  functionalRequirements: [
    'Registrar um usuário novo em `POST /api/auth/register` com nome, email e senha, recusando email já cadastrado e nunca devolvendo a senha na resposta',
    'Gravar a senha somente como hash BCrypt, de modo que o texto puro digitado no cadastro não seja recuperável do banco por nenhuma consulta',
    'Autenticar em `POST /api/auth/login` e devolver um JWT com o campo `type` igual a `Bearer` e o prazo de expiração em segundos',
    'Responder 401 em qualquer requisição sem token, com token malformado, com assinatura inválida ou expirado nas rotas privadas',
    'Listar em `GET /api/tasks` apenas as tarefas do usuário autenticado quando o papel for USER, e todas as tarefas quando o papel for ADMIN',
    'Criar em `POST /api/tasks` vinculando a tarefa ao usuário autenticado como dono, sem aceitar dono enviado no corpo da requisição',
    'Permitir `GET`, `PUT` e `DELETE /api/tasks/{id}` apenas ao dono da tarefa ou a um ADMIN, respondendo 403 nos demais casos e 404 quando a tarefa não existir',
    'Expor uma operação exclusiva de ADMIN (listagem completa em `GET /api/tasks/all`) protegida por `@PreAuthorize` no service',
    'Manter a sessão stateless: nenhuma informação do usuário é guardada entre requisições além do próprio token enviado na requisição',
  ],
  technicalRequirements: [
    'Spring Boot 4.1.2 com Java 21 e os starters `spring-boot-starter-webmvc`, `-validation`, `-data-jpa`, `-security` e `-test`',
    'Spring Security 7 com DSL lambda: `SecurityFilterChain`, `authorizeHttpRequests`, `requestMatchers("/api/auth/**").permitAll()` e `anyRequest().authenticated()`, sem uso de `.and()`',
    'jjwt 0.12.6 (`jjwt-api`, `jjwt-impl` e `jjwt-jackson`) emitindo com `Jwts.builder().subject(...)` e validando com `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)`',
    'Entidade `User` com `id`, `name`, `email` único, `password` em hash e `role` do tipo `enum Role { ADMIN, USER }` persistido com `@Enumerated(EnumType.STRING)`, mais `UserRepository extends JpaRepository<User, Long>`',
    '`JwtAuthenticationFilter extends OncePerRequestFilter` registrado na cadeia antes de `UsernamePasswordAuthenticationFilter`',
    'Senhas tratadas exclusivamente com um bean `PasswordEncoder` do tipo BCrypt, e `@EnableMethodSecurity` habilitado para usar `@PreAuthorize`',
    'Segredo do JWT e credenciais do banco lidos de variáveis de ambiente ou propriedade externa, com o `application.properties` versionado sem valores secretos',
  ],
  businessRules: [
    'O email é único: o cadastro de um email já existente é recusado com conflito, e a comparação considera o email em minúsculas',
    'O papel inicial de quem se registra é sempre USER; contas ADMIN são provisionadas fora do cadastro (propriedade ou carga inicial), nunca por requisição pública',
    'Um usuário comum enxerga e altera apenas tarefas cujo dono é ele mesmo; um ADMIN enxerga e altera todas as tarefas',
    'Tarefa inexistente responde 404; tarefa existente pertencente a outro usuário responde 403 para um usuário comum',
    'O token vale 60 minutos por padrão (configurável) e, expirado ou inválido, a requisição é tratada como não autenticada',
    'Falha de login responde 401 com mensagem genérica, sem revelar se o email existe no sistema',
    'A senha nunca aparece em log, em resposta ou em mensagem de exceção: no banco, o hash é o único formato aceito',
  ],
  suggestedStructure: {
    lang: 'plaintext',
    code: `taskflow-api/
├── pom.xml                          # starters webmvc, validation, data-jpa, security + jjwt 0.12.6
├── src/main/java/com/javacademy/taskflow/
│   ├── TaskFlowApplication.java
│   ├── config/
│   │   └── SecurityConfig.java      # SecurityFilterChain + PasswordEncoder
│   ├── security/
│   │   ├── JwtService.java          # gera e valida tokens
│   │   └── JwtAuthenticationFilter.java
│   ├── user/
│   │   ├── User.java                # entidade com email unico e role
│   │   ├── Role.java                # enum ADMIN, USER
│   │   └── UserRepository.java
│   ├── auth/
│   │   ├── AuthController.java      # POST /api/auth/register e /api/auth/login
│   │   ├── AuthService.java         # hash BCrypt e emissao de token
│   │   └── dto/
│   │       ├── RegisterRequest.java
│   │       ├── LoginRequest.java
│   │       └── AuthResponse.java
│   ├── task/
│   │   ├── Task.java                # acrescenta o campo owner
│   │   ├── TaskRepository.java      # inclui findByOwnerEmail
│   │   ├── TaskService.java         # regras de dono e @PreAuthorize
│   │   └── TaskController.java
│   └── exception/
│       └── GlobalExceptionHandler.java
├── src/main/resources/
│   └── application.properties       # segredo lido de variavel de ambiente
└── README.md                        # como rodar e como testar com curl`,
  },
  steps: [
    'Adicione ao `pom.xml` o starter `spring-boot-starter-security` e as três dependências do jjwt 0.12.6; suba a aplicação e observe que o Spring Security já bloqueia todos os endpoints com uma senha gerada no console — confirme que `GET /api/tasks` agora responde 401',
    'Crie o enum `Role`, a entidade `User` (email único, senha em hash) e o `UserRepository`; aponte o datasource para o PostgreSQL do módulo 5 e deixe o Hibernate atualizar o schema',
    'Escreva a `SecurityConfig` com a DSL lambda: CSRF desabilitado, sessão STATELESS, `permitAll` em `/api/auth/**`, `authenticated` em qualquer outra rota, entry point que devolve 401 e bean do `PasswordEncoder` BCrypt',
    'Implemente o `JwtService` lendo o segredo de uma propriedade: gere o token com subject, claim de papel, data de emissão e expiração, e valide com `Jwts.parser().verifyWith(key).build().parseSignedClaims(token)`',
    'Monte `AuthService` e `AuthController`: o register grava com `passwordEncoder.encode(...)` e o login compara com `passwordEncoder.matches(...)` antes de emitir o token',
    'Escreva o `JwtAuthenticationFilter`, registre-o com `addFilterBefore` e confirme que um token válido autentica a requisição (200) enquanto um token falso ou ausente continua em 401',
    'Adicione `Task.owner` com `@ManyToOne`, ajuste o `TaskRepository` e aplique no `TaskService` a verificação de dono e papel que decide entre 200, 403 e 404',
    'Habilite `@EnableMethodSecurity`, restrinja a listagem geral ao papel ADMIN com `@PreAuthorize` e feche a matriz de testes: registro, login, sem token, token inválido, dono, não dono e admin — para testar o caso admin, promova um usuário com um `UPDATE` direto no banco e faça login de novo',
  ],
  evaluationCriteria: [
    { criterion: 'Registro e login funcionais: hash BCrypt no banco, JWT emitido no login e email duplicado recusado', weight: 25 },
    { criterion: 'Cadeia de segurança correta: SecurityFilterChain com lambda DSL, rotas públicas e privadas, sessão STATELESS e filtro JWT registrado', weight: 20 },
    { criterion: 'Autorização por papel e por dono: USER restrito às próprias tarefas, ADMIN liberado e 401, 403 e 404 na hora certa', weight: 25 },
    { criterion: 'Segredo externo: JWT_SECRET vindo de variável de ambiente, nenhum valor sensível no repositório e nenhuma senha em resposta ou log', weight: 15 },
    { criterion: 'Qualidade do código: camadas do módulo 5 preservadas, DTOs de entrada e saída e mensagens de erro consistentes', weight: 15 },
  ],
  checklist: [
    'O registro cria o usuário e a senha gravada no banco é um hash BCrypt, invisível em qualquer consulta ao banco',
    'Registrar o mesmo email duas vezes é recusado com conflito e mensagem clara',
    'O login devolve token, `type` Bearer e prazo de expiração; senha errada devolve 401 com mensagem genérica',
    '`GET /api/tasks` sem o header `Authorization` responde 401',
    'Token com um caractere alterado ou assinatura trocada responde 401, e não 500',
    'Com token válido, `GET /api/tasks` lista apenas as tarefas do próprio usuário',
    'O `POST /api/tasks` grava o usuário autenticado como dono, ignorando qualquer dono enviado no corpo',
    '`PUT` ou `DELETE` na tarefa de outro usuário responde 403, e id inexistente responde 404',
    'Um ADMIN consegue listar todas as tarefas, inclusive as dos outros usuários',
    'A rota exclusiva de ADMIN responde 403 para um usuário comum autenticado',
    'A propriedade do segredo do JWT está fora do código e o `application.properties` versionado não contém valor secreto',
    'A cadeia de segurança não usa `.and()` e a sessão está configurada como STATELESS',
  ],
  extraChallenges: [
    'Refresh token: emitir um segundo token de longa duração e um endpoint de renovação, invalidando o token antigo',
    'Revogação: manter uma lista de tokens invalidados (ou uma coluna em `User`) e rejeitá-los no filtro mesmo antes de expirarem',
    'Testes de integração: escrever testes com `@WithMockUser` para cobrir 401, 403 e 200 sem subir a aplicação inteira',
    'CORS controlado: liberar apenas a origem do front-end em produção e bloquear o restante na `SecurityConfig`',
    'Troca de senha: endpoint que exige a senha atual, grava o novo hash e invalida os tokens emitidos antes da troca',
  ],
  hints: [
    'Comece pelo que já existe: suba a API do módulo 5 e confira que, com o starter de segurança no `pom`, todo endpoint passa a responder 401 — esse é o comportamento que você vai abrir seletivamente',
    'Pense na segurança em três camadas: a cadeia (`SecurityConfig`) decide quem pode acessar a rota, o filtro (`JwtAuthenticationFilter`) descobre quem é o usuário e o service aplica a regra do recurso',
    'O token carrega o email no `subject` e o papel em um claim; no filtro, reconstrua a autenticação com `SecurityContextHolder` e uma authority no formato `ROLE_ADMIN`',
    'A regra de dono é uma única pergunta: o dono da tarefa é o usuário autenticado ou o papel é ADMIN? Centralize essa pergunta em um método privado do `TaskService` e use-o em buscar, atualizar e remover',
    'No login, email inexistente e senha errada devolvem a mesma mensagem 401; e guarde o segredo em `JWT_SECRET` com no mínimo 32 caracteres, fora do repositório',
  ],
  solution: [
    { t: 'p', text: 'Abaixo, a implementação de referência do projeto, na ordem em que as peças se conectam: dependências, usuário, cadeia de segurança, token, autenticação e autorização de tarefas. Os nomes de classe são os mesmos das aulas do módulo 6 — se o seu diverge, compare a responsabilidade de cada peça antes de trocar código.' },
    { t: 'code', lang: 'xml', caption: 'pom.xml (fragmento — dependências de segurança)', code: `<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-security</artifactId>
</dependency>

<dependency>
  <groupId>io.jsonwebtoken</groupId>
  <artifactId>jjwt-api</artifactId>
  <version>0.12.6</version>
</dependency>
<dependency>
  <groupId>io.jsonwebtoken</groupId>
  <artifactId>jjwt-impl</artifactId>
  <version>0.12.6</version>
  <scope>runtime</scope>
</dependency>
<dependency>
  <groupId>io.jsonwebtoken</groupId>
  <artifactId>jjwt-jackson</artifactId>
  <version>0.12.6</version>
  <scope>runtime</scope>
</dependency>` },
    { t: 'p', text: 'O starter traz o Spring Security 7 integrado ao Boot 4.1. Das três dependências do jjwt, apenas a `jjwt-api` é de compilação: você escreve código contra `Jwts`, enquanto a implementação e o serializador JSON ficam em escopo `runtime` — precisam estar no classpath, mas não aparecem nos seus `import`. Repare também que o segredo do JWT precisa ter pelo menos 32 bytes: chaves HMAC curtas são recusadas pelo próprio `Keys.hmacShaKeyFor`.' },
    { t: 'code', lang: 'java', caption: 'Role.java', code: `package com.javacademy.taskflow.user;

public enum Role {
    ADMIN,
    USER
}` },
    { t: 'code', lang: 'java', caption: 'User.java', code: `package com.javacademy.taskflow.user;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Role role;

    protected User() {
    }

    public User(String name, String email, String password, Role role) {
        this.name = name;
        this.email = email;
        this.password = password;
        this.role = role;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getEmail() {
        return email;
    }

    public String getPassword() {
        return password;
    }

    public Role getRole() {
        return role;
    }
}` },
    { t: 'code', lang: 'java', caption: 'UserRepository.java', code: `package com.javacademy.taskflow.user;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);
}` },
    { t: 'p', text: 'Três decisões merecem atenção. `@Table(name = "users")` evita colidir com a palavra reservada `user` do PostgreSQL. `unique = true` no email transforma a regra de duplicidade em restrição do banco, e não apenas em checagem do service. O `@Enumerated(EnumType.STRING)` grava `"ADMIN"` ou `"USER"` em vez dos números internos do enum, o que mantém o dado legível e estável mesmo que a ordem das constantes mude. Os métodos do repository são consultas derivadas do Spring Data: `findByEmail` devolve `Optional<User>` quando encontra (e vazio quando não encontra), e `existsByEmail` já entrega o booleano que o register usa para recusar duplicidade.' },
    { t: 'code', lang: 'java', caption: 'SecurityConfig.java', code: `package com.javacademy.taskflow.config;

import com.javacademy.taskflow.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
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
                .exceptionHandling(errors -> errors
                        .authenticationEntryPoint((request, response, authException) ->
                                response.sendError(HttpServletResponse.SC_UNAUTHORIZED,
                                        "Token ausente, invalido ou expirado")))
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}` },
    { t: 'p', text: 'A DSL lambda encadeia configurações sem `.and()`, que não existe mais no Spring Security 7. `csrf` é desabilitado porque a API não usa cookie de sessão (o ataque CSRF se aplica a sessões no navegador); `STATELESS` garante que o servidor não guarde nada entre requisições; `requestMatchers("/api/auth/**").permitAll()` abre registro e login; e `anyRequest().authenticated()` fecha todo o resto. O `authenticationEntryPoint` é o detalhe que garante **401** no acesso sem token: sem ele, o Spring Security responderia 403 por padrão quando não há mecanismo de login configurado. Por fim, `addFilterBefore` coloca o filtro JWT antes do filtro de username/password da própria cadeia.' },
    { t: 'code', lang: 'java', caption: 'JwtService.java', code: `package com.javacademy.taskflow.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey key;
    private final long expirationMinutes;

    public JwtService(@Value("\${taskflow.jwt.secret}") String secret,
                      @Value("\${taskflow.jwt.expiration-minutes:60}") long expirationMinutes) {
        this.key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        this.expirationMinutes = expirationMinutes;
    }

    public String generateToken(String email, String role) {
        Date agora = new Date();
        return Jwts.builder()
                .subject(email)
                .claim("role", role)
                .issuedAt(agora)
                .expiration(new Date(agora.getTime() + expirationMinutes * 60_000))
                .signWith(key)
                .compact();
    }

    public String extractEmail(String token) {
        return parse(token).getSubject();
    }

    public String extractRole(String token) {
        return parse(token).get("role", String.class);
    }

    public boolean isValid(String token) {
        try {
            parse(token);
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false;
        }
    }

    public long expirationSeconds() {
        return expirationMinutes * 60;
    }

    private Claims parse(String token) {
        return Jwts.parser()
                .verifyWith(key)
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }
}` },
    { t: 'p', text: 'O construtor recebe o segredo por injeção de propriedade e o converte em uma chave HMAC com `Keys.hmacShaKeyFor` — é a chave que assina e verifica. `generateToken` usa a API nova do jjwt 0.12: `subject` em vez de `setSubject`, e `signWith(key)` escolhe o algoritmo HS256 de acordo com o tamanho da chave. `parse` centraliza o caminho de validação: `verifyWith` confere a assinatura e `parseSignedClaims` devolve o payload só se assinatura e expiração estiverem corretas; qualquer `JwtException` (incluindo token expirado) vira `false` em `isValid`, que é o sinal que o filtro interpreta como "não autenticado".' },
    { t: 'code', lang: 'java', caption: 'JwtAuthenticationFilter.java', code: `package com.javacademy.taskflow.security;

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

    public JwtAuthenticationFilter(JwtService jwtService) {
        this.jwtService = jwtService;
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

        String token = header.substring(7);
        if (jwtService.isValid(token)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            String email = jwtService.extractEmail(token);
            String role = jwtService.extractRole(token);
            var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + role));
            var authentication =
                    new UsernamePasswordAuthenticationToken(email, null, authorities);
            authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
            SecurityContextHolder.getContext().setAuthentication(authentication);
        }

        filterChain.doFilter(request, response);
    }
}` },
    { t: 'p', text: 'O filtro executa **uma única vez por requisição** (é a garantia que a classe `OncePerRequestFilter` dá). Ele lê o header `Authorization`; se não houver ou não começar com `Bearer `, apenas repassa a requisição, e o entry point da `SecurityConfig` responderá 401 mais adiante. Com token presente, `isValid` rejeita assinaturas falsas e tokens expirados; em caso válido, o `subject` vira o principal da autenticação e o claim de papel vira a authority `ROLE_ADMIN` ou `ROLE_USER` — é esse formato com prefixo `ROLE_` que `hasRole("ADMIN")` procura depois. O `SecurityContextHolder` é a memória da requisição: tudo o que vier depois (controllers e services) lê de lá quem está chamando.' },
    { t: 'code', lang: 'java', caption: 'RegisterRequest.java', code: `package com.javacademy.taskflow.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record RegisterRequest(
        @NotBlank String name,
        @NotBlank @Email String email,
        @NotBlank @Size(min = 8, message = "A senha precisa de ao menos 8 caracteres") String password) {
}` },
    { t: 'code', lang: 'java', caption: 'LoginRequest.java', code: `package com.javacademy.taskflow.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record LoginRequest(
        @NotBlank @Email String email,
        @NotBlank String password) {
}` },
    { t: 'code', lang: 'java', caption: 'AuthResponse.java', code: `package com.javacademy.taskflow.auth.dto;

public record AuthResponse(String token, String type, long expiresIn) {

    public static AuthResponse bearer(String token, long expiresIn) {
        return new AuthResponse(token, "Bearer", expiresIn);
    }
}` },
    { t: 'p', text: 'Os records de entrada separam o contrato HTTP da entidade: a requisição nunca carrega `id`, `role` nem hash, e as anotações de validação fazem o Spring recusar email malformado ou senha curta antes de chegar ao service. `AuthResponse` é a única forma de saída do login: token, tipo e prazo — nenhum dado do cadastro e nunca a senha.' },
    { t: 'code', lang: 'java', caption: 'AuthService.java', code: `package com.javacademy.taskflow.auth;

import com.javacademy.taskflow.auth.dto.AuthResponse;
import com.javacademy.taskflow.auth.dto.LoginRequest;
import com.javacademy.taskflow.auth.dto.RegisterRequest;
import com.javacademy.taskflow.security.JwtService;
import com.javacademy.taskflow.user.Role;
import com.javacademy.taskflow.user.User;
import com.javacademy.taskflow.user.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().toLowerCase();
        if (userRepository.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email ja cadastrado");
        }

        User user = new User(request.name(), email,
                passwordEncoder.encode(request.password()), Role.USER);
        userRepository.save(user);

        return emitir(user);
    }

    public AuthResponse login(LoginRequest request) {
        String email = request.email().toLowerCase();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Credenciais invalidas"));

        if (!passwordEncoder.matches(request.password(), user.getPassword())) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Credenciais invalidas");
        }

        return emitir(user);
    }

    private AuthResponse emitir(User user) {
        String token = jwtService.generateToken(user.getEmail(), user.getRole().name());
        return AuthResponse.bearer(token, jwtService.expirationSeconds());
    }
}` },
    { t: 'p', text: 'Repare em quatro pontos. O texto puro da senha passa por `passwordEncoder.encode` **uma única vez**, no register, e nunca é guardado; no login, `passwordEncoder.matches` compara o texto digitado com o hash do banco sem reverter o hash. Email inexistente e senha errada devolvem exatamente a mesma mensagem 401, para que um atacante não consiga descobrir quais emails estão cadastrados. E o token é emitido por um método privado único (`emitir`), garantindo que register e login produzam tokens com o mesmo formato.' },
    { t: 'code', lang: 'java', caption: 'AuthController.java', code: `package com.javacademy.taskflow.auth;

import com.javacademy.taskflow.auth.dto.AuthResponse;
import com.javacademy.taskflow.auth.dto.LoginRequest;
import com.javacademy.taskflow.auth.dto.RegisterRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public AuthResponse register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public AuthResponse login(@Valid @RequestBody LoginRequest request) {
        return authService.login(request);
    }
}` },
    { t: 'code', lang: 'java', caption: 'GlobalExceptionHandler.java', code: `package com.javacademy.taskflow.exception;

import java.time.LocalDateTime;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> tratarStatus(ResponseStatusException ex) {
        Map<String, Object> corpo = Map.of(
                "timestamp", LocalDateTime.now().toString(),
                "status", ex.getStatusCode().value(),
                "erro", ex.getReason() == null ? "Erro na requisicao" : ex.getReason());
        return ResponseEntity.status(ex.getStatusCode()).body(corpo);
    }
}` },
    { t: 'p', text: 'O controller só traduz HTTP para chamadas de service: `@Valid` dispara as restrições do record, `@ResponseStatus(CREATED)` faz o register devolver 201 e o login devolver 200 por padrão. O `GlobalExceptionHandler` captura as `ResponseStatusException` lançadas pelo service e devolve um corpo JSON único com timestamp, status e motivo — assim 401, 403, 404 e 409 chegam ao cliente no mesmo formato, em vez do erro padrão do Spring.' },
    { t: 'code', lang: 'java', caption: 'Task.java (fragmento — o campo owner acrescentado ao módulo 5)', code: `package com.javacademy.taskflow.task;

import com.javacademy.taskflow.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "tasks")
public class Task {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String title;

    @Enumerated(EnumType.STRING)
    private TaskStatus status;

    @Enumerated(EnumType.STRING)
    private Priority priority;

    @ManyToOne(optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    // construtor sem owner, getters e setters: continuam os do módulo 5
    // o dono e definido pelo service, nunca pela requisicao
}` },
    { t: 'code', lang: 'java', caption: 'TaskRepository.java', code: `package com.javacademy.taskflow.task;

import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TaskRepository extends JpaRepository<Task, Long> {

    List<Task> findByOwnerEmail(String email);
}` },
    { t: 'p', text: '`@ManyToOne` coloca a chave estrangeira `owner_id` em `tasks` e permite percorrer da tarefa para o usuário com `task.getOwner().getEmail()`. O `optional = false` garante que toda tarefa tenha dono, e o padrão de `@ManyToOne` (busca antecipada do usuário) mantém a comparação de email simples, sem depender de sessão aberta. Já `findByOwnerEmail` é uma consulta derivada: o Spring Data monta o `join` com a tabela `users` a partir do caminho `owner.email`, sem você escrever uma linha de JPQL.' },
    { t: 'code', lang: 'java', caption: 'TaskService.java', code: `package com.javacademy.taskflow.task;

import com.javacademy.taskflow.user.User;
import com.javacademy.taskflow.user.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;

    public TaskService(TaskRepository taskRepository, UserRepository userRepository) {
        this.taskRepository = taskRepository;
        this.userRepository = userRepository;
    }

    public List<Task> listar() {
        if (usuarioAtualEhAdmin()) {
            return taskRepository.findAll();
        }
        return taskRepository.findByOwnerEmail(usuarioAtualEmail());
    }

    @PreAuthorize("hasRole('ADMIN')")
    public List<Task> listarTodas() {
        return taskRepository.findAll();
    }

    public Task buscar(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Tarefa nao encontrada"));
        if (!podeAcessar(task)) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN, "Voce nao tem acesso a esta tarefa");
        }
        return task;
    }

    public Task criar(Task dados) {
        User dono = userRepository.findByEmail(usuarioAtualEmail())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Usuario autenticado nao encontrado"));
        Task task = new Task();
        task.setTitle(dados.getTitle());
        task.setStatus(dados.getStatus());
        task.setPriority(dados.getPriority());
        task.setOwner(dono);
        return taskRepository.save(task);
    }

    public Task atualizar(Long id, Task dados) {
        Task task = buscar(id);
        task.setTitle(dados.getTitle());
        task.setStatus(dados.getStatus());
        task.setPriority(dados.getPriority());
        return taskRepository.save(task);
    }

    public void remover(Long id) {
        Task task = buscar(id);
        taskRepository.delete(task);
    }

    private boolean podeAcessar(Task task) {
        return usuarioAtualEhAdmin()
                || task.getOwner().getEmail().equals(usuarioAtualEmail());
    }

    private boolean usuarioAtualEhAdmin() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null
                && auth.getAuthorities().contains(new SimpleGrantedAuthority("ROLE_ADMIN"));
    }

    private String usuarioAtualEmail() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Sem usuario autenticado");
        }
        return auth.getName();
    }
}` },
    { t: 'p', text: 'Este é o centro da autorização. `usuarioAtualEmail` lê o principal que o filtro JWT colocou no `SecurityContextHolder`; `usuarioAtualEhAdmin` confere a authority `ROLE_ADMIN`. A pergunta de acesso está em um único lugar — `podeAcessar` — e é reaproveitada por buscar, atualizar e remover, garantindo que nenhum caminho esqueça a checagem. A ordem das respostas também está proposital: `findById` vazio dispara 404 antes de qualquer comparação de dono, e só depois o 403 é avaliado. `criar` ignora o corpo para o campo de dono e sempre usa o usuário autenticado, o que impede que alguém marque uma tarefa como sendo de outra pessoa. Por fim, `@PreAuthorize` com `hasRole` para o papel ADMIN em `listarTodas` é o exemplo de autorização declarativa: ela é avaliada pelo proxy do Spring antes do método executar, exigindo `@EnableMethodSecurity` na `SecurityConfig`.' },
    { t: 'code', lang: 'java', caption: 'TaskController.java', code: `package com.javacademy.taskflow.task;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @GetMapping
    public List<Task> listar() {
        return taskService.listar();
    }

    @GetMapping("/all")
    public List<Task> listarTodas() {
        return taskService.listarTodas();
    }

    @GetMapping("/{id}")
    public Task buscar(@PathVariable Long id) {
        return taskService.buscar(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Task criar(@RequestBody Task task) {
        return taskService.criar(task);
    }

    @PutMapping("/{id}")
    public Task atualizar(@PathVariable Long id, @RequestBody Task task) {
        return taskService.atualizar(id, task);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void remover(@PathVariable Long id) {
        taskService.remover(id);
    }
}` },
    { t: 'code', lang: 'properties', caption: 'application.properties', code: `spring.application.name=taskflow-api

# Banco de dados local: em producao estes valores vem de variaveis de ambiente
spring.datasource.url=\${DB_URL:jdbc:postgresql://localhost:5432/taskflow}
spring.datasource.username=\${DB_USER:taskflow}
spring.datasource.password=\${DB_PASSWORD:taskflow}
spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false

# O segredo NUNCA e escrito aqui: so existe no ambiente
taskflow.jwt.secret=\${JWT_SECRET}
taskflow.jwt.expiration-minutes=60` },
    { t: 'p', text: 'A sintaxe `chave:valor_padrao` do placeholder significa: use a variável de ambiente `DB_URL` se existir; senão, use o endereço local do PostgreSQL. Assim o mesmo arquivo serve para você rodar na máquina e para um servidor — sem editar código entre os dois cenários. `JWT_SECRET` fica sem valor padrão de propósito: se a variável não estiver definida, a aplicação falha na inicialização em vez de subir com um segredo fraco ou vazio. Em produção, nenhuma dessas variáveis tem valor no repositório: elas vivem no ambiente que executa a aplicação.' },
    { t: 'code', lang: 'bash', caption: 'Terminal — bateria de testes do projeto', code: `# registra dois usuarios
curl -i -X POST localhost:8080/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Ana Souza","email":"ana@exemplo.com","password":"segredo123"}'
curl -i -X POST localhost:8080/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Bruno Lima","email":"bruno@exemplo.com","password":"outrasenha456"}'

# login da Ana e do Bruno: copie o token devolvido em cada resposta
curl -i -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' -d '{"email":"ana@exemplo.com","password":"segredo123"}'
curl -i -X POST localhost:8080/api/auth/login -H 'Content-Type: application/json' -d '{"email":"bruno@exemplo.com","password":"outrasenha456"}'

# sem token -> 401; com token da Ana -> 200
curl -i localhost:8080/api/tasks
curl -i localhost:8080/api/tasks -H 'Authorization: Bearer TOKEN_DA_ANA'

# a Ana cria uma tarefa (201) e o Bruno tenta altera-la (403)
curl -i -X POST localhost:8080/api/tasks -H 'Authorization: Bearer TOKEN_DA_ANA' -H 'Content-Type: application/json' -d '{"title":"Estudar JWT","status":"PENDENTE","priority":"ALTA"}'
curl -i -X PUT localhost:8080/api/tasks/1 -H 'Authorization: Bearer TOKEN_DO_BRUNO' -H 'Content-Type: application/json' -d '{"title":"Tarefa de outra pessoa","status":"EM_ANDAMENTO","priority":"BAIXA"}'

# id inexistente -> 404
curl -i localhost:8080/api/tasks/999 -H 'Authorization: Bearer TOKEN_DA_ANA'` },
    { t: 'p', text: 'Substitua `TOKEN_DA_ANA` e `TOKEN_DO_BRUNO` pelos tokens devolvidos no login de cada usuário. A matriz que interessa é esta: sem token 401; dono 200; não dono 403; id inexistente 404; e, com o token de um ADMIN, `GET /api/tasks` e `GET /api/tasks/all` devolvem a lista completa. Se algum desses casos responder de outra forma, rastreie a peça responsável: rota errada, filtro não registrado, entry point ausente ou checagem de dono faltando no service.' },
    { t: 'ul', items: [
      '**Decisão de design**: a autorização mora no `TaskService`, não no controller — qualquer endpoint novo que reutilize `buscar` já nasce protegido pela mesma regra.',
      '**401 vs 403 vs 404**: 401 é "não sei quem você é" (antes do controller), 403 é "você é conhecido, mas não é o dono" (depois da autenticação) e 404 é "a tarefa não existe" (avaliado antes da comparação de dono).',
      '**Senha**: o texto puro existe apenas no corpo da requisição de registro e de login; no banco, nas respostas e nos logs só circula o hash ou nada.',
      '**Segredo**: `JWT_SECRET` é lido do ambiente; trocar o valor invalida todos os tokens emitidos com o valor antigo, o que é um mecanismo de revogação de emergência.',
      '**Próximo passo**: com a API autenticada, o módulo 7 empacota tudo em uma imagem Docker e sobe aplicação e banco com um único comando.',
    ] },
  ],
}
