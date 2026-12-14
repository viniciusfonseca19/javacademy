export default {
  id: 'm1l03',
  moduleId: 'm1',
  number: 3,
  title: 'Estrutura de um programa Java e o método main',
  durationMinutes: 22,

  objectives: [
    'Identificar as partes de um programa Java: classe, método main e instruções',
    'Explicar o que significa cada palavra da linha `public static void main(String[] args)`',
    'Justificar a regra que liga o nome do arquivo ao nome da classe pública',
    'Escrever comentários e usar `System.out.println` e `System.out.print` corretamente',
    'Descrever como a JVM localiza e executa o método main',
  ],

  prerequisites: [
    'Ter concluído a aula "JDK, JVM e JRE: compilação e execução"',
    'Ter o JDK 21 instalado e os comandos `javac` e `java` respondendo no terminal',
    'Ter compilado e executado um programa seguindo o passo a passo da aula anterior',
    'Conhecer pastas, arquivos e extensões no seu sistema operacional',
  ],

  intro: [
    { t: 'p', text: 'Você já compilou e executou um programa na aula anterior. Agora chegou a hora de abrir aquelas linhas e entender **o que cada palavra faz** — sem depender de decoreba, porque a estrutura de um programa Java é sempre a mesma, do primeiro "olá, mundo" até uma aplicação com milhares de linhas.' },
    { t: 'p', text: 'São quatro ideias centrais nesta aula: a **classe** como contêiner do código, a **regra do nome do arquivo**, a linha `public static void main(String[] args)` aberta palavra por palavra, e as duas formas de imprimir na tela (`println` e `print`). Fechamos com o roteiro que a JVM percorre quando você digita `java OlaMundo` — é ele que explica por que o programa começa exatamente onde você escreveu que começaria.' },
    { t: 'p', text: 'Uma analogia para a estrutura: pense em um teatro. A **classe** é o palco inteiro (o espaço onde tudo existe), o **método main** é a porta de entrada pela qual o público — a JVM — entra para assistir, e as **instruções** dentro do main são as cenas executadas na ordem em que foram ensaiadas. Troque o nome da porta de entrada e ninguém acha o show: é exatamente o que acontece quando o `main` tem outro nome.' },
    { t: 'note', kind: 'tip', title: 'Digite, não copie', text: 'Nesta aula o caminho é digitar cada exemplo na sua mão e rodar. Copiar e colar economiza tempo agora, mas a repetição das chaves, dos pontos e vírgula e da assinatura do `main` é o que grava a forma do programa na memória.' },
  ],

  theory: [
    { t: 'h2', text: 'As peças de um programa Java' },
    { t: 'p', text: 'Todo programa Java que você escreverá neste módulo tem a mesma estrutura: uma **classe**, que abriga o código, e dentro dela o **método `main`**, ponto de entrada da execução. As instruções — o que o programa de fato faz — ficam dentro do `main`, executadas de cima para baixo.' },
    { t: 'code', lang: 'java', caption: 'BoasVindas.java', code: `public class BoasVindas {
    public static void main(String[] args) {
        String nome = "Ana";
        System.out.println("Bem-vinda, " + nome + "!");
        System.out.println("Aula 3 concluida.");
    }
}` },
    { t: 'p', text: 'Na linha `public class BoasVindas {` começa a declaração da classe, com o nome idêntico ao do arquivo. Na linha `public static void main(String[] args) {` está o método de entrada — a próxima seção o abre palavra por palavra. As linhas `String nome = "Ana";`, `System.out.println("Bem-vinda, " + nome + "!");` e `System.out.println("Aula 3 concluida.");` são instruções executadas **uma depois da outra**, de cima para baixo. As duas chaves `}` finais fecham, nessa ordem, o método `main` e a classe.' },
    { t: 'table', headers: ['Parte do programa', 'Exemplo', 'Papel'], rows: [
      ['Declaração da classe', '`public class BoasVindas {`', 'Contêiner do código; quando é `public`, o nome precisa combinar com o do arquivo'],
      ['Assinatura do main', '`public static void main(String[] args)`', 'Porta de entrada que a JVM procura ao executar o comando `java`'],
      ['Instruções', '`System.out.println(...)`', 'O que o programa faz, sempre dentro das chaves de um método'],
      ['Chaves de fechamento', '`}`', 'Delimitam o fim do método e o fim da classe, um dentro do outro'],
    ] },

    { t: 'h2', text: 'A classe e a regra do nome do arquivo' },
    { t: 'p', text: 'Existe uma regra simples e inegociável: **o nome do arquivo precisa ser igual ao nome da classe declarada com `public`**, incluindo maiúsculas e minúsculas. Em Java, maiúscula e minúscula são caracteres diferentes — `Escola` e `escola` são nomes distintos, tanto para classes quanto para arquivos.' },
    { t: 'code', lang: 'java', caption: 'Escola.java', code: `public class Escola {
    public static void main(String[] args) {
        System.out.println("Turma 2A");
    }
}` },
    { t: 'code', lang: 'bash', caption: 'Terminal (exemplo de erro)', code: `javac escola.java
escola.java:1: error: class Escola is public, should be declared in a file named Escola.java` },
    { t: 'p', text: 'O erro acima aconteceu porque o arquivo foi salvo como `escola.java` (minúsculo) enquanto a classe se chama `Escola`. Repare na mensagem: ela aponta a **linha 1**, onde está a declaração da classe, e diz literalmente qual deve ser o nome do arquivo. Ler o número de linha que o `javac` informa resolve a maioria dos problemas de compilação — inclusive os que virão nas próximas aulas.' },
    { t: 'note', kind: 'warn', title: 'Maiúsculas e minúsculas valem desde o primeiro dia', text: 'No Windows, a busca de arquivos ignora maiúsculas, mas a comparação feita pelo compilador não — e em Linux, onde os servidores e contêineres dos módulos futuros rodam, `Escola.java` e `escola.java` são arquivos diferentes. Trate nome de arquivo, nome de classe e nome de método como **sensíveis a maiúsculas** sempre.' },

    { t: 'h2', text: 'Linha a linha: public static void main(String[] args)' },
    { t: 'p', text: 'A assinatura do `main` parece um bloco de palavras estranhas, mas cada palavra responde a uma pergunta diferente. Você não vai escrever essa linha de memória por muito tempo — a própria aula de métodos (aula 11) a constrói de forma natural. Por ora, o importante é saber o que cada pedaço significa:' },
    { t: 'ol', items: [
      '`public` — o método é acessível de fora da classe. É o que permite a JVM chamá-lo.',
      '`static` — o método pertence à **classe**, e não a uma instância; assim a JVM consegue invocá-lo sem criar objeto algum (por que isso importa de verdade fica para o módulo de POO).',
      '`void` — o método **não devolve valor algum**: ele apenas executa as instruções do corpo.',
      '`main` — o nome exato procurado pela JVM. Troque por qualquer outro nome e a execução falha, mesmo que o resto do código esteja perfeito.',
      '`String[] args` — os argumentos enviados junto com o comando de execução (textos vindos da linha de comando). Você não usará essa lista nas primeiras aulas; quando precisar ler dados digitados pelo usuário, usaremos `Scanner` na aula 9.',
      '`{ ... }` — as chaves delimitam o corpo: tudo o que está entre elas executa quando o método é chamado.',
    ] },
    { t: 'code', lang: 'java', caption: 'MainErrado.java', code: `class MainErrado {
    public static void main2(String[] args) {
        System.out.println("Este codigo nao sera executado");
    }
}` },
    { t: 'p', text: 'Este programa **compila sem nenhum erro**: `javac MainErrado.java` passa, porque a sintaxe está correta. Mas `java MainErrado` encerra com a mensagem `Error: Main method not found in class MainErrado`. A causa está na linha 2: o método se chama `main2`, com o `2` no final. A JVM procura exatamente `main` — nem `Main`, nem `main2`, nem `main_`. Corrigindo o nome para `main`, o programa executa e imprime a mensagem.' },

    { t: 'h2', text: 'Comentários: o que o compilador ignora' },
    { t: 'p', text: 'Comentário é texto que o **compilador ignora**: serve para as pessoas que lerão o código, não para a máquina. O Java tem duas formas principais: `//` para uma linha e `/* ... */` para blocos de uma ou mais linhas.' },
    { t: 'code', lang: 'java', caption: 'Comentarios.java', code: `// Programa de exemplo: conta as aulas concluidas
class Comentarios {
    public static void main(String[] args) {
        /* Este bloco pode ocupar varias linhas
           e descreve uma etapa inteira do codigo. */
        int aulasConcluidas = 3;
        System.out.println(aulasConcluidas);
    }
}` },
    { t: 'p', text: 'Na linha 1, o comentário `// Programa de exemplo: conta as aulas concluidas` é ignorado pelo compilador e documenta o propósito do arquivo. Entre as linhas 4 e 5, o bloco delimitado por `/*` e `*/` descreve uma etapa inteira sem afetar a execução. Na linha `int aulasConcluidas = 3;` o código em si é executado normalmente — repare que, quando queremos comentar **depois** do código, usamos `//` na mesma linha, como feito aqui, para não desativar o resto do texto.' },
    { t: 'p', text: 'Dois cuidados práticos: um comentário `//` não pode quebrar linha (use `/*` e `*/` para isso), e comentários são ignorados na **compilação** — apagá-los não muda o comportamento do programa, apenas a documentação. Comentário de documentação com `/** ... */` é um assunto para quando estudarmos a organização de projetos.' },

    { t: 'h2', text: 'System.out.println e System.out.print' },
    { t: 'p', text: 'São duas formas de mostrar conteúdo na tela, e a diferença está em uma palavra no final: **`println` imprime e quebra a linha; `print` imprime e deixa o cursor na mesma linha** (o nome vem de *print line*).' },
    { t: 'code', lang: 'java', caption: 'Saida.java', code: `class Saida {
    public static void main(String[] args) {
        System.out.print("Nota: ");
        System.out.println(7.5);
        System.out.println("Fim");
    }
}` },
    { t: 'p', text: 'Na linha `System.out.print("Nota: ");` o texto `Nota: ` aparece e o cursor fica logo após o espaço. Na linha seguinte, `System.out.println(7.5);` imprime `7.5` **continuando aquela mesma linha** e só então quebra. Na última linha, `System.out.println("Fim");` imprime `Fim` e avança. A saída do programa é exatamente: `Nota: 7.5` e, abaixo, `Fim`. Note ainda que `7.5` foi escrito **sem aspas**: com aspas você estaria imprimindo uma cadeia de caracteres, não um valor numérico — a diferença de tipos aparece na próxima aula.' },

    { t: 'h2', text: 'Como a JVM encontra o método main' },
    { t: 'p', text: 'Quando você digita `java BoasVindas` não há menu nem escolha: a JVM segue um roteiro fixo, e é esse roteiro que faz o programa começar exatamente onde você escreveu.' },
    { t: 'ol', items: [
      'A JVM procura o arquivo `BoasVindas.class` a partir do diretório atual.',
      'Ela carrega a classe e procura um método chamado **`main`** com a assinatura `public static void main(String[])`.',
      'Encontrou: executa as instruções do corpo **de cima para baixo**, até a chave de fechamento do método.',
      'Terminou o `main`: a JVM encerra o programa e o terminal volta a aceitar comandos.',
    ] },
    { t: 'p', text: 'Por isso duas mensagens de erro aparecem com frequência nesta fase: `Error: Could not find or load main class`, quando a JVM não encontra o `.class` (confira nome e pasta — erros vistos na aula anterior), e `Main method not found`, quando a classe existe mas o método não tem o nome ou a assinatura esperados. Ler a mensagem inteira, com calma, é metade da solução: ela diz **o que** a JVM procurou e **onde** falhou.' },
    { t: 'note', kind: 'info', title: 'O main é a única porta', text: 'Uma classe pode ter vários métodos, mas a execução começa **sempre** pelo `main`. Métodos adicionais existirão para você organizar o código, e a aula 11 mostra como declarar e chamá-los — por enquanto, tudo o que o programa faz mora dentro do `main`.' },
  ],

  commonMistakes: [
    { title: 'Nome do arquivo diferente da classe pública', text: 'Se o arquivo se chama `Escola.java`, ele precisa conter `public class Escola`. Se você declarar `public class EscolaTurma`, o `javac` responde `class EscolaTurma is public, should be declared in a file named EscolaTurma.java`. A solução é renomear **um dos dois** para igualar ao outro — e conferir as maiúsculas, que o Windows ignora na busca de arquivos, mas o compilador não.' },
    { title: 'Declarar o main com outro nome ou outra ordem de palavras', text: '`main2`, `Main`, `main()` com parâmetros diferentes ou `static public void main` (ordem trocada de `public` e `static`) podem até compilar em alguns casos, mas a JVM não encontra o ponto de entrada e encerra com `Main method not found`. Escreva a assinatura exata `public static void main(String[] args)` e deixe a IDE completar por você enquanto a memória não fixa o padrão.' },
    { title: 'Escrever System.out.Println com P maiúsculo', text: 'Java é sensível a maiúsculas: o método é `println` (minúsculo), e `System.out.Println` gera `cannot find symbol`. O mesmo vale para `System` com `s` minúsculo. Ao ver esse erro apontando para uma linha que parece correta, compare letra por letra com a assinatura oficial antes de procurar problemas mais complexos.' },
    { title: 'Colocar instruções fora do método main', text: 'Uma linha como `System.out.println("oi");` escrita logo depois das chaves de fechamento do `main` — ou antes da declaração da classe — produz `class, interface, or enum expected`. Toda instrução precisa estar **dentro do corpo de um método**, e neste momento da aula o único método é o `main`. As chaves estão desalinhadas: conte-as de fora para dentro para encontrar onde sobrou código.' },
  ],

  bestPractices: [
    { title: 'Mantenha o nome do arquivo sempre igual ao da classe', text: 'Mesmo quando a classe não é `public` e o compilador aceitaria qualquer nome, use a mesma convenção: `Escola.java` contendo `Escola`. Em projeto real, essa coerência permite achar qualquer classe pelo nome do arquivo e evita o erro de portabilidade entre sistemas com sistemas de arquivos diferentes.' },
    { title: 'Comente o porquê, não o óbvio', text: 'Comentários como `// imprime a saída` apenas repetem o código e envelhecem rápido. Comentários úteis explicam a **intenção**: `// a matrícula começa em 1000 para separar alunos antigos dos novos`. Quando o código está óbvio, não escreva comentário — reserve-os para decisões e regras de negócio que não estão visíveis na sintaxe.' },
    { title: 'Compile depois de cada mudança pequena', text: 'Depois de adicionar duas ou três linhas, rode `javac` antes de continuar. O compilador aponta o erro na linha exata em que ele aparece; deixar acumular vinte linhas transforma um erro simples em uma busca por agulha em palheiro — e pior: o `.class` antigo continua rodando, disfarçando o problema.' },
    { title: 'Padronize a saída com rótulos legíveis', text: 'Imprimir `Idade: 25` é mais informativo que imprimir `25` solto na tela. Use `println` para um item por linha e reserve `print` para montar rótulos na mesma linha, como em `System.out.print("Nome: ")`. Essa disciplina facilita conferir a saída contra o esperado e depurar programas maiores.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'Todo programa Java tem uma **classe** como contêiner e, dentro dela, o método **`main`**, porta de entrada da execução.',
      'O nome do arquivo precisa ser **idêntico** ao da classe `public`, incluindo maiúsculas e minúsculas.',
      'Na assinatura `public static void main(String[] args)`: `public` dá acesso, `static` dispensa objeto, `void` não retorna valor, `main` é o nome procurado pela JVM e `args` recebe argumentos de linha de comando.',
      'Instruções executam **de cima para baixo**, dentro das chaves do `main`.',
      'Comentários (`//` e `/* ... */`) são ignorados pelo compilador e documentam o código para quem ler.',
      '`println` imprime e quebra a linha; `print` imprime e mantém o cursor na mesma linha.',
      'Ao executar `java NomeDaClasse`, a JVM procura o `.class`, encontra o `main` e roda o corpo até a chave de fechamento.',
      'As duas mensagens mais comuns são `Could not find or load main class` (arquivo/pasta errados) e `Main method not found` (assinatura do `main` errada).',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'O programa já está estruturado, mas ainda não guardamos nada de verdade: os valores estão fixos no texto. Na aula seguinte entram **variáveis e tipos primitivos** — como declarar idade, preço e nota com o tipo certo e por que o compilador reclama quando o tipo está errado.' },
  ],

  exercises: [
    {
      id: 'm1l03e1',
      type: 'mc',
      question: 'Um arquivo chamado Escola.java contém a declaração public class Escola. Como o arquivo deve ser salvo para compilar?',
      options: [
        'Com qualquer nome, desde que a extensão seja .java',
        'Com o nome exatamente igual à classe pública: Escola.java',
        'Com o nome da classe em minúsculas: escola.java',
        'Com o nome Main.java, que é o padrão dos programas Java',
      ],
      answer: 1,
      explanation: 'A regra é que o arquivo **público** tenha o mesmo nome da classe, caractere por caractere: `Escola.java` para `public class Escola`. Qualquer nome funciona apenas quando a classe **não** é `public`, o que não é o caso aqui. Em minúsculas (`escola.java`) o compilador acusa a divergência, e `Main.java` só seria válido se a classe se chamasse `Main`.',
    },
    {
      id: 'm1l03e2',
      type: 'code',
      question: 'Qual é a saída exata do programa abaixo?',
      code: `class Saida {
    public static void main(String[] args) {
        System.out.print("Nota: ");
        System.out.println(7.5);
        System.out.println("Fim");
    }
}`,
      lang: 'java',
      options: [
        'Nota: 7.5\\nFim',
        'Nota: 7.5Fim',
        'Nota:\\n7.5\\nFim',
        '7.5\\nFim',
      ],
      answer: 0,
      explanation: '`System.out.print("Nota: ");` escreve o rótulo **sem** quebrar linha, deixando o cursor após o espaço. `System.out.println(7.5);` então imprime `7.5` na mesma linha e só depois avança — daí a primeira linha ser `Nota: 7.5`. Por fim, `System.out.println("Fim");` imprime `Fim` em uma nova linha. A alternativa `Nota: 7.5Fim` ignoraria a quebra de linha do `println`, e a que começa com `7.5` esqueceria o rótulo impresso pelo `print`.',
    },
    {
      id: 'm1l03e3',
      type: 'tf',
      question: 'Um programa cujo método de entrada se chama main2 em vez de main compila normalmente, mas a JVM encerra com erro informando que o método main não foi encontrado.',
      answer: true,
      explanation: 'A compilação verifica **sintaxe**, e um método chamado `main2` é sintaticamente válido — o `javac` passa sem reclamar. A execução é outro caso: a JVM procura especificamente `public static void main(String[])` e, ao não encontrar, responde `Main method not found`. É por isso que esse erro aparece só no `java`, nunca no `javac`.',
    },
    {
      id: 'm1l03e4',
      type: 'short',
      question: 'Explique, com suas palavras, o que significam as palavras static e void dentro da assinatura do método main.',
      keywords: [
        ['static', 'estatico', 'pertence a classe', 'sem objeto', 'sem criar objeto'],
        ['void', 'nada', 'nao retorna', 'nao devolve', 'vazio'],
      ],
      answerText: 'Static significa que o método pertence à classe e pode ser chamado sem criar nenhum objeto, o que permite a JVM invocá-lo direto; void significa que o método não retorna valor algum, apenas executa as instruções do corpo.',
      explanation: 'As duas palavras descrevem **como** o método é chamado e **o que** ele devolve. `static` dispensa a criação de um objeto antes da chamada — sem ele, a JVM teria que instanciar a classe só para começar o programa. `void` indica ausência de retorno: o `main` apenas executa e encerra, por isso não pode aparecer em atribuições como `x = main(...)`.',
    },
    {
      id: 'm1l03e5',
      type: 'mc',
      question: 'Quando você executa java BoasVindas, o que a JVM faz primeiro?',
      options: [
        'Procura e carrega o arquivo BoasVindas.class e então localiza o método main',
        'Compila novamente o arquivo BoasVindas.java para ter certeza do código',
        'Executa todos os métodos da classe na ordem em que aparecem no arquivo',
        'Abre o arquivo BoasVindas.java em um editor para mostrar o código',
      ],
      answer: 0,
      explanation: 'O comando `java` **não compila**: ele recebe o nome de uma classe, procura o `.class` correspondente, carrega a classe e localiza o método `main` com a assinatura correta para iniciar a execução. A compilação é responsabilidade exclusiva do `javac`, e nem toda a classe é executada — apenas o corpo do `main` e aquilo que ele chamar. Arquivo `.java` não é aberto em editor algum pelo processo de execução.',
    },
  ],

  challenge: {
    id: 'm1l03c1',
    title: 'Seu primeiro programa completo: boletim',
    fileName: 'Boletim.java',
    prompt: 'Escreva o arquivo Boletim.java contendo a classe pública Boletim e o método main com a assinatura exata. O programa deve imprimir, uma por linha e nesta ordem: Aluno: Ana Paula, Disciplina: Logica de Programacao, Nota 1: 8.5, Nota 2: 7.0 e Media: 7.75. A última linha deve ser montada com System.out.print("Media: ") seguido de System.out.println(7.75), para que o rótulo e o valor fiquem na mesma linha. Use pelo menos dois comentários explicando o que o programa faz. Compile com javac Boletim.java e execute com java Boletim, confirmando que a saída é exatamente as cinco linhas pedidas — se o compilador acusar erro, corrija antes de registrar o resultado.',
    starterCode: `public class Boletim {
    public static void main(String[] args) {
        // seu codigo aqui: imprima as cinco linhas do boletim
    }
}
`,
    criteria: [
      'O arquivo se chama `Boletim.java` e declara `public class Boletim` com o nome exatamente igual ao do arquivo',
      'O método principal usa a assinatura completa `public static void main(String[] args)`',
      'As cinco linhas aparecem na ordem pedida, cada uma terminada com quebra de linha',
      'A última linha é montada com `System.out.print("Media: ")` seguido de `System.out.println(7.75)`',
      'O código contém ao menos dois comentários (`//`) descrevendo o programa e o que é impresso',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução usa quatro chamadas de `println` para as primeiras linhas e a combinação `print` + `println` na última, exatamente como pedido. Os comentários ficam antes do bloco que descrevem — nenhum deles interfere na execução.' },
      { t: 'code', lang: 'java', caption: 'Boletim.java', code: `public class Boletim {
    public static void main(String[] args) {
        // Dados do aluno impressos como rotulo e valor
        System.out.println("Aluno: Ana Paula");
        System.out.println("Disciplina: Logica de Programacao");
        System.out.println("Nota 1: 8.5");
        System.out.println("Nota 2: 7.0");

        // A media usa print para o rotulo ficar na mesma linha do valor
        System.out.print("Media: ");
        System.out.println(7.75);
    }
}` },
      { t: 'code', lang: 'plaintext', caption: 'Saída esperada', code: `Aluno: Ana Paula
Disciplina: Logica de Programacao
Nota 1: 8.5
Nota 2: 7.0
Media: 7.75` },
      { t: 'p', text: 'Se a sua saída difere, compare linha a linha com o bloco acima: valor trocado é edição de texto; linha colada na anterior indica `print` onde deveria ser `println`; e erro `should be declared in a file named Boletim.java` significa que classe e arquivo divergem. Repare também que o valor `7.75` foi escrito diretamente como número — calcular médias com operadores é assunto da aula 6.' },
    ],
  },
}
