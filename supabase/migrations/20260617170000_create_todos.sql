-- todos tablosu: yapılacaklar listesi kayıtları
create table if not exists public.todos (
  id bigint generated always as identity primary key,
  text text not null,
  completed boolean not null default false,
  created_at timestamptz not null default now()
);

-- Row Level Security (satır bazlı güvenlik) aç
alter table public.todos enable row level security;

-- Bu uygulamada giriş (auth) yok; herkese açık okuma/yazma izni veriyoruz.
create policy "Herkes okuyabilir"
  on public.todos for select
  using (true);

create policy "Herkes ekleyebilir"
  on public.todos for insert
  with check (true);

create policy "Herkes guncelleyebilir"
  on public.todos for update
  using (true) with check (true);

create policy "Herkes silebilir"
  on public.todos for delete
  using (true);
