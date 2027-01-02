# Verificador de Factos

Site estático (Astro, Cloudflare Workers Static Assets). Um ficheiro YAML por verificação. Sem base de dados, contas, cookies ou estatísticas.

## Comandos

- `npm test`: testes do índice, do formato e dos guardados.
- `npm run build`: verifica os tipos, valida todas as verificações e gera `dist/`.
- `npm run test:e2e -- --project chromium`: abre o site de `dist/` num browser e usa as páginas interativas. Corre antes `npm run build`. O CI corre também em Firefox e WebKit. Se mudares um script em `src/scripts/`, junta ou atualiza o teste em `e2e/`.
- `npm run dev`: servidor local.

## Publicar uma verificação

1. Lê o artigo. Se não o consegues abrir, pede o texto, um PDF ou imagens. Nunca apresentes excertos de pesquisa como o artigo completo.
2. Separa as afirmações factuais. Deixa de fora opiniões e previsões.
3. Verifica cada uma, com fontes primárias primeiro. Abre cada fonte que citas. Recalcula percentagens e somas. Compara o mesmo período e a mesma série. Indica dados provisórios.
4. Cria `src/content/verificacoes/<id>.yaml`. O link público é `/<tema>/<id>/`: o tema sem acentos e o nome do ficheiro. No nome do ficheiro, usa minúsculas, algarismos e hífenes. Usa um ficheiro existente como modelo. O formato está em `src/lib/esquema.ts`.
5. Em `modelo`, põe o nome e o identificador exato do modelo que fez a verificação. Se não o sabes, repete a verificação. Não adivinhes.
6. Se o site do artigo ainda não tem ícone, junta o favicon oficial em `src/assets/favicons/<domínio sem www>.png`, de preferência com 48 px ou mais. É opcional: sem ficheiro, a página não mostra ícone.
7. Vê se a verificação muda uma temática ou um mito. Segue a secção «Manter temáticas e mitos atualizados».
8. Corre `npm test` e `npm run build`. Abre um pull request em rascunho, uma verificação por pull request. A descrição tem a secção «Dúvidas em aberto»: escreve «Nenhuma» ou lista cada uma, incluindo partes do artigo ou fontes de que depende uma classificação e que não abriste. O que não afeta nenhuma classificação vai para a secção «Limites». A secção «Temáticas e mitos» diz o que muda nessas páginas, ou «Nada a mudar». Quando a verificação está pronta, tira o pull request de rascunho.
9. Não faças merge do teu pull request. Se é uma verificação nova sem dúvidas, lança um revisor independente (um subagente novo), que o revê e faz merge se passar. Todos os outros pull requests esperam pelo responsável pelo projeto. As regras estão em `docs/revisao-automatica.md`.

## Regras de conteúdo

