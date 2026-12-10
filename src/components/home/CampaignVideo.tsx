import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';

const USER_PAUSED_KEY = 'nameless-campaign-video-user-paused';

export function CampaignVideo() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [message, setMessage] = useState('Campaign film is ready.');
  const reduceMotion = useReducedMotion();
  const autoplayTried = useRef(false);
  const pausedByVisitor = useRef(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || reduceMotion) {
      setMessage(reduceMotion ? 'Automatic playback is disabled by your reduced-motion preference. Press play with sound to start.' : 'Campaign film is ready.');
      return;
    }
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (connection?.saveData) {
      setMessage('Automatic playback is paused to save data. Press play with sound to start.');
      return;
    }

    let observer: IntersectionObserver | undefined;
    const attemptAudibleAutoplay = async () => {
      let pausedInSession = false;
      try { pausedInSession = window.sessionStorage.getItem(USER_PAUSED_KEY) === '1'; } catch { /* Session storage can be unavailable. */ }
      if (autoplayTried.current || pausedByVisitor.current || pausedInSession) return;
      autoplayTried.current = true;
      video.muted = false;
      video.volume = 1;
      try {
        await video.play();
        setAutoplayBlocked(false);
        setMessage('Campaign film autoplayed with sound.');
      } catch {
        setAutoplayBlocked(true);
        setPlaying(false);
        setMessage('Your browser blocked autoplay with sound. Press Play with sound to start the film.');
      }
    };

    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void attemptAudibleAutoplay();
          observer?.disconnect();
        }
      }, { rootMargin: '120px 0px', threshold: 0.01 });
      observer.observe(video);
    } else {
      void attemptAudibleAutoplay();
    }
    return () => observer?.disconnect();
  }, [reduceMotion]);

  async function togglePlayback() {
    const video = videoRef.current;
    if (!video) return;
    if (failed) {
      setFailed(false);
      video.load();
      setMessage('Retrying the campaign film.');
    }
    if (video.paused || video.ended) {
      pausedByVisitor.current = false;
      try { window.sessionStorage.removeItem(USER_PAUSED_KEY); } catch { /* Playback still works without session storage. */ }
      if (video.ended) video.currentTime = 0;
      video.muted = false;
      video.volume = 1;
      try {
        await video.play();
        setPlaying(true);
        setAutoplayBlocked(false);
        setMessage('Campaign film playing with sound.');
      } catch {
        setPlaying(false);
        setAutoplayBlocked(true);
        setMessage('Playback did not start. Press Play with sound to try again.');
      }
    } else {
      pausedByVisitor.current = true;
      try { window.sessionStorage.setItem(USER_PAUSED_KEY, '1'); } catch { /* Current component state still prevents autoplay. */ }
      video.pause();
      setPlaying(false);
      setMessage('Campaign film paused.');
    }
  }

  return (
    <motion.div className="campaign-video" initial={reduceMotion ? false : { opacity: 0, scale: .99 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true, amount: .2 }} transition={{ duration: reduceMotion ? 0 : .55, ease: 'easeOut' }}>
      <video ref={videoRef} className="campaign-video__media" playsInline preload="none" poster="/assets/brand/nameless-campaign-poster.webp" aria-label="NAMeless denim campaign film" onPlay={() => { setPlaying(true); setFailed(false); }} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); pausedByVisitor.current = false; setMessage('Campaign film ended. Press play to watch again.'); }} onError={() => { setFailed(true); setPlaying(false); setMessage('The campaign film could not load. Press retry to try again.'); }}>
        <source src="/assets/brand/nameless-campaign-web.mp4" type="video/mp4" />
      </video>
      {failed && <img className="campaign-video__fallback" src="/assets/brand/nameless-campaign-poster.webp" width="720" height="1280" alt="Monochrome still from the NAMeless campaign film" />}
      <button className={autoplayBlocked ? 'campaign-video__play is-autoplay-blocked' : 'campaign-video__play'} type="button" onClick={togglePlayback} aria-label={failed ? 'Retry campaign video with sound' : playing ? 'Pause campaign video' : 'Play campaign video with sound'}>
        {playing ? <Pause size={18} /> : <Play size={18} />}<span>{failed ? 'RETRY FILM' : playing ? 'PAUSE FILM' : 'PLAY WITH SOUND'}</span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">{message}</span>
    </motion.div>
  );
}
