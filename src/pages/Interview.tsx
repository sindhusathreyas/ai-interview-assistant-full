import React, { useEffect, useState, useRef } from 'react'
import axios from 'axios'
import { v4 as uuidv4 } from 'uuid'
import ResumeUploader from '../components/ResumeUploader'
import { useDispatch } from 'react-redux'
import { addCandidate, updateCandidate } from '../features/candidateSlice'

const STORAGE_KEY = 'ai_candidates_v1'

function saveCandidateLocal(c:any){
  const all = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  const idx = all.findIndex((x:any)=>x.id===c.id)
  if(idx>=0) all[idx]=c
  else all.push(c)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(all))
}

function defaultQuestions(){
  return [
    {id:'q1', text:'What is a closure in JavaScript?', difficulty:'easy', timerSec:20},
    {id:'q2', text:'Explain HTTP vs HTTPS.', difficulty:'easy', timerSec:20},
    {id:'q3', text:'What is the virtual DOM?', difficulty:'medium', timerSec:60},
    {id:'q4', text:'Describe how to scale a Node.js application.', difficulty:'medium', timerSec:60},
    {id:'q5', text:'Design a rate limiter algorithm for an API.', difficulty:'hard', timerSec:120},
    {id:'q6', text:'Explain how you would debug a memory leak in production.', difficulty:'hard', timerSec:120}
  ]
}

export default function Interview(){
  const dispatch = useDispatch()
  const [candidate, setCandidate] = useState<any>(() => {
    const id = uuidv4()
    const base = { id, name:'', email:'', status:'not_started', currentQuestionIndex:0, messages: [], createdAt: Date.now() }
    // also add to redux
    try{ dispatch(addCandidate(base)) }catch(e){}
    saveCandidateLocal(base)
    return base
  })
  const [questions, setQuestions] = useState<any[]>([])
  const [loadingQuestions, setLoadingQuestions] = useState(false)
  const [text, setText] = useState('')
  const [remaining, setRemaining] = useState<number>(0)
  const timerRef = useRef<any>(null)
  const [profileExtracted, setProfileExtracted] = useState(false)

  useEffect(()=>{ const q = defaultQuestions(); setQuestions(q) },[])

  useEffect(()=> {
    saveCandidateLocal(candidate)
    try{ dispatch(updateCandidate({id:candidate.id, changes:candidate})) }catch(e){}
  },[candidate])

  useEffect(()=> {
    if(questions.length===0) return
    const idx = candidate.currentQuestionIndex
    if(idx >= questions.length) { setRemaining(0); return }
    if(!profileExtracted) return // require resume/profile before starting
    const q = questions[idx]
    const endsAt = Date.now() + q.timerSec*1000
    setCandidate((c:any)=>({...c, endsAt, status:'in_progress'}))
    setRemaining(q.timerSec)
    if(timerRef.current) clearInterval(timerRef.current)
    timerRef.current = setInterval(()=>{
      const left = Math.max(0, Math.ceil((endsAt - Date.now())/1000))
      setRemaining(left)
      if(left <= 0){
        clearInterval(timerRef.current)
        handleSubmit(true)
      }
    }, 300)
    return ()=> clearInterval(timerRef.current)
    // eslint-disable-next-line
  }, [candidate.currentQuestionIndex, questions, profileExtracted])

  async function handleSubmit(timedOut=false){
    const idx = candidate.currentQuestionIndex
    if(idx >= questions.length) return
    const q = questions[idx]
    const msg = { id: uuidv4(), role:'candidate', questionId:q.id, text: text || '', timeTakenSec: q.timerSec - remaining, timedOut }
    const updated = {...candidate, messages: [...candidate.messages, {question:q.text, ...msg}], currentQuestionIndex: idx+1}
    setCandidate(updated)
    setText('')
    try{
      const resp = await axios.post('/api/score-answer', { question: q.text, answer: msg.text, difficulty: q.difficulty })
      const {score, feedback} = resp.data
      const aiMsg = { id: uuidv4(), role:'ai', questionId:q.id, text: `Score: ${score}/10\nFeedback: ${feedback}`, timestamp: Date.now() }
      const saved = {...updated, messages: [...updated.messages, aiMsg]}
      setCandidate(saved)
      if(idx+1 >= questions.length){
        const res2 = await axios.post('/api/final-summary', { messages: saved.messages, candidateProfile: saved })
        setCandidate((c:any)=> ({...c, finalScore: res2.data.finalScore, summary: res2.data.summary, status:'completed'}))
      }
    }catch(err){
      console.error('scoring error', err)
      const aiMsg = { id: uuidv4(), role:'ai', questionId:q.id, text: `Score: 5/10\nFeedback: (stub)`, timestamp: Date.now() }
      setCandidate((c:any)=> ({...c, messages:[...c.messages, aiMsg], status: (idx+1)>=questions.length ? 'completed' : 'in_progress'}))
    }
  }

  const currentQuestion = questions[candidate.currentQuestionIndex]

  return (
    <div className="container">
      <h2>Candidate Interview</h2>

      <ResumeUploader onExtract={(info:any)=>{
        setCandidate((c:any)=>({...c, name: info.name, email: info.email, phone: info.phone, resumeFileName: info.fileName}))
        setProfileExtracted(true)
      }} />

      <div className="card" style={{marginTop:12}}>
        <p><strong>Candidate ID:</strong> {candidate.id}</p>
        <p><strong>Name:</strong> {candidate.name || '—'}</p>
        <p><strong>Email:</strong> {candidate.email || '—'}</p>
        <p><strong>Status:</strong> {candidate.status}</p>
      </div>

      {!profileExtracted ? (
        <div className="card"><p>Please upload your resume to extract profile before starting the interview.</p></div>
      ) : candidate.currentQuestionIndex >= questions.length ? (
        <div className="card">
          <h3>Interview completed</h3>
          <p>Final score: {candidate.finalScore ?? '—'}</p>
          <p>Summary: {candidate.summary ?? '—'}</p>
        </div>
      ) : (
        <div className="card">
          <h3>Question {candidate.currentQuestionIndex + 1} of {questions.length}</h3>
          <p><strong>({currentQuestion?.difficulty})</strong> {currentQuestion?.text}</p>
          <p><em>Time remaining: {remaining}s</em></p>
          <textarea value={text} onChange={(e)=>setText(e.target.value)} placeholder="Type your answer here..."></textarea>
          <p style={{marginTop:8}}>
            <button className="button" onClick={()=>handleSubmit(false)}>Submit</button>
            &nbsp;
            <button className="button" onClick={()=>{
              const id = candidate.id
              const fresh = {id, name:'', email:'', status:'not_started', currentQuestionIndex:0, messages: [], createdAt: Date.now()}
              setCandidate(fresh)
              saveCandidateLocal(fresh)
            }}>Restart</button>
          </p>
        </div>
      )}

      <div className="card">
        <h4>Chat log</h4>
        {candidate.messages.length === 0 ? <p>No messages yet.</p> : (
          <div>
            {candidate.messages.map((m:any)=>(
              <div key={m.id} style={{padding:8, borderBottom:'1px solid #f0f0f0'}}>
                <div style={{fontSize:12,color:'#666'}}>{m.role.toUpperCase()} {m.question ? `— Q: ${m.question}` : ''}</div>
                <div style={{whiteSpace:'pre-wrap'}}>{m.text}</div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
