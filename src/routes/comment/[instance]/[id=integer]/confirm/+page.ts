import { profile } from '#lib/app/auth/index.ts'
import { goto } from '$app/navigation'

export async function load({ params }) {
  if (profile.current.instance == params.instance)
    goto(`/comment/${params.instance}/${params.id}`, { replace: true })
}
