import { StageProvider } from '../hooks/use-stage';
import { AskGrid } from './organisms/ask-grid';
import { AutoRule } from './organisms/auto-rule';
import { BackgroundThreads } from './organisms/background-threads';
import { Community } from './organisms/community';
import { ConnectPanel } from './organisms/connect-panel';
import { Contribute } from './organisms/contribute';
import { DayStory } from './organisms/day-story';
import { Faq } from './organisms/faq';
import { GalleryShelf } from './organisms/gallery-shelf';
import { Hero } from './organisms/hero';
import { Manifesto } from './organisms/manifesto';
import { PresenceMaker } from './organisms/presence-maker';
import '../landing.css';

export function LandingPage() {
  return (
    <StageProvider>
      <BackgroundThreads />
      <Hero />
      <Manifesto />
      <DayStory />
      <AutoRule />
      <ConnectPanel />
      <AskGrid />
      <GalleryShelf />
      <Contribute />
      <Community />
      <Faq />
      <PresenceMaker />
    </StageProvider>
  );
}
