import { DEFAULT_CLIENT_TYPE, type ClientType } from '#lib/api/base.ts'
import { client, site } from '#lib/api/client.svelte.ts'
import type { Community, GetSiteResponse, MyUserInfo } from '#lib/api/types/index.ts'
import { publishedToDate } from '#lib/ui/util/date.ts'
import { browser } from '$app/env'
import { PUBLIC_INSTANCE_URL, PUBLIC_MIGRATE_COOKIE } from '$app/env/public'
import { toast } from 'mono-svelte'
import { errorMessage } from '../error.ts'
import { t } from '../i18n/index.ts'
import { DEFAULT_INSTANCE_URL } from '../instance.svelte.ts'
import { instanceToURL, moveItem } from '../util.svelte.ts'
import { InboxService } from './inbox.svelte.ts'

function getFromStorage<T>(key: string): T | undefined {
  if (!browser) return

  const lc = localStorage.getItem(key)

  if (!lc) return undefined

  return JSON.parse(lc)
}

function setFromStorage<T>(key: string, item: T, stringify: boolean = true) {
  if (!browser) return
  return localStorage.setItem(key, stringify ? JSON.stringify(item) : (item as string))
}

export interface ProfileInfo {
  id: number
  instance: string
  jwt?: string
  user?: MyUserInfo
  username?: string
  avatar?: string
  favorites?: Community[]
  color?: string
  client: ClientType
}

/**
 * What gets stored in localstorage.
 */
interface ProfileData {
  profiles: ProfileInfo[]
  // should be named currentId
  profile: number
}

const getCookie = (key: string): string | undefined => {
  if (!browser) return undefined

  return document?.cookie
    ?.split(';')
    .map((c) => c.trim())
    .find((c) => c.split('=')?.[0] == key)
    ?.split('=')?.[1]
}

export class Profile {
  private static readonly DONATION_CHECK_TIMEOUT = 3 * 1000
  private static readonly DONATION_REMINDER_INTERVAL = 375 * 24 * 60 * 60 * 1000

