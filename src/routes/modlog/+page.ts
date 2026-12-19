import { client } from '#lib/api/client.svelte.ts'
import { type ModlogKind } from '#lib/api/types/index.ts'
import { urlParam } from '#lib/app/util/params.ts'

export async function load({ url, fetch }) {
  const community = urlParam.number(url, 'community')
  const user = urlParam.number(url, 'user')
  const modId = urlParam.number(url, 'mod_id')
  const postId = urlParam.number(url, 'post')
  const commentId = urlParam.number(url, 'comment')

  const cursor = urlParam.optional(url, 'cursor')
  const type = urlParam.optional<ModlogKind>(url, 'type')

  const api = client({ func: fetch })

  const [results, selectedCommunity, selectedUser, selectedModerator] = await Promise.all([
    api.getModlog({
      community_id: community,
      limit: 50,
      type_: type,
      page_cursor: cursor,
      mod_person_id: modId,
      other_person_id: user,
      post_id: postId,
      comment_id: commentId,
    }),
    community
      ? api
          .getCommunity({ id: community })
          .then((r) => r.community_view.community)
          .catch(() => undefined)
      : Promise.resolve(undefined),
    user
      ? api
          .getPersonDetails({ person_id: user })
          .then((r) => r.person_view.person)
          .catch(() => undefined)
      : Promise.resolve(undefined),
    modId
      ? api
          .getPersonDetails({ person_id: modId })
          .then((r) => r.person_view.person)
          .catch(() => undefined)
      : Promise.resolve(undefined),
  ])

  return {
    params: {
      user: user,
      community: community,
      moderator: modId,
      post: postId,
      comment: commentId,
      next: results.next_page,
      prev: results.prev_page,
      type: type,
    },
    selected: {
      community: selectedCommunity,
      user: selectedUser,
      moderator: selectedModerator,
    },
    type: type,
    modlog: results.items,
  }
}
