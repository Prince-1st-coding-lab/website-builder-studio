revoke execute on function public.log_order_status_change() from public, anon, authenticated;
revoke execute on function public.place_order(text, text, text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.place_order(text, text, text, text, text, jsonb) to service_role;