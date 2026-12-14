export default {
  id: 'm2l06',
  moduleId: 'm2',
  number: 6,
  title: 'static e final',
  durationMinutes: 30,

  objectives: [
    'Distinguir membros de instância de membros estáticos de classe',
    'Declarar atributos e métodos `static` compartilhados por todos os objetos',
    'Criar constantes com `static final` seguindo a convenção de nomes',
    'Aplicar `final` em variáveis locais, parâmetros, atributos, métodos e classes',
    'Explicar por que o método `main` é declarado com `static`',
  ],

  prerequisites: [
    'Ter concluído a aula "Getters, setters e validação de dados"',
    'Saber declarar classes com atributos, construtores, getters e métodos',
    'Diferenciar variável local de atributo de instância',
    'Ter compilado e executado programas com os comandos javac e java',
  ],

  intro: [
    { t: 'p', text: 'Seu sistema bancário já cria `ContaBancaria` objeto por objeto. Agora surge um pedido de negócio: **quantas contas já foram abertas no total?** Cada objeto conhece o próprio titular e o próprio saldo, mas nenhum deles sabe quantos irmãos existem. Somar isso dentro de um atributo comum falharia: `private int totalDeContas = 0;` daria a **cada** conta um contador particular, começando sempre do zero.' },
    { t: 'p', text: 'Java resolve o caso com a palavra-chave **`static`**: membros que pertencem à **classe**, não a cada objeto. Nesta aula você também conhece o **`final`**, que declara "isto não será alterado depois de definido" — a base das constantes, dos campos que nascem fixos e da proteção contra sobrescrita que você usa na aula seguinte.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (a tentativa que não conta o total)', code: `public class ContaBancaria {
    private String titular;
    private int totalDeContas = 0;   // zera para CADA nova conta

    public ContaBancaria(String titular) {
        this.titular = titular;
        this.totalDeContas = this.totalDeContas + 1;
    }
}` },
    { t: 'p', text: 'Na linha `private int totalDeContas = 0;`, o valor inicial é aplicado a **cada objeto** criado pelo `new`. Depois de abrir duas contas, a primeira ainda exibiria `1` e a segunda também — dois contadores independentes, quando o negócio pedia **um único número do banco inteiro**.' },
    { t: 'note', kind: 'tip', title: 'A analogia do balcão', text: 'O caixa de um banco tem um caderno de ocorrências **para o balcão inteiro** (pertence ao local) e cada cliente tem o próprio extrato (pertence à pessoa). `static` é o caderno do balcão: existe um só, servindo a todos que passam por ali.' },
  ],

  theory: [
    { t: 'h2', text: 'Dois mundos: o que é do objeto e o que é da classe' },
    { t: 'p', text: 'Cada objeto criado com `new` recebe **seu próprio espaço** com os atributos declarados na classe — por isso `titular` de Ana não muda o de Bruno. Já um membro marcado com **`static`** existe **uma única vez**, criado junto com o carregamento da classe, e é compartilhado por todos os objetos. A consequência é simples de enxergar: alterar um atributo estático por qualquer objeto afeta a todos ao mesmo tempo.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (contador real, pertencente à classe)', code: `public class ContaBancaria {
    private static int totalDeContas = 0;
    private String titular;

    public ContaBancaria(String titular) {
        this.titular = titular;
        totalDeContas = totalDeContas + 1;
    }

    public static int getTotalDeContas() {
        return totalDeContas;
    }

    public String getTitular() {
        return titular;
    }

    public static void main(String[] args) {
        new ContaBancaria("Ana");
        new ContaBancaria("Bruno");
        System.out.println(ContaBancaria.getTotalDeContas());
    }
}` },
    { t: 'p', text: 'A linha `private static int totalDeContas = 0;` declara o contador **da classe**: só existe um, e o `= 0` roda uma vez. Na linha `totalDeContas = totalDeContas + 1;` do construtor, note que **não há `this.`** — o contador não é do objeto que está nascendo, é da classe inteira, então o acesso é direto pelo nome. O método `getTotalDeContas()` também é `static` porque ele lê um dado `static`: assim a chamada `ContaBancaria.getTotalDeContas()` na última linha funciona **sem objeto nenhum**, apenas pela referência à classe. A saída esperada é `2`.' },
    { t: 'note', kind: 'info', title: 'Atributo estático mutável é estado global', text: 'O contador é um estado compartilhado por todo o programa: quem quer ler usa `ContaBancaria.getTotalDeContas()`, e qualquer código pode lê-lo (mas só a classe pode escrever, pois o campo é `private`). Use `static` somente quando o dado é **verdadeiramente único no sistema** — saldo, titular e número de conta nunca o são.' },

    { t: 'h2', text: 'Métodos static: funcionam sem objeto' },
    { t: 'p', text: 'Um método `static` é chamado **pelo nome da classe** (`ContaBancaria.getTotalDeContas()`), e não por um objeto. Isso traz uma restrição que o compilador cobra com firmeza: **método estático não enxerga o objeto algum**, portanto não pode ler atributos de instância, não pode chamar métodos de instância e não tem `this` disponível. É também a resposta à pergunta de toda a vida: `main` é `static` porque a JVM precisa disparar o programa **antes de existir qualquer objeto** da sua classe.' },
    { t: 'code', lang: 'java', caption: 'CalculosBancarios.java (classe utilitária)', code: `public class CalculosBancarios {
    private CalculosBancarios() {
    }

    public static double jurosDePoupanca(double saldo, int meses) {
        if (saldo <= 0 || meses <= 0) {
            return 0.0;
        }
        return saldo * 0.005 * meses;
    }
}` },
    { t: 'p', text: 'Três pontos desta classe. `private CalculosBancarios() { }` é um construtor que **ninguém de fora pode chamar** — com ele, `new CalculosBancarios()` não compila e a classe vira apenas um espaço para métodos, sem objetos (a existência de construtores você dominou na aula 3). O método `jurosDePoupanca` é `static`, então o uso é `CalculosBancarios.jurosDePoupanca(1000.0, 3)` — sem `new`. E a guarda `if (saldo <= 0 || meses <= 0)` devolve `0.0` antes de calcular, aplicando a mesma disciplina de validação da aula anterior.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (erro clássico: static lendo instância)', code: `public class ContaBancaria {
    private double saldo;

    public void depositar(double valor) {
        saldo = saldo + valor;
    }

    public static void imprimirSaudacao() {
        System.out.println("Saldo atual: " + saldo);
    }
}` },
    { t: 'p', text: 'A linha `System.out.println("Saldo atual: " + saldo);` dentro de `imprimirSaudacao` **não compila**. A mensagem é `non-static variable saldo cannot be referenced from a static context`: como o método é `static`, ele pode ser executado sem que exista objeto, e nesse instante **qual saldo?** — cada objeto tem o seu. O mesmo vale para `this` dentro de método estático (a aula 3 já havia adiantado essa restrição). A correção é transformar o método em comum, se ele precisa do objeto, ou ler o dado por um parâmetro.' },

    { t: 'h2', text: 'Constantes com static final' },
    { t: 'p', text: 'A combinação **`static final`** declara uma constante: pertence à classe (existe uma só) e não pode ser reatribuída depois de definida. Em Java, a convenção de nome é **TODA MAIÚSCULA COM UNDERSCORE** entre as palavras — quem lê reconhece a constante na hora, mesmo sem ver a declaração.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (constantes do sistema bancário)', code: `public class ContaBancaria {
    public static final double TAXA_SAQUE = 2.5;
    public static final String NOME_DO_BANCO = "Java Academy Bank";

    private String titular;
    private double saldo;

    public ContaBancaria(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
    }

    public double sacarComTaxa(double valor) {
        return valor + TAXA_SAQUE;
    }

    public static void main(String[] args) {
        System.out.println(NOME_DO_BANCO);
        System.out.println(TAXA_SAQUE);
    }
}` },
    { t: 'p', text: 'Na declaração `public static final double TAXA_SAQUE = 2.5;`, `public` permite o acesso de qualquer código, `static` faz com que a constante seja lida como `ContaBancaria.TAXA_SAQUE` (mesmo sem objeto) e `final` impede qualquer tentativa de reatribuição — escrever `ContaBancaria.TAXA_SAQUE = 5.0;` em algum lugar do projeto derruba a compilação com `cannot assign a value to final variable TAXA_SAQUE`. Note o uso dentro de `sacarComTaxa`: o nome aparece sozinho, sem `this.` (não é atributo do objeto) e sem prefixo de classe (estamos dentro da própria classe). No `main`, `NOME_DO_BANCO` e `TAXA_SAQUE` são acessados direto porque o próprio `main` é estático.' },
    { t: 'p', text: 'Por que protetê-las com `final`? Constante é justamente o valor que **não pode mudar sem ser decisão consciente**: uma taxa de saque alterada por engano em uma linha de código vira prejuízo silencioso. Com `final`, o compilador transforma qualquer atribuição acidental em erro de build — a proteção mais barata que existe.' },

    { t: 'h2', text: 'Final em variáveis locais e em parâmetros' },
    { t: 'p', text: 'O `final` também vale dentro de métodos: uma **variável local `final`** aceita exatamente **uma** atribuição, e um **parâmetro `final`** não pode ser reatribuído dentro do método. Não muda o comportamento do programa — muda o que o compilador garante e o que o leitor entende.' },
    { t: 'code', lang: 'java', caption: 'CalculosBancarios.java (final em local, parâmetro e o erro de reatribuição)', code: `public class CalculosBancarios {
    public static double saldoComJuros(double saldo, double taxa) {
        final double fator = 1.0 + taxa;
        final double resultado = saldo * fator;
        return resultado;
    }

    public static void aplicar(final double taxa) {
        double saldo = 1000.0;
        saldo = saldo * taxa;    // legal: saldo e comum
        taxa = 0.5;             // ERRO: nao pode reatribuir parametro final
    }
}` },
    { t: 'p', text: 'Na linha `final double fator = 1.0 + taxa;`, o `final` registra que `fator` é calculado uma vez e não será reescrito — leitor nenhum precisa checar isso depois. Já a linha `taxa = 0.5;` **não compila**, com a mensagem `cannot assign a value to final variable taxa`: o compilador aplica a regra na hora, evitando que um parâmetro seja trocado no meio do método sem ninguém perceber. Repare que `saldo` segue sem `final` e pode ser reatribuído normalmente — cada variável escolhe seu nível de compromisso.' },
    { t: 'note', kind: 'warn', title: 'final não congela o objeto', text: '`final` impede **trocar a referência** da variável, não alterar o conteúdo do objeto apontado. Com `final double[] extrato = new double[5];` você não pode apontar `extrato` para outro array, mas **pode** fazer `extrato[0] = 100.0;`. Imutabilidade de verdade é outro assunto, bem mais profundo.' },

    { t: 'h2', text: 'Final em atributos de instância' },
    { t: 'p', text: 'Um atributo `final` precisa ser inicializado **no construtor ou na própria declaração** e nunca mais pode ser alterado. Na prática, isso marca o dado que **nasce fixo**: o número da conta, por exemplo, é atribuído na abertura e não muda enquanto a conta existir.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java (número fixo desde o construtor)', code: `public class ContaBancaria {
    private final String numero;
    private String titular;
    private double saldo;

    public ContaBancaria(String numero, String titular) {
        if (numero == null || numero.length() != 4) {
            throw new IllegalArgumentException("Numero deve ter 4 caracteres: " + numero);
        }
        this.numero = numero;
        this.titular = titular;
        this.saldo = 0.0;
    }

    public String getNumero() {
        return numero;
    }

    public void setTitular(String titular) {
        if (titular == null || titular.isBlank()) {
            throw new IllegalArgumentException("Titular nao pode ser vazio");
        }
        this.titular = titular.trim();
    }
}` },
    { t: 'p', text: 'A linha `private final String numero;` declara o campo definitivo: ele é preenchido **uma única vez**, na linha `this.numero = numero;` do construtor, e não existe setter para ele — nem precisaria, pois qualquer tentativa de `this.numero = "9999";` depois da criação é erro de compilação. Já `titular` continua com `setTitular`, porque alterar cadastro é operação legítima. Note que a validação do número acontece **antes** de alimentar o campo `final`: não adianta descobrir que o número é inválido depois de fixá-lo.' },

    { t: 'h2', text: 'Final em métodos e classes: a trava que você usará na próxima aula' },
    { t: 'p', text: 'Os dois últimos usos do `final` só se explicam de fato quando existe herança — assunto da aula 7. Antecipando o essencial: `final` **em um método** impede que subclasse alguma o reescreva, e **em uma classe** impede que ela seja estendida. A intenção é defensiva: certas regras não podem ser trocadas por quem herdar.' },
    { t: 'table', headers: ['Onde o final aparece', 'O que ele bloqueia', 'Exemplo típico'], rows: [
      ['Variável local', 'Reatribuição dentro do método', '`final double fator = ...`'],
      ['Parâmetro', 'Reatribuição no corpo do método', '`void aplicar(final double taxa)`'],
      ['Atributo de instância', 'Mudança depois do construtor', '`private final String numero`'],
      ['Atributo `static`', 'Qualquer reatribuição (vira constante)', '`static final double TAXA_SAQUE`'],
      ['Método', 'Subclasse reescrever o comportamento', '`final void validar()`'],
      ['Classe', 'Qualquer `extends` daquela classe', '`final class DadoBancario`'],
    ] },
    { t: 'ul', items: [
      'Só faz sentido marcar um método como `final` quando existe (ou existirá) subclasse — sem herança, a trava não protege nada.',
      'Classe `final` é comum em tipos de dado simples, onde estender não faria sentido; você verá isso em cadenas de classes prontas da linguagem.',
      'O par `static` + `final` é o formato canônico de **constante** em Java; `final` sozinho é valor fixo **por objeto**.',
      'Nenhum dos usos deixa o programa mais lento: as decisões acontecem na compilação.',
    ] },
    { t: 'quote', text: 'static responde "a quem isto pertence?" com "à classe". final responde "isto pode mudar depois?" com "não". As duas palavras deixam a intenção do código explícita — e cobrada pelo compilador.' },
  ],

  commonMistakes: [
    {
      title: 'Achar que static cria uma cópia por objeto',
      text: 'Muitos iniciantes pensam que `private static int contador` gera um contador em cada conta. Existe **um só**, na classe, e escrever `this.contador` em método de instância nem é possível (não é membro do objeto). Se cada objeto precisa do seu valor, o campo não é `static`.',
    },
    {
      title: 'Ler atributo de instância dentro de método static',
      text: 'Dentro de `static`, não existe objeto nem `this`, então `System.out.println(saldo);` falha com "non-static variable saldo cannot be referenced from a static context". A saída é tornar o método comum, receber o valor por parâmetro ou, se for dado da classe mesmo, declarar o atributo como `static`.',
    },
    {
      title: 'Confundir final com imutabilidade do objeto',
      text: '`final double[] extrato = new double[5];` trava apenas a referência: a linha `extrato = new double[10];` não compila, mas `extrato[0] = 50.0;` é perfeitamente aceita e altera o conteúdo. Marcar campo como `final` e depois mexer nos elementos do array continua deixando o estado aberto a mudanças.',
    },
    {
      title: 'Usar atributo static para estado que é do cliente',
      text: 'Deixar `titular` ou `saldo` como `static` faz o valor de uma conta ser lido por todas as outras — bug que aparece só quando há mais de um objeto em cena. Atributo de conta é de instância; `static` fica reservado a contadores, limites e taxas que valem igualmente para todos.',
    },
    {
      title: 'Inicializar campo final depois do construtor',
      text: 'Tentar `this.numero = "9999";` fora do construtor gera "cannot assign a value to final variable numero". O `final` exige que a única atribuição aconteça na declaração ou no construtor — justamente para que o valor fixo seja definido no momento em que o objeto nasce, junto com as validações.',
    },
  ],

  bestPractices: [
    {
      title: 'Constantes sempre static final e em caixa alta',
      text: 'Declare `public static final double TAXA_SAQUE = 2.5;` e use `TAXA_SAQUE_COM_SUBSCORE` como padrão de nome. O formato avisa todo mundo, pela leitura, de que aquele número não muda — e o `final` garante que ninguém altere sem remover o modificador de propósito.',
    },
    {
      title: 'Classes utilitárias com construtor privado',
      text: 'Quando uma classe só oferece métodos `static` (como `CalculosBancarios`), declare o construtor como `private` para impedir `new` daquela classe. É o sinal claro de "aqui não há objeto, apenas ferramentas" — e evita instâncias sem sentido no código.',
    },
    {
      title: 'Marque como final o que não muda',
      text: 'Variável local calculada uma vez, parâmetro que só é lido e atributo que nasce fixo: todos merecem `final`. Não muda o comportamento, mas elimina a pergunta "alguém reescreveu isto?" durante a leitura e faz o compilador vigiar a regra por você.',
    },
    {
      title: 'Estado compartilhado só quando é verdadeiramente global',
      text: 'Antes de escrever `static` em um atributo, pergunte se o valor faz sentido sendo o mesmo para todas as contas ao mesmo tempo. Contador de aberturas e taxa padrão passam no teste; saldo, titular e extrato não passam em hipótese alguma.',
    },
    {
      title: 'Acesse membros estáticos pelo nome da classe',
      text: 'Escreva `ContaBancaria.getTotalDeContas()` em vez de `conta.getTotalDeContas()`: a chamada pela instância compila, mas esconde que o dado é da classe e confunde quem lê. O compilador aceita os dois; o código profissional mostra a intenção.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto: `static` define o que pertence à classe (existe uma vez para todos os objetos) e `final` define o que não pode ser reatribuído.' },
    { t: 'ul', items: [
      'Atributo `static` é **único e compartilhado**; alterá-lo por um objeto afeta a todos — por isso só serve a dados verdadeiramente globais.',
      'Método `static` é chamado **pelo nome da classe**, não tem `this` e não lê atributos de instância (erro `cannot be referenced from a static context`).',
      '`main` é `static` porque a JVM inicia o programa **antes de existir objeto** da classe principal.',
      'Constante = **`static final`** com nome em **MAIUSCULA_COM_UNDERSCORE**; reatribuir gera erro `cannot assign a value to final variable`.',
      '`final` em **variável local** e **parâmetro** aceita uma única atribuição dentro do método.',
      '`final` em **atributo de instância** exige inicialização no construtor (ou na declaração) — é o campo que nasce fixo.',
      '`final` **não** torna o objeto imutável: o conteúdo de um array `final` continua alterável.',
      '`final` em **método** bloqueia sobrescrita e em **classe** bloqueia `extends` — a trava que sustenta a aula 7.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Agora que cada tipo cuida do próprio estado, chega a hora de reutilizar: na aula seguinte você cria a classe `Conta` e faz `ContaCorrente` e `ContaPoupanca` herdarem titular, saldo e comportamento com `extends`.' },
  ],

  exercises: [
    {
      id: 'm2l06e1',
      type: 'mc',
      question: 'Na declaração `private static int totalDeContas = 0;`, o que representa `totalDeContas` para os objetos da classe?',
      options: [
        'Um contador diferente para cada objeto, começando em zero',
        'Um único valor da classe, compartilhado por todos os objetos',
        'Uma variável local disponível apenas dentro do main',
        'Uma cópia criada a cada chamada de um método comum',
      ],
      answer: 1,
      explanation: 'O `static` retira o membro do objeto e o coloca **na classe**: existe uma única instância de `totalDeContas`, carregada junto com a classe, e o incremento feito por qualquer conta é visível para todas. A opção 1 descreveria um atributo comum (sem `static`); a opção 2 estaria errada porque campo `static` não é local de método — o `main` apenas o acessa; a opção 4 confunde com variável declarada dentro de um método.',
    },
    {
      id: 'm2l06e2',
      type: 'code',
      question: 'Considere o programa completo abaixo. Qual é a saída impressa?',
      code: `public class Main {
    public static void main(String[] args) {
        ContaBancaria a = new ContaBancaria("Ana");
        ContaBancaria b = new ContaBancaria("Bruno");
        System.out.println(ContaBancaria.getTotalDeContas());
    }
}

class ContaBancaria {
    private static int total = 0;

    ContaBancaria(String titular) {
        total = total + 1;
    }

    static int getTotalDeContas() {
        return total;
    }
}`,
      lang: 'java',
      options: ['0', '1', '2', 'Erro de compilação no acesso pela classe'],
      answer: 2,
      explanation: 'O campo `private static int total = 0;` é **um só** para a classe, e o construtor soma nele a cada `new`: `a` soma para 1, `b` soma para 2. A chamada `ContaBancaria.getTotalDeContas()` é válida porque o método também é `static` — ele pode ser invocado pela referência da classe sem criar objeto. A opção "0" suporia contador por objeto (que zeraria), "1" ignoraria a segunda criação, e a opção de erro esbarra justamente na regra contrária: acessar membro **não estático** pela classe é que não compila.',
    },
    {
      id: 'm2l06e3',
      type: 'tf',
      question: 'Um método static da classe pode ler e alterar um atributo de instância da própria classe sem precisar de um objeto, porque o método pertence à classe.',
      answer: false,
      explanation: 'Método `static` roda **sem objeto algum**, e o atributo de instância **só existe dentro de um objeto** — não há a qual saldo ou titular a instrução se referiria. Por isso o compilador responde "non-static variable cannot be referenced from a static context". Para usar o dado de um objeto, transforme o método em comum ou receba o valor por parâmetro.',
    },
    {
      id: 'm2l06e4',
      type: 'short',
      question: 'Explique a diferença entre um atributo static e um atributo de instância, citando um exemplo de cada no sistema bancário.',
      keywords: [
        ['classe', 'compartilh', 'unico', 'único', 'todos os objetos', 'uma vez'],
        ['objeto', 'instancia', 'instância', 'cada conta', 'por conta'],
        ['contador', 'titular', 'saldo', 'taxa'],
      ],
      answerText: 'O atributo static pertence à classe: existe um só, compartilhado por todos os objetos, como o contador de contas abertas (totalDeContas). O atributo de instância existe em cada objeto com seu próprio valor, como o saldo ou o titular de cada conta.',
      explanation: 'A resposta certa separa os dois por **propriedade**: `static` é da classe, então mudar em um lugar vale para todos (contador de aberturas, taxa padrão do banco); de instância é por objeto, então cada `ContaBancaria` tem o próprio `saldo` sem afetar as demais. Um erro comum é responder apenas "static é compartilhado" sem citar exemplos — dizer de quem é a memória é o que prova o entendimento.',
    },
    {
      id: 'm2l06e5',
      type: 'code',
      question: 'O trecho abaixo foi escrito por um colega. Qual linha impede a compilação do programa?',
      code: `public class Main {
    public static void main(String[] args) {
        final double taxa = 0.01;
        double saldo = 1000.0;

        taxa = 0.02;
        saldo = saldo * 2;

        System.out.println(taxa + " - " + saldo);
    }
}`,
      lang: 'java',
      options: [
        'A linha `final double taxa = 0.01;`, porque variável final não pode ser inicializada',
        'A linha `taxa = 0.02;`, porque `taxa` é `final` e já recebeu valor',
        'A linha `saldo = saldo * 2;`, porque `saldo` também deveria ser final',
        'A linha do `println`, porque não se imprime dois valores de uma vez',
      ],
      answer: 1,
      explanation: '`final` promete **uma única atribuição**; como `taxa` já foi inicializada na primeira linha, a reatribuição `taxa = 0.02;` é recusada com `cannot assign a value to final variable taxa`. A declaração inicial é exatamente o que o `final` exige, então ela compila; `saldo` não é `final` e pode ser reatribuído à vontade; e o `println` aceita concatenação de qualquer quantidade de valores.',
    },
  ],

  challenge: {
    id: 'm2l06c1',
    title: 'Contador e constantes do banco',
    fileName: 'ContaBancaria.java',
    prompt: `Crie o arquivo ContaBancaria.java reunindo static e final no sistema bancário. Requisitos:
1. Declare a constante public static final double TAXA_SAQUE com valor 2.5, e a constante public static final String NOME_DO_BANCO com valor "Java Academy Bank" — nomes exatamente nesse formato (maiúsculas e underscore).
2. Declare o atributo private static int totalDeContas iniciado em 0, incrementado na linha seguinte à inicialização de titular dentro do construtor.
3. Exponha o contador com o método static int getTotalDeContas() que devolve o valor atual.
4. O atributo private final String numero nasce no construtor e é validado: numero precisa ter exatamente 4 caracteres, senão lance IllegalArgumentException; depois disso, crie getNumero() e garanta que não exista nenhuma forma de alterá-lo.
5. Mantenha titular com validação em setTitular (nulo ou em branco recusado) e saldo lido apenas por getSaldo(), alterado por depositar(double) e sacar(double) com as regras das aulas anteriores.
6. No main, crie três contas com números válidos e imprima, nesta ordem: NOME_DO_BANCO, TAXA_SAQUE e a linha "Total de contas criadas: " seguida de getTotalDeContas() — a última saída deve ser 3.`,
    starterCode: `public class ContaBancaria {
    // constantes: NOME_DO_BANCO e TAXA_SAQUE

    // atributo static do contador

    private final String numero;
    private String titular;
    private double saldo;

    public ContaBancaria(String numero, String titular) {
        // valide o numero antes de gravar; incremente o contador
    }

    // getTotalDeContas(), getNumero(), getSaldo(), setTitular(...)

    // depositar(double) e sacar(double) com validacao

    public static void main(String[] args) {
        // tres contas e a impressao pedida no enunciado
    }
}`,
    criteria: [
      'As duas constantes são declaradas com public static final e nomes em caixa alta com underscore',
      'O atributo totalDeContas é static, é incrementado no construtor e é lido pelo método estático getTotalDeContas()',
      'O campo numero é private final, é validado no construtor e nenhuma linha do arquivo o reatribui depois',
      'setTitular valida nulo e texto em branco, e o saldo só muda por depositar e sacar',
      'O main cria exatamente três contas e imprime o nome do banco, a taxa e "Total de contas criadas: 3"',
      'Nenhum membro de instância é acessado a partir de um método static (o arquivo compila sem o erro de contexto estático)',
    ],
    modelSolution: [
      { t: 'p', text: 'Solução de referência. Os pontos que merecem atenção: a constante é lida sem `this.` e sem prefixo de classe dentro da própria classe, o contador é incrementado logo após a inicialização de `titular`, e o `final` de `numero` convive com a validação que acontece **antes** de gravar o valor.' },
      {
        t: 'code',
        lang: 'java',
        caption: 'ContaBancaria.java',
        code: `public class ContaBancaria {
    public static final double TAXA_SAQUE = 2.5;
    public static final String NOME_DO_BANCO = "Java Academy Bank";

    private static int totalDeContas = 0;

    private final String numero;
    private String titular;
    private double saldo;

    public ContaBancaria(String numero, String titular) {
        if (numero == null || numero.length() != 4) {
            throw new IllegalArgumentException("Numero deve ter 4 caracteres: " + numero);
        }
        if (titular == null || titular.isBlank()) {
            throw new IllegalArgumentException("Titular nao pode ser vazio");
        }
        this.numero = numero;
        this.titular = titular.trim();
        this.saldo = 0.0;
        totalDeContas = totalDeContas + 1;
    }

    public static int getTotalDeContas() {
        return totalDeContas;
    }

    public String getNumero() {
        return numero;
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
            throw new IllegalArgumentException("Saldo insuficiente: " + valor);
        }
        saldo = saldo - valor;
    }

    public static void main(String[] args) {
        new ContaBancaria("0001", "Ana");
        new ContaBancaria("0002", "Bruno");
        new ContaBancaria("0003", "Carla");

        System.out.println(NOME_DO_BANCO);
        System.out.println(TAXA_SAQUE);
        System.out.println("Total de contas criadas: " + getTotalDeContas());
    }
}`,
      },
      { t: 'p', text: 'A saída esperada é `Java Academy Bank`, `2.5` e `Total de contas criadas: 3`. Se o contador aparecer menor que 3, confira se o incremento está no construtor e não dentro de um método raramente chamado; se o número for impresso sem validação ter acontecido, revise a ordem das linhas no construtor (validar antes de gravar é inegociável). Para testar o `final`, tente acrescentar `this.numero = "9999";` depois da criação do objeto: o compilador deve recusar a linha.' },
    ],
  },
}
