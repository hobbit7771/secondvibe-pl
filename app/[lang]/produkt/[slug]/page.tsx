import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createServerClientInstance } from "@/lib/supabase/server";
import { ProductGallery } from "@/components/products/product-gallery";
import { ProductDetails } from "@/components/products/product-details";
import { ProductCard } from "@/components/products/product-card";
import { locales, type AppLocale } from "@/i18n";
import { getBaseUrl } from "@/lib/utils";

interface Props {
  params: { lang: AppLocale; slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const supabase = createServerClientInstance();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", params.slug)
    .single();
  if (!product) return {};

  const baseUrl = getBaseUrl();
  const url = `${baseUrl}/${params.lang}/produkt/${product.slug}`;
  return {
    title: `${product.title} - ${product.price_pln} PLN | SecondVibe.pl`,
    description: product.description?.slice(0, 160),
    openGraph: {
      title: product.title,
      description: product.description ?? undefined,
      url,
      siteName: "SecondVibe.pl",
      images: [{ url: product.main_image, width: 1200, height: 630, alt: product.title }],
      locale: params.lang,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.title,
      description: product.description ?? undefined,
      images: [product.main_image],
    },
    alternates: {
      canonical: url,
      languages: {
        pl: `${baseUrl}/pl/produkt/${product.slug}`,
        uk: `${baseUrl}/uk/produkt/${product.slug}`,
        ru: `${baseUrl}/ru/produkt/${product.slug}`,
      },
    },
  };
}

export default async function ProductPage({ params }: Props) {
  if (!locales.includes(params.lang)) notFound();
  setRequestLocale(params.lang);

  const supabase = createServerClientInstance();
  const { data: product } = await supabase
    .from("products")
    .select("*")
    .eq("slug", params.slug)
    .single();

  if (!product) notFound();

  const { data: similarData } = await supabase
    .from("products")
    .select("*")
    .eq("status", "available")
    .eq("gender", product.gender)
    .eq("category", product.category)
    .neq("id", product.id)
    .limit(4);
  const similarProducts = similarData ?? [];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description: product.description,
    image: product.main_image,
    brand: {
      "@type": "Brand",
      name: product.brand,
    },
    offers: {
      "@type": "Offer",
      price: product.price_pln / 100,
      priceCurrency: "PLN",
      availability: product.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/UsedCondition",
    },
  };

  const t = await getTranslations({ locale: params.lang, namespace: "product" });

  return (
    <div className="space-y-10">
      <div className="grid gap-10 lg:grid-cols-2">
        <ProductGallery mainImage={product.main_image} images={product.images ?? []} />
        <div className="space-y-6">
          <ProductDetails product={product} locale={params.lang} />
          <section className="rounded-xl border p-4 text-sm text-muted-foreground">
            <p>{t("views", { count: product.views_count })}</p>
          </section>
        </div>
      </div>

      {similarProducts.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-semibold">{t("similarProducts")}</h2>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {similarProducts.map((similar) => (
              <ProductCard key={similar.id} product={similar} locale={params.lang} />
            ))}
          </div>
        </section>
      )}

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
