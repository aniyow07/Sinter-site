import styles from './content.module.css';

const PARTS = [
  { title: 'Audio', text: "Every change lands on the beat. The audio thread never waits on anything, so it doesn't crackle when you hammer the pads." },
  { title: 'Splitting', text: 'Mel-Band RoFormer for vocals and HT Demucs for the rest, run with ONNX Runtime on the GPU and checked against the original PyTorch models.' },
  { title: 'Listening', text: 'Beats, bar 1, key and song sections are worked out on your PC with Beat This! and SongFormer.' },
  { title: 'Look', text: 'Drawn with SDL3 and Dear ImGui, styled after real studio hardware, in 12 themes.' },
];

export function UnderTheHood() {
  return (
    <section className="section" id="tech">
      <div className={`wrap ${styles.hood}`}>
        <div>
          <h2>Under the hood</h2>
          <p className="lead">Native C++. No browser inside, no cloud. Your songs never leave your PC.</p>
        </div>
        <div>
          <dl>
            {PARTS.map((p) => (
              <div key={p.title}><dt>{p.title}</dt><dd>{p.text}</dd></div>
            ))}
          </dl>
          <p className={styles.credits}>Thanks to the people behind Mel-Band RoFormer, HT Demucs, Beat This!, SongFormer, MuQ and MusicFM.</p>
        </div>
      </div>
    </section>
  );
}
