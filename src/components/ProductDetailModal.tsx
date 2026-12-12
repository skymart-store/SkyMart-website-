import { useState } from 'react';
import { Check, Minus, Plus, X } from 'lucide-react';
import { formatCurrency, getCategoryLabel, Translations } from '../i18n';
import { Language, Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (product: Product, variant: string, qty: number) => void;
  lang: Language;
  t: Translations;
}

export function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
  lang,
  t,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [justAdded, setJustAdded] = useState(false);

  if (!product) return null;

  const variants =
    product.variants.length > 0
      ? product.variants
      : [lang === 'bn' ? product.unitBn : product.unitEn];
  const activeVariant =
    selectedVariant && variants.includes(selectedVariant) ? selectedVariant : variants[0];

  const title = lang === 'bn' ? product.nameBn : product.nameEn;
  const description = lang === 'bn' ? product.descriptionBn : product.descriptionEn;
  const unit = lang === 'bn' ? product.unitBn : product.unitEn;

  const handleAdd = () => {
    onAddToCart(product, activeVariant, qty);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-3xl bg-white border border-zinc-200 rounded-xl shadow-2xl overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="relative aspect-[4/3] md:aspect-auto md:h-full bg-[#F3F1EC]">
          <ProductVisual imageUrl={product.imageUrl} alt={title} className="h-full w-full" />
        </div>

        <div className="p-6 md:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="text-xs text-zinc-500 flex items-center gap-2">
                <span className="uppercase tracking-wider font-medium">
                  {getCategoryLabel(product.category, lang)}
                </span>
                <span aria-hidden="true">·</span>
                <span>{unit}</span>
                <span aria-hidden="true">·</span>
                <span className={product.inStock ? 'text-[#14532D] font-medium' : 'text-red-600'}>
                  {product.inStock ? t.inStock : t.outOfStock}
                </span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[40px] min-w-[40px] -mt-2 -mr-2 flex items-center justify-center rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100"
                aria-label="Close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-2xl font-semibold text-zinc-900 leading-snug">{title}</h3>
            <p className="text-xl font-semibold text-zinc-900 tabular-nums">
              {formatCurrency(product.price)}
            </p>
            <p className="text-sm text-zinc-600 leading-relaxed">{description}</p>

            {/* Variant Selector */}
            <div className="space-y-2 pt-2">
              <span className="block text-xs font-medium text-zinc-700">{t.selectOption}</span>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => (
                  <button
                    key={variant}
                    type="button"
                    onClick={() => setSelectedVariant(variant)}
                    className={`min-h-[40px] px-3.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      activeVariant === variant
                        ? 'border-[#14532D] bg-[#14532D] text-white'
                        : 'border-zinc-300 bg-white text-zinc-700 hover:border-zinc-400'
                    }`}
                  >
                    {variant}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-zinc-100 flex items-center gap-3">
            <div className="inline-flex items-center border border-zinc-300 rounded-lg overflow-hidden">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="min-w-[42px] min-h-[44px] flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                aria-label="Decrease quantity"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm font-semibold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
                className="min-w-[42px] min-h-[44px] flex items-center justify-center text-zinc-700 hover:bg-zinc-100"
                aria-label="Increase quantity"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              disabled={!product.inStock}
              onClick={handleAdd}
              className="flex-1 min-h-[44px] px-5 py-2.5 bg-[#14532D] hover:bg-[#166534] disabled:bg-zinc-300 text-white text-sm font-semibold rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {justAdded ? (
                <>
                  <Check className="w-4 h-4" />
                  <span>{t.addedToBag}</span>
                </>
              ) : (
                <span>{product.inStock ? t.addToBag : t.outOfStock}</span>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
