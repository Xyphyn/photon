<script lang="ts">
  import { client, site } from '#lib/api/client.svelte.ts'
  import type { CommunityVisibility, VoteSettings } from '#lib/api/types/index.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import MarkdownEditor from '#lib/app/markdown/MarkdownEditor.svelte'
  import { communityLink, fullCommunityName, loader } from '#lib/app/util.svelte.ts'
  import { proxify } from '#lib/app/util/reactivity.svelte.ts'
  import { uploadStrategy } from '#lib/ui/form/files/file-upload.svelte.ts'
  import FileUpload from '#lib/ui/form/files/FileUpload.svelte'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import FreeTextInput from '#lib/ui/form/FreeTextInput.svelte'
  import Avatar from '#lib/ui/generic/Avatar.svelte'
  import Fixate from '#lib/ui/generic/Fixate.svelte'
  import { Header } from '#lib/ui/layout/index.ts'
  import { goto } from '$app/navigation'
  import {
    action,
    Badge,
    Button,
    Material,
    Menu,
    MenuButton,
    modal,
    Option,
    Select,
    Switch,
    TextInput,
    toast,
  } from 'mono-svelte'
  import type { Snippet } from 'svelte'
  import {
    ArrowUturnLeft,
    DocumentPlus,
    EyeSlash,
    GlobeAlt,
    Home,
    Icon,
    Key,
    LockClosed,
    NoSymbol,
    Plus,
    Trash,
    Users,
    XMark,
  } from 'svelte-hero-icons/dist'
  import type { CommunityModel } from './community-model.svelte.ts'

  interface Props {
    community?: CommunityModel
    languages?: number[]
    formtitle?: Snippet
  }

  let { community, languages, formtitle }: Props = $props()

  let form = $derived(
    proxify({
      name: community?.community.name ?? '',
      title: community?.community.title ?? community?.community.name ?? '',
      summary: community?.community.summary ?? '',
      sidebar: community?.community.sidebar ?? '',
      nsfw: community?.community.nsfw ?? false,
      posting_restricted_to_mods: community?.community.posting_restricted_to_mods ?? false,
      visibility: (community?.community.visibility ?? 'public') as CommunityVisibility,
      discussion_languages: [...(languages ?? [])],
      post_upvotes: (community?.community.post_upvotes ?? 'all') as VoteSettings,
      post_downvotes: (community?.community.post_downvotes ?? 'all') as VoteSettings,
      comment_upvotes: (community?.community.comment_upvotes ?? 'all') as VoteSettings,
      comment_downvotes: (community?.community.comment_downvotes ?? 'all') as VoteSettings,
    }),
  )

  let formEl = $state<HTMLFormElement>()
  let submitting = $state(false)
  let deleting = $state(false)

  const visibilityOptions: { value: CommunityVisibility; icon: typeof GlobeAlt }[] = [
    { value: 'public', icon: GlobeAlt },
    { value: 'unlisted', icon: EyeSlash },
    { value: 'local_only_public', icon: Home },
    { value: 'local_only_private', icon: LockClosed },
    { value: 'private', icon: Key },
  ]

  const voteOptions: { value: VoteSettings; icon: typeof GlobeAlt }[] = [
    { value: 'all', icon: GlobeAlt },
    { value: 'local', icon: Home },
    { value: 'subscribed', icon: Users },
    { value: 'disable', icon: NoSymbol },
  ]

  const submit = () => {
    if (!profile.current?.jwt) return
    if ((!community && form.name.trim() == '') || form.title.trim() == '') return

    return loader(
      (v) => (submitting = v),
      async () => {
        if (community) {
          await community.edit({
            title: form.title,
            summary: form.summary,
            sidebar: form.sidebar,
            nsfw: form.nsfw,
            posting_restricted_to_mods: form.posting_restricted_to_mods,
            visibility: form.visibility,
            discussion_languages: form.discussion_languages,
            post_upvotes: form.post_upvotes,
            post_downvotes: form.post_downvotes,
            comment_upvotes: form.comment_upvotes,
            comment_downvotes: form.comment_downvotes,
          })

          toast({
            content: $t('toast.updatedCommunity'),
            type: 'success',
          })
        } else {
          const res = await client().createCommunity({
            name: form.name,
            title: form.title,
            summary: form.summary || undefined,
            sidebar: form.sidebar || undefined,
            nsfw: form.nsfw,
            posting_restricted_to_mods: form.posting_restricted_to_mods,
            visibility: form.visibility,
            discussion_languages: form.discussion_languages,
            post_upvotes: form.post_upvotes,
            post_downvotes: form.post_downvotes,
            comment_upvotes: form.comment_upvotes,
            comment_downvotes: form.comment_downvotes,
          })

          profile.refreshUser()

          toast({
            content: $t('toast.updatedCommunity'),
            type: 'success',
          })

          goto(communityLink(res.community_view.community))
        }
      },
    )
  }

  function deleteConfirm() {
    if (!community) return
    const willDelete = !community.deleted

    modal({
      title: willDelete ? $t('form.community.danger.delete') : $t('form.community.danger.restore'),
      body: willDelete
        ? $t('form.community.danger.confirmDelete', { name: community.community.name })
        : $t('form.community.danger.confirmRestore', { name: community.community.name }),
      type: willDelete ? 'error' : 'info',
      actions: [
        action({
          content: $t('common.cancel'),
          close: true,
        }),
        action({
          content: willDelete
            ? $t('form.community.danger.delete')
            : $t('form.community.danger.restore'),
          type: willDelete ? 'danger' : 'primary',
          icon: willDelete ? Trash : ArrowUturnLeft,
          close: true,
          action: () =>
            loader(
              (v) => (deleting = v),
              async () => {
                await community.delete(willDelete)
                toast({
                  content: willDelete
                    ? $t('toast.deletedCommunity')
                    : $t('toast.restoredCommunity'),
                  type: 'success',
                })
              },
            ),
        }),
      ],
    })
  }
