import { useState } from 'react';

import AuthScreen from '@/components/AuthScreen';
import HomeScreen from '@/components/HomeScreen';

export default function Index() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  if (!isLoggedIn) {
    return <AuthScreen onAuthDone={() => setIsLoggedIn(true)} />;
  }

  return <HomeScreen />;
}