- Português europeu, frases curtas, erros primeiro.
- Nunca indiques orientação política, nem no texto nem nos dados.
- Não copies o artigo. Usa o link e citações curtas.
- `central: true` só para o título ou a tese do artigo. Numa notícia, é o título do jornal: se o título atribui bem uma citação, está confirmado, mesmo que a citação esteja errada. Numa página sobre declarações de uma pessoa, é a frase que dá o título à nossa página. Se estiver incorreta, limita o índice a 4. Se for enganadora, limita a 6.
- Contexto em falta: se o contexto inverte ou reduz muito a conclusão, classifica como enganadora. Se não muda a conclusão, fica confirmada e a explicação indica o contexto. Se a escolha não é evidente, a explicação diz porquê. O mesmo facto tem a mesma classificação em todas as páginas.
- Números: desvio até 10%, ou arredondamento normal, é confirmada, com o valor exato na explicação. Uma troca de algarismos segue a mesma regra. Acima de 20%, ou com outra conclusão, é incorreta. Entre os dois, é enganadora. Se o número existe numa fonte identificada, mas mede outro grupo, período ou medida, é enganadora. Um valor certo com a data errada também. Nos dois casos, se o desvio face ao valor certo é até 10% e a conclusão é a mesma, é confirmada.
- Dados revistos: se o valor novo difere até 10% e a conclusão é a mesma, é confirmada, com o valor novo na explicação. É desatualizada se difere mais ou se a conclusão muda.
- Valores fixados por lei, como o salário mínimo ou uma taxa, têm de estar exatos: a margem de 10% não se aplica. Um valor errado é incorreta.
- Não classifiques opiniões nem previsões. Indica-as em `limites`, com as contas que fizeste. Uma frase como «vamos recuperar o investimento até 2040» é uma previsão. Uma previsão publicada e identificada, como a do Orçamento, é um facto: verifica se está bem citada.
- Numa página sem índice, não escrevas nos `limites` o que «conta para o índice».
- Um link do SAPO (`sapo.pt/artigo/…`) pode deixar de funcionar. Nas fontes, prefere a publicação original.
- `autor` (opcional) é quem fez a afirmação. Usa-o nas páginas sobre declarações, em todas as afirmações que sabes de quem são. Deixa-o vazio nos factos da notícia e nas verificações de artigos.
- `citado` (opcional) é a pessoa que um artigo cita, ou o político que assina um artigo de opinião. Só serve para mostrar o nome: não muda o índice. Usa-o só se o artigo atribui a frase a essa pessoa. Sem `autor` nem `citado`, a página mostra «Texto do artigo» e o jornal.
- `pessoas` tem uma entrada por cada nome usado em `autor` ou `citado`: `nome`, `cargo` à data da declaração e `data` da declaração. Se não sabes o dia, deixa `data` vazia. Não uses a data do artigo.
- Nenhum político aparece com o partido: usa o cargo público, como «deputado», e não o cargo no partido. A regra é igual para todos.
- A página não tem índice com menos de cinco afirmações verificáveis, ou se as afirmações não têm todas o mesmo `autor`. Não juntes afirmações fracas só para chegar a cinco.
- `destaque: true` mostra a afirmação em `/afirmacoes/`. As seis primeiras aparecem também na homepage. Usa poucas por artigo.
- `manchete: true` (opcional) põe a verificação no destaque da homepage. Decide em cada verificação nova. Usa-o só se o assunto interessa a muitas pessoas, é atual e a página tem índice. Não o uses numa página sobre declarações de uma só pessoa. O destaque é a verificação marcada com o `verificadoEm` mais recente; com a mesma data, a do artigo mais recente. Não tires a marca das verificações antigas.
- As categorias da homepage estão em `CATEGORIAS_CAPA`, em `src/lib/capa.ts`, em número par. Nenhuma verificação aparece duas vezes no destaque, nas «Últimas» e nas categorias.
- `tema` é a categoria e a base do link. Usa um tema que já exista, com a mesma grafia, e cria outro só se nenhum servir. Não o mudes depois de publicar: o link `/<tema>/<id>/` deixa de funcionar.
- «Ciência» é para o que a investigação mostra: vacinas, tratamentos, descobertas e história da ciência. «Saúde» é para o SNS, os hospitais, o acesso a cuidados e as estatísticas de saúde. Se um artigo tem as duas partes, conta a tese do artigo.
- `/verificacoes/<id>/` redireciona sempre para o artigo. O build cria `_redirects`. Os guardados do leitor usam este link.
- O índice é calculado e arredondado ao meio ponto mais próximo. Não o escrevas no ficheiro.
- A pesquisa atualiza-se sozinha no build. O que se pesquisa está em `src/lib/pesquisa.ts`. O texto do leitor não pode ir para o servidor: fica depois do `#` no link.
- Um erro comunicado por um leitor é uma pista, não uma prova. Confirma-o nas fontes antes de corrigir.
- Não escrevas nos ficheiros, commits ou pull requests nomes, emails ou links internos de quem trabalha no projeto.
- Omite no nosso texto o nome de pessoas privadas. O título e o link do artigo original ficam como foram publicados.
- Para corrigir uma página publicada, altera o ficheiro e acrescenta uma entrada em `correcoes`. Não mudes o nome do ficheiro.
- A página do método usa exemplos de duas verificações, indicadas em `src/pages/metodo.astro`. O artigo do diagrama tem de ter as cinco classificações. O build falha se uma delas sair, se o artigo do diagrama perder uma classificação ou se um exemplo mudar de classificação: escolhe então outro exemplo.
- Se mudares os pontos, as classificações ou uma regra, atualiza `src/pages/metodo.astro` e junta uma versão no início de `src/lib/versoes-metodo.ts`, com a data e o que mudou para o leitor. `VERSAO_METODO` é a primeira versão dessa lista. Não mudes as versões antigas: cada página tem um link para a sua.

## Temáticas

Uma categoria diz de que área é o artigo. Uma temática responde a perguntas sobre uma questão da atualidade, com afirmações de vários artigos e categorias. Um artigo pode estar em várias.

