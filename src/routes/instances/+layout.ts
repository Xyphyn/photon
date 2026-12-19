import { getClient } from '#lib/api/client.svelte.ts'

export async function load({ fetch }) {
  return (await getClient(undefined, fetch).getFederatedInstances({ kind: 'all' })).items
}
