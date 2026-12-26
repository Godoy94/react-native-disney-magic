# Disney Magic — React Native (Expo)

Catálogo mobile de **personagens Disney** feito com **React Native + Expo (SDK 58) + TypeScript**. Navegue pelos milhares de personagens da [Disney API](https://disneyapi.dev/) (API pública e sem chave), **busque pelo nome**, filtre por tipo de obra (filmes, séries, parques e jogos), veja a ficha com **filmes, curtas, séries, atrações dos parques, jogos, aliados e inimigos** e monte sua **coleção de favoritos** salva no aparelho com AsyncStorage. Funciona em **iOS, Android e Web** (react-native-web), sem backend nem segredos.

[![CI](https://github.com/Godoy94/react-native-disney-magic/actions/workflows/ci.yml/badge.svg)](https://github.com/Godoy94/react-native-disney-magic/actions/workflows/ci.yml)

<p align="center">
  <img src="docs/screenshot.png" alt="Catálogo de personagens Disney com busca e filtros" width="300" />
</p>

## Funcionalidades

- **Catálogo paginado** em grade de duas colunas, com **carregar mais** (botão e rolagem infinita) e indicação de página.
- **Busca por nome** direto na API, com pequeno atraso para evitar requisições a cada tecla, e **sugestões rápidas** (Mickey, Elsa, Moana, Stitch, Simba, Ariel).
- **Filtro por tipo de obra**: filmes 🎬, séries 📺, atrações dos parques 🏰 e jogos 🎮.
- **Ficha do personagem**: imagem, obra principal, total de aparições e seções com filmes, curtas, séries, atrações dos parques, jogos, aliados e inimigos (sem títulos duplicados).
- **Personagens relacionados**: toque em um filme para ver outros personagens que aparecem nele.
- **Minha coleção**: favoritos salvos no AsyncStorage (Zustand `persist`), com busca na coleção, remoção individual e limpeza com confirmação.
- **Estados de carregamento, erro com "Tentar novamente" (inclusive ao carregar mais) e vazio**, imagens com iniciais quando falham.
- **Visual escuro em tons de azul**, pensado primeiro para celular, com rótulos de acessibilidade.

> Os nomes de personagens e obras vêm da API em inglês; toda a interface está em português.

## Stack

- Expo SDK 58, React Native 0.89, React 19, TypeScript (strict)
- Expo Router (navegação baseada em arquivos)
- Zustand + `@react-native-async-storage/async-storage`
- react-native-web (execução no navegador)
- Jest (`jest-expo`) + `@testing-library/react-native`
- ESLint (`eslint-config-expo`)
- GitHub Actions (lint, type check, testes e export web) em Node 22

## Estrutura de pastas

```
src/
├── app/          # Rotas (Expo Router): catálogo, coleção e ficha do personagem
├── components/   # Cards, abas, busca, imagem remota, botões, chips e estados
├── services/     # Cliente HTTP e serviço da Disney API
├── store/        # Coleção persistida no AsyncStorage
├── hooks/        # useAsync, useHydrated
├── utils/        # Filtros, obra principal, normalização e pluralização
├── theme/        # Paleta escura
├── types/        # Tipos do domínio
└── __tests__/    # Testes das telas
```

## Como rodar

Requer Node.js 22 ou superior.

```bash
npm install
npx expo start
```

Depois:

- **Expo Go (celular)**: instale o app **Expo Go**, escaneie o QR code exibido no terminal (celular e computador na mesma rede).
- **Emulador**: pressione `a` (Android) ou `i` (iOS, somente macOS).
- **Navegador**: pressione `w` ou rode `npm run web`.

### Scripts

```bash
npm run lint        # ESLint
npm run typecheck   # tsc --noEmit
npm test            # Jest (jest-expo + Testing Library)
npm run build:web   # expo export --platform web (gera dist/)
```

## API

- `https://api.disneyapi.dev/character?page=1&pageSize=24` — catálogo paginado.
- `https://api.disneyapi.dev/character?name=elsa` — busca por nome.
- `https://api.disneyapi.dev/character/{id}` — ficha do personagem.
- `https://api.disneyapi.dev/character?films=Frozen` — personagens de um filme.

## Licença

Projeto de portfólio, uso livre para estudo. Disney e seus personagens são marcas de seus respectivos detentores.
