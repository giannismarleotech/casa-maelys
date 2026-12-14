import {createRoot} from 'react-dom/client'
import Site from './site'
const p=location.pathname.split('/')[1]
createRoot(document.getElementById('root')!).render(<Site p={p}/>)
