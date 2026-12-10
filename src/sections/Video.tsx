import { useState } from 'react';
import type { DemoAudio } from '../demo/audio';
import { Section } from './Section';
import styles from './Video.module.css';

/** The demo video on YouTube. */
export const VIDEO_ID = 'GYJm41g2cJM';
export const VIDEO_URL = `https://www.youtube.com/watch?v=${VIDEO_ID}`;

// youtube-nocookie: no YouTube cookies until the visitor plays the video
const embedUrl = (id: string) => `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`;

/**
 * The app in action. A plain screen with a play key stands in for the player,
 * so nothing loads from YouTube until the visitor presses it.
 */
export function Video({ audio }: { audio: DemoAudio }) {
  const [on, setOn] = useState(false);

  const play = () => {
    if (audio.playing) void audio.toggle(); // don't play the web demo over the video
    setOn(true);
  };

  return (
    <Section id="video" title="See it in action"
      lead="The real app on Windows: songs split on the GPU, then mashed up live on the pads.">
      <div className="wrap">
        <div className={styles.screen}>
          {on ? (
            <iframe
              src={embedUrl(VIDEO_ID)}
              title="Sinter demo video"
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
              referrerPolicy="strict-origin-when-cross-origin"
            />
          ) : (
            <div className={styles.cover}>
              <span className={styles.label}>Sinter · demo</span>
              <button type="button" className="key key--big" onClick={play}>
                <svg width="16" height="18" viewBox="0 0 16 18" aria-hidden="true"><path d="M0 0v18l16-9z" fill="currentColor" /></svg>
                Play the demo
              </button>
              <span className={styles.from}>Plays from YouTube. <a href={VIDEO_URL} target="_blank" rel="noopener">Open it there</a></span>
            </div>
          )}
        </div>
      </div>
    </Section>
  );
}
