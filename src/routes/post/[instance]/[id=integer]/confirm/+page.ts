import { profile } from '#lib/app/auth/index.ts'
import { redirect } from '@sveltejs/kit'

export async function load({ params }) {
  if (profile.current.instance == params.instance)
    redirect(302, `/post/${params.instance}/${params.id}`)
}
