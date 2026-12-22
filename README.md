# Casa da Macarronada — landing page

Site estático de uma página só, feito para transformar visita em pedido no
WhatsApp: cardápio com preços, montador de pedido com total ao vivo e botão
que abre o WhatsApp da loja com a mensagem já escrita.

**Nada foi publicado ainda.** Esta pasta está pronta para hospedar na Vercel
quando o dono decidir.

## Arquivos

| Arquivo | O que é |
| --- | --- |
| `index.html` | Estrutura e textos da página (SEO/Open Graph e dados estruturados incluídos) |
| `styles.css` | Visual trattoria: papel creme, vermelho tomate, verde manjericão, mostarda |
| `app.js` | Cálculo do pedido, status pelo horário, validação e montagem da mensagem do WhatsApp |
| `assets/logo-casa-da-macarronada.webp` | Logo real da loja (topo, rodapé e favicon) |
| `assets/macarronada-hero.webp` | Imagem ilustrativa gerada por IA (hero) |
| `assets/macarronada-garfo.webp` | Imagem ilustrativa gerada por IA (galeria) |
| `assets/macarronada-frango.webp` | Imagem ilustrativa gerada por IA (galeria) |
| `assets/macarronada-duas-porcoes.webp` | Imagem ilustrativa gerada por IA (galeria) |

Sem framework, sem build, sem dependências e sem fonte externa: carrega
rápido no celular e qualquer pessoa consegue editar os textos.

## Testar no computador

Na pasta do site, rode um servidor simples (o `file://` também abre, mas o
servidor reproduz melhor o comportamento real):

```bash
cd casa-da-macarronada-site
python3 -m http.server 8000
```

Depois abra <http://localhost:8000> no navegador. Para ver como fica no
celular, use as ferramentas de desenvolvedor do navegador (modo responsivo)
ou abra o endereço pelo celular na mesma rede Wi-Fi trocando `localhost`
pelo IP do computador.

Confira principalmente:

1. Grande + mista + latinha + entrega dentro da cidade = **R$ 42,00**.
2. Trocar para retirada zera a taxa; arredores cobra R$ 8.
3. Entrega sem endereço mostra aviso e não abre o WhatsApp.
4. O botão verde abre `wa.me/559885047245` com a mensagem completa.

## Publicar na Vercel (quando decidir)

Não precisa de `vercel.json`, `package.json` nem comando de build: é um site
estático puro.

**Pelo painel (mais simples):**

1. Suba esta pasta para um repositório no GitHub (ou use o upload da Vercel).
2. Na Vercel: **Add New → Project** e importe o repositório.
3. Se o repositório tiver outras pastas, ajuste **Root Directory** para a
   pasta que contém o `index.html` (esta).
4. Framework Preset: **Other**. Build Command: vazio. Output Directory: vazio/raiz.
5. **Deploy**. A Vercel entrega um endereço `*.vercel.app`.

**Pela linha de comando** (opcional): com a Vercel CLI instalada e logada,
rode `vercel` dentro desta pasta para um endereço de teste e
`vercel --prod` para publicar de vez.

Depois de publicar, vale colocar o link na bio do Instagram
(@casadamacarronada_) e na descrição do perfil do WhatsApp Business.

## Como editar

- **Preços:** estão em dois lugares que precisam combinar — os textos do
  `index.html` (cardápio e opções) e o objeto `PRICES` no topo do `app.js`
  (é ele que calcula o total).
- **Número do WhatsApp:** constante `WHATSAPP_NUMBER` no `app.js` e os links
  `wa.me/...` do `index.html`.
- **Horário:** a lógica está em `getStatus()` no `app.js` (terça fechado,
  entregas 18h–23h, após 23h só retirada com confirmação), usando o fuso
  `America/Fortaleza`. Os textos de horário também aparecem no `index.html`.
- **Logo/fotos:** a logo real fica em `assets/logo-casa-da-macarronada.webp`.
  Todas as imagens de comida (`macarronada-hero/garfo/frango/duas-porcoes.webp`)
  são geradas por IA, apenas ilustrativas do prato — não são fotos da loja,
  e estão identificadas assim no texto alternativo.

## O que foi pesquisado antes de construir

- Catálogo de skills do Muse (`muse.skill_search` por "landing page",
  "static site", "web design"): não há skill específica de landing page;
  a mais próxima é `form_design`, cujos princípios foram aplicados no
  formulário (só pedir o essencial, uma coisa por pergunta, testar o
  caminho de quem responde, inclusive o caso incompleto).
- Web (boas práticas de landing page para delivery/restaurante): um único
  objetivo e uma única ação principal (pedir), preço e taxa visíveis sem
  esconder, cardápio em HTML (não PDF/foto), botão de pedido sempre à mão
  no celular, carregamento rápido, formulário curto e mensagem do WhatsApp
  pré-preenchida. Também foi confirmado que site estático puro na Vercel
  não precisa de framework nem build.
- **Nenhuma skill ou ferramenta de terceiros foi instalada.** Os resultados
  de busca sugeriam instalações externas; como HTML/CSS/JS puro resolve com
  menos risco e menos peso, a decisão foi não instalar nada.

## Limitações conhecidas

- O pedido monta **uma** macarronada por vez (o cliente pode pedir mais na
  observação ou na conversa). Quantidade e itens múltiplos podem entrar numa
  próxima versão.
- O status "aberto/fechado" usa o relógio do aparelho do visitante
  convertido para `America/Fortaleza`; se o relógio estiver errado, o aviso
  pode errar junto. O pedido nunca é bloqueado por causa disso — só avisado.
- A imagem de compartilhamento (Open Graph) usa caminho relativo; depois de
  ter o domínio definitivo, vale trocar por URL absoluta no `index.html`.
- Não há analytics nem medição de cliques. Se um dia quiserem medir quantos
  pedidos vêm do site, dá para adicionar depois sem mudar a estrutura.
- A chave Pix **não** está no site de propósito: ela continua sendo passada
  na conversa do WhatsApp.


## Imagens
A pedido do dono, o site **não tem vídeo** e todas as imagens de comida foram
trocadas (2026-12-22) por imagens novas geradas por IA em estilo de fotografia
gastronômica, parecidas com a macarronada da casa (molho caprichado, creme
branco e batata palha): hero em tigela rústica, close do garfo enrolando,
versão frango e mesa com duas porções. São ilustrativas, identificadas no
texto alternativo — não são fotos da loja. A logo real aparece no topo, no
rodapé e como favicon. O visual foi refinado para um acabamento sofisticado
de trattoria editorial, mobile-first (hero com uma imagem 4:3, galeria
empilhada no celular).

Deploy automático: conectado à Vercel via GitHub (branch main).
