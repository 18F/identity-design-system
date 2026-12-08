export * from '@uswds/uswds';

/** Lifecycle shared by the net-new NDS behaviors (mirrors the USWDS behavior interface). */
export interface NDSBehavior {
  on(root?: ParentNode): void;
  off(): void;
}

export const inputOtp: NDSBehavior;
export const personalKey: NDSBehavior;
export function showCopyFeedback(control: Element, options?: { resetAfter?: number }): void;
export function resetCopyFeedback(control: Element): void;
export const search: Omit<typeof import('@uswds/uswds')['search'], 'on' | 'off'> & {
  on(root?: HTMLElement | Document): void;
  off(root?: HTMLElement | Document): void;
};
export const animatedMedia: NDSBehavior;
export const authEntry: NDSBehavior;
export const officialBanner: NDSBehavior;
export const pageFooter: NDSBehavior;
export const progress: NDSBehavior;
export const mfaOptions: NDSBehavior;
export const nativeModal: NDSBehavior;
export const toast: { on(root?: HTMLElement): void; off(root?: HTMLElement): void };
export const popoverMenu: NDSBehavior;
export const siteHeader: NDSBehavior;
export const ndsFileInput: NDSBehavior;
export const inputSsn: NDSBehavior;
export const phoneInput: NDSBehavior;
export const clipboardButton: NDSBehavior;
export const connectedServices: NDSBehavior;
export const totpSetup: NDSBehavior;
