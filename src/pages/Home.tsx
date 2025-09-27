import React from 'react'
import { Link } from 'react-router-dom'

export default function Home(){
  return (
    <div className="container">
      <h1>AI Interview Assistant — Minimal Starter</h1>
      <div className="card">
        <p>This starter includes a simplified frontend and backend that let you:</p>
        <ul>
          <li>Upload a resume (PDF/DOCX content extraction is minimal in this starter)</li>
          <li>Run a 6-question timed interview (auto-submit on timeout)</li>
          <li>AI scoring via backend endpoints (stubbed if OPENAI_API_KEY missing)</li>
        </ul>
        <p>
          <Link to="/interview"><button className="button">Start Interview (as candidate)</button></Link>
          &nbsp;
          <Link to="/dashboard"><button className="button">Interviewer Dashboard</button></Link>
        </p>
      </div>
    </div>
  )
}
