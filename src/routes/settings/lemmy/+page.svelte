<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import { settings } from '#lib/app/settings.svelte.ts'
  import { Button, Switch } from 'mono-svelte'
  import {
    Bars3,
    BookOpen,
    CubeTransparent,
    ExclamationTriangle,
    Eye,
    EyeSlash,
    Plus,
    ServerStack,
    Share,
    User,
  } from 'svelte-hero-icons/dist'
  import AccountSettings from '../AccountSettings.svelte'
  import Filter from '../app/Filter.svelte'
  import Section from '../Section.svelte'
  import Setting from '../Setting.svelte'
  import ToggleSetting from '../ToggleSetting.svelte'
</script>

<div class="flex flex-col gap-6">
  <AccountSettings />

  <Section title={$t('settings.sections.filtering')}>
    <ToggleSetting
      icon={ExclamationTriangle}
      bind:checked={settings.nsfwBlur}
      title={$t('settings.lemmy.nsfwBlur.title')}
      description={$t('settings.lemmy.nsfwBlur.description')}
    />
    <ToggleSetting
      icon={Eye}
      bind:checked={settings.posts.showHidden}
      title={$t('settings.lemmy.showHiddenPosts.title')}
      description={$t('settings.lemmy.showHiddenPosts.description')}
    />
    <Setting icon={EyeSlash}>
      {#snippet title()}
        <span>{$t('settings.lemmy.hideSubmissions.title')}</span>
      {/snippet}
      {#snippet description()}
        <span>
          <p>{$t('settings.lemmy.hideSubmissions.description')}</p>
        </span>
      {/snippet}
      <div class="flex flex-col items-start gap-4 flex-wrap">
        <Switch bind:checked={settings.hidePosts.deleted}>
          {$t('settings.lemmy.hideSubmissions.deleted')}
        </Switch>
        <Switch bind:checked={settings.hidePosts.removed}>
          {$t('settings.lemmy.hideSubmissions.removed')}
        </Switch>
      </div>
    </Setting>
    <Setting icon={EyeSlash} adaptive={false} mainClass="rounded-b-none!">
      {#snippet title()}
        <span>{$t('settings.lemmy.contentFilter.title')}</span>
      {/snippet}
      {#snippet description()}
        <span>{$t('settings.lemmy.contentFilter.description')}</span>
      {/snippet}
    </Setting>
    {#each settings.filters as filter, index}
      <Filter onremove={() => settings.filters.splice(index, 1)} bind:filter />
    {/each}
    <li class="rounded-t-none! -mt-1! border-t-0!">
      <Button
        color="none"
        class="w-full p-2"
        icon={Plus}
        onclick={() =>
          settings.filters.push({
            match: 'New filter.',
            action: 'minimize',
            type: 'keyword',
          })}
      >
        {$t('common.add')}
      </Button>
    </li>
  </Section>

  <Section title={$t('settings.sections.readingAndDisplay')}>
    <ToggleSetting
      icon={BookOpen}
      bind:checked={settings.markPostsAsRead}
      title={$t('settings.lemmy.markReadPosts.title')}
      description={$t('settings.lemmy.markReadPosts.description')}
    />
    <ToggleSetting
      icon={CubeTransparent}
      bind:checked={settings.markReadPosts}
      title={$t('settings.lemmy.fadeReadPosts.title')}
      description={$t('settings.lemmy.fadeReadPosts.description')}
    />
    <ToggleSetting
      icon={Bars3}
      bind:checked={settings.posts.compactFeatured}
      title={$t('settings.lemmy.compactFeatured.title')}
      description={$t('settings.lemmy.compactFeatured.description')}
    />
    <ToggleSetting
      icon={Share}
      bind:checked={settings.crosspostOriginalLink}
      title={$t('settings.lemmy.crosspostMarker.title')}
      description={$t('settings.lemmy.crosspostMarker.description')}
    />
    <Setting icon={ServerStack}>
      {#snippet title()}
        {$t('settings.lemmy.instances.title')}
      {/snippet}
      {#snippet description()}
        {$t('settings.lemmy.instances.description')}
      {/snippet}
      <div class="flex flex-row flex-wrap items-center gap-4">
        <Switch bind:checked={settings.showInstances.user}>
          {$t('content.users')}
        </Switch>
        <Switch bind:checked={settings.showInstances.comments}>
          {$t('content.comments')}
        </Switch>
        <Switch bind:checked={settings.showInstances.community}>
          {$t('content.communities')}
        </Switch>
      </div>
    </Setting>
    <ToggleSetting
      icon={User}
      bind:checked={settings.displayNames}
      title={$t('settings.app.displayName.title')}
      description={$t('settings.app.displayName.description')}
    />
  </Section>
</div>
