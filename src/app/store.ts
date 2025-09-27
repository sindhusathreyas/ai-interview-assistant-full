import { configureStore, combineReducers } from '@reduxjs/toolkit'
import { persistStore, persistReducer } from 'redux-persist'
import localForage from 'localforage'
import candidateReducer from '../features/candidateSlice'

const rootReducer = combineReducers({ candidates: candidateReducer })
const persistConfig = { key: 'root', storage: localForage }

const persisted = persistReducer(persistConfig, rootReducer)

export const store = configureStore({ reducer: persisted })
export const persistor = persistStore(store)

export type RootState = ReturnType<typeof store.getState>
export type AppDispatch = typeof store.dispatch
