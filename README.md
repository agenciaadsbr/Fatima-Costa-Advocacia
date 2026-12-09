# LP Fátima Costa Advocacia — Direito Previdenciário

Site estático (HTML/CSS/JS puro, sem framework), pronto para Vercel ou qualquer hospedagem.

## Estrutura

```
index.html                 página principal (Direito Previdenciário geral: áreas, negativa, FAQ, formulário)
redirect/index.html        rota /redirect: confirmação + abre o WhatsApp após 3 s
assets/js/config.js        TODOS os dados pendentes e integrações (editar aqui)
assets/js/main.js          menu, CTAs, máscara/validação, envio do lead
assets/js/tracking.js      Meta Pixel + Google Ads (só carrega se configurado)
assets/js/anim.js          animações (GSAP + ScrollTrigger); respeita "reduzir movimento"
assets/vendor/             GSAP 3.12.5 servido localmente (sem CDN)
assets/fonts/              Montserrat 400–800 (woff2, sem Google Fonts)
assets/img/                fotos em WebP (fundos e hero) + favicon + imagem de compartilhamento
vercel.json                URLs limpas e cache
```

## Antes de publicar (checklist)

1. **WhatsApp** — `config.js` → `whatsappNumber: "55DDDNUMERO"` (sem isso, a /redirect mostra aviso e não abre conversa).
2. **OAB** — `config.js` → `oab: "OAB/PI 00.000"`. Obrigatório pelo Provimento 205/2021; enquanto vazio, a página mostra uma etiqueta amarela de pendência.
3. **Foto da Dra.** — salvar em `assets/img/dra-fatima-costa.webp` (retrato 4:5, ~800×1000) e preencher `fotoAdvogada`.
4. **Leads e visitas** — já conectados ao Supabase "ADS BR CLIENTES" (`lp_visits` / `lp_leads`, `site = "fatima-costa"`). A chave anon só insere; a leitura exige login.
5. **Rastreamento** — `metaPixelId`, `googleAdsId`, `googleAdsLeadLabel`. Eventos: `Lead` no envio (com `eventID` para deduplicar com CAPI) e `Contact` ao abrir o WhatsApp.
6. **Domínio** — depois de apontar, trocar `og:image` e a `image` do JSON-LD para URL absoluta (`https://dominio/assets/img/og-fatima-costa.jpg`) e adicionar `<link rel="canonical">`.
7. **Logo** — já é a logo oficial, vetorizada (SVG inline, dourado #C1B287).

## Painel de leads

- URL: `/dashboard` — login **Admin** (usuário técnico no Supabase Auth, mapeado no próprio `dashboard.html`).
- Acesso liberado só ao site `fatima-costa` via tabela `lp_acessos` (RLS com `pode_ver_site`).
- Gráfico diário (visitas, cadastros, conversão), conversão por LP e lista de leads com botão de WhatsApp.

## Payload do lead

`site, nome, whatsapp (55+DDD+número), origem` em `lp_leads`. Origem: `meta-ads` (fbclid/utm Meta), `google-ads` (gclid), `utm_source`, domínio de referência ou `direto`.

## Observações

- Fotos geradas por IA (personagens fictícios), sem pessoas reais. Trocar por fotos próprias quando houver (mesmos nomes de arquivo).
- Sem GSAP ou com "reduzir movimento" ligado no aparelho, a página aparece completa e estática.
- Todos os CTAs e o botão flutuante levam ao formulário (#contato); o WhatsApp só abre na /redirect.
- Sem Lovable: subir a pasta direto num projeto Vercel (framework "Other", sem build).
