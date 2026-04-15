import { useState, useEffect } from 'react';
import * as Network from 'expo-network';

export const useNetwork = () => {
  const [isOnline, setIsOnline] = useState(true);
  const [connectionType, setConnectionType] = useState<Network.NetworkStateType | null>(null);

  useEffect(() => {
    let isMounted = true;

    const checkNetwork = async () => {
      try {
        const state = await Network.getNetworkStateAsync();
        if (isMounted) {
          setIsOnline(state.isConnected ?? true);
          setConnectionType(state.type || null);
        }
      } catch (e) {
        console.error('[useNetwork] Error checking network', e);
      }
    };

    checkNetwork();
    
    // Poll every 5 seconds as a simple fallback if no listener
    const interval = setInterval(checkNetwork, 5000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  return { isOnline, connectionType };
};
