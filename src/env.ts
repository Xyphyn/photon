import { defineEnvVars } from '@sveltejs/kit/env'

// @migration-task Review dynamic environment variables. They accept missing values (`undefined`), add stricter validation where a value is required.
export const variables = defineEnvVars({
  PUBLIC_SSR_ENABLED: { public: true, schema: (input) => input },
  PUBLIC_THEME: { public: true, schema: (input) => input },
  PUBLIC_RECOMMENDED_INSTANCES: { public: true, schema: (input) => input },
  PUBLIC_XYLIGHT_MODE: { public: true, schema: (input) => input },
  PUBLIC_IMAGE_PROXY: { public: true, schema: (input) => input },
  PUBLIC_LOCK_TO_INSTANCE: { public: true, schema: (input) => input },
  PUBLIC_INSTANCE_URL: { public: true, schema: (input) => input },
  PUBLIC_INTERNAL_INSTANCE: { public: true, schema: (input) => input },
  PUBLIC_MODLOG_CARD_VIEW: { public: true, schema: (input) => input },
  PUBLIC_COLORSCHEME: { public: true, schema: (input) => input },
  PUBLIC_MIGRATE_COOKIE: { public: true, schema: (input) => input },
  PUBLIC_INSTANCE_TYPE: { public: true, schema: (input) => input },
})