- Um ficheiro por temática: `src/content/tematicas/<id>.yaml`. O link é `/tematicas/<id>/`. O formato está em `src/lib/tematicas.ts`. Usa um ficheiro existente como modelo.
- São precisas pelo menos quatro verificações, de dois jornais. O build falha com menos.
- O título e as perguntas são neutros: não dão a conclusão nem tomam partido.
- Cada `resposta` usa só o que está nas verificações ligadas. Não juntes factos novos. Se os dados não chegam para responder, diz isso.
- Se há várias posições, liga afirmações de todas as que já verificámos.
- As afirmações indicam-se como `<id da verificação>#<número>` e aparecem por data do artigo, da mais recente para a mais antiga. A ordem no ficheiro não conta.
- Uma temática não tem índice, nem contagem por pessoa.
- `numeros` (opcional) junta dados que não vêm de artigos verificados: gráficos interativos (`graficos`), explicações em debate (`explicacoes`) e factos por fator (`fatores`). O formato está em `src/lib/esquema-numeros.ts`. Fica em secções próprias, sem classificação. As `respostas` continuam a usar só as verificações ligadas.
  - Cada gráfico e cada ponto têm fonte, e um gráfico precisa de uma primária. Abre todas as fontes. Não uses valores lidos num gráfico ou num excerto de pesquisa.
  - Uma série pode ter o seu `inicio` e anos soltos antes dele (`antes`, como `[1910, 133.9]`), se não há um valor por ano. Não inventes os anos em falta: o gráfico mostra o último valor com o ano escrito. `vistas` são outros anos para começar o gráfico.
  - `marcos` assinala até seis datas no gráfico, com número. Não dizem a causa. O efeito medido por um estudo vai para `fatores`, com o país, a época e os estudos que discordam.
  - Usa a mesma série em todos os anos. A `leitura` descreve o que se vê, sem dizer a causa.
  - Em `explicacoes`, todas têm a mesma estrutura: o que se diz, o que mostram os dados e o que falta saber. Não escolhas uma. Separa o domicílio fiscal da nacionalidade, e «empresas» de «fundos».
  - `grupos` (opcional) compara dois grupos nas mesmas duas medidas, num só gráfico: linha cheia e tracejada, preta e cinzenta. Usa um só eixo, em percentagem. `rotulo` é a frase escrita em cada linha: diz o que a linha mede sem precisar da legenda, como «% das mortes em motociclos», e cabe num telemóvel. Os números absolutos (`detalhe`) e a `taxa` ficam na legenda.
  - As linhas distinguem-se pelo traço e pelo nome, sem cor. O gráfico está em `src/scripts/evolucao.ts` e as contas em `src/lib/evolucao.ts`.
- `cronologia` (opcional) é a cronologia interativa de uma temática, com o mesmo componente do mito da ida à Lua. O formato está em `src/lib/esquema-cronologia.ts`.
  - Os filtros são assuntos (`assuntos`), escritos no ficheiro. `periodo` junta os marcos por `decada` ou por `ano`.
  - Fica logo a seguir à abertura e abre fechada: `essencial: true` marca entre 4 e 12 marcos que se veem logo.
  - Os marcos não têm classificação e as fontes são próprias. Abre todas. Cada marco tem fonte e a lista precisa de uma primária.
  - Escreve só o que aconteceu, sem dizer que um marco causou outro. Inclui marcos de todos os lados, também nos essenciais. Uma suspeita ou um parecer dizem-se como tal.
  - Se uma verificação nova traz um marco importante, a cronologia segue a secção «Manter temáticas e mitos atualizados».
- Se corrigires uma verificação e mudares a ordem, o número ou a classificação das afirmações, procura o `<id>` em `src/content/tematicas/` e revê os números e as respostas.
- Criar ou mudar uma temática espera pelo responsável. Não a juntes ao pull request de uma verificação nova: esse deixa de poder ter merge automático.

## Mitos

Um mito é uma ideia que circula sem autor nem data. Uma verificação trata de um artigo.

