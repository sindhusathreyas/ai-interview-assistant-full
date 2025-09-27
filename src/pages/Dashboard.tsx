import React, { useEffect, useState } from 'react'

const STORAGE_KEY = 'ai_candidates_v1'

function loadCandidates(){
  try{
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  }catch(e){
    return []
  }
}

export default function Dashboard(){
  const [candidates, setCandidates] = useState<any[]>([])
  useEffect(()=> setCandidates(loadCandidates()),[])
  return (
    <div className="container">
      <h2>Interviewer Dashboard</h2>
      <div className="card">
        {candidates.length === 0 ? <p>No candidates yet — take an interview.</p> : (
          <table style={{width:'100%'}}>
            <thead><tr><th>Name</th><th>Email</th><th>Score</th><th>Status</th></tr></thead>
            <tbody>
              {candidates.map(c=>(
                <tr key={c.id}>
                  <td>{c.name||'—'}</td>
                  <td>{c.email||'—'}</td>
                  <td>{c.finalScore ?? '—'}</td>
                  <td>{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
