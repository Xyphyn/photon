<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { Badge, Button, TextInput, toast } from 'mono-svelte'
  import { Icon, Plus, XMark } from 'svelte-hero-icons/dist'

  interface Props {
    keywords: string[]
  }

  let { keywords }: Props = $props()

  let blocked = $derived(proxify([...keywords]))
  let input = $state('')
  let saving = $state(false)

  async function saveKeywords(next: string[]) {
    await loader(
      (v) => (saving = v),
      async () => {
        await client().saveUserSettings({ blocking_keywords: next })
        blocked = next
        toast({ content: $t('toast.saveSettings'), type: 'success' })
        profile.refreshUser()
      },
    )
  }

  async function addKeyword() {
    const trimmed = input.trim()
    if (!trimmed) return

    if (blocked.some((k) => k.toLowerCase() === trimmed.toLowerCase())) {
      input = ''
      return
    }

    const next = [...blocked, trimmed]
    input = ''
    await saveKeywords(next)
  }

  async function removeKeyword(keyword: string) {
    await saveKeywords(blocked.filter((k) => k !== keyword))
  }
</script>

<FormSection
  title={$t('routes.profile.blocks.keywords.title')}
  description={$t('routes.profile.blocks.keywords.description')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      addKeyword()
    }}
    class="flex gap-2 items-center"
  >
    <div class="flex-1 min-w-0">
      <TextInput
        bind:value={input}
        placeholder={$t('routes.profile.blocks.keywords.placeholder')}
        disabled={saving}
      />
    </div>
    <Button
      submit
      color="primary"
      rounding="xl"
      icon={Plus}
      loading={saving}
      disabled={saving || input.trim().length === 0}
      class="shrink-0"
    >
      {$t('common.add')}
    </Button>
  </form>

  {#if blocked.length === 0}
    <p class="text-sm text-slate-500 dark:text-zinc-400">
      {$t('routes.profile.blocks.keywords.empty')}
    </p>
  {:else}
    <div class="flex flex-wrap gap-2">
      {#each blocked as keyword (keyword)}
        <button
          type="button"
          class="cursor-pointer hover:brightness-110 transition-all disabled:opacity-50"
          disabled={saving}
          title={$t('common.remove')}
          onclick={() => removeKeyword(keyword)}
        >
          <Badge color="gray-subtle" class="py-1! px-2.5!">
            {keyword}
            <Icon src={XMark} size="14" micro />
          </Badge>
        </button>
      {/each}
    </div>
  {/if}
</FormSection>
