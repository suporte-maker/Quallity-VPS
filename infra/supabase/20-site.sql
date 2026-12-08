-- Configuração editorial do portal. O Auth e os arquivos pertencem aos serviços Supabase.
create table if not exists public.portal_config (
  id integer primary key check (id = 1),
  rev bigint not null default 1,
  banners jsonb not null check (jsonb_typeof(banners) = 'array'),
  corretores jsonb not null check (jsonb_typeof(corretores) = 'array'),
  escala jsonb not null check (jsonb_typeof(escala) = 'array')
);
revoke all on public.portal_config from public, anon, authenticated;
grant select, update (rev, banners, corretores, escala) on public.portal_config to authenticated;
alter table public.portal_config enable row level security;
drop policy if exists editores_do_portal on public.portal_config;
create policy editores_do_portal on public.portal_config to authenticated
  using ((select quallity_private.pode_editar()))
  with check ((select quallity_private.pode_editar()));

-- A instalação começa com as artes oficiais e sem uma equipe de usuários ou registros reais.
insert into public.portal_config (id, banners, corretores, escala) values (1, $banners$
[
  {"id":"abertura","titulo":"A saúde ao\nalcance de\ntodos","texto":"+ 300 clínicas, laboratórios e hospitais\npreparados para te atender!","descricao":"Mulher sorrindo ao ar livre","acoes":[{"rotulo":"Quero cotar","url":"/simule-seu-plano/"}],"visivel":true,"versao":1,"url":null,"destino":null},
  {"id":"programas","titulo":"Conheça nossos programas exclusivos","texto":"","descricao":"Programas Quallity +Gestar e Quallity +Lev","acoes":[{"rotulo":"Quallity +Gestar","url":"/programas/mais-gestar/"},{"rotulo":"Quallity +Lev","url":"/programas/mais-lev/"}],"visivel":true,"versao":1,"url":null,"destino":null}
]
$banners$::jsonb, '[]', '[]') on conflict (id) do nothing;

create or replace function public.portal_publico() returns jsonb
language sql stable security definer set search_path = '' as $$
  select jsonb_build_object(
    'catalogo', 2,
    'banners', coalesce((
      select jsonb_agg((
        (item - 'visivel' - 'versao') ||
        case when item->>'destino' is null then '{}'::jsonb
             else '{"titulo":"","texto":"","acoes":[],"somenteImagem":true}'::jsonb end
      ) order by ordem)
      from jsonb_array_elements(p.banners) with ordinality as b(item, ordem)
      where item->'visivel' = 'true'::jsonb
    ), '[]'::jsonb),
    'broker', (
      select jsonb_build_object('nome', c->>'nome','telefone',c->>'telefone','tratamento',c->>'tratamento')
      from jsonb_array_elements(p.escala) e
      join jsonb_array_elements(p.corretores) c on c->>'id' = e->>'corretor'
      where e->>'mes' <= to_char(now() at time zone 'America/Sao_Paulo','YYYY-MM')
      order by e->>'mes' desc limit 1
    )
  ) from public.portal_config p where id=1;
$$;
revoke all on function public.portal_publico() from public;
grant execute on function public.portal_publico() to anon, authenticated;
notify pgrst, 'reload schema';
