import type { HomepageContent, StorefrontSettings } from '@aether/shared'

import { apiRequest } from './api'

export const storefrontApi = {
  getHomepage(signal?: AbortSignal) {
    return apiRequest<HomepageContent>('/storefront/homepage', { signal })
  },

  getSettings(signal?: AbortSignal) {
    return apiRequest<StorefrontSettings>('/storefront/settings', { signal })
  },
}
