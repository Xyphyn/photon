import { client } from '#lib/api/client.svelte.ts'

export async function load({ fetch }) {
  const response = await client({ func: fetch }).listLogins()
  return {
    logins: response.logins,
  }
}
