export default {
  id: 'm2l10',
  moduleId: 'm2',
  number: 10,
  title: 'Classes abstratas',
  durationMinutes: 30,

  objectives: [
    'Declarar uma classe com a palavra-chave `abstract`',
    'Escrever métodos abstratos sem corpo e exigir sua implementação nas subclasses',
    'Explicar por que uma classe abstrata não pode ser instanciada',
    'Usar construtores, estado e métodos concretos (inclusive `final`) dentro de uma classe abstrata',
    'Decidir entre classe concreta e classe abstrata ao projetar uma hierarquia',
  ],

  prerequisites: [
    'Ter concluído a aula "Sobrecarga e sobrescrita de métodos"',
    'Ter concluído a aula "Herança e a palavra-chave super"',
    'Compreender polimorfismo com `Conta c = new ContaCorrente(...)` visto na aula "Polimorfismo"',
    'Saber declarar métodos com parâmetros e retorno, como na aula "Métodos: parâmetros, retorno e organização"',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior, sua `Conta` era uma classe comum: qualquer programa podia executar `new Conta("Ana", 1000.0)` e o compilador não reclamava. Mas pare para pensar: **o que é uma conta que não é corrente nem poupança?** Ela não sabe qual tarifa cobrar, não tem regra de rendimento — na prática, só existe para ser herdada.' },
    { t: 'p', text: 'A classe **abstrata** resolve exatamente isso. Com a palavra-chave `abstract`, a classe declara "eu não sou instanciável" e pode ir além: ao declarar um **método abstrato** — assinatura sem corpo —, ela obriga cada subclasse concreta a trazer a própria implementação. O erro deixa de ser descoberto em produção e passa a aparecer na compilação.' },
    { t: 'p', text: 'Nesta aula você vai transformar `Conta` em abstrata, adicionar nela o método `calcularTarifa()` sem corpo, ver `ContaCorrente` e `ContaPoupanca` cumprirem a obrigação, e aprender o que uma classe abstrata **pode** ter (construtor, atributos, métodos concretos, `final`) e o que ela **não pode** (ser criada com `new`). No final, você saberá decidir, para qualquer classe base, se ela deve ser concreta ou abstrata.' },
    { t: 'note', kind: 'tip', title: 'Contexto do módulo', text: 'Seguimos no Sistema Bancário. A `ContaCorrente` e a `ContaPoupanca` criadas na aula 7 continuam existindo; o que muda é a base da hierarquia. Na aula seguinte você verá uma ferramenta complementar — as interfaces — para o mesmo tipo de problema.' },
  ],

  theory: [
    { t: 'h2', text: 'O problema da classe base que ninguém deveria criar' },
    { t: 'p', text: 'Veja o estado atual das coisas. Como `Conta` é concreta, este programa compila e roda sem nenhum aviso — e mesmo assim é um programa sem sentido para o negócio.' },
    { t: 'code', lang: 'java', caption: 'Main.java (instanciação que não faz sentido)', code: `public class Main {
    public static void main(String[] args) {
        Conta generica = new Conta("Ana", 1000.0);
        System.out.println(generica.descrever());
    }
}` },
    { t: 'p', text: 'A linha `Conta generica = new Conta("Ana", 1000.0);` cria uma conta **sem tipo**: ela não é corrente (não cobra tarifa de saque) nem poupança (não rende). O programa até imprime um texto, mas qualquer regra de negócio que dependa do tipo da conta terá de perguntar depois "e agora, o que eu faço com essa conta genérica?". A classe base virou uma **armadilha**: o compilador permite o que o domínio proíbe.' },
    { t: 'note', kind: 'info', title: 'A intuição por trás do abstract', text: 'Uma classe abstrata diz duas coisas ao mesmo tempo: "**não me instancie diretamente**" e "**cada subclasse concreta é obrigada a completar o que eu deixei em aberto**". São dois lados da mesma moeda — e as duas promessas são verificadas pelo compilador.' },

    { t: 'h2', text: 'Classe abstrata e método abstrato' },
    { t: 'p', text: 'A palavra-chave `abstract` aparece em dois lugares com significados ligados: **na declaração da classe**, impedindo a instanciação, e **na declaração de um método**, indicando que ele não tem corpo nesta classe. Veja a `Conta` da aula anterior ganhando as duas marcas.' },
    { t: 'code', lang: 'java', caption: 'Conta.java', code: `public abstract class Conta {
    private String titular;
    private double saldo;

    public Conta(String titular, double saldoInicial) {
        this.titular = titular;
        this.saldo = saldoInicial;
    }

    public String getTitular() {
        return titular;
    }

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double valor) {
        if (valor > 0) {
            saldo += valor;
        }
    }

    public boolean sacar(double valor) {
        if (valor > 0 && saldo >= valor) {
            saldo -= valor;
            return true;
        }
        return false;
    }

    public abstract double calcularTarifa();
}` },
    { t: 'p', text: 'Analisando os pontos-chave: na **linha 1**, `public abstract class Conta` declara a classe abstrata — a palavra `abstract` vem antes de `class`, sempre. Na **linha 31**, `public abstract double calcularTarifa();` é um **método abstrato**: tem visibilidade, tipo de retorno, nome e parâmetros, mas **termina em ponto e vírgula porque não tem corpo** — nenhuma chave `{}` aqui. Todo o resto continua igual à classe concreta: atributos `private`, construtor na linha 4 e métodos concretos como `depositar` (linha 18) e `sacar` (linha 24). A classe inteira diz: "eu tenho um núcleo pronto, mas cada tipo de conta decide a própria fórmula de tarifa".' },
    { t: 'note', kind: 'warn', title: 'Método abstrato não pode ser private', text: 'Se `calcularTarifa()` fosse `private`, a subclasse nem saberia que ele existe — e não poderia implementá-lo. Métodos abstratos são `public` ou `protected`; `private` e `abstract` na mesma declaração é erro de compilação.' },

    { t: 'h2', text: 'As regras do abstract, verificadas pelo compilador' },
    { t: 'ul', items: [
      '**Não há `new` em classe abstrata**: tentar instanciar gera erro de compilação, não erro em tempo de execução. A mensagem é direta: *"Conta é abstrata; não pode ser instanciada"*.',
      '**Subclasse concreta implementa tudo**: quem não for `abstract` precisa oferecer corpo para **todos** os métodos abstratos herdados — um só esquecido já derruba a build.',
      '**Subclasse também pode ser abstrata**: uma classe `abstract` que estende outra `abstract` pode deixar métodos pendentes; a obrigação passa adiante até uma concreta.',
      '**Pode haver classe abstrata sem nenhum método abstrato**: ela continua não instanciável. Isso é útil quando a intenção é reservar a classe apenas para herança.',
      '**O método abstrato exige `@Override` nas filhas?** Não é obrigatório, mas é a prática correta: a anotação confirma que a assinatura bate com a da base.',
    ] },
    { t: 'code', lang: 'java', caption: 'Fragmento: tentativa que não compila', code: `public class Main {
    public static void main(String[] args) {
        Conta c = new Conta("Ana", 1000.0);
    }
}` },
    { t: 'p', text: 'Este trecho falha na linha 3 com a recusa do compilador: `Conta` é abstrata e não pode ser instanciada. Repare que a mensagem aponta a **linha exata** do `new` — é o compilador trabalhando por você, impedindo que a armadilha da seção anterior chegue ao seu programa. Para usar a base, você só pode criar uma das subclasses concretas, como `new ContaCorrente(...)`.' },

    { t: 'h2', text: 'As subclasses concretas cumprem a obrigação' },
    { t: 'p', text: 'Agora a obrigação vira código. `ContaCorrente` e `ContaPoupanca` já existem desde a aula 7; elas apenas ganham o corpo do método que a base passou a exigir.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `public class ContaCorrente extends Conta {
    private static final double TARIFA_FIXA = 2.50;

    public ContaCorrente(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return TARIFA_FIXA;
    }
}` },
    { t: 'p', text: 'Na linha 8, `@Override` confirma que `calcularTarifa()` substitui a declaração abstrata da base, e na linha 9 o corpo devolve a tarifa fixa de 2.50 — regra exclusiva da corrente. Se a linha 8 ou o método inteiro fossem apagados, o compilador pararia a build com *"ContaCorrente não é abstrata e não implementa o método abstrato calcularTarifa()"*. A `ContaPoupanca` cumpre a mesma obrigação com uma fórmula diferente: tarifa proporcional ao saldo.' },
    { t: 'code', lang: 'java', caption: 'ContaPoupanca.java', code: `public class ContaPoupanca extends Conta {
    private static final double TAXA_MENSAL = 0.005;

    public ContaPoupanca(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return getSaldo() * TAXA_MENSAL;
    }
}` },
    { t: 'p', text: 'Repare nas duas implementações: a assinatura é **idêntica** à da base (`public double calcularTarifa()`), e só o corpo muda — isso é sobrescrita, como na aula anterior. A diferença decisiva é que aqui **não existe escolha**: sem esse método, a classe nem compila. O método abstrato transformou uma recomendação de desenho em obrigação da linguagem.' },

    { t: 'h2', text: 'O que uma classe abstrata pode ter' },
    { t: 'p', text: 'Muita gente acha que classe abstrata é "só assinaturas". Ela é uma classe **comum com uma trava de instânciação** — e mantém quase tudo:' },
    { t: 'ul', items: [
      '**Construtor**: chamado exclusivamente por `super(...)` das subclasses. Como `new Conta(...)` não existe, é a única forma de o construtor rodar — e ele serve para inicializar o estado herdado antes de qualquer coisa na filha.',
      '**Atributos de instância**: `titular` e `saldo` são `private` na base e chegam às subclasses via getters, exatamente como numa classe concreta.',
      '**Métodos concretos com corpo**: `depositar`, `sacar`, `getTitular` continuam prontos e são reaproveitados por herança.',
      '**Métodos `final`**: um método `final` na base **não pode ser sobrescrito** — use quando a regra não pode ser alterada por nenhuma filha, como um `transferir` que sempre valida saldo antes de mover dinheiro.',
      '**Métodos e campos `static`**: pertencem à classe e continuam disponíveis, inclusive para quem só tem a referência da classe (ex.: `Conta` poderia ter um contador de contas abertas).',
    ] },
    { t: 'p', text: 'O construtor merece atenção: ele **nunca roda sozinho**. Quando você escreve `new ContaCorrente("Ana", 1000.0)`, o construtor da filha chama `super("Ana", 1000.0)` e aí o corpo do construtor da base executa, preparando `titular` e `saldo`. Só depois os métodos concretos da base ficam seguros para uso. É a mesma cascata de `super(...)` que você já conhece — apenas com a base não podendo ser o ponto de partida do `new`.' },
    { t: 'note', kind: 'tip', title: 'Classe abstrata não é interface', text: 'Classe abstrata continua podendo ter estado e construtores; uma interface (aula seguinte) declara apenas contrato de capacidade. As duas ferramentas se complementam, e no projeto do módulo você usará as duas: `extends Conta` **e** `implements Tributavel, Exportavel`.' },

    { t: 'h2', text: 'Concreta ou abstrata? E o polimorfismo em ação' },
    { t: 'p', text: 'A pergunta que decide o desenho é simples: **existe caso de uso legítimo para instanciar essa classe diretamente?** Se sim, ela é concreta. Se a classe só faz sentido como base de uma família, com um comportamento que obrigatoriamente varia por tipo, ela é abstrata — e o método que varia vira método abstrato.' },
    { t: 'table', headers: ['Aspecto', 'Classe concreta', 'Classe abstrata'], rows: [
      ['Instanciação', 'Pode ser usada com `new`', 'Não pode: erro de compilação'],
      ['Métodos abstratos', 'Não pode ter', 'Pode ter (e é para isso que existe)'],
      ['Papéis na hierarquia', 'Ponta final: cria objetos de verdade', 'Base comum: define estado, comportamento e obrigações'],
      ['Exemplo no módulo', '`ContaCorrente`, `ContaPoupanca`', '`Conta`'],
    ] },
    { t: 'p', text: 'Com a base abstrata, o polimorfismo da aula 8 fica ainda mais forte: o vetor guarda apenas o tipo `Conta`, mas cada posição executa a própria fórmula de tarifa — sem um único `if` perguntando qual é a classe.' },
    { t: 'code', lang: 'java', caption: 'Main.java (polimorfismo com a base abstrata)', code: `public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new ContaCorrente("Ana", 1000.0),
            new ContaPoupanca("Bruno", 2000.0)
        };

        double total = 0.0;
        for (int i = 0; i < contas.length; i++) {
            total = total + contas[i].calcularTarifa();
        }

        System.out.println("Total de tarifas: " + total);
    }
}` },
    { t: 'p', text: 'No laço da linha 9, `contas[i].calcularTarifa()` resolve em tempo de execução: na primeira volta roda o corpo de `ContaCorrente` (devolve 2.50) e na segunda o de `ContaPoupanca` (2000 × 0,005 = 10.0). A linha 13 imprime `Total de tarifas: 12.5`. Repare que o programa **não pode** ter criado um `new Conta` — o compilador não deixaria —, então todas as posições do vetor são garantidamente capazes de calcular tarifa. Essa garantia é o grande ganho da classe abstrata.' },
    { t: 'divider' },
    { t: 'quote', text: 'Classe abstrata é uma classe comum com trava de instanciação: ela guarda o que é comum à família e transforma o que precisa variar em obrigação de compilador.' },
  ],

  commonMistakes: [
    { title: 'Tentar instanciar a classe abstrata achando que é só aviso', text: 'Escrever `new Conta(...)` num programa com `Conta` abstrata não falha em tempo de execução nem gera valor nulo: é **erro de compilação**, e a build nem sai do javac. Em vez de contornar (removendo o `abstract`), crie a subclass concreta adequada — `new ContaCorrente(...)` — que é o que o desenho pedia.' },
    { title: 'Criar uma subclasse concreta sem implementar todos os métodos abstratos', text: 'Esquecer `calcularTarifa()` em `ContaPoupanca` derruba a compilação com a mensagem "não implementa o método abstrato". Se você ainda não tem uma fórmula para a nova subclasse, declare a própria classe como `abstract`: a obrigação fica explícita e é adiada para quem concretizar.' },
    { title: 'Achar que classe abstrata serve para esconder código', text: 'Métodos `private` da base não são visíveis às subclasses, então não servem para obrigar implementação nem para reuso via herança. O que a filha precisa ver fica `protected` ou `public`; o que só a base usa permanece `private` — confundir os dois leia a hierarquia inteira com erro de acesso.' },
    { title: 'Sobrescrever com assinatura diferente e achar que cumpriu a obrigação', text: 'Declarar `public double calcularTarifa(double saldo)` na subclasse não satisfaz `calcularTarifa()`: continua havendo método abstrato pendente e a classe não compila. A obrigação é pela assinatura **exata**. Use `@Override` sempre — ele faz o compilador apontar a divergência na linha certa.' },
  ],

  bestPractices: [
    { title: 'Transforme em abstrato o ponto que obrigatoriamente varia', text: 'Antes de marcar a classe, identifique o comportamento que cada tipo faz de um jeito diferente e extraia só esse método como abstrato. O restante (estado, getters, regras de saldo) permanece concreto e é reaproveitado — assim a base fica pequena, coesa e difícil de errar.' },
    { title: 'Mantenha o construtor da base pequeno e seguro', text: 'Como ele só roda via `super(...)`, não coloque nele regras que dependam de estado da subclasse: na cascata de construção, os campos da filha ainda não foram inicializados. Inicialize apenas o que é da base e deixe o restante para o construtor da subclasse.' },
    { title: 'Use final nos métodos que não podem mudar', text: 'Quando uma regra é inegociável para toda a família — como um `transferir` que sempre valida saldo —, declare-o `final` na base. Isso impede qualquer sobrescrita mal-intencionada e deixa o leitor do código sabendo que aquele comportamento é fixo na hierarquia.' },
    { title: 'Prefira hierarquias abstratas rasas a camadas de classe abstrata vazia', text: 'Uma cadeia de três classes abstratas sem método abstrato nenhum só confunde a leitura. Se a base não acrescenta estado, comportamento nem obrigação, ela não merece existir: junte as classes ou modele a capacidade como interface, na aula seguinte.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Classe `abstract` **não pode ser instanciada**: `new Conta(...)` é erro de compilação, apontado na linha do próprio `new`.',
      'Método **abstrato** tem assinatura e **não tem corpo** (termina em `;`) e deve ser `public` ou `protected` — nunca `private`.',
      'Subclasse concreta é **obrigada** a implementar todos os métodos abstratos herdados; se não puder, ela própria deve ser `abstract`.',
      'A classe abstrata continua tendo **construtor** (chamado por `super(...)`), atributos privados, métodos concretos, `final` e `static`.',
      'O construtor da base roda **apenas** quando uma subclasse é criada — é assim que o estado herdado nasce inicializado.',
      'Para decidir, pergunte: **existe uso legítimo para `new` nessa classe?** Não → abstrata; sim → concreta.',
      'O método abstrato é o **ponto de variação** da família: `calcularTarifa()` devolve 2.50 na corrente e 0,5% do saldo na poupança, e o laço do `Main` nem sabe disso.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 11 você conhece as **interfaces**: quando a capacidade que queremos exigir não vem de uma família com estado compartilhado (como `Tributavel` ou `Exportavel`), o contrato certo é declarado em interface — e aí `ContaCorrente` fará `extends Conta implements Tributavel, Exportavel`.' },
  ],

  exercises: [
    {
      id: 'm2l10e1',
      type: 'mc',
      question: 'Dado `public abstract class Conta { ... }`, o que acontece ao escrever `Conta c = new Conta("Ana", 1000.0);`?',
      options: [
        'O programa roda e a variável `c` recebe todos os atributos com valor nulo',
        'O compilador recusa o código, porque classe abstrata não pode ser instanciada',
        'Lança `InstantiationException` em tempo de execução no primeiro acesso a `c`',
        'Funciona, desde que a linha seja precedida pela anotação `@Override`',
      ],
      answer: 1,
      explanation: 'A instanciação de classe abstrata é bloqueada **em tempo de compilação** com a mensagem "Conta é abstrata; não pode ser instanciada" — não existe valor nulo nem exceção em execução, pois o programa nem é gerado. A anotação `@Override` não tem relação com instanciação: ela marca métodos sobrescritos. A alternativa correta é usar uma subclasse concreta, como `new ContaCorrente(...)`.',
    },
    {
      id: 'm2l10e2',
      type: 'tf',
      question: 'Uma classe abstrata pode declarar construtor, e ele é executado quando uma subclasse concreta é criada, por meio da chamada `super(...)`.',
      answer: true,
      explanation: 'A classe abstrata mantém construtores normalmente; o que não existe é o `new` nela. Quando você cria `new ContaCorrente("Ana", 1000.0)`, o construtor da subclasse chama `super(...)`, e é aí que o construtor da base executa, inicializando o estado herdado (`titular`, `saldo`). É a única forma de esse construtor rodar — e por isso ele não pode depender de estado da subclasse.',
    },
    {
      id: 'm2l10e3',
      type: 'code',
      question: 'Analise o código. Qual afirmação está correta?',
      code: 'abstract class Conta {\n    public abstract double calcularTarifa();\n}\n\nclass ContaCorrente extends Conta {\n    @Override\n    public double calcularTarifa() {\n        return 2.50;\n    }\n}\n\nclass ContaPoupanca extends Conta {\n    // sem calcularTarifa\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Conta c = new ContaPoupanca();\n        System.out.println(c.calcularTarifa());\n    }\n}',
      lang: 'java',
      options: [
        'ContaPoupanca compila normalmente e imprime 0.0, porque métodos abstratos vêm com valor padrão',
        'ContaPoupanca não compila: é uma classe concreta que não implementa o método abstrato herdado',
        'Conta não pode ser abstrata e, ao mesmo tempo, declarar método sem corpo',
        'O erro está no Main, que não pode chamar calcularTarifa() através do tipo Conta',
      ],
      answer: 1,
      explanation: '`ContaPoupanca` não declara `abstract`, logo é concreta — e classe concreta **deve** implementar todos os métodos abstratos herdados. Como ela não tem `calcularTarifa()`, a compilação falha com "não implementa o método abstrato". Métodos abstratos não têm valor padrão algum (0.0 seria o retorno de um `double` comum, não de um método sem corpo); a combinação `abstract class` + método `abstract` é justamente o par permitido; e chamar `c.calcularTarifa()` pelo tipo base é exatamente o polimorfismo correto.',
    },
    {
      id: 'm2l10e4',
      type: 'short',
      question: 'Explique por que faz sentido declarar a classe Conta como abstrata em vez de deixá-la como uma classe comum.',
      keywords: [
        ['abstrata', 'abstract'],
        ['instanciar', 'instancia', 'new'],
        ['subclasse', 'herda', 'filha'],
        ['implementa', 'obriga', 'calcular'],
      ],
      answerText: 'Porque uma conta genérica não faz sentido no negócio: a classe não deve ser instanciada diretamente, e o método calcularTarifa varia em cada tipo de conta, então a base obriga cada subclasse a implementar a própria fórmula.',
      explanation: 'A classe abstrata resolve os dois problemas ao mesmo tempo: **impede** `new Conta(...)` (o compilador bloqueia a conta sem tipo) e **obriga** `ContaCorrente` e `ContaPoupanca` a trazerem `calcularTarifa()`. Uma resposta que só diz "porque abstract é mais bonito" ou "para não ter atributos" perde o ponto: atributos e métodos concretos continuam existindo na base — o que muda é a proibição de instanciar e a obrigação de implementar o que varia.',
    },
    {
      id: 'm2l10e5',
      type: 'code',
      question: 'Neste programa, qual é a saída?',
      code: 'abstract class Conta {\n    private double saldo;\n    Conta(double saldo) { this.saldo = saldo; }\n    public double getSaldo() { return saldo; }\n    public abstract double calcularTarifa();\n}\n\nclass ContaCorrente extends Conta {\n    ContaCorrente(double saldo) { super(saldo); }\n\n    public double calcularTarifa() {\n        return 2.50;\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Conta c = new ContaCorrente(1000.0);\n        System.out.println(c.calcularTarifa());\n    }\n}',
      lang: 'java',
      options: [
        '2.50',
        '0.0',
        'Erro de compilação: método abstrato não implementado',
        'Erro de compilação: falta a anotação @Override em calcularTarifa',
      ],
      answer: 0,
      explanation: '`ContaCorrente` implementa `calcularTarifa()` com a assinatura exata exigida pela base, então a classe é válida — **`@Override` é recomendado, mas não obrigatório**, e a ausência dela não gera erro. A chamada `c.calcularTarifa()` roda em tempo de execução o corpo da conta corrente, que devolve `2.50`. O valor 0.0 só apareceria se fosse um método concreto sem atribuição, e a mensagem de método abstrato pendente só ocorreria se a implementação fosse esquecida.',
    },
  ],

  challenge: {
    id: 'm2l10c1',
    title: 'Conta abstrata com tarifas por tipo',
    fileName: 'Main.java',
    prompt: 'Crie quatro arquivos: Conta.java, ContaCorrente.java, ContaPoupanca.java e Main.java. Conta deve ser declarada como classe abstrata, com os atributos private titular e saldo, o construtor (String, double), os getters getTitular() e getSaldo(), os métodos concretos depositar(double) e sacar(double), e o método abstrato public abstract double calcularTarifa(), sem corpo. ContaCorrente e ContaPoupanca estendem Conta, são concretas e implementam calcularTarifa() com @Override: a corrente devolve o valor fixo 2.50 e a poupança devolve 0,5% do saldo atual (getSaldo() * 0.005). No Main, monte um vetor do tipo Conta com uma ContaCorrente de saldo inicial 1000.0 e uma ContaPoupanca de saldo inicial 2000.0, percorra o vetor com laço for somando calcularTarifa() de cada posição e imprima "Total de tarifas: " seguido do total — a saída esperada é "Total de tarifas: 12.5". Em nenhum ponto do código pode existir new Conta(...), porque a base não é instanciável. Não use collections, exceções nem interfaces.',
    starterCode: `// Conta.java
