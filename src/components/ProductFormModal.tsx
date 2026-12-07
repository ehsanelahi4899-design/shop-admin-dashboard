import { useState } from 'react';
import { useAppDispatch, useAppSelector } from '../hooks';
import { validateProductForm, type ProductFormErrors, type ProductFormValues } from '../lib/utils';
import { addProduct, editProduct } from '../store/productsSlice';
import { pushToast } from '../store/uiSlice';
import { CATEGORIES } from '../data/seed';
import type { Category, Product } from '../types';
import { Modal } from './ui';

const emptyValues: ProductFormValues = { name: '', sku: '', category: '', price: '', stock: '' };

function Field({
  label,
  error,
  children,
  htmlFor,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  htmlFor: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-slate-700">
        {label}
      </label>
      {children}
      {error && (
        <p className="mt-1 text-xs font-medium text-rose-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

const inputClass = (hasError: boolean) =>
  `w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:ring-2 ${
    hasError ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-100' : 'border-slate-300 focus:border-indigo-500 focus:ring-indigo-100'
  }`;

export default function ProductFormModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const dispatch = useAppDispatch();
  const saving = useAppSelector((s) => s.products.saving);
  const [values, setValues] = useState<ProductFormValues>(
    product
      ? { name: product.name, sku: product.sku, category: product.category, price: String(product.price), stock: String(product.stock) }
      : emptyValues,
  );
  const [errors, setErrors] = useState<ProductFormErrors>({});

  const set = (key: keyof ProductFormValues, value: string) => {
    setValues((v) => ({ ...v, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const onSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    const validation = validateProductForm(values);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const payload = {
      name: values.name.trim(),
      sku: values.sku.trim().toUpperCase(),
      category: values.category as Category,
      price: Number(values.price),
      stock: Number(values.stock),
    };

    try {
      if (product) {
        await dispatch(editProduct({ id: product.id, patch: payload })).unwrap();
        dispatch(pushToast('success', `"${payload.name}" was updated.`));
      } else {
        await dispatch(addProduct(payload)).unwrap();
        dispatch(pushToast('success', `"${payload.name}" was added to the catalogue.`));
      }
      onClose();
    } catch {
      dispatch(pushToast('error', 'Could not save the product. Please try again.'));
    }
  };

  return (
    <Modal title={product ? `Edit ${product.name}` : 'Add a product'} onClose={onClose}>
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <Field label="Product name" error={errors.name} htmlFor="pf-name">
          <input id="pf-name" value={values.name} onChange={(e) => set('name', e.target.value)} placeholder="Aurora Wireless Headphones" className={inputClass(Boolean(errors.name))} autoFocus />
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="SKU" error={errors.sku} htmlFor="pf-sku">
            <input id="pf-sku" value={values.sku} onChange={(e) => set('sku', e.target.value)} placeholder="AU-1001" className={inputClass(Boolean(errors.sku))} />
          </Field>
          <Field label="Category" error={errors.category} htmlFor="pf-category">
            <select id="pf-category" value={values.category} onChange={(e) => set('category', e.target.value)} className={inputClass(Boolean(errors.category))}>
              <option value="">Select…</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Price (€)" error={errors.price} htmlFor="pf-price">
            <input id="pf-price" inputMode="decimal" value={values.price} onChange={(e) => set('price', e.target.value)} placeholder="129.99" className={inputClass(Boolean(errors.price))} />
          </Field>
          <Field label="Stock" error={errors.stock} htmlFor="pf-stock">
            <input id="pf-stock" inputMode="numeric" value={values.stock} onChange={(e) => set('stock', e.target.value)} placeholder="42" className={inputClass(Boolean(errors.stock))} />
          </Field>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50">
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? 'Saving…' : product ? 'Save changes' : 'Add product'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
