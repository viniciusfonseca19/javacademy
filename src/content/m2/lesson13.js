export default {
  id: 'm2l13',
  moduleId: 'm2',
  number: 13,
  title: 'Pacotes, boas práticas de POO e princípios SOLID',
  durationMinutes: 34,

  objectives: [
    'Organizar classes em pacotes seguindo a correspondência entre pasta e pacote',
    'Declarar `package` e `import` para dividir um programa em vários arquivos',
    'Avaliar coesão e acoplamento de uma classe e aplicar a Lei de Demeter',
    'Aplicar os cinco princípios SOLID a exemplos do sistema bancário',
    'Revisar um código com um checklist de boas práticas de orientação a objetos',
  ],

  prerequisites: [
    'Ter concluído a aula "Composição e associação entre objetos"',
    'Ter concluído a aula "Interfaces" e saber declarar `Tributavel` e `Exportavel`',
    'Ter concluído a aula "Classes abstratas" com `Conta` abstrata e `calcularTarifa()`',
    'Ter compilado programas com `javac` e `java`, como na aula "JDK, JVM e JRE: compilação e execução"',
  ],

  intro: [
    { t: 'p', text: 'Seus programas até agora cabiam em poucos arquivos na mesma pasta. Mas o Sistema Bancário do projeto do módulo já tem `Conta`, `ContaCorrente`, `ContaPoupanca`, `Cliente`, `Endereco`, `RelatorioContas`... e vai crescer. Deixar tudo no pacote padrão é como guardar documentos importantes na gaveta da mesa: funciona até o dia em que você não encontra mais nada, não consegue distinguir seu `Conta` do `Conta` de outro sistema e o compilador nem sabe qual arquivo você quer dizer.' },
    { t: 'p', text: 'Esta é a aula de **consolidação** do módulo. Primeiro você organiza o código em **pacotes** (pasta + namespace + regras de importação) e alinha as convenções de nomenclatura que qualquer time Java exige. Depois passa por duas medidas de qualidade — **coesão, acoplamento e a Lei de Demeter** — e encerra com os princípios **SOLID**, um por seção, cada um com um exemplo curto do banco. O princípio **Aberto/Fechado**, prometido na aula de interfaces, é o destaque.' },
    { t: 'p', text: 'No fim, você recebe um **checklist prático** para revisar o próprio código antes de considerar uma tarefa terminada — a mesma lista que um revisor de código sênior usaria na sua pull request.' },
    { t: 'note', kind: 'tip', title: 'Como aproveitar', text: 'Traga os arquivos das aulas anteriores: ao ler cada seção, **aplique na hora** ao seu projeto do módulo. Um princípio só vira conhecimento quando você o usa para corrigir algo que já escreveu.' },
  ],

  theory: [
    { t: 'h2', text: 'Pacotes: quando a pasta vira namespace' },
    { t: 'p', text: 'Um **pacote** é um mecanismo do Java para agrupar classes relacionadas em uma pasta e dar um nome (namespace) a esse grupo. A correspondência é exata e obrigatória: **cada nível de pasta vira um nível de pacote separado por ponto**, e a declaração `package` do arquivo precisa bater com o caminho da pasta onde ele está.' },
    { t: 'code', lang: 'plaintext', caption: 'Estrutura de pastas do projeto bancário', code: `banco/
  com/
    javacademy/
      banco/
        conta/
          Conta.java
          ContaCorrente.java
          ContaPoupanca.java
        cliente/
          Cliente.java
          Endereco.java
        relatorio/
          RelatorioContas.java
        Main.java` },
    { t: 'p', text: 'Lendo a árvore de cima para baixo: o arquivo `ContaCorrente.java` está em `banco/com/javacademy/banco/conta/`, logo ele declara `package com.javacademy.banco.conta;`. A pasta `relatorio/` vira o pacote `com.javacademy.banco.relatorio`, e `Main.java` fica na raiz do pacote `com.javacademy.banco`. Repare nas convenções: **todas as pastas em minúsculas**, sem acento e sem hífen — nomes de pacote não aceitam acentuação nem caracteres especiais.' },
    { t: 'p', text: 'Por que isso importa na prática? Três motivos imediatos: dois arquivos podem ter o mesmo nome de classe **em pacotes diferentes** sem conflito (o nome completo passa a ser o pacote mais a classe); o compilador sabe exatamente onde procurar cada arquivo; e o time consegue navegar por domínio — tudo que é conta num lugar, tudo que é cliente em outro.' },

    { t: 'h2', text: 'Declarando package, import e convenções de nomes' },
    { t: 'p', text: 'A regra de ouro: **a declaração `package` é a primeira linha do arquivo** (antes de qualquer `class`, depois apenas de comentários). Para usar classes de outros pacotes, escreva `import` logo em seguida — ou use o nome totalmente qualificado (`com.javacademy.banco.conta.ContaCorrente`) direto no código, sem import.' },
    { t: 'code', lang: 'java', caption: 'ContaCorrente.java', code: `package com.javacademy.banco.conta;

import com.javacademy.banco.cliente.Cliente;

public class ContaCorrente extends Conta {
    private Cliente titular;

    public ContaCorrente(Cliente titular, double saldoInicial) {
        super(titular.getNome(), saldoInicial);
        this.titular = titular;
    }

    public Cliente getTitular() {
        return titular;
    }
}` },
    { t: 'p', text: 'Analisando: a **linha 1**, `package com.javacademy.banco.conta;`, declara o pacote do arquivo — se ela estiver errada ou ausente, o compilador não encontra a classe em tempo de execução com `ClassNotFoundException` ou rejeita a build. A **linha 3**, `import com.javacademy.banco.cliente.Cliente;`, traz a classe de outro pacote para o arquivo; sem esse import, o simples uso de `Cliente` na linha 6 seria erro de compilação. Note que `ContaCorrente` continua estendendo `Conta` **sem import**: as duas estão no mesmo pacote, e membros do mesmo pacote não precisam ser importados entre si.' },
    { t: 'ul', items: [
      '**Classes, interfaces e enums** em PascalCase: `ContaCorrente`, `Endereco`, `RelatorioContas`.',
      '**Métodos e atributos** em camelCase: `calcularTarifa()`, `totalDeContas`.',
      '**Constantes** em maiúsculas com sublinhado: `TARIFA_FIXA`, `TAXA_MENSAL`.',
      '**Pacotes** em minúsculas, uma palavra por nível quando possível: `com.javacademy.banco.conta`.',
      '**Interfaces por capacidade**, sem o prefixo `I` de outras linguagens: `Tributavel`, `Exportavel` — padrão da aula 11.',
      '**Nomes de negócio, não de técnica**: `saldo`, `titular`, `adicionarConta` em vez de `valor2`, `listaDados`, `processar1`.',
    ] },
    { t: 'note', kind: 'info', title: 'O nome-base do curso', text: 'Os exemplos usam `com.javacademy.banco` porque o domínio é bancário. A partir do módulo 4, o projeto do curso — a API **TaskFlow** — usará o nome-base `com.javacademy.taskflow`, com o mesmo padrão: empresa, projeto e depois a camada (`service`, `controller`, `model`). A estrutura muda, a regra não.' },

    { t: 'h2', text: 'Coesão, acoplamento e a Lei de Demeter' },
    { t: 'p', text: 'Antes dos princípios, duas medidas que você já pode aplicar a qualquer classe. **Coesão** é o quanto os membros de uma classe trabalham juntos para um único propósito: uma `Conta` que calcula saldo, gera relatório em PDF e envia e-mail tem coesão baixa — três assuntos diferentes dentro da mesma caixa. **Acoplamento** é o quanto uma classe conhece e depende de outras: menos dependências externas significa mais liberdade para mudar.' },
    { t: 'p', text: 'A **Lei de Demeter** é a regra prática do acoplamento baixo: **fale apenas com seus vizinhos imediatos**. Não percorra correntes longas de chamadas como `cliente.getConta().getSaldo()` — quem chama `Cliente` acabou se metendo dentro do funcionamento interno de `Conta`. Prefira pedir ao vizinho o que você precisa (`cliente.getSaldoDaContaAtual()`, um método que o próprio `Cliente` resolve) ou receba o dado pronto por parâmetro. O benefício: se a estrutura interna mudar, só o dono é afetado, não todo mundo que encadeava chamadas.' },

    { t: 'h2', text: 'SOLID: cinco princípios, cinco exemplos bancários' },
    { t: 'p', text: 'SOLID é um acrônimo de cinco princípios de projeto propostos por Robert C. Martin — não são regras de sintaxe, mas **critérios de design** que explicam por que certos códigos são fáceis de mudar e outros viram pedreira. Cada letra abaixo vem com um exemplo curto do Sistema Bancário. Guarde a ideia central de cada uma; a profundidade vem com a prática dos próximos módulos.' },

    { t: 'h3', text: 'S — Responsabilidade única' },
    { t: 'p', text: 'Uma classe deve ter **um único motivo para mudar**. Se `Conta` calculasse saldo *e* montasse relatório de clientes, uma mudança de formato do relatório mexeria na classe que é dona do dinheiro — território perigoso. A saída é extrair o relatório para uma classe própria, coesa e testável em separado.' },
    { t: 'code', lang: 'java', caption: 'RelatorioContas.java', code: `package com.javacademy.banco.relatorio;

import com.javacademy.banco.conta.Conta;

public class RelatorioContas {
    public double somarSaldos(Conta[] contas) {
        double total = 0.0;
        for (int i = 0; i < contas.length; i++) {
            total = total + contas[i].getSaldo();
        }
        return total;
    }

    public String linhaDoCliente(Conta conta) {
        return conta.getTitular() + " | saldo " + conta.getSaldo();
    }
}` },
    { t: 'p', text: 'Aqui cada classe tem um motivo de mudança distinto: `Conta` muda quando a **regra de saldo** muda; `RelatorioContas` muda quando o **formato do relatório** muda. Repare que `RelatorioContas` apenas **usa** `Conta` (chama `getSaldo()` e `getTitular()`) — ela não guarda estado de conta nenhuma, só lê. Se amanhã o relatório passar a exportar em CSV, você toca em um arquivo só, e as contas nem sabem.' },

    { t: 'h3', text: 'O — Aberto/Fechado' },
    { t: 'p', text: 'Classes devem estar **abertas para extensão, fechadas para modificação**: você acrescenta comportamento novo criando código novo, sem reescrever o que já funciona. Era exatamente essa promessa da aula de interfaces — "adicionar um terceiro tipo de conta não exige nenhuma alteração no laço". Com `Conta` abstrata e `calcularTarifa()` como ponto de variação, um novo tipo de conta entra sem tocar em ninguém.' },
    { t: 'code', lang: 'java', caption: 'ContaInvestimento.java', code: `package com.javacademy.banco.conta;

public class ContaInvestimento extends Conta {
    private static final double TAXA_ADMINISTRACAO = 0.01;

    public ContaInvestimento(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return getSaldo() * TAXA_ADMINISTRACAO;
    }
}` },
    { t: 'p', text: 'O que mudou e o que **não** mudou: o arquivo `ContaInvestimento.java` é **novo** (extensão), enquanto `Conta`, `ContaCorrente`, `ContaPoupanca` e o laço do `Main` que soma `calcularTarifa()` permanecem **intactos** (fechados para modificação). Se o `Main` precisasse de um `else if` novo a cada tipo de conta, o princípio estaria violado: cada nova conta exigiria reabrir e editar código já testado — é assim que projetos acumulam regressões.' },
    { t: 'note', kind: 'tip', title: 'Como detectar a violação', text: 'Procure no código métodos cheios de `if (x instanceof TipoY)` ou cadeias de `switch` que crescem a cada nova exigência de negócio. Essa é a assinatura de um código fechado para extensão: cada novidade obriga a mexer no mesmo lugar de antes.' },

    { t: 'h3', text: 'L — Substituição de Liskov' },
    { t: 'p', text: 'Objetos de um subtipo devem poder substituir os do tipo base **sem quebrar quem os usa**. `ContaPoupanca` é usável onde se espera `Conta`: `Conta c = new ContaPoupanca("Ana", 2000.0);` seguido de `c.depositar(100.0)` ou `c.sacar(50.0)` continua funcionando, porque a poupança honra o combinado da base — mesmo nome, mesmos parâmetros e o **mesmo significado** de retorno. O exemplo clássico de violação: se `Conta.sacar` devolve `false` quando não há saldo, uma subclasse que passasse a lançar exceção no mesmo caso quebraria todo código que tratava o `false` — a substituição deixaria de ser segura.' },
    { t: 'p', text: 'O teste prático é simples: **use a subclasse no lugar da base em um código que só conhece a base** e pergunte se o comportamento continua esperável. Se sobrescrever mudar o contrato (mudar retorno em exceção, inverter o sentido de um valor, exigir pré-condições novas), o desenho está errado — mesmo compilando perfeitamente.' },

    { t: 'h3', text: 'I — Segregação de interfaces' },
    { t: 'p', text: 'Uma interface deve ser **pequena e específica**: interfaces gordas forçam quem implementa a escrever métodos que nem usa. Se existisse um único contrato gigante cobrindo tributo, relatório e exportação, uma conta que só calcula tributo teria que implementar corpo para tudo — ou pior, deixar métodos vazios, que é mentira de design.' },
    { t: 'code', lang: 'java', caption: 'ContaRelatorio.java (ruim) e Tributavel.java com Exportavel.java (bom)', code: `// ---- Arquivo: ContaRelatorio.java (interface gorda) ----
public interface ContaRelatorio {
    double getSaldo();
    String gerarRelatorio();
    double calcularTributo();
    void exportarParaArquivo();
}

// ---- Arquivo: Tributavel.java (contrato pequeno) ----
public interface Tributavel {
    double calcularTributo();
}

// ---- Arquivo: Exportavel.java (contrato pequeno) ----
public interface Exportavel {
    String gerarRelatorio();
}` },
    { t: 'p', text: 'Compare os dois lados: a interface gorda `ContaRelatorio` mistura **quatro** capacidades e obriga qualquer implementadora a cumprir as quatro; já `Tributavel` e `Exportavel` (o desenho que você construiu na aula 11) permitem que uma classe assuma **só o que ela realmente faz** — `ContaCorrente implements Tributavel, Exportavel`, enquanto uma classe de outra natureza pode implementar apenas um. Quando surgir uma capacidade nova, você cria um contrato novo em vez de engordar um existente e quebrar todas as implementações.' },

    { t: 'h3', text: 'D — Inversão de dependência' },
    { t: 'p', text: 'Módulos de alto nível (regras de negócio) não devem depender de módulos de baixo nível (classes concretas); **ambos devem depender de abstrações**. Na prática: quem consome define o contrato que precisa (`Tributavel`) e as classes concretas se oferecem para cumprí-lo. O relatório passa a depender do contrato, não de `ContaCorrente` ou `ContaPoupanca`.' },
    { t: 'code', lang: 'java', caption: 'RelatorioTributos.java', code: `package com.javacademy.banco.relatorio;

import com.javacademy.banco.conta.Tributavel;

public class RelatorioTributos {
    public double totalTributos(Tributavel[] itens) {
        double total = 0.0;
        for (int i = 0; i < itens.length; i++) {
            total = total + itens[i].calcularTributo();
        }
        return total;
    }
}` },
    { t: 'p', text: 'Repare na linha 4: o import traz a **interface**, e o parâmetro da linha 6 é `Tributavel[]` — o relatório não sabe (nem precisa saber) que existem `ContaCorrente` e `ContaPoupanca`. Qualquer classe que cumpra o contrato entra no vetor sem que `RelatorioTributos` seja editada, e os testes podem passar um dublê qualquer no lugar de uma conta real. Essa inversão — quem chama passa a depender da abstração, e não o contrário — é o pilar da **injeção de dependência**.' },
    { t: 'note', kind: 'info', title: 'Onde isso vira prática de verdade', text: 'O módulo 4 usa isso de verdade: o Spring cria as implementações concretas e as entrega (injeta) para quem pede a abstração — você escreve `RelatorioTributos(Tributavel ...)` e o framework decide o objeto que chega. Entender a inversão de dependência agora é o que vai fazer o Spring parecer óbvio depois.' },

    { t: 'h2', text: 'Checklist prático para revisar seu código' },
    { t: 'p', text: 'Antes de dizer que uma tarefa terminou, percorra esta lista. Ela condensa tudo o que o módulo ensinou, na ordem em que vale verificar:' },
    { t: 'ol', items: [
      'O arquivo declara `package` na primeira linha e o caminho da pasta bate com o pacote ponto a ponto.',
      'Cada classe tem **uma responsabilidade** só, e o nome dela diz claramente o que ela faz.',
      'Os campos são `private`, os métodos públicos expõem comportamento e a validação acontece no ponto de mudança de estado.',
      'A hierarquia foi usada apenas para "é um tipo de"; relações de "tem" viraram atributos (associação ou composição).',
      'Um caso novo de negócio entra **criando classe nova**, sem editar as que já funcionam (Aberto/Fechado).',
      'Nenhuma sobrescrita muda o contrato da superclasse — as subclasses são substituíveis com segurança (Liskov).',
      'As interfaces são pequenas, por capacidade, e o código depende delas (`Tributavel`), não das classes concretas.',
      'Não há encadeamentos compridos de chamada; cada classe fala apenas com seus vizinhos imediatos (Lei de Demeter).',
    ] },
    { t: 'p', text: 'Se oito itens parecem muitos, lembre-se de que um revisor de código passa exatamente por essa lista em minutos — e que quase toda correção de design evitada aqui vale horas de refatoração depois. Ninguém aplica tudo de primeira: escolha um item por tarefa, e em algumas semanas a revisão será automática.' },
    { t: 'divider' },
    { t: 'quote', text: 'Pacote organiza o ARQUIVO, coesão e acoplamento medem a QUALIDADE da classe, e os princípios SOLID orientam como ela evolui sem virar uma bola de dependências.' },
  ],

  commonMistakes: [
    { title: 'Declarar package errado ou esquecer o import do outro pacote', text: 'Escrever `package com.javacademy.banco;` num arquivo que está na pasta `conta/` quebra a correspondência pasta-pacote: o `javac` pode até compilar, mas em execução aparece `ClassNotFoundException`. Da mesma forma, usar `Cliente` vindo de outro pacote sem `import` gera erro de compilação imediato. Mantenha a primeira linha do arquivo sempre igual ao caminho da pasta.' },
    { title: 'Criar uma classe que faz relatório, valida e persiste ao mesmo tempo', text: 'Uma `Conta` que calcula tarifa, monta texto de relatório e grava em arquivo tem três responsabilidades: qualquer mudança de formato obriga mexer na classe do dinheiro. Quando notar métodos sem relação entre si na mesma classe, extraia o que foge ao tema principal para uma classe nova com nome próprio, como `RelatorioContas`.' },
    { title: 'Montar uma interface gorda única para o sistema inteiro', text: 'Declarar um contrato com dez métodos obriga toda implementadora a escrever dez corpos, mesmo que use dois — e acrescentar o décimo primeiro quebra todas as classes existentes. Prefira contratos pequenos por capacidade (`Tributavel`, `Exportavel`); quem precisa de mais, implementa mais de um.' },
    { title: 'Achar que Aberto/Fechado é sobre comentar código', text: 'Escrever "não modificar" num comentário não fecha nada: o princípio se cumpre com **mecanismo** — métodos abstratos, interfaces e polimorfismo. Se cada tipo novo de conta exige editar um `if` ou um `switch` existente, o código está fechado para extensão e aberto para regressão; troque a cadeia de condições por uma hierarquia que implementa o comportamento.' },
  ],

  bestPractices: [
    { title: 'Organize o pacote por domínio, não por tipo de arquivo', text: 'Agrupe `conta`, `cliente` e `relatorio` por conceito de negócio, mantendo juntos o que muda junto. Estruturas do tipo "todas as classes em `model`, todos os utilitários em `util`" espalham uma mesma mudança por várias pastas e tornam a navegação do time muito mais cara.' },
    { title: 'Programe contra a abstração desde o primeiro parâmetro', text: 'Ao criar um método, pergunte se o tipo concreto importa para quem chama. Se não importa, declare `Tributavel[] itens` em vez de `ContaCorrente[]` — o método fica pronto para qualquer implementação futura e para testes com objetos falsos, sem alteração.' },
    { title: 'Meça o acoplamento antes de aceitar um encadeamento', text: 'Cadeias como `a.getB().getC().processar()` vazam a estrutura interna de várias classes para o chamador. Quebre o encadeamento pedindo ao vizinho direto o resultado pronto ou recebendo o dado por parâmetro: a mudança deixa de ter efeito em cascata.' },
    { title: 'Use o checklist como rotina de revisão, não como teoria', text: 'Antes de entregar uma tarefa, percorra os oito itens contra o próprio diff. A revisão guiada por critérios objetivos encontra problemas em minutos — enquanto uma leitura solta do código deixa passar exatamente as falhas de design que mais custam corrigir depois.' },
  ],

  summary: [
    { t: 'p', text: 'O fechamento do módulo, em um minuto:' },
    { t: 'ul', items: [
      '**Pacote** = pasta + namespace: a declaração `package` na primeira linha bate com o caminho da pasta, ponto a ponto.',
      '`import` traz classes de **outros pacotes**; classes do mesmo pacote são usadas direto, sem import.',
      'Convenções: **PascalCase** em classes, **camelCase** em métodos e atributos, **MAIÚSCULAS** em constantes e pacote todo em **minúsculas**.',
      '**Coesão** pergunta se os membros servem ao mesmo propósito; **acoplamento** mede de quantas outras classes a sua depende.',
      'Lei de Demeter: **fale apenas com vizinhos imediatos** — nada de `a.getB().getC()`.',
      '**S**ingle responsibility, **O**pen/closed, **L**iskov, **I**nterface segregation, **D**ependency inversion: os cinco SOLID, cada um com exemplo bancário neste texto.',
      'Aberto/Fechado se cumpre com **mecanismo** (método abstrato + polimorfismo): `ContaInvestimento` entrou sem editar nenhuma classe existente.',
      'Dependa de `Tributavel`, não de `ContaCorrente` — é a base da injeção de dependência que o Spring usa no módulo 4.',
    ] },
    { t: 'note', kind: 'tip', title: 'O que vem agora', text: 'Com a base de POO consolidada, o módulo 3 adiciona **collections, generics, lambdas e testes automatizados** — ferramentas que você já usará sabendo onde cada conceito de projeto se encaixa. E o projeto do módulo cobrará exatamente esta aula: pacotes organizados, hierarquia limpa e princípios aplicados.' },
  ],

  exercises: [
    {
      id: 'm2l13e1',
      type: 'mc',
      question: 'O arquivo ContaCorrente.java fica na pasta com/javacademy/banco/conta/. Qual declaração deve estar na primeira linha dele?',
      options: [
        'import com.javacademy.banco.conta;',
        'package com.javacademy.banco.conta;',
        'public class com.javacademy.banco.conta.ContaCorrente;',
        'namespace com.javacademy.banco.conta;',
      ],
      answer: 1,
      explanation: 'A correspondência pasta-pacote exige `package com.javacademy.banco.conta;` como primeira linha do arquivo. O `import` serve para **usar** classes de outros pacotes, não para declarar o próprio; não existe sintaxe `public class a.b.c` nem palavra `namespace` em Java — o pacote sempre vem como declaração `package`, separando os níveis com ponto.',
    },
    {
      id: 'm2l13e2',
      type: 'tf',
      question: 'Se uma classe acumula regras de saldo, montagem de relatório e exportação de arquivo, ela viola o princípio da responsabilidade única.',
      answer: true,
      explanation: 'A responsabilidade única exige **um único motivo de mudança** por classe: saldo muda por regra de negócio, relatório por formato e exportação por tecnologia de arquivo. Três motivos na mesma classe significa que uma mudança de formato do relatório obriga mexer na classe que cuida do dinheiro. A correção é extrair o que foge ao tema principal, como a classe `RelatorioContas`.',
    },
    {
      id: 'm2l13e3',
      type: 'code',
      question: 'Analise o código. Ele atende ao princípio Aberto/Fechado?',
      code: 'public class Main {\n    public static void main(String[] args) {\n        Conta[] contas = {\n            new ContaCorrente("Ana", 1000.0),\n            new ContaPoupanca("Bruno", 2000.0),\n            new ContaInvestimento("Carla", 5000.0)\n        };\n\n        double total = 0.0;\n        for (int i = 0; i < contas.length; i++) {\n            total = total + contas[i].calcularTarifa();\n        }\n        System.out.println(total);\n    }\n}',
      lang: 'java',
      options: [
        'Não, porque o laço percorre o vetor e qualquer polimorfismo viola o princípio',
        'Sim, porque ContaInvestimento foi adicionado como classe nova, sem alterar o laço nem as demais contas',
        'Não, porque o vetor de Conta deveria ser substituído por um laço com if (instanceof)',
        'Sim, desde que ContaInvestimento seja declarada com a palavra-chave final',
      ],
      answer: 1,
      explanation: 'O princípio cumpre-se porque a **extensão foi feita em código novo**: `ContaInvestimento` só existe no próprio arquivo, e o laço que soma `calcularTarifa()` — assim como `Conta`, `ContaCorrente` e `ContaPoupanca` — permaneceu **inalterado** (fechado para modificação). Polimorfismo é justamente o mecanismo que torna isso possível; um `if (instanceof)` seria o oposto: exigiria reabrir o `Main` a cada tipo novo; e `final` na subclasse não tem relação com o princípio.',
    },
    {
      id: 'm2l13e4',
      type: 'short',
      question: 'Explique, com suas palavras, o que significa depender de abstrações em vez de classes concretas (inversão de dependência).',
      keywords: [
        ['abstracao', 'abstracoes', 'interface', 'contrato'],
        ['concreta', 'concretas', 'especifica'],
        ['depende', 'dependencia', 'vincula'],
        ['troca', 'substitui', 'implementa'],
      ],
      answerText: 'Significa que quem chama declara o contrato que precisa, como a interface Tributavel, em vez de apontar para classes concretas como ContaCorrente; assim qualquer implementação pode ser trocada ou injetada sem alterar quem consome.',
      explanation: 'Na inversão de dependência, o módulo de negócio define a **abstração** de que precisa (`Tributavel`) e as classes concretas oferecem a implementação — ambos passam a depender do contrato. Quem responde apenas "usar herança" ou "importar o pacote certo" não pega a essência: o ponto é que a dependência aponta para baixo, para a abstração, permitindo trocar a implementação (inclusive em testes) sem reescrever o consumidor.',
    },
    {
      id: 'm2l13e5',
      type: 'code',
      question: 'Um código contém a expressão `cliente.getConta().getSaldo()`. Qual princípio ou prática isso mais diretamente desrespeita?',
      code: 'class Cliente {\n    private Conta conta;\n    Conta getConta() { return conta; }\n}\n\nclass Conta {\n    private double saldo;\n    double getSaldo() { return saldo; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Cliente cliente = new Cliente();\n        double saldo = cliente.getConta().getSaldo();\n        System.out.println(saldo);\n    }\n}',
      lang: 'java',
      options: [
        'A Lei de Demeter, porque o Main fala com métodos de classes que não são seus vizinhos imediatos',
        'O princípio da responsabilidade única, porque o Main tem duas variáveis',
        'A segregação de interfaces, porque Cliente não declara interface nenhuma',
        'O Aberto/Fechado, porque o Main instancia objetos com new',
      ],
      answer: 0,
      explanation: 'A cadeia `cliente.getConta().getSaldo()` faz o chamador atravessar a estrutura interna de duas classes — é exatamente o que a **Lei de Demeter** aconselha evitar: fale apenas com seus vizinhos imediatos. A correção é um método no próprio `Cliente` (por exemplo, `saldoDaConta()`) ou receber o saldo pronto. A responsabilidade única trata do **número de motivos de mudança** de uma classe, não de variáveis locais; segregação de interfaces é sobre contratos pequenos; e usar `new` no `Main` não viola Aberto/Fechado — o princípio diz respeito a como o sistema é **estendido**, não a criação de objetos.',
    },
  ],

  challenge: {
    id: 'm2l13c1',
    title: 'Projeto bancário organizado e SOLID',
    fileName: 'Main.java',
    prompt: 'Organize o Sistema Bancário em pacotes e aplique os princípios estudados. Crie a estrutura com/javacademy/banco/conta/ para Conta.java, ContaCorrente.java e ContaPoupanca.java, com/javacademy/banco/cliente/ para Cliente.java e com/javacademy/banco/relatorio/ para RelatorioContas.java, declarando package na primeira linha de cada arquivo e usando import entre pacotes quando necessário. Conta continua abstrata, com atributos private titular e saldo, getters, depositar, sacar e o método abstrato calcularTarifa(); ContaCorrente devolve 2.50 e ContaPoupanca devolve 0,5% do saldo, ambas com @Override. A classe RelatorioContas, em seu próprio pacote, deve ter o método somarSaldos(Conta[] contas) devolvendo a soma dos saldos e o método linhaDoCliente(Conta conta) devolvendo "<titular> | saldo <saldo>" — ela apenas usa Conta, sem guardar estado. O Main, no pacote com.javacademy.banco, cria uma corrente de saldo 1000.0, uma poupança de saldo 2000.0 e uma ContaInvestimento nova (classe adicionada sem alterar nenhuma existente) de saldo 5000.0 com tarifa de 1% do saldo, monta o vetor das três, imprime a soma total de tarifas esperada "Total de tarifas: 62.5" e depois a linha do relatório "Ana | saldo 1000.0". Não use collections, exceções nem interfaces.',
    starterCode: `// Estrutura sugerida:
// com/javacademy/banco/conta/Conta.java
// com/javacademy/banco/conta/ContaCorrente.java
// com/javacademy/banco/conta/ContaPoupanca.java
// com/javacademy/banco/conta/ContaInvestimento.java
// com/javacademy/banco/cliente/Cliente.java (opcional)
// com/javacademy/banco/relatorio/RelatorioContas.java
// com/javacademy/banco/Main.java

// Cada arquivo começa com a declaração package correspondente à sua pasta.
public class Main {
    public static void main(String[] args) {
        // crie as contas, some as tarifas e use o RelatorioContas
    }
}`,
    criteria: [
      'Cada arquivo declara package com.javacademy.banco... na primeira linha, batendo com o caminho da pasta',
      'Conta permanece abstract class com calcularTarifa() abstrato, e as subclasses concretas usam @Override',
      'ContaInvestimento é uma classe nova que implementa calcularTarifa() sem que nenhuma classe existente seja editada',
      'RelatorioContas fica no pacote relatorio, importa Conta do pacote conta e não guarda estado algum',
      'O Main soma calcularTarifa() de um vetor com as três contas e imprime "Total de tarifas: 62.5"',
      'O Main chama RelatorioContas para imprimir "Ana | saldo 1000.0" sem duplicar a lógica de relatório na classe de conta',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, os arquivos na ordem em que ficam na estrutura. Cada um começa com o `package` da própria pasta; os imports cobrem o que vem de outro pacote.' },
      { t: 'code', lang: 'java', caption: 'com/javacademy/banco/conta/Conta.java', code: `package com.javacademy.banco.conta;

public abstract class Conta {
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
      { t: 'code', lang: 'java', caption: 'com/javacademy/banco/conta/ContaCorrente.java e ContaPoupanca.java', code: `// ---- Arquivo: ContaCorrente.java ----
package com.javacademy.banco.conta;

public class ContaCorrente extends Conta {
    private static final double TARIFA_FIXA = 2.50;

    public ContaCorrente(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return TARIFA_FIXA;
    }
}

// ---- Arquivo: ContaPoupanca.java ----
package com.javacademy.banco.conta;

public class ContaPoupanca extends Conta {
    private static final double TAXA_MENSAL = 0.005;

    public ContaPoupanca(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return getSaldo() * TAXA_MENSAL;
    }
}` },
      { t: 'code', lang: 'java', caption: 'com/javacademy/banco/conta/ContaInvestimento.java', code: `package com.javacademy.banco.conta;

// Classe NOVA: ninguém precisou ser editado para ela existir
public class ContaInvestimento extends Conta {
    private static final double TAXA_ADMINISTRACAO = 0.01;

    public ContaInvestimento(String titular, double saldoInicial) {
        super(titular, saldoInicial);
    }

    @Override
    public double calcularTarifa() {
        return getSaldo() * TAXA_ADMINISTRACAO;
    }
}` },
      { t: 'code', lang: 'java', caption: 'com/javacademy/banco/relatorio/RelatorioContas.java', code: `package com.javacademy.banco.relatorio;

import com.javacademy.banco.conta.Conta;

// Responsabilidade única: só monta relatório, não guarda estado
public class RelatorioContas {
    public double somarSaldos(Conta[] contas) {
        double total = 0.0;
        for (int i = 0; i < contas.length; i++) {
            total = total + contas[i].getSaldo();
        }
        return total;
    }

    public String linhaDoCliente(Conta conta) {
        return conta.getTitular() + " | saldo " + conta.getSaldo();
    }
}` },
      { t: 'code', lang: 'java', caption: 'com/javacademy/banco/Main.java', code: `package com.javacademy.banco;

import com.javacademy.banco.conta.Conta;
import com.javacademy.banco.conta.ContaCorrente;
import com.javacademy.banco.conta.ContaInvestimento;
import com.javacademy.banco.conta.ContaPoupanca;
import com.javacademy.banco.relatorio.RelatorioContas;

public class Main {
    public static void main(String[] args) {
        Conta[] contas = {
            new ContaCorrente("Ana", 1000.0),
            new ContaPoupanca("Ana", 2000.0),
            new ContaInvestimento("Ana", 5000.0)
        };

        double total = 0.0;
        for (int i = 0; i < contas.length; i++) {
            total = total + contas[i].calcularTarifa();
        }
        System.out.println("Total de tarifas: " + total);

        RelatorioContas relatorio = new RelatorioContas();
        System.out.println(relatorio.linhaDoCliente(contas[0]));
    }
}` },
      { t: 'p', text: 'Conferindo as saídas: as tarifas são 2.50 (corrente, fixa), 2000 × 0,005 = 10.0 (poupança) e 5000 × 0,01 = 50.0 (investimento), somando **62.5** — primeira linha `Total de tarifas: 62.5`. A segunda vem do `RelatorioContas`, que recebe a primeira conta do vetor e monta `Ana | saldo 1000.0`. Se a compilação reclamar de `package`, confira o caminho da pasta; se reclamar de classe não encontrada em execução, confira se o `javac` foi rodado a partir da raiz da estrutura e se o `java` recebeu o pacote completo (`com.javacademy.banco.Main`).' },
    ],
  },
}