public abstract class Conta {
    // declare os atributos, o construtor, os métodos concretos e o método abstrato
}

// ContaCorrente.java
public class ContaCorrente extends Conta {
    // implemente calcularTarifa() com @Override
}

// ContaPoupanca.java
public class ContaPoupanca extends Conta {
    // implemente calcularTarifa() com @Override
}

// Main.java
public class Main {
    public static void main(String[] args) {
        // monte o vetor de Conta, some as tarifas e imprima o total
    }
}`,
    criteria: [
      'Conta é declarada com abstract class e possui o método public abstract double calcularTarifa() sem corpo',
      'Nenhum trecho do código usa new Conta(...), já que a classe base não pode ser instanciada',
      'ContaCorrente e ContaPoupanca são concretas e implementam calcularTarifa() com @Override e assinatura exata',
      'A corrente devolve 2.50 e a poupança devolve getSaldo() * 0.005, lendo o saldo pelos getters da base',
      'O Main declara um vetor do tipo Conta percorrido com laço for, somando as tarifas sem distinguir o tipo concreto',
      'O programa imprime exatamente a linha "Total de tarifas: 12.5"',
    ],
    modelSolution: [
      { t: 'p', text: 'Solução arquivo por arquivo. A base define **o que toda conta tem** e **o que cada uma precisa decidir**; as filhas só cumprem a obrigação.' },
      { t: 'code', lang: 'java', caption: 'Conta.java', code: `public abstract class Conta {
    private String titular;
    private double saldo;

    // Construtor da base: chamado pelas subclasses com super
    public Conta(String titular, double saldoInicial) {
        this.titular = titular;
        this.saldo = saldoInicial;
    }

    public String getTitular() {
        return titular;
    }

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double valor) {
        if (valor > 0) {
            saldo += valor;
        }
    }

    public boolean sacar(double valor) {
        if (valor > 0 && saldo >= valor) {
            saldo -= valor;
            return true;
        }
        return false;
    }

    // Método abstrato: assinatura sem corpo, obrigação das subclasses
    public abstract double calcularTarifa();
}` },
      { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `public class ContaCorrente extends Conta {
    private static final double TARIFA_FIXA = 2.50;

    public ContaCorrente(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return TARIFA_FIXA;
    }
}` },
      { t: 'code', lang: 'java', caption: 'ContaPoupanca.java', code: `public class ContaPoupanca extends Conta {
    private static final double TAXA_MENSAL = 0.005;

    public ContaPoupanca(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return getSaldo() * TAXA_MENSAL;
    }
}` },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new ContaCorrente("Ana", 1000.0),
            new ContaPoupanca("Bruno", 2000.0)
        };

        double total = 0.0;
        for (int i = 0; i < contas.length; i++) {
            total = total + contas[i].calcularTarifa();
        }

        System.out.println("Total de tarifas: " + total);
    }
}` },
      { t: 'p', text: 'O cálculo fecha assim: a corrente devolve **2.50** (tarifa fixa) e a poupança devolve 2000 × 0,005 = **10.0**, totalizando **12.5** — a linha impressa é `Total de tarifas: 12.5`. Se o seu programa não compilar, leia a primeira mensagem de erro: se ela citar "método abstrato", falta implementar `calcularTarifa()` em alguma filha; se citar a linha do `new`, algum ponto tentou instanciar a base abstrata.' },
    ],
  },
}
