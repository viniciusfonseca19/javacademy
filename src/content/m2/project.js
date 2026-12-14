export default {
  id: 'p2',
  moduleId: 'm2',
  name: 'Sistema Bancário',
  tagline: 'Contas, clientes e relatório: hierarquia abstrata, interfaces, composição e polimorfismo no pacote com.javacademy.banco.',
  context:
    'Nas aulas deste módulo você construiu as peças separadas: classes, encapsulamento, herança, polimorfismo, sobrescrita, classes abstratas, interfaces, composição, pacotes e os princípios SOLID. O Sistema Bancário é o momento de montá-las no mesmo programa — e é também o projeto que a aula de interfaces prometeu: você vai entregar a linha `class ContaCorrente extends Conta implements Tributavel, Exportavel` e perceber, na prática, cada decisão de design que tomou até aqui. Quem conclui o módulo com este sistema em mãos tem um código que demonstra POO de ponta a ponta, organizado em pacotes e pronto para ser apresentado.',
  objective:
    'Construir um sistema bancário em pacotes, com a classe abstrata Conta, as interfaces Tributavel e Exportavel, Cliente com Endereco composto, validações por exceção e relatório polimórfico de saldos e tarifas.',
  description: [
    { t: 'p', text: 'O **Sistema Bancário** gerencia contas de dois tipos — corrente e poupança — com seus titulares, e fecha com um relatório geral. O programa abre com um cliente já cadastrado, faz depósitos e saques validados (inclusive os dois erros esperados), aplica os juros mensais da poupança e emite o relatório: listagem das contas, total de saldos, total de tarifas e a exportação de cada conta. Tudo em memória, sem menu: o foco do projeto é o desenho das classes, não a interface.' },
    { t: 'ul', items: [
      '**Abrir contas**: `ContaCorrente` e `ContaPoupanca` nascem de uma `Conta` abstrata que não pode ser instanciada.',
      '**Depositar e sacar**: valores não positivos são recusados com `IllegalArgumentException`; saque acima do saldo lança `SaldoInsuficienteException` — o saldo nunca fica negativo.',
      '**Cobrar tarifa**: a corrente devolve 2.50 por operação pelo contrato `Tributavel.calcularTarifa()`; a poupança devolve 0,5% do saldo.',
      '**Render juros**: `ContaPoupanca.aplicarJurosMensais()` credita 0,5% sobre o saldo atual.',
      '**Cadastrar cliente**: `Cliente` cria o próprio `Endereco` (composição, imutável) e guarda a lista das suas contas.',
      '**Relatar**: `RelatorioContas` percorre um vetor de `Conta` somando saldos e tarifas **sem perguntar o tipo** de cada posição, e cada conta se exporta com `exportar()`.',
    ] },
    { t: 'code', lang: 'plaintext', caption: 'Sessão de exemplo no terminal', code: `=== Sistema Bancário ===
Cliente: Ana Souza (111.222.333-44) - Rua das Flores, 120, Campinas
Contas de Ana: 1
Deposito de 500.00 -> saldo: R$ 1500.00
Saque de 200.00 -> saldo: R$ 1300.00
  -> Saque de 9999.00 excede o saldo de 1300.00 (titular: Ana Souza)
  -> Valor do deposito deve ser positivo: -10.0

Conta poupanca de Bruno Lima | saldo: R$ 2000.00
Juros mensais de 0.5% creditados: R$ 10.00 -> saldo: R$ 2010.00

--- Relatorio de contas ---
Conta corrente de Ana Souza | saldo: R$ 1300.00
Conta poupanca de Bruno Lima | saldo: R$ 2010.00
Total de saldos: R$ 3310.00
Total de tarifas: R$ 12.55
Export: CONTACORRENTE;Ana Souza;1300.00
Export: CONTAPOUPANCA;Bruno Lima;2010.00` },
    { t: 'p', text: 'Leia a sessão em três blocos. No primeiro, o cliente é impresso com o endereço composto (`Rua das Flores, 120, Campinas`) e a lista de contas dele responde com **1**. No segundo, as operações funcionam e as duas linhas de erro mostram as exceções sendo tratadas onde faz sentido: o saque acima do saldo interrompe a operação com a mensagem completa (`valor`, `saldo` e `titular`), e o depósito negativo é recusado antes de mexer em qualquer coisa. No terceiro, o relatório fecha as contas: 1300.00 + 2010.00 = **3310.00** de saldo e 2.50 + 10.05 = **12.55** de tarifa — a segunda parte vem de fórmulas diferentes, resolvidas sem nenhum `if` perguntando qual é a conta.' },
    { t: 'table', headers: ['Classe', 'Conceito do módulo em jogo'], rows: [
      ['`Conta` (abstrata)', 'Classe abstrata com `calcularTarifa()` sem corpo; proibida para `new`'],
      ['`ContaCorrente`', 'Herança + interfaces: a linha `class ContaCorrente extends Conta implements Tributavel, Exportavel`'],
      ['`ContaPoupanca`', 'Sobrescrita com fórmula própria e um método de negócio exclusivo (juros mensais)'],
      ['`Tributavel`, `Exportavel`', 'Interfaces de capacidade, implementadas por contrato'],
      ['`Cliente` + `Endereco`', 'Composição (o endereço nasce dentro do cliente, imutável) e associação com as contas'],
      ['`RelatorioContas`', 'Responsabilidade única e pacote próprio, conforme a aula de pacotes e SOLID'],
      ['`Main`', 'Polimorfismo: vetores de `Conta` e de `Exportavel` percorridos sem `instanceof`'],
    ] },
    { t: 'p', text: '**O que mudou em relação à aula 10** (e por quê): a hierarquia `Conta` → `ContaCorrente`/`ContaPoupanca` com `calcularTarifa()` abstrato continua idêntica, mas `depositar` e `sacar` deixaram de ignorar valores inválidos ou devolver `false`. Agora cada recusa **lança exceção** — `IllegalArgumentException` para valor não positivo e `SaldoInsuficienteException` para saldo insuficiente. O motivo é de regra de negócio: quem chama não pode esquecer de checar um retorno booleano e seguir operando; com a exceção, a operação para no ponto exato do erro, e o chamador decide se trata (como no `Main`) ou deixa subir. O saldo inicial negativo e o titular vazio também passam a ser recusados no construtor.' },
    { t: 'note', kind: 'warn', title: 'O Main não decide nada', text: 'Toda regra mora nas classes de domínio: quem valida valor, quem calcula tarifa, quem formata a exportação. O `Main` apenas cria os objetos, chama os métodos, trata as duas exceções previstas e imprime. Se você encontrar um `if` perguntando "essa conta é corrente?" no `Main` ou no `RelatorioContas`, o polimorfismo não foi usado — corrija na hierarquia, não no relatório.' },
  ],

  functionalRequirements: [
    'Abrir `ContaCorrente` e `ContaPoupanca` com titular e saldo inicial, sem que o programa possa instanciar `Conta` diretamente',
    'Depositar em qualquer conta aceitando apenas valores positivos: valor menor ou igual a zero lança `IllegalArgumentException` e não altera o saldo',
    'Sacar com duas validações: valor não positivo lança `IllegalArgumentException`; valor acima do saldo lança `SaldoInsuficienteException` com valor, saldo e titular na mensagem',
    'Cobrar da conta corrente a tarifa fixa de 2.50 por operação por meio de `Tributavel.calcularTarifa()`',
    'Render a conta poupança com `aplicarJurosMensais()` creditando 0,5% do saldo atual, mantendo `calcularTarifa()` proporcional ao saldo',
    'Cadastrar um `Cliente` com endereço composto imutável e associar suas contas a ele, devolvendo a lista em cópia somente leitura',
    'Emitir relatório com a listagem das contas, o total de saldos e o total de tarifas processando um vetor de `Conta` polimorficamente',
    'Exportar cada conta exportável no formato `TIPO;titular;saldo` com duas casas decimais por meio de `Exportavel.exportar()`',
    'Descrever cada conta com `toString()` contendo tipo, titular e saldo formatado com duas casas decimais',
  ],

  technicalRequirements: [
    'Java 21 compilado com `javac`, usando o package base `com.javacademy.banco` com os subpacotes `conta`, `cliente` e `relatorio`, e `Main.java` na raiz do pacote base',
    '`Conta` abstrata com atributos `private`, construtor validado, getters e o método `public abstract double calcularTarifa()` sem corpo',
    'Interfaces `Tributavel` (declara `double calcularTarifa()`) e `Exportavel` (declara `String exportar()`), ambas no pacote `conta`',
    '`ContaCorrente` declarada exatamente como `class ContaCorrente extends Conta implements Tributavel, Exportavel`, com `@Override` nos dois contratos',
    '`Endereco` com campos `private final` e nenhum setter; `Cliente` criando o próprio endereço no construtor (composição) e guardando as contas em uma `List` exposta com `List.copyOf`',
    'Exceções do domínio: `SaldoInsuficienteException extends RuntimeException` com mensagem pronta no construtor, somada ao `IllegalArgumentException` da biblioteca',
    '`Main` sem regra de negócio: apenas cria objetos, chama métodos, trata as exceções previstas e imprime com `printf`',
  ],

  businessRules: [
    'Depósito ou saque com valor menor ou igual a zero é recusado com `IllegalArgumentException` e o saldo permanece inalterado',
    'Saque acima do saldo é recusado com `SaldoInsuficienteException` e o saldo nunca fica negativo em nenhuma hipótese',
    'A tarifa da conta corrente é fixa em 2.50 por operação; a da conta poupança é 0,5% do saldo atual, calculada por `calcularTarifa()`',
    'Os juros da poupança são mensais de 0,5% sobre o saldo e só são creditados quando há saldo positivo',
    'Nenhuma conta do sistema é criada com `new Conta(...)`: toda instância é `ContaCorrente` ou `ContaPoupanca`',
    'O endereço nasce no construtor do `Cliente` e nunca muda depois (campos finais, sem setters); a lista de contas é exposta como cópia',
    'O relatório soma saldos e tarifas sem `instanceof` nem `switch` de tipo: cada posição do vetor responde com a própria fórmula',
  ],

  suggestedStructure: {
    lang: 'plaintext',
    code: `sistema-banco/
├── README.md                       # como compilar, rodar e conferir a sessao
├── src/
│   └── com/javacademy/banco/
│       ├── Main.java               # demo: cliente, contas, erros e relatorio
│       ├── conta/
│       │   ├── Conta.java                  # abstract: titular, saldo, calcularTarifa()
│       │   ├── ContaCorrente.java          # extends Conta implements Tributavel, Exportavel
│       │   ├── ContaPoupanca.java          # juros mensais de 0,5%
│       │   ├── Tributavel.java             # interface: double calcularTarifa()
│       │   ├── Exportavel.java             # interface: String exportar()
│       │   └── SaldoInsuficienteException.java
│       ├── cliente/
│       │   ├── Cliente.java                # compoe Endereco e guarda as contas
│       │   └── Endereco.java               # imutavel: rua, numero, cidade
│       └── relatorio/
│           └── RelatorioContas.java        # total de saldos e de tarifas polimorficos`,
  },

  steps: [
    'Monte a árvore de pastas `src/com/javacademy/banco/` com os subpacotes `conta`, `cliente` e `relatorio` e confirme que cada arquivo começa com a declaração `package` correspondente',
    'Escreva `Conta` abstrata: atributos `titular` e `saldo` privados, construtor que valida titular vazio e saldo negativo, getters, `depositar` e `sacar` validados e `calcularTarifa()` abstrato',
    'Crie `SaldoInsuficienteException extends RuntimeException` com a mensagem pronta e faça `sacar` lançá-la quando `valor > saldo` (o `IllegalArgumentException` cobre o valor não positivo)',
    'Implemente `ContaCorrente` (tarifa fixa 2.50) e `ContaPoupanca` (tarifa de 0,5% do saldo e `aplicarJurosMensais()`), ambos com `@Override` de `calcularTarifa()`',
    'Declare as interfaces `Tributavel` e `Exportavel` e entregue a linha `class ContaCorrente extends Conta implements Tributavel, Exportavel`, implementando `exportar()` no formato `TIPO;titular;saldo`',
    'Construa `Endereco` imutável e `Cliente` que o cria no construtor e guarda as contas em uma `List`, devolvendo `List.copyOf(contas)` no acesso',
    'Escreva `RelatorioContas` com `listar`, `totalDeSaldos` e `totalDeTarifas` percorrendo `Conta[]` sem nenhuma checagem de tipo',
    'Monte o `Main` com a sessão de exemplo — cenário feliz, os dois `try/catch`, o relatório e a exportação — e confira se a saída bate com a descrita na descrição',
  ],

  evaluationCriteria: [
    { criterion: 'Hierarquia abstrata correta: `Conta` com `calcularTarifa()` abstrato, subclasses concretas e nenhum `new Conta(...)` no código', weight: 20 },
    { criterion: 'A linha `class ContaCorrente extends Conta implements Tributavel, Exportavel` com `@Override` em `calcularTarifa()` e `exportar()`', weight: 20 },
    { criterion: 'Validações por exceção: valor não positivo com `IllegalArgumentException`, saldo insuficiente com `SaldoInsuficienteException` e saldo jamais negativo', weight: 15 },
    { criterion: 'Composição e associação: `Cliente` cria `Endereco` imutável (campos `final`, sem setters) e expõe as contas como cópia', weight: 15 },
    { criterion: 'Polimorfismo no `Main` e no `RelatorioContas`: vetores de `Conta` e `Exportavel` sem `instanceof`, com totais de saldo e tarifa corretos', weight: 15 },
    { criterion: 'Pacotes `com.javacademy.banco` declarados em cada arquivo, com `toString()` e `exportar()` formatados com duas casas decimais', weight: 15 },
  ],

  checklist: [
    'Nenhum ponto do código contém `new Conta(...)` — o compilador recusaria, pois a base é abstrata',
    '`ContaCorrente.java` contém exatamente a linha `class ContaCorrente extends Conta implements Tributavel, Exportavel`',
    'Depositar -10.0 lança `IllegalArgumentException`, a mensagem aparece na saída e o saldo não muda',
    'Sacar valor acima do saldo lança `SaldoInsuficienteException` citando valor, saldo e titular, sem deixar o saldo negativo',
    '`ContaCorrente.calcularTarifa()` devolve 2.50 e `ContaPoupanca.calcularTarifa()` devolve 0,5% do saldo atual',
    '`aplicarJurosMensais()` na poupança de 2000.00 credita 10.00 e deixa o saldo em 2010.00',
    '`Endereco` não tem nenhum setter e todos os seus campos são `final`',
    '`Cliente.getContas()` devolve `List.copyOf`, de forma que alterar o retorno não afeta a lista interna',
    'O relatório do cenário da sessão imprime total de saldos 3310.00 e total de tarifas 12.55',
    'Nenhum `if` ou `switch` pergunta qual é o tipo concreto da conta no `Main` ou no `RelatorioContas`',
    'Cada arquivo começa com a declaração `package` da sua pasta e importa o que usa de outros pacotes',
    'O projeto inteiro compila com `javac` e a sessão de exemplo roda sem exceção não tratada',
  ],

  extraChallenges: [
    'ContaInvestimento: acrescente a terceira subclasse da aula de SOLID, com a própria fórmula de tarifa, sem editar nenhuma classe existente (Aberto/Fechado em prática)',
    'Transferência: crie `transferir(double valor, Conta destino)` em `Conta`, validando valor e saldo na origem e rejeitando transferência para a própria conta',
    'Relatório de tributos: crie `RelatorioTributos` processando um vetor de `Tributavel`, provando que a interface funciona como tipo de referência fora da hierarquia',
    'Rendimento acumulado: aplique `aplicarJurosMensais()` doze vezes seguidas na poupança e imprima o saldo mês a mês até o final do ano',
    'Exportação em arquivo: grave as linhas de `exportar()` em `relatorio.txt` com `PrintWriter`, mantendo essa responsabilidade fora das classes de conta',
  ],

  hints: [
    'Comece pela árvore de pacotes: cada arquivo na pasta certa e a declaração `package` como primeira linha — antes de qualquer classe, o caminho da pasta define o namespace',
    'A `Conta` abstrata guarda só o que é comum à família (titular, saldo, `depositar`, `sacar`) e deixa em aberto o que varia por tipo (`calcularTarifa`) — o que não muda não vira método abstrato',
    'As validações ficam dentro dos próprios métodos: valor não positivo lança `IllegalArgumentException` antes de tocar no saldo, e saldo insuficiente lança `SaldoInsuficienteException` montando a mensagem no construtor',
    'No `ContaCorrente`, `extends` vem antes de `implements`, e a classe precisa dos dois corpos exigidos: `calcularTarifa()` da herança e `exportar()` do contrato — use `@Override` para o compilador conferir as assinaturas',
    'O relatório percorre o vetor como `Conta` e deixa cada posição responder sozinha: nenhum `if` perguntando o tipo — é o polimorfismo da aula 8 que fecha o total de tarifas',
    '`Endereco` nasce dentro do `Cliente` (composição): instancie no construtor, mantenha os campos `final` sem setters e devolva `List.copyOf(contas)` para ninguém alterar a lista interna por acidente',
  ],

  solution: [
    { t: 'p', text: 'Abaixo, uma implementação completa de referência, arquivo por arquivo, na ordem em que você deveria tê-los construído. Os comentários apontam a decisão de cada bloco; use o código para comparar decisões com a sua versão, não para copiar às cegas. Repare que o projeto evolui a `Conta` da aula 10: a estrutura é a mesma, mas as validações agora são exceções.' },
    { t: 'code', lang: 'java', caption: 'Conta.java', code: `package com.javacademy.banco.conta;

public abstract class Conta {
    private final String titular;
    private double saldo;

    public Conta(String titular, double saldoInicial) {
        if (titular == null || titular.isBlank()) {
            throw new IllegalArgumentException("Titular nao pode ficar vazio");
        }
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
            throw new IllegalArgumentException(
                    "Valor do deposito deve ser positivo: " + valor);
        }
        saldo += valor;
    }

    public void sacar(double valor) {
        if (valor <= 0) {
            throw new IllegalArgumentException(
                    "Valor do saque deve ser positivo: " + valor);
        }
        if (valor > saldo) {
            throw new SaldoInsuficienteException(titular, valor, saldo);
        }
        saldo -= valor;
    }

    // Metodo abstrato: cada tipo de conta traz a propria formula
    public abstract double calcularTarifa();
}` },
    { t: 'p', text: 'Os pontos-chave: a linha 3, `public abstract class Conta`, impede `new Conta(...)`; a linha 4, `private final String titular`, torna o dono imutável depois do construtor, que valida tanto o titular vazio quanto o saldo negativo **antes** de gravar. Em `depositar`, a linha `if (valor <= 0)` lança `IllegalArgumentException` e interrompe o método — nenhuma linha seguinte roda, por isso o saldo fica intacto. Em `sacar`, a segunda checagem `if (valor > saldo)` lança `SaldoInsuficienteException` com os três dados da falha. A última linha, `public abstract double calcularTarifa();`, é a obrigação que as duas subclasses precisam cumprir para o projeto compilar.' },
    { t: 'code', lang: 'java', caption: 'Tributavel.java, Exportavel.java e SaldoInsuficienteException.java', code: `// ---- Arquivo: Tributavel.java ----
package com.javacademy.banco.conta;

public interface Tributavel {
    double calcularTarifa();
}

// ---- Arquivo: Exportavel.java ----
package com.javacademy.banco.conta;

public interface Exportavel {
    String exportar();
}

// ---- Arquivo: SaldoInsuficienteException.java ----
package com.javacademy.banco.conta;

public class SaldoInsuficienteException extends RuntimeException {

    public SaldoInsuficienteException(String titular, double valor, double saldo) {
        super(String.format("Saque de %.2f excede o saldo de %.2f (titular: %s)",
                valor, saldo, titular));
    }
}` },
    { t: 'p', text: 'As duas interfaces são contratos de uma linha só — capacidade pura, sem estado, como ensinou a aula 11: `Tributavel` pergunta "quanto você cobra?" e `Exportavel` pergunta "como você se representa em texto?". A exceção merece atenção: por herdar de `RuntimeException`, ela é **unchecked** — nenhum método precisa declarar `throws`, e você escolhe onde tratar (no `Main`, no projeto). O construtor **monta a mensagem sozinho** com `String.format("%.2f", ...)`: quem lança não precisa lembrar de formatar nada, e todo saque recusado sai com o mesmo padrão de texto.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `package com.javacademy.banco.conta;

public class ContaCorrente extends Conta implements Tributavel, Exportavel {
    private static final double TARIFA_POR_OPERACAO = 2.50;

    public ContaCorrente(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return TARIFA_POR_OPERACAO;
    }

    @Override
    public String exportar() {
        return "CONTACORRENTE;" + getTitular() + ";"
                + String.format("%.2f", getSaldo());
    }

    @Override
    public String toString() {
        return "Conta corrente de " + getTitular()
                + " | saldo: R$ " + String.format("%.2f", getSaldo());
    }
}` },
    { t: 'p', text: 'A **linha 3** é exatamente a promessa da aula de interfaces: `extends Conta` (herda estado e regras de saldo) **antes de** `implements Tributavel, Exportavel` (assume os dois contratos), sempre nessa ordem. A constante `TARIFA_POR_OPERACAO` na linha 4 fica `private static final` — pertence à classe, não a cada conta, e não pode ser alterada. `calcularTarifa()` cumpre ao mesmo tempo a obrigação da base abstrata e o contrato de `Tributavel` (uma única implementação satisfaz as duas assinaturas); `exportar()` cumpre `Exportavel` no formato `TIPO;titular;saldo`. O `toString()` é quem alimenta a listagem do relatório: `System.out.println(conta)` imprime a linha da sessão sem o relatório saber o tipo da conta.' },
    { t: 'code', lang: 'java', caption: 'ContaPoupanca.java', code: `package com.javacademy.banco.conta;

public class ContaPoupanca extends Conta implements Exportavel {
    private static final double TAXA_MENSAL = 0.005;

    public ContaPoupanca(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return getSaldo() * TAXA_MENSAL;
    }

    public double aplicarJurosMensais() {
        double juros = getSaldo() * TAXA_MENSAL;
        if (juros > 0) {
            depositar(juros);
        }
        return juros;
    }

    @Override
    public String exportar() {
        return "CONTAPOUPANCA;" + getTitular() + ";"
                + String.format("%.2f", getSaldo());
    }

    @Override
    public String toString() {
        return "Conta poupanca de " + getTitular()
                + " | saldo: R$ " + String.format("%.2f", getSaldo());
    }
}` },
    { t: 'p', text: 'A poupança repete a estrutura da corrente com **corpos diferentes** — é sobrescrita, não duplicação: `calcularTarifa()` devolve `getSaldo() * TAXA_MENSAL` (0,5% do saldo), enquanto a corrente devolve a constante 2.50. O método exclusivo `aplicarJurosMensais()` calcula os juros e os credita **reutilizando `depositar`** da base: a validação de valor positivo é reaproveitada em vez de reimplementada, e o `if (juros > 0)` evita creditar zero em conta zerada. Repare que esta classe `implements Exportavel` mas **não** `Tributavel` — e mesmo assim cumpre `calcularTarifa()` por obrigação da base abstrata; os contratos ficam livres para mudar por tipo de conta sem tocar na hierarquia.' },
    { t: 'code', lang: 'java', caption: 'Endereco.java e Cliente.java', code: `// ---- Arquivo: cliente/Endereco.java ----
package com.javacademy.banco.cliente;

public class Endereco {
    private final String rua;
    private final String numero;
    private final String cidade;

    public Endereco(String rua, String numero, String cidade) {
        this.rua = rua;
        this.numero = numero;
        this.cidade = cidade;
    }

    public String getRua() { return rua; }
    public String getNumero() { return numero; }
    public String getCidade() { return cidade; }

    @Override
    public String toString() {
        return rua + ", " + numero + ", " + cidade;
    }
}

// ---- Arquivo: cliente/Cliente.java ----
package com.javacademy.banco.cliente;

import com.javacademy.banco.conta.Conta;

import java.util.ArrayList;
import java.util.List;

public class Cliente {
    private final String nome;
    private final String cpf;
    private final Endereco endereco;
    private final List<Conta> contas = new ArrayList<>();

    public Cliente(String nome, String cpf, String rua, String numero, String cidade) {
        this.nome = nome;
        this.cpf = cpf;
        // Composicao: o endereco nasce aqui e pertence ao cliente
        this.endereco = new Endereco(rua, numero, cidade);
    }

    public String getNome() { return nome; }
    public String getCpf() { return cpf; }
    public Endereco getEndereco() { return endereco; }

    public void adicionarConta(Conta conta) {
        contas.add(conta);
    }

    public List<Conta> getContas() {
        return List.copyOf(contas);
    }

    @Override
    public String toString() {
        return nome + " (" + cpf + ") - " + endereco;
    }
}` },
    { t: 'p', text: 'Em `Endereco`, os três campos são `private final` e **não existe setter**: nasce no construtor e nunca muda — é a imutabilidade que a aula de composição pedia. Já `Cliente` mostra as duas relações ao mesmo tempo. A **composição** está na linha `this.endereco = new Endereco(rua, numero, cidade);`: o cliente cria o próprio endereço a partir dos dados recebidos (não existe cliente sem endereço). A **associação** está no campo `List<Conta> contas`, preenchido por `adicionarConta` — e `getContas()` devolve `List.copyOf(contas)`, uma cópia: quem recebe não consegue alterar a lista interna por acidente, mantendo o encapsulamento do módulo 2.' },
    { t: 'code', lang: 'java', caption: 'RelatorioContas.java', code: `package com.javacademy.banco.relatorio;

import com.javacademy.banco.conta.Conta;

public class RelatorioContas {

    public static void listar(Conta[] contas) {
        for (Conta conta : contas) {
            System.out.println(conta);
        }
    }

    public static double totalDeSaldos(Conta[] contas) {
        double total = 0.0;
        for (Conta conta : contas) {
            total = total + conta.getSaldo();
        }
        return total;
    }

    public static double totalDeTarifas(Conta[] contas) {
        double total = 0.0;
        for (Conta conta : contas) {
            total = total + conta.calcularTarifa();
        }
        return total;
    }
}` },
    { t: 'p', text: 'A classe tem **um único motivo de mudança**: o formato e as contas do relatório — é a Responsabilidade única da aula de SOLID em código. Repare no laço de `totalDeTarifas`: `conta.calcularTarifa()` resolve em tempo de execução, devolvendo 2.50 na primeira volta (corrente) e 0,5% do saldo na segunda (poupança), e o laço **não tem um `if` dizendo qual tipo é a conta**. `listar` nem precisa saber disso: `System.out.println(conta)` aciona o `toString()` de cada objeto. Nenhum método guarda estado — todos recebem o vetor e devolvem o resultado, o que torna a classe fácil de testar e de reutilizar.' },
    { t: 'code', lang: 'java', caption: 'Main.java', code: `package com.javacademy.banco;

import com.javacademy.banco.cliente.Cliente;
import com.javacademy.banco.conta.Conta;
import com.javacademy.banco.conta.ContaCorrente;
import com.javacademy.banco.conta.ContaPoupanca;
import com.javacademy.banco.conta.Exportavel;
import com.javacademy.banco.conta.SaldoInsuficienteException;
import com.javacademy.banco.relatorio.RelatorioContas;

public class Main {
    public static void main(String[] args) {
        System.out.println("=== Sistema Bancário ===");

        // Cliente com endereco composto e associado a sua conta
        Cliente ana = new Cliente("Ana Souza", "111.222.333-44",
                "Rua das Flores", "120", "Campinas");
        System.out.println("Cliente: " + ana);

        ContaCorrente corrente = new ContaCorrente("Ana Souza", 1000.0);
        ContaPoupanca poupanca = new ContaPoupanca("Bruno Lima", 2000.0);
        ana.adicionarConta(corrente);
        System.out.println("Contas de Ana: " + ana.getContas().size());

        // Operacoes validadas
        corrente.depositar(500.0);
        System.out.printf("Deposito de 500.00 -> saldo: R$ %.2f%n", corrente.getSaldo());

        corrente.sacar(200.0);
        System.out.printf("Saque de 200.00 -> saldo: R$ %.2f%n", corrente.getSaldo());

        try {
            corrente.sacar(9999.0);
        } catch (SaldoInsuficienteException e) {
            System.out.println("  -> " + e.getMessage());
        }

        try {
            corrente.depositar(-10.0);
        } catch (IllegalArgumentException e) {
            System.out.println("  -> " + e.getMessage());
        }

        // Juros mensais da poupanca
        System.out.println();
        System.out.println(poupanca);
        double juros = poupanca.aplicarJurosMensais();
        System.out.printf("Juros mensais de 0.5%% creditados: R$ %.2f -> saldo: R$ %.2f%n",
                juros, poupanca.getSaldo());

        // Relatorio polimorfico: o vetor guarda o tipo base
        Conta[] contas = { corrente, poupanca };
        System.out.println();
        System.out.println("--- Relatorio de contas ---");
        RelatorioContas.listar(contas);
        System.out.printf("Total de saldos: R$ %.2f%n", RelatorioContas.totalDeSaldos(contas));
        System.out.printf("Total de tarifas: R$ %.2f%n", RelatorioContas.totalDeTarifas(contas));

        // Exportacao: interface como tipo de referencia
        Exportavel[] exportaveis = { corrente, poupanca };
        for (Exportavel item : exportaveis) {
            System.out.println("Export: " + item.exportar());
        }
    }
}` },
    { t: 'p', text: 'Como testar o conjunto: compile a árvore com `javac` (os arquivos se importam pelos pacotes) e rode `com.javacademy.banco.Main`; a saída deve bater com a sessão da descrição, inclusive os dois `->` das exceções. Depois exercite os casos de borda: depósito zero, saque exato igual ao saldo (deve passar e zerar a conta), saldo inicial negativo no construtor (recusado) e titular vazio (recusado). Nenhum desses caminhos pode expor stack trace não tratado — os dois `try/catch` do `Main` cobrem exatamente as exceções previstas nas regras de negócio.' },
    { t: 'ul', items: [
      '**Por que `titular` é `final`**: o dono de uma conta não muda no meio da vida do objeto; juntar isso com a ausência de setters de `Endereco` torna imutável justamente o que é imutável no negócio.',
      '**Por que uma exceção em vez de `boolean`**: com `boolean`, quem chama pode esquecer de checar e continuar; com exceção, a operação para no ponto da regra e a mensagem já nasce diagnóstico completo.',
      '**Por que `List.copyOf`**: devolver a lista interna permitiria que qualquer chamador fizesse `contas.clear()` por fora, destruindo o estado do cliente — a cópia fecha essa porta.',
      '**Por que os totais ficam em `RelatorioContas`**: imprimir e somar não é responsabilidade de `Conta`; quando o formato do relatório mudar, você toca em um arquivo só — a aula de SOLID cobrou exatamente isso.',
      '**Próximo passo**: guarde este projeto. No módulo 3 você adicionará testes automatizados às suas classes e aprenderá a trocar colaboradores por mocks — a disciplina de dependência por construtor que este `Main` já usa será recompensada lá.',
    ] },
  ],
}
