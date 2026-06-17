-- Her görevi bir kullanıcıya bağla.
-- user_id, giriş yapan kullanıcının kimliğinden (auth.uid) otomatik dolar.
alter table public.todos
  add column if not exists user_id uuid
  references auth.users (id) on delete cascade
  default auth.uid();

-- Önceki "herkese açık" politikaları kaldır.
drop policy if exists "Herkes okuyabilir" on public.todos;
drop policy if exists "Herkes ekleyebilir" on public.todos;
drop policy if exists "Herkes guncelleyebilir" on public.todos;
drop policy if exists "Herkes silebilir" on public.todos;

-- Artık her kullanıcı yalnızca KENDİ görevlerini görebilir/değiştirebilir.
create policy "Kendi gorevlerini gorur"
  on public.todos for select
  using (auth.uid() = user_id);

create policy "Kendi gorevini ekler"
  on public.todos for insert
  with check (auth.uid() = user_id);

create policy "Kendi gorevini gunceller"
  on public.todos for update
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Kendi gorevini siler"
  on public.todos for delete
  using (auth.uid() = user_id);

-- Sahibi olmayan eski kayıtları temizle (giriş sistemi öncesi veriler).
delete from public.todos where user_id is null;

-- user_id'yi zorunlu yap.
alter table public.todos alter column user_id set not null;
