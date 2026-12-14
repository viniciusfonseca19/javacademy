export default {
  id: 'm2l09',
  moduleId: 'm2',
  number: 9,
  title: 'Sobrecarga e sobrescrita de métodos',
  durationMinutes: 30,

  objectives: [
    'Distinguir sobrescrita de sobrecarga pela assinatura de um método',
    'Sobrescrever métodos da superclasse com `@Override` preservando nome e parâmetros',
    'Chamar a versão da superclasse com `super` dentro de um método sobrescrito',
    'Declarar métodos e construtores sobrecarregados variando a lista de parâmetros',
    'Explicar como a sobrescrita sustenta o polimorfismo em tempo de execução',
  ],

  prerequisites: [
    'Ter concluído a aula "Herança e a palavra-chave super"',
    'Ter concluído a aula "Polimorfismo" e visto `Conta c = new ContaCorrente(...)`',
    'Encadear construtores com `this(...)`, como na aula "Construtores e a palavra-chave this"',
    'Saber declarar métodos com parâmetros e retorno, como na aula "Métodos: parâmetros, retorno e organização"',
  ],

  intro: [
    { t: 'p', text: 'Na aula 7 você aprendeu que `ContaCorrente extends Conta` reaproveita o código da superclasse. Mas reaproveitar **não é o mesmo que aceitar tudo do jeito que está**. O saque de uma conta corrente cobra uma tarifa de R$ 2,50; o de uma poupança, não. Sem sobrescrita, você teria que copiar a classe inteira ou encher `Conta` de `if` dizendo qual tipo é a conta — e aí a herança perdeu o sentido.' },
    { t: 'p', text: 'O Java oferece dois mecanismos de "mesmo nome, comportamento diferente", e é aí que a maioria dos iniciantes se perde: a **sobrescrita** (override), em que a **subclasse substitui** um método da superclasse mantendo a assinatura exata, e a **sobrecarga** (overload), em que a **mesma classe** declara vários métodos com o mesmo nome e listas de parâmetros diferentes.' },
    { t: 'p', text: 'Nesta aula você vai ver os dois mecanismos lado a lado com o domínio bancário do módulo: `Conta`, `ContaCorrente`, `ContaPoupanca` e a `ContaBancaria` das primeiras aulas. Ao final, você saberá ler qualquer assinatura sobrescrita, declarar um construtor sobrecarregado com `this(...)` e explicar por que é a sobrescrita — e não a sobrecarga — que faz o polimorfismo funcionar.' },
    { t: 'note', kind: 'tip', title: 'Como praticar', text: 'Digite cada exemplo e depois **quebre de propósito**: mude um parâmetro do método da subclasse, tire o `@Override` ou troque `super` pelo nome do próprio método. As mensagens de erro (e o `StackOverflowError`) são os melhores professores desta aula.' },
  ],

  theory: [
    { t: 'h2', text: 'Sobrescrita e sobrecarga: nomes parecidos, mecanismos diferentes' },
    { t: 'p', text: 'Antes do código, fixe a diferença com uma frase cada: **sobrescrita é a subclasse reescrevendo um método que já existe na superclasse** (a assinatura é idêntica, só o corpo muda); **sobrecarga é a mesma classe (ou a hierarquia) declarando o mesmo nome com parâmetros distintos** (o corpo de cada um é independente).' },
    { t: 'table', headers: ['Mecanismo', 'O que varia', 'Onde acontece', 'Exemplo neste módulo'], rows: [
      ['Sobrescrita (override)', 'Nada na assinatura: nome e parâmetros idênticos; só o corpo muda', 'Entre superclasse e subclasse', '`ContaCorrente.sacar` substitui `Conta.sacar`'],
      ['Sobrecarga (overload)', 'A lista de parâmetros (quantidade ou tipos)', 'Na mesma classe, inclusive nos construtores', '`depositar(double)` e `depositar(double, int)`'],
    ] },
    { t: 'p', text: 'Repare na coluna "Onde acontece": sobrescrita **só existe entre duas classes** (a que define e a que substitui), enquanto sobrecarga acontece **dentro de uma mesma classe**. Essa é a pergunta mais rápida para classificar qualquer situação: "é um mesmo nome em duas classes da hierarquia ou em uma só?"' },

    { t: 'h2', text: 'Sobrescrita na prática: @Override e super' },
    { t: 'p', text: 'Comece pela classe base do módulo. Ela tem dois comportamentos que as subclasses vão querer alterar: `sacar`, que mexe no saldo, e `descrever`, que devolve um texto sobre a conta.' },
    { t: 'code', lang: 'java', caption: 'Conta.java', code: `public class Conta {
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

    public String descrever() {
        return "Conta de " + titular + " com saldo de " + saldo;
    }
}` },
    { t: 'p', text: 'Os dois métodos que interessam agora são `sacar(double valor)` (linha 22) e `descrever()` (linha 30): ambos são **públicos, não estáticos e têm corpo**, exatamente o formato que pode ser sobrescrito. Os campos continuam `private` (aula 4), por isso a subclasse só poderá ler `titular` e `saldo` pelos getters `getTitular()` e `getSaldo()`.' },
    { t: 'p', text: 'Agora a subclasse. Ela mantém a herança, mas **substitui o comportamento** de `sacar` e `descrever` — e é a anotação `@Override` que declara essa intenção ao compilador.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `public class ContaCorrente extends Conta {
    private static final double TARIFA_SAQUE = 2.50;

    public ContaCorrente(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public boolean sacar(double valor) {
        return super.sacar(valor + TARIFA_SAQUE);
    }

    @Override
    public String descrever() {
        return "Conta corrente de " + getTitular() + " com saldo de " + getSaldo();
    }
}` },
    { t: 'p', text: 'Leia linha por linha: na linha 7, `public boolean sacar(double valor)` repete **exatamente** a assinatura da superclasse (mesmo nome, mesmos parâmetros, mesmo retorno) — se qualquer parte mudasse, não seria sobrescrita. Na linha 8, `super.sacar(valor + TARIFA_SAQUE)` **delega para a versão da superclasse**, passando o valor já acrescido da tarifa: a conta da base continua sendo dona da regra de saldo, e a corrente só decide quanto descontar. Nas linhas 12 e 13, `descrever()` monta o texto com `getTitular()` e `getSaldo()` — não com `this.titular`, porque `private` não é acessível nem de dentro da subclasse.' },
    { t: 'p', text: 'A `ContaPoupanca` mostra que sobrescrever é escolher: mesma assinatura, corpo totalmente diferente — a poupança nem tem tarifa de saque.' },
    { t: 'code', lang: 'java', caption: 'ContaPoupanca.java', code: `public class ContaPoupanca extends Conta {
    public ContaPoupanca(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public String descrever() {
        return "Poupanca de " + getTitular() + " com saldo de " + getSaldo();
    }
}` },
    { t: 'p', text: 'Repare que `ContaPoupanca` **não sobrescreve `sacar`**: como não declara o método, ela simplesmente usa o da superclasse intacto. Sobrescrita é opcional — você só declara `@Override` onde o comportamento realmente muda. E o construtor da linha 2 usa `super(titular, saldoInicial)` como primeira instrução, regra que você já dominou na aula 7.' },

    { t: 'h2', text: 'As regras do que pode (e do que não pode) mudar' },
    { t: 'p', text: 'O compilador é rígido na sobrescrita, e é por isso que ele consegue detectar erros na hora. Confira o que a subclasse precisa respeitar:' },
    { t: 'ul', items: [
      '**Nome e lista de parâmetros idênticos**: é a definição de assinatura. Mudar quantidade ou tipo de qualquer parâmetro transforma o método em uma **sobrecarga**, e a versão da superclasse continua sendo a executada.',
      '**Tipo de retorno igual ou mais específico**: a subclasse pode retornar um subtipo (por exemplo, uma classe mais específica no lugar da classe base), mas nunca um tipo mais genérico — isso não compila.',
      '**Visibilidade não pode ser reduzida**: um método `public` da superclasse continua `public` na subclasse (ou pode virar mais aberto); declará-lo `protected` ou `private` é erro de compilação.',
      '**`private` e `static` não sobrescrevem**: membros `private` nem são visíveis para a subclasse, e métodos `static` pertencem à classe — quando a subclasse declara um com o mesmo nome, ele apenas **esconde** o da superclasse, e o polimorfismo não entra em cena.',
      '**Construtor não é sobrescrito**: cada classe tem os próprios, ligados por `super(...)`. Não existe polimorfismo de construtor.',
    ] },
    { t: 'code', lang: 'java', caption: 'Fragmento: assinatura que NÃO compila como sobrescrita', code: `@Override
public boolean sacar(double valor, boolean cobrarTarifa) {
    return super.sacar(valor);
}` },
    { t: 'p', text: 'Este fragmento é propositalmente incorreto: o `@Override` está pedindo para sobrescrever `sacar(double)`, mas o método escrito recebe **dois** parâmetros. O compilador responde com algo como *"sacar(double, boolean) não sobrescreve nenhum método de Conta"* e para a build. É exatamente o tipo de erro que a anotação transforma de bug silencioso em falha imediata: sem `@Override`, esse método seria apenas uma sobrecarga nova, `Conta.sacar` continuaria rodando e a tarifa simplesmente não seria cobrada.' },
    { t: 'note', kind: 'warn', title: '@Override é opcional na sintaxe, obrigatório na prática', text: 'Ninguém é obrigado a escrever a anotação. Porém, sem ela uma simples divergência de parâmetro passa despercebida: o código compila e o comportamento antigo da superclasse continua ativo. Use `@Override` em 100% dos métodos sobrescritos — é o único jeito de fazer o compilador conferir por você.' },

    { t: 'h2', text: 'Sobrecarga: mesmo nome, lista de parâmetros diferente' },
    { t: 'p', text: 'A sobrecarga vive na **mesma classe** e serve para dar ao mesmo nome mais de uma forma de uso, variando a lista de parâmetros. Você já usou o caso mais clássico sem saber o nome: os **construtores da aula 3** são sobrecarregados — mesmo nome (o da classe), listas diferentes, e o `this(...)` de um chama o outro.' },
    { t: 'code', lang: 'java', caption: 'ContaBancaria.java', code: `public class ContaBancaria {
    private String titular;
    private double saldo;

    public ContaBancaria(String titular) {
        this(titular, 0.0);
    }

    public ContaBancaria(String titular, double saldoInicial) {
        this.titular = titular;
        this.saldo = saldoInicial;
    }

    public void depositar(double valor) {
        if (valor > 0) {
            saldo += valor;
        }
    }

    public void depositar(double valor, int vezes) {
        for (int i = 0; i < vezes; i++) {
            depositar(valor);
        }
    }

    public double getSaldo() {
        return saldo;
    }
}` },
    { t: 'p', text: 'Há **duas sobrecargas de construtor**: `ContaBancaria(String)` na linha 5 e `ContaBancaria(String, double)` na linha 9 — a primeira delega para a segunda com `this(titular, 0.0)`, reaproveitando a inicialização em vez de duplicá-la. E há **duas sobrecargas de método**: `depositar(double)` na linha 15 e `depositar(double, int)` na linha 21; repare que o segundo **chama o primeiro** dentro do laço `for`, então a regra de validar o valor é escrita uma única vez.' },
    { t: 'p', text: 'O compilador escolhe a sobrecarga certa analisando **os argumentos da chamada**: `conta.depositar(100.0)` tem um argumento, então cai em `depositar(double)`; `conta.depositar(100.0, 3)` tem dois, e cai em `depositar(double, int)`. Quando há conversões possíveis (um `int` cabe num `double`), ele tenta a correspondência exata primeiro e só depois as conversões — e, se duas opções ficarem igualmente adequadas, a compilação falha por ambiguidade.' },
    { t: 'note', kind: 'info', title: 'Retorno não define sobrecarga', text: 'Dois métodos que diferem **apenas** no tipo de retorno (mesmo nome, mesmos parâmetros, retornos `int` e `double`) não formam sobrecarga: o Java nem permite declarar os dois na mesma classe. Quem chama um método não consegue, pela sintaxe, escolher entre retornos diferentes — então o retorno nunca é critério de desambiguação.' },

    { t: 'h2', text: 'A sobrescrita que sustenta o polimorfismo' },
    { t: 'p', text: 'Na aula 8 você viu `Conta c = new ContaCorrente(...)`: a variável tem um tipo, o objeto tem outro. Agora você tem a peça que faltava para entender **como** aquilo funcionava — a chamada `c.descrever()` precisa saber *qual* corpo executar, e quem decide é a classe real do objeto, em tempo de execução.' },
    { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new Conta("Ana", 1000.0),
            new ContaCorrente("Bruno", 500.0),
            new ContaPoupanca("Carla", 2000.0)
        };

        for (int i = 0; i < contas.length; i++) {
            contas[i].depositar(100.0);
            System.out.println(contas[i].descrever());
        }
    }
}` },
    { t: 'p', text: 'Nas linhas 3 a 6, o vetor é do tipo `Conta` mas recebe objetos das três classes. Na linha 10, `depositar(100.0)` **não foi sobrescrito** por ninguém, então todos executam o mesmo corpo da superclasse — o saldo de Ana vira 1100.0, o de Bruno 600.0 e o de Carla 2100.0. Já na linha 11, `descrever()` é sobrescrito em `ContaCorrente` e `ContaPoupanca`, então o mesmo comando imprime três textos diferentes: `Conta de Ana com saldo de 1100.0`, `Conta corrente de Bruno com saldo de 600.0` e `Poupanca de Carla com saldo de 2100.0`.' },
    { t: 'p', text: 'Esse é o ponto central: **o laço não tem nenhum `if` perguntando qual tipo é a conta**. O compilador garante que todas respondem a `descrever()` com a mesma assinatura; o tempo de execução escolhe o corpo certo. Sem a sobrescrita da aula de hoje, o polimorfismo da aula anterior seria apenas variável apontando para objeto — sem comportamento diferente nenhuma.' },
    { t: 'divider' },
    { t: 'quote', text: 'Sobrescrita troca o COMO na mesma assinatura e é o que faz o polimorfismo funcionar; sobrecarga mantém o nome e troca a LISTA DE PARÂMETROS para dar mais formas de uso ao mesmo conceito.' },
  ],

  commonMistakes: [
    { title: 'Achar que mudar só o tipo de retorno cria uma sobrecarga', text: 'Declarar `descrever()` retornando `String` e `descrever()` retornando `int` na mesma classe é erro de compilação: Java ignora o retorno na hora de distinguir métodos. Para sobrecarregar, mude a lista de parâmetros (quantidade ou tipos) — nunca conte com o tipo de retorno.' },
    { title: 'Esquecer o @Override e errar a assinatura sem perceber', text: 'Se você escreve `public boolean sacar(double valor, double tarifa)` achando que sobrescreve `sacar(double)`, o código compila: virou apenas uma sobrecarga nova, e as chamadas antigas continuam executando o corpo da superclasse. O sintoma aparece depois, como tarifa não cobrada. Sempre use `@Override` para o compilador apontar o erro na hora.' },
    { title: 'Chamar o próprio método quando queria chamar o da superclasse', text: 'Dentro de `ContaCorrente.descrever()`, escrever `return descrever() + ...` gera recursão infinita e encerra o programa com `StackOverflowError`. A chamada à versão da superclasse é `super.descrever()` — `super` é a palavra que aponta para cima na hierarquia; o nome sozinho aponta para o método atual.' },
    { title: 'Reduzir a visibilidade de um método sobrescrito', text: 'Tornar `protected` um método que era `public` na superclasse viola o contrato: quem tinha acesso à classe base deixaria de ter acesso pela subclasse, e o compilador recusa com "não pode reduzir visibilidade". Na sobrescrita, a visibilidade fica igual ou aumenta — nunca diminui.' },
  ],

  bestPractices: [
    { title: 'Delegue para super em vez de reimplementar a regra', text: 'Ao sobrescrever, reutilize o que a superclasse já faz bem: `return super.sacar(valor + TARIFA_SAQUE);` mantém toda a validação de saldo em um lugar só. Se você copiar a lógica para a subclasse, existirão duas versões da mesma regra para corrigir sempre.' },
    { title: 'Sobrecarregue com propósito, não por conveniência', text: 'Overloads do mesmo método devem expressar a mesma operação em granularidades diferentes — `depositar(valor)` e `depositar(valor, vezes)`. Se o corpo faz algo realmente distinto, dê um nome distinto (`transferir`, `sacarComTarifa`): leitores do código não precisam investigar qual variante roda.' },
    { title: 'Preserve o contrato da superclasse ao sobrescrever', text: 'Uma sobrescrita deve continuar fazendo o que o chamador espera do tipo base: se `Conta.sacar` devolve `false` quando não há saldo, `ContaCorrente.sacar` não deveria lançar exceção no mesmo caso. Essa disciplina é a base do princípio de Liskov, que você formaliza na aula 13.' },
    { title: 'Comece o construtor da subclasse com super(...)', text: 'A primeira instrução de todo construtor de subclasse deve ser `super(...)` (explícito ou implícito), garantindo que o estado da superclasse nasça inicializado antes de qualquer coisa na subclasse. Assim os atributos privados da base estão prontos quando os métodos sobrescritos forem chamados.' },
  ],

  summary: [
    { t: 'p', text: 'Sobrescrita e sobrecarga resolvem problemas diferentes — releia em um minuto:' },
    { t: 'ul', items: [
      '**Sobrescrita**: a subclasse substitui um método da superclasse com **nome e parâmetros idênticos**; só o corpo muda.',
      '**`@Override`** declara a intenção ao compilador e transforma erro de assinatura em falha de compilação imediata.',
      '**`super.metodo(...)`** chama a versão da superclasse — dentro de um método, é a forma de reaproveitar a regra original.',
      'Na sobrescrita valem regras de retorno (igual ou mais específico) e visibilidade (**nunca reduzir**); `private` e `static` não sobrescrevem.',
      '**Sobrecarga**: mesma classe, mesmo nome, **lista de parâmetros diferente** — vale para métodos e para construtores (`this(...)` é o caso mais usado).',
      'O compilador escolhe a sobrecarga pelos **argumentos** da chamada; retorno nunca desambigua.',
      'É a **sobrescrita** que dá corpo ao polimorfismo: `Conta c = new ContaPoupanca(...)` executa o método da classe real do objeto, sem `if` no código do chamador.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você vai descobrir que às vezes a superclasse **não deveria ser instanciada** — `Conta` virará uma classe abstrata, com um método que cada tipo de conta será obrigado a implementar.' },
  ],

  exercises: [
    {
      id: 'm2l09e1',
      type: 'mc',
      question: 'O que obrigatoriamente precisa ser igual entre um método da subclasse e o da superclasse para que exista sobrescrita?',
      options: [
        'Apenas o nome do método',
        'O nome e a lista de parâmetros (a assinatura completa)',
        'O nome e o tipo de retorno',
        'A presença da anotação @Override',
      ],
      answer: 1,
      explanation: 'Sobrescrita exige **assinatura idêntica**: mesmo nome e mesma lista de parâmetros. Só o nome não basta (diferentes parâmetros seriam sobrecarga); retorno sozinho também não é critério de sobrescrita — e `@Override` é apenas a anotação que avisa o compilador, não faz parte da definição nem é obrigatória na sintaxe.',
    },
    {
      id: 'm2l09e2',
      type: 'tf',
      question: 'Dois métodos com o mesmo nome e a mesma lista de parâmetros, diferindo apenas no tipo de retorno, formam uma sobrecarga válida em Java.',
      answer: false,
      explanation: 'Java **não permite** declarar na mesma classe dois métodos que diferem apenas no tipo de retorno: a assinatura (nome + parâmetros) já seria idêntica, e o compilador nem consegue escolher qual chamar, pois quem invoca não informa o retorno desejado. Sobrecarga válida exige mudar a lista de parâmetros — quantidade, tipo ou ordem.',
    },
    {
      id: 'm2l09e3',
      type: 'code',
      question: 'Analise o código. Qual correção permite que o programa compile?',
      code: 'class Conta {\n    public String descrever() {\n        return "Conta";\n    }\n}\n\nclass ContaCorrente extends Conta {\n    @Override\n    public String descrever(boolean detalhado) {\n        return detalhado ? "Conta corrente" : "Conta";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Conta c = new ContaCorrente();\n        System.out.println(c.descrever());\n    }\n}',
      lang: 'java',
      options: [
        'Apagar a linha @Override, porque descrever(boolean) tem assinatura diferente de descrever() e é sobrecarga, não sobrescrita',
        'Trocar o parâmetro boolean detalhado por int, para que a assinatura coincida com a da superclasse',
        'Tornar ContaCorrente uma classe abstrata, já que um método com @Override falhou',
        'Chamar c.descrever(true) no Main, o que resolve o erro de compilação',
      ],
      answer: 0,
      explanation: '`@Override` promete substituir `descrever()` — sem parâmetros —, mas o método escrito recebe `boolean detalhado`, ou seja, é uma **sobrecarga** e não sobrescrita; o compilador recusa a anotação. Trocar `boolean` por `int` não resolve (continua com um parâmetro a mais), a classe `ContaCorrente` é concreta e perfeitamente válida, e mudar a chamada no `Main` não altera o erro, que está na anotação. Como `ContaCorrente` herda `descrever()` da base, basta remover `@Override` para compilar.',
    },
    {
      id: 'm2l09e4',
      type: 'short',
      question: 'Em suas palavras, explique qual é a diferença entre sobrescrita e sobrecarga de métodos.',
      keywords: [
        ['sobrescrita', 'override'],
        ['subclasse', 'superclasse', 'heranca'],
        ['sobrecarga', 'overload'],
        ['parametros', 'assinatura'],
      ],
      answerText: 'Sobrescrita é quando uma subclasse reescreve um método da superclasse mantendo a mesma assinatura; sobrecarga é declarar na mesma classe vários métodos com o mesmo nome e listas de parâmetros diferentes.',
      explanation: 'As duas ideias se separam por **onde** e **o que muda**: na sobrescrita há duas classes da hierarquia e a assinatura permanece idêntica (só o corpo muda), enquanto na sobrecarga há um mesmo escopo com o mesmo nome e parâmetros distintos, cada um com corpo próprio. Quem responde apenas "uma usa super e outra usa this" mistura os mecanismos de invocação com a definição dos métodos.',
    },
    {
      id: 'm2l09e5',
      type: 'code',
      question: 'Considere o programa abaixo. Qual saída ele imprime?',
      code: 'class Conta {\n    public String descrever() {\n        return "Conta generica";\n    }\n}\n\nclass ContaCorrente extends Conta {\n    @Override\n    public String descrever() {\n        return "Corrente (" + super.descrever() + ")";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Conta c = new ContaCorrente();\n        System.out.println(c.descrever());\n    }\n}',
      lang: 'java',
      options: [
        'Corrente (Conta generica)',
        'Conta generica',
        'Corrente',
        'Erro de compilação: super só pode ser usado dentro de um construtor',
      ],
      answer: 0,
      explanation: 'A variável `c` é do tipo `Conta`, mas o objeto é `ContaCorrente`, então em tempo de execução roda o método **sobrescrito**: a linha `return "Corrente (" + super.descrever() + ")";` monta o texto chamando a versão da superclasse, que devolve `Conta generica`. "Conta generica" só apareceria se não houvesse sobrescrita; "Corrente" ignoraria a concatenação com `super`; e `super` é perfeitamente válido em métodos — a restrição de primeira instrução vale apenas para construtores.',
    },
  ],

  challenge: {
    id: 'm2l09c1',
    title: 'Sobrecarga e sobrescrita no Banco',
    fileName: 'Main.java',
    prompt: 'Crie três arquivos: Conta.java, ContaCorrente.java e Main.java. Conta deve ter os atributos private titular e saldo e dois construtores sobrecarregados: Conta(String), que delega para Conta(String, double) usando this(titular, 0.0), e Conta(String, double), que inicializa os dois atributos. Declara os métodos depositar(double), depositar(double, int) — sobrecarga que repete o depósito o número de vezes indicado reaproveitando depositar(double) —, sacar(double), os getters getTitular() e getSaldo() e descrever(), que retorna "Conta de <titular> com saldo de <saldo>". ContaCorrente extends Conta, tem construtor (String, double) que chama super e usa @Override em dois métodos: sacar(double), que delega para super.sacar(valor + 2.50) cobrando a tarifa, e descrever(), que retorna "Conta corrente de <titular> com saldo de <saldo>". No Main, crie Conta c1 = new Conta("Ana", 1000.0) e Conta c2 = new ContaCorrente("Bruno", 500.0), chame c1.depositar(200.0, 2) e c2.depositar(100.0), e imprima c1.descrever(), c2.descrever() e o resultado de c2.sacar(100.0). As saídas esperadas, nesta ordem, são: "Conta de Ana com saldo de 1400.0", "Conta corrente de Bruno com saldo de 600.0" e "true". Não use collections, exceções nem interfaces.',
    starterCode: `// Conta.java
public class Conta {
    // declare os atributos private e os dois construtores sobrecarregados
}

// ContaCorrente.java
public class ContaCorrente extends Conta {
    // declare o construtor e os métodos sobrescritos com @Override
}

// Main.java
public class Main {
    public static void main(String[] args) {
        // crie as duas contas e imprima as três saídas pedidas
    }
}`,
    criteria: [
      'Conta declara dois construtores com listas de parâmetros diferentes, e o de um parâmetro delega ao de dois usando this(titular, 0.0)',
      'depositar(double) e depositar(double, int) coexistem na mesma classe, e o segundo reaproveita o primeiro dentro de um laço',
      'ContaCorrente usa @Override em sacar e descrever, mantendo exatamente as mesmas assinaturas declaradas na superclasse',
      'O sacar da ContaCorrente chama super.sacar(valor + 2.50) para somar a tarifa antes de delegar a regra de saldo à superclasse',
      'Os atributos titular e saldo são private na Conta e são lidos na subclasse apenas pelos métodos getters',
      'O Main declara c1 e c2 com o tipo Conta e imprime as três linhas esperadas na ordem pedida',
    ],
    modelSolution: [
      { t: 'p', text: 'Uma solução possível, arquivo por arquivo. Repare em duas coisas: o construtor de um parâmetro **delega** com `this(...)` (sobrecarga de construtor), e a subclasse **delega** com `super(...)` e `super.sacar(...)` (sobrescrita reaproveitando a base).' },
      { t: 'code', lang: 'java', caption: 'Conta.java', code: `public class Conta {
    private String titular;
    private double saldo;

    // Sobrecarga de construtor: versão com um parâmetro
    public Conta(String titular) {
        this(titular, 0.0);
    }

    // Sobrecarga de construtor: versão com dois parâmetros, quem recebe a inicialização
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

    // Sobrecarga de método: versão simples
    public void depositar(double valor) {
        if (valor > 0) {
            saldo += valor;
        }
    }

    // Sobrecarga de método: versão com repetição, que reutiliza a anterior
    public void depositar(double valor, int vezes) {
        for (int i = 0; i < vezes; i++) {
            depositar(valor);
        }
    }

    public boolean sacar(double valor) {
        if (valor > 0 && saldo >= valor) {
            saldo -= valor;
            return true;
        }
        return false;
    }

    public String descrever() {
        return "Conta de " + titular + " com saldo de " + saldo;
    }
}` },
      { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `public class ContaCorrente extends Conta {
    private static final double TARIFA_SAQUE = 2.50;

    public ContaCorrente(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public boolean sacar(double valor) {
        // Delega à superclasse já somando a tarifa
        return super.sacar(valor + TARIFA_SAQUE);
    }

    @Override
    public String descrever() {
        return "Conta corrente de " + getTitular() + " com saldo de " + getSaldo();
    }
}` },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        Conta c1 = new Conta("Ana", 1000.0);
        Conta c2 = new ContaCorrente("Bruno", 500.0);

        c1.depositar(200.0, 2);   // dois depósitos de 200.0
        c2.depositar(100.0);      // versão de um parâmetro

        System.out.println(c1.descrever());
        System.out.println(c2.descrever());
        System.out.println(c2.sacar(100.0));
    }
}` },
      { t: 'p', text: 'Conferindo o resultado: `c1` soma 200 + 200 ao saldo de 1000 e imprime `Conta de Ana com saldo de 1400.0`; `c2` recebe 100 e o método **sobrescrito** imprime `Conta corrente de Bruno com saldo de 600.0`; por fim, `c2.sacar(100.0)` desconta 102.50 (valor + tarifa), cabe no saldo, devolve `true`. Se alguma linha divergir, confira primeiro as assinaturas com `@Override` — elas são as suspeitas habituais.' },
    ],
  },
}
