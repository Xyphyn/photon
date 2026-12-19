<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { invalidateAll } from '$app/navigation'
  import { qr } from '@svelte-put/qr/svg'
  import { Button, Modal, TextInput, toast } from 'mono-svelte'
  import { ClipboardDocument, Key, ShieldCheck } from 'svelte-hero-icons/dist'

  interface Props {
    enabled: boolean
  }

  let { enabled }: Props = $props()

  let enabledOverride = $state<boolean>()
  let totpEnabled = $derived(enabledOverride ?? enabled)

  let openModal = $state(false)
  let totpLink = $state<string>()
  let verifyTotp = $state('')
  let startingSetup = $state(false)
  let submitting = $state(false)

  $effect(() => {
    // Reset local override whenever prop updates from account switch or reload
    enabledOverride = undefined
    void enabled
  })

  function resetModal() {
    openModal = false
    totpLink = undefined
    verifyTotp = ''
  }

  async function startToggle() {
    if (totpEnabled) {
      verifyTotp = ''
      openModal = true
      return
    }

    await loader(
      (v) => (startingSetup = v),
      async () => {
        const res = await client().generateTotpSecret()
        totpLink = res.totp_secret_url
        verifyTotp = ''
        openModal = true
      },
    )
  }

  async function submitTotp() {
    const nextEnabled = !totpEnabled

    await loader(
      (v) => (submitting = v),
      async () => {
        await client().editTotp({
          enabled: nextEnabled,
          totp_token: verifyTotp.trim(),
        })

        enabledOverride = nextEnabled
        resetModal()

        toast({
          content: nextEnabled
            ? $t('form.profile.2fa.enabledToast')
            : $t('form.profile.2fa.disabledToast'),
          type: 'success',
        })

        await profile.refreshUser()
        await invalidateAll()
      },
    )
  }
</script>

<Modal bind:open={openModal} ondismissed={resetModal} title={$t('form.profile.2fa.title')}>
  {#if totpLink && !totpEnabled}
    <div class=" p-4 rounded-2xl w-fit mx-auto">
      <svg class="w-56 h-56" use:qr={{ data: totpLink, logo: '/img/logo-background.svg' }} />
    </div>
    <TextInput readonly type="password" value={totpLink} label={$t('form.profile.2fa.totp')}>
      {#snippet suffix()}
        <Button
          type="button"
          color="tertiary"
          size="square-sm"
          class="m-1"
          title={$t('common.copy')}
          icon={ClipboardDocument}
          onclick={() => {
            if (!totpLink) return
            navigator.clipboard?.writeText(totpLink)
            toast({ content: $t('toast.copied') })
          }}
        />
      {/snippet}
      <span class="font-normal text-xs text-slate-500 dark:text-zinc-400">
        {$t('form.profile.2fa.paste')}
      </span>
    </TextInput>
  {/if}

  <form
    class="flex flex-col gap-3 w-full"
    onsubmit={(e) => {
      e.preventDefault()
      submitTotp()
    }}
  >
    <TextInput
      bind:value={verifyTotp}
      placeholder="012345"
      label={$t('form.2fa')}
      inputmode="numeric"
      autocomplete="one-time-code"
      maxlength={6}
      pattern={'\\d{6}'}
      required
    />
    <Button
      submit
      color={totpEnabled ? 'danger' : 'primary'}
      loading={submitting}
      disabled={submitting}
      size="lg"
    >
      {totpEnabled ? $t('common.disable') : $t('common.enable')}
    </Button>
  </form>
</Modal>

<FormSection title={$t('form.profile.2fa.title')} description={$t('form.profile.2fa.description')}>
  {#snippet actions()}
    <div class="flex items-center gap-2">
      <Button
        onclick={startToggle}
        color={totpEnabled ? 'danger' : 'primary'}
        icon={totpEnabled ? ShieldCheck : Key}
        loading={startingSetup}
        disabled={startingSetup}
      >
        {totpEnabled ? $t('common.disable') : $t('form.setup')}
      </Button>
    </div>
  {/snippet}
</FormSection>
