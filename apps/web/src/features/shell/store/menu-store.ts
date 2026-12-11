import { create } from 'zustand';

interface MenuStore {
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  toggle: () => void;
}

/** The phone menu has two triggers, the header's and the docs island's, and one sheet. */
export const useMenuStore = create<MenuStore>((set) => ({
  isOpen: false,
  setIsOpen: (isOpen) => set({ isOpen }),
  toggle: () => set((state) => ({ isOpen: !state.isOpen })),
}));
