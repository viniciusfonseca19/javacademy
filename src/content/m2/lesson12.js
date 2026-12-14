export default {
  id: 'm2l12',
  moduleId: 'm2',
  number: 12,
  title: 'Composição e associação entre objetos',
  durationMinutes: 30,

  objectives: [
    'Diferenciar associação, agregação e composição pela propriedade do ciclo de vida',
    'Modelar a relação entre Cliente e Conta com referências nas duas direções',
    'Implementar composição criando o objeto interno dentro do objeto dono',
    'Explicar por que compor é muitas vezes melhor que herdar',
    'Compartilhar objetos imutáveis entre referências com segurança',
  ],

  prerequisites: [
    'Ter concluído a aula "Interfaces"',
    'Ter concluído a aula "Classes abstratas" e visto `Conta` abstrata com `calcularTarifa()`',
    'Usar herança e sobrescrita, como nas aulas "Herança e a palavra-chave super" e "Sobrecarga e sobrescrita de métodos"',
    'Declarar e percorrer arrays, como na aula "Arrays e matrizes"',
  ],

  intro: [
    { t: 'p', text: 'Até aqui suas classes apareciam isoladas ou ligadas por herança. Mas o Sistema Bancário real é feito de **objetos que se conhecem**: um `Cliente` tem várias `Conta`s, cada `Conta` tem um `Cliente` titular, e o cliente mora em um `Endereço`. Modelar corretamente esses "tem" é o que separa um código que cresce bem de um que vira uma bola de referências confusas.' },
    { t: 'p', text: 'Existe uma diferença fundamental entre esses relacionamentos. A conta e o cliente **existem independentemente um do outro** — um pode nascer antes do outro e sobreviver sem ele. Já o endereço é diferente: ele foi criado para aquele cliente, vive dentro dele e, se o cliente deixar de existir, não faz mais sentido nenhum. Essa distinção tem nome: **associação** de um lado, **composição** do outro (com a agregação no meio do caminho).' },
    { t: 'p', text: 'Nesta aula você vai aprender a enxergar essas três relações, a montar a ligação bidirecional `Cliente` ↔ `Conta`, a construir uma composição de verdade com `Endereco` dentro de `Cliente` e a entender por que dizer "tem" costuma ser mais seguro do que dizer "é" — a lição que prepara o terreno para os princípios de projeto da próxima aula.' },
    { t: 'note', kind: 'tip', title: 'Como ler a aula', text: 'Cada seção traz um diagrama textual e o código correspondente. Digite os arquivos e **teste as ligações**: crie dois clientes, mova um endereço de um para o outro e veja o que o compilador permite — o que ele não deixa fazer é metade da aprendizagem.' },
  ],

  theory: [
    { t: 'h2', text: 'Objetos que se conhecem: a associação' },
    { t: 'p', text: 'Uma **associação** é um relacionamento em que um objeto guarda a **referência** de outro e o usa para cumprir seu papel. O vocabulário é de "tem" ou "usa": a conta **tem** um titular, o cliente **usa** suas contas. O ponto decisivo é que **nenhum dos dois é dono do outro** — ambos podem ter sido criados separadamente e continuar existindo de forma independente.' },
    { t: 'code', lang: 'java', caption: 'Cliente.java e Conta.java', code: `// ---- Arquivo: Cliente.java ----
public class Cliente {
    private String nome;
    private String cpf;

    public Cliente(String nome, String cpf) {
        this.nome = nome;
        this.cpf = cpf;
    }

    public String getNome() {
        return nome;
    }
}

// ---- Arquivo: Conta.java ----
public class Conta {
    private Cliente titular;
    private double saldo;

    public Conta(Cliente titular, double saldoInicial) {
        this.titular = titular;
        this.saldo = saldoInicial;
    }

    public Cliente getTitular() {
        return titular;
    }

    public double getSaldo() {
        return saldo;
    }
}` },
    { t: 'p', text: 'Repare nos dois arquivos: em `Conta`, a linha `private Cliente titular;` é a associação — a conta **conhece** um objeto `Cliente` e recebe esse objeto no construtor (linha 17). Note também que `Cliente` não sabe nada sobre `Conta`: a relação é de uma direção só. E nada impede que o mesmo `Cliente` seja titular de dez contas, nem que uma `Conta` exista com seu cliente ainda não informado em outro trecho do sistema. Essa independência é a marca da associação.' },
    { t: 'note', kind: 'info', title: 'Referência não é cópia', text: 'Quando `Conta` recebe `this.titular = titular;`, ela guarda uma **referência** ao mesmo objeto `Cliente` criado no `Main` — não uma cópia dos dados. Se o nome do cliente mudar num ponto do programa, todas as contas que apontam para ele enxergam a mudança. Pense em seta, não em fotografia.' },

    { t: 'h2', text: 'Associação bidirecional: as duas pontes' },
    { t: 'p', text: 'Na prática, o cliente também precisa consultar suas contas — a relação passa a ser **bidirecional**: `Conta` aponta para `Cliente`, e `Cliente` aponta para as `Conta`s. O diagrama textual abaixo usa a notação de UML em sua forma mais simples: um traço com multiplicidade (`1` e `*`) ligando os dois tipos.' },
    { t: 'code', lang: 'plaintext', caption: 'Diagrama textual da associação Cliente e Conta', code: `Cliente 1  ------------------->  * Conta
   |                               |
   | nome                          | saldo
   | cpf                           | titular -----> (o próprio Cliente)
   | contas[]  (lista das contas)  |` },
    { t: 'p', text: 'Leitura do diagrama: **um cliente está associado a zero, uma ou várias contas** (o `*`), e **cada conta referencia exatamente um cliente** (o `1` na outra ponta). As duas setas existem porque o programador pode precisar percorrer o caminho nos dois sentidos: do cliente para listar contas e da conta para saber de quem ela é. Cuidado: a bidirecionalidade é uma **necessidade de negócio**, não um detalhe de implementação — se o sistema nunca pergunta "de quem é esta conta a partir do cliente", a segunda ponta é peso morto.' },
    { t: 'p', text: 'Como guardar várias contas sem collections (que só chegam no módulo 3)? Com o array que você já domina, mais um contador de posições preenchidas.' },
    { t: 'code', lang: 'java', caption: 'Cliente.java (com o conjunto de contas)', code: `public class Cliente {
    private String nome;
    private String cpf;
    private Conta[] contas = new Conta[10];
    private int totalDeContas = 0;

    public Cliente(String nome, String cpf) {
        this.nome = nome;
        this.cpf = cpf;
    }

    public String getNome() {
        return nome;
    }

    public void adicionarConta(Conta conta) {
        if (totalDeContas < contas.length) {
            contas[totalDeContas] = conta;
            totalDeContas++;
        }
    }

    public int getTotalDeContas() {
        return totalDeContas;
    }

    public Conta getConta(int indice) {
        if (indice < 0 || indice >= totalDeContas) {
            throw new IllegalArgumentException("Indice invalido");
        }
        return contas[indice];
    }
}` },
    { t: 'p', text: 'Os pontos que importam: `private Conta[] contas` na linha 4 é a **segunda ponte** da associação, e `totalDeContas` (linha 5) guarda quantas posições foram realmente usadas — o array nasce com 10 vagas, mas o laço do chamador deve parar no total, não no `length`. Em `adicionarConta` (linha 17), a posição atual é preenchida e o contador avança; em `getConta(int)` (linha 25), a validação impede ler uma vaga vazia. Repare que o array é `private` e não é devolvido como está: quem usa acessa elemento por elemento, sem conseguir trocar o conteúdo interno por fora.' },
    { t: 'note', kind: 'warn', title: 'Manter as duas pontes sincronizadas', text: 'Com associação bidirecional é fácil criar inconsistência: uma conta que aponta para um cliente que não a lista. Combine as regras — o construtor de `Conta` recebe o `Cliente` e o `Main` sempre chama `cliente.adicionarConta(conta)` logo em seguida. Mais à frente, no projeto do módulo, você pode centralizar isso em um único método que faz os dois lados ao mesmo tempo.' },

    { t: 'h2', text: 'Agregação e composição: quem é dono do ciclo de vida' },
    { t: 'p', text: 'Agora o critério que separa os relacionamentos: **quem cria quem e quem desaparece junto com quem**. Na **associação**, os objetos são independentes. Na **agregação**, um "todo" reúne partes que já existiam por fora dele — o banco pode agregar contas criadas em outro sistema, e elas continuam vivas lá. Na **composição**, o todo é o **dono** da parte: ele a cria, ela só existe dentro dele e, se o todo for embora, a parte também vai.' },
    { t: 'table', headers: ['Relação', 'Significado', 'Ciclo de vida', 'Exemplo no módulo'], rows: [
      ['Associação', 'Um objeto referencia e usa outro, sem dono definido', 'Os dois são independentes', '`Conta` referencia o `Cliente` titular'],
      ['Agregação', 'O todo reúne partes que vieram de fora', 'A parte sobrevive ao todo', 'Um `Cliente` recebe um array de `Conta`s já criadas'],
      ['Composição', 'O todo cria, é dono e administra a parte', 'A parte nasce e morre com o todo', '`Cliente` possui seu `Endereco`'],
    ] },
    { t: 'p', text: 'Essas três linhas são um contínuo de dependência: da esquerda para a direita, o todo passa a ter **mais responsabilidade** sobre a parte. Em Java, a composição se manifesta em código de uma forma bem concreta: o `new` da parte acontece **dentro** do construtor (ou de um método) do todo — quem cria é quem é dono.' },

    { t: 'h2', text: 'Composição na prática: o Endereço do Cliente' },
    { t: 'p', text: 'Um endereço não faz sentido fora de alguém: ele foi levantado para aquele cliente. Para deixar a relação ainda mais forte, vamos tornar `Endereco` **imutável** — campos `final`, apenas leitura, nenhum setter. Assim ninguém consegue alterar a rua de um cliente por fora.' },
    { t: 'code', lang: 'java', caption: 'Endereco.java', code: `public class Endereco {
    private final String rua;
    private final String numero;
    private final String cidade;

    public Endereco(String rua, String numero, String cidade) {
        this.rua = rua;
        this.numero = numero;
        this.cidade = cidade;
    }

    public String getRua() {
        return rua;
    }

    public String getNumero() {
        return numero;
    }

    public String getCidade() {
        return cidade;
    }

    public String descrever() {
        return rua + ", " + numero + " - " + cidade;
    }
}` },
    { t: 'p', text: 'Cada campo é `private final` (linhas 2 a 4): nasce no construtor e **nunca muda** — sem setters, não existe caminho de mutação. Esse desenho terá uma consequência boa na próxima seção. Agora o dono: `Cliente` cria o próprio endereço no construtor, sem receber de fora.' },
    { t: 'code', lang: 'java', caption: 'Cliente.java (composição com Endereco)', code: `public class Cliente {
    private String nome;
    private Endereco endereco;

    public Cliente(String nome, String rua, String numero, String cidade) {
        this.nome = nome;
        this.endereco = new Endereco(rua, numero, cidade);
    }

    public String getNome() {
        return nome;
    }

    public String getEndereco() {
        return endereco.descrever();
    }
}` },
    { t: 'p', text: 'A linha `this.endereco = new Endereco(rua, numero, cidade);` é a assinatura da **composição**: o `new` da parte acontece **dentro** do construtor do todo. O construtor de `Cliente` nem aceita um `Endereco` pronto — quem cria é quem é dono, e não há como esse endereço ser substituído por outro depois. Em termos de ciclo de vida, se nenhuma outra referência apontar para o `Endereco`, ele deixa de existir junto com o cliente que o criou. Note também em `getEndereco()` (linha 13) que o `Cliente` **expõe o comportamento** da parte (`endereco.descrever()`) em vez de devolver a referência bruta: o dono administra o que é seu.' },

    { t: 'h2', text: 'Composição em vez de herança — e objetos compartilhados' },
    { t: 'p', text: 'Existe uma tentação clássica: `class Cliente extends Endereco` para "ganhar" os campos de rua. É o erro de querer herdar tudo. Pergunte a frase certa: **cliente é um tipo de endereço?** Não — cliente **tem** endereço. Herança modela "é um tipo de" (`ContaCorrente` é um tipo de `Conta`); qualquer outro "tem" (tem endereço, tem contas, tem telefone) é relação de objeto, e a composição entrega o reuso sem acoplar duas hierarquias para sempre.' },
    { t: 'ul', items: [
      '**Acoplamento menor**: trocar `Endereco` por um modelo com CEP não afeta nenhuma classe fora de `Cliente`; com herança, a mudança atravessaria toda a árvore.',
      '**Encapsulamento preservado**: o dono decide o que expõe — aqui, apenas o texto do endereço, nunca a referência interna.',
      '**Ciclo de vida previsível**: a parte nasce com o todo e não vaga pelo sistema sendo alterada por código distante.',
      '**Hierarquias limpas**: `extends` fica reservado para as relações verdadeiras de "é um tipo de", que no módulo são `ContaCorrente`, `ContaPoupanca` e as demais contas.',
    ] },
    { t: 'p', text: 'E o endereço imutável ganha um superpoder: **pode ser compartilhado com segurança**. Como `Endereco` não tem setter, duas referências para o mesmo objeto não conseguem divergir — ninguém consegue alterar a rua por um lado e não pelo outro. Por isso frameworks e bibliotecas criam objetos imutáveis para reuso (o próprio `String` do Java funciona assim: mil variáveis podem apontar para o mesmo texto sem risco). Na sua modelagem, prefira partes imutáveis sempre que a regra de negócio permitir.' },
    { t: 'note', kind: 'info', title: 'Continuidade com as interfaces da aula 11', text: 'Os objetos desta aula convivem com o que você já construiu: `ContaCorrente` continua sendo uma `Conta` abstrata e continuam valendo os contratos `Tributavel` e `Exportavel`. Associação, composição e interface são camadas diferentes da modelagem — as relações entre objetos, o dono do ciclo de vida e as capacidades que cada objeto oferece.' },
    { t: 'divider' },
    { t: 'quote', text: 'Herança responde a "é um tipo de"; composição responde a "tem" e assume a responsabilidade de criar, guardar e descartar a parte. Quando em dúvida, componha.' },
  ],

  commonMistakes: [
    { title: 'Transformar relação de "tem" em herança', text: 'Escrever `class Cliente extends Endereco` porque cliente precisa de rua, número e cidade compila, mas é um desenho mentiroso: um cliente não é um tipo de endereço, e qualquer cliente herda também métodos e regras que não fazem sentido para ele. Use um atributo do tipo `Endereco` — composição — e mantenha `extends` para hierarquias reais como `ContaCorrente extends Conta`.' },
    { title: 'Declarar a composição, mas criar a parte fora do todo', text: 'Se o `Endereco` é construído no `Main` e passado por parâmetro para o `Cliente`, a relação deixou de ser composição e virou agregação: o endereço existe por conta própria e pode ser reaproveitado ou alterado por quem criou. Se a intenção é dono de verdade, o `new Endereco(...)` tem que estar dentro do construtor de `Cliente`.' },
    { title: 'Devolver o array interno direto no getter', text: '`public Conta[] getContas() { return contas; }` entrega a chave do estado: qualquer código consegue escrever `contas[0] = null` e quebrar o cliente por fora, violando o encapsulamento da aula 4. Devolva elemento por elemento (`getConta(indice)`) ou uma cópia do array, mantendo o preenchimento sob controle dos métodos da classe.' },
    { title: 'Esquecer de sincronizar as duas pontes da associação', text: 'Criar a `Conta` com o titular correto e esquecer o `cliente.adicionarConta(conta)` deixa o sistema contraditório: a conta sabe de quem é, mas o cliente não a lista. Toda vez que existirem referências nas duas direções, trate a manutenção das duas pontes como uma única operação de negócio, não como duas chamadas soltas.' },
  ],

  bestPractices: [
    { title: 'Escolha a relação pelo ciclo de vida, não pela sintaxe', text: 'Antes de escrever o atributo, pergunte quem cria a parte e o que acontece com ela se o todo sumir. Se a parte nasce dentro do todo, compose com `new` no construtor; se ela já existia e continua viva sem o todo, deixe a associação ou a agregação explícitas no nome e nos métodos.' },
    { title: 'Torne imutável tudo que não deve mudar', text: 'Campos `final` sem setters, como em `Endereco`, eliminam uma classe inteira de bugs de estado e permitem compartilhar o objeto entre referências sem medo. No módulo 4 você verá que o Spring recomenda exatamente essa postura para dados que o sistema apenas lê.' },
    { title: 'Exponha comportamento, não a referência interna', text: 'Em vez de devolver o `Endereco` cru, ofereça `getEndereco()` com o texto pronto (`endereco.descrever()`). Assim o dono mantém o controle sobre o que sai para o mundo externo e pode mudar a representação interna sem quebrar quem chamava.' },
    { title: 'Mantenha a bidirecionalidade em um só lugar', text: 'Quando a relação é nos dois sentidos, centralize a ligação em um método único (por exemplo, `adicionarConta`, que também poderia marcar o titular) em vez de espalhar duas chamadas pelo programa. Ponto único de mudança é o que permite evoluir a modelagem sem caçar todas as chamadas.' },
  ],

  summary: [
    { t: 'p', text: 'Os relacionamentos entre objetos, em um minuto:' },
    { t: 'ul', items: [
      '**Associação**: um objeto referencia outro e o usa; os dois são **independentes** (`Conta` → `Cliente`).',
      '**Agregação**: o todo reúne partes que vieram de fora; a parte **sobrevive** ao todo.',
      '**Composição**: o todo **cria e é dono** da parte — o `new` está dentro do construtor do todo (`Cliente` cria o `Endereco`).',
      'Associação **bidirecional** exige as duas pontes coerentes: `Conta.titular` aponta para o cliente e `Cliente.contas[]` lista as contas dele.',
      'Arrays continuam sendo a ferramenta de conjunto neste módulo: array privado + contador de total + método de acesso validado.',
      'Herança modela **"é um tipo de"**; tudo que é **"tem"** pede composição — e elas não são intercambiáveis.',
      'Objetos **imutáveis** (campos `final`, sem setters) podem ser compartilhados entre referências sem risco de divergência.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula 13 você organiza tudo isso em **pacotes**, recapitula as boas práticas de POO e formaliza os princípios **SOLID** — incluindo o Aberto/Fechado que a aula de interfaces prometeu mostrar.' },
  ],

  exercises: [
    {
      id: 'm2l12e1',
      type: 'mc',
      question: 'No Sistema Bancário, o construtor de Cliente cria seu próprio Endereco com new e esse endereço não existe fora do cliente. Que relação de objeto é essa?',
      options: [
        'Composição',
        'Associação simples',
        'Herança',
        'Sobrecarga de construtor',
      ],
      answer: 0,
      explanation: 'Quem **cria** a parte dentro de si é dona do ciclo de vida: é **composição**. A associação implicaria objetos independentes (o endereço poderia ter sido criado antes e viver sem o cliente); herança exigiria que cliente fosse um tipo de endereço, o que é falso; sobrecarga de construtor é apenas o uso do mesmo nome com parâmetros diferentes, nada a ver com relações entre objetos.',
    },
    {
      id: 'm2l12e2',
      type: 'tf',
      question: 'Na agregação, a parte pode existir e ser usada independentemente do todo; na composição, o todo é responsável por criar e manter a parte.',
      answer: true,
      explanation: 'Essa é exatamente a fronteira entre as duas relações: na **agregação** o todo apenas reúne algo que veio de fora e continua vivo sem ele (contas já criadas, repassadas a um cliente); na **composição** o todo nasce com a parte dentro — o `new` acontece no construtor do dono — e a parte não faz sentido separada dele.',
    },
    {
      id: 'm2l12e3',
      type: 'code',
      question: 'Analise o programa. Qual afirmação descreve corretamente a relação entre Cliente e Endereco?',
      code: 'class Endereco {\n    private final String rua;\n    Endereco(String rua) { this.rua = rua; }\n    public String getRua() { return rua; }\n}\n\nclass Cliente {\n    private Endereco endereco;\n    Cliente(Endereco endereco) { this.endereco = endereco; }\n    public String getRua() { return endereco.getRua(); }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Endereco comum = new Endereco("Rua das Flores");\n        Cliente ana = new Cliente(comum);\n        Cliente bruno = new Cliente(comum);\n        System.out.println(ana.getRua() + " | " + bruno.getRua());\n    }\n}',
      lang: 'java',
      options: [
        'É agregação: o Endereco é criado fora, no Main, e é compartilhado pelos dois clientes',
        'É composição, porque o Cliente guarda o Endereco em um atributo private',
        'É herança, pois Cliente reaproveita o comportamento de Endereco',
        'O Main não compila, porque um mesmo objeto não pode ser referenciado duas vezes',
      ],
      answer: 0,
      explanation: 'A prova da composição é **onde o `new` acontece**: aqui ele está no `Main` (`new Endereco(...)`) e o mesmo objeto é passado para `ana` e `bruno` — a parte veio de fora e é compartilhada, logo é agregação/associação. Apenas guardar em campo `private` não define composição; não há nenhuma declaração de herança entre as classes; e referenciar o mesmo objeto em várias variáveis é o comportamento normal das referências em Java (as duas imprimirão `Rua das Flores`).',
    },
    {
      id: 'm2l12e4',
      type: 'short',
      question: 'Explique a diferença entre associação e composição usando Conta e Cliente de um lado, e Cliente e Endereco do outro.',
      keywords: [
        ['associacao', 'associada', 'referencia'],
        ['composicao', 'compoe', 'cria', 'dono'],
        ['endereco'],
        ['independente', 'independentes', 'junto'],
      ],
      answerText: 'Na associação, Conta referencia o Cliente titular sem possuí-lo: os dois existem de forma independente. Na composição, o Cliente cria o próprio Endereco no construtor e é dono dele — o endereço nasce e deixa de existir junto com o cliente.',
      explanation: 'A diferença não está na sintaxe dos atributos, e sim na **propriedade do ciclo de vida**: `Conta` e `Cliente` podem ser criados um sem o outro e continuar válidos (associação), enquanto o `Endereco` só nasce dentro do `Cliente`, é criado por ele e não faz sentido fora dele (composição). Quem responde apenas "um tem atributo do tipo do outro" não percebe o critério de dono.',
    },
    {
      id: 'm2l12e5',
      type: 'code',
      question: 'Considere o programa. Qual saída ele imprime?',
      code: 'class Conta {\n    private String numero;\n    Conta(String numero) { this.numero = numero; }\n    public String getNumero() { return numero; }\n}\n\nclass Cliente {\n    private Conta[] contas;\n    Cliente(Conta[] contas) { this.contas = contas; }\n    public int totalContas() { return contas.length; }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        Conta c1 = new Conta("001");\n        Conta c2 = new Conta("002");\n        Cliente cliente = new Cliente(new Conta[] { c1, c2 });\n        System.out.println(cliente.totalContas());\n    }\n}',
      lang: 'java',
      options: ['2', '0', '1', 'Erro de compilação: Cliente não pode receber um array'],
      answer: 0,
      explanation: '`new Conta[] { c1, c2 }` cria um array com **duas posições**, e `totalContas()` devolve `contas.length`, ou seja, **2**. O valor 0 só apareceria se o array tivesse sido criado vazio (`new Conta[10]` com contador em uso, por exemplo), e 1 ignoraria a segunda posição. Não há erro algum em passar um array por parâmetro: arrays são objetos em Java e são encaminhados por referência ao construtor de `Cliente`.',
    },
  ],

  challenge: {
    id: 'm2l12c1',
    title: 'Cliente, endereço e contas do banco',
    fileName: 'Main.java',
    prompt: 'Crie quatro arquivos: Endereco.java, Conta.java, Cliente.java e Main.java. Endereco deve ser imutável: atributos private final rua, numero e cidade, construtor que os inicializa, apenas getters e nenhum setter, além do método descrever(), que retorna "Rua X, numero - Cidade". Conta tem o atributo private Cliente titular e o construtor Conta(String numero, Cliente titular), guardando a referência ao cliente — é a ponta da conta para o cliente. Cliente tem o atributo private Endereco endereco criado DENTRO do construtor com new Endereco(...) (composição), um array privado Conta[] com 5 vagas, um contador total e os métodos adicionarConta(Conta), que ocupa a próxima posição livre, getTotalDeContas() e getEndereco(), que devolve o texto do endereço. No Main, crie o cliente "Ana" morando na "Rua das Flores", número "123", cidade "São Paulo", crie duas contas ("001" e "002") vinculadas a ela pelo construtor e adicione as duas ao cliente; imprima "Ana possui 2 conta(s)" e, em seguida, o endereço "Rua das Flores, 123 - São Paulo". Não use collections, herança, interfaces nem setters de endereço.',
    starterCode: `// Endereco.java
public class Endereco {
    // atributos final, construtor, getters e descrever()
}

// Conta.java
public class Conta {
    // referência ao Cliente titular recebida no construtor
}

// Cliente.java
public class Cliente {
    // Endereco criado aqui dentro, array de contas e contador
}

// Main.java
public class Main {
    public static void main(String[] args) {
        // crie a cliente, as duas contas, adicione e imprima
    }
}`,
    criteria: [
      'Endereco tem atributos private final, construtor que os inicializa e apenas getters, sem nenhum setter',
      'Cliente cria o próprio Endereco com new Endereco(...) dentro do construtor, caracterizando composição',
      'Cliente guarda as contas em um array Conta[] com contador de total, e adicionarConta preenche a próxima posição livre',
      'Conta mantém a referência ao Cliente titular recebida no construtor, formando a ligação nas duas direções',
      'O Main cria a cliente Ana, duas contas vinculadas a ela e chama adicionarConta para as duas',
      'O programa imprime "Ana possui 2 conta(s)" e depois "Rua das Flores, 123 - São Paulo"',
    ],
    modelSolution: [
      { t: 'p', text: 'Solução arquivo por arquivo. Observe quem cria quem: `Cliente` instancia o `Endereco` (composição), enquanto `Conta` apenas **referencia** o `Cliente` (associação bidirecional, com a outra ponta em `Cliente.contas[]`).' },
      { t: 'code', lang: 'java', caption: 'Endereco.java', code: `public class Endereco {
    private final String rua;
    private final String numero;
    private final String cidade;

    public Endereco(String rua, String numero, String cidade) {
        this.rua = rua;
        this.numero = numero;
        this.cidade = cidade;
    }

    public String getRua() {
        return rua;
    }

    public String getNumero() {
        return numero;
    }

    public String getCidade() {
        return cidade;
    }

    // Sem setter: o endereço é imutável depois de criado
    public String descrever() {
        return rua + ", " + numero + " - " + cidade;
    }
}` },
      { t: 'code', lang: 'java', caption: 'Conta.java', code: `public class Conta {
    private String numero;
    private Cliente titular;

    public Conta(String numero, Cliente titular) {
        this.numero = numero;
        this.titular = titular;
    }

    public String getNumero() {
        return numero;
    }

    public Cliente getTitular() {
        return titular;
    }
}` },
      { t: 'code', lang: 'java', caption: 'Cliente.java', code: `public class Cliente {
    private String nome;
    private Endereco endereco;
    private Conta[] contas = new Conta[5];
    private int totalDeContas = 0;

    public Cliente(String nome, String rua, String numero, String cidade) {
        this.nome = nome;
        // Composição: o Endereco nasce dentro do Cliente
        this.endereco = new Endereco(rua, numero, cidade);
    }

    public String getNome() {
        return nome;
    }

    public String getEndereco() {
        return endereco.descrever();
    }

    public void adicionarConta(Conta conta) {
        if (totalDeContas < contas.length) {
            contas[totalDeContas] = conta;
            totalDeContas++;
        }
    }

    public int getTotalDeContas() {
        return totalDeContas;
    }
}` },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        Cliente ana = new Cliente("Ana", "Rua das Flores", "123", "São Paulo");

        Conta c1 = new Conta("001", ana);
        Conta c2 = new Conta("002", ana);
        ana.adicionarConta(c1);
        ana.adicionarConta(c2);

        System.out.println(ana.getNome() + " possui " + ana.getTotalDeContas() + " conta(s)");
        System.out.println(ana.getEndereco());
    }
}` },
      { t: 'p', text: 'A saída esperada é `Ana possui 2 conta(s)` e, na linha seguinte, `Rua das Flores, 123 - São Paulo`. Se o total vier diferente, confira se `adicionarConta` incrementa o contador; se o endereço vier trocado, confira se o `new Endereco(...)` está no construtor de `Cliente` (composição) e não recebido de fora. Por fim, vale notar que `c1.getTitular()` aponta para o mesmo objeto `ana` que lista as contas: são as duas pontes da associação apontando para a mesma instância.' },
    ],
  },
}
