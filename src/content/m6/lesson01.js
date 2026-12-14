export default {
  id: 'm6l01',
  moduleId: 'm6',
  number: 1,
  title: 'Fundamentos de segurança: authentication e authorization',
  durationMinutes: 32,

  objectives: [
    'Diferenciar autenticação de autorização usando a TaskFlow como exemplo',
    'Relacionar os pilares da tríade CIA com decisões práticas de uma API',
    'Identificar os ataques mais comuns a uma API REST e as defesas correspondentes',
    'Distinguir corretamente os códigos HTTP 401 e 403',
    'Comparar o modelo de sessão com cookie e o modelo de token (JWT)',
  ],

  prerequisites: [
    'Ter concluído a aula "Métodos HTTP, códigos de status e JSON"',
    'Ter concluído a aula "Controllers e mapeamento de endpoints"',
    'Ter concluído a aula "Persistindo a TaskFlow: evoluindo a API para o PostgreSQL"',
    'Ter concluído o módulo 3, inclusive exceções e testes automatizados com JUnit',
  ],

  intro: [
    { t: 'p', text: 'Sua TaskFlow já lista, cria, edita e exclui tarefas no PostgreSQL. Agora um detalhe desconfortável: qualquer pessoa que descubra a URL da API faz o mesmo. Não existe a noção de "quem é você" nem de "o que você pode fazer" — e é exatamente isso que este módulo adiciona.' },
    { t: 'p', text: 'Segurança não é um botão que se liga no fim do projeto. É um conjunto de decisões: o que proteger, contra quem e com qual custo. Antes da primeira linha de configuração do Spring Security, você precisa do vocabulário certo — autenticação, autorização, ataques comuns, modelos de identificação e códigos HTTP de recusa. Sem ele, as próximas aulas viram receitas copiadas sem entender.' },
    { t: 'p', text: 'Nesta aula você vai separar autenticação de autorização com a própria TaskFlow como exemplo, percorrer os pilares CIA e os ataques que uma API REST enfrenta (incluindo SQL injection, que você já viu no módulo 5), comparar o modelo de cookie de sessão com o modelo de token e dominar a diferença entre 401 e 403. O mapa das oito aulas seguintes fecha o capítulo conceitual.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Guarde as três tabelas: ataques por defesas, sessão por token e 401 por 403. Elas voltam nos exercícios e sustentam cada decisão de configuração das próximas aulas. Nada aqui precisa ser compilado — este é o capítulo de mapa do módulo.' },
  ],

  theory: [
    { t: 'h2', text: 'Autenticação e autorização: duas perguntas diferentes' },
    { t: 'p', text: 'Toda requisição protegida levanta duas perguntas, e elas acontecem em ordem. Primeiro: **quem é você?** — essa é a autenticação, feita no login, quando você prova a identidade com email e senha (ou com um token). Depois: **o que você pode fazer?** — essa é a autorização, que decide se a identidade autenticada pode executar aquela ação naquele recurso. Na TaskFlow: o login confirma que você é `ana@exemplo.com`; a regra de autorização decide se a Ana pode excluir a tarefa de número 42, que pertence a outra pessoa.' },
    { t: 'table', headers: ['Pergunta', 'Autenticação', 'Autorização'], rows: [
      ['O que responde', 'Quem é você?', 'O que você pode fazer?'],
      ['Na TaskFlow', 'O login confirma que a requisição veio de ana@exemplo.com', 'A regra decide se a Ana pode excluir a tarefa 42'],
      ['Quando falha', 'Resposta HTTP 401 Unauthorized', 'Resposta HTTP 403 Forbidden'],
      ['Do que depende', 'Credenciais: senha, token, certificado', 'Papel (Role) e propriedade do recurso'],
    ] },
    { t: 'code', lang: 'java', caption: 'ControleDeAcesso.java', code: `public class ControleDeAcesso {

    // Pergunta 1 (autenticacao): a identidade foi provada?
    public boolean estaAutenticado(String usuario) {
        return usuario != null && !usuario.isBlank();
    }

    // Pergunta 2 (autorizacao): este usuario pode excluir esta tarefa?
    public boolean podeExcluir(String usuario, String donoDaTarefa, String papel) {
        boolean eDono = usuario.equals(donoDaTarefa);
        boolean eAdmin = "ADMIN".equals(papel);
        return eDono || eAdmin;
    }
}` },
    { t: 'p', text: 'Repare na separação dos métodos. `estaAutenticado` só pergunta se há um usuário identificado — quando devolve `false`, a resposta certa é **401**. Já `podeExcluir` só é chamado depois da identidade estabelecida: se devolver `false`, a resposta é **403**. A condição `eDono || eAdmin` materializa a regra de autorização mais comum do projeto: **ou você é o dono da tarefa, ou você tem o papel ADMIN**. Essa lógica, escrita em Java puro, é testável com JUnit antes de existir qualquer filtro do Spring — e você vai testá-la de novo na aula 8, quando a regra entrar de verdade no fluxo da API.' },

    { t: 'h2', text: 'CIA: os três pilares que sustentam tudo' },
    { t: 'ul', items: [
      '**Confidencialidade**: só quem tem direito vê o dado. Na TaskFlow, senhas em hash e tarefas visíveis apenas ao dono e aos admins protegem a confidencialidade.',
      '**Integridade**: o dado não muda de forma indevida. A assinatura do JWT (aulas 4 e 5) garante que ninguém alterou o papel de um usuário pelo caminho.',
      '**Disponibilidade**: o sistema responde quando precisa. Limite de tentativas no login segura a força bruta, que senão derruba o serviço com flood de requisições.',
    ] },
    { t: 'p', text: 'A sigla CIA não é burocracia de certificação: é a pergunta rápida para avaliar qualquer decisão. Quando você desabilita o CSRF, pergunta o que se ganha e o que se perde em cada um dos três pilares. Quando escolhe a duração do token, está pesando disponibilidade (usuário não quer logar toda hora) contra confidencialidade (token roubado vale por quanto tempo?).' },

    { t: 'h2', text: 'Os ataques mais comuns a uma API REST' },
    { t: 'p', text: 'O ataque mais clássico contra APIs de dados é a **SQL injection**: o atacante insere comandos SQL dentro de um campo de texto, e a aplicação concatena esse texto direto na consulta. No módulo 5 você viu a defesa — consultas com parâmetros, em que o valor nunca vira comando. Vale recordar o contraste lado a lado:' },
    { t: 'code', lang: 'sql', caption: 'Injeção de SQL versus consulta parametrizada', code: `-- INSEGURO: a entrada do usuario vira parte do comando SQL
SELECT * FROM tasks WHERE title = 'relatorio'; DROP TABLE tasks; --';

-- SEGURO: o valor entra como parametro, separado do comando
SELECT * FROM tasks WHERE title = ?;` },
    { t: 'p', text: 'Na primeira linha, o aspa digitada pelo atacante **fecha o literal** e o resto (`DROP TABLE tasks`) passa a ser interpretado como comando pelo banco. Na segunda, o `?` mantém dados e comando em camadas separadas: o banco prepara o comando primeiro e só depois recebe o valor — derivadas do Spring Data (`findByEmail`) e `PreparedStatement` produzem exatamente esse efeito. Nenhuma entrada do usuário, por mais inocente que pareça, deve ser concatenada em SQL.' },
    { t: 'table', headers: ['Ataque', 'Como funciona', 'Defesa na TaskFlow'], rows: [
      ['SQL injection', 'Comandos escondidos em campos de texto que vão para o banco', 'Consultas parametrizadas e derived queries do Spring Data (módulo 5)'],
      ['XSS', 'Scripts injetados em páginas que outros usuários abrem', 'API responde JSON, não HTML renderizado; nunca devolva entrada do usuário como saída confiável'],
      ['CSRF', 'Site malicioso faz o navegador enviar requisições com o cookie da vítima', 'API stateless em JSON não depende de cookie; ainda assim use HTTPS e CORS restrito'],
      ['Força bruta', 'Milhares de tentativas de senha por segundo até acertar', 'Limite de tentativas por conta e por IP, com bloqueio temporário'],
      ['Credential stuffing', 'Senhas vazadas em outros sites testadas em massa aqui', 'Hash BCrypt das senhas, 2FA e aviso ao usuário em tentativas suspeitas'],
    ] },
    { t: 'p', text: 'Repare que nenhum item da coluna de defesas depende de uma única ferramenta mágica. XSS e CSRF têm tratamentos próprios porque a API devolve JSON em vez de páginas — o cenário de XSS quase desaparece, mas o de CSRF só fica confortável porque **não guardamos estado em cookie**. Atenção ao detalhe: se um dia você acrescentar autenticação por cookie na TaskFlow, o CSRF volta a ser assunto. E força bruta e credential stuffing são endereçados pelo que veremos na aula 3: senha nunca em texto plano, sempre em hash.' },

    { t: 'h2', text: 'Sessão com cookie x token: como o cliente prova quem é' },
    { t: 'p', text: 'Depois do login, o servidor precisa reconhecer a identidade nas próximas requisições. Existem dois modelos para isso, e a escolha deles define a arquitetura da autenticação. No **modelo de sessão com cookie**, o servidor guarda o estado de cada usuário numa sessão e devolve um `JSESSIONID` no cookie; o navegador reenvia o cookie sozinho em cada pedido. No **modelo de token**, o servidor não guarda nada por usuário: ele emite um token assinado no login e o cliente o reenvia explicitamente em cada requisição.' },
    { t: 'table', headers: ['Aspecto', 'Cookie de sessão', 'Token (JWT)'], rows: [
      ['Onde fica o estado do usuário', 'No servidor (tabela ou cache de sessões)', 'Dentro do próprio token, assinado'],
      ['Como viaja', 'Cookie anexado automaticamente pelo navegador', 'Cabeçalho Authorization enviado por código'],
      ['Escalatura entre instâncias', 'Exige sessão compartilhada (ou sticky session)', 'Qualquer instância valida o token com a mesma chave'],
      ['Revogação', 'É só apagar a sessão no servidor', 'Vale até expirar (a menos que haja lista de bloqueio)'],
      ['Uso típico', 'Aplicação web com páginas e formulários', 'API REST consumida por web, mobile e terceiros'],
    ] },
    { t: 'code', lang: 'bash', caption: 'Terminal: os dois modelos lado a lado', code: `# Modelo de sessao: o servidor guarda o estado e devolve um cookie
curl -i -X POST http://localhost:8080/api/auth/login -d "email=ana@exemplo.com&senha=123456"

# Modelo de token: o cliente envia o JWT em todo pedido
curl -i http://localhost:8080/api/tasks -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iIn0.assinatura-demo"` },
    { t: 'p', text: 'No primeiro comando, a resposta traria um `Set-Cookie` e o cliente passaria a reenviá-lo automaticamente. No segundo, nada fica guardado do lado do servidor: o cliente carrega o token na mão, no cabeçalho `Authorization`, e o servidor o valida a cada requisição. É esse modelo que encaixa na TaskFlow, porque a API é **stateless** — qualquer instância (e no módulo 7 serão várias, em contêineres) responde a mesma pergunta lendo o token e a chave, sem consultar uma tabela de sessões.' },

    { t: 'h2', text: '401 ou 403? A distinção que mais confunde' },
    { t: 'code', lang: 'plaintext', caption: 'Respostas HTTP de recusa', code: `HTTP/1.1 401 Unauthorized
WWW-Authenticate: Bearer realm="taskflow"

{"erro":"Informe suas credenciais"}

HTTP/1.1 403 Forbidden

{"erro":"Autenticado, mas sem permissao para excluir esta tarefa"}` },
    { t: 'p', text: 'O **401** diz "não sei quem você é": falta autenticação ou ela expirou, e a resposta sugere ao cliente obter credenciais novas (fazer login de novo). O **403** diz "sei quem você é e mesmo assim você não pode": a identidade está estabelecida, mas a autorização negou. A consequência prática é direta: diante de um 401, o cliente deve tentar autenticar; diante de um 403, repetir a mesma requisição com as mesmas credenciais não adianta — ou muda de papel, ou pede permissão, ou desiste. Trocar um pelo outro é um bug de design que faz clientes entrar em loops de login.' },

    { t: 'h2', text: 'Segurança em camadas e o mapa deste módulo' },
    { t: 'p', text: 'Nenhuma técnica isolada protege um sistema inteiro: HTTPS sem hash de senha vaza no primeiro dump de banco; hash perfeito sem regra de autorização deixa qualquer usuário excluir tarefas alheias. Por isso segurança se projeta **em camadas** — transporte, identidade, autorização, armazenamento e monitoramento — e por isso este módulo é uma sequência, não uma aula única. Este é o mapa:' },
    { t: 'ol', items: [
      'Aula 2: adicionar o Spring Security e declarar a cadeia de filtros com `SecurityFilterChain`.',
      'Aula 3: guardar senhas como hash BCrypt com `PasswordEncoder`, nunca em texto plano.',
      'Aula 4: entender a estrutura de um JWT — header, payload (claims) e signature.',
      'Aula 5: gerar e validar tokens na prática com a biblioteca jjwt 0.12.6.',
      'Aula 6: ler o token em um filtro `OncePerRequestFilter` antes de chegar ao controller.',
      'Aula 7: separar endpoints públicos (login e registro) dos privados, em estado stateless.',
      'Aula 8: controlar acesso por papel (ADMIN/USER) e por dono da tarefa.',
      'Aula 9: fechar com boas práticas de segurança em APIs Java.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você adiciona o spring-boot-starter-security na TaskFlow e descobre o que acontece quando a proteção liga sozinha — antes de escrever a primeira linha da sua própria configuração.' },
  ],

  commonMistakes: [
    {
      title: 'Tratar 401 e 403 como sinônimos',
      text: 'São recusas diferentes: 401 significa "não sei quem você é" e exige novas credenciais; 403 significa "sei quem você é e mesmo assim não pode". Devolver 401 quando o problema é permissão coloca o cliente em um loop de login sem saída, e o usuário nunca entende o que falta.',
    },
    {
      title: 'Confundir autenticação com autorização na conversa com a equipe',
      text: 'Se você diz "precisamos autorizar o usuário" quando quer dizer autenticar, o time implementa a regra errada. Use os termos com rigor: autenticação prova identidade (login, token); autorização decide acesso (papel ADMIN, dono da tarefa). A separação vale até no nome dos métodos e das exceções.',
    },
    {
      title: 'Achar que HTTPS por si só protege a aplicação',
      text: 'O HTTPS protege o dado em trânsito, mas não impede um usuário logado de acessar tarefas de outro, não segura a força bruta contra o endpoint de login e não substitui hash de senha. Segurança é camada: transporte, identidade, permissão e armazenamento precisam ser tratados juntos.',
    },
    {
      title: 'Pensar que API JSON em estado stateless está isenta de cuidados',
      text: 'Sem cookie, o ataque CSRF clássico fica difícil — mas o token vaza em logs, em URLs mal configuradas e em extensões de navegador. Continue usando HTTPS em tudo, restrinja o CORS ao domínio da aplicação web e nunca aceite o token como parâmetro de URL.',
    },
  ],

  bestPractices: [
    {
      title: 'Devolver 401 e 403 com precisão em todos os endpoints',
      text: 'Padronize: 401 quando a identidade não foi estabelecida ou expirou, 403 quando a identidade existe e a permissão nega. Documente isso na API e mantenha o corpo da resposta explicando o motivo em texto claro para quem consome o serviço.',
    },
    {
      title: 'Defenda o banco com consultas parametrizadas desde o primeiro acesso',
      text: 'Nunca concatene entrada do usuário em SQL. Derived queries do Spring Data (`findByEmail`), JPQL com parâmetros e `PreparedStatement` já resolvem a injeção — é a mesma defesa que você viu no módulo 5, aplicada sem exceção em toda consulta nova.',
    },
    {
      title: 'Projete a segurança em camadas, uma por vez',
      text: 'Trate transporte (HTTPS), identidade (autenticação), permissão (autorização) e armazenamento (hash de senha) como frentes separadas, cada uma com sua verificação. Assim nenhuma decisão acha que uma ferramenta sozinha resolve tudo, e cada camada pode ser testada isoladamente.',
    },
    {
      title: 'Escreva regras de acesso como código Java testável',
      text: 'A lógica "dono ou ADMIN" do exemplo desta aula é um método puro, sem Spring: dá para cobrir com JUnit no módulo 3 antes de qualquer filtro. Regras assim ganham testes, revisão de código e sobrevivem a refatorações na camada web.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**Autenticação** responde "quem é você?" e falha com **401**; **autorização** responde "o que você pode fazer?" e falha com **403**.',
      'A tríade **CIA** — confidencialidade, integridade e disponibilidade — é a régua para avaliar qualquer decisão de segurança.',
      '**SQL injection** morre com consultas parametrizadas; derived queries e `PreparedStatement` do módulo 5 já são a defesa certa.',
      'XSS, força bruta e **credential stuffing** têm defesas próprias: resposta em JSON, limite de tentativas e senha em hash.',
      'APIs JSON **stateless** ficam menos expostas a CSRF porque não dependem de cookie — mas continuam exigindo HTTPS e CORS restrito.',
      'O modelo de **token (JWT)** encaixa em REST porque o servidor não guarda estado por usuário e qualquer instância valida o token.',
      '**401 pede credenciais novas; 403 nega mesmo com identidade estabelecida** — trocar um pelo outro coloca o cliente em loop.',
      'As próximas aulas constroem a defesa em camadas: `SecurityFilterChain` (aula 2), BCrypt (aula 3), JWT (aulas 4 e 5) e filtros (aula 6).',
    ] },
    { t: 'note', kind: 'info', title: 'Onde isso aparece no projeto', text: 'Os conceitos desta aula viram código concreto nos endpoints da TaskFlow: POST /api/auth/login e POST /api/auth/register serão públicos; GET/POST/PUT/DELETE /api/tasks passarão a exigir autenticação e, na aula 8, autorização por dono e por papel.' },
  ],

  exercises: [
    {
      id: 'm6l01e1',
      type: 'mc',
      question: 'Ana está logada na TaskFlow e envia DELETE /api/tasks/42, mas recebe HTTP 403. O que a resposta indica?',
      options: [
        'A sessão dela expirou e ela precisa fazer login de novo',
        'Ela está autenticada, mas não tem permissão para excluir aquela tarefa',
        'A tarefa 42 não existe no banco de dados',
        'O servidor está fora do ar',
      ],
      answer: 1,
      explanation:
        'O 403 é dado a quem já passou pela autenticação e ainda assim foi negado — ou seja, a identidade de Ana foi aceita e a **autorização** recusou a exclusão (a tarefa é de outro usuário e ela não é ADMIN). O 401 seria a resposta para identidade ausente ou expirada (alternativa 1); tarefa inexistente costuma virar 404; servidor indisponível é 5xx.',
    },
    {
      id: 'm6l01e2',
      type: 'tf',
      question: 'No HTTP, o status 401 significa que a identidade do cliente não foi estabelecida, enquanto o 403 significa que a identidade é conhecida, mas o acesso foi negado.',
      answer: true,
      explanation:
        'Essa é a fronteira exata entre os dois códigos: 401 fala de **autenticação** ("não sei quem você é") e costuma vir acompanhado do cabeçalho `WWW-Authenticate`, indicando como obter credenciais; 403 fala de **autorização** ("sei quem você é e mesmo assim não pode"). Diante de 401 o cliente deve autenticar-se; diante de 403, repetir a requisição com as mesmas credenciais não resolve.',
    },
    {
      id: 'm6l01e3',
      type: 'code',
      question: 'Um colega rodou os dois comandos abaixo contra a TaskFlow em execução local. Qual afirmação está correta?',
      code: `curl -i http://localhost:8080/api/tasks
curl -i http://localhost:8080/api/tasks -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iIn0.assinatura-demo"`,
      lang: 'bash',
      options: [
        'O primeiro comando deve receber 401 e o segundo, com token válido, 200',
        'Os dois comandos devem receber 200, pois a rota não exige login',
        'O primeiro deve receber 403 e o segundo 200',
        'Os dois devem receber 401, pois o token sempre é recusado',
      ],
      answer: 0,
      explanation:
        'Sem o cabeçalho `Authorization`, o servidor não tem como estabelecer a identidade e responde **401**. Com um token presente — e supondo assinatura e validade conferidas — a identidade fica provada e a requisição segue para a autorização, respondendo **200** com a lista. O 403 (alternativa 3) só apareceria se a identidade fosse aceita e a permissão negada, o que não é o caso de listar tarefas para um usuário comum autenticado.',
    },
    {
      id: 'm6l01e4',
      type: 'short',
      question: 'Explique, com suas palavras e um exemplo da TaskFlow, a diferença entre autenticação e autorização.',
      keywords: [
        ['autentic', 'identidade', 'quem e', 'prova quem'],
        ['autoriz', 'permissao', 'pode fazer', 'papel'],
        ['login', 'senha', 'token', 'tarefa'],
      ],
      answerText:
        'Autenticação é provar quem você é: no login da TaskFlow, o email e a senha confirmam que a requisição vem de ana@exemplo.com, e se isso falha a resposta é 401. Autorização é decidir o que essa identidade pode fazer: depois de logada, a regra verifica se a Ana é dona da tarefa ou ADMIN para excluí-la, e se nega a resposta é 403.',
      explanation: 'A resposta precisa marcar as duas perguntas distintas — **quem é você** (autenticação, depende de credenciais, falha com 401) e **o que você pode fazer** (autorização, depende de papel e propriedade do recurso, falha com 403) — e ilustrar com um fluxo real da TaskFlow, como login seguido de exclusão de tarefa.',
    },
    {
      id: 'm6l01e5',
      type: 'mc',
      question: 'Qual das práticas abaixo é a defesa mais eficaz contra SQL injection em uma API Java?',
      options: [
        'Escapar aspas da entrada do usuário manualmente antes de montar a consulta',
        'Usar consultas com parâmetros, como derived queries do Spring Data ou PreparedStatement',
        'Armazenar as senhas dos usuários com BCrypt',
        'Transmitir todos os dados exclusivamente por HTTPS',
      ],
      answer: 1,
      explanation:
        'A defesa estrutural contra SQL injection é **separar comando de dado**: com `?` (ou derived queries), o banco prepara o comando antes de receber o valor, e a entrada nunca é interpretada como SQL. Escapar aspas na mão (alternativa 1) é frágil e falha em bordas; BCrypt (alternativa 3) protege senhas em armazenamento, não consultas; HTTPS (alternativa 4) protege o dado em trânsito e não impede a injeção, que acontece dentro do servidor.',
    },
  ],

  challenge: {
    id: 'm6l01c1',
    title: 'Decisor de acesso da TaskFlow',
    fileName: 'DecisorAcesso.java',
    prompt: `Escreva a classe DecisorAcesso, em Java puro (sem Spring), com um método público estático int decidir(boolean autenticado, boolean eDono, String papel) que devolve o status HTTP adequado para um DELETE /api/tasks/{id}: 401 quando o cliente não está autenticado (independentemente dos demais parâmetros); 403 quando está autenticado, mas não é dono da tarefa e não possui o papel "ADMIN"; e 200 quando é dono ou ADMIN. Acrescente um main que imprime pelo menos quatro cenários diferentes (ex.: não autenticado; autenticado não dono USER; autenticado não dono ADMIN; autenticado dono) no formato "cenario -> status". O objetivo é materializar em código a fronteira entre autenticação e autorização estudada na aula, mantendo a lógica testável sem infraestrutura nenhuma.`,
    starterCode: `public class DecisorAcesso {

    /**
     * Devolve o status HTTP adequado:
     * 401 - cliente nao autenticado
     * 403 - autenticado, mas sem permissao
     * 200 - autenticado e com permissao
     */
    public static int decidir(boolean autenticado, boolean eDono, String papel) {
        // implemente a regra
        return 0;
    }

    public static void main(String[] args) {
        // imprima pelo menos 4 cenarios com o status esperado
    }
}`,
    criteria: [
      'O método decidir devolve 401 quando autenticado é false, antes de qualquer outra verificação',
      'Devolve 403 quando o cliente está autenticado, não é dono da tarefa e o papel não é "ADMIN"',
      'Devolve 200 quando o cliente é dono da tarefa ou quando o papel informado é "ADMIN"',
      'O main imprime pelo menos quatro cenários diferentes, incluindo um com 401, um com 403 e um com 200',
      'O código compila em Java 21 sem dependências externas e não usa classes do Spring',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução centraliza a fronteira 401/403/200 em uma única decisão, exatamente na ordem em que a API avaliaria: primeiro identidade, depois permissão. O main serve apenas para visualizar os cenários — a lógica ficou isolada em um método puro, pronta para virar teste unitário no módulo 3.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'DecisorAcesso.java',
        code: `public class DecisorAcesso {

    public static int decidir(boolean autenticado, boolean eDono, String papel) {
        if (!autenticado) {
            return 401;
        }
        boolean eAdmin = "ADMIN".equals(papel);
        if (!eDono && !eAdmin) {
            return 403;
        }
        return 200;
    }

    public static void main(String[] args) {
        System.out.println("sem login -> " + decidir(false, false, "USER"));
        System.out.println("user comum em tarefa alheia -> " + decidir(true, false, "USER"));
        System.out.println("admin em tarefa alheia -> " + decidir(true, false, "ADMIN"));
        System.out.println("dono da tarefa -> " + decidir(true, true, "USER"));
    }
}`,
      },
      { t: 'p', text: 'Repare em dois detalhes: o `401` é retornado antes de qualquer outra checagem (identidade tem prioridade sobre permissão), e a comparação de papel usa o literal na esquerda — `"ADMIN".equals(papel)` — para que um `papel` nulo simplesmente devolva `false` em vez de estourar `NullPointerException`.' },
    ],
  },
}
