# Verificador de Factos

Site estático que publica verificações de factos de artigos de imprensa. O nome é provisório e muda-se em `src/config.ts`.

```sh
npm ci
npm run dev      # servidor local
npm test
npm run build    # valida o conteúdo e gera dist/
npm run preview  # serve dist/ como na Cloudflare
```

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
