alter table public.categories add column if not exists short_name text;

alter table public.products
  add column if not exists availability text not null default 'in_stock',
  add column if not exists kind text not null default 'product';

alter table public.products
  add constraint products_availability_check check (availability in ('in_stock', 'limited_stock', 'on_order')),
  add constraint products_kind_check check (kind in ('product', 'service'));

-- The status audit trigger writes to a table admins can only read, so it must run with owner rights.
alter function public.log_order_status_change() security definer;

create or replace function public.place_order(
  p_customer_name text,
  p_customer_phone text,
  p_delivery_method text,
  p_delivery_address text,
  p_delivery_note text,
  p_items jsonb
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_items jsonb;
  v_count integer;
  v_matched integer;
  v_subtotal numeric;
  v_order_id uuid;
  v_order_number text;
begin
  if char_length(trim(coalesce(p_customer_name, ''))) not between 2 and 120 then
    raise exception 'Please enter a valid name';
  end if;
  if char_length(trim(coalesce(p_customer_phone, ''))) not between 5 and 40 then
    raise exception 'Please enter a valid telephone number';
  end if;
  if p_delivery_method is null or p_delivery_method not in ('delivery', 'pickup') then
    raise exception 'Please choose delivery or pickup';
  end if;
  if p_delivery_method = 'delivery' and char_length(trim(coalesce(p_delivery_address, ''))) not between 5 and 200 then
    raise exception 'Please enter a delivery address';
  end if;
  if char_length(coalesce(p_delivery_note, '')) > 500 then
    raise exception 'Order notes are too long';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array'
     or jsonb_array_length(p_items) not between 1 and 50 then
    raise exception 'Your cart is empty';
  end if;
  if exists (
    select 1 from jsonb_array_elements(p_items) e
    where jsonb_typeof(e) <> 'object'
       or jsonb_typeof(e -> 'slug') is distinct from 'string'
       or jsonb_typeof(e -> 'quantity') is distinct from 'number'
       or (e ->> 'quantity') !~ '^[0-9]{1,3}$'
  ) then
    raise exception 'Your cart contains an invalid item';
  end if;

  select jsonb_agg(jsonb_build_object('slug', t.slug, 'qty', t.qty)), count(*)
    into v_items, v_count
    from (
      select trim(e ->> 'slug') as slug, sum((e ->> 'quantity')::integer)::integer as qty
      from jsonb_array_elements(p_items) e
      group by 1
    ) t;

  if exists (
    select 1 from jsonb_array_elements(v_items) e
    where (e ->> 'qty')::integer not between 1 and 99
  ) then
    raise exception 'Please enter a valid quantity';
  end if;

  select count(*), coalesce(sum(coalesce(p.price, 0) * (e ->> 'qty')::integer), 0)
    into v_matched, v_subtotal
    from jsonb_array_elements(v_items) e
    join public.products p
      on p.slug = e ->> 'slug' and p.is_active = true and p.kind = 'product';

  if v_matched <> v_count then
    raise exception 'A product in your cart is no longer available';
  end if;

  insert into public.orders (
    customer_name, customer_phone, delivery_method, delivery_address, delivery_note,
    subtotal, delivery_fee, total, payment_method, payment_status, status
  ) values (
    trim(p_customer_name),
    trim(p_customer_phone),
    p_delivery_method,
    case when p_delivery_method = 'delivery' then trim(p_delivery_address) end,
    nullif(trim(coalesce(p_delivery_note, '')), ''),
    v_subtotal, 0, v_subtotal, 'cash', 'pending', 'pending'
  )
  returning id, order_number into v_order_id, v_order_number;

  insert into public.order_items (order_id, product_id, product_name, sku, unit_price, quantity, line_total)
  select v_order_id, p.id, p.name, p.sku, coalesce(p.price, 0), (e ->> 'qty')::integer,
         coalesce(p.price, 0) * (e ->> 'qty')::integer
    from jsonb_array_elements(v_items) e
    join public.products p
      on p.slug = e ->> 'slug' and p.is_active = true and p.kind = 'product';

  insert into public.order_status_history (order_id, previous_status, new_status, note)
  values (v_order_id, null, 'pending', 'Order placed on the website');

  return jsonb_build_object('order_number', v_order_number, 'total', v_subtotal);
end;
$$;

revoke execute on function public.place_order(text, text, text, text, text, jsonb) from public;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to anon, authenticated, service_role;