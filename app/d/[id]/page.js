import { list } from '@vercel/blob'
import { notFound } from 'next/navigation'

export const dynamic = 'force-dynamic'

function formatBytes(bytes) {
  if (bytes === null || bytes === undefined) return '-'
  const units = ['B', 'KB', 'MB', 'GB']
  let n = bytes
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i++
  }
  return `${n.toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

function iconFor(filename) {
  const ext = (filename.split('.').pop() || '').toLowerCase()
  if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext)) return '🖼️'
  if (['mp4', 'mkv', 'mov', 'webm', '3gp'].includes(ext)) return '🎬'
  if (['mp3', 'wav', 'ogg', 'm4a', 'opus'].includes(ext)) return '🎵'
  if (['zip', 'rar', '7z'].includes(ext)) return '🗜️'
  if (ext === 'pdf') return '📕'
  if (['doc', 'docx'].includes(ext)) return '📘'
  if (['xls', 'xlsx'].includes(ext)) return '📗'
  if (ext === 'apk') return '📱'
  return '📄'
}

export default async function DownloadPage({ params }) {
  const { id } = params

  let blobs = []
  try {
    const result = await list({ prefix: `uploads/${id}/` })
    blobs = result.blobs || []
  } catch (e) {
    notFound()
  }

  const blob = blobs[0]
  if (!blob) {
    notFound()
  }

  const filename = blob.pathname.split('/').slice(2).join('/') || 'file'
  const size = formatBytes(blob.size)
  const uploadedAt = blob.uploadedAt
    ? new Date(blob.uploadedAt).toLocaleString('id-ID')
    : '-'

  return (
    <main className="wrap">
      <div className="card">
        <div className="icon">{iconFor(filename)}</div>
        <h1>{filename}</h1>
        <p className="meta">{size} &middot; diupload {uploadedAt}</p>
        <a className="btn" href={blob.downloadUrl || blob.url}>
          ⬇️ Download File
        </a>
        <p className="safe">✅ File tersimpan di cloud storage</p>
      </div>
      <footer>Powered by Vercel Blob</footer>
    </main>
  )
}
