import './index.css';
import { requestExpandedMode } from '@devvit/web/client';
import { createRoot } from 'react-dom/client';
export function Splash() {
  return (
    <main className="splash">
      <p>DAILY NLH RANGE READING</p>
      <h1>Range Detective</h1>
      <p>
        Read the action. Paint a range. Explore how others read the same hand.
      </p>
      <button onClick={(e) => requestExpandedMode(e.nativeEvent, 'game')}>
        Open hand
      </button>
      <p>No grades. Just poker discussion.</p>
    </main>
  );
}
createRoot(document.getElementById('root')!).render(<Splash />);
