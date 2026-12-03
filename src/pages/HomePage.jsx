import { useEffect, useState } from 'react';
import { checkHealth } from '@/api/healthApi';

function HomePage() {
  const [status, setStatus] = useState('Checking backend...');

  useEffect(() => {
    checkHealth()
      .then((data) => setStatus(`Backend status: ${data.status}`))
      .catch(() => setStatus('Backend not reachable'));
  }, []);

  return (
    <main style={{ padding: '2rem', maxWidth: '720px', margin: '0 auto' }}>
      <h1>IS Capstone Frontend</h1>
      <p>{status}</p>
    </main>
  );
}

export default HomePage;
