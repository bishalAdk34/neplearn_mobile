import { create } from 'zustand';

type SignOutPromptState = {
  visible: boolean;
  hide: () => void;
};

export const useSignOutPromptStore = create<SignOutPromptState>()((set) => ({
  visible: false,
  hide: () => set({ visible: false }),
}));

/** Opens the sign-out confirmation (SignOutModal, mounted in app/_layout.tsx). */
export function confirmSignOut(): void {
  useSignOutPromptStore.setState({ visible: true });
}
