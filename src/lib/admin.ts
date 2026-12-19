import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

// Staff data is read with the signed-in browser client; the database only returns rows to admins.
const failed = (label: string, error: unknown) => {
  console.error(`[admin:${label}]`, error);
  return new Error("Could not load the data. Please try again.");
};

export const adminRoleQuery = queryOptions({
  queryKey: ["admin", "role"],
  queryFn: async () => {
    const { data, error } = await supabase.from("user_roles").select("role").eq("role", "admin").limit(1);
    if (error) throw failed("role", error);
    return data.length > 0;
  },
  staleTime: 60_000,
});

export const adminOrdersQuery = queryOptions({
  queryKey: ["admin", "orders"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("orders")
      .select("id,order_number,customer_name,customer_phone,delivery_method,delivery_address,delivery_note,total,status,payment_status,created_at,order_items(id,product_name,quantity,line_total)")
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) throw failed("orders", error);
    return data;
  },
});

export const adminProductsQuery = queryOptions({
  queryKey: ["admin", "products"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("products")
      .select("id,name,slug,price,availability,is_active,is_featured,kind,category_id,short_description,description,categories(name),product_specifications(spec_name,spec_value,sort_order),product_images(image_url,sort_order)")
      .order("name");
    if (error) throw failed("products", error);
    return data;
  },
});

export type AdminProduct = Awaited<ReturnType<NonNullable<typeof adminProductsQuery.queryFn>>>[number];

/** Every category and subcategory, hidden ones included; products belong to subcategories. */
export const adminCategoriesQuery = queryOptions({
  queryKey: ["admin", "categories"],
  queryFn: async () => {
    const { data, error } = await supabase.from("categories").select("id,name,parent_id,sort_order").order("sort_order");
    if (error) throw failed("categories", error);
    return data;
  },
});

export const adminInquiriesQuery = queryOptions({
  queryKey: ["admin", "inquiries"],
  queryFn: async () => {
    const { data, error } = await supabase
      .from("inquiries")
      .select("id,reference_code,customer_name,company_name,email,phone,location,message,status,created_at,inquiry_items(id,product_name,quantity)")
      .order("created_at", { ascending: false })
      .limit(300);
    if (error) throw failed("inquiries", error);
    return data;
  },
});
