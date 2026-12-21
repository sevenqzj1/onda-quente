# Onda Quente

Plataforma de descoberta de empresas e comércios locais, começando por Uberlândia–MG.

## Stack
- React 18 + Vite
- Leaflet + OpenStreetMap
- Supabase opcional para catálogo compartilhado
- Playwright para testes de interface
- Lighthouse CI para auditoria de performance, acessibilidade e SEO
- Render para hospedagem estática

## Rodar localmente
```bash
npm install
npm run dev
```

## Build e testes
```bash
npm run build
npm run preview
npm run test:e2e
npm run lighthouse
```

O Playwright verifica o carregamento do mapa, erros de JavaScript, respostas HTTP dos arquivos locais, cadastro e ausência de rolagem horizontal nas larguras 320, 375, 768, 1024, 1440 e 1920 px.

## Mapa e dados
O mapa utiliza OpenStreetMap sem chave de API. As áreas pontilhadas de Centro, Santa Mônica, Tibery, Luizote de Freitas, Presidente Roosevelt e Umuarama são apenas referências ilustrativas. Elas não representam densidade medida.

O mapa de concentração é calculado a partir de empresas com latitude e longitude válidas. No cadastro, o comerciante pode marcar a posição diretamente no mapa. Endereços sem coordenadas não são colocados em um ponto inventado.

## Persistência
Sem as variáveis Supabase, o protótipo salva no navegador. Cadastros locais anteriores são migrados e preservados, mas suas coordenadas provisórias antigas são removidas para não criar marcadores falsos.

Para habilitar o catálogo compartilhado:
1. Crie um projeto Supabase exclusivo para o Onda Quente.
2. Aplique `supabase/migrations/202612210001_create_businesses.sql`.
3. Configure `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` no ambiente de build do Render.
4. Cadastros enviados ao Supabase ficam pendentes e só aparecem publicamente após aprovação.

A chave publicável pode ficar no frontend quando a tabela está protegida por RLS. Nunca coloque uma chave secreta ou service role no frontend.

## Observação de segurança
A política inicial permite que visitantes enviem cadastros pendentes, mas não permite que leiam os cadastros pendentes nem os aprovem. Antes de abrir o cadastro ao tráfego amplo, configure proteção contra spam/rate limiting e um fluxo administrativo de aprovação.
