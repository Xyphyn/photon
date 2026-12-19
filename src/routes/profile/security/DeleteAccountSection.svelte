<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import { profile } from '#lib/app/auth/index.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { goto } from '$app/navigation'
  import { action, Button, modal, Switch, TextInput, toast } from 'mono-svelte'
  import { Trash } from 'svelte-hero-icons/dist'

  let password = $state('')
  let deleteContent = $state(false)
  let loading = $state(false)

  async function performDelete() {
    await loader(
      (v) => (loading = v),
      async () => {
        await client().deleteAccount({
          password,
          delete_content: deleteContent,
        })

        profile.remove(profile.current.id)
        toast({ content: $t('toast.deleted'), type: 'success' })
        goto('/')
      },
    )
  }

  function confirmDelete() {
    if (!password) {
      toast({
        content: $t('toast.needPassword'),
        type: 'warning',
      })
      return
    }

    modal({
      title: $t('routes.profile.delete.title'),
      body: deleteContent
        ? `${$t('routes.profile.delete.warning')} ${$t('form.profile.deleteAccount.warning')}`
        : $t('routes.profile.delete.warning'),
      type: 'error',
      actions: [
        action({
          content: $t('common.cancel'),
          close: true,
        }),
        action({
          content: $t('routes.profile.delete.title'),
          type: 'danger',
          icon: Trash,
          close: true,
          action: performDelete,
        }),
      ],
    })
  }
</script>

<FormSection
  color="error"
  title={$t('routes.profile.delete.title')}
  description={$t('routes.profile.delete.warning')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      confirmDelete()
    }}
    class="flex flex-col gap-3"
  >
    <TextInput
      label={$t('form.password')}
      type="password"
      autocomplete="current-password"
      bind:value={password}
      required
    />
    <Switch bind:checked={deleteContent}>
      {$t('form.profile.deleteAccount.deleteContent')}
      {#snippet description()}
        {$t('form.profile.deleteAccount.warning')}
      {/snippet}
    </Switch>
    <Button submit size="lg" color="danger" icon={Trash} {loading} disabled={loading || !password}>
      {$t('routes.profile.delete.title')}
    </Button>
  </form>
</FormSection>
