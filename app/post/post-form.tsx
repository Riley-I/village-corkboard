"use client";

import { ImagePlus, X } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState } from "react";

import { createListing, type PostField, type PostState } from "@/app/post/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  EXCHANGE_LABELS,
  MAX_PHOTOS,
  PAYMENT_LABELS,
  type ExchangeType,
  type PaymentMethod,
} from "@/lib/listings";

const initialState: PostState = { status: "idle" };

type Option = { id: string; name: string };

type PostFormProps = {
  categories: Option[];
  villages: Option[];
  homeVillageId: string;
};

type Photo = { file: File; preview: string };

const fieldClass = "mt-2 h-12 w-full bg-paper px-4";
const selectClass =
  "mt-2 h-12 w-full rounded-xl border border-input bg-paper px-4 text-base";
const labelClass = "block text-sm font-semibold";
const hintClass = "mt-1 text-sm text-muted-foreground";

/** Shrinks a photo in the browser, so uploads stay small. */
async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", 0.85)
  );

  if (!blob) throw new Error("encode failed");

  return new File([blob], "photo.jpg", { type: "image/jpeg" });
}

export function PostForm({ categories, villages, homeVillageId }: PostFormProps) {
  const [state, formAction, pending] = useActionState(createListing, initialState);
  const [exchangeType, setExchangeType] = useState<ExchangeType>("sale");
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [photoMessage, setPhotoMessage] = useState("");
  const [processing, setProcessing] = useState(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const photosRef = useRef(photos);

  // Free the preview images when the photos change or the form goes away.
  useEffect(() => {
    photosRef.current = photos;
  }, [photos]);
  useEffect(() => () => photosRef.current.forEach((p) => URL.revokeObjectURL(p.preview)), []);

  const errors = state.errors ?? {};
  const describedBy = (field: PostField, hint?: string) =>
    [hint, errors[field] ? `${field}-error` : null].filter(Boolean).join(" ") || undefined;
  const invalid = (field: PostField) => (errors[field] ? true : undefined);
  const showPrice = exchangeType === "sale" || exchangeType === "open";
  const showTrade = exchangeType === "trade" || exchangeType === "open";

  async function addPhotos(files: FileList | null) {
    if (!files?.length) return;

    const room = MAX_PHOTOS - photos.length;
    const chosen = [...files].slice(0, room);
    setPhotoMessage(files.length > room ? `Only ${MAX_PHOTOS} photos fit, so we kept the first ${room}.` : "");
    setProcessing(true);

    const added: Photo[] = [];

    for (const file of chosen) {
      try {
        const small = await shrinkPhoto(file);
        added.push({ file: small, preview: URL.createObjectURL(small) });
      } catch {
        setPhotoMessage("One photo couldn't be opened. Try a JPEG or PNG.");
      }
    }

    setPhotos((current) => [...current, ...added].slice(0, MAX_PHOTOS));
    setProcessing(false);

    if (fileInput.current) fileInput.current.value = "";
  }

  function removePhoto(index: number) {
    setPhotos((current) => {
      URL.revokeObjectURL(current[index].preview);
      return current.filter((_, i) => i !== index);
    });
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    // Send the shrunk photos instead of the originals. Without JavaScript the
    // form still posts normally.
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    formData.delete("photos");
    photos.forEach((photo) => formData.append("photos", photo.file));
    startTransition(() => formAction(formData));
  }

  return (
    <form action={formAction} onSubmit={handleSubmit} noValidate className="space-y-7">
      <fieldset>
        <legend className={labelClass}>I&apos;m…</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {[
            ["offer", "Offering something"],
            ["wanted", "Looking for something"],
          ].map(([value, label]) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 border-garden/15 bg-paper px-3 has-checked:border-garden has-checked:bg-secondary"
            >
              <input type="radio" name="listingType" value={value} defaultChecked={value === "offer"} className="size-4 accent-garden" />
              <span className="font-medium">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="title" className={labelClass}>Title</label>
        <Input
          id="title"
          name="title"
          required
          maxLength={120}
          placeholder="Backyard eggs"
          aria-invalid={invalid("title")}
          aria-describedby={describedBy("title")}
          className={fieldClass}
        />
        <FieldError field="title" errors={errors} />
      </div>

      <div>
        <label htmlFor="categoryId" className={labelClass}>Category</label>
        <select
          id="categoryId"
          name="categoryId"
          required
          defaultValue=""
          aria-invalid={invalid("categoryId")}
          aria-describedby={describedBy("categoryId")}
          className={selectClass}
        >
          <option value="" disabled>Choose a category</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <FieldError field="categoryId" errors={errors} />
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <p id="description-hint" className={hintClass}>
          What it is, how it was grown or made, and when it&apos;s available.
        </p>
        <textarea
          id="description"
          name="description"
          rows={5}
          maxLength={4000}
          aria-invalid={invalid("description")}
          aria-describedby={describedBy("description", "description-hint")}
          className="mt-2 w-full rounded-xl border border-input bg-paper px-4 py-3 text-base"
        />
        <FieldError field="description" errors={errors} />
      </div>

      <fieldset>
        <legend className={labelClass}>How would you like to exchange it?</legend>
        <div className="mt-2 grid grid-cols-2 gap-2">
          {(Object.keys(EXCHANGE_LABELS) as ExchangeType[]).map((value) => (
            <label
              key={value}
              className="flex min-h-12 cursor-pointer items-center gap-2 rounded-xl border-2 border-garden/15 bg-paper px-3 has-checked:border-garden has-checked:bg-secondary"
            >
              <input
                type="radio"
                name="exchangeType"
                value={value}
                checked={exchangeType === value}
                onChange={() => setExchangeType(value)}
                className="size-4 accent-garden"
              />
              <span className="font-medium">{EXCHANGE_LABELS[value]}</span>
            </label>
          ))}
        </div>
        <FieldError field="exchangeType" errors={errors} />
      </fieldset>

      {showPrice && (
        <div>
          <label htmlFor="price" className={labelClass}>
            Price in dollars{" "}
            {exchangeType === "open" && <span className="font-normal text-muted-foreground">(optional)</span>}
          </label>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 mt-1 -translate-y-1/2 font-mono text-muted-foreground" aria-hidden="true">$</span>
            <Input
              id="price"
              name="price"
              inputMode="decimal"
              autoComplete="off"
              placeholder="6.00"
              aria-invalid={invalid("price")}
              aria-describedby={describedBy("price")}
              className={`${fieldClass} pl-8 font-mono`}
            />
          </div>
          <FieldError field="price" errors={errors} />

          <fieldset className="mt-4">
            <legend className="text-sm font-semibold">Payment you accept</legend>
            <p className={hintClass}>You and your neighbour pay each other directly.</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {(Object.keys(PAYMENT_LABELS) as PaymentMethod[]).map((value) => (
                <label key={value} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border-2 border-garden/15 bg-paper px-3 has-checked:border-garden">
                  <input type="checkbox" name="paymentMethods" value={value} defaultChecked={value !== "other"} className="size-4 accent-garden" />
                  {PAYMENT_LABELS[value]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      )}

      {showTrade && (
        <div>
          <label htmlFor="willTradeFor" className={labelClass}>
            What would you trade for?{" "}
            {exchangeType === "open" && <span className="font-normal text-muted-foreground">(optional)</span>}
          </label>
          <Input
            id="willTradeFor"
            name="willTradeFor"
            maxLength={300}
            placeholder="Baking, firewood or garden help"
            aria-invalid={invalid("willTradeFor")}
            aria-describedby={describedBy("willTradeFor")}
            className={fieldClass}
          />
          <FieldError field="willTradeFor" errors={errors} />
        </div>
      )}

      <div>
        <label htmlFor="quantity" className={labelClass}>
          How much <span className="font-normal text-muted-foreground">(optional)</span>
        </label>
        <Input
          id="quantity"
          name="quantity"
          maxLength={60}
          placeholder="2 dozen, or about 5 lb"
          aria-invalid={invalid("quantity")}
          aria-describedby={describedBy("quantity")}
          className={fieldClass}
        />
        <FieldError field="quantity" errors={errors} />
      </div>

      <div>
        <label htmlFor="villageId" className={labelClass}>Community</label>
        <p id="village-hint" className={hintClass}>Just the town. Never your address.</p>
        <select
          id="villageId"
          name="villageId"
          required
          defaultValue={homeVillageId}
          aria-invalid={invalid("villageId")}
          aria-describedby={describedBy("villageId", "village-hint")}
          className={selectClass}
        >
          {villages.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
        <FieldError field="villageId" errors={errors} />
      </div>

      <div>
        <p className={labelClass} id="photos-label">
          Photos <span className="font-normal text-muted-foreground">(up to {MAX_PHOTOS}, optional)</span>
        </p>
        <p id="photos-hint" className={hintClass}>
          We remove location and camera details from every photo.
        </p>

        {photos.length > 0 && (
          <ul className="mt-3 grid grid-cols-4 gap-2" aria-label="Chosen photos">
            {photos.map((photo, index) => (
              <li key={photo.preview} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                <img src={photo.preview} alt={`Photo ${index + 1}`} className="aspect-square w-full rounded-lg border-2 border-garden/15 object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(index)}
                  className="absolute -right-2 -top-2 flex size-11 items-center justify-center"
                  aria-label={`Remove photo ${index + 1}`}
                >
                  <span className="flex size-7 items-center justify-center rounded-full bg-garden text-cream">
                    <X className="size-4" aria-hidden="true" />
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {photos.length < MAX_PHOTOS && (
          <label className="mt-3 flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-garden/30 bg-paper px-4 font-medium text-garden focus-within:outline focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-garden">
            <ImagePlus className="size-5" aria-hidden="true" />
            {processing ? "Preparing photos…" : "Add photos"}
            <input
              ref={fileInput}
              type="file"
              name="photos"
              accept="image/jpeg,image/png,image/webp,image/heic,image/heif"
              multiple
              disabled={processing}
              onChange={(e) => addPhotos(e.target.files)}
              aria-labelledby="photos-label"
              aria-describedby={describedBy("photos", "photos-hint")}
              className="sr-only"
            />
          </label>
        )}
        <p role="status" className="mt-2 text-sm text-muted-foreground">{photoMessage}</p>
        <FieldError field="photos" errors={errors} />
      </div>

      <div className="rounded-xl border-2 border-harvest bg-harvest/25 p-4 text-sm leading-6">
        <strong>Keep it safe:</strong> don&apos;t put your address or phone number
        in a listing. Arrange details by message, and meet somewhere public.
      </div>

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-lg border-2 border-destructive bg-paper p-4 font-medium text-destructive">
          {state.message}
        </p>
      )}

      <Button type="submit" size="lg" disabled={pending || processing} className="w-full">
        {pending ? "Posting…" : "Post listing"}
      </Button>
    </form>
  );
}

function FieldError({ field, errors }: { field: PostField; errors: PostState["errors"] & object }) {
  if (!errors[field]) return null;

  return (
    <p id={`${field}-error`} className="mt-2 text-sm font-medium text-destructive">
      {errors[field]}
    </p>
  );
}
