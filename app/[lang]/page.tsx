import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { createServerClientInstance } from "@/lib/supabase/server";
import { ProductCard } from "@/components/products/product-card";
import { CategoryDrawer } from "@/components/layout/category-drawer";
import { locales, type AppLocale } from "@/i18n";
import { CATEGORIES } from "@/lib/constants";

export const revalidate = 60;

export default async function HomePage({ params }: { params: { lang: AppLocale } }) {
	const lang = params.lang;
	if (!locales.includes(lang)) {
		notFound();
	}
	setRequestLocale(lang);

	const t = await getTranslations({ locale: lang, namespace: "homepage" });
	const supabase = createServerClientInstance();
	const { data: featured } = await supabase
		.from("products")
		.select("*")
		.eq("status", "available")
		.limit(8);

	return (
		<div className="space-y-12">
			<section className="grid gap-8 lg:grid-cols-2">
				<div className="space-y-6 rounded-3xl border bg-card p-10">
					<p className="text-sm uppercase tracking-wide text-muted-foreground">Second hand / premium</p>
					<h1 className="text-4xl font-bold leading-tight">{t("hero.title")}</h1>
					<p className="text-base text-muted-foreground">{t("hero.subtitle")}</p>
					<div className="flex gap-3">
						<Link href={`/${lang}/sklep`} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground">
							{t("hero.cta")}
						</Link>
						<CategoryDrawer locale={lang} />
					</div>
				</div>
				<div className="relative hidden overflow-hidden rounded-3xl bg-muted lg:block">
					<Image src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=1200&q=80" alt="Model" fill className="object-cover" />
				</div>
			</section>

			<section className="space-y-6">
				<div className="flex items-center justify-between">
					<h2 className="text-2xl font-semibold">{t("featured")}</h2>
					<Link href={`/${lang}/sklep`} className="text-sm text-muted-foreground hover:text-foreground">
						{t("newArrivals")}
					</Link>
				</div>
				<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
					{(featured ?? []).map((product) => (
						<ProductCard key={product.id} product={product} locale={lang} />
					))}
					{(!featured || featured.length === 0) && <p className="text-sm text-muted-foreground">Brak produktów</p>}
				</div>
			</section>

			<section className="space-y-6">
				<h2 className="text-2xl font-semibold">{t("popularCategories")}</h2>
				<div className="grid gap-4 md:grid-cols-3">
					{Object.values(CATEGORIES).map((category) => (
						<Link
							key={category.slug}
							href={`/${lang}/sklep?gender=${category.slug}`}
							className="group relative overflow-hidden rounded-2xl border"
						>
							<div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
							<Image src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=800&q=80" alt={category.translations.pl} width={600} height={400} className="h-48 w-full object-cover transition duration-500 group-hover:scale-105" />
							<div className="absolute bottom-4 left-4 text-white">
								<p className="text-lg font-semibold">
									{category.translations[lang as keyof typeof category.translations] ?? category.translations.pl}
								</p>
							</div>
						</Link>
					))}
				</div>
			</section>
		</div>
	);
}
