export default {
  id: 'm7l06',
  moduleId: 'm7',
  number: 6,
  title: 'Variáveis de ambiente e comunicação entre serviços',
  durationMinutes: 36,

  objectives: [
    'Explicar o princípio 12-factor que separa código de configuração e defende o uso de variáveis de ambiente',
    'Mapear variáveis como `SPRING_DATASOURCE_URL` para a propriedade correspondente do Spring (relaxed binding)',
    'Escrever placeholders `${VAR:padrão}` no `application.properties` com valores seguros para desenvolvimento local',
    'Configurar os blocos `environment` e `env_file` de um `compose.yaml`, apoiando-se em um arquivo `.env`',
    'Explicar por que o aplicativo usa o hostname `db` e como entregar o `JWT_SECRET` sem escrevê-lo no código',
  ],

  prerequisites: [
    'Ter concluído a aula "Docker Compose"',
    'Ter concluído a aula "Persistindo a TaskFlow: evoluindo a API para o PostgreSQL"',
    'Ter concluído a aula "Endpoints públicos e privados com estado stateless"',
    'Ter concluído a aula "Boas práticas de segurança em APIs Java"',
    'Ter criado ou editado um arquivo `application.properties` em um projeto Spring Boot',
  ],

  intro: [
    { t: 'p', text: 'A TaskFlow API funciona no seu notebook apontando para `localhost:5432`, mas no container ela precisa apontar para `db:5432`; em produção, outro usuário de banco, outra senha e um segredo JWT totalmente diferente. Se cada um desses valores estiver escrito dentro do código ou do `application.properties`, você terá que **recompilar e reconstruir a imagem para cada ambiente** — e ainda correr o risco de versionar uma senha no Git.' },
    { t: 'p', text: 'A saída é antiga e consagrada: **configuração fica no ambiente, código fica no repositório**. Variáveis de ambiente deixam a mesma imagem funcionar em qualquer lugar: só muda o valor ao redor, nunca o artefato construído. O Spring Boot lê essas variáveis de forma natural, e o Compose é o lugar certo de declará-las para cada serviço.' },
    { t: 'p', text: 'Nesta aula você vai entender o raciocínio por trás desse padrão, ver como o Spring mapeia `SPRING_DATASOURCE_URL` para `spring.datasource.url` (o tal do relaxed binding), usar placeholders com valor padrão no `application.properties`, configurar `environment` e `.env` no Compose, resolver o hostname dos serviços entre si e, por fim, tirar o segredo do JWT do código de vez.' },
    { t: 'note', kind: 'tip', title: 'Como estudar esta aula', text: 'Tenha um projeto Spring Boot aberto no editor e um terminal com Docker. Cada exemplo desta aula é pequeno: vale aplicar no seu `application.properties` e reiniciar a aplicação para ver a configuração mudar sem tocar no código.' },
  ],

  theory: [
    { t: 'h2', text: 'Configuração não é código' },
    { t: 'p', text: 'Em 2011, a plataforma Heroku publicou os **Twelve-Factor App**, um conjunto de princípios para aplicações que rodam em nuvem. O fator III diz o seguinte: **armazene configuração em variáveis de ambiente**. A ideia é simples: código-fonte, negócio e regras ficam no repositório; tudo o que muda entre ambientes — URL do banco, credenciais, portas, segredos — fica fora, injetado em tempo de execução.' },
    { t: 'p', text: 'Para a TaskFlow isso significa que `TaskService`, `JwtService` e `pom.xml` são **idênticos** em qualquer ambiente. O que muda é o entorno: no notebook, a URL aponta para `localhost:5432`; no container, para `db:5432`; em produção, para o endereço do banco gerenciado. A consequência prática é o ditado da engenharia de software: **construa uma vez, execute em qualquer lugar** — se cada ambiente exigisse um build diferente, você teria vários artefatos e nenhuma garantia de que testou o que vai ao ar.' },
    { t: 'p', text: 'Repare que isso se aplica também a segredos. Uma senha escrita no `application.properties` viaja para sempre no histórico do Git: trocá-la depois exige limpar o repositório inteiro. Uma senha em variável de ambiente é rotacionada mudando o valor no lugar onde ela vive — e o repositório continua limpo.' },

    { t: 'h2', text: 'Como o Spring lê variáveis de ambiente' },
    { t: 'p', text: 'O Spring Boot expõe todas as suas propriedades ao ambiente, e o mecanismo que conecta os dois lados se chama **relaxed binding** (vinculação flexível): a propriedade `spring.datasource.url` é aceita como variável `SPRING_DATASOURCE_URL` — pontos viram sublinhados e tudo fica em caixa alta. Uma forma explícita de usar isso é escrever **placeholder** no `application.properties`, com valor padrão após os dois-pontos:' },
    {
      t: 'code',
      lang: 'properties',
      caption: 'application.properties',
      code: `spring.datasource.url=\${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/taskflow}
spring.datasource.username=\${SPRING_DATASOURCE_USERNAME:taskflow}
spring.datasource.password=\${SPRING_DATASOURCE_PASSWORD:taskflow}
jwt.secret=\${JWT_SECRET:segredo-local-somente-para-desenvolvimento}`,
    },
    { t: 'p', text: 'Na primeira linha, o padrão `${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/taskflow}` funciona assim: se a variável `SPRING_DATASOURCE_URL` existir, ela vale; se não existir, cai no valor padrão — que é exatamente a URL local que você usa com `./mvnw spring-boot:run`. As linhas seguintes fazem o mesmo para usuário, senha e para o segredo do JWT na propriedade `jwt.secret`. Note que **mesmo sem placeholder** o Spring faria a troca (relaxed binding é automático); o placeholder torna o padrão explícito e a substituição previsível. No Windows, defina a variável no PowerShell com `$env:SPRING_DATASOURCE_URL = "jdbc:postgresql://outro:5432/taskflow"` e no Linux/macOS com `export SPRING_DATASOURCE_URL=...` antes de rodar a aplicação.' },

    { t: 'h2', text: 'Variáveis de ambiente no Docker' },
    { t: 'p', text: 'No Docker você injeta variáveis de três formas equivalentes: uma a uma com `--env` (ou `-e`) no `docker run`, em bloco com `environment:` no `compose.yaml`, ou em massa com `--env-file` apontando para um arquivo no formato `CHAVE=valor`. Todas escrevem no ambiente do container, e a aplicação lê tudo **na inicialização**:' },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — injetando variáveis em um container',
      code: `docker run -d -e SPRING_PROFILES_ACTIVE=prod -p 8080:8080 taskflow:1.0
docker run -d --env-file .env -p 8080:8080 taskflow:1.0`,
    },
    { t: 'p', text: 'Na linha `docker run -d -e SPRING_PROFILES_ACTIVE=prod ...`, cada `-e NOME=valor` define uma variável; aqui o perfil ativo muda sem tocar na imagem. Na linha seguinte, `--env-file .env` carrega de uma vez todas as linhas do arquivo — mesma coisa que fazer dezenas de flags `-e`. No Compose, os equivalentes são `environment:` e `env_file:`:' },
    {
      t: 'code',
      lang: 'yaml',
      caption: 'compose.yaml (fragmento do serviço app)',
      code: `services:
  app:
    build: .
    env_file:
      - .env
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow
      SPRING_PROFILES_ACTIVE: \${SPRING_PROFILE:-dev}`,
    },
    { t: 'p', text: 'No bloco `env_file:` a lista `- .env` injeta no container todas as linhas daquele arquivo; já o bloco `environment:` define valores diretamente, e **tem precedência** sobre o `env_file` quando a chave se repete. A linha `SPRING_PROFILES_ACTIVE: ${SPRING_PROFILE:-dev}` usa a sintaxe de interpolação do próprio Compose: lê `SPRING_PROFILE` do shell ou do `.env` da pasta e, se não houver, usa `dev`. Perceba a distinção que confunde todo iniciante: `env_file` manda variáveis **para dentro do container**; o arquivo `.env` da pasta é lido **pelo Compose** para substituir `${...}` no YAML.' },
    {
      t: 'code',
      lang: 'properties',
      caption: '.env',
      code: `JWT_SECRET=TroquePorUmSegredoForteComNoMinimo32Caracteres
SPRING_PROFILE=dev
POSTGRES_PASSWORD=taskflow`,
    },
    { t: 'p', text: 'O formato do `.env` é `CHAVE=valor`, **sem espaços** ao redor do sinal de igual e sem aspas (a maioria das ferramentas trata o espaço como parte do valor). Esse arquivo fica na raiz do projeto, é consumido pelo Compose e **nunca deve ir para o Git** — adicione `.env` ao `.gitignore` e versione em seu lugar um `.env.example` com valores de exemplo. Assim, quem clonar o repositório sabe quais variáveis existem sem receber nenhum segredo real.' },

    { t: 'h2', text: 'Comunicação entre serviços: o nome vira endereço' },
    { t: 'p', text: 'As variáveis existem também para que os serviços se encontrem. Como você viu na aula anterior, o Compose cria uma rede padrão em que **o nome do serviço resolve para o IP do container**. Isso tem uma consequência direta na configuração: dentro do container `app`, `localhost` é ele próprio, então a URL do banco precisa usar o hostname `db` — e a porta certa é a 5432 **interna** do container, não a porta mapeada no host.' },
    { t: 'table', headers: ['De onde você fala', 'Host correto para o PostgreSQL', 'Porta usada'], rows: [
      ['Seu notebook (host)', 'localhost', '5432 (a porta publicada em `ports:`)'],
      ['Dentro do container `app`', 'db', '5432 (porta interna do container `db`)'],
      ['Dentro do container `db`', 'localhost', '5432'],
    ] },
    {
      t: 'code',
      lang: 'bash',
      caption: 'Terminal — provando a resolução de nomes da rede',
      code: `docker compose exec app sh -c "getent hosts db"
docker compose exec db pg_isready -U taskflow`,
    },
    { t: 'p', text: 'Na primeira linha, o `getent hosts db` roda **dentro** do container `app` e devolve o IP que o nome `db` resolve na rede do Compose — se ele responder, a aplicação encontra o banco usando exatamente esse hostname na `SPRING_DATASOURCE_URL`. A segunda linha executa `pg_isready` dentro do próprio `db` e confirma que o PostgreSQL está aceitando conexões. Juntas, as duas verificações eliminam as dúvidas de rede antes de você investigar qualquer linha de Java.' },

    { t: 'h2', text: 'Segredos: `JWT_SECRET` fora do código' },
    { t: 'p', text: 'Na aula "Boas práticas de segurança em APIs Java" você viu que o `JwtService` precisa de um segredo forte para assinar e validar tokens. Escrever esse segredo como string dentro da classe é o erro mais caro do módulo: ele vai para o Git, vai para a imagem Docker e, se vazar, qualquer pessoa pode forjar tokens da TaskFlow. A correção é a mesma do banco: **a classe lê a configuração, o ambiente fornece o valor**.' },
    {
      t: 'code',
      lang: 'java',
      caption: 'JwtService.java',
      code: `package com.javacademy.taskflow.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.security.Key;

@Service
public class JwtService {

    @Value("\${jwt.secret}")
    private String secret;

    private Key chave() {
        return Keys.hmacShaKeyFor(secret.getBytes());
    }

    public String gerarToken(String email) {
        return Jwts.builder()
                .subject(email)
                .signWith(chave())
                .compact();
    }
}`,
    },
    { t: 'p', text: 'Olhe a linha `@Value("${jwt.secret}")`: em vez de atribuir um literal, a anotação injeta o valor da propriedade `jwt.secret`, que pode vir do `application.properties` **ou** da variável `JWT_SECRET` (relaxed binding transforma `jwt.secret` em `JWT_SECRET`). O método `chave()` transforma esse valor em chave HMAC, e `gerarToken` assina o token com ela — ou seja, **trocar o segredo é trocar uma variável de ambiente**, não editar código. O `@Value` exige que a propriedade exista: por isso o placeholder com valor padrão da seção anterior evita que a aplicação local quebre quando a variável não está definida.' },
    { t: 'p', text: 'Sintetizando, um segredo pode morar em três lugares: **no Git** (nunca), **em variável de ambiente** (o que esta aula usa e é adequado ao seu portfólio) ou em um **gerenciador de segredos** da nuvem, como AWS Secrets Manager ou HashiCorp Vault (o padrão de empresas, assunto que você encontrará em produção).' },

    { t: 'h2', text: 'Perfis `dev` e `prod`' },
    { t: 'p', text: 'O Spring ainda oferece uma convenção para separar configuração por ambiente: **perfis**. Definindo a propriedade `spring.profiles.active` (ou a variável `SPRING_PROFILES_ACTIVE`), o Boot passa a ler também o arquivo `application-<perfil>.properties`. O uso aqui é leve: em desenvolvimento você quer verbose; em produção, enxuto.' },
    {
      t: 'code',
      lang: 'properties',
      caption: 'application-dev.properties e application-prod.properties',
      code: `# application-dev.properties
logging.level.com.javacademy.taskflow=DEBUG
spring.jpa.show-sql=true

# application-prod.properties
logging.level.root=INFO
spring.jpa.show-sql=false`,
    },
    { t: 'p', text: 'No arquivo de desenvolvimento, a linha `logging.level.com.javacademy.taskflow=DEBUG` deixa os logs do seu pacote detalhados e `spring.jpa.show-sql=true` imprime as consultas SQL — ótimo para acompanhar o JPA do módulo 5. No arquivo de produção, `logging.level.root=INFO` reduz o ruído e `spring.jpa.show-sql=false` esconde as queries. Basta definir `SPRING_PROFILES_ACTIVE=prod` (na variável de ambiente ou no `environment:` do Compose) para trocar de comportamento sem recompilar.' },
    { t: 'note', kind: 'warn', title: 'Variável mudou? Reinicie o processo', text: 'As variáveis de ambiente são lidas na **inicialização** da aplicação e não mudam em execução. Depois de alterar o `.env` ou o bloco `environment:`, rode `docker compose up -d` — o Compose detecta a mudança de configuração, recria o container afetado e a aplicação sobe com os novos valores.' },
  ],

  commonMistakes: [
    { title: 'Escrever `localhost` no `SPRING_DATASOURCE_URL` dentro do container', text: 'Dentro do container `app`, `localhost` aponta para ele mesmo, onde não há PostgreSQL — o resultado é `Connection refused` nos primeiros segundos. O host correto é o **nome do serviço** na rede do Compose: `jdbc:postgresql://db:5432/taskflow`. Use `localhost` apenas quando a aplicação roda fora do container, direto na sua máquina.' },
    { title: 'Usar `${JWT_SECRET}` sem valor padrão e quebrar a subida local', text: 'Se o placeholder não tem parte de padrão (após os dois-pontos) e a variável não existe, o Spring falha no início com "Could not resolve placeholder". Em desenvolvimento, sempre informe o padrão — `${JWT_SECRET:valor-local}` — e deixe a variável obrigatória apenas nos ambientes que importam, como produção.' },
    { title: 'Commitar o `.env` ou o segredo no `application.properties`', text: 'Versionar o arquivo com credenciais faz o segredo viver para sempre no histórico do Git: revogar exige limpar o repositório inteiro, e todo mundo com acesso ao repositório já viu o valor. Mantenha `.env` no `.gitignore`, publique apenas um `.env.example` e leve o valor real por variável de ambiente em cada máquina.' },
    { title: 'Escrever `CHAVE = valor` com espaços no `.env`', text: 'O formato correto é `CHAVE=valor` sem espaços: dependendo da ferramenta, o espaço vira parte do nome ou do valor e a variável simplesmente não é encontrada — o erro aparece muito depois, como propriedade não resolvida. Confira também se não há aspas sobrando nem comentários na mesma linha da chave.' },
    { title: 'Alterar a variável e esperar efeito sem reiniciar', text: 'As variáveis são lidas quando o processo inicia; mudar o `.env` com a aplicação no ar não produz efeito nenhum. Depois de editar, recrie o container com `docker compose up -d` (no host, reinicie o processo com `./mvnw spring-boot:run`). Sem esse passo, você ajusta o valor certo e continua testando o valor antigo.' },
  ],

  bestPractices: [
    { title: 'Versione um `.env.example` e mantenha o `.env` fora do Git', text: 'O exemplo documenta quais variáveis o projeto exige (URL do banco, `JWT_SECRET`, perfil ativo) sem expor valores reais. Quem clona o projeto copia o exemplo para `.env`, preenche e começa a trabalhar — padrão amplamente reconhecido em projetos open source.' },
    { title: 'Use placeholder com padrão para dev e variável obrigatória para produção', text: 'O formato `${VAR:padrao}` mantém `./mvnw spring-boot:run` funcionando sem nenhuma configuração extra, enquanto os ambientes sérios injetam o valor real. É o equilíbrio entre conveniência local e rigor em produção, sem nenhuma linha de código diferente.' },
    { title: 'Aponte o datasource pelo nome do serviço e documente as variáveis', text: 'Em container, `SPRING_DATASOURCE_URL` deve usar `db:5432`; fora dele, `localhost:5432`. Registre essa tabela (e as demais variáveis) no README do projeto: quem não souber da convenção da rede vai repetir o erro de `localhost` na primeira oportunidade.' },
    { title: 'Gere segredos fortes fora do repositório e rotacione-os', text: 'O `JWT_SECRET` deve ter no mínimo 32 caracteres aleatórios, gerados por um gerador de senhas, não inventados na cabeça. Anote quando ele foi criado e troque periodicamente — com o valor em variável de ambiente, a troca é uma mudança de configuração, não uma nova build da imagem.' },
    { title: 'Separe o comportamento por perfil em vez de por código', text: 'Log verboso, SQL visível e detalhes de depuração pertencem ao perfil `dev`; produção fica enxuta. Ao invés de comentar e descomentar linhas (o caminho para commitar lixo), use `application-dev.properties` e `application-prod.properties` ativados por `SPRING_PROFILES_ACTIVE`.' },
  ],

  summary: [
    { t: 'p', text: 'Resumo da aula em um minuto:' },
    { t: 'ul', items: [
      'O princípio 12-factor diz: **configuração em variáveis de ambiente**, código no repositório — assim o mesmo artefato roda em qualquer ambiente.',
      'O **relaxed binding** liga `SPRING_DATASOURCE_URL` à propriedade `spring.datasource.url` (pontos viram `_`, tudo em caixa alta).',
      'No `application.properties`, o placeholder `${VAR:padrão}` usa a variável quando existe e cai no padrão quando não existe.',
      'No Docker, variáveis entram com `-e`/`--env` no `docker run`, com `environment:` ou `env_file:` no Compose e com `--env-file` em massa.',
      'O `.env` (formato `CHAVE=valor`, fora do Git) alimenta o Compose; `env_file` o injeta no container, enquanto `environment:` tem precedência.',
      'Os serviços se comunicam pelo **nome na rede do Compose**: a URL do banco usa `db:5432`, nunca `localhost:5432`.',
      'O `JWT_SECRET` é lido pelo `JwtService` via `@Value` — trocar o segredo é trocar uma variável, não editar código.',
      'Perfis `dev` e `prod` (`SPRING_PROFILES_ACTIVE`) alternam log e detalhes sem recompilar; variáveis só valem após reiniciar o processo.',
    ] },
    { t: 'note', kind: 'tip', title: 'Próximo passo', text: 'Tudo o que você aprendeu nas duas últimas aulas agora converge: na aula seguinte, o Dockerfile multi-stage e o compose.yaml da TaskFlow API com PostgreSQL entram em cena — a stack completa rodando com um único comando.' },
  ],

  exercises: [
    {
      id: 'm7l06e1',
      type: 'mc',
      question: 'Qual variável de ambiente o Spring Boot associa, por relaxed binding, à propriedade `spring.datasource.password`?',
      options: ['DATASOURCE_PASSWORD', 'SPRING_PASSWORD', 'SPRING_DATASOURCE_PASSWORD', 'DB_PASSWORD'],
      answer: 2,
      explanation: 'O relaxed binding transforma a propriedade no padrão esperado: pontos viram sublinhados e tudo vai para caixa alta, logo `spring.datasource.password` corresponde a **`SPRING_DATASOURCE_PASSWORD`**. `DATASOURCE_PASSWORD` perde o prefixo `spring`, que é obrigatório; `SPRING_PASSWORD` ignora o restante do caminho da propriedade; e `DB_PASSWORD` não tem relação com nenhuma convenção de mapeamento do Boot.',
    },
    {
      id: 'm7l06e2',
      type: 'code',
      question: 'O arquivo `.env` na mesma pasta contém a linha `JWT_SECRET=abc123`. Considerando o trecho abaixo, de onde o container `app` recebe a variável `JWT_SECRET`?',
      code: `services:
  app:
    build: .
    env_file:
      - .env
    environment:
      SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow`,
      lang: 'yaml',
      options: [
        'Do bloco `environment` do serviço `app`, que define todas as variáveis do container',
        'Do arquivo `.env`, carregado no container pela chave `env_file`',
        'Do `application.properties`, que embute o valor na imagem durante o build',
        'Do serviço `db`, que compartilha variáveis com o `app` pela rede padrão',
      ],
      answer: 1,
      explanation: 'A chave `env_file: - .env` injeta no container **todas** as linhas daquele arquivo, incluindo `JWT_SECRET`. O bloco `environment:` não a contém, então não é dele que vem (embora ele tivesse precedência se a chave se repetisse). O `application.properties` não recebe valores de ambiente durante o build — variáveis só chegam na execução. E a rede do Compose resolve nomes entre serviços, mas **nunca compartilha variáveis de ambiente**.',
    },
    {
      id: 'm7l06e3',
      type: 'tf',
      question: 'Dentro de um container, `localhost` aponta para o próprio container; por isso a URL JDBC da aplicação deve usar o nome do serviço `db` em vez de `localhost`.',
      answer: true,
      explanation: 'Cada container tem seu próprio loopback: quando o `app` fala em `localhost:5432`, ele procura o Postgres **dentro dele mesmo** e recebe conexão recusada. O Compose coloca os serviços na mesma rede, em que o nome `db` resolve para o IP do container do banco — é esse hostname que deve aparecer em `SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow`. No host, o inverso vale: `localhost:5432` funciona porque a porta está publicada em `ports:`.',
    },
    {
      id: 'm7l06e4',
      type: 'short',
      question: 'Por que o placeholder `${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/taskflow}` no `application.properties` é útil para quem está desenvolvendo na própria máquina?',
      keywords: [
        ['variavel', 'ambiente', 'env'],
        ['padrao', 'default', 'fallback'],
        ['local', 'desenvolvimento', 'dev'],
      ],
      answerText: 'Porque ele usa a variável de ambiente quando ela existe e cai no valor padrão quando não existe, permitindo rodar localmente sem exportar nada e apontar para outro banco apenas definindo a variável.',
      explanation: 'A sintaxe `${VAR:padrão}` cria um fallback: sem `SPRING_DATASOURCE_URL` definida, a aplicação usa a URL local e `./mvnw spring-boot:run` funciona sem passo extra de configuração; definindo a variável (no container ou no terminal), o mesmo arquivo aponta para outro banco. Sem o padrão, a ausência da variável derrubaria a aplicação no início com erro de placeholder não resolvido.',
    },
    {
      id: 'm7l06e5',
      type: 'tf',
      question: 'Um segredo JWT pode ficar como string dentro da classe `JwtService`, desde que o repositório seja privado.',
      answer: false,
      explanation: 'Repositório privado não é garantia de nada: quem tem acesso hoje pode copiar o código, backups e forks escapam do controle, e o valor permanece no histórico do Git mesmo depois de "removido". Além disso, o segredo passaria para a imagem Docker e para qualquer máquina que builds o projeto. O correto é a classe ler `jwt.secret` via `@Value` e o valor chegar por variável de ambiente (`JWT_SECRET`), como nas aulas 6 e 9 de segurança.',
    },
  ],

  challenge: {
    id: 'm7l06c1',
    title: 'application.properties sem segredos',
    fileName: 'application.properties',
    prompt: 'Reescreva o `application.properties` da TaskFlow API para que nenhum valor que muda entre ambientes fique fixo no arquivo. A URL do banco, o usuário, a senha e o segredo do JWT devem ser lidos de variáveis de ambiente por meio de placeholders com valor padrão: em desenvolvimento local, a aplicação precisa continuar apontando para `jdbc:postgresql://localhost:5432/taskflow` com usuário e senha `taskflow` sem nenhuma variável definida; em container, basta definir `SPRING_DATASOURCE_URL` (apontando para `db:5432`) e `JWT_SECRET` para os valores serem sobrescritos. Inclua também `spring.application.name=taskflow` e `server.port=8080`, e comente no próprio arquivo que, em container, o host do banco é o nome do serviço `db`.',
    starterCode: `# Configuracao da TaskFlow API
# Use \${VAR:padrao} para tudo que muda por ambiente

spring.application.name=taskflow

# URL do banco, usuario e senha (padrao local)

# segredo do JWT lido de variavel de ambiente`,
    criteria: [
      'Define `spring.datasource.url` com o placeholder `${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/taskflow}` e valor padrão local',
      'Define `spring.datasource.username` e `spring.datasource.password` com placeholders e padrões `taskflow`',
      'Declara `jwt.secret` com placeholder `${JWT_SECRET:segredo-local}` e um valor padrão apenas de desenvolvimento, sem segredo literal',
      'Mantém `spring.application.name=taskflow` e `server.port=8080` como propriedades fixas',
      'Inclui comentário explicando que, em container, `SPRING_DATASOURCE_URL` deve apontar para `jdbc:postgresql://db:5432/taskflow`',
      'O arquivo não contém nenhuma senha ou segredo real: tudo o que varia passa por variável de ambiente ou padrão de desenvolvimento',
    ],
    modelSolution: [
      { t: 'p', text: 'Abaixo, uma versão de referência. Repare que os quatro valores que mudam entre ambientes usam placeholder com padrão, enquanto o que é fixo do projeto (nome e porta) fica direto — exatamente a separação defendida na aula.' },
      {
        t: 'code',
        lang: 'properties',
        caption: 'application.properties',
        code: `spring.application.name=taskflow
server.port=8080

# Em container o host do banco e o nome do servico: jdbc:postgresql://db:5432/taskflow
spring.datasource.url=\${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5432/taskflow}
spring.datasource.username=\${SPRING_DATASOURCE_USERNAME:taskflow}
spring.datasource.password=\${SPRING_DATASOURCE_PASSWORD:taskflow}

jwt.secret=\${JWT_SECRET:segredo-local-somente-para-desenvolvimento}`,
      },
      { t: 'p', text: 'Com este arquivo, o notebook roda sem nenhuma variável (valem os padrões) e o container funciona definindo só o que difere — como no `environment:` do `compose.yaml`, onde `SPRING_DATASOURCE_URL: jdbc:postgresql://db:5432/taskflow` sobrescreve o padrão local. Note também que nenhuma linha deste arquivo precisa ser alterada para trocar de ambiente: apenas o entorno muda.' },
    ],
  },
}
