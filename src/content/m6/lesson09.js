export default {
  id: 'm6l09',
  moduleId: 'm6',
  number: 9,
  title: 'Boas práticas de segurança em APIs Java',
  durationMinutes: 30,

  objectives: [
    'Montar um checklist de segurança cobrindo transporte, segredos, credenciais, entrada, saída e dependências',
    'Explicar por que segredos ficam em variáveis de ambiente e nunca no repositório',
    'Justificar expiração curta de token, custo do BCrypt e limite de tentativas de login',
    'Aplicar regras de logs e de tratamento de erros que não vazam dados sensíveis',
    'Revisar a evolução da TaskFlow e reconhecer os limites desta formação',
  ],

  prerequisites: [
    'Ter concluído a aula "Controle de acesso: autorização por papel e por dono do recurso"',
    'Ter concluído a aula "Endpoints públicos e privados com estado stateless"',
    'Ter concluído a aula "Bean Validation: validando dados de entrada" do módulo 4',
    'Ter concluído a aula "Tratamento global de exceções com @RestControllerAdvice" do módulo 4',
    'Ter concluído a aula "PasswordEncoder, BCrypt e hash de senhas"',
  ],

  intro: [
    { t: 'p', text: 'Nove aulas atrás a TaskFlow aceitava requisição de qualquer um. Hoje ela valida senha com BCrypt, emite e lê JWT, filtra cada requisição, separa rota pública de rota privada, distingue 401 de 403 e impede que um usuário mexa na tarefa de outro. Falta uma pergunta que nenhum código isolado responde: **a API, como um todo, está fechada nos pontos certos?**' },
    { t: 'p', text: 'Essa pergunta se responde com revisão, não com feeling. Nesta aula você monta um **checklist** com as frentes que um revisor de segurança olha primeiro — transporte, segredos, credenciais, entrada, saída, logs, dependências e menor privilégio — e aplica cada item à TaskFlow, com lembretes de código curtos para o que já foi visto.' },
    { t: 'p', text: 'Também vamos delinear o contrário: **o que esta formação não faz**. Ela não substitui um teste de intrusão, não modela ameaças formalmente e não cobre infraestrutura de rede. Saber o limite do que você sabe é parte da maturidade que separa quem copia receita de quem revisa código de verdade.' },
    { t: 'note', kind: 'tip', title: 'Como usar esta aula', text: 'Trate o checklist da primeira seção como um documento vivo do seu projeto: abra-o a cada release da TaskFlow e marque o que mudou. Nas seções seguintes, cada item ganha o porquê, o como e o lembrete de código correspondente.' },
  ],

  theory: [
    { t: 'h2', text: 'O que a revisão cobre — e o que não cobre' },
    { t: 'p', text: 'Revisão de segurança é a arte de responder "sim" ou "ainda não" para uma lista curta e objetiva. Abaixo está o checklist da TaskFlow, com a situação real de cada frente: ele é o resumo executivo do módulo 6 e o guia que você deve levar para qualquer outro projeto Java.' },
    { t: 'table', headers: ['Frente', 'O que verificar', 'Situação atual da TaskFlow'], rows: [
      ['Transporte', 'TLS/HTTPS em produção, nunca HTTP puro', 'Depende do ambiente de produção, resolvido no módulo 7'],
      ['Segredos', 'Chave do JWT fora do repositório, injetada por variável de ambiente', 'Em ajuste nesta aula'],
      ['Senhas', 'BCrypt com custo adequado e nenhuma senha em texto puro', 'OK desde a aula "PasswordEncoder, BCrypt e hash de senhas"'],
      ['Tokens', 'Expiração curta e estratégia de renovação pensada', 'Expiração curta definida nesta aula'],
      ['Entrada', 'Bean Validation em todo DTO que aceita dados do cliente', 'OK desde a aula "Bean Validation: validando dados de entrada"'],
      ['Saída', 'Respostas de erro sem stack trace e sem detalhe interno', 'OK desde a aula "Tratamento global de exceções com @RestControllerAdvice"'],
      ['Autorização', 'Papel e dono verificados no servidor, nunca no payload', 'OK desde a aula 8 deste módulo'],
      ['CORS', 'Origens explícitas, sem curinga e com cabeçalhos mínimos', 'OK desde a aula 7 deste módulo'],
      ['Dependências', 'Versões atualizadas e sem CVE conhecida', 'Revisar a cada release com o comando da seção de dependências'],
      ['Logs', 'Eventos de segurança registrados; nunca senha, token ou cabeçalho', 'Padrão de logging definido nesta aula'],
    ] },
    { t: 'p', text: 'E o que fica de fora, para ser honesto: esta revisão **não** é um teste de invasão (pentest), não substitui uma modelagem de ameaças formal, não mede resistência a negação de serviço e não audita a rede, o sistema operacional ou a configuração do servidor onde a aplicação vai rodar. É uma revisão de código e de configuração feita por quem construiu o sistema — útil, necessária, mas incompleta sem uma olhada externa.' },

    { t: 'h2', text: 'Transporte, segredos e configuração' },
    { t: 'p', text: 'A primeira frente é o caminho do dado. Um JWT viajando em `Authorization` sobre **HTTP puro** é uma credencial legível por qualquer intermediário de rede: mesmo com assinatura impecável, o token é roubado antes de chegar ao servidor. Em produção a TaskFlow só existe atrás de **HTTPS** — na prática, o TLS é terminado no proxy ou no balanceador e a aplicação recebe a requisição já interna.' },
    { t: 'p', text: 'A segunda frente são os **segredos**. A chave que assina os tokens é o mais precioso deles: quem a obtém emite tokens válidos para qualquer usuário, inclusive administradores. A regra é dura e não admite exceção: segredo nenhum entra no git. O arquivo de configuração declara o **nome** da propriedade, e o **valor** chega por variável de ambiente no momento de subir a aplicação.' },
    {
      t: 'code',
      lang: 'properties',
      caption: 'application.properties',
      code: `# A chave NAO mora aqui: o valor chega por variavel de ambiente
jwt.secret=\${JWT_SECRET}

# Token de acesso curto: 15 minutos (900000 ms)
jwt.expiration=900000

# Renovacao de credencial: 7 dias, para o fluxo de refresh do futuro
jwt.refresh-expiration=604800000

# Producao: sem SQL detalhado e sem DEBUG nos logs
spring.jpa.show-sql=false
logging.level.com.javacademy.taskflow=INFO`,
    },
    { t: 'p', text: 'Leia as linhas-chave. `jwt.secret=${JWT_SECRET}` diz ao Spring para **substituir** o marcador pelo valor da variável `JWT_SECRET` no ambiente: o arquivo versionado contém só o nome da propriedade. `jwt.expiration=900000` fixa a validade em 15 minutos, e `jwt.refresh-expiration=604800000` guarda a ideia de uma credencial de renovação mais longa, assunto da próxima frente. As duas últimas linhas desligam `show-sql` e sobem o nível de log para `INFO`, para que nem SQL detalhado nem mensagens de depuração escapem em produção — ajuste os nomes das propriedades às que o seu `JwtService` lê desde a aula 5.' },
    { t: 'note', kind: 'danger', title: 'Segredo que foi ao git continua comprometido', text: 'Apagar a linha depois não apaga o histórico: quem clonou o repositório já tem a chave. Na dúvida, considere-a vazada, **gire a chave** (gera uma nova e atualiza o ambiente) e trate a correção como incidente, não como commit de limpeza. É por isso que a prevenção custa menos que a remediação.' },

    { t: 'h2', text: 'Credenciais: BCrypt, expiração e limite de tentativas' },
    { t: 'p', text: 'O `BCryptPasswordEncoder` escolhido na aula 3 não é só "guardar hash": o algoritmo é **propositalmente lento**, e o fator de custo (por padrão 10) controla quanto tempo cada verificação leva. Um atacante que consiga a tabela de hashes precisa testar senhas na mesma lentidão — dobrar o custo dobra o tempo dele e não afeta um login legítimo, que acontece uma vez por sessão. Aumente o custo em vez de inventar outro algoritmo; reduza apenas se o hardware não acompanhar.' },
    { t: 'p', text: 'Token é credencial, e credencial roubada precisa expirar. Como a API é **stateless** (aula 7), não existe botão de "deslogar todos": a única revogação natural é o tempo. Daí a intuição de expiração curta: um token de 15 minutos limita a janela de uso de uma credencial vazada, enquanto um token de 30 dias transforma um roubo de dispositivo em acesso permanente. A renovação vem do fluxo de **refresh**: o cliente guarda um token de longa duração só para pedir novos tokens curtos, que é a ideia atrás de `jwt.refresh-expiration` — a implementação completa fica para um projeto seu.' },
    { t: 'p', text: 'Existe ainda o ataque mais barato de todos: adivinhar a senha no endpoint de login. Não adianta ter BCrypt forte se o atacante pode tentar bilhões de senhas de graça. A defesa é simples e barada: limite de tentativas por conta e por IP, com bloqueio ou espera progressiva, e rate limiting na rota de login. Em serviço gerenciado isso vem do gateway ou de um bucket de requisições; na aplicação, uma tabela de tentativas ou um cache com TTL já resolve o essencial.' },
    { t: 'table', headers: ['Ameaça', 'Contramedida', 'Ponto da TaskFlow'], rows: [
      ['Chute de senha no login (força bruta)', 'BCrypt lento + limite de tentativas com bloqueio progressivo', 'Custo do BCrypt definido na aula 3; limite de tentativas a configurar'],
      ['Token roubado (rede, dispositivo, extensão)', 'Expiração curta e renovação com rotação', 'jwt.expiration em minutos nesta aula'],
      ['Reuso de senha vazada em outro site', 'Hash BCrypt e senha forte exigida na entrada', 'Validação de senha na aula 10 do módulo 4'],
      ['Vazamento acidental em log', 'Nunca registrar senha, token ou cabeçalho Authorization', 'Padrão de logging desta aula'],
    ] },

    { t: 'h2', text: 'Entrada e saída: validação, erros e logs' },
    { t: 'p', text: 'Tudo que entra passa por validação: o Bean Validation do módulo 4 é a primeira barreira contra dado malformado, e ele continua valendo agora — um registro com e-mail inválido ou senha de 3 caracteres é rejeitado **antes** de qualquer hash ou persistência. Repare no DTO que o `@Valid` do controller liga a anotação ao corpo da requisição:' },
    {
      t: 'code',
      lang: 'java',
      caption: 'RegisterRequest.java e AuthController.java (fragmento: validação na fronteira)',
      code: `public record RegisterRequest(
    @NotBlank @Size(max = 80) String name,
    @Email @NotBlank String email,
    @NotBlank @Size(min = 8, max = 72) String password
) {
}

@PostMapping("/api/auth/register")
public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest request) {
    return ResponseEntity.status(HttpStatus.CREATED)
        .body(authService.register(request));
}`,
    },
    { t: 'p', text: 'A anotação `@NotBlank` na linha `@NotBlank @Size(min = 8, max = 72) String password` impede senha vazia e impõe limite máximo (bcrypt aceita até 72 bytes; valores maiores são truncados silenciosamente, e o `@Size` torna isso explícito). Na saída, o mesmo rigor vale para **erros**: o `@RestControllerAdvice` do módulo 4 devolve JSON com status e mensagem objetiva, e a pilha de exceções fica no log do servidor. Devolver `NullPointerException: linha 42 do TaskService` para o cliente é entregar mapa da aplicação para um atacante.' },
    { t: 'p', text: 'Sobre logs, a régua é dupla: **registre o que ajuda a auditar, nunca registre o que autentica**. Falha de login, tentativa bloqueada, criação de conta e exclusão de tarefa são eventos que você quer descobrir numa investigação; senha, token e cabeçalho `Authorization` são o que você jamais quer ver em arquivo.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'AuthService.java (fragmento: log de evento de segurança)',
      code: `private static final Logger log = LoggerFactory.getLogger(AuthService.class);

public Optional<User> authenticate(String email, String password) {
    Optional<User> user = userRepository.findByEmail(email);

    if (user.isEmpty() || !passwordEncoder.matches(password, user.get().getPassword())) {
        log.warn("Falha de login para o e-mail {}", email);
        return Optional.empty();
    }

    log.info("Login realizado com sucesso para o e-mail {}", email);
    return user;
}`,
    },
    { t: 'p', text: 'Observe o que **não** aparece: a variável `password` nunca entra na chamada de `log`, nem o token gerado depois do login. A mensagem `Falha de login para o e-mail {}` usa o marcador `{}` do SLF4J em vez de concatenação, o que evita montar a string quando o nível está desativado. Se a sua política de privacidade for rígida com dados pessoais, troque o e-mail por um identificador estável — o ponto é que a decisão é consciente, não acidental.' },
    { t: 'note', kind: 'warn', title: 'Nível DEBUG em produção é porta aberta', text: 'Deixar `logging.level.org.springframework.security=DEBUG` ou `spring.jpa.show-sql=true` em produção costuma vazar cabeçalhos, valores de propriedades e estrutura de tabelas nos logs. Depuração se faz em ambiente de desenvolvimento, com dados de mentira.' },

    { t: 'h2', text: 'Menor privilégio, dependências e cabeçalhos' },
    { t: 'p', text: '**Menor privilégio** é o princípio que vale para tudo o que é credencial: o usuário do banco usado pela TaskFlow deve ter permissão apenas nas tabelas da aplicação, sem `DROP`, sem acesso a bancos alheios e com senha própria — se o XML de conexão vazar, o estrago fica contido. O mesmo vale para o papel `USER` da aula 8: permissão mínima para a tarefa em mãos, elevação a `ADMIN` só quando necessário.' },
    { t: 'p', text: 'Dependências são a frente que ninguém olha até o incidente. Bibliotecas como Spring Security e jjwt recebem correções de vulnerabilidade; rodar versões antigas é ter um furo conhecido por todos menos por você. O OWASP publica o **Top 10**, a lista dos dez riscos mais críticos em aplicações web (injeção, falha de controle de acesso, componentes com vulnerabilidade e assim por diante), e a **ASVS**, um checklist de verificação muito mais detalhado — vale conhecer os dois nomes para saber onde procurar critério.' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — duas checagens de dependência antes do release',
      code: `# lista dependencias com versao mais recente disponivel
./mvnw versions:display-dependency-updates

# mostra quem fornece os pacotes de seguranca no classpath
./mvnw dependency:tree -Dincludes=org.springframework.security`,
    },
    { t: 'p', text: 'O primeiro comando aponta artefatos desatualizados — compare sempre com o `spring-boot-starter-parent` 4.1.2, que já alinha as versões principais; atualize de forma consciente, lendo o changelog, e não no automático. O segundo mostra a árvore de dependências do Spring Security, útil para confirmar que jjwt e as bibliotecas de segurança estão presentes e em versão única, sem duplicatas conflitantes. Quanto aos **cabeçalhos de resposta**, vale travar o básico: `X-Content-Type-Options: nosniff` impede o navegador reinterpretar o tipo do conteúdo, `Strict-Transport-Security` força HTTPS em navegadores já conectados e a resposta não precisa revelar a versão do servidor. E o CORS continua com a lista curta de origens da aula 7 — curinga em produção é falha, não atalho.' },

    { t: 'h2', text: 'A TaskFlow antes e depois' },
    { t: 'p', text: 'Vale o exercício de visão: cada aula deste curso fechou uma brecha específica. A tabela recompõe a evolução, e é ela que você deve conseguir narrar numa entrevista ou num pull request — segurança se explica por decisões, não por anotações.' },
    { t: 'table', headers: ['Quando', 'O que entrou', 'O que passou a valer'], rows: [
      ['Aula 10 do módulo 4', 'Bean Validation nos DTOs', 'Entrada malformada rejeitada antes da regra de negócio'],
      ['Aula 11 do módulo 4', 'Tratamento global de exceções', 'Erros em JSON, status corretos e sem stack trace na resposta'],
      ['Módulo 5', 'JPA com transações no PostgreSQL', 'Dados consistentes e consultas parametrizadas contra injeção de SQL'],
      ['Aula 2 do módulo 6', 'SecurityFilterChain com regras declaradas', 'Cada rota com política explícita de acesso'],
      ['Aula 3 do módulo 6', 'BCrypt pelo PasswordEncoder', 'Senha guardada como hash irreversível e lento de testar'],
      ['Aula 5 do módulo 6', 'JwtService com chave assinada', 'Credencial de curta duração que o servidor consegue verificar'],
      ['Aula 6 do módulo 6', 'JwtAuthenticationFilter', 'Token lido em um ponto único, antes de qualquer controller'],
      ['Aula 7 do módulo 6', 'Estado stateless e entry point', '401 claro, sem sessão em memória e API escalável'],
      ['Aula 8 do módulo 6', 'Owner na Task e checagem no service', 'Usuário comum não lê, edita nem apaga tarefa alheia'],
    ] },
    { t: 'note', kind: 'tip', title: 'A frase que resume o módulo', text: 'A TaskFlow deixou de ser uma API aberta com senha no banco e passou a ser uma API que prova identidade por token assinado, prova permissão por papel e propriedade, e fala o mínimo possível sobre si mesma quando algo dá errado.' },
  ],

  commonMistakes: [
    { title: 'Commitar a chave do JWT no application.properties', text: 'É o erro mais comum e o mais caro: o histórico do git guarda o valor para sempre, mesmo depois de apagar a linha, e qualquer pessoa com acesso ao repositório passa a emitir tokens válidos. Mantenha apenas o marcador de propriedade no arquivo e injete o valor por **variável de ambiente** — e se o segredo já foi commitado, gire a chave, não apenas o arquivo.' },
    { title: 'Registrar senha, token ou cabeçalho Authorization nos logs', text: 'Um `log.info("token: " + token)` ou um dump do corpo da requisição transforma o arquivo de log no lugar mais procurado do servidor: quem lê logs costuma ter menos controle do que quem lê o banco. Registre **eventos** (falha de login, conta criada) com identificadores seguros, e jamais o material que autentica.' },
    { title: 'Devolver stack trace na resposta de erro', text: 'Expor `NullPointerException` com linha e pacote diz ao atacante quais classes existem, qual versão roda e onde ele pode mirar. Trate a exceção no `@RestControllerAdvice`, responda status e mensagem objetiva e guarde a pilha no log do servidor — é o combinado desde o módulo 4.' },
    { title: 'Achar que token assinado elimina a necessidade de HTTPS', text: 'A assinatura garante que o token não foi alterado; ela não impede que ele seja **copiado** em trânsito. Sem TLS, um atacante na mesma rede captura o cabeçalho `Authorization` e o usa até expirar — e com expiração longa, o estrago é maior. Assinatura e transporte protegem coisas diferentes e os dois são obrigatórios.' },
    { title: 'Tratar o checklist como tarefa única do projeto', text: 'Marcar tudo verde hoje não vale nada se a próxima release abrir CORS com curinga, adicionar um endpoint sem regra ou atualizar uma dependência com CVE. Revisão de segurança é rotina de release: revista o checklist a cada mudança relevante na cadeia de filtros, nos endpoints ou nas dependências.' },
  ],

  bestPractices: [
    { title: 'Mantenha o checklist como documento vivo do projeto', text: 'Adapte a tabela da primeira seção ao seu repositório e revise a cada release. Um checklist que ninguém relê vira decoração; um que é aberto antes de cada deploy transforma segurança em rotina verificável, com responsável e data.' },
    { title: 'Segredos por variável de ambiente, com valor documentado apenas no gestor de segredos', text: 'No repositório fica o **nome** da propriedade; o valor é definido no ambiente e, quando precisar ser compartilhado, vai para um gestor de segredos (ou para o cofre da equipe), nunca para planilha ou chat. Assim você consegue rotacionar sem tocar no código — e isso acontecerá.' },
    { title: 'Combine expiração curta com renovação previsível', text: 'Token curto sem refresh força o usuário a logar de novo a cada 15 minutos; refresh longo sem rotação mantém a credencial frágil viva. Pense nos dois juntos: acesso de minutos, renovação de dias e troca de credencial ao detectar uso suspeito.' },
    { title: 'Registre eventos de segurança, não dados sensíveis', text: 'Defina uma lista curta de eventos auditáveis (login com falha, login ok, conta criada, tarefa excluída) e registre-os com nível apropriado. Ao lado, escreva no time a proibição explícita de logar senha, token e cabeçalho: regra que está no código de conduta sobrevive mais que a regra que está na memória de alguém.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Segurança de API se revisa com **checklist**: transporte, segredos, credenciais, entrada, saída, logs, CORS, dependências e menor privilégio.',
      'Em produção o caminho é **HTTPS**; assinatura de token não substitui transporte criptografado.',
      'A chave do JWT vive em **variável de ambiente**, nunca no git — se foi commitada, gire a chave.',
      'Expiração curta limita o estrago de um token roubado, e o refresh é a ideia de renovar sem logar de novo.',
      'BCrypt é lento de propósito: o fator de custo torna a força bruta cara, e limite de tentativas fecha o login.',
      'Validação entra com `@Valid` na fronteira; erros saem como JSON sem stack trace, com a pilha no log.',
      'Log registra eventos de segurança (falha de login, conta criada) e nunca senha, token ou cabeçalho `Authorization`.',
      'Dependências atualizadas e critérios do OWASP Top 10 e da ASVS dão nome ao que falta aprender.',
    ] },
    { t: 'note', kind: 'info', title: 'Fim do módulo 6', text: 'Você completou o arco da segurança na TaskFlow: da autenticação ao controle de acesso por papel e por dono, com revisão final. No módulo 7 a API vai para contêiner, com as variáveis de ambiente do Docker aplicando de vez o que você aprendeu sobre segredos — e a revisão da arquitetura completa do projeto.' },
  ],

  exercises: [
    {
      id: 'm6l09e1',
      type: 'mc',
      question: 'Onde a chave que assina os tokens JWT da TaskFlow deve ser mantida?',
      options: [
        'Em uma constante fixa no JwtService, versionada no git junto com o código',
        'Em uma variável de ambiente injetada na configuração, fora do repositório',
        'Em um comentário do application.properties para o time saber o valor',
        'No banco de dados, na tabela de configurações da aplicação',
      ],
      answer: 1,
      explanation: 'Segredo no git é segredo público para quem tem (ou roubar) acesso ao repositório, e o histórico guarda o valor mesmo depois de apagar a linha — por isso a chave vem de **variável de ambiente**, ficando no arquivo apenas o marcador `jwt.secret=${JWT_SECRET}`. Constante em código tem o mesmo problema, comentário divulga o valor para qualquer leitor e guardar no banco cria dependência circular (é preciso conhecer o segredo para ler o segredo) e ainda o expõe em backups.',
    },
    {
      id: 'm6l09e2',
      type: 'tf',
      question: 'Para facilitar o suporte, é aceitável registrar o cabeçalho Authorization completo em nível DEBUG quando o usuário reclama de erro de token.',
      answer: false,
      explanation: 'O cabeçalho `Authorization: Bearer <token>` **é** a credencial: registrá-lo em log entrega a qualquer pessoa com acesso aos arquivos um token válido até a expiração, e arquivos de log costumam circular em ferramentas de monitoramento com muito mais gente do que o cofre de segredos. O caminho correto é registrar o **evento** (token expirado, assinatura inválida) sem o valor do token, e pedir ao usuário o e-mail ou o id da requisição para correlacionar.',
    },
    {
      id: 'm6l09e3',
      type: 'code',
      question: 'Este trecho foi para produção. Quais problemas ele apresenta?',
      code: `logger.info("login de " + email + " com senha " + senha);
logger.error("falha", exception);
jwt.secret=chave-secreta-123456`,
      lang: 'java',
      options: [
        'Vazamento de credencial em log, exposição de pilha de exceção em excesso e segredo fixado no código',
        'Apenas o uso de concatenação em vez do marcador {} do SLF4J',
        'Nada: registrar senha em DEBUG é aceitável em produção',
        'Somente o segredo no arquivo, pois logs de erro são sempre permitidos',
      ],
      answer: 0,
      explanation: 'A primeira linha imprime a **senha** em texto puro no log — falha grave por si só. A segunda registra a exceção inteira, o que costuma levar a pilha de stack trace a aparecer em contextos desnecessários (o tratamento em JSON sem pilha é o combinado desde o módulo 4). A terceira fixa o segredo do JWT no arquivo versionado, violando a regra de variável de ambiente. A alternativa 2 só aponta um detalhe de estilo, e as 3 e 4 negam falhas reais.',
    },
    {
      id: 'm6l09e4',
      type: 'short',
      question: 'Por que o token da TaskFlow deve expirar em minutos e não em dias, mesmo que a assinatura esteja criptograficamente correta?',
      keywords: [
        ['roub', 'vaz', 'janela', 'expir', 'curt'],
        ['tempo', 'validade', 'uso', 'revog', 'estado'],
      ],
      answerText: 'Porque a assinatura garante integridade, não confidencialidade: se o token for copiado, ele vale até expirar, e uma validade curta reduz a janela de uso da credencial roubada, já que em API stateless não existe revogação imediata.',
      explanation: 'Um JWT válido é **autossuficiente**: quem o possui usa os direitos dele, e a política `STATELESS` não guarda estado que permita cancelá-lo antes do prazo. Por isso a única alavanca de contenção é o tempo de validade: com 15 minutos, a janela de abuso é pequena; com 30 dias, um roubo de dispositivo vira acesso prolongado. A renovação por refresh resolve o desconforto de trocar a credencial com frequência.',
    },
    {
      id: 'm6l09e5',
      type: 'mc',
      question: 'Qual configuração do usuário do banco usada pela TaskFlow segue melhor o princípio do menor privilégio?',
      options: [
        'Usuário postgres com senha padrão e permissão total no cluster inteiro',
        'Usuário da aplicação com SELECT, INSERT, UPDATE e DELETE apenas nas tabelas da TaskFlow',
        'Usuário da aplicação compartilhado com o time de BI para facilitar relatórios',
        'Usuário root do servidor de banco usado pela aplicação em produção',
      ],
      answer: 1,
      explanation: 'Menor privilégio é dar **exatamente** o que a aplicação usa: acesso de CRUD apenas nas tabelas próprias, sem DDL nem visão de outros bancos. Assim, se a configuração de conexão vazar, o estrago fica contido nas tabelas da TaskFlow. Usuário com poder total no cluster amplia qualquer falha para o banco inteiro; compartilhar credencial com outra equipe quebra rastreio e auditoria; usuário root é inadmissível em produção.',
    },
  ],

  challenge: {
    id: 'm6l09c1',
    title: 'Revisão do arquivo de configuração',
    fileName: 'application.properties',
    prompt: 'Você recebeu para revisão o application.properties de uma TaskFlow prestes a ir para produção. Ele está com o valor da chave do JWT fixado no arquivo, expiração de token de 30 dias, SQL detalhado ativo, nível DEBUG no pacote de segurança e a origem do front liberada com curinga. Reescreva o arquivo aplicando as práticas da aula: o segredo deve sair do versionamento e chegar por variável de ambiente, a expiração deve ser curta (minutos), produção não pode mostrar SQL nem DEBUG de segurança, e o CORS deve listar apenas a origem real do front. Mantenha comentários curtos em português justificando cada mudança, e ao final explique, em três linhas, o que aconteceria com o arquivo se ele fosse versionado com o segredo dentro.',
    starterCode: `# Revisar: esta configuracao vai para producao
jwt.secret=chave-secreta-123456
jwt.expiration=2592000000

spring.jpa.show-sql=true
logging.level.org.springframework.security=DEBUG

app.cors.allowed-origins=*
app.cors.allow-credentials=true`,
    criteria: [
      'A propriedade de segredo não contém valor literal e usa o marcador de variável de ambiente',
      'A expiração do token foi reduzida para um valor em minutos, muito abaixo de 30 dias',
      'spring.jpa.show-sql está desativado (false) para a configuração de produção',
      'O nível DEBUG do pacote de segurança foi removido ou elevado para INFO ou WARN',
      'A origem do CORS deixa de ser curinga e passa a apontar para o domínio real do front',
      'Cada mudança relevante tem comentário curto justificando o porquê da revisão',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, a versão revisada. Note que cada linha corresponde a uma frente do checklist: segredo, expiração, vazamento por SQL e log, e CORS. O valor do segredo **não** aparece aqui de propósito — ele será definido no ambiente, e é esse o ponto da revisão.' },
      {
        t: 'code',
        lang: 'properties',
        caption: 'application.properties',
        code: `# Segredo fora do repositorio: o valor vem do ambiente
jwt.secret=\${JWT_SECRET}

# Acesso curto: 15 minutos limita o uso de um token roubado
jwt.expiration=900000

# Producao sem SQL detalhado
spring.jpa.show-sql=false

# Auditoria sem vazar detalhes internos dos pacotes de seguranca
logging.level.org.springframework.security=INFO
logging.level.com.javacademy.taskflow=INFO

# Apenas a origem real do front, com credenciais permitidas
app.cors.allowed-origins=http://localhost:5173
app.cors.allow-credentials=true`,
      },
      { t: 'p', text: 'A segunda parte é operacional: o valor do segredo precisa existir no ambiente antes de subir a aplicação. No seu terminal de desenvolvimento, defina a variável antes de rodar o projeto:' },
      {
        t: 'code',
        lang: 'bash',
        caption: 'Terminal — definindo o segredo por variável de ambiente',
        code: `# Linux ou macOS
export JWT_SECRET="valor-gerado-por-voce"
./mvnw spring-boot:run

# Windows (PowerShell)
$env:JWT_SECRET = "valor-gerado-por-voce"
./mvnw spring-boot:run`,
      },
      { t: 'p', text: 'Se a aplicação subir sem a variável definida, o `${JWT_SECRET}` fica sem substituição e a configuração falha cedo — comportamento desejável: **erro na inicialização é melhor que servidor rodando com segredo fraco ou ausente**. No módulo 7, esse mesmo valor passará a ser injetado pelo orçamento de variáveis de ambiente do ambiente de produção, sem alterar este arquivo.' },
    ],
  },
};
