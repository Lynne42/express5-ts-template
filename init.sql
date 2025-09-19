-- init.sql
DO $$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'postgres_test') THEN
      CREATE DATABASE postgres_test;
   END IF;
   IF NOT EXISTS (SELECT FROM pg_database WHERE datname = 'postgres_prod') THEN
      CREATE DATABASE postgres_prod;
   END IF;
END
$$;
