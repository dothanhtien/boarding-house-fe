"use client";

import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import type { PhotoSize } from "./meterFrame";

/** `size` is null whenever there is no live picture to capture. */
export function useMeterCamera(videoRef: RefObject<HTMLVideoElement | null>) {
  const [size, setSize] = useState<PhotoSize | null>(null);
  const [isUnavailable, setIsUnavailable] = useState(false);
  const runRef = useRef<(() => Promise<void>) | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const listeners = new AbortController();
    const { signal } = listeners;
    let stream: MediaStream | undefined;
    let isRunning = false;
    let wasOpened = false;
    let isRefused = false;

    const stop = () => stream?.getTracks().forEach((track) => track.stop());
    const isLive = () =>
      !!stream
        ?.getVideoTracks()
        .some((track) => track.readyState === "live" && !track.muted);
    const showSize = () => {
      if (video.videoWidth > 0 && isLive()) {
        setSize({ width: video.videoWidth, height: video.videoHeight });
      }
    };

    const open = async () => {
      stop();
      // Undefined outside HTTPS and localhost: it throws, like a refused permission
      const opened = await navigator.mediaDevices.getUserMedia({
        audio: false,
        video: {
          facingMode: "environment",
          width: { ideal: 1920 },
          height: { ideal: 1440 },
        },
      });
      stream = opened;
      if (signal.aborted) {
        stop();
        return;
      }
      wasOpened = true;
      for (const track of opened.getVideoTracks()) {
        // The phone takes the camera away when it locks or another app uses it
        const handleInterrupt = () => {
          if (stream !== opened) return;
          setSize(null);
          if (track.readyState === "ended") void run();
        };
        track.addEventListener("ended", handleInterrupt, { signal });
        track.addEventListener("mute", handleInterrupt, { signal });
        track.addEventListener("unmute", () => void run(), { signal });
      }
      video.srcObject = opened;
    };

    // Opens the camera, or brings it back after an interruption
    const run = async () => {
      if (signal.aborted || isRunning || isRefused || document.hidden) return;
      isRunning = true;
      try {
        if (!isLive()) await open();
        if (signal.aborted) return;
        await video.play();
        setIsUnavailable(false);
        showSize();
      } catch {
        if (signal.aborted) return;
        // Don't ask again each time the page is shown
        isRefused = !wasOpened;
        setSize(null);
        setIsUnavailable(true);
      } finally {
        isRunning = false;
      }
    };

    // Also fires when the phone is turned
    video.addEventListener("resize", showSize, { signal });
    document.addEventListener("visibilitychange", () => void run(), { signal });
    runRef.current = run;
    void run();
    return () => {
      listeners.abort();
      runRef.current = null;
      video.srcObject = null;
      stop();
    };
  }, [videoRef]);

  const resume = useCallback(() => void runRef.current?.(), []);

  return { size, isUnavailable, resume };
}