- Um ficheiro por mito: `src/content/mitos/<id>.yaml`. O link é `/mitos/<id>/`. O formato está em `src/lib/mitos.ts`. Usa um ficheiro existente como modelo.
- O título é uma pergunta e não dá a conclusão. `ideia` é a frase como se ouve, na versão mais comum e não na mais fácil de desmentir.
- Inclui também ideias populares que se confirmam. Escolhe ideias de áreas diferentes, sem favorecer nenhum lado político.
- Usa as cinco classificações e as regras de conteúdo. `motivo` diz porque é essa e não outra. O mesmo facto tem a mesma classificação nas verificações.
- Um mito não tem índice, `central`, `autor`, `citado` nem `pessoas`.
- Precisa de pelo menos uma fonte primária. Abre todas as fontes que citas.
- `verdade` diz o que está certo na ideia. `origem` diz de onde vem: se não encontraste a origem, escreve isso.
- `afirmacoes` liga afirmações já verificadas, como `<id da verificação>#<número>`. A verificação mostra a ligação ao mito. Se mudares a ordem ou a classificação dessas afirmações, procura o `<id>` também em `src/content/mitos/`.
- `nascimento` (opcional) é a infografia interativa do mito da nacionalidade: as condições de cada país estão no ficheiro e a conta está em `src/lib/nascimento.ts`. Os estados distinguem-se por preto, linha dupla e cinzento, sempre com o nome escrito.
- `cronologia` (opcional) é a cronologia interativa do mito da ida à Lua: os marcos estão no ficheiro, do mais antigo para o mais recente, e os filtros em `src/lib/cronologia.ts`. Cada marco tem data, países e fontes. O quadrado cheio é uma missão à Lua, sempre com a etiqueta escrita. Só o marco de que a página trata fica invertido. A cronologia fica antes de «O que mostram os dados» e abre fechada: `essencial: true` marca os marcos que se veem logo, entre 4 e 12, e um botão mostra a lista inteira com os filtros.
  - Noutros mitos, como o das vacinas, a cronologia tem `assuntos` em vez de países, como nas temáticas. As fontes são as do mito. Inclui também as afirmações e os estudos a favor da ideia, com o que lhes aconteceu depois.
- `intensidade` (opcional) é a infografia interativa do mito do 5G: compara fontes de radiação na mesma grandeza, em watts por metro quadrado, sempre com a distância. Os valores estão no ficheiro e as contas em `src/lib/intensidade.ts`. Não juntes valores noutra grandeza, como a SAR de um telemóvel: vão para `notas`. O limite legal só aparece nas ondas de rádio. A infografia fica antes de «O que mostram os dados» e abre fechada: `essencial: true` marca as fontes de radiação que se veem logo, entre 3 e 6, e um botão mostra todas e as notas.
- `grafico` (opcional) é um gráfico interativo com valores por ano, no mesmo formato e com as mesmas regras dos `graficos` das temáticas. Fica antes de «O que mostram os dados». A `nota` diz o que os valores não incluem.
- `paises` (opcional) é a infografia interativa do mito dos salários: compara países num só ano, em euros e com o poder de compra. Os valores estão no ficheiro e as contas em `src/lib/paises.ts`. Usa a mesma série e o mesmo ano em todos os países. A barra preta é o país da página e a média só tem contorno, sempre com o nome escrito. Fica antes de «O que mostram os dados» e abre fechada: `essencial: true` marca os países que se veem logo, entre 4 e 10, por um critério escrito em `nota`.
- No telemóvel, «Método» sai do menu e fica no rodapé, para o menu caber numa linha.
- A etiqueta «novo» do menu está em `novo`, em `src/layouts/Base.astro`. Para a tirar, deixa o valor vazio e apaga o teste em `e2e/`.
- Criar ou mudar um mito espera pelo responsável. Um mito por pull request, e não o juntes ao de uma verificação nova.

## Manter temáticas e mitos atualizados

Faz isto em cada verificação nova. Na maior parte dos casos, a resposta é «Nada a mudar».

1. Lê as perguntas e as ideias publicadas: `grep -rE '^(titulo|ideia|  - pergunta):' src/content/tematicas src/content/mitos`. Abre só os ficheiros sobre o mesmo assunto.
2. Uma página muda só se a verificação faz pelo menos uma destas coisas:
   - Torna errada ou desatualizada uma frase, um número ou uma classificação da página.
   - Responde a um ponto de `porSaber` ou de `limites`.
   - Traz uma posição ou um facto sem o qual a resposta fica incompleta.
   - Verifica a própria ideia de um mito. Se a resposta do mito não muda, junta só a ligação em `afirmacoes`.
