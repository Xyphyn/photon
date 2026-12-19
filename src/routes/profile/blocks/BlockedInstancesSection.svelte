<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import type { Instance } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { CommonList } from '#lib/ui/layout/index.ts'
  import { Badge, Button, Combobox, Option, Select, toast } from 'mono-svelte'
  import { GlobeAlt, Icon, Plus, Trash, XMark } from 'svelte-hero-icons/dist'

  type BlockScope = 'both' | 'communities' | 'users'

  interface Props {
    communityBlocks: Instance[]
    personBlocks: Instance[]
  }

  let { communityBlocks, personBlocks }: Props = $props()

  let blockedCommunities = $derived(proxify([...communityBlocks]))
  let blockedPersons = $derived(proxify([...personBlocks]))

  let mergedInstances = $derived.by(() => {
    const map = new Map<number, { instance: Instance; communities: boolean; persons: boolean }>()
    for (const inst of blockedCommunities) {
      map.set(inst.id, { instance: inst, communities: true, persons: false })
    }
    for (const inst of blockedPersons) {
      const existing = map.get(inst.id)
      if (existing) {
        existing.persons = true
      } else {
        map.set(inst.id, { instance: inst, communities: false, persons: true })
      }
    }
    return [...map.values()].sort((a, b) => a.instance.domain.localeCompare(b.instance.domain))
  })

  let selectedInstance = $state<Instance>()
  let query = $state('')
  let scope = $state<BlockScope>('both')
  let adding = $state(false)
  let busyKey = $state<string>()

  async function searchInstances(q: string): Promise<Instance[]> {
    const res = await client().getFederatedInstances({
      kind: 'linked',
      domain_filter: q.trim() || undefined,
      limit: 20,
    })
    return res.items.map((i) => i.instance)
  }

  async function blockInstance() {
    if (!selectedInstance) return
    const target = selectedInstance
    const wantCommunities = scope === 'both' || scope === 'communities'
    const wantPersons = scope === 'both' || scope === 'users'

    await loader(
      (v) => (adding = v),
      async () => {
        const calls: Promise<unknown>[] = []
        if (wantCommunities && !blockedCommunities.some((i) => i.id === target.id)) {
          calls.push(
            client().userBlockInstanceCommunities({
              instance_id: target.id,
              block: true,
            }),
          )
        }
        if (wantPersons && !blockedPersons.some((i) => i.id === target.id)) {
          calls.push(
            client().userBlockInstancePersons({
              instance_id: target.id,
              block: true,
            }),
          )
        }

        if (calls.length > 0) {
          await Promise.all(calls)
          if (wantCommunities && !blockedCommunities.some((i) => i.id === target.id)) {
            blockedCommunities = [...blockedCommunities, target]
          }
          if (wantPersons && !blockedPersons.some((i) => i.id === target.id)) {
            blockedPersons = [...blockedPersons, target]
          }
          toast({ content: $t('toast.blockedInstance'), type: 'success' })
          profile.refreshUser()
        }

        selectedInstance = undefined
        query = ''
      },
    )
  }

  async function unblockScope(instanceId: number, targetScope: BlockScope) {
    const key = `${instanceId}:${targetScope}`
    await loader(
      (v) => (busyKey = v ? key : undefined),
      async () => {
        const calls: Promise<unknown>[] = []
        const removeCommunities =
          (targetScope === 'both' || targetScope === 'communities') &&
          blockedCommunities.some((i) => i.id === instanceId)
        const removePersons =
          (targetScope === 'both' || targetScope === 'users') &&
          blockedPersons.some((i) => i.id === instanceId)

        if (removeCommunities) {
          calls.push(
            client().userBlockInstanceCommunities({
              instance_id: instanceId,
              block: false,
            }),
          )
        }
        if (removePersons) {
          calls.push(
            client().userBlockInstancePersons({
              instance_id: instanceId,
              block: false,
            }),
          )
        }

        await Promise.all(calls)

        if (removeCommunities) {
          blockedCommunities = blockedCommunities.filter((i) => i.id !== instanceId)
        }
        if (removePersons) {
          blockedPersons = blockedPersons.filter((i) => i.id !== instanceId)
        }

        toast({ content: $t('toast.unblockedInstance'), type: 'success' })
        profile.refreshUser()
      },
    )
  }
