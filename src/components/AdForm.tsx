import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, ArrowRight, Check, ImagePlus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  ALGERIA_WILAYAS,
  formatDzd,
  getCommunesForWilaya,
  isValidAlgerianPhone,
  PAYMENT_OPTIONS,
} from "@/lib/algeria-locations";
import { useAuth } from "@/lib/auth";
import { useI18n } from "@/lib/i18n";
import {
  fetchCategories,
  fetchDeliveryCompanies,
  fetchPlatformSettings,
  getLocalizedCategoryName,
  getLocalizedDeliveryName,
  uploadMarketplaceFile,
  type AdCondition,
  type AdRow,
} from "@/lib/marketplace";

export interface AdFormValues {
  title: string;
  description: string;
  price: number;
  negotiable: boolean;
  condition: AdCondition;
  category_id: string;
  wilaya: string;
  commune: string;
  phone: string | null;
  whatsapp: string | null;
  delivery_options: string[];
  payment_options: string[];
  images: string[];
}

interface AdFormProps {
  initial?: AdRow;
  submitLabel: string;
  onSubmit: (values: AdFormValues) => Promise<void>;
}

export function AdForm({ initial, submitLabel, onSubmit }: AdFormProps): React.JSX.Element {
  const { userId, profile, isBanned } = useAuth();
  const { lang, t } = useI18n();
  const { data: categories = [] } = useQuery({ queryKey: ["categories"], queryFn: fetchCategories });
  const { data: deliveryCompanies = [] } = useQuery({
    queryKey: ["delivery-companies"],
    queryFn: () => fetchDeliveryCompanies(false),
  });
  const { data: settings } = useQuery({
    queryKey: ["platform-settings"],
    queryFn: fetchPlatformSettings,
  });
  const maxImages = settings?.max_images_per_ad ?? 8;

  const [title, setTitle] = useState(initial?.title ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [price, setPrice] = useState(initial !== undefined ? String(initial.price) : "");
  const [negotiable, setNegotiable] = useState(initial?.negotiable ?? false);
  const [condition, setCondition] = useState<AdCondition>(initial?.condition ?? "USED");
  const [categoryId, setCategoryId] = useState(initial?.category_id ?? "");
  const [wilaya, setWilaya] = useState(initial?.wilaya ?? profile?.wilaya ?? "Algiers");
  const [commune, setCommune] = useState(initial?.commune ?? profile?.commune ?? "");
  const [phone, setPhone] = useState(initial?.phone ?? profile?.phone ?? "");
  const [whatsapp, setWhatsapp] = useState(initial?.whatsapp ?? profile?.whatsapp ?? "");
  const [deliveryOptions, setDeliveryOptions] = useState<string[]>(initial?.delivery_options ?? ["hand_to_hand"]);
  const [paymentOptions, setPaymentOptions] = useState<string[]>(initial?.payment_options ?? ["cash"]);
  const [images, setImages] = useState<string[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const communes = getCommunesForWilaya(wilaya);
  const steps: readonly Array<{ num: 1 | 2 | 3; label: string }> = [
    { num: 1, label: t("stepDetails") },
    { num: 2, label: t("stepPricingLocation") },
    { num: 3, label: t("stepPhotosPublish") },
  ];

  function toggleArray(list: string[], id: string, setter: (v: string[]) => void): void {
    if (list.includes(id)) {
      setter(list.filter((item) => item !== id));
    } else {
      setter([...list, id]);
    }
  }

  function validateStep(current: 1 | 2): boolean {
    if (current === 1) {
      if (title.trim().length < 4) {
        toast.error("Title must be at least 4 characters");
        return false;
      }
      const resolvedCategory = categoryId === "" ? (categories[0]?.id ?? "") : categoryId;
      if (resolvedCategory === "") {
        toast.error("Please select a category");
        return false;
      }
      if (description.trim().length < 10) {
        toast.error("Description must be at least 10 characters");
        return false;
      }
      return true;
    }
    const numericPrice = Number(price);
    if (price.trim() === "" || !Number.isFinite(numericPrice) || numericPrice < 0) {
      toast.error("Enter a valid price in DZD");
      return false;
    }
    if (phone.trim() !== "" && !isValidAlgerianPhone(phone.trim())) {
      toast.error("Enter a valid Algerian phone number (e.g. 0550 12 34 56)");
      return false;
    }
    if (whatsapp.trim() !== "" && !isValidAlgerianPhone(whatsapp.trim())) {
      toast.error("Enter a valid Algerian WhatsApp number");
      return false;
    }
    return true;
  }

  function handleNext(): void {
    if (step === 1 && validateStep(1)) {
      setStep(2);
    } else if (step === 2 && validateStep(2)) {
      setStep(3);
    }
  }

  function handleBack(): void {
    if (step === 2) {
      setStep(1);
    } else if (step === 3) {
      setStep(2);
    }
  }

  async function handleFiles(e: React.ChangeEvent<HTMLInputElement>): Promise<void> {
    if (userId === null || e.target.files === null) {
      return;
    }
    const files = Array.from(e.target.files).slice(0, maxImages - images.length);
    if (files.length === 0) {
      return;
    }
    setUploading(true);
    try {
      const uploaded = await Promise.all(files.map((file) => uploadMarketplaceFile(userId, file, "ads")));
      setImages((prev) => [...prev, ...uploaded]);
      toast.success(`${uploaded.length} image(s) uploaded`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Image upload failed");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  async function handleFormSubmit(e: React.SyntheticEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    if (step !== 3) {
      handleNext();
      return;
    }
    if (isBanned) {
      toast.error("Your account is restricted from publishing or editing listings");
      return;
    }
    if (!validateStep(1) || !validateStep(2)) {
      return;
    }
    const numericPrice = Number(price);
    const resolvedCategory = categoryId === "" ? (categories[0]?.id ?? "") : categoryId;

    setSubmitting(true);
    try {
      await onSubmit({
        title: title.trim(),
        description: description.trim(),
        price: numericPrice,
        negotiable,
        condition,
        category_id: resolvedCategory,
        wilaya,
        commune,
        phone: phone.trim() === "" ? null : phone.trim(),
        whatsapp: whatsapp.trim() === "" ? null : whatsapp.trim(),
        delivery_options: deliveryOptions,
        payment_options: paymentOptions,
        images,
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        void handleFormSubmit(e);
      }}
      className="bg-card border border-border rounded-3xl p-6 sm:p-8 shadow-card space-y-6"
    >
      <ol className="grid grid-cols-3 gap-2 sm:gap-4">
        {steps.map((item) => {
          const isCurrent = step === item.num;
          const isCompleted = step > item.num;
          return (
            <li key={item.num}>
              <button
                type="button"
                onClick={() => {
                  if (item.num < step) {
                    setStep(item.num);
                  }
                }}
                className={
                  isCurrent
                    ? "w-full flex items-center gap-2.5 p-3 rounded-2xl border-2 border-brand-pink bg-secondary text-start transition-colors"
                    : isCompleted
                      ? "w-full flex items-center gap-2.5 p-3 rounded-2xl border border-brand-pink/40 bg-muted text-start cursor-pointer hover:bg-secondary/60 transition-colors"
                      : "w-full flex items-center gap-2.5 p-3 rounded-2xl border border-border bg-muted/50 text-start text-muted-foreground cursor-default"
                }
              >
                <span
                  className={
                    isCurrent || isCompleted
                      ? "w-7 h-7 rounded-full bg-brand-gradient text-primary-foreground text-xs font-bold flex items-center justify-center shrink-0"
                      : "w-7 h-7 rounded-full bg-background border border-border text-xs font-bold flex items-center justify-center shrink-0"
                  }
                >
                  {isCompleted ? <Check size={14} /> : item.num}
                </span>
                <span className="text-xs sm:text-sm font-bold truncate">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ol>

      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold mb-1.5">Title</label>
              <input
                type="text"
                required
                minLength={4}
                maxLength={120}
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                }}
                placeholder="e.g. Renault Clio 4 GT Line 2019 — Very Clean"
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Category</label>
              <select
                required
                value={categoryId === "" ? (categories[0]?.id ?? "") : categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-muted border border-border text-sm outline-none"
              >
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getLocalizedCategoryName(cat, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Condition</label>
              <select
                value={condition}
                onChange={(e) => {
                  const v = e.target.value;
                  if (v === "NEW" || v === "USED" || v === "REFURBISHED") {
                    setCondition(v);
                  }
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-muted border border-border text-sm outline-none"
              >
                <option value="NEW">New</option>
                <option value="USED">Used</option>
                <option value="REFURBISHED">Refurbished</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Description</label>
            <textarea
              required
              minLength={10}
              rows={5}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
              }}
              placeholder="Describe condition, specifications, warranty, or meeting location..."
              className="w-full p-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
            />
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5">Price (DZD / DA)</label>
              <input
                type="number"
                required
                min={0}
                step={1}
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                }}
                placeholder="25000"
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
              />
            </div>

            <div className="flex items-end pb-2.5">
              <label className="inline-flex items-center gap-2 text-sm font-medium cursor-pointer">
                <input
                  type="checkbox"
                  checked={negotiable}
                  onChange={(e) => {
                    setNegotiable(e.target.checked);
                  }}
                  className="rounded border-border"
                />
                Price is negotiable
              </label>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Wilaya (69 Wilayas)</label>
              <select
                required
                value={wilaya}
                onChange={(e) => {
                  setWilaya(e.target.value);
                  setCommune("");
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-muted border border-border text-sm outline-none"
              >
                {ALGERIA_WILAYAS.map((w) => (
                  <option key={w.code} value={w.name}>
                    {w.code} - {lang === "ar" ? w.nameAr : w.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Commune</label>
              <select
                value={commune}
                onChange={(e) => {
                  setCommune(e.target.value);
                }}
                className="w-full h-11 px-3.5 rounded-xl bg-muted border border-border text-sm outline-none"
              >
                <option value="">Select commune</option>
                {communes.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">Phone Number (Algeria)</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                }}
                placeholder="0550 12 34 56"
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1.5">WhatsApp Number (optional)</label>
              <input
                type="tel"
                value={whatsapp}
                onChange={(e) => {
                  setWhatsapp(e.target.value);
                }}
                placeholder="0550 12 34 56"
                className="w-full h-11 px-4 rounded-xl bg-muted border border-border text-sm outline-none focus:border-brand-pink"
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold">Delivery Companies & Options</p>
            <div className="flex flex-wrap gap-2">
              {deliveryCompanies.map((company) => {
                const active = deliveryOptions.includes(company.slug);
                return (
                  <button
                    key={company.id}
                    type="button"
                    onClick={() => {
                      toggleArray(deliveryOptions, company.slug, setDeliveryOptions);
                    }}
                    className={
                      active
                        ? "px-3.5 py-2 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold"
                        : "px-3.5 py-2 rounded-full bg-muted text-foreground/80 border border-border text-xs font-medium"
                    }
                  >
                    {getLocalizedDeliveryName(company, lang)}
                    {company.base_fee_dzd > 0 ? ` · ${formatDzd(company.base_fee_dzd, lang)}` : ""}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-semibold">Payment Options</p>
            <div className="flex flex-wrap gap-2">
              {PAYMENT_OPTIONS.map((opt) => {
                const active = paymentOptions.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      toggleArray(paymentOptions, opt.id, setPaymentOptions);
                    }}
                    className={
                      active
                        ? "px-3.5 py-2 rounded-full bg-brand-gradient text-primary-foreground text-xs font-semibold"
                        : "px-3.5 py-2 rounded-full bg-muted text-foreground/80 border border-border text-xs font-medium"
                    }
                  >
                    {opt[lang]}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div className="space-y-3">
            <label className="block text-sm font-bold">Photos (up to {maxImages})</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {images.map((url) => (
                <div key={url} className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-border bg-muted">
                  <img src={url} alt="" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => {
                      setImages((prev) => prev.filter((item) => item !== url));
                    }}
                    aria-label="Remove image"
                    className="absolute top-2 end-2 w-7 h-7 rounded-full bg-dark-surface/80 text-primary-foreground flex items-center justify-center"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              ))}
              {images.length < maxImages && (
                <label className="aspect-[4/3] rounded-2xl border-2 border-dashed border-border hover:border-brand-pink bg-muted/60 flex flex-col items-center justify-center gap-1.5 cursor-pointer text-muted-foreground hover:text-brand-pink transition-colors">
                  <ImagePlus size={22} />
                  <span className="text-xs font-semibold">{uploading ? "Uploading..." : "Add Photos"}</span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={uploading}
                    onChange={(e) => {
                      void handleFiles(e);
                    }}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          <div className="rounded-2xl bg-muted border border-border p-4 space-y-1 text-sm">
            <p className="font-bold text-foreground">{title.trim()}</p>
            <p className="text-brand-pink font-extrabold">
              {formatDzd(Number(price) || 0, lang)}
              {negotiable ? ` · ${t("negotiable")}` : ""}
            </p>
            <p className="text-xs text-muted-foreground">
              {wilaya}
              {commune === "" ? "" : ` — ${commune}`} · {images.length} photo(s)
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 pt-2 border-t border-border">
        {step === 1 ? (
          <div />
        ) : (
          <button
            type="button"
            onClick={handleBack}
            className="px-5 h-11 rounded-xl border border-border bg-muted hover:bg-accent text-sm font-semibold inline-flex items-center gap-2"
          >
            <ArrowLeft size={16} /> {t("previousStep")}
          </button>
        )}

        {step === 3 ? (
          <button
            type="submit"
            disabled={submitting || uploading || isBanned}
            className="px-8 h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-bold shadow-card hover:opacity-95 disabled:opacity-60"
          >
            {submitting ? "Saving..." : submitLabel}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="px-6 h-11 rounded-xl bg-brand-gradient text-primary-foreground text-sm font-bold shadow-card hover:opacity-95 inline-flex items-center gap-2"
          >
            {t("nextStep")} <ArrowRight size={16} />
          </button>
        )}
      </div>
    </form>
  );
}