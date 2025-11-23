"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema } from "@/lib/validations";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ImageUploader } from "@/components/admin/image-uploader";
import type { z } from "zod";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CATEGORIES, CONDITIONS, PRODUCT_STATUSES } from "@/lib/constants";

type ProductFormValues = z.infer<typeof productSchema>;

const BASE_DEFAULTS: ProductFormValues = {
  title: "",
  slug: "",
  description: "",
  price_pln: 0,
  original_price_pln: undefined,
  category: "",
  subcategory: undefined,
  gender: "women",
  brand: "",
  size: "",
  condition: "excellent",
  status: "available",
  main_image: "",
  images: [],
  colors: [],
};

const DESCRIPTION_TEMPLATES = [
  {
    key: "jacket",
    label: "Szablon: kurtka",
    value: "Dwurzędowa kurtka z wyselekcjonowanych materiałów. Podszewka z delikatnej wiskozy, detale premium, stan idealny.",
  },
  {
    key: "shoes",
    label: "Szablon: obuwie",
    value: "Skórzane buty po pełnej renowacji, komfortowa wkładka i antypoślizgowa podeszwa. Idealne na sezon przejściowy.",
  },
  {
    key: "accessories",
    label: "Szablon: akcesoria",
    value: "Dodatki klasy premium: wysokiej jakości materiał, subtelne ślady użytkowania, produkt gotowy do noszenia.",
  },
];

