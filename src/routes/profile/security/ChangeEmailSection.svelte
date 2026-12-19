<script lang="ts">
  import { client } from '#lib/api/client.svelte.ts'
  import { t } from '#lib/app/i18n/index.ts'
  import { loader } from '#lib/app/util.svelte.ts'
  import FormSection from '#lib/ui/form/FormSection.svelte'
  import { action, Button, modal, TextInput } from '#lib/ui/shared/index.ts'

  interface Props {
    email: string
  }

  let { email }: Props = $props()
  let newEmail = $derived(email)
  let loading = $state(false)

  async function changeEmail() {
    await loader(
      (v) => (loading = v),
      async () => {
        const result = await client().saveUserSettings({
          email: newEmail,
        })

        if (!result.success) {
          throw new Error('Failed to change email.')
        }

        modal({
          title: $t('form.signup.verify.title'),
          body: $t('form.signup.verify.description'),
          actions: [
            action({
              type: 'primary',
              content: $t('form.signup.verify.submit'),
              close: true,
            }),
          ],
        })
      },
    )
  }
</script>

<FormSection
  title={$t('routes.changeEmail.title')}
  description={$t('routes.changeEmail.description')}
>
  <form
    onsubmit={(e) => {
      e.preventDefault()
      changeEmail()
    }}
    class="flex flex-col gap-3"
  >
    <TextInput required label={$t('form.email')} bind:value={newEmail} />
    <Button color="primary" size="lg" submit {loading}>
      {$t('routes.changeEmail.title')}
    </Button>
  </form>
</FormSection>
