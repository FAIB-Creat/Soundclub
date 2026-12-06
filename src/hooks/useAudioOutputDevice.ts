import { useCallback, useEffect, useState } from 'react';
import {
  detectAudioOutputFromDevices,
  type DetectedAudioOutputState,
} from '../utils/musicHelpers';

export interface AudioOutputDeviceHookState extends DetectedAudioOutputState {
  refreshDevices: () => Promise<void>;
}

const DEFAULT_OUTPUT_STATE: DetectedAudioOutputState = {
  isHeadsetConnected: false,
  deviceLabel: 'Speaker Perangkat',
  outputCount: 0,
  hasHiddenLabels: true,
};

export function useAudioOutputDevice(): AudioOutputDeviceHookState {
  const [deviceState, setDeviceState] = useState<DetectedAudioOutputState>(DEFAULT_OUTPUT_STATE);

  const refreshDevices = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.enumerateDevices) {
      return;
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const detected = detectAudioOutputFromDevices(devices);
      setDeviceState((prev) => {
        if (
          prev.isHeadsetConnected === detected.isHeadsetConnected &&
          prev.deviceLabel === detected.deviceLabel &&
          prev.outputCount === detected.outputCount &&
          prev.hasHiddenLabels === detected.hasHiddenLabels
        ) {
          return prev;
        }
        return detected;
      });
    } catch {
      // Safe fallback when browser restricts device enumeration
    }
  }, []);

  useEffect(() => {
    void refreshDevices();
    const mediaDevices = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    const handleDeviceChange = () => {
      void refreshDevices();
    };
    const handleFocus = () => {
      void refreshDevices();
    };
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        void refreshDevices();
      }
    };

    mediaDevices?.addEventListener?.('devicechange', handleDeviceChange);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      mediaDevices?.removeEventListener?.('devicechange', handleDeviceChange);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [refreshDevices]);

  return {
    ...deviceState,
    refreshDevices,
  };
}
