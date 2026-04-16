import React, { useState, useRef, Suspense } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Stars, Float, Text, PerspectiveCamera, Environment, MeshDistortMaterial, GradientTexture } from '@react-three/drei';
import * as THREE from 'three';
import { motion, AnimatePresence } from 'framer-motion';
import { Compass, Trophy, Sparkles, RotateCcw, ChevronRight, MapPin, Zap } from 'lucide-react';

// --- Types ---
interface Question {
  id: number;
  text: string;
  options: string[];
  correct: string;
  translation: string;
}

// --- Data ---
const QUESTIONS: Question[] = [
  { id: 1, text: "¿____ está el tesoro?", options: ["Donde", "Adonde", "De donde"], correct: "Donde", translation: "Որտե՞ղ է գանձը:" },
  { id: 2, text: "¿____ vas ahora?", options: ["Donde", "Adonde", "De donde"], correct: "Adonde", translation: "Ու՞ր ես հիմա գնում:" },
  { id: 3, text: "¿____ eres tú?", options: ["Donde", "Adonde", "De donde"], correct: "De donde", translation: "Որտեղի՞ց ես դու:" },
  { id: 4, text: "¿____ vienes?", options: ["Donde", "Adonde", "De donde"], correct: "De donde", translation: "Որտեղի՞ց ես գալիս:" },
  { id: 5, text: "¿____ caminamos?", options: ["Donde", "Adonde", "De donde"], correct: "Adonde", translation: "Ու՞ր ենք քայլում:" },
  { id: 6, text: "¿____ está la llave?", options: ["Donde", "Adonde", "De donde"], correct: "Donde", translation: "Որտե՞ղ է բանալին:" },
  { id: 7, text: "¿____ es este mapa?", options: ["Donde", "Adonde", "De donde"], correct: "De donde", translation: "Որտեղի՞ց է այս քարտեզը:" },
  { id: 8, text: "¿____ viajas mañana?", options: ["Donde", "Adonde", "De donde"], correct: "Adonde", translation: "Ու՞ր ես ճամփորդում վաղը:" },
  { id: 9, text: "¿____ vives?", options: ["Donde", "Adonde", "De donde"], correct: "Donde", translation: "Որտե՞ղ ես ապրում:" },
  { id: 10, text: "¿____ traes el agua?", options: ["Donde", "Adonde", "De donde"], correct: "De donde", translation: "Որտեղի՞ց ես բերում ջուրը:" },
];

// --- 3D Components ---

