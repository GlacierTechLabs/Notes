import { useState } from 'react'
import './App.css'

import NotesApp from "./components/NotesApp";
import ExportMenu from './components/ExportMenu';

function App() {
  const [count, setCount] = useState(0)
  const [showExportMenu, setShowExportMenu] = useState(false);

  return (
    <>
      <NotesApp />
    </>
  )
}

export default App
