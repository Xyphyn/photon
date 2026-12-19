import { client } from '#lib/api/client.svelte.ts'
import type { ListingType, SearchResponse, SearchType } from '#lib/api/types/index.ts'
import { urlParam } from '#lib/app/util/params.ts'
import { feed } from '#lib/feature/feeds/feed.svelte.ts'

export async function load({ url, fetch, route }) {
  const query = urlParam.string<string>(url, 'q', '')
  const cursor = urlParam.optional(url, 'cursor')
  const communityId = urlParam.number(url, 'community')
  const creatorId = urlParam.number(url, 'creator')
  const listing_type = urlParam.string<ListingType>(url, 'listing_type', 'all')
  const type = urlParam.string<SearchType>(url, 'type', 'all')

  const api = client({ func: fetch })

  const [results, community, creator] = await Promise.all([
    query
      ? feed(route.id, (params) => api.search(params)).load({
          search_term: query,
          community_id: communityId,
          creator_id: creatorId,
          limit: type == 'all' ? 2 : 20,
          page_cursor: cursor,
          listing_type: listing_type,
          type_: type,
        })
      : Promise.resolve<SearchResponse>({
          comments: [],
          communities: [],
          multi_communities: [],
          persons: [],
          posts: [],
        }),
    communityId
      ? api
          .getCommunity({ id: communityId })
          .then((r) => r.community_view.community)
          .catch(() => undefined)
      : Promise.resolve(undefined),
    creatorId
      ? api
          .getPersonDetails({ person_id: creatorId })
          .then((r) => r.person_view.person)
          .catch(() => undefined)
      : Promise.resolve(undefined),
  ])

  return {
    params: {
      type,
      next: results.next_page,
      back: results.prev_page,
      query,
      community,
      creator,
    },
    results,
  }
}
