import { ImageResponse } from "next/og";
import { createServerClientInstance } from "@/lib/supabase/server";
import { locales, type AppLocale } from "@/i18n";

export const runtime = "edge";

export async function GET(request: Request, { params }: { params: { lang: AppLocale; slug: string } }) {
  if (!locales.includes(params.lang)) {
    return new ImageResponse(<div />, { width: 1200, height: 630 });
  }

  const supabase = createServerClientInstance();
  const { data: product } = await supabase.from("products").select("title, price_pln, main_image").eq("slug", params.slug).single();

  return new ImageResponse(
    <div
      style={{
        display: "flex",
        height: "100%",
        width: "100%",
        background: "#0c111d",
        color: "white",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
        fontSize: 48,
        padding: 60,
      }}
    >
      <div style={{ fontSize: 32, opacity: 0.7 }}>SecondVibe.pl</div>
      <div style={{ fontWeight: 700, textAlign: "center", marginTop: 30 }}>{product?.title ?? "Second hand fashion"}</div>
      {product && <div style={{ fontSize: 36, marginTop: 20 }}>{(product.price_pln / 100).toFixed(2)} PLN</div>}
    </div>,
    { width: 1200, height: 630 }
  );
}
