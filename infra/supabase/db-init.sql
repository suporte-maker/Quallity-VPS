-- Executado pela imagem supabase/postgres apenas na criação do cluster.
\getenv installation_password POSTGRES_PASSWORD
ALTER ROLE authenticator PASSWORD :'installation_password';
ALTER ROLE supabase_auth_admin PASSWORD :'installation_password';
ALTER ROLE supabase_storage_admin PASSWORD :'installation_password';
ALTER DATABASE postgres SET "app.settings.jwt_exp" TO '3600';
