-- Calíope à deriva: cole tudo no SQL Editor do Supabase e clique em Run. Pode rodar mais de uma vez.
-- A tabela fica fechada (RLS ligado e sem políticas). O site só usa as duas funções abaixo,
-- então ninguém consegue listar as salas: só abre uma sala quem sabe o código dela.

create table if not exists public.salas (
  codigo     text primary key check (codigo ~ '^[a-z0-9]{3,10}$'),
  dados      jsonb not null,
  rev        integer not null default 0,
  criada     timestamptz not null default now(),
  atualizada timestamptz not null default now()
);
alter table public.salas enable row level security;
revoke all on table public.salas from anon, authenticated;

create or replace function public.ler_sala(p_codigo text)
returns jsonb language sql stable security definer set search_path = '' as $$
  select dados from public.salas where codigo = p_codigo;
$$;

-- grava só se for a mesma história e não for mais antiga do que a que já está salva
create or replace function public.gravar_sala(p_codigo text, p_dados jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare n integer;
begin
  if p_codigo !~ '^[a-z0-9]{3,10}$' or jsonb_typeof(p_dados) is distinct from 'object'
     or jsonb_typeof(p_dados->'rev') is distinct from 'number' or jsonb_typeof(p_dados->'seed') is distinct from 'number'
     or octet_length(p_dados::text) > 200000 then
    raise exception 'dados invalidos';
  end if;
  insert into public.salas as s (codigo, dados, rev) values (p_codigo, p_dados, (p_dados->>'rev')::integer)
  on conflict (codigo) do update set dados = excluded.dados, rev = excluded.rev, atualizada = now()
    where s.rev <= excluded.rev and s.dados->'seed' = excluded.dados->'seed';
  get diagnostics n = row_count;
  return n > 0;
end $$;

revoke all on function public.ler_sala(text) from public;
revoke all on function public.gravar_sala(text, jsonb) from public;
grant execute on function public.ler_sala(text) to anon, authenticated;
grant execute on function public.gravar_sala(text, jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
