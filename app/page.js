'use client'

import { useRef, useState } from 'react'

export default function Home() {
  const [file, setFile] = useState(null)
  const [apiKey, setApiKey] = useState('')
  const [status, setStatus] = useState('idle')
  const [result, setResult] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')
  const inputRef = useRef(null)

  async function doUpload() {
    if (!file) return
    setStatus('uploading')
    setResult(null)
    setErrorMsg('')

    try {
      const res = await fetch(`/api/upload?filename=${encodeURIComponent(file.name)}`, {
        method: 'POST',
        headers: {
          'content-type': file.type || 'application/octet-stream',
          'x-api-key': apiKey,
        },
        body: file,
      })
      const data = await res.json()
      if (!data.ok) throw new Error(data.error || 'Upload gagal')
      setResult(data)
      setStatus('done')
    } catch (e) {
      setErrorMsg(e.message)
      setStatus('error')
    }
  }

  return (
    <main className="wrap">
      <div className="card">
        <div className="icon">📤</div>
        <h1>Upload File</h1>
        <p className="meta">Mirip Mediafire, tapi punyamu sendiri.</p>

        <input
          type="password"
          placeholder="API Key"
          value={apiKey}
          onChange={(e) => setApiKey(e.target.value)}
          className="input"
        />

        <div
          className="dropzone"
          onClick={() => inputRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault()
            const f = e.dataTransfer.files?.[0]
            if (f) setFile(f)
          }}
        >
          {file ? file.name : 'Klik atau seret file ke sini'}
        </div>
        <input
          ref={inputRef}
          type="file"
          hidden
          onChange={(e) => setFile(e.target.files?.[0] || null)}
        />

        <button
          className="btn"
          disabled={!file || status === 'uploading'}
          onClick={doUpload}
        >
          {status === 'uploading' ? 'Mengupload...' : 'Upload'}
        </button>

        {result && (
          <p className="meta">
            ✅ Berhasil:{' '}
            <a href={result.page} target="_blank" rel="noreferrer">
              {result.page}
            </a>
          </p>
        )}
        {status === 'error' && (
          <p className="meta" style={{ color: '#e5484d' }}>{errorMsg}</p>
        )}
      </div>
      <footer>Powered by Vercel Blob</footer>
    </main>
  )
}
