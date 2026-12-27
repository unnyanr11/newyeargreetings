alter table public.mailbox_messages
  add column if not exists opened_at timestamptz;
