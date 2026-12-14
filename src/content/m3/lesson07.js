export default {
  id: 'm3l07',
  moduleId: 'm3',
  number: 7,
  title: 'Exceções personalizadas e hierarquia de erros',
  durationMinutes: 22,

  objectives: [
    'Mapear as categorias da hierarquia Throwable e situar exceções personalizadas nelas',
    'Criar exceções de domínio com mensagem, causa e herança entre os tipos',
    'Lançar exceções personalizadas nos métodos de negócio com throw',
    'Distinguir exceções personalizadas checked de unchecked e declarar throws quando necessário',
    'Decidir entre tratar, propagar ou envolver a causa em cada camada do sistema',
  ],

  prerequisites: [
    'Ter concluído a aula "Exceções: try, catch, finally, throw e throws"',
    'Distinguir exceções checked de unchecked e usar throw e throws em métodos simples',
    'Ter concluído as aulas de List e Map deste módulo (os exemplos usam CatalogoProdutos e ControleEstoque)',
    'Saber criar classes com herança, construtores e métodos (módulo 2)',
  ],

  intro: [
    { t: 'p', text: 'Na aula anterior você trabalhou com as exceções que o Java já traz: `NumberFormatException`, `IllegalArgumentException`, `ParseException`. Funciona, mas tem um limite prático. Quando a busca por SKU falha, o chamador recebe um `IllegalArgumentException` genérico — o mesmo tipo usado para argumento nulo, quantidade negativa e mais um punhado de erros distintos. Quem chama **não consegue distinguir** "produto inexistente" de "estoque insuficiente" sem ler a mensagem como se fosse log.' },
    { t: 'p', text: 'Exceções personalizadas resolvem isso criando tipos próprios do seu domínio: `ProdutoNaoEncontradoException`, `EstoqueInsuficienteException`. Cada tipo **nomeia o problema**, permite `catch` específico e deixa a intenção do código legível. É o polimorfismo do módulo 2 aplicado a erros — e a hierarquia que você montar aqui será usada pelas APIs REST do módulo 4.' },
    { t: 'p', text: 'Nesta aula você revisa a árvore `Throwable` até o último galho, decide quando vale a pena criar uma exceção própria (e quando **não** vale), escreve a hierarquia de erros do sistema de produtos, lança as exceções nos métodos de negócio com `throw`, acompanha a propagação em camadas com `throws` e aplica a regra final de decisão: **tratar, propagar ou envolver a causa**.' },
    { t: 'note', kind: 'info', title: 'A promessa da aula 6', text: 'A aula anterior terminou dizendo que você criaria `ProdutoNaoEncontradoException` e companhia. É exatamente isso — e no módulo 4 a mesma hierarquia alimentará o tratamento global de erros da API REST.' },
  ],

  theory: [
    { t: 'h2', text: 'A hierarquia completa: de Throwable às suas exceções' },
    { t: 'p', text: 'Todo objeto de exceção nasce de `java.lang.Throwable`. Abaixo dele existem dois ramos: `Error` (falhas graves da JVM, que não se trata) e `Exception`. Dentro de `Exception` estão os dois caminhos que você já conhece: `RuntimeException` e suas subclasses (unchecked) e o restante (checked). Suas exceções de domínio entram nessa árvore como **qualquer outra classe** — porque exceção é objeto, e herança funciona do jeito que você viu no módulo 2.' },
    { t: 'table', headers: ['Categoria', 'Onde entra na árvore', 'Exemplos', 'O que o compilador exige'], rows: [
      ['`Error`', 'filha direta de `Throwable`', '`OutOfMemoryError`, `StackOverflowError`', 'Nada — não se trata'],
      ['`RuntimeException` (unchecked)', 'filha de `Exception`', '`NullPointerException`, `IllegalArgumentException`', 'Nada: `try/catch` e `throws` são opcionais'],
      ['Demais `Exception` (checked)', 'filha de `Exception`', '`IOException`, `ParseException`', '`try/catch` ou `throws` obrigatório'],
      ['Personalizadas unchecked', 'abaixo de `RuntimeException`', '`RegraDeNegocioException`, `ProdutoNaoEncontradoException`', 'Nada: você escolhe onde tratar'],
      ['Personalizadas checked', 'abaixo de `Exception`, fora do ramo `RuntimeException`', '`ExportacaoException`', '`try/catch` ou `throws` obrigatório'],
    ] },
    { t: 'p', text: 'A convenção de nome é simples e vale para a biblioteca padrão e para as suas: **o nome termina em `Exception`**, em PascalCase, descrevendo o problema como substantivo — `ProdutoNaoEncontradoException` lê-se "produto não encontrado". O nome é contrato: `catch (ProdutoNaoEncontradoException e)` diz no próprio código qual regra foi quebrada, sem depender da mensagem.' },

    { t: 'h2', text: 'Por que criar exceções de domínio' },
    { t: 'p', text: 'Você poderia lançar `new IllegalArgumentException("SKU inexistente")` e seguir. Funciona até o dia em que um chamador precisa reagir de forma diferente a cada caso: responder 404 quando o produto sumiu, 409 quando o estoque não cobre a saída, 422 quando o dado chegou malformado. Para reagir diferente, **o tipo do erro precisa ser diferente** — e tipos do domínio são os únicos que descrevem o seu problema com precisão.' },
    { t: 'ul', items: [
      '**Nomear o problema no domínio**: a mensagem diz *o que* falhou naquele instante; o tipo diz *qual regra* de negócio foi violada, algo que ninguém precisa extrair de texto.',
      '**Capturar com precisão**: `catch (EstoqueInsuficienteException)` trata apenas saída sem saldo; um `catch (IllegalArgumentException)` engoliria também erros de programação do próprio método.',
      '**Hierarquia própria**: uma base comum (`RegraDeNegocioException`) permite tratar todas as falhas de regra em um único ponto e detalhar o caso só quando importa.',
      '**Contrato que vira resposta**: no módulo 4, o Spring devolve 404 para `ProdutoNaoEncontradoException` e 409 para `EstoqueInsuficienteException` — o tipo do erro vira status HTTP sem if encadeado.',
    ] },
    { t: 'p', text: 'A contrapartida é não criar uma exceção por ocorrência: argumento nulo, índice fora de faixa e texto malformado já têm `NullPointerException`, `IndexOutOfBoundsException` e `NumberFormatException`, e recriar as mesmas com nomes novos só confunde quem lê. A pergunta certa antes de declarar um tipo é: **quem chama este método precisa distinguir este caso dos outros?** Se sim, crie o tipo; se não, use o da biblioteca.' },

    { t: 'h2', text: 'Montando a hierarquia de erros do sistema' },
    { t: 'p', text: 'O sistema de produtos terá várias falhas de regra: produto ausente, estoque insuficiente, perfil sem permissão. Em vez de espalhar `RuntimeException` solta por aí, declare **uma base** para todas elas e faça cada caso concreto herdar dela. A base carrega os construtores que toda exceção vai querer: mensagem pura e mensagem com causa.' },
    { t: 'code', lang: 'java', caption: 'RegraDeNegocioException.java', code: `public class RegraDeNegocioException extends RuntimeException {

    public RegraDeNegocioException(String message) {
        super(message);
    }

    public RegraDeNegocioException(String message, Throwable cause) {
        super(message, cause);
    }
}` },
    { t: 'p', text: 'Duas decisões neste arquivo. A primeira está na linha `extends RuntimeException`: ela coloca a hierarquia inteira no ramo **unchecked**, ou seja, nenhum método será obrigado a declarar `throws` e você escolhe onde tratar. As linhas `super(message)` e `super(message, cause)` repassam texto e causa originais para o construtor de `RuntimeException`, que os guarda — `getMessage()` devolve a mensagem e `getCause()` devolve a exceção que originou o problema, aquela informação que a aula 6 mostrou ser insubstituível para depuração. Repare que a classe **não tem lógica alguma**: exceção é transporte de informação, não lugar de regra de negócio.' },
    { t: 'code', lang: 'java', caption: 'ProdutoNaoEncontradoException.java', code: `public class ProdutoNaoEncontradoException extends RegraDeNegocioException {

    public ProdutoNaoEncontradoException(String sku) {
        super("Produto nao encontrado para o SKU " + sku);
    }

    public ProdutoNaoEncontradoException(String message, Throwable cause) {
        super(message, cause);
    }
}` },
    { t: 'p', text: 'A subclasse adiciona o que a exceção de domínio sabe. O construtor `ProdutoNaoEncontradoException(String sku)` **monta a mensagem sozinho**, recebendo apenas o dado que faltou: quem lança não precisa lembrar de formatar nada e todas as ocorrências saem com o mesmo padrão de texto. O segundo construtor (`message`, `cause`) mantém a flexibilidade para envolver uma falha original. O ponto estrutural é a linha `extends RegraDeNegocioException`: a herança vai **para a base do domínio**, não direto para `RuntimeException`. É essa cadeia que permite `catch (RegraDeNegocioException)` capturar qualquer regra do sistema de uma vez, enquanto `catch (ProdutoNaoEncontradoException)` continua disponível para quem precisa do caso específico.' },
    { t: 'code', lang: 'java', caption: 'CatalogoProdutos.java', code: `import java.util.ArrayList;
import java.util.List;

public class CatalogoProdutos {
    private final List<Produto> produtos = new ArrayList<>();

    public void adicionar(Produto produto) {
        produtos.add(produto);
    }

    public Produto buscarPorSku(String sku) {
        for (Produto produto : produtos) {
            if (produto.getSku().equals(sku)) {
                return produto;
            }
        }
        throw new ProdutoNaoEncontradoException(sku);
    }

    public List<Produto> listar() {
        return List.copyOf(produtos);
    }
}

class Produto {
    private final String nome;
    private final double preco;
    private final String sku;

    public Produto(String nome, double preco, String sku) {
        this.nome = nome;
        this.preco = preco;
        this.sku = sku;
    }

    public String getNome() {
        return nome;
    }

    public double getPreco() {
        return preco;
    }

    public String getSku() {
        return sku;
    }
}` },
    { t: 'p', text: 'O catálogo evoluiu: em vez da lista de nomes da aula 1, ele agora guarda `Produto` e devolve o item inteiro. Leia `buscarPorSku` linha a linha: o laço percorre `produtos` com for-each; a linha `if (produto.getSku().equals(sku))` compara a chave de negócio de cada item e devolve o produto assim que acha. **Se o laço terminar sem achar, só existe uma conclusão possível** — e a linha `throw new ProdutoNaoEncontradoException(sku);` a materializa, interrompendo o método antes de qualquer `return` seguinte. Note também que `listar()` devolve `List.copyOf(produtos)`, uma cópia imutável: o encapsulamento do módulo 2 não é vazado, quem recebe não consegue alterar a lista interna por acidente. Como o arquivo declare `Produto` como classe auxiliar sem `public`, ele compila junto — em projeto real, `Produto` ficaria em arquivo próprio.' },

    { t: 'code', lang: 'java', caption: 'ControleEstoque.java', code: `import java.util.HashMap;
import java.util.Map;

class EstoqueInsuficienteException extends RegraDeNegocioException {

    public EstoqueInsuficienteException(String message) {
        super(message);
    }
}

public class ControleEstoque {
    private final Map<String, Integer> porSku = new HashMap<>();

    public void adicionar(String sku, int quantidade) {
        porSku.put(sku, quantidade);
    }

    public void darSaida(String sku, int quantidade) {
        int saldo = porSku.getOrDefault(sku, 0);
        if (saldo < quantidade) {
            throw new EstoqueInsuficienteException(
                    "SKU " + sku + ": solicitado " + quantidade
                    + ", saldo " + saldo);
        }
        int restante = saldo - quantidade;
        if (restante == 0) {
            porSku.remove(sku);
        } else {
            porSku.put(sku, restante);
        }
    }

    public int saldoDe(String sku) {
        return porSku.getOrDefault(sku, 0);
    }
}` },
    { t: 'p', text: 'Compare com a versão da aula 3: `darSaida` devolvia `false` quando não havia saldo e o chamador precisava **lembrar** de checar o retorno. Agora o método lança `EstoqueInsuficienteException`, e a mensagem já nasce como diagnóstico completo — a composição das linhas `+ ", saldo " + saldo` produz `SKU SKU-100: solicitado 8, saldo 5`, informação que antes exigiria dois println. A subclasse declara apenas um construtor que repassa para a base, porque o texto é montado no ponto do `throw`. O restante da lógica (calcular o restante, remover a chave zerada) é idêntico ao da aula anterior: **o que mudou foi como a falha se comunica**, não a regra de estoque.' },

    { t: 'h2', text: 'Checked ou unchecked: a escolha que muda a assinatura' },
    { t: 'p', text: 'A classe da exceção define se o compilador entra na conversa. Abaixo, um caso checked de verdade: exportar o catálogo para arquivo pode falhar por motivo de disco ou de permissão — falha de **ambiente**, não de regra de negócio —, e queremos que o compilador obrigue o chamador a considerar isso.' },
    { t: 'code', lang: 'java', caption: 'ExportadorDeCatalogo.java', code: `import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

class ExportacaoException extends Exception {

    public ExportacaoException(String message, Throwable cause) {
        super(message, cause);
    }
}

public class ExportadorDeCatalogo {

    public void exportar(List<String> nomes, Path destino) throws ExportacaoException {
        try {
            String conteudo = String.join(", ", nomes);
            Files.writeString(destino, conteudo);
        } catch (IOException e) {
            throw new ExportacaoException("Falha ao exportar o catalogo", e);
        }
    }
}` },
    { t: 'p', text: 'Os pontos-chave estão em três linhas. `class ExportacaoException extends Exception` é a declaração que muda tudo: por ser checked, a assinatura `public void exportar(...) throws ExportacaoException` não é opcional, e o compilador recusa qualquer chamador que não trate nem repasse a obrigação — é a mesma cobrança que você sofreu com `ParseException` na aula anterior. Dentro do método, o `catch (IOException e)` **não engole** a falha: ele a converte em exceção do domínio com `new ExportacaoException("Falha ao exportar o catalogo", e)`, guardando a original como causa. Esse é o padrão de **envolver**: traduzir uma exceção de camado baixo para a linguagem do negócio sem perder a pilha da origem. E na cadeia de chamadas vale a regra das camadas: cada nível ou trata, ou repassa com `throws` na assinatura; quem está no topo — o `main`, ou no módulo 4, o tratador global de erros — é quem resolve. As unchecked da primeira parte da aula não exigem `throws`, mas nada impede declará-las para documentar o risco na assinatura.' },

    { t: 'h2', text: 'Tratar, propagar ou envolver: a decisão final' },
    { t: 'p', text: 'A regra da aula anterior se aplica por inteiro às suas exceções: **só trate onde há reação útil**. No ponto de lançamento, o papel é validar e lançar; nas camadas intermediárias, propagar; no ponto final (usuário, log, resposta HTTP), tratar. Capturar `ProdutoNaoEncontradoException` logo no `main` só para imprimir é legítimo em programa de demonstração; em sistema real, cada `catch` deve fazer alguma coisa que o nível acima não saberia fazer.' },
    { t: 'code', lang: 'java', caption: 'Main.java', code: `public class Main {
    public static void main(String[] args) {
        CatalogoProdutos catalogo = new CatalogoProdutos();
        catalogo.adicionar(new Produto("Teclado mecanico", 250.0, "SKU-100"));

        ControleEstoque estoque = new ControleEstoque();
        estoque.adicionar("SKU-100", 5);

        try {
            catalogo.buscarPorSku("SKU-999");
        } catch (RegraDeNegocioException e) {
            System.out.println("Regra violada: " + e.getMessage());
        }

        try {
            estoque.darSaida("SKU-100", 8);
        } catch (RegraDeNegocioException e) {
            System.out.println("Regra violada: " + e.getMessage());
        }
    }
}` },
    { t: 'p', text: 'Os dois blocos `catch` declaram `RegraDeNegocioException`, a **base**, e assim mesmo capturam casos diferentes: o primeiro recebe um objeto `ProdutoNaoEncontradoException` (`Produto nao encontrado para o SKU SKU-999`) e o segundo um objeto `EstoqueInsuficienteException` (`SKU SKU-100: solicitado 8, saldo 5`). É o polimorfismo trabalhando: a referência `e` é da superclasse, o objeto é da subclasse, e o Java aceita qualquer descendente no bloco. Essa leitura é o motivo de existir a hierarquia — um ponto único de tratamento para todas as regras, com a opção de capturar o tipo específico quando a reação precisar ser diferente. Para compilar este arquivo junto com os anteriores, compile a pasta inteira com `javac *.java`.' },
  ],

  commonMistakes: [
    { title: 'Criar exceção que não acrescenta nada', text: 'Declarar `SkuInvalidoException` só para devolver o mesmo conteúdo de `IllegalArgumentException` obriga todo mundo a conhecer mais um nome para a mesma falha e não permite reação diferente. Antes de criar o tipo, pergunte se quem chama distingue esse caso dos demais; se a resposta é não, use a exceção da biblioteca.' },
    { title: 'Esquecer de repassar a mensagem no construtor', text: 'Se a subclasse declara construtor e não chama `super(message)`, a exceção nasce com `getMessage()` igual a `null` e o log mostra apenas o nome da classe. O erro é silencioso e aparece exatamente na hora da produção. Faça do `super(...)` a primeira linha de todo construtor de exceção.' },
    { title: 'Descartar a causa ao envolver', text: 'Escrever `throw new ExportacaoException("falha")` sem passar a exceção original apaga a pilha de onde o problema começou — você fica com a frase e perde o arquivo, a linha e o motivo real. Use o construtor `(String message, Throwable cause)` e repasse `e` sempre que converter uma exceção em outra.' },
    { title: 'Capturar a base da hierarquia no meio do fluxo', text: 'Um `catch (RegraDeNegocioException)` logo depois do lançamento engole produto ausente, estoque insuficiente e o que vier depois, tratando tudo igual. A base é para o ponto final de tratamento; nas camadas intermediárias, capture o tipo específico ou simplesmente propague.' },
    { title: 'Lançar exceção de domínio para bug de programação', text: 'Usar `ProdutoNaoEncontradoException` para mascarar um `NullPointerException` interno troca a correção do bug por um tratamento de sintoma: o programa continua errado e agora com a aparência de regra de negócio violada. Erro de programação se corrige no código; exceção de domínio descreve falha prevista do problema.' },
  ],

  bestPractices: [
    { title: 'Herde de uma base de regra de negócio', text: 'Declarar `RegraDeNegocioException extends RuntimeException` e fazer todos os tipos concretos descenderem dela dá ao sistema um ponto único de captura, sem abrir mão do `catch` específico. A hierarquia reflete o domínio: uma base por categoria de falha, não uma exceção solta por método.' },
    { title: 'Monte a mensagem no construtor com o dado que faltou', text: 'Receber o `sku` (ou o saldo, ou o perfil) e compor o texto dentro da exceção garante padrão uniforme e mensagem rica sem esforço de quem lança. `new ProdutoNaoEncontradoException(sku)` é mais difícil de escrever errado do que uma concatenção espalhada em cada ponto de lançamento.' },
    { title: 'Preserve a causa ao converter exceções', text: 'Sempre que uma falha de camada baixa virar exceção do seu domínio, passe a original como segundo argumento: `new ExportacaoException("Falha ao exportar o catalogo", e)`. A pilha da causa é o que permite reconstruir o histórico do erro quando o log for o único testemunha.' },
    { title: 'Lance no ponto que conhece o problema', text: 'A validação pertence ao método que tem o contexto: quem recebe o SKU sabe dizer que ele não existe, quem tem o saldo sabe dizer que ele não cobre. Lançar tarde (deixar o `null` subir até explodir em outro método) produz mensagens que apontam para o lugar errado.' },
    { title: 'Unchecked para regra, checked para recurso', text: 'Regra de negócio em aplicação web vira unchecked: o tratamento acontece no ponto final da requisição e o caminho intermediário não é poluído com `throws`. Falha de recurso externo (arquivo, rede, banco) vira checked quando você quer o compilador como cobrador do tratamento em toda a cadeia.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'A árvore tem três ramos principais: **`Error`** (não trata), **`RuntimeException`** (unchecked) e as demais **`Exception`** (checked) — exceções personalizadas ocupam qualquer um desses ramos, conforme a superclasse escolhida.',
      'Exceção personalizada **termina em `Exception`**, nomeia a falha no domínio e permite `catch` específico — o tipo é contrato, a mensagem é detalhe.',
      'Crie o tipo quando **quem chama precisa distinguir** o caso dos demais; para argumento inválido, índice e formato, continue usando as exceções da biblioteca.',
      'Uma base como `RegraDeNegocioException` reúne as falhas de negócio e habilita `catch` polimórfico: um bloco captura qualquer descendente.',
      '`extends RuntimeException` mantém tudo unchecked; `extends Exception` obriga `try/catch` ou `throws` em toda a cadeia — escolha conforme a falha (regra × recurso).',
      'Ao converter uma exceção em outra, **passe a causa**: `new ExportacaoException(msg, e)` preserva a pilha original em `getCause()`.',
      'Na cadeia de camadas, cada nível trata, propaga com `throws` ou envolve; o tratamento final mora no topo (no módulo 4, no tratador global da API).',
      'A aula 3 evoluiu: `darSaida` deixou de devolver `false` e passou a lançar `EstoqueInsuficienteException` — lançar é mais honesto do que pedir para o chamador lembrar de checar.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Na aula seguinte você ataca o outro lado do mesmo problema: em vez de devolver exceção (ou `null`) quando o dado não existe, devolver **`Optional`** — a caixa que obriga o chamador a decidir o que fazer com a ausência.' },
  ],

  exercises: [
    {
      id: 'm3l07e1',
      type: 'mc',
      question: 'Suponha `PedidoNaoEncontradoException` estenda `RegraDeNegocioException`, que por sua vez estende `RuntimeException`. Qual afirmação está correta?',
      options: [
        'O compilador exige try/catch ou throws em todo método que possa lançá-la, porque toda exceção personalizada é checked',
        'Ela é unchecked: pode ser lançada sem try/catch e sem throws, e um catch de RegraDeNegocioException consegue capturá-la',
        'Só é capturável por um catch que declare exatamente PedidoNaoEncontradoException, nunca por um catch da superclasse',
        'Por descender de RuntimeException, ela não pode ser usada em bloco catch, apenas em throw',
      ],
      answer: 1,
      explanation: 'A cadeia inteira desce de `RuntimeException`, então toda ela é **unchecked**: o compilador não cobra `try/catch` nem `throws` — quem decide onde tratar é você. E como `catch` aceita qualquer descendente do tipo declarado, `catch (RegraDeNegocioException)` captura o objeto da subclasse (é o polimorfismo do módulo 2). As alternativas 0, 2 e 3 invertem as duas regras: checked só ocorreria se a herança parasse em `Exception` fora do ramo `RuntimeException`, e capturar pela superclasse é justamente o recurso da hierarquia.',
    },
    {
      id: 'm3l07e2',
      type: 'code',
      question: 'Considere o arquivo e a execução de `main`. Qual saída o programa produz?',
      code: 'class RegraDeNegocioException extends RuntimeException {\n    RegraDeNegocioException(String mensagem) {\n        super(mensagem);\n    }\n}\n\nclass ProdutoNaoEncontradoException extends RegraDeNegocioException {\n    ProdutoNaoEncontradoException(String sku) {\n        super("SKU " + sku);\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        try {\n            throw new ProdutoNaoEncontradoException("A-10");\n        } catch (RegraDeNegocioException e) {\n            System.out.println("capturado: " + e.getMessage());\n        }\n        System.out.println("fim");\n    }\n}',
      lang: 'java',
      options: [
        'capturado: SKU A-10 e depois fim',
        'Erro em tempo de execucao: excecao nao capturada',
        'capturado: null e depois fim',
        'Erro de compilacao: nao se pode capturar a superclasse',
      ],
      answer: 0,
      explanation: '`ProdutoNaoEncontradoException` é descendente de `RegraDeNegocioException`, então o `catch` da base **casa** com o objeto lançado e o programa segue normalmente, imprimindo `capturado: SKU A-10` (o construtor da subclasse montou a mensagem) e depois `fim`. Não há exceção propagada nem erro de compilação: capturar superclasse é permitido e é o propósito da hierarquia. `null` não apareceria porque o construtor chama `super(...)` com a mensagem concatenada.',
    },
    {
      id: 'm3l07e3',
      type: 'tf',
      question: 'Se a classe `ExportacaoException` estender `Exception` (e não `RuntimeException`), todo método que a lança fica obrigado a tratar ou declarar `throws ExportacaoException`.',
      answer: true,
      explanation: 'Essa é a definição de exceção **checked**: o compilador acompanha a obrigação até o fim da cadeia de chamadas. Ao mudar a superclasse de `RuntimeException` para `Exception`, você transferiu a decisão para o compilador — sem `try/catch` e sem `throws`, o build falha com "unreported exception". Já uma exceção descendente de `RuntimeException` nunca impõe essa exigência, mesmo sendo personalizada.',
    },
    {
      id: 'm3l07e4',
      type: 'short',
      question: 'Explique por que `ProdutoNaoEncontradoException` é uma melhor escolha do que `IllegalArgumentException` para indicar produto inexistente, citando ao menos duas vantagens.',
      keywords: [
        ['distingu', 'especific', 'dominio', 'negocio', 'tipado'],
        ['catch', 'captur', 'trat'],
        ['nome', 'mensagem', 'legivel', 'legível', 'clara', 'contrato'],
      ],
      answerText: 'Com a exceção de domínio o chamador identifica o caso pelo tipo, sem interpretar mensagem, e pode capturar apenas esse caso com catch (ProdutoNaoEncontradoException) sem engolir outros erros. Além disso, o nome do tipo documenta a regra violada e permite que cada erro receba um tratamento distinto, como devolver 404 na API.',
      explanation: 'As duas vantagens centrais são **leitura/contrato** e **precisão de captura**: o tipo nomeia a falha no vocabulário do negócio (ninguém precisa fazer parsing de `getMessage()`), e o `catch` filtra exatamente esse caso — com `IllegalArgumentException`, qualquer captura engole também argumento nulo e quantidade negativa, tratando dezenas de problemas distintos com uma só reação. Uma terceira vantagem, que você verá no módulo 4, é que cada tipo pode virar um status HTTP diferente.',
    },
    {
      id: 'm3l07e5',
      type: 'code',
      question: 'O que acontece ao tentar compilar este arquivo?',
      code: 'class ExportacaoException extends Exception {\n    ExportacaoException(String mensagem, Throwable causa) {\n        super(mensagem, causa);\n    }\n}\n\npublic class Main {\n    static void exportar() throws ExportacaoException {\n        try {\n            Integer.parseInt("abc");\n        } catch (NumberFormatException e) {\n            throw new ExportacaoException("falha ao exportar", e);\n        }\n    }\n\n    public static void main(String[] args) {\n        exportar();\n    }\n}',
      lang: 'java',
      options: [
        'Compila e imprime falha ao exportar',
        'Erro de compilacao: o main nao trata nem declara ExportacaoException',
        'Erro de compilacao: excecao checked nao pode ser lancada com throw',
        'Erro em tempo de execucao: a NumberFormatException nao foi capturada',
      ],
      answer: 1,
      explanation: '`ExportacaoException` estende `Exception`, logo é **checked**: o `throw` interno é perfeitamente válido (é para isso que serve `throw`), mas o método declara `throws ExportacaoException` e o `main` chama `exportar()` sem `try/catch` e sem `throws` na própria assinatura — o compilador recusa com "unreported exception". A `NumberFormatException` já foi capturada e envolvida com a causa preservada; o problema é exclusivamente a obrigação de tratamento não cumprida no chamador.',
    },
  ],

  challenge: {
    id: 'm3l07c1',
    title: 'Hierarquia de excecoes do estoque',
    fileName: 'Main.java',
    prompt: 'Em Java 21, monte a hierarquia de exceções do sistema de estoque. No arquivo `Main.java`: (1) declare `RegraDeNegocioException extends RuntimeException` com dois construtores, `(String message)` e `(String message, Throwable cause)`, ambos repassando os argumentos para `super`; (2) declare `EstoqueInsuficienteException extends RegraDeNegocioException` com construtor `(String sku, int solicitado, int saldo)` que monte a mensagem no formato `SKU <sku>: solicitado <solicitado>, saldo <saldo>`; (3) declare `ProdutoNaoEncontradoException extends RegraDeNegocioException` com construtor `(String sku)` e mensagem `Produto nao encontrado: <sku>`; (4) crie a classe `ControleEstoque` com um `Map<String, Integer>` interno e os métodos `adicionar(String sku, int quantidade)`, `saldoDe(String sku)` e `darSaida(String sku, int quantidade)` — o último deve lançar `EstoqueInsuficienteException` quando o saldo for menor que a quantidade e remover a chave quando o saldo chegar a zero; (5) no `main`, registre um saldo, execute uma saída válida, tente uma saída acima do saldo capturando a base com `catch (RegraDeNegocioException e)` e imprimindo `e.getMessage()`; (6) acrescente um método `converterQuantidade(String texto)` que captura `NumberFormatException` e relança `RegraDeNegocioException` passando a exceção original como causa.',
    starterCode: `public class Main {
    // 1. class RegraDeNegocioException extends RuntimeException
    //    - construtor (String message) -> super(message)
    //    - construtor (String message, Throwable cause) -> super(message, cause)

    // 2. class EstoqueInsuficienteException extends RegraDeNegocioException
    //    - construtor (String sku, int solicitado, int saldo)
    //    - mensagem: "SKU " + sku + ": solicitado " + solicitado + ", saldo " + saldo

    // 3. class ProdutoNaoEncontradoException extends RegraDeNegocioException
    //    - construtor (String sku)
    //    - mensagem: "Produto nao encontrado: " + sku

    // 4. class ControleEstoque com Map<String, Integer>
    //    - adicionar(String sku, int quantidade)
    //    - saldoDe(String sku)
    //    - darSaida(String sku, int quantidade): lanca EstoqueInsuficienteException
    //      quando saldo < quantidade; remove a chave quando o saldo zera

    public static int converterQuantidade(String texto) {
        // 6. captura NumberFormatException e relanca RegraDeNegocioException
        //    com a excecao original como causa (segundo argumento)
        return 0;
    }

    public static void main(String[] args) {
        // 5. adicionar saldo, fazer uma saida valida,
        //    tentar saida acima do saldo com catch (RegraDeNegocioException e)
        //    imprimindo e.getMessage()
    }
}`,
    criteria: [
      'A classe RegraDeNegocioException estende RuntimeException e declara os dois construtores repassando message e cause para super',
      'EstoqueInsuficienteException e ProdutoNaoEncontradoException herdam de RegraDeNegocioException (não diretamente de RuntimeException) e montam a mensagem a partir dos dados recebidos',
      'O método darSaida lança EstoqueInsuficienteException com sku, quantidade pedida e saldo quando o saldo é menor que a quantidade, e remove a chave do mapa quando o saldo zera',
      'O main executa pelo menos um cenário de falha dentro de try e captura a classe base RegraDeNegocioException, imprimindo e.getMessage() com o diagnóstico do erro',
      'O método converterQuantidade captura NumberFormatException e relança RegraDeNegocioException informando a exceção original como causa no segundo argumento do construtor',
      'O programa não usa Optional, lambdas, streams nem recursos das aulas 8 a 10 do módulo',
    ],
    modelSolution: [
      { t: 'p', text: 'A solução abaixo mantém a separação aprendida na aula: a base carrega os construtores genéricos, as subclasses de domínio montam a mensagem com o dado que falta, e `ControleEstoque` lança no ponto que conhece o saldo. O `catch` da base no `main` demonstra o tratamento polimórfico.' },
      { t: 'code', lang: 'java', caption: 'Main.java', code: `import java.util.HashMap;
import java.util.Map;

class RegraDeNegocioException extends RuntimeException {

    public RegraDeNegocioException(String message) {
        super(message);
    }

    public RegraDeNegocioException(String message, Throwable cause) {
        super(message, cause);
    }
}

class EstoqueInsuficienteException extends RegraDeNegocioException {

    public EstoqueInsuficienteException(String sku, int solicitado, int saldo) {
        super("SKU " + sku + ": solicitado " + solicitado + ", saldo " + saldo);
    }
}

class ProdutoNaoEncontradoException extends RegraDeNegocioException {

    public ProdutoNaoEncontradoException(String sku) {
        super("Produto nao encontrado: " + sku);
    }
}

class ControleEstoque {
    private final Map<String, Integer> porSku = new HashMap<>();

    public void adicionar(String sku, int quantidade) {
        porSku.put(sku, quantidade);
    }

    public int saldoDe(String sku) {
        return porSku.getOrDefault(sku, 0);
    }

    public void darSaida(String sku, int quantidade) {
        int saldo = porSku.getOrDefault(sku, 0);
        if (saldo < quantidade) {
            throw new EstoqueInsuficienteException(sku, quantidade, saldo);
        }
        int restante = saldo - quantidade;
        if (restante == 0) {
            porSku.remove(sku);
        } else {
            porSku.put(sku, restante);
        }
    }
}

public class Main {

    public static int converterQuantidade(String texto) {
        try {
            return Integer.parseInt(texto);
        } catch (NumberFormatException e) {
            throw new RegraDeNegocioException("Quantidade invalida: " + texto, e);
        }
    }

    public static void main(String[] args) {
        ControleEstoque estoque = new ControleEstoque();
        estoque.adicionar("SKU-100", 5);

        estoque.darSaida("SKU-100", 2);
        System.out.println("Saldo apos saida: " + estoque.saldoDe("SKU-100"));

        try {
            estoque.darSaida("SKU-100", 10);
        } catch (RegraDeNegocioException e) {
            System.out.println("Regra violada: " + e.getMessage());
        }

        try {
            converterQuantidade("abc");
        } catch (RegraDeNegocioException e) {
            System.out.println("Quantidade rejeitada: " + e.getMessage());
            System.out.println("Causa original: " + e.getCause());
        }
    }
}` },
      { t: 'p', text: 'A saída esperada é `Saldo apos saida: 3`, seguida de `Regra violada: SKU SKU-100: solicitado 10, saldo 3` e, por fim, `Quantidade rejeitada: Quantidade invalida: abc` com `Causa original: java.lang.NumberFormatException: For input string: "abc"`. Note três decisões: `darSaida` lança no ponto que sabe o saldo (mensagem com diagnóstico completo); o `catch` da **base** no `main` captura `EstoqueInsuficienteException` por polimorfismo; e `converterQuantidade` envolve a falha de formato em `RegraDeNegocioException` repassando `e` como causa, então `getCause()` continua entregando a pilha original — é exatamente o padrão de envolver sem perder a origem.' },
    ],
  },
};
