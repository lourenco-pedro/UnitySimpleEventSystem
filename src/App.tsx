/* eslint-disable @typescript-eslint/no-unused-vars */
import { HashRouter, Route, Routes } from 'react-router-dom';
import { StoryEditor } from './story_editor';
import StoryPage from './pages/StoryPage';
import { ProgressionProvider, StoryProvider } from './story/providers';
import { SidePanelProvider } from './story_editor/providers/SidePanelProvider';
import { ToastProvider } from './story_editor/providers';

const routes = {
  home: '/',
  storyEditor: '/editor',
  story: '/story'
};

function App() {
  return (
    <ToastProvider>
    <SidePanelProvider>
    <StoryProvider>
    <ProgressionProvider>
    <HashRouter>
      <Routes>
          <Route path={routes.home} element={<StoryEditor/>}/>
          <Route path={routes.storyEditor} element={<StoryEditor/>}/>
          <Route path={routes.story} element={<StoryPage/>}/>
      </Routes>
    </HashRouter>
    </ProgressionProvider>
    </StoryProvider>
    </SidePanelProvider>
    </ToastProvider>
  )
}

export default App
