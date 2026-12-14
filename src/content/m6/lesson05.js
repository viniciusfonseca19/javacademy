export default {
  id: 'm6l05',
  moduleId: 'm6',
  number: 5,
  title: 'Geração e validação de tokens JWT',
  durationMinutes: 36,

  objectives: [
    'Adicionar e explicar o papel das três dependências do jjwt 0.12.6',
    'Configurar a chave secreta e a validade do token em application.properties',
    'Implementar um JwtService que gera, extrai e valida tokens da TaskFlow',
    'Mapear as exceções de token do jjwt para respostas HTTP 401',
    'Ligar o fluxo de login (BCrypt matches) à emissão do token em JSON',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução ao JWT: header, payload e signature"',
    'Ter concluído a aula "PasswordEncoder, BCrypt e hash de senhas"',
    'Ter concluído a aula "Services e injeção de dependência por construtor"',
    'Ter concluído a aula "Exceções: try, catch, finally, throw e throws"',
  ],

  intro: [
    { t: 'p', text: 'Você já sabe que um JWT é `header.payload.signature`, que o payload é só base64 e que a assinatura é que impede a adulteração. Agora vem a parte que interessa ao projeto: **fazer isso acontecer no código da TaskFlow** — gerar o token no login, validá-lo a cada requisição e responder 401 quando algo estiver errado.' },
    { t: 'p', text: 'A ferramenta é a biblioteca **jjwt** na versão 0.12.6, cuja API você usou como leitor de exemplos na aula anterior: `Jwts.builder()` para construir e assinar, `Jwts.parser().verifyWith(chave)` para conferir. Toda a lógica ficará em uma classe nova, o `JwtService` — um `@Service` com as dependências injetadas pelo construtor, como os services do módulo 4.' },
    { t: 'p', text: 'O caminho da aula é: adicionar as dependências, tirar a chave secreta do código e pô-la em `application.properties`, escrever o `JwtService` completo, traduzir cada exceção do jjwt para um 401 digno e, por fim, ligar tudo no fluxo de login — o `AuthService` confere a senha com `matches` (aula 3) e só então o token nasce.' },
    { t: 'note', kind: 'tip', title: 'As três peças que se encaixam', text: 'Esta aula é a ponte entre as duas anteriores: a estrutura `header.payload.signature` que você decodificou (aula 4) ganha gerador, e a comparação `matches` do registro/login (aula 3) passa a emitir um token como recompensa. Nada disso ainda lê o cabeçalho das requisições — quem fará isso é o filtro da aula 6.' },
  ],

  theory: [
    { t: 'h2', text: 'Adicionando o jjwt 0.12.6 ao projeto' },
    { t: 'p', text: 'O jjwt (Java JWT) divide-se em três artefatos, e a divisão tem motivo: a **API** que seu código importa é estável, enquanto a **implementação** e o serializador JSON podem mudar sem quebrar quem compila contra a API. No `pom.xml`:' },
    { t: 'code', lang: 'xml', caption: 'pom.xml — dependências jjwt', code: `<dependency>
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
    { t: 'p', text: 'Leia os escopos com atenção. Só o `jjwt-api` fica sem `<scope>`: é ele que traz `Jwts`, `Claims` e as exceções para a compilação do seu código. Os outros dois têm `<scope>runtime</scope>` — entram na execução, não na compilação: quem implementa o parse e serializa o JSON em objetos `Claims` são eles, e o Jackson (`jjwt-jackson`) faz a ponte entre JSON e objeto. A versão `0.12.6` aparece porque, diferente dos starters do Boot, o jjwt não é gerenciado pelo `spring-boot-starter-parent`.' },

    { t: 'h2', text: 'A chave secreta e o prazo do token' },
    { t: 'p', text: 'O HS256 exige uma chave de **pelo menos 32 bytes (256 bits)** — abaixo disso, a própria biblioteca recusa a operação. E o prazo do token é decisão de segurança, não de código: uma hora é um começo sensato para uma API de tarefas. Os dois valores vivem no `application.properties`, injetados com `@Value`:' },
    { t: 'code', lang: 'properties', caption: 'application.properties', code: `# Chave HMAC-SHA256: minimo de 32 bytes (256 bits)
taskflow.jwt.secret=TroqueEstaChavePorUmaSecretaComPeloMenos32Caracteres0123456789
# Validade do token em milissegundos: 3600000 = 1 hora
taskflow.jwt.expiration-ms=3600000` },
    { t: 'p', text: 'A primeira propriedade é o segredo que assina e verifica — repare que o valor de exemplo já passa de 32 caracteres, cumprindo o requisito do HS256. A segunda, `taskflow.jwt.expiration-ms`, vale `3600000` milissegundos, ou 60 minutos: é ela que, somada ao momento do login, calcula a claim `exp` que você leu na aula anterior. Essas chaves serão lidas pelo construtor do `JwtService` com `@Value("${taskflow.jwt.secret}")`.' },
    { t: 'note', kind: 'danger', title: 'Segredo nunca no código-fonte', text: 'O segredo dentro da classe ficaria no repositório Git para sempre — com histórico impossível de apagar de verdade. Em produção, o valor vem de variável de ambiente ou de um cofre, e o `application.properties` guarda apenas o nome da propriedade. Se o repositório for público ou vazar, trocar a chave invalida todos os tokens emitidos: é um incidente, não um ajuste.' },

    { t: 'h2', text: 'Gerando o token: Jwts.builder' },
    { t: 'p', text: 'O `JwtService` nasce com três responsabilidades: **gerar** o token a partir de um `User` autenticado, **extrair** o e-mail do `sub` e **validar** se o token está íntegro e dentro do prazo. As três assinaturas abaixo são exatamente o contrato que o filtro da aula 6 vai consumir:' },
    { t: 'code', lang: 'java', caption: 'JwtService.java', code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.User;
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

    private final SecretKey chave;
    private final long expiracaoMs;

    public JwtService(
            @Value("\${taskflow.jwt.secret}") String segredo,
            @Value("\${taskflow.jwt.expiration-ms}") long expiracaoMs) {
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.expiracaoMs = expiracaoMs;
    }

    public String generateToken(User user) {
        Date agora = new Date();
        Date expira = new Date(agora.getTime() + expiracaoMs);
        return Jwts.builder()
            .subject(user.getEmail())
            .claim("role", user.getRole().name())
            .issuedAt(agora)
            .expiration(expira)
            .signWith(chave)
            .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean validateToken(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(chave)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}` },
    { t: 'p', text: 'Passe pela geração linha a linha. `Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8))` converte o segredo de texto em uma `SecretKey` de 256 bits — é aqui que um segredo curto estouraria `WeakKeyException` na inicialização. No `generateToken`, `.subject(user.getEmail())` grava o e-mail na claim `sub` (o identificador que o filtro da aula 6 buscará no banco), `.claim("role", user.getRole().name())` acrescenta o papel como claim personalizada, `.issuedAt(agora)` e `.expiration(expira)` marcam as datas — `expira` é `agora + expiracaoMs`, vindo da propriedade. Por fim, `.signWith(chave)` assina com HS256 e `.compact()` junta as três partes na string `header.payload.signature`.' },
    { t: 'p', text: 'A validação está concentrada em `parseClaims`: `Jwts.parser().verifyWith(chave)` configura a chave que confere a assinatura, `.build()` monta o parser e `.parseSignedClaims(token)` exige um token **assinado** — não um simples compact — devolvendo `.getPayload()`, o objeto `Claims` com todas as afirmações. Em cima disso, `extractUsername` devolve `parseClaims(token).getSubject()`, e `validateToken` envolve a chamada em `try/catch`: assinatura errada, token malformado ou expirado lançam alguma subclasse de `JwtException`, o `catch` engole e o método devolve `false`. Repare na separação de papéis: quem **lança** é `parseClaims`/`extractUsername`, quem **traduz em falso** é `validateToken` — e é por isso que a assinatura nunca é pulada: sem `verifyWith(chave)` o parse não tem com o que conferir o token.' },

    { t: 'h2', text: 'Lendo as claims de um token válido' },
    { t: 'p', text: 'Depois do parse bem-sucedido, o `Claims` é um mapa tipo `Map<String, Object>` com métodos de conveniência: `getSubject()` devolve o `sub` (nosso e-mail), `getExpiration()` devolve o `Date` do `exp`, `getIssuedAt()` o do `iat`, e `get("role", String.class)` lê a claim personalizada já convertida para o tipo que você espera. A tabela mostra onde cada uma será usada no restante do módulo:' },
    { t: 'table', headers: ['Claim', 'Leitura no código', 'Uso na TaskFlow'], rows: [
      ['`sub`', '`parseClaims(token).getSubject()`', 'Filtro da aula 6: localizar o `User` por `findByEmail`'],
      ['`role`', '`claims.get("role", String.class)`', 'Aula 6: montar a authority `ROLE_` + papel para o `hasRole` da aula 8'],
      ['`iat` e `exp`', '`claims.getIssuedAt()` e `claims.getExpiration()`', 'Aula 9: exibir prazo, decidir refresh e expor o tempo restante'],
    ] },
    { t: 'p', text: 'Note o que **não** está na tabela: a senha. Nem o hash dela entra no token — o `sub` identifica, o `role` autoriza, e para o resto o servidor consulta o banco quando precisar. Também vale registrar a limitação: ler as claims só prova que o token é legível, não que é legítimo; por isso todo acesso a `Claims` nesta aula passa antes pelo `parseClaims`, que confere assinatura e prazo em cada chamada.' },

    { t: 'h2', text: 'Quando a validação falha: exceção vira 401' },
    { t: 'p', text: 'O jjwt não devolve "token inválido" como string: ele **lança exceções de tempo de execução**, e cada uma aponta uma causa diferente. Deixar qualquer uma escapar como erro 500 seria ruim para o cliente (ele não sabe que deve relogar) e ruim para você (o log enche de stack trace de caso previsto). O mapeamento correto — tratado na aula 6 pelo filtro, mas que você já reconhece — é este:' },
    { t: 'table', headers: ['Exceção', 'Causa', 'Resposta ao cliente'], rows: [
      ['`ExpiredJwtException`', 'A claim `exp` passou do horário atual', '`401` — token expirado: faça login de novo'],
      ['`MalformedJwtException`', 'Não são três partes, ou o JSON é inválido', '`401` — token malformado'],
      ['`SignatureException`', 'A assinatura não confere: token forjado ou alterado', '`401` — assinatura inválida'],
      ['`JwtException` (geral)', 'Qualquer outra recusa de parse do jjwt', '`401` — token inválido'],
    ] },
    { t: 'code', lang: 'java', caption: 'TokenGuard.java — mapeando exceções para 401', code: `package com.javacademy.taskflow.service;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.MalformedJwtException;
import io.jsonwebtoken.security.SignatureException;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

public class TokenGuard {

    private final JwtService jwtService;

    public TokenGuard(JwtService jwtService) {
        this.jwtService = jwtService;
    }

    public Claims autenticar(String token) {
        try {
            return jwtService.parseClaims(token);
        } catch (ExpiredJwtException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token expirado");
        } catch (MalformedJwtException | SignatureException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Token invalido");
        }
    }
}` },
    { t: 'p', text: 'O método `autenticar` delega o parse ao `JwtService` e traduz cada cenário: `ExpiredJwtException` vira 401 com a mensagem "Token expirado" — informação que ajuda o cliente a relogar em vez de insistir —, e o `catch` combinado `MalformedJwtException | SignatureException` cobre token forjado ou corrompido com "Token invalido". As duas respostas usam `ResponseStatusException` com `HttpStatus.UNAUTHORIZED`, que o Spring converte na linha de status 401. Note a constante da aula 4 em ação: **não se distingue "token inexistente" de "token errado"** para quem observa de fora. E observe a hierarquia: `SignatureException`, `MalformedJwtException` e `ExpiredJwtException` são todas subclasse de `JwtException` — por isso o filtro da aula 6 poderá capturar apenas `JwtException` e cobrir o mapa inteiro.' },

    { t: 'h2', text: 'O fluxo completo de login' },
    { t: 'p', text: 'Tudo o que a aula 3 construiu (`AuthService.login` com `findByEmail` e `matches`) e tudo o que esta construiu (`JwtService.generateToken`) se encontram no `AuthController`, que expõe os dois endpoints públicos previstos desde a aula 2: `POST /api/auth/register` cria a conta e já devolve um token (login automático), `POST /api/auth/login` confere credenciais e devolve o token:' },
    { t: 'code', lang: 'java', caption: 'AuthController.java', code: `package com.javacademy.taskflow.controller;

import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.service.AuthService;
import com.javacademy.taskflow.service.JwtService;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final JwtService jwtService;

    public AuthController(AuthService authService, JwtService jwtService) {
        this.authService = authService;
        this.jwtService = jwtService;
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@RequestBody RegisterRequest request) {
        User user = authService.register(request.name(), request.email(), request.password());
        String token = jwtService.generateToken(user);
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(Map.of("token", token, "type", "Bearer"));
    }

    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody LoginRequest request) {
        User user = authService.login(request.email(), request.password());
        String token = jwtService.generateToken(user);
        return ResponseEntity.ok(Map.of("token", token, "type", "Bearer"));
    }

    record RegisterRequest(String name, String email, String password) {
    }

    record LoginRequest(String email, String password) {
    }
}` },
    { t: 'p', text: 'Leia o `login` como uma narrativa: `authService.login(request.email(), request.password())` é a linha da aula 3 — se o `matches` falhar, a exceção sobe e o cliente recebe erro **sem nunca ver um token**; só no caminho feliz `jwtService.generateToken(user)` monta o JWT com o `User` recém-conferecido. O `Map.of("token", token, "type", "Bearer")` formata a resposta JSON, e `ResponseEntity.ok(...)` devolve 200. No `register`, repare na ordem inversa de status: `HttpStatus.CREATED` (201) porque a conta passou a existir, e o token vem junto porque o `User` acabou de nascer no banco — mesma fórmula do login. Os `record` aninhados (`RegisterRequest`, `LoginRequest`) são os DTOs de entrada: o Jackson os desserializa a partir do corpo JSON, sem você escrever getters.' },
    { t: 'code', lang: 'bash', caption: 'Terminal: registro e login na TaskFlow', code: `# 1) criar conta: endpoint publico, respondido com 201 e token
curl -i -X POST http://localhost:8080/api/auth/register -H "Content-Type: application/json" -d '{"name":"Ana","email":"ana@exemplo.com","password":"segredo123"}'

# 2) login: o corpo da resposta traz o JWT em JSON
curl -s -X POST http://localhost:8080/api/auth/login -H "Content-Type: application/json" -d '{"email":"ana@exemplo.com","password":"segredo123"}'` },
    { t: 'p', text: 'O primeiro comando deve responder `HTTP/1.1 201` — o `permitAll` de `/api/auth/**` (aula 2) deixou a requisição chegar ao controller sem token algum. O segundo devolve um corpo como `{"token":"eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...","type":"Bearer"}`: o mesmo formato de token que você decodificou na aula 4, agora emitido pela sua aplicação. Copie o valor entre aspas — sem espaços —, porque ele é a credencial que o cliente guardará e reenviará no cabeçalho `Authorization: Bearer` a cada chamada.' },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'O token existe, mas ninguém ainda lê o cabeçalho das requisições que chegam: o HTTP Basic da aula 2 continua no ar como credencial provisória. Na aula 6 você escreve o JwtAuthenticationFilter — um OncePerRequestFilter que extrai o Bearer, chama extractUsername e validateToken, e publica o usuário no SecurityContextHolder, substituindo o Basic de vez.' },
  ],

  commonMistakes: [
    {
      title: 'Colar o segredo dentro da classe JwtService',
      text: 'Uma constante com o segredo no código-fonte vai para o Git e fica lá para sempre, mesmo que você apague depois — o histórico preserva. O segredo nasce em variável de ambiente ou cofre e chega por @Value; no repositório fica só o nome da propriedade. Assim, rotacionar a chave é trocar uma configuração, não reescrever e republicar código.',
    },
    {
      title: 'Emitir o token antes de confirmar a senha',
      text: 'Construir o JWT logo após a leitura do e-mail, antes do passwordEncoder.matches, entrega credencial válida a quem só sabe o e-mail. A ordem correta é inegociável: localizar o usuário, confere a senha com matches, e apenas no caminho feliz chamar generateToken — a exceção de senha errada deve subir antes de qualquer assinatura.',
    },
    {
      title: 'Deixar o token sem prazo de validade',
      text: 'Omitir .expiration(...) cria um token eterno: roubado hoje, vale para sempre, e a desvantagem do modelo JWT (revogação difícil) fica sem o antídoto curto. Sempre calcule exp a partir da configuração de expiração — o prazo é o mecanismo de revogação natural do esquema, e por isso a propriedade expiration-ms existe desde a primeira versão do serviço.',
    },
    {
      title: 'Responder 500 quando o token expira',
      text: 'Uma exceção do jjwt não capturada vira erro interno do servidor, e o cliente sem indicação de que deve relogar insiste para sempre. Trate ExpiredJwtException, MalformedJwtException e SignatureException e responda 401 com mensagem clara: falha de token é um caso previsto do fluxo, não um incidente — e o log de produção agradece por não inundar a stack trace.',
    },
  ],

  bestPractices: [
    {
      title: 'Mantenha o JwtService sem tipos de HTTP',
      text: 'O serviço conhece Jwts, Claims e o modelo User; saber que isso vira 401 é assunto de quem recebe a requisição (o TokenGuard, o filtro, o controller). Essa separação deixa o JwtService testável com JUnit puro — basta um token de exemplo e o assert no resultado —, sem MockMvc nem servidor.',
    },
    {
      title: 'Faça o parse em um único ponto privado',
      text: 'Todos os métodos passam por parseClaims, que é quem configura verifyWith(chave). Um parse centralizado garante que nenhuma chamada esqueça a verificação da assinatura — o erro mais perigoso de um leitor de JWT. Se amanhã o algoritmo mudar, você altera um método, não cinco.',
    },
    {
      title: 'Dê mensagens distintas na resposta, mas genéricas para a identidade',
      text: '"Token expirado" orienta o cliente a relogar; "Token inválido" cobre o resto sem detalhar se a assinatura falhou ou o JSON está corrompido. Detalhar demais ajuda quem tenta forjar tokens a ajustar a tática. Equilíbrio: explique o suficiente para o cliente agir, sem entregar o diagnóstico do atacante.',
    },
    {
      title: 'Calcule o prazo com a configuração, nunca com número fixo',
      text: 'O exp nasce de agora.getTime() + expiracaoMs, com expiracaoMs vindo do @Value. Trocar uma hora por quinze minutos em ambiente financeiro vira uma linha no application.properties, sem tocar na classe — e a política de segurança fica visível em revisão de configuração, não escondida numa constante no meio da lógica.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O jjwt **0.12.6** usa três artefatos: `jjwt-api` (compilação) e `jjwt-impl` + `jjwt-jackson` (escopo `runtime`).',
      'A chave HS256 tem **pelo menos 32 bytes** e mora em `application.properties`, chegando ao serviço por `@Value` — nunca no código-fonte.',
      'O `JwtService` é um `@Service` com `generateToken(User)`, `extractUsername(String)` e `validateToken(String)` — o contrato consumido pelo filtro da aula 6.',
      '`Jwts.builder().subject(email).claim("role", ...).issuedAt(...).expiration(...).signWith(chave).compact()` monta o token; `exp` sai de `agora + expiration-ms`.',
      '`Jwts.parser().verifyWith(chave).build().parseSignedClaims(token).getPayload()` devolve as `Claims`: `getSubject()`, `getExpiration()`, `get("role", String.class)`.',
      '`ExpiredJwtException`, `MalformedJwtException` e `SignatureException` são subclasse de `JwtException` e viram **401**, com mensagem de "Token expirado" ou "Token invalido".',
      'O `AuthController` liga as aulas 3 e 5: `AuthService.login` confirma a senha com `matches` **antes** de `generateToken` emitir o JSON `{"token": ..., "type": "Bearer"}`.',
      '`POST /api/auth/register` responde **201** com token (login automático); `POST /api/auth/login` responde **200** com o mesmo formato.',
    ] },
    { t: 'note', kind: 'info', title: 'Onde isso aparece no projeto', text: 'Nesta aula os endpoints de auth passam a devolver JWT, mas o `GET /api/tasks` ainda responde pelo HTTP Basic da aula 2. A substituição completa acontece na aula 6, quando o JwtAuthenticationFilter passa a ler o cabeçalho Authorization em toda requisição — e o Basic sai de cena.' },
  ],

  exercises: [
    {
      id: 'm6l05e1',
      type: 'mc',
      question: 'Por que as dependências jjwt-impl e jjwt-jackson recebem escopo <scope>runtime</scope> no pom.xml?',
      options: [
        'Porque elas só funcionam em ambiente de produção, nunca em desenvolvimento',
        'Porque seu código não importa classes delas: elas executam na runtime, e a compilação usa apenas jjwt-api',
        'Porque o Spring Boot embute essas bibliotecas e a dependência duplicaria as classes',
        'Porque escopo runtime desativa as dependências nos testes automatizados',
      ],
      answer: 1,
      explanation:
        'Seu código importa `Jwts`, `Claims` e as exceções — tudo no `jjwt-api`, a única sem escopo especial. Quem **implementa** o parse e serializa JSON (`jjwt-impl`, `jjwt-jackson`) entra em cena na execução, e declará-las como `runtime` mantém esse detalhe invisível na compilação, permitindo trocar a implementação sem recompilar quem usa a API. Alternativas com escopo `runtime` continuam presentes nos testes e em qualquer ambiente — o escopo não tem relação com produção-versus-dev.',
    },
    {
      id: 'm6l05e2',
      type: 'code',
      question: 'Este método foi escrito por um colega. Qual é o problema de segurança mais grave dele?',
      code: `public String generateToken(User user) {
    return Jwts.builder()
        .subject(user.getEmail())
        .claim("role", user.getRole().name())
        .signWith(key)
        .compact();
}`,
      lang: 'java',
      options: [
        'A claim role não pode ser gravada junto com sub no mesmo token',
        'O token não tem .expiration(...), então vale para sempre e nunca expira',
        'Falta .issuedAt(...), e sem iat o jjwt recusa a assinatura do token',
        'O .compact() deveria ser chamado antes do .signWith(key)',
      ],
      answer: 1,
      explanation:
        'A ausência de `.expiration(...)` significa que nenhuma claim `exp` é gravada: o token **nunca expira**, e se for roubado continua válido indefinidamente — justamente o mecanismo que no modelo JWT substitui a revogação no servidor. `iat` é opcional (a alternativa 3 é falsa), `sub` e `role` convivem normalmente, e a ordem dos fluent calls é livre — `.compact()` fecha a cadeia em qualquer posição final.',
    },
    {
      id: 'm6l05e3',
      type: 'tf',
      question: 'No jjwt 0.12.6, chamar Jwts.parser().build().parseSignedClaims(token) sem configurar a chave com verifyWith faz com que a assinatura seja aceita automaticamente, bastando o token ter três partes.',
      answer: false,
      explanation:
        'Sem `verifyWith(chave)` o parser **não tem a chave** para conferir a assinatura, e a tentativa de parse de um token assinado falha — o jjwt não aceita nada "automaticamente". A única forma correta é `Jwts.parser().verifyWith(chave).build().parseSignedClaims(token)`, exatamente como no método `parseClaims` da aula: a verificação acontece sempre, e é ela que detecta token forjado ou alterado.',
    },
    {
      id: 'm6l05e4',
      type: 'short',
      question: 'Descreva, em ordem, o que acontece no servidor quando um POST /api/auth/login chega com e-mail e senha corretos até o cliente receber o token.',
      keywords: [
        ['matches', 'bcrypt', 'senha', 'password'],
        ['token', 'generate', 'gerar', 'jwt'],
        ['authservice', 'login', 'controller'],
      ],
      answerText:
        'O AuthController recebe o JSON e chama AuthService.login, que localiza o usuário com findByEmail e confere a senha com passwordEncoder.matches; só se a confirmação passar, o controller chama JwtService.generateToken, que monta o token com sub, role, iat e exp, assina com a chave e devolve 200 com o JSON contendo o token.',
      explanation: 'A ordem é o ponto: **primeiro a senha** (`matches`, vindo da aula 3) e **depois o token** (`generateToken`, desta aula) — com o registro em `findByEmail` abrindo o fluxo. Se o `matches` falhar, a exceção sobe e nenhum token é emitido; a resposta final é 200 com o JSON de token que o cliente guardará.',
    },
    {
      id: 'm6l05e5',
      type: 'mc',
      question: 'Um cliente envia um token cuja claim exp está no passado. O que o servidor deve responder?',
      options: [
        '200, porque a assinatura continua válida mesmo com o prazo vencido',
        '500, pois a ExpirouJwtException é um erro interno não previsto',
        '401, capturando a ExpiredJwtException e indicando que o cliente deve autenticar de novo',
        '403, pois o token existiu, mas perdeu a permissão com o tempo',
      ],
      answer: 2,
      explanation:
        'O parse rejeita token vencido lançando `ExpiredJwtException` (subclasse de `JwtException`), e o tratamento correto é capturá-la e responder **401** com mensagem como "Token expirado": a identidade não está estabelecida, e a ação do cliente é relogar para obter um token novo. A alternativa 1 erra porque assinatura íntegra não substitui o prazo; a 2 confunde caso previsto com erro interno; e a 403 só caberia com identidade válida e permissão negada — não é o caso de um token que nem passa na porta da autenticação.',
    },
  ],

  challenge: {
    id: 'm6l05c1',
    title: 'JwtService completo da TaskFlow',
    fileName: 'JwtService.java',
    prompt: `Implemente a classe JwtService no package com.javacademy.taskflow.service para emitir e verificar os JWTs da TaskFlow. Requisitos: (1) a classe é um @Service com dois campos finais, SecretKey chave e long expiracaoMs, preenchidos no construtor via @Value das propriedades taskflow.jwt.secret e taskflow.jwt.expiration-ms, com a chave construída por Keys.hmacShaKeyFor sobre os bytes UTF-8 do segredo; (2) o método String generateToken(User user) devolve um token no formato header.payload.signature contendo sub com user.getEmail(), a claim role com user.getRole().name(), issuedAt com o momento atual e expiration com agora + expiracaoMs, assinado com signWith(chave) e finalizado com compact(); (3) o método Claims parseClaims(String token) usa Jwts.parser().verifyWith(chave).build().parseSignedClaims(token) e devolve o payload — esta é a única porta de parse da classe; (4) extractUsername(String token) devolve parseClaims(token).getSubject(); (5) validateToken(String token) devolve true quando o parse passa e false quando qualquer JwtException é lançada (expirado, malformado ou assinatura errada). Não armazene segredo em constante no código nem valide a assinatura decodificando base64 manualmente: a verificação é sempre feita pelo parser do jjwt com a chave.`,
    starterCode: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.User;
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

    private final SecretKey chave;
    private final long expiracaoMs;

    public JwtService(
            @Value("\${taskflow.jwt.secret}") String segredo,
            @Value("\${taskflow.jwt.expiration-ms}") long expiracaoMs) {
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.expiracaoMs = expiracaoMs;
    }

    public String generateToken(User user) {
        // monte sub, role, iat e exp e assine com a chave
        return null;
    }

    public String extractUsername(String token) {
        return null;
    }

    public boolean validateToken(String token) {
        return false;
    }

    public Claims parseClaims(String token) {
        // use Jwts.parser().verifyWith(chave).build().parseSignedClaims(token)
        return null;
    }
}`,
    criteria: [
      'O construtor recebe as duas propriedades por @Value e monta a SecretKey com Keys.hmacShaKeyFor e UTF-8, sem segredo fixo no código',
      'generateToken grava user.getEmail() no sub, o papel em uma claim role, e calcula expiration somando expiracaoMs ao momento atual',
      'O token é finalizado com signWith(chave) e compact(), resultando em três partes separadas por pontos',
      'parseClaims usa Jwts.parser().verifyWith(chave).build().parseSignedClaims(token) e devolve o payload — toda validação passa por ele',
      'extractUsername devolve o getSubject() do parse, e validateToken devolve false para qualquer JwtException sem propagá-la',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução abaixo é a própria referência da aula, com o contrato de três métodos que o filtro da aula 6 consumirá. Os pontos que os critérios verificam estão todos concentrados: chave por `@Value`, geração com as quatro claims, parse único com `verifyWith` e tradução de exceção em `false`.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'JwtService.java',
        code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.User;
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

    private final SecretKey chave;
    private final long expiracaoMs;

    public JwtService(
            @Value("\${taskflow.jwt.secret}") String segredo,
            @Value("\${taskflow.jwt.expiration-ms}") long expiracaoMs) {
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.expiracaoMs = expiracaoMs;
    }

    public String generateToken(User user) {
        Date agora = new Date();
        Date expira = new Date(agora.getTime() + expiracaoMs);
        return Jwts.builder()
            .subject(user.getEmail())
            .claim("role", user.getRole().name())
            .issuedAt(agora)
            .expiration(expira)
            .signWith(chave)
            .compact();
    }

    public String extractUsername(String token) {
        return parseClaims(token).getSubject();
    }

    public boolean validateToken(String token) {
        try {
            parseClaims(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    public Claims parseClaims(String token) {
        return Jwts.parser()
            .verifyWith(chave)
            .build()
            .parseSignedClaims(token)
            .getPayload();
    }
}`,
      },
      { t: 'p', text: 'Dois detalhes de acabamento valem a comparação com a sua versão. Primeiro, o `@Value` usa a forma `${...}` do Spring para ler as propriedades — o segredo chega pronto do `application.properties` e é convertido em bytes UTF-8 uma única vez no construtor, não a cada emissão. Segundo, `validateToken` captura `JwtException` (a superclasse de expirado, malformado e assinatura errada) e devolve `false`, deixando quem chama decidir a resposta — é a flexibilidade que permite ao filtro da aula 6 optar pelo 401 direto, sem tratamento extra.' },
    ],
  },
}
