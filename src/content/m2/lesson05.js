export default {
  id: 'm2l05',
  moduleId: 'm2',
  number: 5,
  title: 'Getters, setters e validação de dados',
  durationMinutes: 28,

  objectives: [
    'Criar getters e setters que sigam a convenção de nomenclatura do Java',
    'Validar dados em setters e construtores, lançando exceção quando o valor for inválido',
    'Decidir quais campos recebem setter e quais ficam somente leitura',
    'Normalizar dados de entrada (espaços, caixa) antes de gravá-los',
    'Fechar a ContaBancaria e a Cliente com um único caminho de entrada confiável',
  ],

  prerequisites: [
    'Ter concluído a aula "Encapsulamento e modificadores de acesso"',
    'Saber declarar atributos private e métodos públicos em uma classe',
    'Ter construído a ContaBancaria com construtores e a palavra-chave this',
    'Ter praticado try/catch no módulo 1, na aula "Introdução ao tratamento de erros"',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você escondeu os atributos da `ContaBancaria` atrás do modificador `private` e criou os primeiros getters e setters. Esconder é só metade do trabalho: um setter que faz `this.saldo = saldo;` sem conferir nada **continua aceitando qualquer valor** — saldo negativo, titular vazio, número de conta inexistente. O encapsulamento protege o campo do acesso direto; é a **validação** que protege o negócio.' },
    { t: 'p', text: 'Nesta aula você vai muito além do getter e do setter automáticos. Verá a convenção de nomes que toda a comunidade Java espera, onde entra cada regra de validação, por que alguns campos **não devem ter setter nenhum**, como normalizar dados que chegam com espaços e caixa misturada, e o que fazer quando o valor recebido é inadmissível.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (o buraco que parece inofensivo)', code: `public class ContaBancaria {
    private double saldo;

    public void setSaldo(double saldo) {
        this.saldo = saldo;   // aceita tudo, inclusive -5000
    }

    public double getSaldo() {
        return saldo;
    }
}` },
    { t: 'p', text: 'O código acima **compila sem nenhum aviso**. A linha `this.saldo = saldo;` recebe qualquer `double`, inclusive negativos: uma única chamada `conta.setSaldo(-5000);` deixaria a conta no vermelho sem que nenhum método da classe soubesse o que houve. No fim desta aula, essa mesma classe terá um caminho de entrada único, validado e documentado.' },
    { t: 'note', kind: 'tip', title: 'A analogia do balcão de embarque', text: 'Um aeroporto não confere o documento em cada porta do terminal: existe **um único balcão** onde a regra é aplicada por completo. Setter e construtor validados são esse balcão — quanto mais pontos de entrada, mais provável que um passe despercebido.' },
  ],

  theory: [
    { t: 'h2', text: 'Do campo público ao método de acesso' },
    { t: 'p', text: 'Depois da aula 4, os atributos da `ContaBancaria` são `private` e o mundo externo só alcança o estado por métodos. A **leitura** é feita pelo **getter** (do inglês "buscar"), que devolve o valor; a **escrita**, pelo **setter** ("definir"), que recebe o valor como parâmetro e o grava. Os dois formam a API pública da classe: é por eles que os outros código vão conversar com o objeto.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (versão mínima com acesso controlado)', code: `public class ContaBancaria {
    private String titular;
    private double saldo;

    public ContaBancaria(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
    }

    public String getTitular() {
        return titular;
    }

    public void setTitular(String titular) {
        this.titular = titular;
    }

    public double getSaldo() {
        return saldo;
    }
}` },
    { t: 'p', text: 'Repare na estrutura: `private String titular;` esconde o estado, enquanto `public String getTitular()` devolve a leitura e `public void setTitular(String titular)` recebe a escrita — repare que o método **não tem tipo de retorno** (`void`) porque só produz efeito, e que o parâmetro tem o mesmo nome do atributo, motivo pelo qual `this.titular` da linha `this.titular = titular;` é obrigatório (regra que você aprendeu na aula 3). Note também que existe `getSaldo()` mas **não existe `setSaldo`**: essa decisão é o assunto da seção "campos sem setter".' },
    { t: 'note', kind: 'info', title: 'Getter de leitura, setter de regra', text: 'Um getter quase sempre é trivial: `return campo;`. Quem carrega responsabilidade de verdade é o setter — é ele que decide se o valor é aceito, se é normalizado e com que mensagem o erro aparece. Por isso vale o cuidado de escrevê-lo com atenção, e não colar automaticamente.' },

    { t: 'h2', text: 'A convenção de nomes que o compilador e as ferramentas esperam' },
    { t: 'p', text: 'Java não exige os nomes `getX`/`setX` — você poderia chamar o método de `lerTitular()`. O problema é que **convenção não é estética**: compiladores, geradores de código e bibliotecas identificam o accessor pelo **nome**. Escrever fora do padrão funciona no seu programa e quebra em tudo mais.' },
    { t: 'table', headers: ['Campo da classe', 'Getter', 'Setter'], rows: [
      ['`double saldo`', '`double getSaldo()`', '`void setSaldo(double saldo)`'],
      ['`String titular`', '`String getTitular()`', '`void setTitular(String titular)`'],
      ['`String numero`', '`String getNumero()`', '`void setNumero(String numero)`'],
      ['`boolean ativo`', '`boolean isAtivo()`', '`void setAtivo(boolean ativo)`'],
    ] },
    { t: 'ul', items: [
      'O nome do getter é **`get` + NomeDoCampo** com a primeira letra maiúscula: `saldo` vira `getSaldo()`.',
      'O setter recebe **`set` + NomeDoCampo**, aceita exatamente um parâmetro do tipo do campo e devolve `void`.',
      'Campo `boolean` usa **`is`** no lugar de `get`: `isAtivo()`, `isVazio()` — é o padrão que você vai ver em qualquer código Java que ler.',
      'O tipo do getter **sempre** é o tipo do campo, e o getter **nunca** recebe parâmetros.',
      'Getters e setters são `public`: a razão de existirem é serem a porta oficial da classe (modificadores de acesso da aula 4).',
    ] },
    { t: 'p', text: 'Um detalhe que parece bobo e derruba muita prova: `void setNome()` **sem parâmetro** não é setter, é um método qualquer — e `String getNome(String outro)` também não é getter, porque recebe argumento. Se a assinatura não bater com a linha da tabela, o nome está errado.' },

    { t: 'h2', text: 'Validação no ponto de entrada: rejeitar antes de gravar' },
    { t: 'p', text: 'A regra é simples: **nenhum valor é gravado antes de ser aprovado**. O setter testa a condição com um `if` e, quando o dado é inaceitável, lança uma `IllegalArgumentException` (classe que você já viu na aula 4) com uma mensagem que diga **o que era esperado e o que veio**. Assim o erro estoura exatamente na linha que passou o dado ruim, e não três telas depois.' },
    { t: 'code', lang: 'java', caption: 'Cliente.java (setters com validação e normalização)', code: `public class Cliente {
    private String nome;
    private String email;

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public void setNome(String nome) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("Nome nao pode ser vazio");
        }
        this.nome = nome.trim();
    }

    public void setEmail(String email) {
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Email invalido: " + email);
        }
        this.email = email.trim().toLowerCase();
    }
}` },
    { t: 'p', text: 'Vamos ao detalhe de cada trecho. Na condição `if (nome == null || nome.isBlank())`, o `== null` vem **primeiro** porque `nome.isBlank()` lançaria `NullPointerException` se o valor fosse nulo — o operador `||` avalia da esquerda para a direita e para no primeiro verdadeiro. A linha `this.nome = nome.trim();` só executa se o dado passou no teste, e o `trim()` remove espaços das pontas: `" Ana "` vira `"Ana"`. No `setEmail`, `!email.contains("@")` é a checagem de formato mínima, e `this.email = email.trim().toLowerCase();` **normaliza** a caixa, de modo que `"ANA@EMAIL.COM"` e `"ana@email.com"` viram a mesma string — essencial porque comparação de texto com `equals` é sensível a maiúsculas.' },
    { t: 'p', text: 'Repare também na mensagem `"Email invalido: " + email`: incluir o valor recebido transforma a mensagem em um mapa do erro — quem chama o setter descobre na hora se o problema foi `null`, string vazia ou formato sem `@`. E a exceção é de **tempo de execução**: o programa compila normalmente, mas para na linha do chamador, que pode capturá-la com `try`/`catch` (módulo 1) ou corrigir o dado.' },
    { t: 'note', kind: 'warn', title: 'Validação não é só checar o tipo', text: 'O compilador já garante que `setSaldo(double)` recebe um número. A validação do setter trata do que o compilador não sabe: **regra de negócio** (saldo não pode ser negativo), **formato** (email precisa de `@`) e **limpeza** (espaços acidentais). Se o seu `if` só repete o que o tipo já garante, ele não está validando nada.' },
    { t: 'code', lang: 'java', caption: 'Cliente.java (construtor delegando a validação para os setters)', code: `public class Cliente {
    private String nome;
    private String email;

    public Cliente(String nome, String email) {
        setNome(nome);
        setEmail(email);
    }

    // getters e setters da seção anterior
    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public void setNome(String nome) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("Nome nao pode ser vazio");
        }
        this.nome = nome.trim();
    }

    public void setEmail(String email) {
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Email invalido: " + email);
        }
        this.email = email.trim().toLowerCase();
    }
}` },
    { t: 'p', text: 'A linha decisiva deste exemplo é `setNome(nome);` dentro do construtor: ela faz o construtor **passar pelo mesmo filtro** dos setters em vez de repetir as checagens. Resultado: existe um único lugar no arquivo onde a regra de nome está escrita; mudou a regra, mudou em um ponto só. É a aplicação prática daquele "um único balcão" da introdução — e você já viu o padrão de delegação com `this(...)` na aula 3; aqui quem delega é o construtor, e quem recebe é o método de acesso.' },

    { t: 'h2', text: 'Campos sem setter: leitura sem escrita' },
    { t: 'p', text: 'Nem todo campo que pode ser lido deve poder ser escrito. O saldo de uma conta é o exemplo clássico: se existir `setSaldo`, qualquer pessoa do sistema pula `depositar` e `sacar`, que são os métodos com regra de negócio (valor positivo, saldo suficiente). Sem setter, o saldo **só** muda pelos caminhos autorizados — o encapsulamento vira garantia de verdade.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (versão fechada da aula)', code: `public class ContaBancaria {
    private String titular;
    private String numero;
    private double saldo;

    public ContaBancaria(String titular, String numero, double saldoInicial) {
        setTitular(titular);
        setNumero(numero);
        if (saldoInicial < 0) {
            throw new IllegalArgumentException("Saldo inicial negativo: " + saldoInicial);
        }
        this.saldo = saldoInicial;
    }

    public String getTitular() {
        return titular;
    }

    public void setTitular(String titular) {
        if (titular == null || titular.isBlank()) {
            throw new IllegalArgumentException("Titular nao pode ser vazio");
        }
        this.titular = titular.trim();
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        if (numero == null || numero.length() != 4) {
            throw new IllegalArgumentException("Numero deve ter 4 caracteres: " + numero);
        }
        this.numero = numero;
    }

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("Deposito deve ser positivo: " + valor);
        }
        saldo = saldo + valor;
    }

    public void sacar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("Saque deve ser positivo: " + valor);
        }
        if (valor > saldo) {
            throw new IllegalArgumentException("Saldo insuficiente para sacar " + valor);
        }
        saldo = saldo - valor;
    }
}` },
    { t: 'p', text: 'Percorra a classe: **existe `getSaldo()` e não existe `setSaldo()`** — a leitura é aberta, a escrita passa por `depositar` e `sacar`, e ambos recusam valor não positivo (linhas `if (valor <= 0)`), com `sacar` acrescentando a checagem `if (valor > saldo)` antes de subtrair. Já `titular` e `numero` mantêm setter porque corrigir um cadastro é operação legítima, e as validações delas estão nos próprios setters — repare que o construtor chama `setTitular(titular);` e `setNumero(numero);`, reaproveitando a regra; só o saldo recebe checagem direta, porque dele não existe setter.' },
    { t: 'p', text: 'Um critério prático para decidir na dúvida: pergunte **"existe alguma regra que este campo precisa obedecer ao mudar?"** Se sim, o setter valida. Se mudar esse campo diretamente **quebraria o objeto** (saldo), o campo fica sem setter e a mudança acontece por método de negócio. Se o campo é simplesmente informação de cadastro, getter e setter com validação mínima bastam.' },

    { t: 'h2', text: 'Onde validar: mapa de decisão' },
    { t: 'p', text: 'Valores errados aparecem em pontos diferentes, e cada ponto tem seu lugar de defesa. Use esta tabela como referência enquanto o seu sistema crescer.' },
    { t: 'table', headers: ['Que regra existe', 'Onde ela é aplicada', 'Exemplo do módulo'], rows: [
      ['Formato e nulidade de um campo', 'No setter, antes de `this.campo = ...`', '`setNumero` exigindo 4 caracteres'],
      ['Valor inicial de um objeto', 'No construtor (delegando ao setter)', '`saldoInicial < 0` lança exceção'],
      ['Regra que depende de outro campo', 'No método de negócio, não no setter', '`sacar` conferindo `valor > saldo`'],
      ['Dado que não é digitado, e sim calculado', 'Em método com retorno, sem setter', 'Um saldo derivado de movimentações'],
    ] },
    { t: 'p', text: 'A terceira linha é a mais importante: `setSaldo` nunca resolveria o saque, porque saque é **valor contra saldo**, dois campos em jogo. Regras combinadas pertencem a métodos como `depositar` e `sacar`; o setter cuida do campo isolado. Quando essa divisão ficar clara, você terá a base dos invariantes que a aula 6 usa para criar constantes de classe e, mais adiante, das classes imutáveis.' },
    { t: 'divider' },
    { t: 'quote', text: 'Getter lê, setter aprova. Campo que não pode mudar por fora não tem setter — e regra de negócio mora em método de negócio, nunca na atribuição.' },
  ],

  commonMistakes: [
    {
      title: 'Escrever o setter primeiro e validar depois (ou nunca)',
      text: 'O mais comum é gerar `setSaldo(double saldo) { this.saldo = saldo; }` e só lembrar da regra quando o sistema grava um saque de valor negativo. Crie o setter já com o `if` e a mensagem de erro: uma linha de validação escrita no momento em que a regra está na sua cabeça vale mais que uma tarefa em backlog.',
    },
    {
      title: 'Criar setter para o saldo achando que é formalidade',
      text: 'Com `setSaldo` público, `depositar` e `sacar` viram decoração: qualquer código define o saldo direto e as regras de valor positivo e saldo suficiente são contornadas. Se o campo só pode mudar por um caminho autorizado, não existe setter para ele — apenas getter.',
    },
    {
      title: 'Validar só no construtor e deixar o setter aberto',
      text: 'O construtor confere o dado na criação, mas um `setEmail("qualquer coisa")` chamado depois grava sem checar nada e a validação inicial vira teatro. A regra precisa viver no setter; o construtor é quem deve **chamar** o setter, e não duplicar (ou pior, esquecer) a checagem.',
    },
    {
      title: 'Esquecer null e espaços na validação de texto',
      text: 'Testar apenas `nome.isEmpty()` derruba o programa com `NullPointerException` quando o argumento é `null`, e validar sem `trim()` aceita `"   "` como nome preenchido. Comece sempre por `valor == null || valor.isBlank()` e grave o valor já normalizado com `trim()`.',
    },
    {
      title: 'Engolir a exceção no setter',
      text: 'Escrever `catch` vazio ou simplesmente não lançar nada quando o dado é inválido faz a classe aceitar o lixo em silêncio — o bug migra para um lugar distante e fica ainda mais caro de achar. Lance `IllegalArgumentException` com mensagem descritiva e deixe quem chamou decidir o que fazer.',
    },
  ],

  bestPractices: [
    {
      title: 'Delegar a validação do construtor para o setter',
      text: 'Quando o construtor recebe dados digitados, chame os próprios setters dentro dele: `setNome(nome);`. Você garante que todo objeto nasce validado sem duplicar a checagem, e qualquer mudança de regra vale para criação e atualização ao mesmo tempo.',
    },
    {
      title: 'Mensagem de erro dizendo o esperado e o recebido',
      text: '"Numero deve ter 4 caracteres: 12" é diagnosticável em segundos; "dados inválidos" obriga a pessoa a colocar um ponto de parada e investigar. Sempre que lançar `IllegalArgumentException`, concatene o valor rejeitado na mensagem.',
    },
    {
      title: 'Normalizar uma vez, no ponto de entrada',
      text: 'Espaços, caixa alta e acentuação variável devem ser resolvidos no setter (`trim()`, `toLowerCase()`), nunca em cada lugar que lê o dado. Assim comparações posteriores com `equals` funcionam sem guardar regras espalhadas pelo código.',
    },
    {
      title: 'Getter só para o que realmente será lido',
      text: 'Não gere getter automático para cada campo "porque pode ser útil": cada método público é superfície que você tem que manter e defender. Exponha `getSaldo()` porque o extrato precisa; se um campo é detalhe interno, deixe-o privado sem acesso.',
    },
    {
      title: 'Devolver valor pronto, não o estado interno a mercê',
      text: 'Getter de `String` devolve o próprio objeto, seguro porque `String` é imutável. Já para arrays como o `extrato` da aula 2, copie as posições para um array novo antes de devolver, senão quem chama altera o histórico por fora e o encapsulamento cai.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto: getter lê, setter aprova — e a validação mora no ponto exato por onde o dado entra.' },
    { t: 'ul', items: [
      'A convenção Java é **`get` + Campo** para leitura e **`set` + Campo(valor)** para escrita; campo `boolean` usa **`is`** (`isAtivo()`).',
      'Getter não recebe parâmetros e devolve o tipo do campo; setter aceita um parâmetro e devolve `void`.',
      'Validação usa `if` **antes** de `this.campo = ...` e, quando o dado é inválido, lança **`IllegalArgumentException`** com mensagem que mostra o valor recebido.',
      'Textos sempre passam por **`null` + `isBlank()`** e são gravados **`trim()`** (e `toLowerCase()` para email), evitando `NullPointerException` e comparações que falham.',
      'Campo cuja mudança é regra de negócio (**saldo**) fica **sem setter**: só `depositar` e `sacar` o alteram.',
      'Construtor delega a validação ao setter (`setNome(nome);`), mantendo **um único lugar** para cada regra.',
      'Regra que envolve dois campos (`valor > saldo`) pertence ao método de negócio, não ao setter.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você aprende a declarar o que a classe inteira compartilha (`static`) e o que não pode mudar depois de definido (`final`) — constantes, contadores e campos que nascem fixos.' },
  ],

  exercises: [
    {
      id: 'm2l05e1',
      type: 'mc',
      question: 'A classe ContaBancaria tem os atributos titular (String), numero (String) e saldo (double). Quais deles devem ficar SEM setter público?',
      options: [
        'Nenhum: todos precisam de setter para o sistema funcionar',
        'Apenas o saldo, porque ele deve mudar somente por depositar e sacar',
        'Apenas o titular, porque nome de pessoa não se altera',
        'Apenas o numero, porque é um String muito curto',
      ],
      answer: 1,
      explanation: 'O **saldo** só pode mudar pelos métodos de negócio (`depositar` e `sacar`), que validam valor positivo e saldo suficiente — um `setSaldo` livre contornaria as duas regras. Titular e numero são dados de cadastro com correção legítima, então recebem setter **com validação** (a alternativa que diz que nome nunca muda está errada: erros de digitação precisam ser corrigidos). "Nenhum" seria voltar ao problema da aula 4, de atributos expostos.',
    },
    {
      id: 'm2l05e2',
      type: 'tf',
      question: 'Se o construtor da classe já valida o nome recebido, o método setNome pode simplesmente fazer this.nome = nome; sem conferir novamente.',
      answer: false,
      explanation: 'O construtor valida **apenas o instante da criação**: depois, qualquer código pode chamar `cliente.setNome("   ")` e gravaria um nome inválido. A regra precisa viver no setter, que é o ponto por onde **toda** escrita passa; o construtor deve chamar `setNome(nome)` para reaproveitar a mesma checagem em vez de duplicá-la ou esquecê-la.',
    },
    {
      id: 'm2l05e3',
      type: 'code',
      question: 'Analise a classe abaixo e o trecho do main. O que acontece quando o programa executa?',
      code: `public class ContaBancaria {
    private String numero;

    public ContaBancaria() {
    }

    public String getNumero() {
        return numero;
    }

    public void setNumero(String numero) {
        if (numero == null || numero.length() != 4) {
            throw new IllegalArgumentException("Numero deve ter 4 caracteres");
        }
        this.numero = numero;
    }

    public static void main(String[] args) {
        ContaBancaria conta = new ContaBancaria();
        conta.setNumero(null);
        System.out.println("chegou aqui");
    }
}`,
      lang: 'java',
      options: [
        'Erro de compilação: não se passa null para um parâmetro String',
        'O número fica null, a condição não é atingida e "chegou aqui" é impresso',
        'Compila, mas a chamada lança IllegalArgumentException e "chegou aqui" não é impresso',
        'O compilador substitui null por uma string vazia e o teste falha depois',
      ],
      answer: 2,
      explanation: 'Aceitar `null` em `String` é perfeitamente legal em tempo de compilação, então não há erro de build. Na execução, a condição `numero == null` é **verdadeira** (o `||` nem precisa avaliar o resto), o `throw` dispara `IllegalArgumentException` e o fluxo **interrompe na linha da chamada** — o `println` seguinte não executa. Sem um `try`/`catch` tratando essa exceção, o programa encerra com o stack trace. "O número fica null" falha porque a atribuição `this.numero = numero;` só acontece depois do teste, e o compilador não faz substituição alguma de valores.',
    },
    {
      id: 'm2l05e4',
      type: 'short',
      question: 'Explique por que a classe ContaBancaria não deveria expor um método setSaldo(double saldo).',
      keywords: [
        ['depositar', 'sacar'],
        ['regra', 'valida', 'validacao', 'validação', 'negocio', 'negócio'],
        ['saldo', 'valor'],
      ],
      answerText: 'Porque o saldo deve mudar apenas pelos métodos depositar e sacar, que aplicam as regras de valor positivo e saldo suficiente; um setSaldo público permitiria gravar qualquer valor e contornar essas regras.',
      explanation: 'A chave é **quem tem o poder de mudar o estado**: sem setter, os únicos caminhos de escrita são `depositar` (exige valor positivo) e `sacar` (exige valor positivo e menor ou igual ao saldo), de modo que o objeto nunca entra em estado inválido. A leitura continua aberta por `getSaldo()`. Criar `setSaldo` "por padrão" transforma as duas regras em sugestão — qualquer código externo grava `-5000` e nenhum método fica sabendo.',
    },
    {
      id: 'm2l05e5',
      type: 'code',
      question: 'Um iniciante precisou de acesso ao campo boolean ativo e ao campo String nome de uma classe Cliente. Qual conjunto de assinaturas está correto segundo a convenção Java?',
      code: `public class Cliente {
    private boolean ativo;
    private String nome;
}`,
      lang: 'java',
      options: [
        '`boolean getAtivo()` e `String getNome(String padrao)`',
        '`boolean isAtivo()` e `void setNome(String nome)`',
        '`boolean ativo()` e `void nome(String nome)`',
        '`boolean isAtivo()` e `void setNome()`',
      ],
      answer: 1,
      explanation: 'O campo `boolean` usa o prefixo **`is`** (`isAtivo()`) em vez de `get`, e `setNome` precisa receber exatamente o valor a gravar (`void setNome(String nome)`). A opção 1 erra ao usar `get` no boolean e acrescenta parâmetro ao getter de nome, que **nunca** recebe argumentos. A opção 3 segue convenção de outra linguagem, não a do Java. A opção 4 acerta o `isAtivo()` mas deixa `setNome()` sem parâmetro — isso não compila como setter, pois não há valor a atribuir.',
    },
  ],

  challenge: {
    id: 'm2l05c1',
    title: 'Cliente com todos os portões trancados',
    fileName: 'Cliente.java',
    prompt: `Crie o arquivo Cliente.java com a classe Cliente usando encapsulamento e validação completa. Requisitos:
1. Atributos private: String nome, String email e double saldo.
2. Construtor Cliente(String nome, String email, double saldo) que delega a validação de texto aos setters (setNome e setEmail) e só então atribui o saldo, recusando saldo negativo com IllegalArgumentException.
3. setNome: recusa null ou texto que, com trim(), fique vazio; grava o valor já com trim().
4. setEmail: recusa null ou texto sem "@"; grava com trim() e em letras minúsculas.
5. getSaldo() existe, mas NÃO pode existir setSaldo: o saldo só muda por depositar(double) — que recusa valor não positivo — e por sacar(double) — que também exige saldo suficiente; ambos lançam IllegalArgumentException quando a regra falha.
6. Método exibirDados() imprime a linha no formato Nome: <nome> - Email: <email> - Saldo: R$ <saldo>.
7. No main, crie um cliente com dados válidos e imprima os dados; depois tente setNome("   ") dentro de um try/catch e imprima a mensagem da exceção com System.out.println(e.getMessage()).`,
    starterCode: `public class Cliente {
    // declare os tres atributos private aqui

    public Cliente(String nome, String email, double saldo) {
        // delegue setNome e setEmail; valide o saldo
    }

    // getters dos tres campos

    // setNome e setEmail com validacao e normalizacao

    public void depositar(double valor) {
        // recuse valor nao positivo
    }

    public void sacar(double valor) {
        // recuse valor nao positivo e saldo insuficiente
    }

    public void exibirDados() {
        // imprima: Nome: ... - Email: ... - Saldo: R$ ...
    }

    public static void main(String[] args) {
        // cliente valido + tentativa invalida dentro de try/catch
    }
}`,
    criteria: [
      'Os três atributos são declarados como private e nenhum deles é acessado de fora da classe',
      'O construtor chama setNome e setEmail antes de atribuir e recusa saldo inicial negativo com exceção',
      'setNome valida null e texto vazio com isBlank() e grava o valor normalizado com trim()',
      'setEmail exige a presença de "@" e grava o endereço com trim() e letras minúsculas',
      'A classe declara getSaldo() e depositar/sacar, e não possui nenhum método setSaldo',
      'O main cria um cliente válido, imprime os dados e envolve a chamada inválida em try/catch imprimindo e.getMessage()',
    ],
    modelSolution: [
      { t: 'p', text: 'Uma solução de referência. Repare em dois pontos: o construtor **não repetiu** as checagens de texto — ele delega aos setters — e não existe `setSaldo` em lugar algum, de modo que o saldo só é alterado pelos dois métodos de negócio.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'Cliente.java',
        code: `public class Cliente {
    private String nome;
    private String email;
    private double saldo;

    public Cliente(String nome, String email, double saldo) {
        setNome(nome);
        setEmail(email);
        if (saldo < 0) {
            throw new IllegalArgumentException("Saldo inicial negativo: " + saldo);
        }
        this.saldo = saldo;
    }

    public String getNome() {
        return nome;
    }

    public String getEmail() {
        return email;
    }

    public double getSaldo() {
        return saldo;
    }

    public void setNome(String nome) {
        if (nome == null || nome.isBlank()) {
            throw new IllegalArgumentException("Nome nao pode ser vazio");
        }
        this.nome = nome.trim();
    }

    public void setEmail(String email) {
        if (email == null || !email.contains("@")) {
            throw new IllegalArgumentException("Email invalido: " + email);
        }
        this.email = email.trim().toLowerCase();
    }

    public void depositar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("Deposito deve ser positivo: " + valor);
        }
        saldo = saldo + valor;
    }

    public void sacar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("Saque deve ser positivo: " + valor);
        }
        if (valor > saldo) {
            throw new IllegalArgumentException("Saldo insuficiente: " + valor);
        }
        saldo = saldo - valor;
    }

    public void exibirDados() {
        System.out.println("Nome: " + nome + " - Email: " + email
                + " - Saldo: R$ " + saldo);
    }

    public static void main(String[] args) {
        Cliente ana = new Cliente("  Ana Silva  ", "ANA@EMAIL.COM", 250.0);
        ana.exibirDados();

        try {
            ana.setNome("   ");
        } catch (IllegalArgumentException e) {
            System.out.println("Erro capturado: " + e.getMessage());
        }
    }
}`,
      },
      { t: 'p', text: 'A saída esperada é `Nome: Ana Silva - Email: ana@email.com - Saldo: R$ 250.0` (repare que os espaços sumiram e o email ficou em minúsculas) e, em seguida, `Erro capturado: Nome nao pode ser vazio`. Se aparecer `Nome:   Ana Silva  `, o `trim()` não foi aplicado; se o e-mail aparecer com maiúsculas, a normalização falhou; e se o programa encerrar com stack trace em vez de imprimir a segunda linha, o `try`/`catch` não envolveu a chamada inválida.' },
    ],
  },
}