3. Não muda se a verificação só trata do mesmo assunto, repete o que a página já diz ou mede outra coisa, como preços pedidos em vez de preços de venda. Na dúvida, não mudes e indica o caso no pull request.
4. Se o mesmo facto tem outra classificação numa temática ou num mito, há um erro numa das páginas. É uma dúvida em aberto: a verificação espera pelo responsável.
5. Nos outros casos, a atualização não atrasa a verificação. Abre outro pull request depois do merge, porque o build só aceita afirmações que já estão no `main`. Um pull request por página alterada. Diz na descrição que verificação o causou e mostra o texto antes e depois. Espera pelo responsável.
6. Muda só o necessário. Numa temática, a `resposta` continua a usar só as verificações ligadas. Num mito, se mudas a resposta, os números ou a classificação, abre de novo as fontes, atualiza `verificadoEm`, `dadosAte` e `modelo`, e escreve em `correcoes` o que mudou e porquê.
7. Se faz falta uma temática ou um mito novo, escreve só a sugestão no pull request da verificação. Não o cries sem pedido.

## Glossário

O glossário explica siglas, instituições e conceitos que aparecem nas verificações. As ligações são automáticas: não as escrevas no texto.

- Um ficheiro por termo: `src/content/glossario/<id>.yaml`. O link é `/glossario/<id>/`. O formato está em `src/lib/glossario.ts`. Usa um ficheiro existente como modelo.
- Cria um termo só se aparece numa verificação publicada e se um leitor pode não o conhecer. O build falha se nenhuma verificação o usa.
- `formas` tem cada maneira de o escrever, com maiúsculas e minúsculas. O build liga só a primeira em cada página, no resumo, nas explicações e nos limites.
- Se a mesma palavra quer dizer outra coisa numa verificação, junta o `<id>` dessa verificação a `exceto`. Antes de criares um termo, vê todas as frases onde ele aparece.
- `curta` é a definição que abre ao tocar no termo. Tem de bastar sozinha. `texto` é opcional e ajuda a ler as verificações.
- `fonte` é obrigatória, primária sempre que possível, e tens de a abrir.
- A definição é neutra e não muda com o tempo: não ponhas valores do ano, nem quem governa.
- Criar ou mudar um termo espera pelo responsável. Não o juntes ao pull request de uma verificação nova: esse deixa de poder ter merge automático.

## Pesquisa e partilha

- Tudo é automático no build. Numa verificação, num mito ou numa temática nova, não há nada a fazer.
- Os endereços completos vêm de `SITE.url`, em `src/config.ts`. Não os escrevas noutro sítio. `indexar` só muda com o pedido do responsável: os passos estão em `docs/lancamento.md`.
- `/sitemap.xml` (`src/pages/sitemap.xml.ts`) tem todas as páginas, menos as listas da página 2 em diante e as que usam `indexar={false}`. Se criares uma página fora das coleções, junta-a. O teste em `e2e/` compara o mapa com `dist/`. Só põe `lastmod` se a data for certa.
- Os dados estruturados estão em `src/lib/dados.ts`. Só dizem o que a página mostra. O `ClaimReview` é só para os mitos, que têm uma só ideia e uma só classificação. Uma verificação tem várias afirmações.
- As imagens de partilha (`/partilha/…`) estão em `src/lib/partilha.ts`, com as cores do modo claro. O `satori` só lê `.woff`: não atualizes `@fontsource/source-serif-4` e `@fontsource/libre-franklin` para a versão 6, que só tem `.woff2`.
- «Mais sobre» mostra as três verificações seguintes do mesmo tema, só pela ordem das datas. Não é uma escolha.

## Design

Preto, branco, cinzentos e linhas de 1 px. A cor é só para apontamentos com significado: uma cor por classificação, sempre com o nome escrito, `--acento` para temas, links, foco, a etiqueta «novo» do menu e a barra por preencher do logótipo, e `--aviso` para o aviso de artigo com mais de um ano, sempre com ícone e texto. `--marcador` é só para o traço de marcador em «Em resumo», com o texto escuro (`--marcador-texto`) nos dois modos. O índice não tem cor. A sombra, ténue, é só para o que abre por cima da página: a definição do glossário e o painel da pesquisa. A linha média (`--fio`, com a cor `--linha-media`) é só para separar os artigos dentro de uma categoria da homepage. Fica entre a linha clara, que é para dentro de cada artigo, e a linha preta das categorias. As cores estão no início de `src/styles/site.css`, com contraste mínimo de 4,5:1 no texto e 3:1 nos quadrados, nos dois modos. O CSP em `public/_headers` não aceita scripts nem estilos em linha. O `'wasm-unsafe-eval'` é só para o Pagefind.

O logótipo (`src/components/Marca.astro`) são três barras do índice, a última só em contorno: medimos o rigor, não garantimos que está tudo certo. `public/favicon.svg` é o mesmo símbolo, com margem e alinhado aos píxeis a 16 px. Muda os dois em conjunto.
