# PetCare — Guia de Projeto para Claude

## O que é este projeto
Plataforma de adoção de animais de estimação. Projeto de portfólio profissional construído com React + Firebase. Não é um projeto de brinquedo — deve seguir boas práticas reais de segurança e código.

## Stack
- **Frontend:** React 18, TypeScript, Vite
- **Routing:** React Router DOM v7 (loaders async, layout routes com `<Outlet />`)
- **Estilos:** Tailwind CSS v4, shadcn/ui
- **Backend:** Firebase Realtime Database (RTDB) + Firebase Authentication
- **Forms:** react-hook-form
- **Deploy alvo:** Vercel

## Estrutura de pastas relevante
```
src/
  app/router.tsx          — definição de todas as rotas
  components/
    admin/                — AdminGuard, AdminLayout
    layout/               — MainLayout (público)
    ui/                   — shadcn/ui + componentes customizados
  contexts/AuthContext.tsx — onAuthStateChanged, expõe useAuth()
  lib/firebase.ts         — initializeApp, export: app, rtdb, auth
  loaders/                — loaders async do React Router (homeLoader, etc.)
  pages/
    admin/                — AdminLogin, Dashboard, AdminAnimals, AdminApplications
    public/               — Home, AnimalDetails, AdoptionForm, Candidaturas, Login, Register
  services/
    animals.rtdb.ts       — CRUD de animais via RTDB
    applications.service.ts — criar/listar/atualizar candidaturas
  types/
    Animal.ts             — interface Animal
```

## Regras de segurança — OBRIGATÓRIAS em todas as sessões

> O utilizador explicitamente exige que o projeto seja seguro para deploy. Nunca violes estas regras.

1. **Nunca colocar credenciais ou segredos em código fonte.** Firebase config, passwords, API keys — sempre em variáveis de ambiente `VITE_*` no ficheiro `.env` (que está no `.gitignore`).
2. **`.env` nunca é commitado.** O ficheiro `.env.example` (sem valores) é o que vai para Git.
3. **Sem credenciais hardcoded** — nem em comentários, nem em strings, nem em qualquer ficheiro que vá para Git.
4. **Admin auth via Firebase Authentication** — nunca por comparação de string com password. O login de admin verifica `users/{uid}/isAdmin === true` no RTDB após autenticação Firebase.
5. **AdminGuard sempre verifica duas coisas:** `localStorage` E `auth.currentUser` do Firebase — se algum falhar, redireciona para `/admin`.
6. **RTDB Security Rules devem estar configuradas** — `/animals` é público para leitura, escrita só para admins; `/applications` leitura só do próprio utilizador (ou admin); `/users/{uid}/isAdmin` não pode ser auto-modificado.

## Convenções de código

- **Idioma do UI:** Português (Portugal) em todo o texto visível para o utilizador
- **Nomes de ficheiros/variáveis:** inglês (convenção técnica)
- **Sem comentários óbvios** — só comentar quando o porquê não é evidente
- **Sem `console.log` em produção** — remover sempre após debugging
- **TypeScript estrito** — sem `any` desnecessário, usar interfaces definidas em `src/types/`
- **Imports:** usar alias `@/` (ex: `@/components/ui/button`)

## Padrões estabelecidos no projeto

### Autenticação pública (utilizadores)
- Contexto: `AuthContext.tsx` com `useAuth()` hook
- `onAuthStateChanged` → busca dados do utilizador em `users/{uid}` no RTDB
- Login/Register em `/login` e `/register`

### Autenticação admin
- Rota: `/admin` (AdminLogin)
- Após login Firebase: verificar `users/{uid}/isAdmin === true`, guardar UID em `localStorage("petcareAdminSession")`
- Protegido por `AdminGuard` que valida `localStorage` + `auth.currentUser`

### Dados de animais
- Lidos via `fetchAnimals()` / `fetchAnimalById()` em `animals.rtdb.ts`
- Estrutura RTDB: `/animals/{id}` — as chaves RTDB são usadas como `id`
- Seed de 8 animais com imagens Unsplash em `animals-import.json`

### Candidaturas de adoção
- Criadas via `createApplication()` em `applications.service.ts`
- Lidas por utilizador via `fetchUserApplications(userId)` (query `orderByChild("userId")`)
- Lidas pelo admin via `fetchAllApplications()`
- Status: `"Pendente"` | `"Aprovado"` | `"Rejeitado"`

### Submissões de animais (utilizador → admin)
- Utilizadores submetem animais para adoção via `/submeter-animal` (requer login)
- Ficam em `/submissions` no RTDB com `status: "Pendente"` — não aparecem publicamente
- Admin revê em `/admin/submissions`: aprovar cria o animal em `/animals` + marca "Aprovado"; rejeitar apenas marca "Rejeitado"
- Tipo: `AnimalSubmission` em `src/types/AnimalSubmission.ts`
- Serviço: `src/services/submissions.service.ts`
- Imagens por URL (sem Firebase Storage)

### Loaders do React Router v7
- Cada página pública com dados tem um loader async exportado em `src/loaders/animals.loaders.ts`
- Dados acedidos com `useLoaderData()` — sem `useEffect` para fetch inicial

## Firebase — detalhes do projeto
- Project ID: `petcare-3b2bd`
- Database URL: `https://petcare-3b2bd-default-rtdb.europe-west1.firebasedatabase.app`
- Auth: Email/Password ativado
- Admin user criado manualmente no Firebase Console (email fictício, `isAdmin: true` no RTDB)
- **Todas as keys Firebase estão em `.env`** — nunca as escrever em código

## O que NÃO fazer
- Não criar ficheiros de documentação/análise (`.md` de planeamento) sem o utilizador pedir
- Não adicionar features fora do scope do que foi pedido
- Não adicionar error handling para casos impossíveis
- Não usar `bg-gradient-to-*` — o projeto usa `bg-linear-to-*` (Tailwind v4)
- Não fazer commit sem o utilizador pedir explicitamente
- Não fazer push para remote sem confirmação explícita