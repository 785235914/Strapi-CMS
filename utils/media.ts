// utils/media.ts
// export function getMediaUrl(media: any, base: string) {
//   const raw = media?.url || media?.data?.url || media?.data?.attributes?.url
//   if (!raw) return null
//   return raw.startsWith('http') ? raw : `${base.replace(/\/$/, '')}${raw}`
// }

// utils/media.ts
export function pickMediaUrl(entity: any, configPublic?: { strapiUrl?: string }) {
  const raw =
    entity?.media?.url ||
    entity?.media?.data?.url ||
    entity?.media?.data?.attributes?.url ||

  if (!raw) return ''
  if (raw.startsWith('http')) return raw
  const base = (configPublic?.strapiUrl || '').replace(/\/$/, '')
  return base ? `${base}${raw}` : raw
}