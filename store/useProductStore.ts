import { create } from 'zustand';
import { products } from '@/lib/products';

interface ProductState {
  selected: string;
  /** true once a visitor picks a product themselves, which stops the autoplay */
  userPicked: boolean;
  select: (slug: string, byUser?: boolean) => void;
}

export const useProductStore = create<ProductState>()((set) => ({
  selected: products[0].slug,
  userPicked: false,
  select: (slug, byUser = true) =>
    set((state) => ({ selected: slug, userPicked: state.userPicked || byUser })),
}));
