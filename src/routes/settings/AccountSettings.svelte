<script lang="ts">
  import { client, site } from '#lib/api/client.svelte.ts'
  import type { SaveUserSettings } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/profile.svelte.ts'
  import { errorMessage } from '#lib/app/error.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import LanguageSelector from '#lib/ui/form/LanguageSelector.svelte'
  import { Badge, Material, toast } from 'mono-svelte'
  import {
    BookOpen,
    CheckCircle,
    Cloud,
    CpuChip,
    ExclamationTriangle,
    Icon,
    Language,
  } from 'svelte-hero-icons/dist'
  import Section from './Section.svelte'
  import Setting from './Setting.svelte'
  import ToggleSetting from './ToggleSetting.svelte'

  let user = $derived(profile.current.user)
  let localUser = $derived(user?.local_user_view.local_user)
  let saving = $state<Partial<Record<keyof SaveUserSettings, boolean>>>({})

  async function saveField<K extends keyof SaveUserSettings>(
    key: K,
    value: SaveUserSettings[K],
    apply: (v: SaveUserSettings[K]) => void,
    previous: SaveUserSettings[K],
  ) {
    apply(value)
    saving[key] = true
    try {
      await client().saveUserSettings({ [key]: value })
    } catch (err) {
      apply(previous)
      toast({ content: errorMessage(err), type: 'error' })
    } finally {
      saving[key] = false
    }
  }

  function updateLocalToggle(
    key: 'show_nsfw' | 'show_bot_accounts' | 'show_read_posts' | 'auto_mark_fetched_posts_as_read',
    value: boolean,
  ) {
    if (!localUser) return
    const previous = localUser[key]
    saveField(
      key,
      value,
      (v) => {
        if (localUser && v !== undefined) localUser[key] = v
      },
      previous,
    )
  }

  function updateLanguages(next: number[]) {
    if (!user) return
    const previous = [...user.discussion_languages]
    saveField(
      'discussion_languages',
      next,
      (v) => {
        if (user && v) user.discussion_languages = v
      },
      previous,
    )
  }
</script>

{#if user && localUser}
  <Section
    title={$t('settings.sections.account')}
    description={$t('settings.sections.accountDescription')}
  >
    <ToggleSetting
      icon={ExclamationTriangle}
      disabled={saving.show_nsfw}
      bind:checked={() => localUser.show_nsfw, (v) => updateLocalToggle('show_nsfw', v)}
      title={$t('form.profile.showNSFW')}
    />
    <ToggleSetting
      icon={CpuChip}
      disabled={saving.show_bot_accounts}
      bind:checked={
        () => localUser.show_bot_accounts, (v) => updateLocalToggle('show_bot_accounts', v)
      }
      title={$t('form.profile.showBots')}
    />
    <ToggleSetting
      icon={BookOpen}
      disabled={saving.show_read_posts}
      bind:checked={() => localUser.show_read_posts, (v) => updateLocalToggle('show_read_posts', v)}
      title={$t('form.profile.showRead')}
    />
    <ToggleSetting
      icon={CheckCircle}
      disabled={saving.auto_mark_fetched_posts_as_read}
      bind:checked={
        () => localUser.auto_mark_fetched_posts_as_read,
        (v) => updateLocalToggle('auto_mark_fetched_posts_as_read', v)
      }
      title={$t('settings.lemmy.autoMarkRead.title')}
      description={$t('settings.lemmy.autoMarkRead.description')}
    />
    {#if site.data}
      <Setting icon={Language} adaptive={false}>
        {#snippet title()}
          {$t('form.profile.languages.title')}
        {/snippet}
        {#snippet description()}
          {$t('form.profile.languages.description')}
        {/snippet}
        <Material color="transparent" class="overflow-auto max-h-64">
          <LanguageSelector
            class="pt-1"
            value={user.discussion_languages}
            onchange={updateLanguages}
            disabled={saving.discussion_languages}
          />
        </Material>
      </Setting>
    {/if}
  </Section>
{/if}
