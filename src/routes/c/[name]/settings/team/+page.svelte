<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { CommunityModeratorView, Person } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import { repos } from '#lib/feature/feeds/repo.svelte.ts'
  import UserAutocomplete from '#lib/feature/user/UserAutocomplete.svelte'
  import UserLink from '#lib/feature/user/UserLink.svelte'
  import Fixate from '#lib/ui/generic/Fixate.svelte'
  import Placeholder from '#lib/ui/info/Placeholder.svelte'
  import { CommonList, Header } from '#lib/ui/layout/index.ts'
  import { action, Badge, Button, modal, toast } from 'mono-svelte'
  import { Plus, Trash, Users } from 'svelte-hero-icons/dist'
  import type { PageProps } from './$types'

  let { data }: PageProps = $props()

  let community = $derived(repos.communities.get(data.community.community_view))
  let moderators = $derived(proxify(data.community.moderators))

  let selectedUser = $state<Person>()
  let searchQuery = $state('')
  let addingModerator = $state(false)
  let removingId = $state<number>()

  function syncSelfModStatus(nextModerators: CommunityModeratorView[]) {
    if (!profile.current.user) return
    const selfId = profile.current.user.local_user_view.person.id
    const isNowMod = nextModerators.some((m) => m.moderator.id == selfId)
    const idx = profile.current.user.moderates.findIndex(
      (m) => m.community.id == community.community.id,
    )

    if (isNowMod && idx == -1) {
      profile.current.user.moderates.push({
        community: community.community,
        moderator: profile.current.user.local_user_view.person,
      })
    } else if (!isNowMod && idx != -1) {
      profile.current.user.moderates.splice(idx, 1)
    }
  }

  function addModerator() {
    if (!profile.current?.jwt) return
    if (!selectedUser) {
      toast({
        content: $t('toast.failFindUser'),
        type: 'warning',
      })
      return
    }

    const target = selectedUser
    return loader(
      (v) => (addingModerator = v),
      async () => {
        const res = await client().addModToCommunity({
          added: true,
          person_id: target.id,
          community_id: community.community.id,
        })

        moderators = res.moderators
        syncSelfModStatus(res.moderators)
        selectedUser = undefined
        searchQuery = ''

        toast({
          content: $t('toast.addMod'),
          type: 'success',
        })
      },
    )
  }

  function removeMod(moderator: Person) {
    if (!profile.current?.jwt) return

    return loader(
      (v) => (removingId = v ? moderator.id : undefined),
      async () => {
        const res = await client().addModToCommunity({
          added: false,
          community_id: community.community.id,
          person_id: moderator.id,
        })

        moderators = res.moderators
        syncSelfModStatus(res.moderators)

        toast({
          content: $t('toast.updateMods'),
          type: 'success',
        })
      },
    )
  }

  function confirmRemove(moderator: Person) {
    const isSelf = moderator.id == profile.current.user?.local_user_view.person.id

    modal({
      title: $t('common.remove'),
      body: isSelf
        ? $t('routes.community.settings.confirmRemoveSelf', {
            community: community.community.name,
          })
        : $t('routes.community.settings.confirmRemoveMod', {
            user: moderator.display_name ?? moderator.name,
          }),
      type: 'error',
      actions: [
        action({
          content: $t('common.cancel'),
          close: true,
        }),
        action({
          content: $t('common.remove'),
          action: () => removeMod(moderator),
          type: 'danger',
          icon: Trash,
          close: true,
        }),
      ],
    })
  }
</script>

<Header pageHeader>{$t('routes.community.settings.team')}</Header>

{#if moderators.length <= 0}
  <Placeholder
    icon={Users}
    title={$t('routes.community.settings.teamEmpty.title')}
    description={$t('routes.community.settings.teamEmpty.description')}
  />
{:else}
  <CommonList items={moderators}>
    {#snippet item(mod)}
      {@const isSelf = mod.moderator.id == profile.current.user?.local_user_view.person.id}
      <div class="flex items-center gap-3 justify-between">
        <div class="flex items-center gap-2 min-w-0">
          <UserLink avatar avatarSize={32} showInstance user={mod.moderator} />
          {#if isSelf}
            <Badge color="blue-subtle" class="shrink-0">
              {$t('routes.community.settings.you')}
            </Badge>
          {/if}
        </div>
        <Button
          size="square-md"
          color="danger-subtle"
          icon={Trash}
          loading={removingId == mod.moderator.id}
          disabled={removingId == mod.moderator.id}
          onclick={() => confirmRemove(mod.moderator)}
        />
      </div>
    {/snippet}
  </CommonList>
{/if}

<Fixate styling placement="bottom">
  <form
    onsubmit={(e) => {
      e.preventDefault()
      addModerator()
    }}
    class="flex gap-2 w-full items-center"
  >
    <div class="w-full">
      <UserAutocomplete
        bind:q={searchQuery}
        bind:selected={selectedUser}
        listing_type="all"
        placeholder={$t('routes.community.settings.searchModerator')}
        onselect={(p) => {
          selectedUser = p
        }}
      />
    </div>
    <Button
      loading={addingModerator}
      disabled={addingModerator || !selectedUser}
      rounding="xl"
      color="primary"
      submit
      icon={Plus}
      class="shrink-0"
    >
      {$t('common.add')}
    </Button>
  </form>
</Fixate>
