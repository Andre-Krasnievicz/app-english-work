# English homework

O professor cria o dever colando o texto, confere a prévia e publica. O aluno responde clicando e entrega. Se o professor marcar as respostas certas, a nota sai na hora. A interface é toda em inglês.

Feito com Next.js 16 (App Router), TypeScript, rotas de API do Next, Postgres e Drizzle ORM.

## Como rodar no seu computador

```bash
npm install
cp .env.example .env.local   # defina TEACHER_PASSWORD
npm run dev
```

Abra http://localhost:3000.

Sem `DATABASE_URL`, o app usa um **Postgres embutido (PGlite)** salvo em `data/pglite`. Não precisa instalar nada, mas serve só para desenvolvimento.

## Banco de dados em produção

1. Crie um banco Postgres gratuito no [Neon](https://neon.tech), no [Supabase](https://supabase.com) ou no [Railway](https://railway.app) e copie a connection string.
2. Coloque essa string em `DATABASE_URL` (no `.env.local` ou nas variáveis de ambiente da hospedagem):
   ```
   DATABASE_URL=postgres://usuario:senha@host/banco?sslmode=require
   ```
3. Pronto: as tabelas são criadas sozinhas no primeiro acesso, a partir das migrações em `drizzle/`. Se preferir criar antes, rode `npm run db:migrate`.

Funciona na Vercel: crie o projeto, defina `DATABASE_URL` e `TEACHER_PASSWORD` nas variáveis de ambiente e faça o deploy.

### Mudando o banco depois

- Edite as tabelas em `lib/db/schema.ts`
- `npm run db:generate` cria a migração SQL em `drizzle/`
- Ela é aplicada no próximo acesso (ou com `npm run db:migrate`)
- `npm run db:studio` abre uma interface para ver os dados

### Tabelas

| Tabela | Colunas |
|---|---|
| `homeworks` | `id` (uuid), `title`, `intro`, `questions` (jsonb), `story` (jsonb, só no modo história), `created_at` |
| `submissions` | `homework_id` (uuid, chave primária → `homeworks`, apaga junto), `answers` (jsonb), `submitted_at` |

Como `homework_id` é a chave primária de `submissions`, cada dever só pode ser entregue uma vez. Para entregar de novo, o professor precisa reabrir o dever.

## Páginas

| Página | Quem usa | O que faz |
|---|---|---|
| `/student` | aluno | lista de deveres pendentes e entregues |
| `/student/homework/[id]` | aluno | responder e entregar; depois mostra a nota e a correção |
| `/teacher` | professor | deveres publicados, com status e nota |
| `/teacher/new` | professor | colar o dever, com a prévia ao lado |
| `/teacher/homework/[id]` | professor | ver as respostas do aluno, reabrir ou apagar o dever |

A área `/teacher` (páginas e API) pede senha quando `TEACHER_PASSWORD` está definida. O navegador pede usuário e senha, e o usuário pode ser qualquer um.

## API

Aluno:
- `GET /api/homeworks`: lista dos deveres
- `GET /api/homeworks/:id`: um dever (o gabarito só vem depois da entrega)
- `POST /api/homeworks/:id/submission`: `{ "answers": { "0": 1, "2": "texto" } }`; depois da entrega, o dever fica travado

Professor (com senha):
- `GET /api/teacher/homeworks`: lista com status e nota
- `POST /api/teacher/homeworks`: `{ "title": "...", "text": "1. ..." }`; o texto é interpretado no servidor
- `GET /api/teacher/homeworks/:id`: dever com gabarito e respostas do aluno
- `DELETE /api/teacher/homeworks/:id`: apaga o dever
- `DELETE /api/teacher/homeworks/:id/submission`: reabre o dever para o aluno refazer

## Formato do dever

```
Choose the correct option.          <- instrução (tudo antes da questão 1)

1. She ___ to school yesterday.
a) go
b) went *                           <- * no fim = resposta certa
c) goes

2. They ___ TV now. a) is b) are * c) am    <- opções na mesma linha também funcionam

3. Write one sentence about your weekend.   <- sem opções = resposta escrita
```

Também aceita `1)`, `a.`, `(a)` e opções começando com `-`. Questões sem `*` não entram na nota.

## Estrutura

```
app/
  student/               páginas do aluno
  teacher/               páginas do professor
  api/homeworks/         rotas do aluno
  api/teacher/           rotas do professor
components/
  QuestionSheet.tsx      a "folha de caderno" (prévia, resposta e correção)
  HomeworkList.tsx       lista de deveres
  AppHeader.tsx          cabeçalho com as abas de cada área
lib/
  db/schema.ts           tabelas (Drizzle)
  db/client.ts           conexão: Postgres via DATABASE_URL, ou PGlite local
  store.ts               consultas ao banco
  parser.ts              texto do professor -> questões
  grade.ts               nota e validação das respostas
drizzle/                 migrações SQL
proxy.ts                 senha da área do professor
```
