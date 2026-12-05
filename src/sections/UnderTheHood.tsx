import { Section } from './Section';
import styles from './content.module.css';

const PARTS = [
  { title: 'Audio engine', text: 'Lock-free threads, nothing allocates in the audio callback, every change lands on the beat.' },
  { title: 'Stem split', text: 'Mel-Band RoFormer and HT Demucs through ONNX Runtime on the GPU, each checked against PyTorch.' },
  { title: 'Analysis', text: 'Beats, bar 1, key and song sections, detected on device.' },
  { title: 'Interface', text: 'SDL3 GPU and Dear ImGui, styled after real studio hardware, 12 themes.' },
];

export function UnderTheHood() {
  return (
    <Section id="tech" title="Under the hood" lead="Native C++20. No Electron, no web view, no cloud: everything runs on your PC.">
      <div className="wrap">
        <div className={styles.tech}>
          {PARTS.map((part) => (
            <div key={part.title} className={styles.card}>
              <h3 className="mono">{part.title}</h3>
              <p>{part.text}</p>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}
