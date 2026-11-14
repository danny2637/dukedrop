import { useState } from 'react';
import { APP_NAME } from '../config';

/** The DukeDrop logo. Uses public/logo.png when present, else a matching wordmark. */
export function Logo({ height = 30 }: { height?: number }) {
  const [failed, setFailed] = useState(false);
  if (!failed) return <img src="./logo.png" alt={APP_NAME} style={{ height }} className="w-auto select-none" onError={() => setFailed(true)} draggable={false} />;
  return (
    <span className="font-display select-none font-bold leading-none tracking-tight" style={{ fontSize: height * 0.8 }} aria-label={APP_NAME}>
      <span className="text-[#9B86C9] [-webkit-text-stroke:1.5px_#6E58A8] dark:text-[#C2B2E8]">Duke</span>
      <span className="text-[#F3DD98] [-webkit-text-stroke:1.5px_#D9B45C]">Drop</span>
    </span>
  );
}
