<script lang="ts">
  import { Header, Tabs } from '#lib/ui/layout/index.ts'

  let { children } = $props()
</script>

<Tabs
  routes={[
    {
      href: '/instances/linked',
      name: 'Linked',
    },
    { href: '/instances/blocked', name: 'Blocked' },
  ]}
></Tabs>
<Header pageHeader>Instances</Header>
{@render children?.()}
