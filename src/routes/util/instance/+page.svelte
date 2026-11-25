<script>
  import { PUBLIC_SSR_ENABLED, PUBLIC_THEME } from '$app/env/public'
  import { DEFAULT_INSTANCE_URL, LINKED_INSTANCE_URL } from '#lib/app/instance.svelte.ts'
  import { Header } from '#lib/ui/layout/index.ts'
</script>

<Header pageHeader>Photon instance</Header>
<pre>
  photon version: {__VERSION__}
  
  linked instance: {LINKED_INSTANCE_URL ?? 'none'}
  default instance: {DEFAULT_INSTANCE_URL}
  SSR enabled: {PUBLIC_SSR_ENABLED ?? 'false'}
  default theme: {PUBLIC_THEME ?? "mr xylight's very awesome colors"}
</pre>