function GorCharacter({ position }: { position: [number, number, number] }) {
  const meshRef = useRef<THREE.Group>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.1;
    }
  });

  return (
    <group ref={meshRef} position={position}>
      {/* Body */}
      <mesh position={[0, 0.5, 0]}>
        <capsuleGeometry args={[0.3, 0.6, 4, 8]} />
        <meshStandardMaterial color="#3b82f6" />
      </mesh>
      {/* Head */}
      <mesh position={[0, 1.2, 0]}>
        <sphereGeometry args={[0.25, 16, 16]} />
        <meshStandardMaterial color="#fbbf24" />
      </mesh>
      {/* Eyes */}
      <mesh position={[0.1, 1.25, 0.2]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="black" />
      </mesh>
      <mesh position={[-0.1, 1.25, 0.2]}>
        <sphereGeometry args={[0.05, 8, 8]} />
        <meshStandardMaterial color="black" />
      </mesh>
      {/* Cape */}
      <mesh position={[0, 0.6, -0.2]} rotation={[0.2, 0, 0]}>
        <planeGeometry args={[0.6, 0.8]} />
        <meshStandardMaterial color="#ef4444" side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function Path({ progress }: { progress: number }) {
  return (
    <group>
      {/* Main Path */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 25]}>
        <planeGeometry args={[4, 60]} />
        <meshStandardMaterial color="#1e293b" />
      </mesh>
      
      {/* Checkpoints */}
      {QUESTIONS.map((_, i) => (
        <group key={i} position={[0, 0, i * 5]}>
          <mesh position={[0, 0.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.5, 32]} />
            <meshStandardMaterial color={i <= progress ? "#10b981" : "#334155"} />
          </mesh>
          <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
            <Text
              position={[0, 2, 0]}
              fontSize={0.5}
              color="white"
              anchorX="center"
              anchorY="middle"
            >
              {i + 1}
            </Text>
          </Float>
        </group>
      ))}

      {/* Environment Decorations */}
      {[...Array(20)].map((_, i) => (
        <mesh key={i} position={[(i % 2 === 0 ? 4 : -4), 0, i * 3]}>
          <coneGeometry args={[0.5, 2, 8]} />
          <meshStandardMaterial color="#065f46" />
        </mesh>
      ))}
    </group>
  );
}

// --- Main Component ---

export default function Gor3DAdventure() {
  const [step, setStep] = useState(0);
  const [gameState, setGameState] = useState<'intro' | 'playing' | 'won'>('intro');
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [cameraPos, setCameraPos] = useState<[number, number, number]>([0, 5, -5]);

  const handleAnswer = (option: string) => {
    if (feedback) return;

    const isCorrect = option === QUESTIONS[step].correct;
    setFeedback(isCorrect ? 'correct' : 'wrong');

    if (isCorrect) {
      setTimeout(() => {
        if (step === QUESTIONS.length - 1) {
          setGameState('won');
        } else {
          setStep(s => s + 1);
          setCameraPos([0, 5, (step + 1) * 5 - 5]);
        }
        setFeedback(null);
      }, 1500);
    } else {
      setTimeout(() => setFeedback(null), 1500);
    }
  };

  return (
    <div className="w-full h-screen bg-[#020617] relative overflow-hidden font-sans text-white">
      {/* 3D Scene */}
      <Canvas shadows>
        <PerspectiveCamera makeDefault position={[0, 5, step * 5 - 8]} />
        <OrbitControls enableZoom={false} enablePan={false} maxPolarAngle={Math.PI / 2.5} />
        
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <spotLight position={[0, 10, step * 5]} angle={0.3} penumbra={1} intensity={2} castShadow />
        
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        
        <Suspense fallback={null}>
          <Path progress={step} />
          <GorCharacter position={[0, 0, step * 5]} />
          <Environment preset="night" />
        </Suspense>
      </Canvas>

      {/* UI Overlays */}
      <AnimatePresence>
        {gameState === 'intro' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/80 backdrop-blur-xl p-6 text-center"
          >
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ repeat: Infinity, duration: 3 }}
              className="mb-8"
            >
              <div className="w-24 h-24 bg-blue-600 rounded-3xl flex items-center justify-center shadow-[0_0_50px_rgba(59,130,246,0.5)]">
                <Compass className="w-12 h-12 text-white" />
              </div>
            </motion.div>
            
            <h1 className="text-6xl font-black italic tracking-tighter uppercase mb-2 text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-emerald-400">
              Gor's 3D Journey
            </h1>
            <p className="text-slate-400 font-bold uppercase tracking-[0.3em] text-sm mb-12">
              Ճանապարհորդություն դեպի գիտելիք
            </p>

            <button
              onClick={() => setGameState('playing')}
              className="px-12 py-5 bg-blue-600 rounded-full font-black text-xl uppercase tracking-widest hover:bg-blue-500 transition-all active:scale-95 shadow-2xl"
            >
              Սկսել Ճամփորդությունը
            </button>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-between p-8 md:p-12">
            {/* Top Bar */}
            <div className="w-full flex justify-between items-start pointer-events-auto">
              <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10">
                <div className="text-[10px] font-black uppercase tracking-widest text-blue-400 mb-1">Progress</div>
                <div className="flex gap-1">
                  {QUESTIONS.map((_, i) => (
                    <div key={i} className={`w-6 h-2 rounded-full transition-all ${i <= step ? 'bg-blue-500' : 'bg-white/10'}`} />
                  ))}
                </div>
              </div>

              <div className="bg-black/40 backdrop-blur-md p-4 rounded-2xl border border-white/10 flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Location</div>
                  <div className="font-black italic">Checkpoint {step + 1}</div>
                </div>
              </div>
            </div>

            {/* Question Card */}
            <motion.div
              key={step}
              initial={{ y: 50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              className="w-full max-w-2xl bg-white text-slate-900 rounded-[2.5rem] p-8 md:p-10 shadow-2xl pointer-events-auto relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 p-6 opacity-5">
                <Sparkles className="w-32 h-32" />
              </div>

              <div className="space-y-6 relative z-10">
                <div className="flex items-center gap-2 text-blue-600 font-black uppercase tracking-widest text-xs">
                  <Zap className="w-4 h-4" />
                  Spanish Challenge
                </div>

                <div className="space-y-2">
                  <h2 className="text-3xl md:text-4xl font-black leading-tight">
                    {QUESTIONS[step].text.split('____').map((part, i) => (
                      <React.Fragment key={i}>
                        {part}
                        {i === 0 && <span className="text-blue-500 underline decoration-4 underline-offset-8">?</span>}
                      </React.Fragment>
                    ))}
                  </h2>
                  <p className="text-slate-400 font-bold italic text-lg">
                    {QUESTIONS[step].translation}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {QUESTIONS[step].options.map((opt) => (
                    <button
                      key={opt}
                      disabled={!!feedback}
                      onClick={() => handleAnswer(opt)}
                      className={`py-4 rounded-2xl font-black text-xl transition-all border-b-4 active:translate-y-1 active:border-b-0 ${
                        feedback === 'correct' && opt === QUESTIONS[step].correct
                          ? 'bg-emerald-500 border-emerald-700 text-white'
                          : feedback === 'wrong' && opt !== QUESTIONS[step].correct
                          ? 'bg-slate-100 border-slate-200 text-slate-300 opacity-50'
                          : 'bg-slate-100 border-slate-300 text-slate-900 hover:bg-blue-600 hover:text-white hover:border-blue-800'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>

                {feedback && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className={`p-4 rounded-2xl font-black text-center uppercase tracking-widest ${feedback === 'correct' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}
                  >
                    {feedback === 'correct' ? 'ՃԻՇՏ Է! ՇԱՐԺՎՈՒՄ ԵՆՔ ԱՌԱՋ' : 'ՍԽԱԼ Է! ՓՈՐՁԻՐ ՆՈՐԻՑ'}
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {gameState === 'won' && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-2xl p-6 text-center"
          >
            <Trophy className="w-32 h-32 text-amber-400 mb-8 drop-shadow-[0_0_50px_rgba(251,191,36,0.5)]" />
            <h2 className="text-6xl font-black italic uppercase tracking-tighter mb-4">
              ԳՈՌԸ <span className="text-emerald-400">ՀԱՂԹԵՑ!</span>
            </h2>
            <p className="text-slate-400 font-bold text-xl uppercase tracking-[0.2em] mb-12">
              Ճանապարհորդությունը հաջողությամբ ավարտվեց:
            </p>
            <button
              onClick={() => {
                setStep(0);
                setGameState('intro');
              }}
              className="px-12 py-5 bg-white text-slate-900 rounded-full font-black text-xl uppercase tracking-widest hover:bg-amber-400 transition-all active:scale-95 shadow-2xl"
            >
              Նորից Սկսել
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Instructions */}
      <div className="absolute bottom-6 left-6 text-[10px] font-black uppercase tracking-[0.4em] text-slate-600">
        3D Adventure Engine v1.0
      </div>
    </div>
  );
}
