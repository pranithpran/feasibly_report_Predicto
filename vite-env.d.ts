/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_OPENAPI_KEY: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}