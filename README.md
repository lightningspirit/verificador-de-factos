# Verificador de Factos

Um site que compara artigos de imprensa e afirmações públicas com as fontes. Para cada um, mostra o que está certo, o que está errado e o que falta saber.

**[Ver o site](https://verificador-de-factos.lightningspirit.workers.dev)** · **[Sugerir um artigo](https://github.com/lightningspirit/verificador-de-factos/issues/new?template=artigo.yml)** · **[Comunicar um erro](https://github.com/lightningspirit/verificador-de-factos/issues/new?template=erro.yml)** · **[Como avaliamos](https://verificador-de-factos.lightningspirit.workers.dev/metodo/)**

## Como funciona

1. Um modelo de IA lê o artigo e separa as afirmações que se podem verificar. As opiniões e as previsões ficam de fora.
2. Compara cada afirmação com as fontes. As fontes oficiais, como o INE, uma lei ou o relatório original, vêm primeiro.
3. Dá uma classificação a cada afirmação e explica porquê, com links para as fontes.
4. Uma segunda revisão, feita por outra sessão de IA, volta a abrir o artigo e as fontes. Se não houver dúvidas, a verificação é publicada. Se houver, decide o responsável pelo projeto. As regras estão em [Revisão e merge automáticos](docs/revisao-automatica.md).

A IA pode errar. Por isso, cada página mostra as fontes, o modelo usado e as correções feitas.

| Classificação | O que significa |
| --- | --- |
| Confirmada | As fontes dizem o mesmo. |
| Desatualizada | Já esteve certa, mas há dados mais recentes. |
| Enganadora | O número ou o facto existe, mas a forma como é apresentado induz em erro. |
| Incorreta | As fontes dizem outra coisa. |
| Não verificável | Não há fontes suficientes para decidir. |

Algumas páginas têm um índice de rigor, de 0 a 9, calculado a partir das classificações. O site não indica a orientação política de ninguém. Também não tem contas, cookies nem estatísticas de visitas.

## Como contribuir

Há duas formas. Para a primeira, não precisa de saber programar, só de uma conta no GitHub.

### 1. Enviar um artigo ou um erro

Preencha um formulário no GitHub:

- **[Sugerir um artigo](https://github.com/lightningspirit/verificador-de-factos/issues/new?template=artigo.yml):** indique o link e o que lhe parece errado ou duvidoso. Se já comparou o artigo com as fontes, junte o que encontrou.
- **[Comunicar um erro](https://github.com/lightningspirit/verificador-de-factos/issues/new?template=erro.yml):** indique o link da verificação, a frase ou o valor errado e uma fonte que mostre o erro.

Um modelo de IA avalia cada artigo sugerido e decide se há factos para verificar. Nem todas as sugestões dão uma verificação. O que nos envia é uma pista: confirmamos tudo nas fontes antes de publicar ou corrigir.

Os pedidos são públicos. Não inclua dados pessoais nem copie o texto do artigo.

### 2. Corrigir ou melhorar o site

1. Faça uma cópia (*fork*) do repositório e crie um ramo.
2. Faça uma só mudança. As regras de conteúdo e de design estão em [CLAUDE.md](CLAUDE.md).
3. Corra `npm test` e `npm run build`.
4. Abra um pull request e explique o problema que resolve.

As propostas de outras pessoas nunca são publicadas automaticamente: o responsável pelo projeto decide se as aceita.

## Correr o site no seu computador

Precisa do [Node.js](https://nodejs.org/) 22.23.4 ou mais recente.

```sh
npm ci           # instala as dependências
npm run dev      # abre o site em modo de desenvolvimento
npm test         # corre os testes
npm run build    # valida as verificações e gera o site em dist/
npm run preview  # mostra o site gerado
npm run test:e2e # testa o site gerado em três browsers (antes: npx playwright install)
```

A pesquisa só funciona com `npm run build` seguido de `npm run preview`.

| Pasta ou ficheiro | Conteúdo |
| --- | --- |
| `src/content/verificacoes/` | As verificações, um ficheiro YAML por cada uma |
| `src/content/tematicas/` | As temáticas, que juntam afirmações já verificadas por pergunta |
| `src/content/mitos/` | Os mitos: ideias que circulam sem autor nem data |
| `src/lib/esquema.ts`, `src/lib/tematicas.ts` e `src/lib/mitos.ts` | O formato desses ficheiros |
| `src/lib/indice.ts` | O cálculo do índice |
| `src/pages/` | As páginas do site |
| `src/lib/dados.ts` e `src/lib/partilha.ts` | Os dados estruturados e as imagens de partilha |
| `src/config.ts` | O nome, o endereço e o link para comunicar erros |

O site é feito com [Astro](https://astro.build/) e a pesquisa com [Pagefind](https://pagefind.app/).

<details>
<summary>Publicação na Cloudflare (para quem mantém o projeto)</summary>

Em **Workers & Pages**, crie uma aplicação a partir do repositório:

- Nome do Worker: `verificador-de-factos` (tem de ser igual ao `name` em `wrangler.jsonc`)
- Comando de build: `npm run build`
- Comando de deploy: `npx wrangler deploy`
- Comando para os outros ramos: `npx wrangler versions upload`, que cria o link de pré-visualização

O repositório não precisa de segredos.

O site pede aos motores de busca que não o indexem. Os passos do lançamento estão em [docs/lancamento.md](docs/lancamento.md).

</details>

## Licenças

- Código: [MIT](LICENSE).
- Textos das verificações e da página Método: [CC BY 4.0](LICENCA-CONTEUDO.md). Pode usá-los se indicar a origem.
- Os ícones dos jornais, os títulos e as citações pertencem aos seus titulares e ficam de fora.
