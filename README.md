# Verificador de Factos

Um site que compara artigos de imprensa e afirmações públicas com as fontes. Para cada um, mostra o que está certo, o que está errado e o que falta saber.

**[Ver o site](https://verificador-de-factos.lightningspirit.workers.dev)** · **[Comunicar um erro](https://github.com/lightningspirit/verificador-de-factos/issues/new?template=erro.yml)** · **[Como avaliamos](https://verificador-de-factos.lightningspirit.workers.dev/metodo/)**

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

### Encontrou um erro?

[Preencha este formulário](https://github.com/lightningspirit/verificador-de-factos/issues/new?template=erro.yml). Não precisa de saber programar, só de uma conta no GitHub. Indique:

- o link da verificação;
- a frase ou o valor errado;
- uma fonte que mostre o erro.

Confirmamos o erro nas fontes antes de corrigir. A correção fica registada na página. O pedido é público: não inclua dados pessoais.

### Quer propor uma verificação?

1. Faça uma cópia (*fork*) do repositório e crie um ramo.
2. Crie um ficheiro em `src/content/verificacoes/`. Use um dos que já existem como modelo.
3. Siga as regras de [CLAUDE.md](CLAUDE.md). Servem para pessoas e para modelos de IA. O ficheiro tem de indicar o modelo que fez a verificação.
4. Corra `npm test` e `npm run build`.
5. Abra um pull request em rascunho, com uma só verificação. Na descrição, junte a secção «Dúvidas em aberto». Quando estiver pronta, tire-o de rascunho.

Não copie o texto do artigo: use o link e citações curtas.

### Quer melhorar o site?

Abra um pull request pequeno, com uma só mudança, e explique o problema que resolve. As regras de design também estão em [CLAUDE.md](CLAUDE.md).

As propostas de outras pessoas nunca são publicadas automaticamente: o responsável pelo projeto decide se as aceita.

## Correr o site no seu computador

Precisa do [Node.js](https://nodejs.org/) 22.23.4 ou mais recente.

```sh
npm ci           # instala as dependências
npm run dev      # abre o site em modo de desenvolvimento
npm test         # corre os testes
npm run build    # valida as verificações e gera o site em dist/
npm run preview  # mostra o site gerado
```

A pesquisa só funciona com `npm run build` seguido de `npm run preview`.

| Pasta ou ficheiro | Conteúdo |
| --- | --- |
| `src/content/verificacoes/` | As verificações, um ficheiro YAML por cada uma |
| `src/lib/esquema.ts` | O formato desses ficheiros |
| `src/lib/indice.ts` | O cálculo do índice |
| `src/pages/` | As páginas do site |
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

O site pede aos motores de busca que não o indexem. No lançamento, mude `indexar` para `true` em `src/config.ts`.

</details>

## Licenças

- Código: [MIT](LICENSE).
- Textos das verificações e da página Método: [CC BY 4.0](LICENCA-CONTEUDO.md). Pode usá-los se indicar a origem.
- Os ícones dos jornais, os títulos e as citações pertencem aos seus titulares e ficam de fora.
