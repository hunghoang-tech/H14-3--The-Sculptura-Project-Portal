import React, { useEffect, useRef, useCallback } from 'react';

const STORAGE_STATE_KEY = 'cn82-bf2-monitor-v2';
const STORAGE_COUNTS_KEY = 'cn82-bf2-counts-v2';

const FocusPoints: React.FC = () => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sendStateToIframe = useCallback(() => {
    let savedState: any = null;
    try {
      const raw = localStorage.getItem(STORAGE_STATE_KEY);
      if (raw) {
        savedState = JSON.parse(raw);
      }
    } catch {
      savedState = null;
    }

    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({
        type: 'FIREBASE_STATE_LOADED',
        state: savedState
      }, '*');
    }
  }, []);

  useEffect(() => {
    const handleMessage = (e: MessageEvent) => {
      if (!e.data || !e.data.type) return;

      if (e.data.type === 'IFRAME_READY') {
        sendStateToIframe();
      }

      if (e.data.type === 'SAVE_FOCUS_STATE') {
        try {
          localStorage.setItem(STORAGE_STATE_KEY, JSON.stringify(e.data.state));
        } catch (error) {
          console.error('Error saving focus state locally', error);
        }
      }

      if (e.data.type === 'SAVE_FOCUS_COUNTS') {
        try {
          localStorage.setItem(STORAGE_COUNTS_KEY, JSON.stringify(e.data.counts));
        } catch (error) {
          console.error('Error saving focus counts locally', error);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [sendStateToIframe]);

  return (
    <div className="w-full h-full min-h-[calc(100vh-3.5rem)] md:min-h-screen relative">
      <iframe 
        ref={iframeRef}
        src="/cn82/index.html" 
        className="w-full h-full border-none"
        style={{ minHeight: 'calc(100vh - 3.5rem)' }}
        title="Focus Points"
        onLoad={sendStateToIframe}
      />
    </div>
  );
};

export default FocusPoints;
