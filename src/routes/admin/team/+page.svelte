<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { Person } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { errorMessage } from '#lib/app/error.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import UserCombobox from '#lib/feature/user/UserCombobox.svelte'
  import UserLink from '#lib/feature/user/UserLink.svelte'
  import Placeholder from '#lib/ui/info/Placeholder.svelte'
  import { CommonList, Header } from '#lib/ui/layout/index.ts'
  import { Button, toast } from 'mono-svelte'
  import { Icon, Plus, QuestionMarkCircle, Trash } from 'svelte-hero-icons/dist'

  let { data } = $props()

  let admins = $derived(proxify(data.site.admins))

  let newAdmin = $state<Person>(),
    adding: boolean = $state(false)

  async function removeAdmin(id: number, confirm: boolean): Promise<void | number> {
    if (!confirm)
      return toast({
        content: $t('toast.removeAdminWarning'),
        action: () => removeAdmin(id, true),
      })

    if (!profile.current?.jwt) return

    try {
      const res = await client().addAdmin({
        added: false,
        person_id: id,
      })

      admins = res.admins
      toast({
        content: $t('toast.removeAdmin'),
        type: 'success',
      })
    } catch (err) {
      toast({
        content: errorMessage(err as string),
        type: 'error',
      })
    }
  }
</script>

<Header pageHeader>{$t('routes.admin.team.title')}</Header>
{#if data.site}
  <ul>
    {#if admins.length <= 0}
      <Placeholder
        icon={QuestionMarkCircle}
        title={$t('routes.admin.team.empty.title')}
        description={$t('routes.admin.team.empty.description')}
      />
    {:else}
      <CommonList items={admins}>
        {#snippet item(admin)}
          <div class="flex items-center justify-between">
            <UserLink avatar showInstance={false} user={admin.person} />
            <Button
              onclick={() => {
                removeAdmin(admin.person.id, false)
              }}
              size="square-md"
            >
              <Icon src={Trash} mini size="16" />
            </Button>
          </div>
        {/snippet}
      </CommonList>
    {/if}
  </ul>
  <form
    class="flex flex-row items-center gap-2 mt-auto w-full"
    onsubmit={async (e) => {
      e.preventDefault()
      if (!profile.current?.jwt || !newAdmin) return
      adding = true

      const res = await client().addAdmin({
        added: true,
        person_id: newAdmin.id,
      })

      toast({
        content: 'Successfully added that admin.',
        type: 'success',
      })

      admins = res.admins

      newAdmin = undefined
      adding = false
    }}
  >
    <div class="w-full min-w-0">
      <UserCombobox bind:value={newAdmin} />
    </div>
    <Button
      loading={adding}
      disabled={adding || !newAdmin}
      rounding="xl"
      color="primary"
      size="sm"
      submit
      icon={Plus}
      class="shrink-0"
    >
      {$t('common.add')}
    </Button>
  </form>
{/if}
