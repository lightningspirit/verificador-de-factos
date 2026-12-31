# Verificador de Factos

Site estático que publica verificações de factos de artigos de imprensa. O nome é provisório e muda-se em `src/config.ts`.

Um modelo de IA compara as afirmações de cada artigo com as fontes. Uma pessoa aprova a página antes da publicação. Cada verificação é um ficheiro em `src/content/verificacoes/`, com as fontes, o modelo usado e as correções. O cálculo do índice está em `src/lib/indice.ts` e a explicação na página Método.

## Comunicar um erro

Abra uma issue com o modelo «Comunicar um erro». Indique o link da verificação e uma fonte. As issues são públicas: não inclua dados pessoais. Se o erro se confirmar, a página é corrigida e a correção fica registada nela.

## Desenvolvimento

```sh
npm ci
npm run dev      # servidor local
npm test
npm run build    # valida o conteúdo e gera dist/
npm run preview  # serve dist/ como na Cloudflare
```

A pesquisa usa o [Pagefind](https://pagefind.app/), que cria o índice no fim do build. Para a experimentar, use `npm run build` e `npm run preview`: com `npm run dev` não funciona.

As regras para acrescentar uma verificação estão em [CLAUDE.md](CLAUDE.md).

## Ligar à Cloudflare

Em **Workers & Pages**, crie uma aplicação a partir deste repositório:

- Nome do Worker: `verificador-de-factos` (tem de ser igual ao `name` em `wrangler.jsonc`)
- Comando de build: `npm run build`
- Comando de deploy: `npx wrangler deploy`
- Comando para os outros ramos: `npx wrangler versions upload`, que cria o link de pré-visualização

O repositório não precisa de segredos.

## Motores de busca

O site pede aos motores de busca que não o indexem. No lançamento, mude `indexar` para `true` em `src/config.ts`. Isto não torna o site privado: quem tem o link consegue abri-lo.

## Contacto para erros

O site só mostra o link para comunicar erros quando `contacto` estiver preenchido em `src/config.ts`. Preencha-o quando o repositório for público.

## Licenças

- Código: [MIT](LICENSE).
- Textos das verificações e da página Método: [CC BY 4.0](LICENCA-CONTEUDO.md).
- Os ícones dos jornais, os títulos e as citações pertencem aos seus titulares e ficam de fora.
