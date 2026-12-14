export default {
  id: 'm2l08',
  moduleId: 'm2',
  number: 8,
  title: 'Polimorfismo',
  durationMinutes: 32,

  objectives: [
    'Declarar variáveis e vetores com o tipo da superclasse apontando para objetos das subclasses',
    'Explicar o despacho dinâmico: qual corpo de método executa em tempo de execução',
    'Eliminar cadeias de `if` por tipo usando comportamento polimórfico',
    'Usar `instanceof` apenas quando a lógica for genuinamente específica de um tipo',
    'Distinguir o tipo estático (compilador) do tipo real do objeto (execução)',
  ],

  prerequisites: [
    'Ter concluído a aula "Herança e a palavra-chave super"',
    'Ter montado a hierarquia Conta, ContaCorrente e ContaPoupanca com extends',
    'Conhecer vetores e laços do módulo 1 (arrays de referência com for)',
    'Entender que um método da subclasse substitui o da superclasse nas chamadas pela subclasse',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você criou a hierarquia `Conta` com `ContaCorrente` e `ContaPoupanca`. Agora vem a pergunta que muda tudo: **e se uma variável do tipo `Conta` apontar para um objeto `ContaCorrente`?** Qual `sacar` roda — o da base, sem tarifa, ou o da corrente, que soma a tarifa antes de delegar? A resposta é o coração do polimorfismo: **executa a versão do objeto de verdade**, não a da variável.' },
    { t: 'code', lang: 'java', caption: 'Main.java (uma referência, um objeto)', code: `public class Main {
    public static void main(String[] args) {
        Conta conta = new ContaCorrente("Bruno", 2.5);

        conta.depositar(100.0);
        conta.sacar(40.0);

        System.out.println(conta.getSaldo());   // 57.5
    }
}` },
    { t: 'p', text: 'A linha `Conta conta = new ContaCorrente("Bruno", 2.5);` declara a variável com o tipo da **superclasse**, mas instancia a **subclasse**. O `depositar` usado é o herdado de `Conta`; o `sacar` executado é o de `ContaCorrente`, que delega `40.0 + 2.5 = 42.5` para a base — por isso a saída é `57.5` e não `60.0`. Nenhuma linha do `main` menciona `ContaCorrente`, e mesmo assim o comportamento dela aconteceu.' },
    { t: 'p', text: '**Polimorfismo** significa "muitas formas": o mesmo ponto do programa (a chamada `conta.sacar(40.0)`) assume formas diferentes conforme o objeto que recebe a mensagem. Nesta aula você vai entender o mecanismo por trás disso (o despacho dinâmico), aprender a eliminar as cadeias de `if (c instanceof ...)` que amadores usam para separar tipos, a montar vetores do tipo da superclasse e a usar `instanceof` com critério — nos poucos casos em que a lógica é realmente de um tipo específico.' },
    { t: 'note', kind: 'tip', title: 'A analogia do pedido na cozinha', text: 'O garçom anota "prato do dia" e entrega ao balcão; **quem decide o que fazer com o pedido é a cozinha que atende**. O programa escreve `conta.sacar(...)` uma vez só, e a classe real do objeto decide qual corpo executar — o chamador não precisa saber quem está lá dentro.' },
  ],

  theory: [
    { t: 'h2', text: 'Referência de um tipo, objeto de outro' },
    { t: 'p', text: 'Toda variável de objeto em Java tem **dois tipos** em jogo: o **tipo estático**, escrito na declaração e analisado pelo compilador, e o **tipo dinâmico**, da classe real criada com `new`, decidido em execução. Eles podem ser diferentes — e é exatamente essa dualidade que o polimorfismo explora.' },
    { t: 'code', lang: 'java', caption: 'Main.java (os dois tipos convivendo)', code: `public class Main {
    public static void main(String[] args) {
        Conta c1 = new Conta("Ana");
        Conta c2 = new ContaCorrente("Bruno", 2.5);
        Conta c3 = new ContaPoupanca("Carla", 500.0, 0.005);

        c1.depositar(100.0);
        c2.depositar(100.0);
        c3.depositar(100.0);

        System.out.println(c1.getSaldo());
        System.out.println(c2.getSaldo());
        System.out.println(c3.getSaldo());
    }
}` },
    { t: 'p', text: 'Nas três linhas `Conta c1 = ...`, `Conta c2 = ...` e `Conta c3 = ...`, o **tipo estático é sempre `Conta`** — o compilador só permite chamar o que existe em `Conta` (chamar `c2.getTarifaDeSaque()` daria erro, embora o objeto tenha tarifa). Já os tipos dinâmicos são `Conta`, `ContaCorrente` e `ContaPoupanca`, respectivamente, definidos pelo `new` à direita. A atribuição de um objeto mais específico para uma variável mais genérica é o **upcast** e acontece **automaticamente**, sem cast explícito — o oposto (mais específico a partir de mais genérico) é assunto da seção sobre `instanceof`.' },
    { t: 'table', headers: ['Pergunta', 'Quem responde', 'Ferramenta'], rows: [
      ['O que é permitido chamar nesta linha?', 'O compilador', 'Tipo estático da variável'],
      ['Qual classe é o objeto de verdade?', 'A JVM, em execução', 'Tipo dinâmico (o `new` da criação)'],
      ['Qual corpo de método executa?', 'A JVM, em execução', 'Despacho dinâmico'],
      ['São o mesmo objeto?', 'O programa', 'Operador `==`'],
    ] },
    { t: 'note', kind: 'warn', title: 'Upcast automático, downcast não', text: '`Conta c = new ContaCorrente(...)` compila sozinho, porque toda `ContaCorrente` **é** `Conta` — a subclasse é mais que a superclasse. Já `ContaCorrente cc = new Conta(...)` não compila: nem toda conta é corrente. Essa assimetria é a base de toda a segurança de tipos da herança.' },

    { t: 'h2', text: 'Despacho dinâmico: quem escolhe o corpo que executa' },
    { t: 'p', text: 'Quando você chama um método através de uma referência, a JVM **não** olha o tipo da variável para decidir o que rodar: ela consulta a classe real do objeto naquele instante e executa a versão do método encontrada lá. Esse processo se chama **despacho dinâmico** (ou resolução dinâmica de métodos) e é o motor do polimorfismo. Se a subclasse redefiniu o método, roda a dela; se não redefiniu, roda a herdada.' },
    { t: 'code', lang: 'java', caption: 'Main.java (mesma chamada, dois resultados)', code: `public class Main {
    public static void main(String[] args) {
        Conta simples = new Conta("Ana");
        Conta corrente = new ContaCorrente("Bruno", 2.5);

        simples.depositar(100.0);
        corrente.depositar(100.0);

        simples.sacar(40.0);
        corrente.sacar(40.0);

        System.out.println(simples.getSaldo());    // 60.0
        System.out.println(corrente.getSaldo());    // 57.5
    }
}` },
    { t: 'p', text: 'Compare as duas chamadas `sacar(40.0)`: o texto é idêntico, os resultados não. Em `simples.sacar(40.0)`, o objeto é `Conta` e executa o `sacar` dela — valida e subtrai 40, deixando `60.0`. Em `corrente.sacar(40.0)`, o objeto é `ContaCorrente`: roda a versão da subclasse, que monta `40.0 + 2.5` e delega com `super.sacar(42.5)` (código da aula anterior), resultando em `57.5`. Note que **nenhuma variável foi reescrita e nenhum cast foi feito** — a decisão nasceu do tipo do objeto. Já as chamadas `depositar` tiveram o mesmo efeito nos dois casos, porque nenhuma subclasse redefiniu esse método: o despacho caiu na versão herdada de `Conta`.' },
    { t: 'note', kind: 'info', title: 'Por que o compilador não decide', text: 'Se o compilador resolvesse pela variável, `corrente.sacar(40.0)` rodaria o saque sem tarifa e o sistema registraria um saldo errado. Como o compilador só enxerga o tipo estático, quem conhece o objeto em plenitude é a JVM — por isso a escolha é adiada para a execução. A formalização (sobrescrita e a anotação `@Override`) é o tema da aula 9.' },

    { t: 'h2', text: 'O fim da cadeia de if por tipo' },
    { t: 'p', text: 'Sem polimorfismo, quem precisa tratar tipos diferentes escreve código como este: testa de qual classe é o objeto, converte para o tipo concreto e executa a lógica de cada ramo. Funciona — e vira manutenção infinita a cada tipo novo.' },
    { t: 'code', lang: 'java', caption: 'RelatorioSaque.java (abordagem com instanceof)', code: `public class RelatorioSaque {
    public static void descreverSaque(Conta c, double valor) {
        if (c instanceof ContaCorrente) {
            ContaCorrente cc = (ContaCorrente) c;
            System.out.println("Saque de " + valor
                    + " com tarifa de " + cc.getTarifaDeSaque());
        } else if (c instanceof ContaPoupanca) {
            ContaPoupanca cp = (ContaPoupanca) c;
            System.out.println("Saque de " + valor
                    + " sem tarifa, rendimento de " + cp.getTaxaDeRendimento());
        } else {
            System.out.println("Saque de " + valor + " sem tarifas");
        }
    }
}` },
    { t: 'p', text: 'Perceba o custo deste formato: `instanceof` pergunta de qual classe é o objeto e o cast `(ContaCorrente) c` converte a referência para chamar `getTarifaDeSaque()`. O método **precisa conhecer todas as subclasses** — nasce `Conta` e `ContaCorrente`? Acrescente mais um `else if`. Em sistema real, essa cascata aparece em dez arquivos diferentes, e todo tipo novo obriga a revisar todos eles. A alternativa é inverter a responsabilidade: **cada classe descreve a própria forma de operar**, e quem chama apenas pede.' },
    { t: 'code', lang: 'java', caption: 'Conta.java, ContaCorrente.java e RelatorioSaque.java (versão polimórfica)', code: `// ---- Conta.java (acrescente este metodo) ----
public class Conta {
    // campos, construtores, getters e depositar das aulas anteriores

    public String descrever() {
        return "Conta de " + getTitular() + " | saldo R$ " + getSaldo();
    }
}

// ---- ContaCorrente.java (acrescente este metodo) ----
public class ContaCorrente extends Conta {
    // campos, construtor e sacar das aulas anteriores

    public String descrever() {
        return super.descrever() + " | corrente, tarifa R$ " + getTarifaDeSaque();
    }
}

// ---- RelatorioSaque.java ----
public class RelatorioSaque {
    public static void descreverSaque(Conta c, double valor) {
        System.out.println(c.descrever());
    }
}` },
    { t: 'p', text: 'Em `Conta.descrever()`, a linha `return "Conta de " + getTitular() + ...` monta a descrição genérica com os getters herdados. Em `ContaCorrente.descrever()`, o método **da subclasse substitui o da superclasse** quando chamado por um objeto corrente — e a linha `super.descrever() + " | corrente, tarifa R$ ..."` reaproveita o texto base acrescentando o detalhe, o mesmo padrão de `super` que você viu na aula anterior. O ganho está no `RelatorioSaque`: a linha `System.out.println(c.descrever());` **não tem um único `if`**, não faz cast e não conhece nenhuma subclasse — e imprime o texto certo para qualquer conta. Quando surgir a `ContaInvestimento`, só a nova classe entra na conta: `RelatorioSaque` não muda uma vírgula. Essa é a essência prática do polimorfismo.' },
    { t: 'note', kind: 'warn', title: 'Ainda sem @Override', text: 'Os métodos `descrever()` das subclasses coincidem nome, parâmetros e retorno com o da superclasse, e por isso substituem a versão herdada. A aula 9 formaliza essa regra, discute sobrecarga × sobrescrita e apresenta a anotação `@Override`, que obriga o compilador a conferir a coincidência das assinaturas.' },

    { t: 'h2', text: 'Vetores do tipo da superclasse' },
    { t: 'p', text: 'A consequência mais produtiva aparece quando os objetos entram em estruturas. Um **vetor declarado com o tipo da superclasse** aceita objetos de qualquer subclasse, e um laço percorre todos com a **mesma chamada**, sem conhecer os tipos — os arrays que você domina desde o módulo 1 ganham um papel novo.' },
    { t: 'code', lang: 'java', caption: 'Main.java (um vetor, três classes)', code: `public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new Conta("Ana"),
            new ContaCorrente("Bruno", 2.5),
            new ContaPoupanca("Carla", 500.0, 0.005)
        };

        for (int i = 0; i < contas.length; i++) {
            Conta c = contas[i];
            c.depositar(200.0);
            System.out.println(c.descrever());
        }
    }
}` },
    { t: 'p', text: 'A declaração `Conta[] contas = { ... }` cria um vetor cujo **elemento é do tipo `Conta`**, e cada posição recebe um objeto de uma classe diferente — o `new` à direita é quem define a forma de cada um. Dentro do laço, a linha `Conta c = contas[i];` apenas lê a posição (o upcast já aconteceu na montagem do vetor). Em seguida, `c.depositar(200.0)` executa o método herdado em todos, enquanto `c.descrever()` dispara o despacho dinâmico: para `contas[0]` roda a versão de `Conta`, para `contas[1]` a de `ContaCorrente` e para `contas[2]` a de `ContaPoupanca` — três formas a partir de uma linha de código. Se a poupança nasceu com 500.0, após o depósito de 200.0 a descrição dela mostra `saldo R$ 700.0`.' },
    { t: 'note', kind: 'tip', title: 'O teste de escala', text: 'Imagine acrescentar dez modalidades de conta. Com a cascata de `if`, seriam dez ramos novos em cada relatório; com o vetor polimórfico, apenas dez classes novas — e os laços existentes continuam idênticos. Quando o número de pontos que precisam mudar deixa de crescer com os tipos, o desenho está certo.' },

    { t: 'h2', text: 'instanceof usado com critério' },
    { t: 'p', text: '`instanceof` **não** é inimigo: ele é a ferramenta certa quando a lógica é **genuinamente específica** de um tipo — por exemplo, quando só a corrente tem uma informação a expor, ou quando um tipo deve ser tratado de forma excepcional. O erro é usá-lo como suporte para operações que toda a hierarquia sabe fazer: se todos os objetos respondem por `descrever()`, perguntar de qual classe são é desnecessário.' },
    { t: 'code', lang: 'java', caption: 'Main.java (downcast protegido por instanceof)', code: `public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new Conta("Ana"),
            new ContaCorrente("Bruno", 2.5)
        };

        for (int i = 0; i < contas.length; i++) {
            Conta c = contas[i];
            if (c instanceof ContaCorrente) {
                ContaCorrente cc = (ContaCorrente) c;
                System.out.println("Tarifa de " + cc.getTitular()
                        + ": " + cc.getTarifaDeSaque());
            }
        }
    }
}` },
    { t: 'p', text: 'Aqui o `instanceof` tem razão de ser: `getTarifaDeSaque()` só existe em `ContaCorrente`, então é preciso confirmar o tipo e **conferir a referência** com `(ContaCorrente) c` antes de chamá-lo — é o **downcast**. O teste `c instanceof ContaCorrente` devolve `true` apenas quando o objeto realmente é corrente, então `Ana` (posição 0) é pulada e só a linha da tarifa de `Bruno` é impressa. Repare que a linha `ContaCorrente cc = (ContaCorrente) c;` declara uma **nova referência** apontando para o mesmo objeto — nada é copiado nem convertido.' },
    { t: 'p', text: 'Por que testar antes de converter? Porque o cast em si **não é checado pelo compilador** quando a conversão é entre tipos da mesma hierarquia: gravar `ContaCorrente cc = (ContaCorrente) new Conta("Ana");` compila sem protesto e falha **em execução** com `ClassCastException`, porque um objeto `Conta` simples não tem o campo `tarifaDeSaque` para ser lido. O `instanceof` é a conferência que o compilador não faz. E o Java moderno facilita a escrita: a partir do Java 16 (tema dos seus exemplos em Java 21) existe a forma compacta `if (c instanceof ContaCorrente cc)`, que declara a variável convertida na própria condição — se o teste falhar, o bloco inteiro é ignorado.' },

    { t: 'h2', text: 'O que o polimorfismo compra — e o que ele não é' },
    { t: 'p', text: 'Feche a aula fixando o balanço completo do mecanismo, porque ele reaparece em todas as decisões de projeto do curso.' },
    { t: 'ul', items: [
      '**Reduz acoplamento**: quem chama depende de `Conta`, não de `ContaCorrente` — trocar a classe concreta não afeta o chamador.',
      '**Adiciona tipos sem tocar no código existente**: laços e relatórios recebem a nova modalidade sem nenhuma alteração (você formalizará isso como princípio Aberto/Fechado na aula 13).',
      '**Centraliza regras**: o comportamento comum mora na superclasse uma vez só; cada subclasse só descreve a própria diferença.',
      '**Não é sobrecarga**: polimorfismo é a mesma chamada executando corpos diferentes conforme o objeto; sobrecarga (mesmo nome, parâmetros distintos) é escolha do compilador — aula 9.',
      '**Não dispensa o tipo estático**: é o compilador que garante que `c` só usará a superfície de `Conta`; o despacho dinâmico decide o corpo dentro dessa superfície.',
      '**Convive com `instanceof` pontual**: exceções genuinamente tipadas merecem o teste; operações da hierarquia inteira, jamais.',
    ] },
    { t: 'p', text: 'Você acabou de percorrer o arco completo da herança: da duplicação (aula 7) até o código que não muda quando os tipos crescem (esta aula). Nas próximas aulas o desenho amadurece — a sobrescrita será formalizada na aula 9, a `Conta` poderá se tornar uma classe abstrata na aula 10 e as interfaces chegarão na aula 11, sempre sobre a mesma mecânica de referência que você acabou de dominar.' },
    { t: 'quote', text: 'No polimorfismo, quem chama pergunta "o que eu quero"; quem é chamado decide "como eu faço". Enquanto o seu código só fizer a primeira pergunta, ele não precisa saber quantas formas existem.' },
  ],

  commonMistakes: [
    {
      title: 'Achar que a variável converte o objeto',
      text: 'Escrever `Conta c = new ContaCorrente(...)` **não** transforma a corrente em conta comum: o objeto continua sendo `ContaCorrente` até o fim. Daí decorre o erro oposto — tentar chamar `c.getTarifaDeSaque()` e levar "cannot find symbol", porque quem limita a chamada é o tipo **estático** da variável, não o objeto.',
    },
    {
      title: 'Fazer instanceof para operações que toda a hierarquia faz',
      text: 'Escrever `if (c instanceof ContaCorrente) ... else if (c instanceof ContaPoupanca) ...` só para imprimir saldo ou depositar é repetir a lógica que os métodos herdados já resolvem. O laço vira gigante, e cada tipo novo obriga a refazer todos os ramos — use o método comum da superclasse e deixe o despacho dinâmico trabalhar.',
    },
    {
      title: 'Cast sem checar o tipo',
      text: 'Um downcast como `(ContaCorrente) new Conta("Ana")` passa pelo compilador (tipos da mesma hierarquia) e explode em execução com `ClassCastException`, apontando a linha do cast. Toda conversão para um tipo mais específico deve ser precedida de `instanceof` — ou melhor, reestruturada para não precisar do cast.',
    },
    {
      title: 'Esquecer que nem todo método é redefinido',
      text: 'Chamar `depositar` em uma `ContaPoupanca` executa o método de `Conta`, porque a poupança não escreveu a própria versão: o despacho cai na herança. Se você esperava um comportamento diferente, é preciso **declarar o método na subclasse** — herança traz o método pronto, mas não adivinha a sua intenção.',
    },
    {
      title: 'Guardar tipos concretos em campos de sistema que deveriam ser genéricos',
      text: 'Declarar `ContaCorrente corrente` em todo lugar obriga todo chamador a conhecer a modalidade e impede colocar contas misturadas em uma mesma lista. Prefira o tipo mais genérico que resolve a necessidade (`Conta`) e deixe a forma específica entrar apenas onde a lógica realmente exige.',
    },
  ],

  bestPractices: [
    {
      title: 'Programe contra a superclasse',
      text: 'Parâmetros, vetores e variáveis devem receber o tipo que resolve a necessidade — quase sempre `Conta`, não `ContaCorrente`. Assim o trecho aceita qualquer modalidade atual e futura sem edição, e o compilador continua garantindo a superfície de métodos disponível.',
    },
    {
      title: 'Movida o comportamento para o método da classe certa',
      text: 'Antes de criar um `if` por tipo, pergunte se a diferença não é melhor descrita por um método que cada classe redefina (`descrever`, e mais adiante `calcularTributo`). O custo do polimorfismo é escrever o método em cada subclasse; o custo da cascata é manter o `if` em todos os chamadores.',
    },
    {
      title: 'Reserve instanceof para regras excepcionais',
      text: 'Use o teste apenas quando a lógica não puder ser expressa pela hierarquia — expor um dado exclusivo de um tipo ou tratar um caso proibido. Se o `if` aparecer mais de uma vez para a mesma pergunta, sinal de que falta um método na superclasse.',
    },
    {
      title: 'Confira sempre o tipo antes de converter para baixo',
      text: 'Antes de qualquer cast para subclasse, garanta `instanceof` (ou use a forma `if (c instanceof ContaCorrente cc)` do Java 21). A checagem custa uma linha e elimina a única falha silenciosa da conversão: o `ClassCastException` que só aparece no meio da execução.',
    },
    {
      title: 'Descreva o estado com toString/descrever polimórfico',
      text: 'Um método de descrição redefinido em cada classe elimina relatórios com cadeias de `if` e produz textos consistentes em log e em tela. É o mesmo padrão que você usará em qualquer entidade do projeto a partir do módulo 4.',
    },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto: polimorfismo é uma referência da superclasse apontando para um objeto da subclasse, com a JVM executando o comportamento real do objeto em cada chamada.' },
    { t: 'ul', items: [
      '**Tipo estático** (declaração, decide o que o compilador aceita) × **tipo dinâmico** (o `new`, decide o comportamento em execução).',
      'O upcast `Conta c = new ContaCorrente(...)` é **automático**; o downcast para subclasse exige cast e, antes dele, `instanceof`.',
      '**Despacho dinâmico**: a chamada `conta.sacar(40.0)` executa o corpo da classe real do objeto — `ContaCorrente` descontou a tarifa sem o `main` saber disso.',
      'Se a subclasse **não** redefinir o método, executa a versão **herdada** da superclasse.',
      'Vetor `Conta[]` recebe objetos de todas as subclasses e um laço `for` os trata com a **mesma chamada**, sem `if`.',
      'Cascata de `instanceof` por tipo = acoplamento crescente; método redefinido em cada subclasse = código que não muda.',
      '`instanceof` é legítimo só para **lógica específica de um tipo** (dado exclusivo, caso proibido) — e protege o cast contra `ClassCastException`.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 9 você formaliza o que usou aqui: sobrescrita (mesma assinatura, corpo novo, anotação `@Override`) e sobrecarga (mesmo nome, parâmetros diferentes) — as duas ideias que iniciantes costumam trocar.' },
  ],

  exercises: [
    {
      id: 'm2l08e1',
      type: 'mc',
      question: 'Em `Conta c = new ContaCorrente("Bruno", 2.5);`, qual afirmação está correta?',
      options: [
        'A variável e o objeto são do tipo ContaCorrente porque o new está à direita',
        'O compilador limita as chamadas ao que existe em Conta, mas o objeto é ContaCorrente e o comportamento executado é o dele',
        'O compilador converte o objeto em Conta no momento da atribuição',
        'A variável é do tipo ContaCorrente e o objeto é do tipo Conta',
      ],
      answer: 1,
      explanation: 'O **tipo estático** é `Conta` (declaração) e por isso `c.getTarifaDeSaque()` não compila; o **tipo dinâmico** continua `ContaCorrente`, definido pelo `new`, e é dele que sai o comportamento em execução. Nenhuma conversão do objeto acontece — o upcast muda apenas a "lente" da variável. A opção 1 inverte os papéis, a 3 descreve uma conversão que não existe, e a 4 repete a mesma inversão de forma diferente.',
    },
    {
      id: 'm2l08e2',
      type: 'code',
      question: 'Considere a hierarquia da aula: Conta tem sacar que valida e subtrai; ContaCorrente sobrescreve sacar delegando com super.sacar(valor + tarifa). O que este programa imprime?',
      code: `public class Main {
    public static void main(String[] args) {
        Conta conta = new Conta("Ana");
        Conta corrente = new ContaCorrente("Bruno", 2.5);

        conta.depositar(100.0);
        corrente.depositar(100.0);

        conta.sacar(40.0);
        corrente.sacar(40.0);

        System.out.println(conta.getSaldo());
        System.out.println(corrente.getSaldo());
    }
}`,
      lang: 'java',
      options: [
        '60.0 e 57.5',
        '60.0 e 60.0',
        '57.5 e 57.5',
        'Erro de compilação: sacar não pode ser chamado por variável do tipo Conta',
      ],
      answer: 0,
      explanation: 'Em `conta.sacar(40.0)` o objeto é `Conta` puro: 100 − 40 = **60.0**. Em `corrente.sacar(40.0)` o despacho dinâmico escolhe a versão de `ContaCorrente`, que delega `super.sacar(40.0 + 2.5)` — ou seja, 100 − 42,5 = **57.5**. As opções 2 e 3 pressupõem que ambos executam o mesmo corpo, que é justamente o que o polimorfismo nega; a opção de erro esquece que `depositar` e `sacar` são membros de `Conta`, perfeitamente chamáveis pela variável base.',
    },
    {
      id: 'm2l08e3',
      type: 'tf',
      question: 'Percorrer um vetor do tipo Conta exigindo um if com instanceof para cada subclasse é a forma correta de chamar depositar em todos os elementos.',
      answer: false,
      explanation: '`depositar` existe em `Conta` e é herdado por todas as subclasses, então o laço chama `contas[i].depositar(...)` direto: o despacho dinâmico cuida do resto. `instanceof` só seria necessário para algo que **só** um tipo específico tem (como ler a tarifa da corrente). Usar o teste para operações da hierarquia inteira traz de volta a cascata de `if` que o polimorfismo veio eliminar.',
    },
    {
      id: 'm2l08e4',
      type: 'short',
      question: 'Explique o que acontece na chamada conta.sacar(40.0) quando conta é do tipo Conta mas aponta para um objeto ContaCorrente, e por que isso dispensa cadeias de if.',
      keywords: [
        ['despacho', 'dinamico', 'dinâmico', 'classe real', 'objeto real', 'subclasse'],
        ['executa', 'roda', 'sobrescrev', 'versao', 'versão'],
        ['if', 'instanceof', 'tipo', 'cascata'],
      ],
      answerText: 'A JVM executa a versão de sacar definida em ContaCorrente, porque o despacho dinâmico decide pelo tipo real do objeto, não pela variável. Assim quem chama não precisa testar o tipo com if: uma única linha serve para qualquer conta.',
      explanation: 'A resposta certa traz as duas pontas do mecanismo: **quem decide é o objeto** (despacho dinâmico, corpo da subclasse) e **quem não decide é o chamador** (não testa tipo nenhum). Sem isso, o programador teria de escrever `if (c instanceof ContaCorrente)` em cada ponto que saca, repetindo a lógica e quebrando a cada tipo novo — é exatamente a cascata que o polimorfismo elimina.',
    },
    {
      id: 'm2l08e5',
      type: 'code',
      question: 'Considerando a hierarquia Conta (superclasse) e ContaCorrente (subclasse) desta aula, o programa abaixo compila sem erros. O que acontece quando ele é executado?',
      code: `public class Main {
    public static void main(String[] args) {
        Conta c = new Conta("Ana");
        ContaCorrente cc = (ContaCorrente) c;

        cc.depositar(50.0);
        System.out.println(cc.getTarifaDeSaque());
    }
}`,
      lang: 'java',
      options: [
        'Imprime 0.0, porque a conversão zera a tarifa da conta',
        'Erro de compilação: Java não permite converter Conta em ContaCorrente',
        'Executa normalmente e imprime a tarifa padrão da conta',
        'Compila, mas em execução lança ClassCastException na linha do cast',
      ],
      answer: 3,
      explanation: '`ContaCorrente` é subclasse de `Conta`, então o compilador **autoriza** o downcast — ele não consegue garantir qual objeto está na variável em tempo de build. Na execução, `c` aponta para um objeto `Conta` simples, que não possui o campo `tarifaDeSaque`; a JVM detecta a incompatibilidade e lança `ClassCastException` já na linha `ContaCorrente cc = (ContaCorrente) c;`, antes mesmo do `depositar`. A proteção é preceder a conversão de `if (c instanceof ContaCorrente)`. A opção de erro de compilação descreveria o upcast invertido (`ContaCorrente x = new Conta(...)`), que é proibido justamente por não existir conversão implícita nessa direção.',
    },
  ],

  challenge: {
    id: 'm2l08c1',
    title: 'Relatório polimórfico do banco',
    fileName: 'Main.java',
    prompt: `Use a hierarquia da aula anterior (Conta, ContaCorrente e ContaPoupanca) e monte o relatório do banco inteiro sem conhecer os tipos. Requisitos:
1. Acrescente em Conta o método String descrever(), devolvendo "Conta de <titular> | saldo R$ <saldo>"; em ContaCorrente, a versão que devolve o texto base acrescentado de " | corrente, tarifa R$ <tarifa>" usando super.descrever(); em ContaPoupanca, o texto base acrescentado de " | poupanca, rendimento <taxa>".
2. No Main, declare Conta[] contas com quatro objetos: new Conta("Ana", 1000.0), new ContaCorrente("Bruno", 2.5), new ContaPoupanca("Carla", 500.0, 0.005) e new ContaCorrente("Diego", 4.0).
3. Percorra o vetor com laço for SEM nenhum instanceof: em cada volta, deposite 200.0 na conta e acumule o saldo de getSaldo() em uma variável total.
4. Ainda no laço, imprima o resultado de descrever() de cada conta — uma linha por conta.
5. Depois do laço, imprima "Total em contas: " seguido do total. Com os saldos iniciais 1000.0, 0.0, 500.0 e 0.0, mais o depósito de 200.0 em cada conta, a saída esperada é 2300.0.
6. Em um bloco separado, use instanceof exatamente uma vez para identificar as contas correntes e imprimir "Tarifa de Bruno: 2.5" e "Tarifa de Diego: 4.0", com cast seguro para ContaCorrente.`,
    starterCode: `// Conta.java
public class Conta {
    // campos, construtores, depositar, sacar e getters da aula anterior

    // acrescente descrever() aqui
}

// ContaCorrente.java
public class ContaCorrente extends Conta {
    // construtor com super(...) e sacar com super.sacar(...)

    // acrescente descrever() redefinindo o da superclasse
}

// ContaPoupanca.java
public class ContaPoupanca extends Conta {
    // construtor com super(...) e aplicarRendimento()

    // acrescente descrever() redefinindo o da superclasse
}

// Main.java
public class Main {
    public static void main(String[] args) {
        // 1) vetor do tipo Conta com os quatro objetos
        // 2) laço for sem instanceof: deposita 200.0, soma o total e imprime descrever()
        // 3) imprime "Total em contas: " + total
        // 4) bloco com instanceof para imprimir a tarifa de cada corrente
    }
}`,
    criteria: [
      'Conta, ContaCorrente e ContaPoupanca declaram descrever() com a mesma assinatura, e as subclasses reaproveitam a base com super.descrever()',
      'O vetor é declarado como Conta[] e recebe objetos das três classes sem cast na montagem',
      'O laço principal percorre o vetor chamando depositar, getSaldo e descrever sem nenhuma ocorrência de instanceof',
      'A variável total é acumulada dentro do laço e a linha final imprime "Total em contas: 2300.0"',
      'instanceof aparece apenas no bloco da tarifa, sempre seguido do cast para ContaCorrente',
      'Cada conta imprime a própria descrição (linhas distintas para Conta, corrente e poupança) e as tarifas de Bruno e Diego são impressas',
    ],
    modelSolution: [
      { t: 'p', text: 'Solução completa. Repare que o laço principal não tem nenhuma menção a classe concreta: ele só fala com `Conta` — e a forma de cada objeto aparece nas descrições impressas.' },
      { t: 'code', lang: 'java', caption: 'Conta.java', code: `public class Conta {
    private String titular;
    private double saldo;

    public Conta(String titular) {
        this.titular = titular;
        this.saldo = 0.0;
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

    public String descrever() {
        return "Conta de " + getTitular() + " | saldo R$ " + getSaldo();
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
        super.sacar(valor + tarifaDeSaque);
    }

    public String descrever() {
        // reaproveita o texto da superclasse e acrescenta o detalhe proprio
        return super.descrever() + " | corrente, tarifa R$ " + getTarifaDeSaque();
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

    public String descrever() {
        return super.descrever() + " | poupanca, rendimento " + getTaxaDeRendimento();
    }
}` },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new Conta("Ana", 1000.0),
            new ContaCorrente("Bruno", 2.5),
            new ContaPoupanca("Carla", 500.0, 0.005),
            new ContaCorrente("Diego", 4.0)
        };

        double total = 0.0;
        for (int i = 0; i < contas.length; i++) {
            Conta c = contas[i];
            c.depositar(200.0);
            total = total + c.getSaldo();
            System.out.println(c.descrever());
        }

        System.out.println("Total em contas: " + total);

        for (int i = 0; i < contas.length; i++) {
            Conta c = contas[i];
            if (c instanceof ContaCorrente) {
                ContaCorrente cc = (ContaCorrente) c;
                System.out.println("Tarifa de " + cc.getTitular() + ": " + cc.getTarifaDeSaque());
            }
        }
    }
}` },
      { t: 'p', text: 'A saída esperada, nesta ordem, é: `Conta de Ana | saldo R$ 1200.0`, `Conta de Bruno | saldo R$ 200.0 | corrente, tarifa R$ 2.5`, `Conta de Carla | saldo R$ 700.0 | poupanca, rendimento 0.005`, `Conta de Diego | saldo R$ 200.0 | corrente, tarifa R$ 4.0`, `Total em contas: 2300.0` e, por fim, `Tarifa de Bruno: 2.5` e `Tarifa de Diego: 4.0`. Se as quatro primeiras linhas tiverem todas o mesmo formato, o `descrever()` da subclasse não foi redefinido — confira se a versão de `ContaCorrente` e `ContaPoupanca` usa `super.descrever()`; se o total divergir, verifique se o depósito de 200.0 está dentro do laço; e se as linhas de tarifa não aparecerem, o `instanceof` não encontrou a classe correta no bloco final.' },
    ],
  },
}