  meta = $state<ProfileData>(
    getFromStorage<ProfileData>('profileData') ?? {
      profiles: [
        {
          id: 1,
          instance: DEFAULT_INSTANCE_URL,
          username: 'Guest',
          color: '#505050',
          client: DEFAULT_CLIENT_TYPE,
        },
      ],
      profile: 1,
    },
  )
  #current = $derived(
    this.meta.profiles.find((i) => i.id == this.meta.profile) ?? this.getDefaultProfile(),
  )
  client = $derived(
    client({
      auth: this.#current.jwt,
      clientType: this.#current.client,
      instanceURL: this.#current.instance,
    }),
  )

  inbox: InboxService = $state(new InboxService(this))

  getDefaultProfile(): ProfileInfo {
    return {
      id: -1,
      instance: DEFAULT_INSTANCE_URL,
      client: DEFAULT_CLIENT_TYPE,
    }
  }

  constructor() {
    this.initCookieMigrate()
    this.donationPoll(Profile.DONATION_CHECK_TIMEOUT)
  }

  get current() {
    return this.#current
  }
  set current(value) {
    if (!value) return
    const index = this.meta.profiles.findLastIndex((i) => i.id === value.id)
    if (index != -1) this.meta.profiles[index] = value
  }

  private async initCookieMigrate() {
    if (!(PUBLIC_MIGRATE_COOKIE && this.meta.profiles.length == 0 && PUBLIC_INSTANCE_URL)) return

    const jwt = getCookie('jwt')

    if (!jwt) return

    const result = await this.add(jwt, PUBLIC_INSTANCE_URL ?? '', DEFAULT_CLIENT_TYPE)

    if (result)
      toast({
        content: 'Your instance migrated frontends, and your account was transferred.',
        type: 'success',
      })
  }

  private donationPoll(delay: number) {
    return setTimeout(() => {
      if (this.current.user?.local_user_view.local_user.last_donation_notification_at) {
        const donationDate = publishedToDate(
          this.current.user?.local_user_view.local_user.last_donation_notification_at,
        )
        if (Date.now() - donationDate.getTime() > Profile.DONATION_REMINDER_INTERVAL) {
          toast({
            content: t.get('toast.lemmyDonate'),
            duration: 3600 * 1000,
            long: true,
          })

          // lemmy js client donation dialog is broken
          fetch(`${instanceToURL(this.current.instance)}/api/v3/user/donation_dialog_shown`, {
            method: 'POST',
            headers: {
              authorization: `Bearer ${this.current.jwt}`,
            },
          })
        }
      }
    }, delay)
  }

  async fetchUserData() {
    const startId = this.#current.id
    if (this.#current.jwt) {
      site.data = undefined

      const res = await fetchUserContext(
        this.#current.jwt,
        this.#current.instance,
        this.#current.client,
      )

      if (!res?.user)
        toast({
          content:
            "Your account's instance did not return your user data. Your login may have expired.",
          type: 'error',
        })

      // TODO update authentication handling to not be this dynamic
      if (this.#current.id != startId) {
        console.error('profile was switched too fast, ID mismatch')
        return
      }

      site.data = res?.site
      this.#current.user = res?.user
      if (this.current.user) {
        this.#current.avatar = res?.user?.local_user_view.person.avatar
        this.#current.username = res?.user?.local_user_view.person.name
      }
      this.inbox.init()
    } else {
      if (browser) {
        site.data = undefined
        client({ instanceURL: this.#current.instance })
          .getSite()
          .then((res) => (site.data = res))
      }
    }

    return this
  }

  async add(jwt: string, instance: string, type: ClientType) {
    try {
      const user = await fetchUserContext(jwt, instance, type)
      if (!user?.user) {
        throw new Error('No user data received')
      }

      const id = Math.max(...this.meta.profiles.map((p) => p.id), 0) + 1
      this.meta.profiles.unshift({
        id,
        instance,
        jwt,
        username: user.user.local_user_view.person.name,
        avatar: user.user.local_user_view.person.avatar,
        client: type,
      })
      this.meta.profile = id
      return user
    } catch (err) {
      toast({
        content: errorMessage(err as string),
        type: 'error',
      })
      return null
    }
  }

  remove(id: number) {
    this.meta.profiles.splice(
      this.meta.profiles.findIndex((p) => p.id == id),
      1,
    )
    if (id == this.meta.profile) this.meta.profile = -1
  }

  move(id: number, up: boolean) {
    try {
      const index = this.meta.profiles.findIndex((i) => i.id == id)
      this.meta.profiles = moveItem(this.meta.profiles, index, index + (up ? -1 : 1))
    } catch {
      /* empty */
    }
  }

  isMod(community?: Community): boolean {
    if (!community) return (this.#current.user?.moderates.length ?? 0) > 0
    if (community.local && this.isAdmin) return true
    return this.#current.user?.moderates.some((m) => m.community.id === community.id) ?? false
  }

  get isAdmin(): boolean {
    return (
      site.data?.admins.some((i) => i.person.id == this.#current.user?.local_user_view.person.id) ??
      false
    )
  }

  subscribed(community: Community): boolean {
    return this.#current.user?.follows.some((i) => i.community.id == community.id) ?? false
  }

  get isDefaultProfile(): boolean {
    return !this.#current.jwt && this.#current.instance == DEFAULT_INSTANCE_URL
  }

  async refreshUser() {
    if (!this.#current.jwt) return
    this.#current.user = await this.client.getMyUser()
  }

  mainEffect = $effect.root(() => {
    // Sync with localStorage
    $effect(() => {
      const serialized = {
        ...this.meta,
        profiles: this.meta.profiles.map((p) => serializeUser(p)),
      }

      setFromStorage('profileData', serialized)

      // no more profiles left
      if (serialized.profiles.length == 0) {
        this.meta.profiles = [this.getDefaultProfile()]
        this.meta.profile = 1
      }
    })

    $effect(() => {
      this.fetchUserData()
    })
  })
}

export const profile = new Profile()

async function fetchUserContext(
  jwt: string,
  instance: string,
  type: ClientType,
): Promise<{ user?: MyUserInfo; site: GetSiteResponse } | undefined> {
  const site = client({
    instanceURL: instance,
    auth: jwt,
    clientType: type,
  }).getSite()
  // TODO now that user and site are separated, we can remove getting the site from user context
  // TODO this will result in duplicate API calls for the site in lemmy v3 and piefed
  const myUserPromise = client({ instanceURL: instance, auth: jwt, clientType: type }).getMyUser()

  const timer = setTimeout(
    () =>
      toast({
        content: `Still loading your user data...`,
        type: 'warning',
        loading: true,
      }),
    5000,
  )

  const user = await myUserPromise
    .then((r) => {
      clearTimeout(timer)

      return r
    })
    .catch((e) => {
      toast({ content: `Failed to fetch user data. ${e}` })
    })

  if (!user) return

  return { user, site: await site }
}

function serializeUser(user: ProfileInfo): ProfileInfo {
  return {
    ...user,
    user: undefined,
  }
}
