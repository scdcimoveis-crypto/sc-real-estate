# Portal Sónia Carvalho: instalação segura

1. Crie conta grátis em supabase.com e um projeto novo (região: Europe).
2. SQL Editor > New query: cole o conteúdo de `supabase-setup.sql` e clique Run.
3. Authentication > Users > Add user: crie o acesso da Sónia (email + palavra-passe forte, marque "Auto confirm").
   Em Authentication > Sign In / Providers, desative "Allow new users to sign up".
4. Settings > API: copie a Project URL e a anon public key para o topo de `js/database.js`.
5. Envie todos os ficheiros para o repositório no GitHub e ative Settings > Pages.
6. Abra o site, entre em Área Restrita com o acesso da Sónia: o primeiro login cria o perfil Master
   e carrega os imóveis de demonstração.
7. Consultores: crie cada um primeiro no Supabase (passo 3) e depois o perfil em Gestão de Consultores, com o mesmo email.
