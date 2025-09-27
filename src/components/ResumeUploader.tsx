import React, { useState } from 'react'
import { extractText, parseResumeText } from '../utils/parseResume'

export default function ResumeUploader({ onExtract }:{ onExtract:(info:any)=>void }){
  const [error, setError] = useState('')
  const [namePreview, setNamePreview] = useState<any>(null)

  async function handleFile(e: React.ChangeEvent<HTMLInputElement>){
    const file = e.target.files?.[0]
    if(!file) return
    setError('')
    try{
      const text = await extractText(file)
      const info = parseResumeText(text)
      info.fileName = file.name
      setNamePreview(info)
      onExtract(info)
    }catch(err:any){
      setError(err.message || 'Failed to parse resume')
    }
  }

  return (
    <div className="card">
      <h3>Upload Resume</h3>
      <input type="file" accept=".pdf,.docx" onChange={handleFile} />
      {error && <p style={{color:'red'}}>{error}</p>}
      {namePreview && (
        <div style={{marginTop:8}}>
          <div><strong>Name:</strong> {namePreview.name || '—'}</div>
          <div><strong>Email:</strong> {namePreview.email || '—'}</div>
          <div><strong>Phone:</strong> {namePreview.phone || '—'}</div>
          <div><em>File: {namePreview.fileName}</em></div>
        </div>
      )}
    </div>
  )
}
