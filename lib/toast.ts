export type ToastType = 'ok' | 'err' | 'info';

export interface ToastMessage {
  id: string;
  msg: string;
  type: ToastType;
}

type ToastListener = (toasts: ToastMessage[]) => void;

let toastList: ToastMessage[] = [];
const listeners: Set<ToastListener> = new Set();

export const toastStore = {
  subscribe(fn: ToastListener) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
  add(msg: string, type: ToastType = 'ok') {
    const id = Math.random().toString(36).substring(2, 9);
    const item: ToastMessage = { id, msg, type };
    toastList = [...toastList, item];
    listeners.forEach((fn) => fn(toastList));

    setTimeout(() => {
      toastList = toastList.filter((t) => t.id !== id);
      listeners.forEach((fn) => fn(toastList));
    }, 3400);
  },
  remove(id: string) {
    toastList = toastList.filter((t) => t.id !== id);
    listeners.forEach((fn) => fn(toastList));
  }
};

export function toast(msg: string, type: ToastType = 'ok') {
  toastStore.add(msg, type);
}
