import { createRoot } from 'react-dom/client'
import '@fontsource/abril-fatface/latin-400.css'
import '@fontsource/abril-fatface/latin-ext-400.css'
import '@fontsource-variable/newsreader/index.css'
import '@fontsource-variable/newsreader/wght-italic.css'
import './styles.css'
import { SHARED_DEFS } from './art.ts'
import { Home } from './Home.tsx'
import { usePath } from './net.ts'
import { Room } from './Room.tsx'

function App() {
  const m = usePath().match(/^\/r\/([A-Za-z]{1,8})\/?$/)
  return m ? <Room key={m[1].toUpperCase()} code={m[1].toUpperCase()} /> : <Home />
}
createRoot(document.getElementById('root')!).render(<><svg width="0" height="0" className="defs" aria-hidden><defs dangerouslySetInnerHTML={{ __html: SHARED_DEFS }} /></svg><App /></>)
