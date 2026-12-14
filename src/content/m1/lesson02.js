export default {
  id: 'm1l02',
  moduleId: 'm1',
  number: 2,
  title: 'JDK, JVM e JRE: compilação e execução',
  durationMinutes: 22,

  objectives: [
    'Distinguir o papel do JDK, da JVM e da JRE no ambiente de desenvolvimento',
    'Instalar o JDK 21 LTS e confirmar as versões com `java --version` e `javac -version`',
    'Executar o ciclo compilar e executar no terminal com `javac` e `java`',
    'Explicar onde o bytecode é gerado e em qual componente ele é executado',
    'Diagnosticar os erros mais comuns de ambiente, de diretório e de extensão',
  ],

  prerequisites: [
    'Ter concluído a aula "Introdução ao Java: história, características e ecossistema"',
    'Conseguir abrir um terminal e navegar entre pastas com comandos como `cd`, `dir` e `ls`',
    'Ter um editor de código instalado (VS Code, IntelliJ IDEA ou outro de sua preferência)',
    'Conhecer pastas e arquivos do sistema operacional: nome, extensão e caminho completo',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você viu, no papel, o caminho de um programa Java: o arquivo `.java` vira `.class` e a JVM executa. Agora vamos fazer isso de verdade, na sua máquina, com o terminal aberto. **Instalar, conferir e compilar** — esse é o roteiro desta aula.' },
    { t: 'p', text: 'Os três nomes que você usará nos próximos dias merecem lugar fixo na memória: **JDK** é o kit de desenvolvimento (compilador `javac`, ferramentas e bibliotecas), a **JVM** é a máquina virtual que executa o bytecode e a **JRE** é a parte de execução isolada. Você vai instalar o JDK 21 LTS, confirmar que `java` e `javac` respondem no terminal e percorrer o ciclo completo: compilar, gerar o `.class` e executar.' },
    { t: 'p', text: 'Uma analogia para separar compilar de executar: escrever a receita é uma etapa, cozinhar é outra. O `javac` lê o seu texto (`OlaMundo.java`) e prepara a versão pronta para a panela (`OlaMundo.class`); a JVM é quem de fato cozinha. Você pode reescrever a receita quantas vezes quiser — cada alteração exige uma nova passada pelo `javac` antes da próxima execução.' },
    { t: 'note', kind: 'tip', title: 'Tenha o computador em mãos', text: 'Esta aula foi desenhada para ser feita junto com o texto: instale o JDK, abra o terminal e digite os comandos. Ler sem executar faz você sair sabendo os nomes, mas sem saber resolver o erro "comando não encontrado" na hora em que ele aparecer.' },
  ],

  theory: [
    { t: 'h2', text: 'JDK, JVM e JRE: quem faz o quê' },
    { t: 'p', text: 'Vamos fixar os papéis antes de instalar qualquer coisa. O **JDK** (Java Development Kit) é o kit completo de desenvolvimento: reúne o compilador `javac`, ferramentas de linha de comando (`jar`, `jshell`), as bibliotecas padrão e também a JVM. A **JVM** (Java Virtual Machine) é a máquina virtual que lê o bytecode e o transforma em instruções do processador. A **JRE** (Java Runtime Environment) é o conjunto mínimo para **executar**: a JVM mais as bibliotecas padrão, sem o compilador.' },
    { t: 'table', headers: ['Componente', 'O que é', 'Quem usa', 'O que contém'], rows: [
      ['JDK', 'Kit completo de desenvolvimento', 'Quem escreve e compila código', 'Compilador `javac`, ferramentas de linha de comando, bibliotecas e a própria JVM'],
      ['JVM', 'Máquina virtual que executa bytecode', 'Toda execução de programa Java', 'Não é instalado sozinho: vem dentro do JDK (e da antiga JRE)'],
      ['JRE', 'Ambiente de execução sem ferramentas de desenvolvimento', 'Quem apenas roda uma aplicação', 'JVM + bibliotecas padrão, sem `javac`'],
    ] },
    { t: 'p', text: 'Repare na última linha: a JRE **não possui compilador**, então ela não serve para você que está aprendendo a programar. Detalhe prático: desde o Java 11 não há mais download oficial de JRE separado — instalar o JDK cobre desenvolvimento e execução. Por isso, no seu computador de estudo, você instala **o JDK** e usa as duas faces dele: `javac` para compilar e `java` para executar.' },
    { t: 'note', kind: 'info', title: 'Forma rápida de lembrar', text: 'JDK = kit do desenvolvedor e contém tudo. JRE = apenas para rodar. JVM = o motor, dentro do JDK e da JRE, que executa o bytecode. Se alguém pedir para "instalar o Java" a fim de programar, o correto é o **JDK**.' },

    { t: 'h2', text: 'Instalando o JDK 21 LTS' },
    { t: 'p', text: 'Esta formação usa **Java 21 LTS** do início ao fim, por ser uma versão com suporte de longo prazo. As fontes mais usadas são o Eclipse Temurin (Adoptium), a Oracle e o Microsoft Build of OpenJDK — qualquer uma delas serve, desde que a versão seja 21. No seu sistema operacional, o caminho é:' },
    { t: 'ol', items: [
      'Baixe o instalador do JDK 21 LTS para o seu sistema (no Windows, um arquivo `.msi`; no macOS, `.pkg`; no Linux, `.tar.gz` ou pacote do gerenciador).',
      'Execute o instalador e mantenha marcada a opção que define a variável `JAVA_HOME` e adiciona o Java ao `PATH` (no instalador `.msi` do Temurin isso aparece na tela de "Additional Settings").',
      'Feche e abra **de novo** o terminal: variáveis de ambiente são lidas na abertura do terminal, não durante a instalação.',
      'Confira as versões com os dois comandos da próxima seção.',
    ] },
    { t: 'code', lang: 'bash', caption: 'Terminal', code: `java --version
javac -version` },
    { t: 'p', text: 'As duas linhas precisam responder. `java --version` mostra a versão do runtime — o esperado é algo que comece com `21.`. Já `javac -version` mostra a versão do compilador: na prática, **os dois apontam para a mesma instalação do JDK**. Se ambos mostrarem 21, o ambiente está pronto. Se um mostrar 21 e o outro 17, existem duas instalações concorrentes no `PATH`: resolva isso agora, antes de seguir, senão erros estranhos aparecerão nas próximas aulas.' },
    { t: 'note', kind: 'warn', title: 'O terminal precisa ser novo', text: 'A mensagem "comando não encontrado" logo após instalar quase sempre significa uma de duas coisas: o instalador não marcou a opção de `PATH`, ou você continuou usando o terminal que já estava aberto. No Windows, confira em Variáveis de Ambiente → Path se a pasta `bin` do JDK está presente (algo como `C:\\Program Files\\Eclipse Adoptium\\jdk-21...\\bin`); depois abra um terminal novo e teste de novo.' },

    { t: 'h2', text: 'PATH: por que o terminal encontra (ou não) os comandos' },
    { t: 'p', text: 'Quando você digita `java`, o shell ainda não sabe o que é: ele procura um arquivo com esse nome nas pastas listadas na variável de ambiente **`PATH`**. Se a pasta `bin` do JDK está lá, ele encontra `java` e `javac` e os comandos funcionam em qualquer diretório. Se não está, a resposta é sempre "comando não encontrado" — mesmo com o JDK perfeitamente instalado na máquina.' },
    { t: 'code', lang: 'bash', caption: 'Terminal', code: `# Windows (PowerShell ou CMD)
where java
where javac

# macOS ou Linux
which java
which javac` },
    { t: 'p', text: 'A saída lista os caminhos completos dos executáveis que o terminal usará. Se os caminhos apontam para a pasta `bin` do seu JDK 21, está tudo certo. Se não há saída, ou se o caminho aponta para outra versão, é exatamente ali que está a causa dos seus problemas de compilação e execução.' },

    { t: 'h2', text: 'O ciclo compilar e executar na prática' },
    { t: 'p', text: 'Chegou a hora de rodar o ciclo da aula 1 de verdade. Crie uma pasta `aula02` na sua área de trabalho, abra o terminal **naquela pasta** e salve o arquivo abaixo com o nome exato `OlaMundo.java`.' },
    { t: 'code', lang: 'java', caption: 'OlaMundo.java', code: `public class OlaMundo {
    public static void main(String[] args) {
        String nome = "estudante";
        System.out.println("Ola, " + nome + "!");
    }
}` },
    { t: 'p', text: 'Na linha `public class OlaMundo {` está a declaração da classe, com o nome idêntico ao do arquivo — a regra completa fica para a aula 3. Na linha `String nome = "estudante";` uma variável de texto recebe o valor `estudante`. Na linha `System.out.println("Ola, " + nome + "!");` o programa junta os textos e imprime a mensagem. Não se preocupe em decorar cada palavra: a próxima aula abre esta estrutura linha por linha.' },
    { t: 'code', lang: 'bash', caption: 'Terminal', code: `# 1) compila: gera o arquivo OlaMundo.class
javac OlaMundo.java

# 2) ve o arquivo gerado (Windows)
dir
# no macOS e Linux o equivalente é: ls

# 3) executa: a JVM roda o bytecode
java OlaMundo` },
    { t: 'p', text: 'Na linha `javac OlaMundo.java` você informa a **extensão**, porque o compilador lê um arquivo de texto. Ao final dele, um novo arquivo `OlaMundo.class` aparece na mesma pasta: é o bytecode. Na linha `java OlaMundo` você informa o **nome da classe, sem extensão**, porque a JVM procura a classe, não o arquivo. Se tudo correu bem, o terminal imprime `Ola, estudante!`. Note também que os dois comandos rodam **na mesma pasta** do arquivo: o `javac` grava o `.class` ao lado do `.java`, e o `java` procura o `.class` a partir do diretório onde você está — por isso o diretório errado é uma das causas mais comuns de falha.' },
    { t: 'code', lang: 'plaintext', caption: 'Fluxo do ciclo', code: `OlaMundo.java   --javac-->   OlaMundo.class   --java (JVM)-->   saida no terminal
(codigo-fonte)               (bytecode)                        "Ola, estudante!"` },
    { t: 'p', text: 'O `javac` faz a tradução de texto para bytecode e **para aí**: ele não executa nada. Quem executa é a JVM, chamada pelo comando `java`. É a JVM quem traduz o bytecode em instruções do processador da sua máquina — por isso o mesmo arquivo `.class` serve para Windows e Linux, desde que ambos tenham uma JVM instalada.' },

    { t: 'h2', text: 'Os erros mais comuns do primeiro dia' },
    { t: 'table', headers: ['Sintoma no terminal', 'Causa provável', 'Como resolver'], rows: [
      ['`comando não encontrado` (ou "não é reconhecido como comando interno")', 'JDK sem instalação ou pasta `bin` fora do `PATH`', 'Marque a opção de `PATH` no instalador ou adicione a pasta `bin` manualmente e abra um terminal novo'],
      ['`error: class OlaMundo is public, should be declared in a file named OlaMundo.java`', 'Nome do arquivo diferente da classe pública', 'Salve o arquivo com o nome exatamente igual à classe, incluindo maiúsculas'],
      ['`Error: Could not find or load main class OlaMundo`', 'Terminal aberto em outra pasta ou nome digitado errado', 'Use `cd` até a pasta do arquivo e confira as maiúsculas e minúsculas do nome'],
      ['`java OlaMundo.class` não encontra a classe', 'Extensão informada na execução', 'Use `java OlaMundo`, sem `.class`: o parâmetro é o nome da classe'],
      ['O programa continua fazendo algo antigo depois da edição', 'Você alterou o `.java` e não recompilou', 'Rode `javac OlaMundo.java` de novo antes de executar'],
    ] },
    { t: 'note', kind: 'danger', title: 'Compilado não é executado', text: 'Se o `javac` acusar erro, nenhum `.class` novo é gerado. Se já existe na pasta um `.class` de uma versão anterior, o `java` seguirá rodando aquele, e você terá a sensação de que "as mudanças não aplicam". Após qualquer erro de compilação: corrija, recompile e só então execute.' },

    { t: 'h2', text: 'O que a IDE faz por baixo dos panos' },
    { t: 'p', text: 'Editores como IntelliJ IDEA e VS Code compilam e executam para você, escondendo o terminal atrás de um botão de "Run". O que acontece por trás é exatamente o mesmo par de comandos que você acabou de digitar. Quando a IDE apresentar um erro estranho, abra o terminal e rode `javac` e `java` na mão: na maioria das vezes você descobre em segundos se o problema é de compilação, de ambiente (PATH e diretório) ou de execução.' },
    { t: 'note', kind: 'tip', title: 'Pratique o ciclo com uma mudança controlada', text: 'Renomeie a classe para `OlaJava` e salve o arquivo como `OlaJava.java` (os dois juntos), depois compile e execute de novo. Repetir o ciclo uma vez com uma mudança proposital consolida o fluxo `javac` → `.class` → `java` melhor do que reler o texto.' },
  ],

  commonMistakes: [
    { title: 'Instalar o JDK e continuar usando o terminal antigo', text: 'As variáveis de ambiente são lidas quando o terminal é aberto. Um terminal que estava ligado durante a instalação continua sem enxergar o `javac`, e a mensagem "comando não encontrado" faz o aluno achar que a instalação falhou. Feche todos os terminais (e o editor, se ele foi aberto antes) e abra de novo antes de qualquer diagnóstico.' },
    { title: 'Digitar `java OlaMundo.class` na hora de executar', text: 'O comando `java` recebe o **nome da classe**, sem extensão: `java OlaMundo`. Ao informar `.class`, a JVM procura uma classe chamada literalmente "OlaMundo.class" e falha. Já o `javac` recebe o arquivo de origem com extensão: `javac OlaMundo.java`. Decorar essa troca evita o erro mais frequente dos primeiros dias.' },
    { title: 'Rodar os comandos em outra pasta', text: 'O `javac` grava o `.class` ao lado do `.java`, e o `java` procura a classe a partir do diretório atual. Se você compilou na pasta `aula02` e executou na área de trabalho, verá `Error: Could not find or load main class`. Confira com `dir` (Windows) ou `ls` (Linux e macOS) se o arquivo está na pasta em que você está antes de reescrever o código.' },
    { title: 'Tratar erro de compilação como erro de execução', text: 'Mensagem do tipo `error: ...` vem do compilador e aponta arquivo e número da linha — o programa nem chegou a rodar. Já `Exception in thread "main"` significa que o código compilou e algo falhou durante a execução. Identificar qual dos dois erros você tem muda completamente o caminho da solução: sintaxe no arquivo indicado, ou lógica dentro do `main`.' },
  ],

  bestPractices: [
    { title: 'Confirme o ambiente com os dois comandos antes de qualquer coisa', text: 'Comece cada sessão de estudo com `java --version` e `javac -version`. São cinco segundos que confirmam qual JDK está ativo e evitam horas investigando um problema que, na verdade, é uma versão antiga no `PATH` — erro clássico em empresas com várias versões instaladas.' },
    { title: 'Mantenha um terminal fixo por projeto, aberto na pasta certa', text: 'Abra o terminal uma vez na pasta do projeto e trabalhe a partir dali. Assim você sempre sabe em qual diretório o `.class` será gravado, evita o erro "classe não encontrada" e consegue listar o conteúdo com `dir` ou `ls` para conferir o que foi gerado.' },
    { title: 'Leia a mensagem de erro inteira, de cima para baixo', text: 'A primeira linha diz o que aconteceu e as seguintes apontam arquivo e número da linha. Copie a mensagem completa para o buscador em vez de uma palavra solta: em inglês, termos genéricos como "error" trazem milhares de resultados que não têm nada a ver com o seu caso.' },
    { title: 'Saiba o que cada comando faz antes de delegar à IDE', text: 'Sabere compilar e executar à mão permite separar os três tipos de problema: ambiente (PATH e diretório), compilação (sintaxe) e execução (lógica). Quando a IDE falhar de forma opaca, esse conhecimento é o que transforma um erro misterioso em um diagnóstico rápido.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      '**JDK** é o kit de desenvolvimento (compilador, ferramentas, bibliotecas e JVM); **JRE** é só execução; **JVM** é quem roda o bytecode.',
      'Para programar, instale o **JDK 21 LTS** e confirme com `java --version` e `javac -version` — os dois apontando para 21.',
      'Os comandos `java` e `javac` só funcionam se a pasta `bin` do JDK estiver no **`PATH`** e o terminal foi aberto depois da instalação.',
      'O ciclo tem dois passos: `javac OlaMundo.java` gera o bytecode `OlaMundo.class`; `java OlaMundo` faz a JVM executá-lo.',
      'Na compilação você informa a **extensão** (`.java`); na execução, o **nome da classe** sem extensão.',
      'O `.class` é gravado na mesma pasta do `.java`, e o `java` procura a classe a partir do diretório atual.',
      'Erros mais comuns: comando não encontrado (PATH), classe não encontrada (diretório ou maiúsculas) e extensão informada na execução.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você abre o `OlaMundo.java` linha por linha: para que serve cada palavra da declaração da classe, o que significa a assinatura `public static void main(String[] args)` e como a JVM decide por onde começar a executar.' },
  ],

  exercises: [
    {
      id: 'm1l02e1',
      type: 'mc',
      question: 'Qual componente é responsável por transformar o arquivo OlaMundo.java em OlaMundo.class?',
      options: ['A JVM', 'O compilador javac, que faz parte do JDK', 'A JRE', 'O sistema operacional'],
      answer: 1,
      explanation: 'O **compilador `javac`** traduz o código-fonte para bytecode e grava o resultado em `OlaMundo.class` — e ele vive dentro do JDK. A JVM entra depois, no passo de execução; a JRE não teria sequer ferramenta para compilar; e o sistema operacional não participa da tradução, ele apenas fornece o espaço em disco e o processador.',
    },
    {
      id: 'm1l02e2',
      type: 'tf',
      question: 'O arquivo .class gerado pelo compilador contém instruções específicas para o processador (x86 ou ARM) da máquina onde o código foi compilado.',
      answer: false,
      explanation: 'O `.class` contém **bytecode**, um conjunto de instruções para a JVM, neutro em relação ao hardware. É justamente por isso que o mesmo arquivo roda em Windows e em Linux: quem traduz bytecode para instruções do processador é a JVM, instalada em cada máquina. Se o `.class` fosse código de um chip específico, essa portabilidade não existiria.',
    },
    {
      id: 'm1l02e3',
      type: 'code',
      question: 'Um estudante digitou os comandos abaixo no terminal, estando na pasta correta do arquivo. Qual afirmação descreve o resultado?',
      code: `javac OlaMundo.java
java OlaMundo.class`,
      lang: 'bash',
      options: [
        'Os dois comandos estão corretos e imprimem a mensagem do programa',
        'O primeiro compila normalmente; o segundo falha porque a execução recebe o nome da classe, sem extensão',
        'O primeiro falha porque o compilador espera receber um arquivo .class',
        'O segundo funciona e ainda gera um novo arquivo OlaMundo.class',
      ],
      answer: 1,
      explanation: '`javac OlaMundo.java` é a forma correta de compilar: o compilador recebe o **código-fonte com extensão**. Já `java OlaMundo.class` está errado: o parâmetro de `java` é o **nome da classe**, e ao receber `.class` a JVM procura uma classe com esse ponto no nome e responde que não encontrou. Nenhum arquivo é gerado pela execução — o `.class` já existe e vem do compilador.',
    },
    {
      id: 'm1l02e4',
      type: 'short',
      question: 'Descreva, em uma ou duas frases, o caminho do seu código desde o texto digitado no editor até a execução na sua máquina.',
      keywords: [
        ['javac', 'compila', 'compilador', 'bytecode'],
        ['class'],
        ['jvm', 'executa', 'execução', 'roda'],
      ],
      answerText: 'Você escreve OlaMundo.java e o javac o compila, gerando o bytecode em OlaMundo.class; depois o comando java invoca a JVM, que executa aquele bytecode e imprime a saída na tela.',
      explanation: 'O caminho tem duas etapas distintas: **compilar** (o `javac` transforma `.java` em `.class`, sem rodar nada) e **executar** (o `java` chama a JVM, que roda o bytecode). Uma resposta que mistura as duas etapas ou diz que o compilador executa o programa erra o essencial: compilar e executar são comandos diferentes, com parâmetros diferentes.',
    },
    {
      id: 'm1l02e5',
      type: 'mc',
      question: 'Você digita javac OlaMundo.java e o terminal responde "comando não encontrado". Qual é a causa mais provável?',
      options: [
        'O arquivo OlaMundo.java tem um erro de sintaxe no código',
        'O JDK não está instalado ou a pasta bin dele não está no PATH do sistema',
        'A máquina não tem memória disponível para compilar o arquivo',
        'O arquivo foi salvo com um nome diferente do nome da classe',
      ],
      answer: 1,
      explanation: '"Comando não encontrado" significa que o **shell nem chegou a executar o `javac`**: ele não achou o executável nas pastas do `PATH`. Se fosse erro de sintaxe, o executável rodaria e o compilador listaria os erros com arquivo e número da linha. Nome de arquivo errado gera outro tipo de mensagem (classe não encontrada), e falta de memória produz falha do sistema, não recusa do comando.',
    },
  ],

  challenge: {
    id: 'm1l02c1',
    title: 'Compilar e executar o primeiro programa',
    fileName: 'OlaMundo.java',
    prompt: 'Na sua máquina, crie a pasta aula02 dentro da sua área de trabalho, salve o arquivo OlaMundo.java com o programa abaixo e abra o terminal naquela pasta. Confirme antes com java --version que a versão 21 aparece. Em seguida execute javac OlaMundo.java, use dir (ou ls) para listar a pasta e confirmar que OlaMundo.class foi gerado, e por fim execute java OlaMundo. Registre no seu caderno a saída dos três passos e escreva uma linha explicando o que cada comando fez. Se qualquer passo falhar, anote a mensagem de erro completa antes de procurar a solução.',
    starterCode: `public class OlaMundo {
    public static void main(String[] args) {
        String nome = "estudante";
        System.out.println("Ola, " + nome + "!");
    }
}
`,
    criteria: [
      'Executa `java --version` e registra uma saída indicando a versão 21 do Java',
      'Executa `javac OlaMundo.java` na mesma pasta do arquivo e a listagem da pasta mostra o arquivo `OlaMundo.class`',
      'Executa `java OlaMundo` sem informar extensão e registra a mensagem impressa pelo programa',
      'A nota explica o papel de cada passo: conferir versão, compilar (gera o `.class`) e executar (a JVM roda o bytecode)',
      'O arquivo salvo se chama `OlaMundo.java` e declara `public class OlaMundo` com o nome exatamente igual ao do arquivo',
    ],
    modelSolution: [
      { t: 'p', text: 'A sequência completa tem três comandos, sempre na mesma pasta. O primeiro apenas confere o ambiente; o segundo traduz o código para bytecode; o terceiro faz a JVM executar o bytecode gerado.' },
      { t: 'code', lang: 'java', caption: 'OlaMundo.java', code: `public class OlaMundo {
    public static void main(String[] args) {
        String nome = "estudante";
        System.out.println("Ola, " + nome + "!");
    }
}` },
      { t: 'code', lang: 'bash', caption: 'Terminal', code: `java --version
javac OlaMundo.java
dir
java OlaMundo` },
      { t: 'p', text: 'A saída esperada é: a primeira linha mostra `21` na versão; a listagem traz `OlaMundo.java` e `OlaMundo.class` lado a lado; e a execução imprime `Ola, estudante!`. Se o `dir` não mostrar o `.class`, o `javac` não rodou ou acusou erro — leia a mensagem dele antes de qualquer outra ação. Se o `java` reclamar que não encontrou a classe, confira se o terminal está na pasta certa e se o nome foi digitado com as maiúsculas corretas.' },
    ],
  },
}
