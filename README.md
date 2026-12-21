# Onda Quente

Plataforma de descoberta de empresas e comércios locais, começando por Uberlândia–MG.

## Stack
- React + Vite
- Leaflet + OpenStreetMap para o mapa inicial
- Render para hospedagem estática

## Rodar localmente
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Estado atual
Esta primeira entrega é um protótipo navegável de frontend. O mapa abre centrado em Uberlândia e usa tiles do OpenStreetMap. O cadastro atual é salvo somente no armazenamento local do navegador; ele não publica empresas para outros visitantes. Não há empresas fictícias pré-carregadas.

## Próximas integrações
1. Supabase: autenticação, cadastro global, aprovação e moderação de empresas.
2. Geocodificação: converter endereços em coordenadas antes de criar marcadores.
3. Google Maps: integração opcional por chave restrita e variável `VITE_GOOGLE_MAPS_API_KEY`.
4. Painel do anunciante, planos de destaque e painel administrativo.

## Google Maps
Para produção, criar e restringir uma chave no Google Cloud, habilitar as APIs necessárias e configurar a variável no ambiente de build. Nunca commitar chaves privadas no repositório. Consulte: https://developers.google.com/maps/documentation/javascript/get-api-key
