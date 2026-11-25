import { client } from '#lib/api/client.svelte.ts'
import { settings } from '#lib/app/settings.svelte.ts'
import { urlParam } from '#lib/app/util/params.ts'
import CommunityCard from '#lib/feature/community/CommunityCard.svelte'
import { feed } from '#lib/feature/feeds/feed.svelte.ts'
import { repos } from '#lib/feature/feeds/repo.svelte.ts'
import type { PostSortType } from 'lemmy-js-client'

export async function load({ params, fetch, url, route }) {
  const cursor = urlParam.optional(url, 'cursor')
  const sort = urlParam.string<PostSortType>(url, 'sort', settings.defaultSort.sort)
  const period = urlParam.number(url, 'period')

  const feedData = await feed(route.id, async (p) => {
    const postPromise = client({ func: fetch }).getPosts(p)
    const communityPromise = client({ func: fetch }).getCommunity({
      name: p.community_name,
    })

    return {
      community: await communityPromise,
      posts: (await postPromise).items,
      next_page: (await postPromise).next_page,
      params: { ...p, page_cursor: (await postPromise).next_page },
      client: {},
    }
  }).load({
    community_name: params.name,
    sort: sort,
    limit: 20,
    type_: 'all',
    page_cursor: cursor,
    time_range_seconds: period,
  })

  return {
    ...feedData,
    slots: {
      sidebar: {
        component: CommunityCard,
        props: {
          community: repos.communities.get(feedData?.community?.community_view),
          moderators: feedData?.community?.moderators,
        },
      },
    },
  }
}
