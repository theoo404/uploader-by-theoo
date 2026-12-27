import { NextResponse } from 'next/server'
import { put } from '@vercel/blob'
import { randomBytes } from 'crypto'

export const runtime = 'nodejs'

const MAX_SIZE = 4 * 1024 * 1024 // 4MB, aman di bawah limit platform

function makeId() {
  return randomBytes(5).toString('hex')
}

function sanitizeFilename(name) {
  return String(name || 'file')
    .replace(/[\/\\]/g, '_')
    .replace(/[\u0000-\u001f]/g, '')
    .slice(0, 150) || 'file'
}

export async function POST(request) {
  if (!process.env.UPLOAD_API_KEY) {
    return NextResponse.json(
      { ok: false, error: 'UPLOAD_API_KEY belum di-set di Environment Variables Vercel.' },
      { status: 500 }
    )
  }

  const apiKey = request.headers.get('x-api-key')
  if (!apiKey || apiKey !== process.env.UPLOAD_API_KEY) {
    return NextResponse.json({ ok: false, error: 'API key salah atau tidak dikirim.' }, { status: 401 })
  }

  const { searchParams } = new URL(request.url)
  const filename = sanitizeFilename(searchParams.get('filename'))
  const contentType = request.headers.get('content-type') || 'application/octet-stream'

  let buffer
  try {
    const arrayBuffer = await request.arrayBuffer()
    buffer = Buffer.from(arrayBuffer)
  } catch (e) {
    return NextResponse.json({ ok: false, error: 'Gagal membaca body request.' }, { status: 400 })
  }

  if (!buffer || buffer.length === 0) {
    return NextResponse.json({ ok: false, error: 'File kosong.' }, { status: 400 })
  }
  if (buffer.length > MAX_SIZE) {
    return NextResponse.json(
      { ok: false, error: `File terlalu besar untuk jalur ini (maks ${(MAX_SIZE / 1024 / 1024).toFixed(1)}MB).` },
      { status: 413 }
    )
  }

  const id = makeId()
  const pathname = `uploads/${id}/${filename}`

  try {
    const blob = await put(pathname, buffer, {
      access: 'public',
      contentType,
    })

    const proto = request.headers.get('x-forwarded-proto') || 'https'
    const host = request.headers.get('host')
    const origin = `${proto}://${host}`

    return NextResponse.json({
      ok: true,
      id,
      filename,
      size: buffer.length,
      contentType,
      directUrl: blob.url,
      page: `${origin}/d/${id}`,
    })
  } catch (e) {
    return NextResponse.json(
      { ok: false, error: e?.message || 'Gagal upload ke Blob storage.' },
      { status: 500 }
    )
  }
}
