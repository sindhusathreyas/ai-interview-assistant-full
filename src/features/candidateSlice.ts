import { createSlice, PayloadAction } from '@reduxjs/toolkit'

export interface Message { id:string; role:string; text:string; question?:string; questionId?:string; timeTakenSec?:number; timedOut?:boolean }
export interface Candidate {
  id: string
  name?: string
  email?: string
  phone?: string
  status: 'not_started'|'in_progress'|'completed'
  currentQuestionIndex: number
  messages: Message[]
  finalScore?: number
  summary?: string
  createdAt: number
}

const initialState: Candidate[] = []

const slice = createSlice({
  name: 'candidates',
  initialState,
  reducers: {
    addCandidate(state, action: PayloadAction<Candidate>){ state.push(action.payload) },
    updateCandidate(state, action: PayloadAction<{id:string; changes:Partial<Candidate>}>) {
      const idx = state.findIndex(s => s.id === action.payload.id)
      if(idx>=0) state[idx] = { ...state[idx], ...action.payload.changes, updatedAt: Date.now() }
    },
    overwrite(state, action: PayloadAction<Candidate[]>) {
      return action.payload
    }
  }
})

export const { addCandidate, updateCandidate, overwrite } = slice.actions
export default slice.reducer
