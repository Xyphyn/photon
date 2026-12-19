<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import { LemmyClientConstants } from '#lib/api/lemmy-v4/adapter.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { Button, Switch, TextInput, toast } from 'mono-svelte'

  let oldPassword = $state('')
  let newPassword = $state('')
  let newPasswordVerify = $state('')
  let stayLoggedIn = $state(true)
  let loading = $state(false)

  let mismatch = $derived(newPasswordVerify.length > 0 && newPassword !== newPasswordVerify)

  async function changePassword() {
    if (newPassword !== newPasswordVerify) {
      toast({ content: $t('form.profile.passwordMismatch'), type: 'warning' })
      return
    }

    await loader(
      (v) => (loading = v),
      async () => {
        const res = await client().changePassword({
          new_password: newPassword,
          new_password_verify: newPasswordVerify,
          old_password: oldPassword,
          stay_logged_in: stayLoggedIn,
        })

        if (!res?.jwt) {
          throw new Error($t('toast.invalidLogin'))
        }

        profile.current.jwt = res.jwt
        oldPassword = ''
        newPassword = ''
        newPasswordVerify = ''

        toast({ content: $t('toast.passwordReset'), type: 'success' })
      },
    )
  }
</script>

<FormSection
  title={$t('routes.passwordChange.title')}
  description={$t('routes.passwordChange.description')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      changePassword()
    }}
    class="flex flex-col gap-3"
  >
    <TextInput
      bind:value={oldPassword}
      label={$t('form.profile.currentPassword')}
      type="password"
      autocomplete="current-password"
      minlength={LemmyClientConstants.password.minLength}
      maxlength={LemmyClientConstants.password.maxLength}
      required
    />
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
      <TextInput
        bind:value={newPassword}
        label={$t('form.profile.newPassword')}
        type="password"
        autocomplete="new-password"
        minlength={LemmyClientConstants.password.minLength}
        maxlength={LemmyClientConstants.password.maxLength}
        required
      />
      <TextInput
        bind:value={newPasswordVerify}
        label={$t('form.profile.verifyNewPassword')}
        type="password"
        autocomplete="new-password"
        minlength={LemmyClientConstants.password.minLength}
        maxlength={LemmyClientConstants.password.maxLength}
        required
      >
        {#if mismatch}
          <span class="text-xs text-red-500 dark:text-red-400">
            {$t('form.profile.passwordMismatch')}
          </span>
        {/if}
      </TextInput>
    </div>
    <Switch bind:checked={stayLoggedIn}>
      {$t('form.profile.stayLoggedIn')}
    </Switch>
    <Button color="primary" size="lg" submit {loading} disabled={loading || mismatch}>
      {$t('routes.passwordChange.title')}
    </Button>
  </form>
</FormSection>
