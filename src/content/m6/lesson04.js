export default {
  id: 'm6l04',
  moduleId: 'm6',
  number: 4,
  title: 'Introdução ao JWT: header, payload e signature',
  durationMinutes: 34,

  objectives: [
    'Descrever a estrutura de um JWT e o papel de cada uma de suas três partes',
    'Diferenciar codificação base64url de criptografia',
    'Identificar as claims registradas e personalizadas de um payload',
    'Explicar como a signature detecta adulteração do token',
    'Comparar o modelo de cookie de sessão com o modelo de token JWT',
  ],

  prerequisites: [
    'Ter concluído a aula "Fundamentos de segurança: authentication e authorization"',
    'Ter concluído a aula "PasswordEncoder, BCrypt e hash de senhas"',
    'Ter concluído a aula "Métodos HTTP, códigos de status e JSON"',
    'Saber decodificar uma string Base64 e ler um objeto JSON',
  ],

  intro: [
    { t: 'p', text: 'O `AuthService` da aula anterior já sabe confirmar a senha com `matches`. Falta o passo que transforma aquela confirmação em algo que o cliente possa **carregar**: um documento compacto, assinado pelo servidor, que prova "ana@exemplo.com fez login às 14h e pode voltar nos próximos minutos sem digitar a senha de novo". Esse documento é o **JWT** (JSON Web Token).' },
    { t: 'p', text: 'O JWT aparece em tutoriais como uma sequência opaca de letras e pontos, o que dá a impressão de ser mágica. Não é: o token é apenas **JSON codificado em base64url, colado em três partes separadas por pontos e protegido por uma assinatura**. Decodificar um JWT de verdade com um editor de texto é a forma mais rápida de perder o medo — é exatamente o que você vai fazer aqui.' },
    { t: 'p', text: 'Nesta aula você monta o token por dentro: o header com o algoritmo, o payload com as claims (`sub`, `iat`, `exp` e as personalizadas da TaskFlow), a signature que impede adulteração, e por que base64 **não** é criptografia. Fecha com a comparação entre cookie de sessão e token, e com o endereço exato por onde o token viaja: o cabeçalho `Authorization: Bearer`.' },
    { t: 'note', kind: 'tip', title: 'Uma aula para decodificar', text: 'Guarde um token de exemplo desta aula num arquivo. Em qualquer etapa, você pode colar cada parte em um decodificador base64 e conferir se o que foi dito bate com o que existe. Desconfiar e verificar é o espírito certo de estudar segurança.' },
  ],

  theory: [
    { t: 'h2', text: 'O que é um JWT' },
    { t: 'p', text: 'O JSON Web Token é um padrão (RFC 7519) para transmitir **claims** — afirmações sobre o sujeito, como "este token pertence a ana@exemplo.com e expira em uma hora" — entre duas partes. Ele foi desenhado para o cenário da TaskFlow: o servidor não guarda estado do usuário (stateless, como você configurou na aula 2) e precisa que qualquer instância consiga, sozinha, verificar a identidade que chega no cabeçalho de cada requisição.' },
    { t: 'p', text: 'A forma de um JWT é inconfundível: **três blocos separados por pontos**. Os dois primeiros são JSON codificado em base64url; o terceiro é a assinatura calculada sobre os dois anteriores. Um token real da TaskFlow tem exatamente esta cara:' },
    { t: 'code', lang: 'plaintext', caption: 'Token JWT da TaskFlow (dados fictícios)', code: `eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc2NzI2NDAwMCwiZXhwIjoxNzY3MjY3NjAwfQ.c2lnbmF0dXJhLWRlbS1oYWMtYWxnbw` },
    { t: 'p', text: 'Os pontos são os separadores: **parte 1** (header), **parte 2** (payload) e **parte 3** (signature). Repare que não há espaços nem quebras — o token é uma string única e compacta, feita para caber em um cabeçalho HTTP. Para ler, basta copiar cada parte até o próximo ponto e decodificar em base64url; você fará isso na prática na seção de payload.' },

    { t: 'h2', text: 'Parte 1: o header' },
    { t: 'p', text: 'O header é um JSON pequeno que declara **como o token foi formatado e assinado**. Da parte 1 do token acima, copiando o texto entre o primeiro ponto e o segundo e decodificando, aparece isto:' },
    { t: 'code', lang: 'json', caption: 'Header decodificado', code: `{
  "alg": "HS256",
  "typ": "JWT"
}` },
    { t: 'p', text: 'O campo `alg` informa o algoritmo da assinatura: `HS256` é HMAC-SHA256, que usa **uma chave secreta única** para assinar e verificar — é o que usaremos a partir da aula 5. O campo `typ` apenas nomeia o tipo do documento. Existe ainda o campo `kid` (key id), usado quando há várias chaves em circulação para dizer qual usar na verificação; em um projeto com uma chave só, como a TaskFlow, ele é opcional. O header importa menos que as outras partes, mas não é decoração: se ele mudar, a assinatura quebra (você vê a razão na parte 3).' },

    { t: 'h2', text: 'Parte 2: o payload e as claims' },
    { t: 'p', text: 'O payload é onde ficam as **claims**: pares chave-valor com afirmações sobre o token. O padrão define algumas claims registradas com significado fixo — `sub` (subject, o sujeito do token), `iat` (issued at, emissão) e `exp` (expiration, expiração) — e aceita quantas claims personalizadas você quiser. Decodificando a parte 2 do token da TaskFlow:' },
    { t: 'code', lang: 'json', caption: 'Payload decodificado do token da TaskFlow', code: `{
  "sub": "ana@exemplo.com",
  "role": "USER",
  "iat": 1767264000,
  "exp": 1767267600
}` },
    { t: 'p', text: 'Claim por claim: `sub` é o **identificador do sujeito** — no nosso caso o e-mail do usuário, o mesmo que o `AuthService` buscou com `findByEmail`. O `role` é a **claim personalizada** da TaskFlow: o papel `USER` (ou `ADMIN`), que na aula 6 o filtro lerá para montar as authorities `ROLE_USER`/`ROLE_ADMIN`. O `iat` marca a emissão e o `exp` a expiração; ambos vêm em **epoch seconds** — `1767267600` menos `1767264000` dá 3600, ou seja, este token vale uma hora.' },
    { t: 'note', kind: 'danger', title: 'Payload não é cofre', text: 'Claims são legíveis por qualquer um que tenha o token: decodificar exige um comando de base64, sem chave nenhuma. Nunca coloque senha, número de cartão, dado médico ou segredo algum no payload — se o token vazar em log, URL ou extensão de navegador, tudo o que está dentro vaza junto. O payload afirma fatos; ele nunca deve conter credencial.' },

    { t: 'h2', text: 'Parte 3: a signature' },
    { t: 'p', text: 'A signature é o que transforma uma sequência editável em algo confiável. A computação é uma função sobre os dados: a parte 1 e a parte 2 coladas (separadas por um ponto), o algoritmo declarado no header e a **chave secreta do servidor** entram; sai um valor que só quem tem a chave consegue produzir. Na verificação, o servidor refaz o cálculo com o token recebido e compara com a parte 3 — se bater, nada foi alterado; se não bater, o token é rejeitado.' },
    { t: 'p', text: 'É assim que a adulteração morre. Suponha que o atacante pegue o token da Ana e tente trocar `role` de `USER` para `ADMIN` no payload: ele decodifica, edita, recodifica — e a parte 3 continua sendo a assinatura do payload antigo. O servidor recalcula a assinatura sobre o payload **novo**, os valores não conferem, e o token morre com `SignatureException`. Alterar qualquer byte do header ou do payload invalida a assinatura: a integridade (um dos pilares CIA da aula 1) fica garantida pela matemática, não por confiança no cliente.' },
    { t: 'p', text: 'Com HS256, a mesma chave assina e verifica — é a **criptografia simétrica** aplicada só à assinatura. Existe a alternativa assimétrica (RSA): o servidor assina com uma chave privada e qualquer um verifica com a pública, útil quando vários serviços precisam validar o token sem receber o segredo. Escolhemos HS256 por simplicidade e é o que a aula 5 implementa; RSA entra como leitura adiante quando o projeto crescer para várias instâncias com segredos separados.' },

    { t: 'h2', text: 'Base64url: codificação, não criptografia' },
    { t: 'p', text: 'Toda a "opacidade" do JWT vem de uma codificação simples: o **base64url** transforma bytes em texto usando 64 caracteres (letras, dígitos e `-`/`_`, por isso "url"), projetada para sobreviver a URLs sem caracteres especiais. É uma bijeção trivial — qualquer pessoa decodifica sem chave, como você fará a seguir. A diferença para a criptografia é de categoria: codificar é **representar** os mesmos dados em outra forma; cifrar é **proteger** com uma chave. Por isso decodificar o payload acima foi tão fácil:' },
    { t: 'code', lang: 'bash', caption: 'Terminal: decodificando o payload de um JWT', code: `# copie a parte 2 do token (entre o primeiro e o segundo ponto)
echo 'eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc2NzI2NDAwMCwiZXhwIjoxNzY3MjY3NjAwfQ' | tr '_-' '/+' | base64 -d` },
    { t: 'p', text: 'O `echo` entrega o payload codificado; o `tr` com os pares `_-` e `/+` traduz os dois caracteres exclusivos do base64url para o alfabeto do base64 clássico (o `base64 -d` do sistema não conhece `-` e `_`); e o `base64 -d` devolve o JSON original. Repare que **nenhuma chave foi usada em momento algum** — só prova de que o conteúdo do payload é público. A chave só entra na parte 3, na assinatura.' },
    { t: 'note', kind: 'info', title: 'Onde o token viaja', text: 'O JWT não fica preso no servidor: depois de emitido no login, ele viaja para o cliente e volta em toda requisição. O endereço exato por onde ele retorna é o cabeçalho Authorization — e a forma dele é o assunto da próxima seção.' },
    { t: 'p', text: 'Depois do login, o cliente guarda o token e o reenvia em **cada requisição** no cabeçalho `Authorization`, com o prefixo `Bearer` (portador: "este token me identifica"):' },
    { t: 'code', lang: 'bash', caption: 'Terminal: requisição autenticada com Bearer token', code: `curl -i http://localhost:8080/api/tasks -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iIn0.c2lnbmF0dXJhLWRlbS1oYWMtYWxnbw` },
    { t: 'p', text: 'O espaço depois de `Bearer` é obrigatório: o servidor da aula 6 fará `startsWith("Bearer ")` e removerá os sete caracteres para isolar o token. É o prefixo que separa este esquema do `Basic` (email:senha em base64) que você testou com curl na aula 2 — e a razão de desligá-lo: com Bearer, o servidor nunca mais vê a senha, só o documento assinado.' },

    { t: 'h2', text: 'Cookie de sessão x JWT: a escolha da TaskFlow' },
    { t: 'p', text: 'As duas formas resolvem o mesmo problema — provar identidade a cada requisição —, mas com filosofias opostas. Vale a comparação lado a lado, porque ela explica por que uma API REST stateless como a nossa escolheu o token:' },
    { t: 'table', headers: ['Aspecto', 'Cookie de sessão', 'JWT'], rows: [
      ['Onde fica o estado', 'No servidor (tabela ou cache de sessões)', 'No próprio token, viajando com o cliente'],
      ['Como chega ao servidor', 'Cookie anexado automaticamente pelo navegador', 'Cabeçalho Authorization enviado por código'],
      ['Validação em várias instâncias', 'Exige sessão compartilhada (ou sticky session)', 'Qualquer instância valida com a mesma chave'],
      ['Revogação imediata', 'Fácil: apague a sessão no servidor', 'Difícil: vale até o exp — daí a expiração curta'],
      ['Risco clássico', 'CSRF (o navegador manda o cookie sozinho)', 'Theft do token (vaza em log ou XSS mal configurado)'],
    ] },
    { t: 'p', text: 'As duas últimas linhas resumem o trade-off honesto: o cookie resolve revogação e tem o problema do CSRF; o JWT elimina o CSRF (nada é anexado sozinho) mas exige você **gerenciar a validade** — um token roubado vale até expirar, por isso aula 5 nasce com tempo de vida configurável (uma hora no exemplo) e a ideia de refresh, em que um token longo troca por um novo curto quando expira. Na prática, a escolha da TaskFlow está justificada: API stateless, múltiplas instâncias no módulo 7, e clientes que não são só navegadores (mobile e terceiros não têm cookie automático).' },

    { t: 'h2', text: 'O mapa do que falta' },
    { t: 'p', text: 'Você agora conhece o formato por dentro. Falta a parte operacional, que é a aula 5: gerar esse token a partir do usuário autenticado no `AuthService`, assinar com a chave secreta, validar assinatura e prazo a cada requisição, e mapear cada falha para um 401. O contrato com o passado é este — a estrutura `header.payload.signature` que você decodificou aqui é exatamente o que o `Jwts.builder()` da próxima aula vai produzir.' },
    { t: 'ul', items: [
      '**Header**: `alg` (algoritmo da assinatura) e `typ` (tipo do documento); muda, assinatura quebra.',
      '**Payload**: claims registradas (`sub`, `iat`, `exp`) e personalizadas (`role`, `email`); sempre legível.',
      '**Signature**: função de header + payload + chave secreta; detecta qualquer adulteração.',
      '**Base64url ≠ criptografia**: decodificar não exige chave; proteger exige — e no JWT só a assinatura protege.',
      '**Transporte**: cabeçalho `Authorization: Bearer <token>`, prefixo de sete caracteres exigido pelo servidor.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 5 você adiciona a biblioteca jjwt 0.12.6 e escreve o JwtService: geração com Jwts.builder(), validação com Jwts.parser().verifyWith(chave) e tratamento das exceções de token — o código que dá vida ao formato que você acabou de estudar.' },
  ],

  commonMistakes: [
    {
      title: 'Tratar base64 do payload como se fosse criptografia',
      text: 'A aparência embaralhada sugere proteção, mas qualquer um decodifica sem chave — como o `base64 -d` da aula mostrou. Se você colar dados sensíveis no payload "porque fica ilegível para o leigo", estará publicando esses dados para todo mundo que interceptar o token. Legível para quem decodifica é a definição de codificação, não de cifra.',
    },
    {
      title: 'Colocar a senha ou segredo de negócio nas claims',
      text: 'O payload é gravado em cada token emitido e viaja pelo cliente; se vazar em log de proxy ou URL, tudo o que está dentro vaza junto. Claims devem conter identidade e metadados (e-mail, papel, prazos) — nada que, lido por terceiros, comprometa a conta. O dado sensível do sistema é a senha, e ela fica no banco como hash, nunca no token.',
    },
    {
      title: 'Criar token sem exp para "facilitar"',
      text: 'Um token sem `exp` vale para sempre: se for roubado hoje, continua valendo amanhã, e você não tem como apagá-lo (revogação é justamente a desvantagem do modelo). Sempre defina prazo — o `iat` e o `exp` nascem juntos na geração, e a duração vira configuração, não número fixo escondido no código.',
    },
    {
      title: 'Achar que o servidor lê o payload sem verificar a assinatura',
      text: 'Existe a tentação de decodificar o token e confiar no `role` escrito nele. Se a assinatura não for conferida primeiro, qualquer um forja um token com `role: ADMIN` e passa adiante. A ordem correta — e o que o `Jwts.parser().verifyWith(chave)` da aula 5 fará — é sempre: verificar assinatura e prazo, só então ler as claims.',
    },
  ],

  bestPractices: [
    {
      title: 'Mantenha o payload mínimo: identidade e metadados só',
      text: 'Cada claim adicionada aumenta o tamanho do token (que viaja em **toda** requisição) e o superfície do que pode ser lido se vazar. E-mail, papel e prazos são o bastante para a TaskFlow; o resto o servidor consulta no banco quando precisa — afinal, o `UserRepository.findByEmail` continua ali à disposição do filtro.',
    },
    {
      title: 'Use prefixo Bearer e o cabeçalho Authorization, nunca a URL',
      text: 'Parâmetro de query string é registrado em log de acesso, histórico de navegador e ferramentas de proxy. O cabeçalho `Authorization: Bearer` é o lugar previsto pelo padrão para credenciais de acesso e não aparece nessas trilhas — mesma razão pela qual a aula 2 desabilitou o CSRF sem medo: nada é anexado automaticamente.',
    },
    {
      title: 'Defina a duração do token como configuração desde o início',
      text: 'O prazo ideal depende do risco do produto: uma API interna aceita horas, uma API financeira, minutos. Colocar o valor em `application.properties` (a aula 5 faz isso com `@Value`) permite ajustar sem recompilar e mantém a política de segurança visível e revisável, em vez de espalhada por constantes no código.',
    },
    {
      title: 'Decodifique tokens reais ao estudar qualquer exemplo novo',
      text: 'É o hábito que transforma documentação abstrata em fato verificável: copie o token, decodifique header e payload, confira `sub`, `iat`, `exp`. Quando algo estiver errado em produção — e-mail errado no token, prazo estranho —, esse mesmo caminho de decodificação é o primeiro passo do diagnóstico, antes de qualquer log.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'JWT é **JSON assinado em três partes** separadas por pontos: `header.payload.signature`.',
      'O **header** declara o algoritmo (`alg: HS256`) e o tipo (`typ: JWT`); o `kid` é opcional e serve quando há várias chaves.',
      'O **payload** carrega as claims: registradas (`sub`, `iat`, `exp`) e personalizadas (`role`, `email`) — no nosso token, `sub` = `ana@exemplo.com`.',
      '`iat` e `exp` vêm em **epoch seconds**; a diferença entre eles é a duração do token (3600 no exemplo = uma hora).',
      'A **signature** é função do header + payload + chave secreta: alterar qualquer byte invalida a comparação no servidor.',
      '**Base64url é codificação, não criptografia** — decodificar não exige chave; por isso payload não pode conter segredo.',
      'O token viaja no cabeçalho **`Authorization: Bearer <token>`**, com prefixo de sete caracteres; a aula 6 fará o parse dele.',
      'Cookie de sessão tem revogação fácil e risco de CSRF; JWT é stateless e ideal para API com várias instâncias — com o custo de gerenciar expiração.',
    ] },
    { t: 'note', kind: 'info', title: 'Onde isso aparece no projeto', text: 'O payload da TaskFlow nasce no login: e-mail em `sub`, papel em `role`, prazo configurável em `exp`. Quem lê tudo isso é o filtro da aula 6, que para isso precisa primeiro da geração e validação da aula 5 — o `header.payload.signature` que você decodificou aqui é literalmente o que a API vai emitir.' },
  ],

  exercises: [
    {
      id: 'm6l04e1',
      type: 'mc',
      question: 'Em um JWT, qual parte contém as claims sub, iat e exp?',
      options: [
        'O header, porque ele declara os metadados do token',
        'O payload, que é a parte 2 e carrega as afirmações sobre o sujeito',
        'A signature, que protege as afirmações com a chave',
        'As três: cada claim aparece duplicada em todas as partes, para verificação',
      ],
      answer: 1,
      explanation:
        'As claims são afirmações sobre o sujeito e ficam no **payload** (parte 2). O header (parte 1) declara apenas formatação e algoritmo (`alg`, `typ`); a signature (parte 3) não carrega dados — ela é o resultado da função de assinatura sobre as duas primeiras partes. Duplicar claims em todas as partes não faz parte do padrão e só aumentaria o token.',
    },
    {
      id: 'm6l04e2',
      type: 'code',
      question: 'Um token da TaskFlow tem este payload decodificado. Qual afirmação está correta?',
      code: `{
  "sub": "ana@exemplo.com",
  "role": "USER",
  "iat": 1767264000,
  "exp": 1767267600
}`,
      lang: 'json',
      options: [
        'A senha da Ana está codificada no campo role',
        'O token vale para sempre, pois não há campo de senha',
        'O sujeito é ana@exemplo.com e o token expira 3600 segundos após a emissão',
        'O campo iat indica a data de expiração e exp a de emissão',
      ],
      answer: 2,
      explanation:
        '`sub` identifica o sujeito — `ana@exemplo.com`, o e-mail usado no login. A duração sai da diferença `exp - iat`: 1767267600 − 1767264000 = **3600 segundos**, uma hora. A alternativa 4 inverte os campos: `iat` (issued at) é a emissão e `exp` é a expiração. E não há senha algum no payload — o `role` guarda o papel (`USER`), nunca credencial.',
    },
    {
      id: 'm6l04e3',
      type: 'tf',
      question: 'O payload de um JWT é criptografado por padrão, então é seguro armazenar nele dados sensíveis como a senha do usuário desde que o token seja usado somente em HTTPS.',
      answer: false,
      explanation:
        'O payload é apenas **codificado em base64url**, e decodificar não exige chave nenhuma — como o `base64 -d` da aula mostrou, qualquer pessoa com o token lê o conteúdo. O HTTPS protege o token em trânsito, mas não impede leitura por quem o obtém de outra forma (log, vazamento, dispositivo), e não muda a natureza da codificação. Dado sensível não entra no payload, mesmo com TLS.',
    },
    {
      id: 'm6l04e4',
      type: 'short',
      question: 'Explique qual é o papel da signature de um JWT e o que acontece quando alguém altera o payload sem assinar de novo.',
      keywords: [
        ['assinatura', 'signature', 'hmac', 'assinar'],
        ['adulter', 'altera', 'integridade', 'muda'],
        ['chave', 'secret', 'secreta'],
      ],
      answerText:
        'A signature é calculada a partir do header, do payload e da chave secreta do servidor; na verificação o servidor refaz o cálculo e compara com a parte 3. Se alguém alterar o payload sem a chave, o valor recalculado não confere com a assinatura original e o token é rejeitado — logo, qualquer adulteração é detectada.',
      explanation: 'A resposta precisa marcar três pontos: o **cálculo** da assinatura envolve header + payload + **chave secreta** (só o servidor a tem), a **verificação** é recomputar e comparar, e o resultado de uma alteração é a **detecção** da adulteração — o token falha, sem que o servidor precise confiar no cliente.',
    },
    {
      id: 'm6l04e5',
      type: 'mc',
      question: 'Depois do login, como o cliente da TaskFlow deve enviar o JWT nas requisições autenticadas?',
      options: [
        'No corpo do JSON, em um campo chamado token',
        'Na query string da URL, como ?token=eyJhbGci...',
        'No cabeçalho Authorization com o valor "Bearer " seguido do token',
        'Em um cookie chamado JWT, anexado automaticamente pelo navegador',
      ],
      answer: 2,
      explanation:
        'O padrão é o cabeçalho **`Authorization: Bearer <token>`**: o prefixo `Bearer ` (com espaço) identifica o esquema e permite ao servidor separar os sete caracteres iniciais antes de validar. No corpo (alternativa 1) o token viajaria em cada requisição sem necessidade, fora do lugar previsto; na query string (alternativa 2) ele vaza em logs de proxy e histórico; e cookie (alternativa 4) é o modelo de sessão, que justamente substituímos por estado stateless na aula 2.',
    },
  ],

  challenge: {
    id: 'm6l04c1',
    title: 'Decodificador de JWT sem bibliotecas',
    fileName: 'DecodificadorJwt.java',
    prompt: `Escreva a classe DecodificadorJwt com um main que receba um JWT completo como String (cole o token da aula como constante no código) e imprima cada uma das três partes com rótulo: HEADER, PAYLOAD e SIGNATURE. Para as partes 1 e 2, divida a string pelos pontos com split("\\.") e decodifique o base64url usando java.util.Base64.getUrlDecoder().decode(...) convertido para String com UTF-8 — imprima o JSON resultante. A parte 3 deve ser impressa sem decodificar (é assinatura, não JSON). Trate a exceção de entrada malformada (token com menos de três partes) imprimindo "token invalido" e encerrando. Use Java 21, sem bibliotecas externas: o objetivo é mostrar que o formato de um JWT é transparente — e preparar o terreno para a validação de assinatura da aula 5, que exigirá a chave que este programa não tem.`,
    starterCode: `import java.nio.charset.StandardCharsets;
import java.util.Base64;

public class DecodificadorJwt {

    public static void main(String[] args) {
        String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc2NzI2NDAwMCwiZXhwIjoxNzY3MjY3NjAwfQ.c2lnbmF0dXJhLWRlbS1oYWMtYWxnbw";

        // divida em tres partes e decodifique header e payload em base64url
    }
}`,
    criteria: [
      'Divide o token com split("\\.") e exige exatamente três partes, tratando a entrada inválida com a mensagem "token invalido"',
      'Decodifica as partes 1 e 2 com Base64.getUrlDecoder() e imprime o JSON do header e do payload com UTF-8',
      'Imprime a parte 3 (signature) rotulada, sem tentar decodificá-la como JSON',
      'A saída identifica sub, role, iat e exp do payload da TaskFlow ao executar com o token de exemplo',
      'Usa apenas classes da API padrão do Java 21, sem dependências externas como jjwt',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução divide em três, decodifica as duas primeiras em base64url e mostra por que nenhuma chave é necessária para ler os dados — só para produzir (ou conferir) a assinatura, que este programa nem tenta validar.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'DecodificadorJwt.java',
        code: `import java.nio.charset.StandardCharsets;
import java.util.Base64;

public class DecodificadorJwt {

    public static void main(String[] args) {
        String token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbmFAZXhlbXBsby5jb20iLCJyb2xlIjoiVVNFUiIsImlhdCI6MTc2NzI2NDAwMCwiZXhwIjoxNzY3MjY3NjAwfQ.c2lnbmF0dXJhLWRlbS1oYWMtYWxnbw";

        String[] partes = token.split("\\\\.");
        if (partes.length != 3) {
            System.out.println("token invalido");
            return;
        }

        System.out.println("HEADER");
        System.out.println(decodificar(partes[0]));
        System.out.println("PAYLOAD");
        System.out.println(decodificar(partes[1]));
        System.out.println("SIGNATURE");
        System.out.println(partes[2]);
    }

    private static String decodificar(String base64url) {
        byte[] bytes = Base64.getUrlDecoder().decode(base64url);
        return new String(bytes, StandardCharsets.UTF_8);
    }
}`,
      },
      { t: 'p', text: 'O ponto central está no método `decodificar`: `Base64.getUrlDecoder()` conhece o alfabeto com `-` e `_`, então não precisa do truque de `tr` do terminal. Repare também no `split("\\\\.")` — dentro do template, o `\\\\.` vira `\\.` no código Java, que é o regex "um ponto literal" (o ponto sozinho significaria qualquer caractere). Ao rodar com o token de exemplo, o PAYLOAD imprime exatamente o JSON com `sub`, `role`, `iat` e `exp` que você estudou na teoria.' },
    ],
  },
}
