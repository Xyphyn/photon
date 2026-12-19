<script lang="ts">
  import { t } from '#lib/app/i18n/index.ts'
  import { Header } from '#lib/ui/layout/index.ts'
  import type { PageProps } from './$types'
  import ChangeEmailSection from './ChangeEmailSection.svelte'
  import ChangePasswordSection from './ChangePasswordSection.svelte'
  import DeleteAccountSection from './DeleteAccountSection.svelte'
  import LoginsSection from './LoginsSection.svelte'
  import TwoFactorSection from './TwoFactorSection.svelte'

  let { data }: PageProps = $props()
</script>

<Header pageHeader>{$t('routes.profile.security.title')}</Header>

<div class="flex flex-col gap-4">
  <ChangeEmailSection email={data.local_user_view.local_user.email ?? ''} />
  <ChangePasswordSection />
  <TwoFactorSection enabled={data.local_user_view.local_user.totp_2fa_enabled} />
  <LoginsSection logins={data.logins} />
  <DeleteAccountSection />
</div>
