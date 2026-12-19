<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { Person } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import UserCombobox from '#lib/feature/user/UserCombobox.svelte'
  import UserLink from '#lib/feature/user/UserLink.svelte'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { CommonList } from '#lib/ui/layout/index.ts'
  import { Button, toast } from 'mono-svelte'
  import { Plus, Trash } from 'svelte-hero-icons/dist'

  interface Props {
    users: Person[]
  }

  let { users }: Props = $props()

  let blocked = $derived(proxify([...users]))
  let selectedUser = $state<Person>()
  let query = $state('')
  let adding = $state(false)
  let unblockingId = $state<number>()

  async function blockUser() {
    if (!selectedUser) return
    const target = selectedUser

    if (blocked.some((u) => u.id === target.id)) {
      selectedUser = undefined
      query = ''
      return
    }

    await loader(
      (v) => (adding = v),
      async () => {
        await client().blockPerson({
          block: true,
          person_id: target.id,
        })

        blocked = [target, ...blocked]
        selectedUser = undefined
        query = ''
        toast({ content: $t('toast.blockUser'), type: 'success' })
        profile.refreshUser()
      },
    )
  }

  async function unblockUser(id: number) {
    await loader(
      (v) => (unblockingId = v ? id : undefined),
      async () => {
        await client().blockPerson({
          block: false,
          person_id: id,
        })

        blocked = blocked.filter((u) => u.id !== id)
        toast({ content: $t('toast.unblockUser'), type: 'success' })
        profile.refreshUser()
      },
    )
  }
</script>

<FormSection
  title={$t('content.users')}
  description={$t('routes.profile.blocks.empty.user.description')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      blockUser()
    }}
    class="flex gap-2 items-center"
  >
    <div class="flex-1 min-w-0">
      <UserCombobox
        hideOwnUser
        bind:value={selectedUser}
        bind:query
        placeholder={$t('routes.profile.blocks.searchUser')}
      />
    </div>
    <Button
      submit
      color="primary"
      rounding="xl"
      icon={Plus}
      loading={adding}
      disabled={adding || !selectedUser}
      class="shrink-0"
    >
      {$t('routes.profile.blocks.block')}
    </Button>
  </form>

  {#if blocked.length === 0}
    <p class="text-sm text-slate-500 dark:text-zinc-400">
      {$t('routes.profile.blocks.empty.user.title')}
    </p>
  {:else}
    <div class="max-h-80 overflow-auto">
      <CommonList animate={false} items={blocked}>
        {#snippet item(user)}
          <div class="flex items-center justify-between gap-3">
            <UserLink avatar avatarSize={32} showInstance {user} />
            <Button
              title={$t('routes.profile.blocks.unblock')}
              size="square-md"
              color="danger-subtle"
              icon={Trash}
              loading={unblockingId === user.id}
              disabled={unblockingId === user.id}
              onclick={() => unblockUser(user.id)}
            />
          </div>
        {/snippet}
      </CommonList>
    </div>
  {/if}
</FormSection>
