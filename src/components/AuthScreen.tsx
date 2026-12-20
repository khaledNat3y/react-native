import { useState } from 'react';

import SignInScreen from '@/components/SignInScreen';
import SignUpScreen from '@/components/SignUpScreen';

type Props = {
  onAuthDone: () => void;
};

export default function AuthScreen({ onAuthDone }: Props) {
  const [screen, setScreen] = useState('signin');

  const handleSignUp = async () => {
    onAuthDone();
  };

  const handleSignIn = async () => {
    onAuthDone();
  };

  if (screen === 'signup') {
    return <SignUpScreen onSignUp={handleSignUp} onLogInPress={() => setScreen('signin')} />;
  }

  return <SignInScreen onSignIn={handleSignIn} onSignUpPress={() => setScreen('signup')} />;
}
