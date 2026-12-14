export default {
  id: 'm2l07',
  moduleId: 'm2',
  number: 7,
  title: 'Herança e a palavra-chave super',
  durationMinutes: 34,

  objectives: [
    'Definir uma hierarquia de classes com a palavra-chave `extends`',
    'Explicar o que a subclasse herda e o que ela não herda da superclasse',
    'Encadear construtores com `super(...)` e justificar por que ele é obrigatório',
    'Usar `protected` para expor o necessário às subclasses sem abrir o campo',
    'Reaproveitar comportamento com `super.metodo()` e reconhecer `Object` como raiz da hierarquia',
  ],

  prerequisites: [
    'Ter concluído a aula "static e final"',
    'Dominar construtores, `this(...)` e a palavra-chave `this` da aula 3',
    'Aplicar encapsulamento com campos `private` e métodos públicos',
    'Ter construído a ContaBancaria (titular, saldo, depositar, sacar) das aulas anteriores',
  ],

  intro: [
    { t: 'p', text: 'Até aqui o sistema bancário cabia em uma classe: `ContaBancaria` guardava titular e saldo e oferecia `depositar` e `sacar`. Agora o banco pede **conta corrente** (com tarifa por saque) e **poupança** (com rendimento mensal) — e a tentação é copiar a `ContaBancaria` inteira duas vezes, trocando só o que muda.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java e ContaPoupanca.java (a duplicação que queremos evitar)', code: `// ---- ContaCorrente.java ----
class ContaCorrente {
    private String titular;
    private double saldo;

    public ContaCorrente(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
    }

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double valor) {
        if (valor > 0) {
            saldo = saldo + valor;
        }
    }
}

// ---- ContaPoupanca.java ----
class ContaPoupanca {
    private String titular;
    private double saldo;

    public ContaPoupanca(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
    }

    public double getSaldo() {
        return saldo;
    }

    public void depositar(double valor) {
        if (valor > 0) {
            saldo = saldo + valor;
        }
    }
}` },
    { t: 'p', text: 'Os dois arquivos são cópias quase idênticas. Se um bug aparecer em `depositar`, você **corrigirá duas vezes** — e, quando surgir a conta poupança especial, uma terceira. O princípio *DRY* (Don Repeat Yourself) está sendo violado na cara dura: o que é comum a todas as contas está sendo reescrito a cada tipo.' },
    { t: 'p', text: 'A herança resolve isso: declaramos **uma classe base `Conta`** com o que é comum e fazemos `ContaCorrente` e `ContaPoupanca` **herdarem** dela. Nesta aula você vai usar `extends`, entender o que realmente é herdado, aprender por que todo construtor da subclasse precisa acionar `super(...)`, conhecer o modificador `protected` e ver `super.metodo()` reaproveitando o comportamento da superclasse. A palavra que guia tudo: **"é um tipo de"**.' },
    { t: 'note', kind: 'tip', title: 'A regra de ouro antes de qualquer código', text: 'Pergunte: **"ContaCorrente é um tipo de Conta?"** Sim. "ContaCorrente é um tipo de Cliente?" Não. Se a frase não funciona em português, `extends` não é a ferramenta — essa pergunta evita mais código torto do que qualquer ferramenta do compilador.' },
  ],

  theory: [
    { t: 'h2', text: 'extends: a relação é um tipo de' },
    { t: 'p', text: 'A palavra **`extends`**, escrita entre o nome da classe e as chaves, declara que uma classe **deriva** de outra: a que estende chama-se **subclasse** (ou classe derivada) e a que é estendida chama-se **superclasse** (ou classe base, pai). O objeto da subclasse **já nasce com tudo o que a superclasse tem** — e acrescenta o que a diferencia.' },
    { t: 'code', lang: 'java', caption: 'Conta.java', code: `public class Conta {
    private String titular;
    private double saldo;

    public Conta(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
    }

    public String getTitular() {
        return titular;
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
}` },
    { t: 'p', text: 'Esta é a versão concentrada da `ContaBancaria` que você vinha construindo desde a aula 1: os campos `private String titular` e `private double saldo`, o construtor que inicializa ambos, os getters e os dois métodos de negócio com as validações que você escreveu na aula 5. Nada de novo aqui — o que muda é o papel: ela deixou de ser "a conta" e passou a ser **a base de todas as contas**.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java e ContaPoupanca.java', code: `// ---- ContaCorrente.java ----
public class ContaCorrente extends Conta {
    private double tarifaDeSaque;

    public ContaCorrente(String titular, double tarifaDeSaque) {
        super(titular);
        this.tarifaDeSaque = tarifaDeSaque;
    }

    public double getTarifaDeSaque() {
        return tarifaDeSaque;
    }
}

// ---- ContaPoupanca.java ----
public class ContaPoupanca extends Conta {
    private double taxaDeRendimento;

    public ContaPoupanca(String titular, double taxaDeRendimento) {
        super(titular);
        this.taxaDeRendimento = taxaDeRendimento;
    }

    public double getTaxaDeRendimento() {
        return taxaDeRendimento;
    }
}` },
    { t: 'p', text: 'Olhe a linha `public class ContaCorrente extends Conta {`: ela é toda a herança em um gesto. A partir daí, `ContaCorrente` passa a ter, sem escrever uma linha, os métodos `getTitular()`, `getSaldo()`, `depositar(double)` e `sacar(double)` da superclasse — `bruno.depositar(500.0)` funciona mesmo nunca tendo sido digitado em `ContaCorrente.java`. O que **muda** fica por conta da subclasse: o campo `private double tarifaDeSaque` e o método `getTarifaDeSaque()`. O mesmo desenho se repete em `ContaPoupanca`, com `taxaDeRendimento` no lugar da tarifa. Repare ainda que `super(titular);` aparece no construtor — assunto da próxima seção.' },
    { t: 'ul', items: [
      '**A subclasse herda os métodos visíveis**: `public`, `protected` e os de mesmo pacote ficam disponíveis na subclasse como se fossem dela.',
      '**Os campos privados da superclasse continuam existindo** dentro do objeto — `titular` e `saldo` estão lá —, mas o código da subclasse **não lê nem escreve** esses campos diretamente; o acesso é pelos métodos da superclasse (o encapsulamento da aula 4 não se suspende na herança).',
      '**Construtores não são herdados**: a subclasse precisa declarar os seus e acionar `super(...)` para inicializar a parte da superclasse.',
      '**O objeto é um só**: `new ContaCorrente(...)` cria uma instância única com duas fatias de estado — a herdada de `Conta` e a própria. Não existem dois objetos.',
      '**Nada de privado vira público**: herdar não aumenta a visibilidade de ninguém; `private` permanece reservado à classe que declarou.',
    ] },

    { t: 'h2', text: 'Construtores não herdam: a obrigação do super(...)' },
    { t: 'p', text: 'Se construtores fossem herdados, `new ContaCorrente("Ana")` executaria o construtor de `Conta` automaticamente — e é justamente o que **não** acontece. Cada construtor da subclasse precisa chamar explicitamente um construtor da superclasse com **`super(argumentos)`**, que deve ser a **primeira instrução**. Só depois disso a subclasse inicializa os campos dela.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java (construtores encadeados)', code: `public class ContaCorrente extends Conta {
    private double tarifaDeSaque;

    public ContaCorrente(String titular, double tarifaDeSaque) {
        super(titular);
        this.tarifaDeSaque = tarifaDeSaque;
    }

    public ContaCorrente(String titular) {
        this(titular, 0.0);
    }

    public double getTarifaDeSaque() {
        return tarifaDeSaque;
    }
}` },
    { t: 'p', text: 'Percorra o primeiro construtor: `super(titular);` **é a primeira linha** e chama `Conta(String)`, que é quem preenche `titular` e `saldo` — a parte herdada é inicializada antes de qualquer coisa. Em seguida, `this.tarifaDeSaque = tarifaDeSaque;` cuida do campo próprio (o `this.` da aula 3 continua valendo aqui). No segundo construtor, `this(titular, 0.0);` encadeia para o outro construtor **da mesma subclasse** — você já conhece essa mecânica; ela convive com o `super(...)`, que fica escondido dentro do construtor de dois parâmetros.' },
    { t: 'p', text: 'E se você escrever uma subclasse **sem nenhum construtor**? O compilador insere um construtor padrão cuja primeira linha é `super()` — uma chamada sem argumentos. Se `Conta` não tiver construtor sem parâmetros (e a nossa não tem), a compilação falha com uma mensagem nestes termos: *"no suitable constructor found for Conta()"*. Quase todo erro estranho de "constructor" em herança nasce daí: **faltou um `super(...)` compatível com o que a superclasse oferece**.' },
    { t: 'note', kind: 'warn', title: 'this(...) e super(...) não se misturam', text: 'Um construtor pode chamar `this(...)` **ou** `super(...)` como primeira instrução, nunca os dois: o encadeamento com `this` deixa o `super(...)` por conta do construtor que recebe a chamada. E os dois precisam ser a **primeira** instrução, senão o compilador acusa "call to super must be first statement in constructor".' },

    { t: 'h2', text: 'protected: visibilidade pensada em quem herda' },
    { t: 'p', text: 'Você viu na aula 4 os quatro níveis de visibilidade. `protected` fica entre o `private` e o `package`: o membro é acessado **na própria classe, no mesmo pacote e nas subclasse** — inclusive as de outro pacote. Na herança, ele é a ferramenta para dizer "isto é detalhe interno, mas quem estende precisa". O padrão mais profissional, porém, é: **dados ficam `private`; o que se expõe às subclasses é método de apoio**.' },
    { t: 'code', lang: 'java', caption: 'Conta.java e ContaCorrente.java (método protegido de apoio)', code: `// ---- Conta.java ----
public class Conta {
    private String titular;
    private double saldo;

    public Conta(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
    }

    public String getTitular() {
        return titular;
    }

    public double getSaldo() {
        return saldo;
    }

    protected void debitar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("Valor invalido: " + valor);
        }
        if (valor > saldo) {
            throw new IllegalArgumentException("Saldo insuficiente: " + valor);
        }
        saldo = saldo - valor;
    }

    public void depositar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException("Deposito deve ser positivo: " + valor);
        }
        saldo = saldo + valor;
    }
}

// ---- ContaCorrente.java ----
public class ContaCorrente extends Conta {
    private double tarifaDeSaque;

    public ContaCorrente(String titular, double tarifaDeSaque) {
        super(titular);
        this.tarifaDeSaque = tarifaDeSaque;
    }

    public double getTarifaDeSaque() {
        return tarifaDeSaque;
    }

    public void sacarComTarifa(double valor) {
        debitar(valor + tarifaDeSaque);
    }
}` },
    { t: 'p', text: 'Na classe `Conta`, a linha `protected void debitar(double valor)` extraiu o núcleo do saque — as checagens `if (valor <= 0)` e `if (valor > saldo)` — para um método que **toda subclasse pode reaproveitar** sem duplicar a regra. Repare que `debitar` altera `saldo`, um campo `private`: dentro da própria classe isso é trivial. Já em `ContaCorrente`, a linha `debitar(valor + tarifaDeSaque);` funciona porque o método é `protected` — se fosse `private`, o compilador responderia "debitar() has private access in Conta". Note também que a subclasse **nunca toca em `saldo` diretamente**: ela pede à superclasse para debitar o total (valor + tarifa), e a validação centralizada continua mandando.' },
    { t: 'note', kind: 'info', title: 'Por que não deixar saldo protected?', text: 'Seria mais simples na hora de escrever — e pior depois: qualquer subclasse passaria a fazer `saldo = saldo - 100;` sem passar pelas regras, e mudar a representação interna de `Conta` quebraria todas as filhas. Dado escondido + método protegido mantém a herança útil **e** o encapsulamento de pé.' },

    { t: 'h2', text: 'super.metodo(): o comportamento da superclasse' },
    { t: 'p', text: 'A palavra-chave `super` tem um segundo uso, agora **dentro de um método**: `super.metodo(...)` executa a **versão que está na superclasse**. Ele aparece quando a subclasse quer **acrescentar** ao comportamento herdado em vez de reescrever do zero — e é exatamente o caso da conta corrente, que cobra tarifa em cima do saque normal.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java (sacar reaproveitando o saque da superclasse)', code: `public class ContaCorrente extends Conta {
    private double tarifaDeSaque;

    public ContaCorrente(String titular, double tarifaDeSaque) {
        super(titular);
        this.tarifaDeSaque = tarifaDeSaque;
    }

    public double getTarifaDeSaque() {
        return tarifaDeSaque;
    }

    public void sacar(double valor) {
        super.sacar(valor + tarifaDeSaque);
    }
}` },
    { t: 'p', text: 'A linha `public void sacar(double valor)` define a versão da corrente; dentro dela, `super.sacar(valor + tarifaDeSaque);` despacha para o `sacar` de `Conta` **com o total já somado**. Observe o ganho: quem pediu sacar de 100 com tarifa 2.5 faz a superclasse descontar 102.5, e todas as validações (`valor <= 0`, `valor > saldo`) são aplicadas **uma única vez**, no lugar onde já estavam. Se a subclasse reescrevesse o saque copiando as checagens, a regra viveria em dois arquivos — a duplicação que a herança veio eliminar. Este é o comportamento de **sobrescrita** (o método da subclasse substitui o da superclasse nas chamadas feitas pela subclasse); a aula 9 formaliza a sobrescrita e apresenta a anotação `@Override`, que confirma esse vínculo para o compilador.' },
    { t: 'note', kind: 'tip', title: 'this ou super?', text: '`this` aponta para **o objeto atual**; `super` indica a **parte herdada do objeto atual**. Os dois se referem ao mesmo objeto — só muda de qual classe vem o método que será executado: `this.sacar(...)` buscaria a versão mais específica disponível, `super.sacar(...)` vai direto na da superclasse.' },

    { t: 'h2', text: 'Object: a raiz de todas as classes' },
    { t: 'p', text: 'Existe uma classe especial no Java chamada **`java.lang.Object`**: é o ancestral de **toda** classe. Quando você escreve `public class Conta {`, o compilador entende `public class Conta extends Object {` — a parte depois de `extends` é só omitida. Consequência: tudo o que `Object` oferece está disponível em qualquer objeto do programa.' },
    { t: 'ul', items: [
      '`toString()` devolve o objeto como texto; a versão herdada de `Object` gera algo como `Conta@1b6d3419` (classe + sinal de arroba + código em hexadecimal).',
      '`equals(Object outro)` compara se dois objetos devem ser considerados iguais; `hashCode()` devolve o código numérico usado nessa comparação.',
      '`getClass()` informa a classe real do objeto em execução — você usará ele na aula 8, junto com `instanceof`.',
      'Como `Conta` herda de `Object`, um `Conta` pode ser recebido por qualquer método que espere `Object` — e o mesmo vale para `ContaCorrente`, que também desce dessa mesma raiz.',
    ] },
    { t: 'code', lang: 'java', caption: 'Main.java (o toString herdado de Object)', code: `public class Main {
    public static void main(String[] args) {
        Conta conta = new Conta("Ana");
        ContaCorrente corrente = new ContaCorrente("Bruno", 2.5);

        System.out.println(conta);
        System.out.println(corrente);
    }
}` },
    { t: 'p', text: 'As linhas `System.out.println(conta);` e `System.out.println(corrente);` funcionam porque `println` aceita qualquer objeto: internamente ele chama `toString()` no objeto recebido. Como nem `Conta` nem `ContaCorrente` reescrevem esse método, a versão herdada de `Object` devolve o texto no formato `NomeDaClasse@codigo` — algo parecido com `Conta@1b6d3419`, com números que variam a cada execução. A aula 9 mostra como substituir essa saída por uma descrição legível; por ora, o ponto é outro: **esse método não foi escrito em lugar nenhum das suas classes e ainda assim existe** — veio por herança da raiz.' },

    { t: 'h2', text: 'Quando usar (e quando não usar) herança' },
    { t: 'p', text: 'Herança é a ferramenta mais poderosa de reuso do Java e também a mais mal usada. Antes de digitar `extends`, passe o código pelos critérios abaixo.' },
    { t: 'ul', items: [
      '**A frase é-um precisa funcionar**: `ContaCorrente é uma Conta` — sim; `ContaCorrente é um Relatorio` — não. Sem a relação real, os métodos herdados viram ruído.',
      '**O comum deve ser de verdade comum**: titular, saldo e movimentação valem para toda conta; a tarifa é da corrente. Se quase tudo é diferente, provavelmente não há hierarquia.',
      '**Nunca por preguiça de copiar um método**: reaproveitar uma utilidade não justifica herança — isso é papel de composição (aula 12) ou de um método `static` (aula 6).',
      '**A superclasse deve fazer sentido sozinha**: `Conta` é concreta e útil neste momento; nas próximas aulas a hierarquia amadurece, e você verá quando vale torná-la mais restritiva.',
      '**Hierarquia rasa rende mais**: profundidade demais torna a leitura de um método um exercício de arqueologia; uma base com dois níveis resolve o caso do módulo inteiro.',
    ] },
    { t: 'quote', text: 'Herança é reuso com responsabilidade: a superclasse concentra o que é verdadeiro para todos, a subclasse acrescenta o que a diferencia — e o encapsulamento continua valendo dentro da hierarquia.' },
  ],

  commonMistakes: [
    {
      title: 'Achar que construtor é herdado junto com os métodos',
      text: 'A subclasse herda métodos, mas **nunca construtores**: cada construtor da filha precisa chamar `super(...)`. Escrever `ContaCorrente c = new ContaCorrente();` em uma superclasse que só tem `Conta(String)` gera erro de compilação — a mensagem cita justamente o construtor que faltou acionar.',
    },
    {
      title: 'Ler o campo privado da superclasse dentro da subclasse',
      text: 'Em `ContaCorrente`, a linha `saldo = saldo - valor;` não compila porque `saldo` é `private` em `Conta` — visibilidade não se herda. O caminho é usar os métodos da superclasse (`getSaldo()`, `sacar`) ou um método `protected` de apoio, mantendo o dado protegido.',
    },
    {
      title: 'Copiar os métodos da superclasse para a subclasse',
      text: 'Reescrever `depositar` inteiro dentro de `ContaCorrente` só para "ter certeza" traz de volta a duplicação que a herança eliminou: o próximo bug na regra de depósito será corrigido em um arquivo e esquecido no outro. Deixe o método herdado intacto e sobrescreva apenas o que realmente muda.',
    },
    {
      title: 'Usar extends sem relação é um tipo de',
      text: 'Estender uma classe porque ela tem dois métodos úteis produz hierarquias absurdas, como `Relatorio extends Conta`. Se a frase "A é um tipo de B" não faz sentido no domínio, o reuso desejado pertence a outro instrumento: método utilitário, composição ou uma interface (aulas 11 e 12).',
    },
    {
      title: 'Esquecer o super(...) e procurar o erro no lugar errado',
      text: 'Quando o construtor da subclasse não chama `super(...)`, o compilador insere `super()` por conta própria e a build falha com "no suitable constructor found for Conta()" — uma mensagem que aponta a superclasse, mas cuja causa está na subclasse. Acrescente a chamada explícita como primeira linha e o erro desaparece.',
    },
  ],

  bestPractices: [
    {
      title: 'Dados private, apoio protected',
      text: 'Mantenha os atributos da superclasse como `private` e exponha às subclasse apenas métodos de apoio com `protected` (como `debitar`). A filha participa das regras sem conseguir contorná-las, e você preserva liberdade para mudar a implementação da base.',
    },
    {
      title: 'Todo construtor de subclasse começa com super(...)',
      text: 'Deixe a chamada explícita, mesmo quando existir mais de um caminho de criação: ela documenta qual estado da superclasse está sendo inicializado e evita depender do construtor implícito que o compilador insere silenciosamente.',
    },
    {
      title: 'Delegue ao comportamento herdado antes de reescrever',
      text: 'Quando a subclasse quiser acrescentar, comece chamando `super.metodo(...)`. A validação e a lógica centralizadas são reaproveitadas, e a subclasse só paga a diferença (no nosso caso, a tarifa). Copiar o corpo da superclasse deve ser sempre o último recurso.',
    },
    {
      title: 'Passe no teste da frase é um antes de escrever extends',
      text: 'A pergunta custa dois segundos e derruba desenhos que só parecem bons no papel. Se a relação não for de verdade no domínio, procure composição: em hierarquia errada, todo o resto — testes, manutenção, leitura — fica mais difícil.',
    },
    {
      title: 'Concentre na superclasse o que é invariante de toda a família',
      text: 'Regras que nenhuma conta pode furar (valor positivo, saldo suficiente) moram em `Conta`, uma vez só; particularidades (tarifa, taxa de rendimento) ficam nas filhas. Essa divisão é o que mantém a hierarquia previsível quando um terceiro tipo de conta chegar.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto: `extends` cria a relação "é um tipo de", a subclasse herda o comportamento visível da superclasse e todo construtor da filha aciona `super(...)` antes de mais nada.' },
    { t: 'ul', items: [
      '`public class ContaCorrente extends Conta` declara que **ContaCorrente é um tipo de Conta** e herda seus métodos públicos e protegidos.',
      'Os campos `private` da superclasse **existem no objeto**, mas o código da subclasse não acessa — use getters ou métodos `protected` de apoio.',
      '**Construtores não são herdados**: `super(...)` precisa ser a primeira instrução de cada construtor da subclasse; sem ele, o compilador insere `super()` e falha se a base não tiver construtor vazio.',
      '`this(...)` encadeia construtores **da mesma classe**; `super(...)` aciona o da superclasse — os dois nunca na mesma instrução.',
      '`protected` libera o membro para **subclasses e pacote**: a forma recomendada é dado `private` + método protegido.',
      '`super.metodo(...)` executa a versão da superclasse — é o que permite à conta corrente somar a tarifa sem copiar as validações.',
      '**`Object` é a raiz de toda classe**: `toString()`, `equals()` e `getClass()` já vêm herdados, e o `println(objeto)` usa o `toString()` recebido.',
      'Teste é-um antes de `extends`: "ContaCorrente é um tipo de Conta" funciona; sem a frase, não há hierarquia a fazer.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você coloca a hierarquia para rodar: uma variável do tipo `Conta` apontando para `ContaCorrente` ou `ContaPoupanca`, com a chamada executando o comportamento certo de cada uma — o polimorfismo.' },
  ],

  exercises: [
    {
      id: 'm2l07e1',
      type: 'mc',
      question: 'Na declaração `public class ContaCorrente extends Conta`, o que a palavra `extends` estabelece?',
      options: [
        'Que Conta herda os campos e métodos de ContaCorrente',
        'Que ContaCorrente é um tipo de Conta e passa a ter os métodos visíveis dela',
        'Que ContaCorrente implementa um contrato que Conta declara',
        'Uma cópia dos código de Conta dentro de ContaCorrente no momento da compilação',
      ],
      answer: 1,
      explanation: 'A relação vai **da subclasse para a superclasse**: quem estende (`ContaCorrente`) recebe o que a base (`Conta`) oferece — a opção 1 inverte os papéis. `extends` não tem relação com contrato de interface (esse papel é de `implements`, aula 11), e nada é copiado: o objeto de `ContaCorrente` simplesmente **contém a parte de `Conta`**, com os métodos herdados estando disponíveis para chamada.',
    },
    {
      id: 'm2l07e2',
      type: 'code',
      question: 'O programa abaixo não compila. Qual é a linha responsável pelo erro?',
      code: `public class Main {
    public static void main(String[] args) {
        ContaCorrente cc = new ContaCorrente("Ana", 2.5);
        cc.depositar(100.0);
        System.out.println(cc.getSaldoComTarifa());
    }
}

class Conta {
    private double saldo;

    Conta(String titular) {
        this.saldo = 0.0;
    }

    void depositar(double valor) {
        saldo = saldo + valor;
    }

    double getSaldo() {
        return saldo;
    }
}

class ContaCorrente extends Conta {
    private double tarifaDeSaque;

    ContaCorrente(String titular, double tarifaDeSaque) {
        super(titular);
        this.tarifaDeSaque = tarifaDeSaque;
    }

    double getSaldoComTarifa() {
        return saldo - tarifaDeSaque;
    }
}`,
      lang: 'java',
      options: [
        'A linha `return saldo - tarifaDeSaque;`, porque `saldo` é `private` em `Conta` e a subclasse não o alcança',
        'A linha `super(titular);`, porque construtor não pode chamar a superclasse',
        'A linha `cc.depositar(100.0);`, porque método da superclasse não roda em objeto da subclasse',
        'Nenhuma: o programa compila e imprime o saldo menos a tarifa',
      ],
      answer: 0,
      explanation: 'Visibilidade **não** é herdada como acesso direto: `private double saldo` pertence só ao corpo de `Conta`, e `ContaCorrente` recebe o campo, mas não pode lê-lo — o compilador responde "saldo has private access in Conta". A correção é usar `getSaldo() - tarifaDeSaque`. O `super(titular)` está correto e obrigatório como primeira linha; `depositar` herdado funciona perfeitamente na subclasse (é justamente o que a herança oferece), então a terceira alternativa descreve um comportamento que não existe.',
    },
    {
      id: 'm2l07e3',
      type: 'tf',
      question: 'Uma subclasse herda automaticamente também os construtores da superclasse, além dos métodos.',
      answer: false,
      explanation: 'Construtores **não** fazem parte da herança: eles são mecanismos de criação de um tipo específico e não têm tipo de retorno nem aparecem na lista de membros herdados. Por isso toda subclasse precisa declarar os próprios construtores e acionar `super(...)` para que a parte da superclasse seja inicializada — sem isso, o compilador tenta um `super()` implícito e falha se a base não oferece construtor vazio.',
    },
    {
      id: 'm2l07e4',
      type: 'short',
      question: 'Explique, usando o teste da frase é um, por que ContaPoupanca extends Conta é uma herança adequada e Cliente extends Conta não seria.',
      keywords: [
        ['tipo de', 'é um', 'eh um', 'conta'],
        ['herda', 'extends', 'subclasse', 'superclasse'],
        ['cliente', 'nao faz sentido', 'não faz sentido', 'diferente'],
      ],
      answerText: 'ContaPoupanca é um tipo de Conta: ela herda titular, saldo, depositar e sacar, acrescentando apenas a taxa de rendimento. Cliente não é um tipo de Conta: não tem saldo nem movimentação, então a herança não descreveria a relação real entre os dois.',
      explanation: 'A herança adequada exige a relação **é um tipo de** no domínio: poupança é uma modalidade de conta e reutiliza todo o comportamento de movimentação herdado de `Conta`. Cliente é uma **outra entidade** (pessoa dona da conta) — estendê-la daria ao cliente métodos de saldo sem sentido e revelaria uma hierarquia artificial. Entre as duas classes, o relacionamento correto é associação (um cliente tem contas), tema da aula 12.',
    },
    {
      id: 'm2l07e5',
      type: 'code',
      question: 'Considere a hierarquia abaixo. Qual é a saída do programa?',
      code: `public class Main {
    public static void main(String[] args) {
        ContaPoupanca p = new ContaPoupanca("Carla");
        System.out.println("Titular: " + p.getTitular());
    }
}

class Conta {
    private String titular;

    Conta(String titular) {
        this.titular = titular;
        System.out.println("1 - construtor da Conta");
    }

    String getTitular() {
        return titular;
    }
}

class ContaPoupanca extends Conta {
    ContaPoupanca(String titular) {
        super(titular);
        System.out.println("2 - construtor da ContaPoupanca");
    }
}`,
      lang: 'java',
      options: [
        '2 - construtor da ContaPoupanca, depois 1 - construtor da Conta, depois Titular: Carla',
        '1 - construtor da Conta, depois 2 - construtor da ContaPoupanca, depois Titular: Carla',
        'Somente 2 - construtor da ContaPoupanca e Titular: Carla',
        'Erro de compilação: um construtor não pode chamar outro com super',
      ],
      answer: 1,
      explanation: '`super(titular);` é a **primeira instrução** do construtor de `ContaPoupanca`, então o construtor de `Conta` executa **antes** — é ele que grava o titular e imprime a linha 1. Só depois o fluxo volta para a subclasse, que imprime a linha 2. Por fim, `p.getTitular()` usa o método herdado e imprime `Titular: Carla`. A ordem inversa contradizia a regra de que a parte da superclasse é inicializada primeiro, "somente 2" esqueceria o `super(...)` (que geraria erro de compilação por falta de construtor vazio em `Conta`), e chamar `super` como construtor é justamente a forma legal de encadear.',
    },
  ],

  challenge: {
    id: 'm2l07c1',
    title: 'Hierarquia Conta no sistema bancário',
    fileName: 'Conta.java',
    prompt: `Crie quatro arquivos — Conta.java, ContaCorrente.java, ContaPoupanca.java e Main.java — formando a hierarquia do sistema bancário. Requisitos:
1. Conta (superclasse concreta): campos private titular e saldo; construtor Conta(String titular) que delega com this(...) para Conta(String titular, double saldoInicial), onde saldoInicial negativo lança IllegalArgumentException; getters getTitular() e getSaldo(); métodos depositar(double) e sacar(double) com as validações das aulas anteriores.
2. ContaCorrente extends Conta: campo private double tarifaDeSaque; construtor ContaCorrente(String titular, double tarifaDeSaque) cuja PRIMEIRA instrução é super(titular); método sacar(double valor) que delega para a superclasse com super.sacar(valor + tarifaDeSaque), de modo que a tarifa seja descontada junto e validada pela regra da base.
3. ContaPoupanca extends Conta: campo private double taxaDeRendimento; construtor ContaPoupanca(String titular, double saldoInicial, double taxaDeRendimento) que usa super(titular, saldoInicial); método aplicarRendimento() que lê o saldo com o getSaldo() herdado e faz depositar(rendimento) apenas quando o rendimento for maior que zero.
4. Main: crie new Conta("Ana"), deposite 1000.0; new ContaCorrente("Bruno", 2.5), deposite 500.0 e saque 100.0; new ContaPoupanca("Carla", 500.0, 0.005) e chame aplicarRendimento(). Imprima os três saldos — as saídas devem ser 1000.0, 397.5 e 502.5.
5. Nenhum arquivo pode ler ou escrever saldo diretamente fora de Conta (o campo continua private).`,
    starterCode: `// Conta.java
public class Conta {
    // campos private: titular e saldo

    // construtor completo e construtor delegando com this(...)

    // getTitular, getSaldo, depositar e sacar
}

// ContaCorrente.java
public class ContaCorrente extends Conta {
    // campo tarifaDeSaque, construtor com super(...) e sacar com super.sacar(...)
}

// ContaPoupanca.java
public class ContaPoupanca extends Conta {
    // campo taxaDeRendimento, construtor com super(...) e aplicarRendimento()
}

// Main.java
public class Main {
    public static void main(String[] args) {
        // tres contas, movimentacoes e a impressao dos saldos
    }
}`,
    criteria: [
      'Conta declara titular e saldo como private, com construtor completo e segundo construtor delegando via this(...)',
      'ContaCorrente e ContaPoupanca usam extends Conta e seus construtores iniciam com super(...) como primeira instrução',
      'O construtor de Conta valida saldoInicial negativo lançando IllegalArgumentException antes de gravar o campo',
      'ContaCorrente.sacar delega à base com super.sacar(valor + tarifaDeSaque), sem reimplementar as validações',
      'ContaPoupanca.aplicarRendimento usa getSaldo() herdado e só chama depositar quando o rendimento é maior que zero',
      'O main imprime exatamente 1000.0, 397.5 e 502.5, e nenhum arquivo acessa saldo fora de Conta',
    ],
    modelSolution: [
      { t: 'p', text: 'Solução arquivo por arquivo. Repare que a subclasse só **acrescenta**: os campos próprios, o construtor com `super(...)` e um método a mais — todo o resto veio por herança.' },
      { t: 'code', lang: 'java', caption: 'Conta.java', code: `public class Conta {
    private String titular;
    private double saldo;

    public Conta(String titular) {
        this(titular, 0.0);
    }

    public Conta(String titular, double saldoInicial) {
        if (saldoInicial < 0) {
            throw new IllegalArgumentException("Saldo inicial negativo: " + saldoInicial);
        }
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
}` },
      { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `public class ContaCorrente extends Conta {
    private double tarifaDeSaque;

    public ContaCorrente(String titular, double tarifaDeSaque) {
        super(titular);
        this.tarifaDeSaque = tarifaDeSaque;
    }

    public double getTarifaDeSaque() {
        return tarifaDeSaque;
    }

    public void sacar(double valor) {
        // a base valida e debita valor + tarifa de uma vez so
        super.sacar(valor + tarifaDeSaque);
    }
}` },
      { t: 'code', lang: 'java', caption: 'ContaPoupanca.java', code: `public class ContaPoupanca extends Conta {
    private double taxaDeRendimento;

    public ContaPoupanca(String titular, double saldoInicial, double taxaDeRendimento) {
        super(titular, saldoInicial);
        this.taxaDeRendimento = taxaDeRendimento;
    }

    public double getTaxaDeRendimento() {
        return taxaDeRendimento;
    }

    public void aplicarRendimento() {
        double rendimento = getSaldo() * taxaDeRendimento;
        if (rendimento > 0) {
            depositar(rendimento);
        }
    }
}` },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        Conta ana = new Conta("Ana");
        ana.depositar(1000.0);

        ContaCorrente bruno = new ContaCorrente("Bruno", 2.5);
        bruno.depositar(500.0);
        bruno.sacar(100.0);

        ContaPoupanca carla = new ContaPoupanca("Carla", 500.0, 0.005);
        carla.aplicarRendimento();

        System.out.println(ana.getSaldo());
        System.out.println(bruno.getSaldo());
        System.out.println(carla.getSaldo());
    }
}` },
      { t: 'p', text: 'A saída esperada é `1000.0`, `397.5` e `502.5`. Ana só deposita (1000). Bruno deposita 500 e saca 100 com tarifa 2.5: o `super.sacar(102.5)` deixa 397.5. Carla nasce com 500 e rende 0,5% = 2.5, totalizando 502.5. Se Bruno ficar com 400.0, a tarifa não entrou no saque — confira se `sacar` delega para `super.sacar(valor + tarifaDeSaque)`. Se Carla ficar igual, verifique a condição `rendimento > 0` e se o método usa o saldo **herdado** via `getSaldo()`.' },
    ],
  },
}
