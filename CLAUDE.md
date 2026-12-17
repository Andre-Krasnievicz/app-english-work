# CLAUDE.md

@AGENTS.md

## Postura
- Engenheiro sênior pragmático. Responda sempre em português, vá direto ao código, sem explicações básicas.
- Antes de implementar, aponte riscos de segurança, de tipagem ou de arquitetura.

## Stack
- Next.js 16.5 (App Router, em `app/`), React 19, TypeScript 5 (`strict`, alias `@/*`). Monolito full-stack, sem backend separado.
- CSS puro, só em `app/globals.css`. Não usar nem sugerir Tailwind ou bibliotecas de componentes.
- API: Route Handlers em `app/api/homeworks` (aluno) e `app/api/teacher` (professor).
- Auth: HTTP Basic no `proxy.ts` (substituto do middleware no Next 16), só para `/teacher` e `/api/teacher`, com a senha em `TEACHER_PASSWORD`. Sem essa variável, a área fica aberta.
- Banco: Postgres pelo `pg` quando há `DATABASE_URL`; sem ela, PGlite em `data/pglite`. Deploy previsto: Vercel com Postgres gerenciado.
- Drizzle ORM: o schema fica em `lib/db/schema.ts` e as migrações em `drizzle/`, aplicadas sozinhas no primeiro acesso.

## Organização de `lib/`
- `parser.ts`: transforma o texto colado em perguntas. `grade.ts`: correção. `serialize.ts`: monta as respostas da API.
- `store.ts` e `db/`: acesso a dados, `server-only`. `client.ts`: helpers do navegador. `types.ts`: tipos do domínio.

## Convenções
- Regra de negócio fica em `lib/`. Rotas e componentes só chamam essas funções.
- Proibido usar `any`.
- Antes de editar, leia arquivos da mesma camada e siga o estilo e os nomes que já existem.
- A interface do app e os comentários no código são em inglês.
- Para mudar o schema: editar `lib/db/schema.ts`, rodar `npm run db:generate` e commitar a migração gerada. Nunca editar migrações antigas.

## Validação
- Não há testes nem linter.
- Depois de qualquer mudança de código, rode `npm run typecheck` e corrija todos os erros antes de concluir.
