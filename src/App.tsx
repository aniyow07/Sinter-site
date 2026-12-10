import { useState } from 'react';
import { DemoAudio } from './demo/audio';
import { DEMO } from './demo/catalog';
import { createJamStore } from './demo/jamStore';
import { Transport } from './lib/transport';
import { Demo } from './sections/Demo';
import { Footer } from './sections/Footer';
import { Hero } from './sections/Hero';
import { HowItWorks } from './sections/HowItWorks';
import { Nav } from './sections/Nav';
import { Screenshots } from './sections/Screenshots';
import { UnderTheHood } from './sections/UnderTheHood';
import { Video } from './sections/Video';

export function App() {
  // one jam and one musical clock, shared by the 3D hero and the demo panel
  const [jam] = useState(createJamStore);
  const [transport] = useState(() => new Transport({ bpm: DEMO.bpm }));
  const [audio] = useState(() => new DemoAudio(jam, transport));

  return (
    <>
      <a className="skip-link btn" href="#demo">Skip to the demo</a>
      <Nav />
      <main id="top">
        <Hero jam={jam} transport={transport} />
        <Video audio={audio} />
        <Demo jam={jam} transport={transport} audio={audio} />
        <Screenshots />
        <HowItWorks />
        <UnderTheHood />
      </main>
      <Footer />
    </>
  );
}
