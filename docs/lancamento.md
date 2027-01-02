# Lançamento e motores de busca

O site já tem mapa (`/sitemap.xml`), `robots.txt`, dados estruturados e imagens de partilha. Ainda pede aos motores de busca que não o indexem. Siga esta ordem.

## 1. Ligar o domínio

1. Na Cloudflare, junte o domínio ao Worker, em **Settings > Domains & Routes**.
2. Em `src/config.ts`, mude `url` para o endereço novo. O mapa, os links canónicos, o RSS, os dados estruturados e as imagens mudam com ele.
3. Mude também os links do `README.md`.
4. Veja na Cloudflare, em **Security > Settings**, as regras para robôs de IA. Para o site poder ser citado por assistentes de IA, a pesquisa e os agentes têm de estar permitidos. O treino de modelos é uma escolha à parte. Atenção: a Cloudflare avisa que bloquear o treino pode bloquear robôs com várias funções, como o Googlebot e o Bingbot.
5. Confirme que `/robots.txt` no domínio novo é o do site, sem regras `Disallow` juntas pela Cloudflare.

## 2. Abrir a indexação

Em `src/config.ts`, mude `indexar` para `true`. Isto tira o pedido `noindex` das páginas e dos cabeçalhos. A pesquisa, os guardados e a página de erro continuam fora.

## 3. Google Search Console

1. Abra <https://search.google.com/search-console> e junte uma propriedade do tipo **Domínio**.
2. A Google dá um registo TXT. Crie-o no DNS da Cloudflare e carregue em **Verificar**.
3. Em **Sitemaps**, envie o endereço completo de `/sitemap.xml`.
4. Em **Inspeção de URL**, teste a homepage, uma verificação e um mito. Peça a indexação da homepage.
5. Depois de alguns dias, veja o relatório **Páginas**.

## 4. Bing Webmaster Tools

1. Abra <https://www.bing.com/webmasters> e escolha **Importar da Google Search Console**. O Bing aceita a verificação da Google e importa o mapa.
2. Se o mapa não aparecer em **Sitemaps**, envie-o.

Os nomes dos menus podem mudar.

## 5. Confirmar

- Dados estruturados: <https://validator.schema.org> e <https://search.google.com/test/rich-results>.
- Imagem de partilha: envie um link a si próprio numa aplicação de mensagens. As redes sociais guardam a imagem: se um título mudar, a antiga pode demorar a sair.
