import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { locales, type AppLocale } from "@/i18n";
import { createServerClientInstance } from "@/lib/supabase/server";
import { formatDate } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ProfileForm } from "@/components/profile/profile-form";

interface Props {
  params: { lang: AppLocale };
}

export default async function ProfileOverviewPage({ params }: Props) {
  const lang = params.lang;
  if (!locales.includes(lang)) {
    notFound();
  }

  setRequestLocale(lang);
  const tProfile = await getTranslations({ locale: lang, namespace: "profile" });
  const tOrders = await getTranslations({ locale: lang, namespace: "orders" });
  const tNav = await getTranslations({ locale: lang, namespace: "navigation" });

  const supabase = createServerClientInstance();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="rounded-xl border p-6 text-center">
        <p className="text-sm text-muted-foreground">{tProfile("signInPrompt", { defaultValue: "Zaloguj się, aby zarządzać profilem." })}</p>
        <Link href={`/${lang}/login`} className="mt-4 inline-flex">
          <Button>{tNav("login")}</Button>
        </Link>
      </div>
    );
  }

  const { data: profile } = await supabase.from("users").select("name, phone, role").eq("id", user.id).maybeSingle();

  const displayName = profile?.name || user.user_metadata?.full_name || user.email;
  const memberSince = user.created_at ? formatDate(user.created_at, lang) : null;
  const initialValues = {
    name: profile?.name ?? user.user_metadata?.full_name ?? "",
    phone: profile?.phone ?? undefined,
  };

  return (
    <div className="space-y-8">
      <header className="space-y-4 rounded-xl border p-6">
        <div>
          <p className="text-sm font-semibold uppercase text-muted-foreground">{tProfile("personalInfo")}</p>
          <h1 className="text-3xl font-semibold">{displayName}</h1>
        </div>
        <div className="grid gap-4 text-sm md:grid-cols-3">
          <div>
            <p className="text-muted-foreground">{tProfile("email")}</p>
            <p className="font-medium">{user.email}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{tProfile("phone")}</p>
            <p className="font-medium">{profile?.phone ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">{tProfile("memberSince", { defaultValue: "Z nami od" })}</p>
            <p className="font-medium">{memberSince ?? "—"}</p>
          </div>
          <div>
            <p className="text-muted-foreground">ID</p>
            <p className="font-mono text-xs">{user.id}</p>
          </div>
        </div>
      </header>

      <ProfileForm
        initialValues={initialValues}
        email={user.email ?? ""}
        labels={{
          name: tProfile("name"),
          phone: tProfile("phone"),
          email: tProfile("email"),
          submit: tProfile("updateProfile"),
          helper: tProfile("helper", { defaultValue: "Uzupełnij dane, aby szybciej finalizować zamówienia." }),
          success: tProfile("success", { defaultValue: "Profil został zaktualizowany." }),
          error: tProfile("error", { defaultValue: "Nie udało się zapisać zmian." }),
          pending: tProfile("pending", { defaultValue: "Zapisywanie..." }),
        }}
      />

      <section className="grid gap-4 md:grid-cols-2">
        <QuickLinkCard
          heading={tOrders("title")}
          description={tProfile("ordersShortcut", { defaultValue: "Historia zakupów i statusy dostaw." })}
          href={`/${lang}/profil/zamowienia`}
          cta={tOrders("viewDetails")}
        />
        <QuickLinkCard
          heading={tProfile("tabs.favorites", { defaultValue: "Ulubione" })}
          description={tProfile("favoritesShortcut", { defaultValue: "Zapisane produkty i powiadomienia o dostępności." })}
          href={`/${lang}/profil/ulubione`}
          cta={tNav("favorites")}
        />
      </section>
    </div>
  );
}

interface QuickLinkCardProps {
  heading: string;
  description: string;
  href: string;
  cta: string;
}

function QuickLinkCard({ heading, description, href, cta }: QuickLinkCardProps) {
  return (
    <div className="flex items-center justify-between rounded-xl border p-4 transition hover:border-foreground">
      <div>
        <p className="text-xs font-semibold uppercase text-muted-foreground">{heading}</p>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      <Button asChild variant="outline" size="sm">
        <Link href={href}>{cta}</Link>
      </Button>
    </div>
  );
}
