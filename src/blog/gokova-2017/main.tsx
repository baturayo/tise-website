import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Revealed } from '../../components/Revealed';
import '@fontsource-variable/newsreader/opsz.css';
import '@fontsource-variable/newsreader/opsz-italic.css';
import '@fontsource-variable/instrument-sans/wdth.css';
import '../blog.css';
import './gokova.css';
import { Gokova2017 } from './Gokova2017';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Revealed>
      <Gokova2017 />
    </Revealed>
  </StrictMode>,
);
