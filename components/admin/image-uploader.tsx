"use client";

import { useCallback, useRef, useState } from "react";
import { UploadCloud, Star, Trash2 } from "lucide-react";
import { uploadProductImage } from "@/lib/supabase/storage";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  value: string[];
  onChange: (urls: string[]) => void;
  cover?: string | null;
  onCoverChange?: (url: string | null) => void;
  maxFiles?: number;
}

export function ImageUploader({ value, onChange, cover, onCoverChange, maxFiles = 6 }: ImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [error, setError] = useState<string | null>(null);

  const remainingSlots = Math.max(0, maxFiles - value.length);

  const handleFiles = useCallback(
    async (files: FileList | null) => {
      if (!files?.length || remainingSlots === 0) {
        return;
      }

      const queue = Array.from(files).slice(0, remainingSlots);

      setUploading(true);
      setProgress({ current: 0, total: queue.length });
      setError(null);

      const uploaded: string[] = [];

      try {
        for (const file of queue) {
          const pathSafeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "").toLowerCase();
          const randomPart = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : Math.random().toString(36).slice(2);
          const path = `products/${Date.now()}-${randomPart}-${pathSafeName}`;
          const url = await uploadProductImage(file, path);
          uploaded.push(url);
          setProgress((prev) => ({ ...prev, current: prev.current + 1 }));
        }

        if (uploaded.length) {
          const nextValue = [...value, ...uploaded];
          onChange(nextValue);
          if (!cover && onCoverChange) {
            onCoverChange(uploaded[0]);
          }
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Nie udało się przesłać pliku.";
        setError(message);
      } finally {
        setUploading(false);
        setProgress({ current: 0, total: 0 });
        if (inputRef.current) {
          inputRef.current.value = "";
        }
      }
    },
    [cover, onChange, onCoverChange, remainingSlots, value]
  );

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    void handleFiles(event.target.files);
  }, [handleFiles]);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setIsDragging(false);
      void handleFiles(event.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    if (!isDragging) {
      setIsDragging(true);
    }
  }, [isDragging]);

  const handleDragLeave = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  }, []);

  const removeImage = (url: string) => {
    const nextValue = value.filter((item) => item !== url);
    onChange(nextValue);
    if (cover === url && onCoverChange) {
      onCoverChange(nextValue[0] ?? null);
    }
  };

  const isAtLimit = remainingSlots === 0;

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-6 text-center transition",
          isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/40",
          isAtLimit && "pointer-events-none opacity-60"
        )}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input ref={inputRef} type="file" accept="image/*" multiple className="hidden" onChange={handleInputChange} />
        <UploadCloud className="h-10 w-10 text-muted-foreground" aria-hidden />
        <p className="mt-3 text-sm font-semibold">Przeciągnij i upuść zdjęcia</p>
        <p className="text-xs text-muted-foreground">Obsługiwane są JPG, PNG, WebP. Limit {maxFiles} plików.</p>
        <div className="mt-4 flex gap-2">
          <Button type="button" variant="outline" onClick={() => inputRef.current?.click()} disabled={uploading || isAtLimit}>
            {uploading ? "Przesyłanie..." : "Wybierz pliki"}
          </Button>
          <Button type="button" variant="ghost" disabled>
            {value.length}/{maxFiles}
          </Button>
        </div>
        {uploading && progress.total > 0 && <p className="mt-2 text-xs text-muted-foreground">Wgrano {progress.current} z {progress.total}</p>}
        {isAtLimit && <p className="mt-2 text-xs text-muted-foreground">Osiągnięto limit plików.</p>}
        {error && <p className="mt-2 text-xs text-destructive">{error}</p>}
      </div>

      {value.length > 0 && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {value.map((url) => (
            <li key={url} className="group relative overflow-hidden rounded-xl border bg-muted">
              <img src={url} alt="Podgląd" className="h-40 w-full object-cover" loading="lazy" />
              <div className="absolute inset-0 flex items-start justify-end gap-2 p-2 opacity-0 transition group-hover:opacity-100">
                <Button
                  type="button"
                  size="icon"
                  variant={cover === url ? "default" : "secondary"}
                  className="h-8 w-8"
                  onClick={() => onCoverChange?.(url)}
                  title="Ustaw jako okładka"
                >
                  <Star className="h-4 w-4" />
                </Button>
                <Button type="button" size="icon" variant="destructive" className="h-8 w-8" onClick={() => removeImage(url)} title="Usuń">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {cover === url && <span className="absolute left-2 top-2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">Okładka</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