</script>

<FormSection
  title={$t('content.instances')}
  description={$t('routes.profile.blocks.empty.instance.description')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      blockInstance()
    }}
    class="flex flex-col sm:flex-row gap-2 sm:items-center"
  >
    <div class="flex-1 min-w-0">
      <Combobox
        bind:value={selectedInstance}
        bind:query
        search={searchInstances}
        itemLabel={(inst: Instance) => inst.domain}
        itemKey={(inst: Instance) => inst.id.toString()}
        placeholder={$t('routes.profile.blocks.searchInstance')}
      >
        {#snippet selectedSnippet({ item })}
          <Icon src={GlobeAlt} size="16" micro class="shrink-0 mr-1.5 text-slate-500" />
          <span class="font-medium truncate">{item.domain}</span>
        {/snippet}
        {#snippet itemSnippet({ item })}
          <div class="flex flex-col min-w-0 flex-1">
            <span class="font-medium truncate">{item.domain}</span>
            {#if item.software}
              <span class="text-xs text-slate-500 dark:text-zinc-400 capitalize truncate">
                {item.software}
              </span>
            {/if}
          </div>
        {/snippet}
      </Combobox>
    </div>
    <div class="flex gap-2 items-center shrink-0">
      <Select bind:value={scope} class="flex-1 sm:w-auto">
        <Option value="both">{$t('routes.profile.blocks.instanceScope.both')}</Option>
        <Option value="communities">{$t('content.communities')}</Option>
        <Option value="users">{$t('content.users')}</Option>
      </Select>
      <Button
        submit
        color="primary"
        rounding="xl"
        icon={Plus}
        loading={adding}
        disabled={adding || !selectedInstance}
        class="shrink-0"
      >
        {$t('routes.profile.blocks.block')}
      </Button>
    </div>
  </form>

  {#if mergedInstances.length === 0}
    <p class="text-sm text-slate-500 dark:text-zinc-400">
      {$t('routes.profile.blocks.empty.instance.title')}
    </p>
  {:else}
    <div class="max-h-80 overflow-auto">
      <CommonList animate={false} items={mergedInstances}>
        {#snippet item(entry)}
          <div class="flex items-center justify-between gap-3">
            <div class="flex flex-col gap-1 min-w-0">
              <span class="font-medium truncate">{entry.instance.domain}</span>
              <div class="flex flex-wrap gap-1.5">
                {#if entry.communities}
                  <button
                    type="button"
                    class="cursor-pointer hover:brightness-110 transition-all"
                    disabled={busyKey !== undefined}
                    title={$t('routes.profile.blocks.unblock')}
                    onclick={() => unblockScope(entry.instance.id, 'communities')}
                  >
                    <Badge color="gray-subtle">
                      {$t('content.communities')}
                      <Icon src={XMark} size="12" micro />
                    </Badge>
                  </button>
                {/if}
                {#if entry.persons}
                  <button
                    type="button"
                    class="cursor-pointer hover:brightness-110 transition-all"
                    disabled={busyKey !== undefined}
                    title={$t('routes.profile.blocks.unblock')}
                    onclick={() => unblockScope(entry.instance.id, 'users')}
                  >
                    <Badge color="gray-subtle">
                      {$t('content.users')}
                      <Icon src={XMark} size="12" micro />
                    </Badge>
                  </button>
                {/if}
              </div>
            </div>
            <Button
              title={$t('routes.profile.blocks.unblock')}
              size="square-md"
              color="danger-subtle"
              icon={Trash}
              loading={busyKey === `${entry.instance.id}:both`}
              disabled={busyKey !== undefined}
              onclick={() => unblockScope(entry.instance.id, 'both')}
            />
          </div>
        {/snippet}
      </CommonList>
    </div>
  {/if}
</FormSection>
