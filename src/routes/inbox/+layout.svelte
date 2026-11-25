<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import { Tabs } from '#lib/ui/layout/index.ts'

  let { children } = $props()
</script>

<Tabs
  routes={[
    {
      href: '/inbox',
      name: $t('filter.location.all'),
    },
    {
      href: '/inbox?type=reply',
      name: $t('filter.inbox.replies'),
    },
    {
      href: '/inbox?type=mention',
      name: $t('filter.inbox.mentions'),
    },
    {
      href: '/inbox?type=mod_action',
      name: $t('filter.inbox.modActions'),
    },
    {
      href: '/inbox/messages',
      name: $t('filter.inbox.messages'),
    },
  ]}
  class="overflow-auto"
/>
{@render children?.()}
