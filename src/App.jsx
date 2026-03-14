import { useState } from 'react';
import { AIProvider } from './context/AIContext';
import { LandingPage } from './components/landing/LandingPage';
import { SetupScreen } from './components/setup/SetupScreen';
import { PatternAtlas } from './components/atlas/PatternAtlas';

export default function App() {
  // screen: "landing" | "setup" | "atlas"
  const [screen, setScreen] = useState("landing");

  return (
    <AIProvider>
      {screen === "landing" && (
        <LandingPage onEnter={() => setScreen("setup")} />
      )}
      {screen === "setup" && (
        <SetupScreen onDone={() => setScreen("atlas")} />
      )}
      {screen === "atlas" && (
        <PatternAtlas onBackToLanding={() => setScreen("landing")} />
      )}
    </AIProvider>
  );
}
