import { browser } from '$app/env'

import {
  PUBLIC_LOCK_TO_INSTANCE,
  PUBLIC_INSTANCE_URL,
  PUBLIC_INTERNAL_INSTANCE,
} from '$app/env/public'

import { profile } from './auth/index.ts'

class InstanceData {
  #instance = $derived(profile.current.instance)

  get data() {
    return this.#instance ?? DEFAULT_INSTANCE_URL
  }
}

export const instance = new InstanceData()
export const LINKED_INSTANCE_URL =
  (PUBLIC_LOCK_TO_INSTANCE ?? 'true').toLowerCase() == 'true' ? PUBLIC_INSTANCE_URL : undefined

const getDefaultInstance = (): string => {
  if (browser) {
    return PUBLIC_INSTANCE_URL || 'lemdro.id'
  } else {
    return PUBLIC_INTERNAL_INSTANCE || PUBLIC_INSTANCE_URL || 'lemdro.id'
  }
}

export const DEFAULT_INSTANCE_URL = getDefaultInstance()
