/// <reference types="vite/client" />

declare module '*.vue' {
  import type { ComponentPublicInstance } from 'vue';

  const component: ComponentPublicInstance & {
    $slots: Record<string, unknown>;
  };

  export default component;
}