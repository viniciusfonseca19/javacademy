export default {
  id: 'm6l03',
  moduleId: 'm6',
  number: 3,
  title: 'PasswordEncoder, BCrypt e hash de senhas',
  durationMinutes: 30,

  objectives: [
    'Explicar por que senha nunca deve ser armazenada em texto plano',
    'Diferenciar criptografia reversível de hash unidirecional no contexto de credenciais',
    'Configurar o bean PasswordEncoder com BCrypt na SecurityConfig',
    'Registrar e autenticar usuários da TaskFlow usando encode e matches',
    'Reconhecer erros clássicos ao comparar e armazenar senhas',
  ],

  prerequisites: [
    'Ter concluído a aula "Spring Security e a SecurityFilterChain"',
    'Ter concluído a aula "ORM, JPA e Hibernate: criando entidades"',
    'Ter concluído a aula "Repositories e JpaRepository"',
    'Ter concluído a aula "Enumerações com enum"',
  ],

  intro: [
    { t: 'p', text: 'A cadeia de filtros está no ar, mas a TaskFlow ainda não tem usuário de verdade: o login usa o usuário `user` provisório gerado no console. Para criar conta e entrar com credencial própria, o projeto precisa de uma entidade `User` — e aqui entra a decisão mais importante de toda a segurança da aplicação: **o que exatamente fica gravado na coluna `password`?**' },
    { t: 'p', text: 'A resposta curta é: nunca a senha. Guardamos um **hash** — o resultado de uma transformação de mão única, impossível de reverter. Se o banco vazar, o atacante encontra hashes, não senhas. Parece óbvio, mas os erros de iniciante neste tema são graves demais para deixar para a experiência: comparar hashes com `equals`, gerar o hash em dois momentos diferentes, ou guardar "texto plano só por enquanto, é ambiente de teste".' },
    { t: 'p', text: 'Nesta aula você cria a entidade `User` com o enum `Role`, configura o bean `PasswordEncoder` com BCrypt, aprende a diferença entre `encode` (gerar o hash no registro) e `matches` (verificar a senha no login), e escreve o `AuthService` que faz as duas coisas no lugar certo da arquitetura — a camada de serviço, nunca o controller.' },
    { t: 'note', kind: 'tip', title: 'O que você já sabe', text: 'A aula anterior mostrou a SecurityConfig com a cadeia de filtros; você criou entidades e derived queries no módulo 5; e o enum você domina desde "Enumerações com enum". Aqui tudo isso se junta em torno de uma pergunta: como guardar uma senha sem nunca guardar a senha.' },
  ],

  theory: [
    { t: 'h2', text: 'A conta do texto plano' },
    { t: 'p', text: 'Imagine o pior cenário: alguém obtém um dump da tabela `users` da TaskFlow. Se a coluna `password` contém a senha original, o estrago é imediato e vai além da sua aplicação — as pessoas reutilizam senhas, então a senha da TaskFlow também destrava o e-mail, o banco e a rede social da vítima. Essa é a engrenagem do **credential stuffing**, um dos ataques que a aula 1 listou. Com hash, o dump rende apenas valores ilegíveis que exigem força bruta individual para cada conta.' },
    { t: 'table', headers: ['O que se guarda', 'Recuperável?', 'Vazamento vira', 'Uso correto'], rows: [
      ['Senha em texto plano', 'Sim, por qualquer um', 'Senhas prontas para uso', 'Nunca, em lugar nenhum'],
      ['Criptografia reversível', 'Sim, com a chave', 'Senhas + a chave no mesmo sistema', 'Sistemas que precisam reenviar a senha a terceiros (raro)'],
      ['Hash de senha (BCrypt)', 'Não, é mão única', 'Uma corrida de força bruta por conta', 'Padrão para qualquer sistema de login'],
    ] },
    { t: 'p', text: 'A tabela esclarece a confusão mais comum: **criptografar a senha não resolve**. Se você criptografa e guarda a chave no mesmo servidor, quem rouba o banco leva a chave junto — a recuperação é técnica, não matemática. A diferença decisiva está na reversibilidade: criptografia foi feita para voltar atrás (o destinatário descriptografa), hash foi feito para **nunca** voltar. No login você não precisa da senha original; precisa apenas de uma forma de confirmar que a digitada é a mesma.' },

    { t: 'h2', text: 'Hash: transformação em uma única direção' },
    { t: 'p', text: 'Uma função de hash aceita qualquer texto e devolve uma sequência de tamanho fixo. Três propriedades tornam ela útil para senhas: é **determinística** (a mesma entrada produz sempre a mesma saída, condição para comparar), qualquer alteração mínima na entrada muda todo o resultado (efeito avalanche — trocar um caractere na senha reescreve o hash inteiro) e, o mais importante, **não há operação inversa**: não existe algoritmo que, dado o hash, reconstrua a senha. Para verificar, você digita a senha candidata, aplica o hash de novo e compara os dois resultados.' },
    { t: 'p', text: 'Mas determinismo cria um problema. Se a Ana usa a senha `senha123` e o atacante calcula o hash de `senha123` offline, ele reconhece imediatamente o hash dela no banco. Essa tabela de hashes pré-calculados se chama rainbow table, e a defesa é o **sal**: um pedaço de valor aleatório gerado exclusivamente para cada usuário e misturado ao hash. Agora `senha123` da Ana e `senha123` do Bruno produzem hashes completamente diferentes — o atacante precisa quebrar cada conta em separado.' },
    { t: 'note', kind: 'warn', title: 'Não invente sua própria mistura', text: 'Concatenar a senha com um sufixo fixo e passar por SHA-256 não é segurança: o sufixo é o mesmo para todos, portanto não substitui o sal, e o SHA-256 é rápido demais — uma GPU testa bilhões de candidatos por segundo. Use BCrypt, que nasceu para senha, embute sal automático e tem custo configurável.' },

    { t: 'h2', text: 'Sal e BCrypt: mesmo senha, hashes diferentes' },
    { t: 'p', text: 'O **BCrypt** é o algoritmo que vamos usar. Além do sal único por usuário, ele tem o **fator de custo**: um número que faz o algoritmo repetir internamente o cálculo 2^fator vezes. Com custo 10, são 1024 rodadas — deliberadamente lento. Essa lentidão é o recurso, não o defeito: ela torna a força bruta cara demais para valer a pena, e você pode aumentar o fator com o tempo sem mudar o formato do hash (o custo fica gravado no próprio valor, então o `matches` continua funcionando com hashes antigos).' },
    { t: 'p', text: 'A saída do BCrypt tem formato próprio: começa com o identificador do algoritmo (`$2a$`), segue com o fator de custo com dois dígitos (`$10$`) e termina com o sal e o hash já misturados — 60 caracteres no total. Tudo o que você precisa para verificar a senha está no próprio valor armazenado: por isso a coluna `password` guarda um único texto de 60 caracteres e nada mais é necessário em outra tabela.' },

    { t: 'h2', text: 'PasswordEncoder: o bean que compara por você' },
    { t: 'p', text: 'O Spring Security não expõe o BCrypt solto: ele o entrega por trás da interface `PasswordEncoder`, com dois métodos que você vai usar o tempo todo. `encode(senha)` devolve o hash novo (com sal aleatório) e `matches(senha, hashSalvo)` devolve `true` se a senha candidata gera aquele hash salvo. A comparação acontece dentro do método — você nunca vê o algoritmo. O bean vai na `SecurityConfig`, ao lado da cadeia de filtros:' },
    { t: 'code', lang: 'java', caption: 'SecurityConfig.java — bean passwordEncoder', code: `package com.javacademy.taskflow.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
}` },
    { t: 'p', text: 'O método `passwordEncoder()` é um `@Bean`: o Spring cria a instância uma vez e injeta em quem pedir `PasswordEncoder` no construtor — injeção de dependência, como sempre. Preferimos `new BCryptPasswordEncoder()` porque a intenção fica explícita no código. A alternativa é `PasswordEncoderFactories.createDelegatingPasswordEncoder()`, que escolhe o algoritmo por prefixo no próprio hash (ex.: `{bcrypt}$2a$...`) e é útil em projetos que precisam migrar de uma senha antiga para outra — para a TaskFlow, que nasce agora, o BCrypt direto é mais simples.' },
    { t: 'p', text: 'Repare em uma pegadinha de assinatura: `encode` recebe a senha **em texto plano** e devolve o hash; `matches` recebe a senha em texto plano e o hash **salvo**. Quem está do lado de fora do banco só manipula texto plano no momento do digitado — o hash entra e sai do banco, jamais é reaproveitado como entrada de `encode`.' },

    { t: 'h2', text: 'A entidade User e o enum Role' },
    { t: 'p', text: 'A TaskFlow ganha sua primeira entidade de identidade. Os campos seguem o combinado do módulo: `id` gerado, `name`, `email` **único** (é a chave de busca no login) e `password` que guardará o hash de 60 caracteres. O papel do usuário vem de um enum — você viu enums no módulo 3 — declarado ao lado da entidade:' },
    { t: 'code', lang: 'java', caption: 'Role.java', code: `package com.javacademy.taskflow.model;

public enum Role {
    ADMIN,
    USER
}` },
    { t: 'p', text: 'Dois valores bastam para o projeto: `ADMIN` administra tudo, `USER` é o usuário comum. A escolha do armazenamento virá na entidade: `@Enumerated(EnumType.STRING)` grava o texto `ADMIN` ou `USER` na tabela, e não a posição ordinal — se amanhã você inserir um papel no meio do enum, o ordinal de quem vem depois muda e os dados viram lixo. Gravar o nome é a regra segura.' },
    { t: 'code', lang: 'java', caption: 'User.java', code: `package com.javacademy.taskflow.model;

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

    @Column(nullable = false, length = 60)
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
    { t: 'p', text: 'Cinhas linhas merecem atenção. `@Column(nullable = false, unique = true)` no `email` transforma a unicidade em regra do banco: dois registros com o mesmo e-mail estouram erro de constraint, e a aplicação nem precisa se preocupar em checar isso duas vezes. `length = 60` no `password` é a medida exata do BCrypt — um hash maior seria truncado silenciosamente em alguns bancos, e hash truncado nunca mais casa com `matches`. E os getters `getEmail()` e `getRole()` não são enfeite: é por eles que o `JwtService` da aula 5 lerá o e-mail para o campo `sub` e o papel para o claim `role` do token.' },

    { t: 'h2', text: 'Registro e login no AuthService' },
    { t: 'p', text: 'Agora a regra de segurança no lugar certo: o hash é gerado na **camada de serviço**, em um único método, imposível de esquecer. O `AuthService` recebe o repositório e o `PasswordEncoder` pelo construtor (o container do Spring injeta os beans — a aula 2 do módulo 4). O repositório é o `UserRepository`, do módulo 5, com a derived query `findByEmail`:' },
    { t: 'code', lang: 'java', caption: 'UserRepository.java', code: `package com.javacademy.taskflow.repository;

import com.javacademy.taskflow.model.User;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);
}` },
    { t: 'p', text: 'A derived query `findByEmail` devolve `Optional<User>`: o Spring Data monta a consulta `WHERE email = ?` a partir do nome do método — é a mesma técnica parametrizada da aula 5 do módulo 5, sem concatenação nenhuma. O `Optional` força o tratamento de "não existe" na própria assinatura, e é ele que o login transformará em 401.' },
    { t: 'code', lang: 'java', caption: 'AuthService.java', code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.Role;
import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(String name, String email, String rawPassword) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email ja cadastrado: " + email);
        }
        String hash = passwordEncoder.encode(rawPassword);
        User user = new User(name, email, hash, Role.USER);
        return userRepository.save(user);
    }

    public User login(String email, String rawPassword) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException("Credenciais invalidas"));
        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new IllegalArgumentException("Credenciais invalidas");
        }
        return user;
    }
}` },
    { t: 'p', text: 'Leia os dois métodos em ordem. Em `register`, a linha `if (userRepository.findByEmail(email).isPresent())` rejeita e-mail duplicado antes de qualquer coisa; depois `passwordEncoder.encode(rawPassword)` gera o hash **uma única vez**, e é esse valor — não a senha digitada — que vai para o `new User(...)` e para o banco. Em `login`, a linha `userRepository.findByEmail(email).orElseThrow(...)` procura a conta, e a condição `!passwordEncoder.matches(rawPassword, user.getPassword())` é o coração da autenticação: o primeiro argumento é o que o usuário digitou, o segundo é o hash salvo. Note ainda que os dois caminhos de falha devolvem a **mesma** mensagem "Credenciais invalidas": não se revela se o e-mail existe ou não, informação que facilitaria a enumeração de contas.' },
    { t: 'ol', items: [
      'Registro: checar e-mail repetido, gerar o hash com `encode`, salvar o `User` com o hash na coluna `password`.',
      'Login: buscar por `findByEmail`, e se não houver resultado, falhar como se a senha estivesse errada.',
      'Verificação: `matches(senhaDigitada, hashSalvo)` recalcula o hash com o sal embutido e compara — o texto plano só existe durante a chamada.',
      'Sucesso: devolver o `User` autenticado; a aula 5 o transformará em um token JWT.',
    ] },
    { t: 'note', kind: 'info', title: 'Onde o token entra', text: 'Hoje o login devolve apenas o usuário autenticado (ou uma exceção). Na aula 5, o AuthController pegará esse resultado e o transformará na resposta com o JWT — o `matches` continua sendo a única porta de entrada da credencial.' },
  ],

  commonMistakes: [
    {
      title: 'Comparar a senha com equals contra o hash salvo',
      text: 'Escrever `user.getPassword().equals(senhaDigitada)` compara o hash BCrypt com o texto digitado — valores que nunca são iguais, e o login falha para todo mundo. A comparação certa é `passwordEncoder.matches(senhaDigitada, user.getPassword())`, que recalcula o hash usando o sal embutido no valor salvo e só então compara.',
    },
    {
      title: 'Gerar o hash no registro e de novo no login antes de comparar',
      text: 'Chamar `encode(senhaDigitada)` no login e comparar com o hash do banco parece plausível, mas cada chamada de `encode` gera um sal novo: a mesma senha produz dois hashes diferentes e a comparação sempre dá falso. Nunca use `encode` para verificar; quem verifica é `matches`.',
    },
    {
      title: 'Deixar a senha em texto plano "só por enquanto, é teste"',
      text: 'Código de teste vira código de produção com uma frequência surpreendente, e um dump de desenvolvimento já vazou credencial de usuário real em empresa grande. O hash deve entrar desde o primeiro commit do registro — adiar a decisão significa reaproveitar dados com plaintext depois, quando já há senha real gravada.',
    },
    {
      title: 'Fazer o hash dentro do controller ou da própria entidade',
      text: 'Se cada controller lembrar de chamar `encode`, a primeira rota nova que esquecer grava texto plano em silêncio. Concentre a regra em um service (o `AuthService`): um único ponto de decisão, testável com JUnit e revisável em uma tela só. A entidade apenas representa o dado; a transformação de segurança é comportamento de serviço.',
    },
  ],

  bestPractices: [
    {
      title: 'Guarde o hash com coluna de pelo menos 60 caracteres',
      text: 'O BCrypt produz exatamente 60 caracteres; `length = 60` (ou VARCHAR(120) para folga com futuros algoritmos) evita truncamento silencioso em bancos restritivos. Hash cortado nunca confere em `matches`, e o sintoma — login impossível para todos — é um dos mais difíceis de diagnosticar sem olhar o banco.',
    },
    {
      title: 'Mantenha o e-mail como chave única no banco',
      text: '`unique = true` no `email` faz a unicidade valer mesmo que duas requisições de registro cheguem ao mesmo tempo: o banco é o árbitro final, não uma checagem-then-save na aplicação, que sofre corrida entre threads. A derived query `findByEmail` continua sendo a porta do login.',
    },
    {
      title: 'Deixe as mensagens de falha de login iguais e genéricas',
      text: '"E-mail não encontrado" e "senha errada" são respostas distintas que permitem ao atacante descobrir quais e-mails têm conta. Um único "Credenciais inválidas" para os dois casos elimina a enumeração de contas sem custo nenhum de usabilidade — quem esqueceu o e-mail usa a recuperação de senha, não a tentativa.',
    },
    {
      title: 'Padronize o papel inicial de quem se registra',
      text: 'Todo registro novo nasce com `Role.USER` definido no service, nunca pelo valor que vier do corpo da requisição. Se o campo `role` aceitasse entrada do cliente, qualquer pessoa se tornaria `ADMIN` no próprio cadastro — a autorização da aula 8 nasceria comprometida antes mesmo de existir.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Senha em texto plano é a falha mais cara de um vazamento: reutilizada pelo usuário, ela destrava outros sistemas além da TaskFlow.',
      '**Criptografia não serve para senha** — é reversível; o correto é **hash**, transformação de mão única que só permite comparar.',
      'O **sal** aleatório por usuário impede rainbow tables: a mesma senha gera hashes diferentes em contas diferentes.',
      'O **BCrypt** combina sal automático e fator de custo (lentidão proposital), e o resultado ocupa **60 caracteres** — `length = 60` na coluna.',
      'O bean `@Bean PasswordEncoder` com `new BCryptPasswordEncoder()` vai na `SecurityConfig` e é injetado por construtor onde for usado.',
      '`encode(senha)` gera o hash **apenas no registro**; `matches(senha, hashSalvo)` verifica **apenas no login** — nunca inverta os papéis.',
      'O `AuthService` concentra as duas operações na camada de serviço, com `findByEmail` (derived query) e a mesma mensagem de erro nos dois casos de falha.',
      'A entidade `User` vive em `com.javacademy.taskflow.model`, com `email` único, `password` de 60 caracteres e `Role` gravado como STRING.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'As contas já são seguras no banco, mas o login ainda devolve apenas um objeto. Nas próximas duas aulas você conhece o JWT — o que ele é (aula 4) e como gerá-lo e validá-lo com a biblioteca jjwt (aula 5) — para transformar o resultado do `matches` em um token que o cliente reenvia a cada requisição.' },
  ],

  exercises: [
    {
      id: 'm6l03e1',
      type: 'mc',
      question: 'No registro de um usuário da TaskFlow, qual chamada gera o valor que será gravado na coluna password?',
      options: [
        'passwordEncoder.matches(senha, hash)',
        'passwordEncoder.encode(senha)',
        'senha.hashCode()',
        'Base64.getEncoder().encodeToString(senha.getBytes())',
      ],
      answer: 1,
      explanation:
        '`encode(senha)` devolve o hash BCrypt (com sal novo) da senha em texto plano, e é esse valor que vai para o banco. `matches` é o oposto: recebe senha e hash e devolve booleano de comparação (alternativa 1). `hashCode()` do Java não é função de segurança — é rápido e previsto para colisões (alternativa 3). Base64 é codificação reversível, qualquer um decodifica de volta (alternativa 4).',
    },
    {
      id: 'm6l03e2',
      type: 'tf',
      question: 'Dois usuários diferentes cadastrados com a senha "senha123" terão exatamente o mesmo valor na coluna password, porque o BCrypt é determinístico.',
      answer: false,
      explanation:
        'O BCrypt é determinístico **para a mesma entrada e o mesmo sal**, mas cada chamada de `encode` gera um sal aleatório exclusivo daquele registro. Por isso a mesma "senha123" produz dois hashes completamente distintos na tabela — justamente o mecanismo que anula rainbow tables: o atacante não reaproveita o trabalho de quebrar uma conta em outra. A propriedade determinística que importa está em `matches`: ela recalcula usando o sal embutido no hash salvo e compara.',
    },
    {
      id: 'm6l03e3',
      type: 'code',
      question: 'Este é o método de login de um colega. Por que ele rejeita até as senhas corretas?',
      code: `public boolean login(String email, String senhaDigitada) {
    User user = userRepository.findByEmail(email).orElseThrow();
    String novoHash = passwordEncoder.encode(senhaDigitada);
    return user.getPassword().equals(novoHash);
}`,
      lang: 'java',
      options: [
        'Porque findByEmail devolve Optional e o valor não pode ser comparado com equals',
        'Porque encode gera um sal novo a cada chamada, então o hash recém-gerado nunca é igual ao hash salvo',
        'Porque a coluna password guarda a senha em texto plano e o equals não encontra o hash',
        'Porque o método deveria usar decode antes de comparar os dois valores',
      ],
      answer: 1,
      explanation:
        'Cada execução de `passwordEncoder.encode(senhaDigitada)` sorteia um **sal diferente**, logo o `novoHash` calculado agora diverge do `user.getPassword()` gravado no registro — mesmo que a senha digitada esteja perfeita. A linha correta é `passwordEncoder.matches(senhaDigitada, user.getPassword())`, que refaz o cálculo com o sal contido no próprio hash salvo. A alternativa 3 descreve o problema contrário (plaintext no banco), que não é o caso, e `decode` não existe no fluxo de hash.',
    },
    {
      id: 'm6l03e4',
      type: 'short',
      question: 'Explique por que armazenar a senha criptografada (reversível) não protege um banco de dados vazado, enquanto o hash protege.',
      keywords: [
        ['criptogra', 'reversivel', 'descriptogra'],
        ['chave', 'key'],
        ['hash', 'unidirec', 'nao revers', 'mão unica', 'mao unica'],
      ],
      answerText:
        'Na criptografia reversível, quem rouba o banco pode recuperar a senha original desde que tenha a chave — e se a chave está no mesmo servidor, ela vaza junto, tornando a proteção inútil. No hash não existe operação inversa: só é possível testar candidatos com força bruta, e com BCrypt cada teste é lento por causa do custo e do sal por usuário.',
      explanation: 'A resposta precisa marcar três ideias: **reversibilidade** da criptografia (existe caminho de volta à senha original), o problema da **chave** guardada junto com o dado (o atacante leva os dois), e a **irreversibilidade** do hash (só resta testar candidatos, e o BCrypt encarece cada teste com sal e custo).',
    },
    {
      id: 'm6l03e5',
      type: 'mc',
      question: 'Em qual ponto da arquitetura da TaskFlow o hash da senha deve ser gerado?',
      options: [
        'No AuthController, logo antes de repassar os dados ao service',
        'Na entidade User, dentro do construtor que recebe a senha',
        'Na camada de serviço (AuthService), em um único método de registro',
        'No repositório, por meio de um método sobrescrito do JpaRepository',
      ],
      answer: 2,
      explanation:
        'A regra de segurança pertence à camada de serviço: no `AuthService.register`, o `encode` acontece **sempre** e em um só lugar — qualquer rota nova que use o service herda a proteção automaticamente. No controller (alternativa 1) cada endpoint novo teria de lembrar de chamar o hash, e o primeiro esquecimento grava plaintext. Na entidade (alternativa 2) a persistência ficaria acoplada à segurança e os testes precisariam de encoder. No repositório (alternativa 4) não há suporte natural a esse tipo de transformação.',
    },
  ],

  challenge: {
    id: 'm6l03c1',
    title: 'AuthService com registro e login seguros',
    fileName: 'AuthService.java',
    prompt: `Implemente a classe AuthService no package com.javacademy.taskflow.service para ser o portão de credenciais da TaskFlow. Ela recebe no construtor um UserRepository (com a derived query Optional<User> findByEmail(String)) e um PasswordEncoder, injetados pelo container Spring. Requisitos: (1) o método User register(String name, String email, String rawPassword) deve recusar e-mail já cadastrado com uma IllegalArgumentException cuja mensagem contenha "ja cadastrado", gerar o hash com passwordEncoder.encode(rawPassword) exatamente uma vez, criar o User com papel Role.USER e salvá-lo no repositório; (2) o método User login(String email, String rawPassword) deve buscar o usuário por findByEmail e, quando não existir, lançar IllegalArgumentException com a mesma mensagem genérica "Credenciais invalidas"; (3) quando existir, confira a senha apenas com passwordEncoder.matches(rawPassword, user.getPassword()) — proibido equals entre hash e senha ou nova chamada de encode no login; (4) em caso de senha errada, lance a mesma mensagem "Credenciais invalidas" do caso de e-mail inexistente, para não revelar qual e-mail tem conta; (5) a classe deve ser um bean @Service e o encoder não pode ser instanciado dentro dela com new — ele chega pelo construtor.`,
    starterCode: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.Role;
import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(String name, String email, String rawPassword) {
        // verifique e-mail repetido, gere o hash uma unica vez e salve
        return null;
    }

    public User login(String email, String rawPassword) {
        // busque por email, confira com matches e use a mesma mensagem nos dois falhos
        return null;
    }
}`,
    criteria: [
      'O register recusa e-mail duplicado antes de salvar, verificando findByEmail(email).isPresent()',
      'O register chama passwordEncoder.encode(rawPassword) exatamente uma vez e grava o resultado na senha do novo User com Role.USER',
      'O login usa passwordEncoder.matches(rawPassword, user.getPassword()) e nenhuma comparação com equals entre senha e hash',
      'E-mail inexistente e senha errada lançam IllegalArgumentException com a mesma mensagem "Credenciais invalidas"',
      'O login não chama passwordEncoder.encode em nenhum ponto, e a classe não instancia o encoder com new',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução mantém todas as decisões de segurança em dois métodos pequenos. Os pontos que os critérios verificam: a checagem de duplicidade antes do hash, o `encode` uma única vez no registro, o `matches` como única comparação do login e a mensagem idêntica nos dois fracassos.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'AuthService.java',
        code: `package com.javacademy.taskflow.service;

import com.javacademy.taskflow.model.Role;
import com.javacademy.taskflow.model.User;
import com.javacademy.taskflow.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

    private static final String CREDENCIAIS_INVALIDAS = "Credenciais invalidas";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public User register(String name, String email, String rawPassword) {
        if (userRepository.findByEmail(email).isPresent()) {
            throw new IllegalArgumentException("Email ja cadastrado: " + email);
        }
        String hash = passwordEncoder.encode(rawPassword);
        User user = new User(name, email, hash, Role.USER);
        return userRepository.save(user);
    }

    public User login(String email, String rawPassword) {
        User user = userRepository.findByEmail(email)
            .orElseThrow(() -> new IllegalArgumentException(CREDENCIAIS_INVALIDAS));
        if (!passwordEncoder.matches(rawPassword, user.getPassword())) {
            throw new IllegalArgumentException(CREDENCIAIS_INVALIDAS);
        }
        return user;
    }
}`,
      },
      { t: 'p', text: 'Repare na constante `CREDENCIAIS_INVALIDAS`: centralizar a mensagem garante que os dois caminhos de falha falem exatamente o mesmo texto — se um dia você mudar a mensagem, muda nos dois, sem risco de esquecer um. E note a ordem do `register`: a duplicidade é checada **antes** de gerar hash, evitando trabalho inútil quando o e-mail já existe.' },
    ],
  },
}
