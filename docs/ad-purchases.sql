-- Kaeufe mit Anzeigen-Herkunft (Uebersicht unter /admin/werbung).
-- Einmalig im Supabase-Projekt ausfuehren. Legt nur eine neue Tabelle an.
create table if not exists moospark.ad_purchases (
  purchase_request_id text primary key,
  event_id text,
  total_cents integer not null,
  utm_source text,
  utm_campaign text not null,
  utm_content text,
  clicked_at timestamptz not null,
  created_at timestamptz not null default now()
);
alter table moospark.ad_purchases enable row level security;
grant all on moospark.ad_purchases to service_role;