export function ProductForm({ defaultValues, onSubmit }: { defaultValues?: Partial<ProductFormValues>; onSubmit: (values: ProductFormValues) => Promise<void>; }) {
  const form = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      ...BASE_DEFAULTS,
      ...defaultValues,
    },
  });

  const [descriptionTemplate, setDescriptionTemplate] = useState<string | null>(null);
  const [colorsDraft, setColorsDraft] = useState(() => (defaultValues?.colors ?? []).join(", "));
  const gallery = useWatch({ control: form.control, name: "images" }) ?? [];
  const mainImage = useWatch({ control: form.control, name: "main_image" }) ?? "";
  const selectedCategory = form.watch("category") || "";

  const categoryOptions = useMemo(() => Object.values(CATEGORIES).map((category) => ({ value: category.slug, label: category.translations.pl })), []);
  const subcategoryOptions = useMemo(() => {
    if (!selectedCategory || !(selectedCategory in CATEGORIES)) {
      return [];
    }
    const collection = CATEGORIES[selectedCategory as keyof typeof CATEGORIES];
    return collection?.subcategories ?? [];
  }, [selectedCategory]);

  const handleImagesChange = (urls: string[]) => {
    form.setValue("images", urls, { shouldDirty: true });
    if (!form.getValues("main_image") && urls[0]) {
      form.setValue("main_image", urls[0], { shouldDirty: true });
    }
  };

  const handleCoverChange = (url: string | null) => {
    form.setValue("main_image", url ?? "", { shouldDirty: true });
  };

  const handleSlugGenerate = () => {
    const titleValue = form.getValues("title");
    if (!titleValue) {
      return;
    }
    const slugValue = titleValue
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .replace(/--+/g, "-");
    form.setValue("slug", slugValue, { shouldDirty: true });
  };

  const applyTemplate = (value: string) => {
    form.setValue("description", value, { shouldDirty: true });
    setDescriptionTemplate(value);
  };

  const renderError = (field: keyof ProductFormValues) => {
    const message = form.formState.errors[field]?.message;
    if (!message) return null;
    return <p className="text-xs text-destructive">{String(message)}</p>;
  };

  useEffect(() => {
    if (!defaultValues) {
      return;
    }
    form.reset({
      ...BASE_DEFAULTS,
      ...defaultValues,
    });
    setColorsDraft((defaultValues.colors ?? []).join(", "));
    setDescriptionTemplate(null);
  }, [defaultValues, form]);

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
      <div className="grid gap-6 lg:grid-cols-[2fr,1.3fr]">
        <section className="space-y-4">
          <div>
            <label className="text-sm font-medium">Nazwa</label>
            <Input placeholder="Vintage denim jacket" {...form.register("title")}
              autoComplete="off" />
            {renderError("title")}
          </div>
          <div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <label className="text-sm font-medium">Slug</label>
              <Button type="button" variant="ghost" size="sm" onClick={handleSlugGenerate}>
                Generuj
              </Button>
            </div>
            <Input placeholder="vintage-denim-jacket" {...form.register("slug")}
              autoComplete="off" />
            {renderError("slug")}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <label className="font-medium">Opis</label>
              {DESCRIPTION_TEMPLATES.map((template) => (
                <Button key={template.key} type="button" size="sm" variant={descriptionTemplate === template.value ? "default" : "outline"} onClick={() => applyTemplate(template.value)}>
                  {template.label}
                </Button>
              ))}
            </div>
            <textarea placeholder="Opis produktu" className="mt-2 min-h-[150px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm" {...form.register("description")} />
            {renderError("description")}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Cena (PLN)</label>
              <Input type="number" min={0} step={1} {...form.register("price_pln", {
                valueAsNumber: true,
              })} />
              {renderError("price_pln")}
            </div>
            <div>
              <label className="text-sm font-medium">Cena oryginalna</label>
              <Input type="number" min={0} step={1} placeholder="opcjonalnie" {...form.register("original_price_pln", {
                setValueAs: (value) => (value === "" || value === null ? undefined : Number(value)),
              })} />
              {renderError("original_price_pln")}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Kategoria</label>
              <Select value={selectedCategory || undefined} onValueChange={(value) => {
                form.setValue("category", value, { shouldDirty: true });
                form.setValue("subcategory", undefined, { shouldDirty: true });
              }}>
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz kategorię" />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {renderError("category")}
            </div>
            <div>
              <label className="text-sm font-medium">Płeć</label>
              <Select value={form.watch("gender") ?? "women"} onValueChange={(value) => form.setValue("gender", value as ProductFormValues["gender"], { shouldDirty: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="Segment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="women">Women</SelectItem>
                  <SelectItem value="men">Men</SelectItem>
                  <SelectItem value="kids">Kids</SelectItem>
                  <SelectItem value="unisex">Unisex</SelectItem>
                </SelectContent>
              </Select>
              {renderError("gender")}
            </div>
          </div>

          {subcategoryOptions.length > 0 && (
            <div>
              <label className="text-sm font-medium">Subkategoria</label>
              <Select value={form.watch("subcategory") ?? undefined} onValueChange={(value) => form.setValue("subcategory", value as ProductFormValues["subcategory"], { shouldDirty: true })}>
                <SelectTrigger>
                  <SelectValue placeholder="Wybierz subkategorię" />
                </SelectTrigger>
                <SelectContent>
                  {subcategoryOptions.map((option) => (
                    <SelectItem key={option.slug} value={option.slug}>
                      {option.translations.pl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {renderError("subcategory")}
            </div>
          )}

          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <label className="text-sm font-medium">Stan</label>
              <Select value={form.watch("condition") ?? "excellent"} onValueChange={(value) => form.setValue("condition", value as ProductFormValues["condition"], { shouldDirty: true })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CONDITIONS.map((condition) => (
                    <SelectItem key={condition} value={condition}>
                      {condition}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {renderError("condition")}
            </div>
            <div>
              <label className="text-sm font-medium">Status</label>
              <Select value={form.watch("status") ?? "available"} onValueChange={(value) => form.setValue("status", value as ProductFormValues["status"], { shouldDirty: true })}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRODUCT_STATUSES.map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {renderError("status")}
            </div>
            <div>
              <label className="text-sm font-medium">Rozmiar</label>
              <Input placeholder="np. M / 39" {...form.register("size")} />
              {renderError("size")}
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Marka</label>
              <Input placeholder="np. Levi's" {...form.register("brand")} />
              {renderError("brand")}
            </div>
            <div>
              <label className="text-sm font-medium">Kolory (po przecinku)</label>
              <Input placeholder="beżowy, kremowy" value={colorsDraft} onChange={(event) => {
                const raw = event.target.value;
                setColorsDraft(raw);
                const parsed = raw
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean);
                form.setValue("colors", parsed.length ? parsed : undefined, { shouldDirty: true });
              }} />
            </div>
          </div>

        </section>

        <section className="space-y-3">
          <div className="space-y-2">
            <p className="text-sm font-medium">Galeria & okładka</p>
            <ImageUploader value={gallery} onChange={handleImagesChange} cover={mainImage} onCoverChange={handleCoverChange} />
            {renderError("main_image")}
          </div>
          {gallery.length > 0 && <p className="text-xs text-muted-foreground">Okładka jest używana na karcie produktu i w listingach. Ustaw ją klikając gwiazdkę.</p>}
        </section>
      </div>
      <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-muted-foreground">Przed publikacją upewnij się, że wszystkie pola są uzupełnione, a zdjęcia spełniają wytyczne.</p>
        <Button type="submit" className="min-w-[180px]" disabled={form.formState.isSubmitting}>
          {form.formState.isSubmitting ? "Zapisywanie..." : "Zapisz produkt"}
        </Button>
      </div>
    </form>
  );
}