</script>

<form
  bind:this={formEl}
  onsubmit={(e) => {
    e.preventDefault()
    submit()
  }}
  class="flex flex-col gap-4 w-full"
>
  {#if formtitle}{@render formtitle()}{:else}
    <Header>{$t('form.post.community')}</Header>
  {/if}

  <Material color="uniform" padding="xl" rounding="3xl" class="space-y-4">
    {#if community}
      <div
        class="relative overflow-hidden rounded-t-[inherit] -m-6 mb-0 mask-b-from-0 h-36 @lg:h-48 z-0 group"
      >
        <FileUpload
          upload={uploadStrategy.communityBanner(community.community.id)}
          preview={community.community.banner}
          onupload={(res) => (community.community.banner = res)}
          remove={() => client().deleteCommunityBanner({ id: community.community.id })}
          onremove={() => (community.community.banner = undefined)}
        >
          {#snippet target(toggle)}
            <button
              onclick={toggle}
              type="button"
              aria-label={$t('form.profile.banner')}
              class="cursor-pointer h-full btn-secondary border-none! w-full"
            >
              {#if community.community.banner}
                <img
                  src={community.community.banner}
                  class="w-full object-cover h-full bg-white dark:bg-zinc-900 pointer-events-none z-0"
                  height="192"
                  alt={$t('form.profile.banner')}
                />
              {/if}
              <div
                class={[
                  'absolute inset-0 grid place-items-center bg-black/15 group-hover:opacity-100 transition-opacity',
                  community.community.banner && 'opacity-0',
                ]}
              >
                <Icon src={DocumentPlus} size="32" solid />
              </div>
            </button>
          {/snippet}
        </FileUpload>
      </div>
      <div class="relative w-max -mt-8 group">
        <div
          class={[
            'absolute pointer-events-none z-10 inset-0 grid place-items-center bg-white/40 dark:bg-black/40 rounded-3xl aspect-square group-hover:opacity-100 transition-opacity',
            community.community.icon && 'opacity-0',
          ]}
        >
          <Icon src={DocumentPlus} size="24" solid class="text-black/80 dark:text-white/80" />
        </div>
        <FileUpload
          upload={uploadStrategy.communityIcon(community.community.id)}
          preview={community.community.icon}
          onupload={(res) => (community.community.icon = res)}
          remove={() => client().deleteCommunityIcon({ id: community.community.id })}
          onremove={() => (community.community.icon = undefined)}
        >
          {#snippet target(toggle)}
            <button
              onclick={toggle}
              type="button"
              aria-label={$t('form.profile.avatar')}
              class="cursor-pointer"
            >
              <Avatar
                width={72}
                url={community.community.icon}
                alt={community.community.name}
                circle={false}
                class="relative hover:brightness-90 rounded-3xl!"
              />
            </button>
          {/snippet}
        </FileUpload>
      </div>
    {/if}

    <div class="space-y-1">
      <FreeTextInput
        required
        bind:value={form.title}
        class="text-2xl tracking-tight font-medium"
        minlength={3}
        onchange={() => {
          form.title = form.title?.replace(/\n/g, '')
        }}
        placeholder={$t('form.community.titlePlaceholder')}
        label={$t('form.profile.displayName')}
      />
      {#if community}
        <p class="text-sm text-slate-500 dark:text-zinc-400 font-mono">
          !{fullCommunityName(community.community.name, community.community.ap_id)}
        </p>
      {/if}
    </div>

    {#if !community}
      <TextInput
        required
        bind:value={form.name}
        class="w-max max-w-full"
        minlength={3}
        oninput={() => {
          form.name = form.name?.replace(/\n/g, '').replace(/\s+/g, '_').toLowerCase()
        }}
        placeholder={$t('form.name')}
        label={$t('form.name')}
      >
        {#snippet prefix()}
          !
        {/snippet}
        {#snippet suffix()}
          <div class="pr-2">
            @{profile.current.instance}
          </div>
        {/snippet}
      </TextInput>
    {/if}

    <TextInput
      bind:value={form.summary}
      label={$t('form.community.summary')}
      placeholder={$t('form.community.summaryPlaceholder')}
    />

    <MarkdownEditor
      images={false}
      bind:value={form.sidebar}
      label={$t('form.community.sidebar')}
      placeholder={$t('form.community.sidebarPlaceholder')}
      previewButton
    />
  </Material>

  <FormSection title={$t('form.community.access.title')}>
    <Select
      label={$t('form.community.access.visibility')}
      class="w-full sm:w-max"
      bind:value={form.visibility}
    >
      {#each visibilityOptions as option (option.value)}
        <Option icon={option.icon} value={option.value}>
          {$t(`form.community.access.visibilityOptions.${option.value}`)}
        </Option>
      {/each}
    </Select>

    <Switch bind:checked={form.nsfw}>
      {$t('post.badges.nsfw')}
      {#snippet description()}
        {$t('form.community.access.nsfwDescription')}
      {/snippet}
    </Switch>

    <Switch bind:checked={form.posting_restricted_to_mods}>
      {$t('form.community.access.modsOnly')}
      {#snippet description()}
        {$t('form.community.access.modsOnlyDescription')}
      {/snippet}
    </Switch>
  </FormSection>

  <FormSection
    title={$t('routes.admin.config.votes.title')}
    description={$t('form.community.voting.description')}
    class="gap-3"
  >
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <Select label={$t('routes.admin.config.votes.postUpvotes')} bind:value={form.post_upvotes}>
        {#each voteOptions as option (option.value)}
          <Option icon={option.icon} value={option.value}>
            {$t(`form.community.voting.options.${option.value}`)}
          </Option>
        {/each}
      </Select>
      <Select
        label={$t('routes.admin.config.votes.postDownvotes')}
        bind:value={form.post_downvotes}
      >
        {#each voteOptions as option (option.value)}
          <Option icon={option.icon} value={option.value}>
            {$t(`form.community.voting.options.${option.value}`)}
          </Option>
        {/each}
      </Select>
      <Select
        label={$t('routes.admin.config.votes.commentUpvotes')}
        bind:value={form.comment_upvotes}
      >
        {#each voteOptions as option (option.value)}
          <Option icon={option.icon} value={option.value}>
            {$t(`form.community.voting.options.${option.value}`)}
          </Option>
        {/each}
      </Select>
      <Select
        label={$t('routes.admin.config.votes.commentDownvotes')}
        bind:value={form.comment_downvotes}
      >
        {#each voteOptions as option (option.value)}
          <Option icon={option.icon} value={option.value}>
            {$t(`form.community.voting.options.${option.value}`)}
          </Option>
        {/each}
      </Select>
    </div>
  </FormSection>

  <FormSection title={$t('form.profile.languages.title')} class="gap-2">
    {#if site.data}
      <div class="flex gap-2 flex-wrap flex-row items-center">
        <Menu class="gap-px">
          {#snippet target(attachment)}
            <button {@attach attachment} type="button" class="cursor-pointer">
              <Badge color="blue-subtle">
                <Icon src={Plus} micro size="14" />
                {$t('common.add')}
              </Badge>
            </button>
          {/snippet}
          {#each site.data.all_languages.filter((l) => !form.discussion_languages.includes(l.id)) as language (language.id)}
            <MenuButton
              class="min-h-4 py-0"
              onclick={() => {
                form.discussion_languages.push(language.id)
              }}
            >
              {language.name}
            </MenuButton>
          {/each}
        </Menu>
        {#each form.discussion_languages as languageId, index (languageId)}
          {@const language = site.data.all_languages.find((l) => l.id == languageId)}
          <button
            type="button"
            class="hover:brightness-125 transition-all"
            onclick={() => {
              form.discussion_languages.splice(index, 1)
            }}
          >
            <Badge class="cursor-pointer">
              {language?.name}
              <Icon src={XMark} micro size="12" />
            </Badge>
          </button>
        {:else}
          <span class="text-xs text-slate-500 dark:text-zinc-400">
            {$t('form.community.languages.allAllowed')}
          </span>
        {/each}
      </div>
    {/if}
  </FormSection>

  {#if community}
    <FormSection
      color={community.deleted ? 'warning' : 'error'}
      title={community.deleted
        ? $t('form.community.danger.deletedTitle')
        : $t('form.community.danger.title')}
      description={community.deleted
        ? $t('form.community.danger.deletedDescription')
        : $t('form.community.danger.deleteDescription')}
    >
      {#snippet actions()}
        <Button
          color={community.deleted ? 'secondary' : 'danger'}
          size="md"
          icon={community.deleted ? ArrowUturnLeft : Trash}
          loading={deleting}
          disabled={deleting}
          onclick={deleteConfirm}
        >
          {community.deleted
            ? $t('form.community.danger.restore')
            : $t('form.community.danger.delete')}
        </Button>
      {/snippet}
    </FormSection>
  {/if}
</form>

<Fixate styling placement="bottom">
  <Button
    onclick={() => formEl?.requestSubmit()}
    color="primary"
    size="lg"
    class="w-full"
    loading={submitting}
    disabled={submitting}
  >
    {community ? $t('common.save') : $t('form.submit')}
  </Button>
</Fixate>
