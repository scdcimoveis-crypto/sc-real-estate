-- Sónia Carvalho Imobiliário: correr uma vez no Supabase (SQL Editor > New query > Run)
create table if not exists registos (
  colecao text not null check (colecao in ('perfis','imoveis','clientes')),
  id text not null,
  data jsonb not null,
  criado_em timestamptz default now(),
  primary key (colecao, id)
);
alter table registos enable row level security;

-- Equipa com login: acesso total ao CRM
create policy "equipa_tudo" on registos for all to authenticated using (true) with check (true);

-- Visitantes do site: só veem imóveis publicados
create policy "publico_ve_imoveis" on registos for select to anon
  using (colecao = 'imoveis' and (data->>'publicadoSite')::boolean = true);

-- Visitantes do site: só podem enviar pedidos de contacto (não leem a base de clientes)
create policy "publico_envia_lead" on registos for insert to anon
  with check (colecao = 'clientes');
