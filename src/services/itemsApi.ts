/**
 * SERVICE — stub API client. No real network: returns in-memory data with a small delay.
 * Only `views/` may import services (enforced by dependency-cruiser).
 */
export type ItemStatus = 'draft' | 'published' | 'archived'

export interface Item {
  id: string
  title: string
  status: ItemStatus
}

const ITEMS: Item[] = [
  { id: '1', title: 'Homepage hero', status: 'published' },
  { id: '2', title: 'Pricing table', status: 'draft' },
  { id: '3', title: 'About us', status: 'published' },
  { id: '4', title: 'Legacy landing page', status: 'archived' },
]

const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

export async function fetchItems(query = ''): Promise<Item[]> {
  await delay(150)
  const q = query.trim().toLowerCase()
  return ITEMS.filter((item) => item.title.toLowerCase().includes(q)).map((item) => ({ ...item }))
}
