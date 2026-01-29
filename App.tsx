
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Heart, Sparkles, CheckCircle, RefreshCcw, ArrowRight, Download, Eye, Quote } from 'lucide-react';
import { AppStage, CapturedPhoto } from './types';
import { enhancePhoto } from './services/geminiService';
import { uploadToGoogleDrive } from './services/driveService';

const ROMANTIC_QUOTES = [
  "“Andábamos sin buscarnos, pero sabiendo que andábamos para encontrarnos.” — Cortázar",
  "“Para mi corazón basta tu pecho, para tu libertad bastan mis alas.” — Neruda",
  "“El alma que hablar puede con los ojos, también puede besar con la mirada.” — Bécquer",
  "“Te quiero no por quien eres, sino por quien soy cuando estoy contigo.” — Gabriel García Márquez",
  "“La medida del amor es amar sin medida.” — San Agustín",
  "“Donde hay amor, hay vida.” — Mahatma Gandhi",
  "“Amar no es mirarse el uno al otro; es mirar juntos en la misma dirección.” — Antoine de Saint-Exupéry"
];

const App: React.FC = () => {
  const [stage, setStage] = useState<AppStage>(AppStage.LANDING);
  const [photo, setPhoto] = useState<CapturedPhoto | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [processingStatus, setProcessingStatus] = useState<string>("");
  const [currentQuote, setCurrentQuote] = useState(0);
  const [showFullImage, setShowFullImage] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const LOGO_URL = "https://images.squarespace-cdn.com/content/v1/660c18d94f27f0581efc915e/19614f1b-4d7a-43c3-8e47-e6f663065b20/Carolines-400-Logo-Gold-Metallic.png";

  useEffect(() => {
    let isActive = true;
    const initCamera = async () => {
      if (stage === AppStage.CAMERA && videoRef.current) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 1280 } } 
          });
          if (isActive && videoRef.current) {
            videoRef.current.srcObject = stream;
            streamRef.current = stream;
          }
        } catch (err) {
          setError("Acceso denegado a la cámara. Revisa los permisos.");
          setStage(AppStage.LANDING);
        }
      }
    };
    initCamera();
    return () => { isActive = false; };
  }, [stage]);

  // Rotar frases románticas durante la carga
  useEffect(() => {
    let interval: number;
    if (stage === AppStage.ENHANCING) {
      interval = window.setInterval(() => {
        setCurrentQuote(prev => (prev + 1) % ROMANTIC_QUOTES.length);
      }, 4000);
    }
    return () => clearInterval(interval);
  }, [stage]);

  const stopStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const size = Math.min(video.videoWidth, video.videoHeight);
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, (video.videoWidth - size) / 2, (video.videoHeight - size) / 2, size, size, 0, 0, size, size);
        setPhoto({ original: canvas.toDataURL('image/jpeg', 0.9), timestamp: Date.now() });
        setStage(AppStage.PREVIEW);
        stopStream();
      }
    }
  };

  const processAndUpload = async () => {
    if (!photo) return;
    setStage(AppStage.ENHANCING);
    try {
      setProcessingStatus("Perfeccionando la luz...");
      const enhanced = await enhancePhoto(photo.original);
      const finalImage = enhanced || photo.original;
      
      setProcessingStatus("Enviando al proyector...");
      await uploadToGoogleDrive(finalImage, photo.timestamp);
      
      setPhoto(prev => prev ? { ...prev, enhanced: finalImage } : null);
      setStage(AppStage.SUCCESS);
    } catch (err) {
      setError("Algo salió mal. Por favor, intenta de nuevo.");
      setStage(AppStage.PREVIEW);
    }
  };

  const downloadImage = () => {
    if (!photo) return;
    const link = document.createElement('a');
    link.href = photo.enhanced || photo.original;
    link.download = `Eterna-Caroline-${photo.timestamp}.jpg`;
    link.click();
  };

  const reset = () => {
    stopStream();
    setPhoto(null);
    setProcessingStatus("");
    setStage(AppStage.LANDING);
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center p-6 overflow-hidden">
      {/* Background Orbs */}
      <div className="absolute top-[-15%] left-[-10%] w-[70%] h-[70%] bg-[#E50905]/10 blur-[160px] rounded-full animate-pulse-slow"></div>
      <div className="absolute bottom-[-15%] right-[-10%] w-[70%] h-[70%] bg-[#730606]/20 blur-[160px] rounded-full animate-pulse-slow" style={{ animationDelay: '3s' }}></div>

      <div className="w-full max-w-md z-10 flex flex-col items-center">
        {/* Logo Section */}
        <div className="mb-10 fade-up-luxury">
          <img src={LOGO_URL} alt="Caroline's Logo" className="h-24 md:h-28 object-contain drop-shadow-2xl" />
        </div>

        {stage === AppStage.LANDING && (
          <div className="text-center space-y-12 fade-up-luxury">
            <div className="space-y-4 px-2">
              <h2 className="text-[#f3e5ab]/60 uppercase tracking-[0.6em] text-[9px] font-bold">Experiencia de Gala</h2>
              <h1 className="text-5xl font-luxury text-gold tracking-tighter leading-tight">Eterna Memories</h1>
              <p className="text-[#f3e5ab]/40 font-light text-sm italic tracking-[0.15em]">Capturen su esencia bajo la luz de esta noche</p>
            </div>
            <div className="glass-card p-10 rounded-[3rem] space-y-8 relative">
              <div className="absolute top-0 right-10 -translate-y-1/2">
                 <Heart className="text-[#E50905]/40 fill-[#E50905]/10" size={40} />
              </div>
              <p className="text-white/70 leading-relaxed font-light text-base">Tómense una fotografía juntos. Nuestra IA la preparará para ser parte del Medley oficial del show.</p>
              <button onClick={() => setStage(AppStage.CAMERA)} className="w-full btn-luxury py-5 rounded-full font-bold flex items-center justify-center gap-4 uppercase tracking-[0.2em] text-[10px]">Iniciar Captura <ArrowRight size={18} /></button>
            </div>
          </div>
        )}

        {stage === AppStage.CAMERA && (
          <div className="w-full space-y-12 fade-up-luxury">
            <div className="relative aspect-square rounded-[3rem] overflow-hidden glass-card">
              <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover scale-x-[-1]" />
              <div className="absolute top-6 left-1/2 -translate-x-1/2 bg-black/60 px-4 py-1.5 rounded-full border border-white/10 flex items-center gap-2 backdrop-blur-md">
                <div className="w-1.5 h-1.5 bg-[#E50905] rounded-full animate-pulse"></div>
                <span className="text-[9px] uppercase tracking-[0.3em] text-[#f3e5ab]">Cámara en vivo</span>
              </div>
            </div>
            <div className="flex flex-col items-center gap-6">
              <button onClick={capturePhoto} className="w-20 h-20 bg-white rounded-full flex items-center justify-center border-[8px] border-[#400404] active:scale-95 transition-all shadow-2xl">
                <Camera size={28} className="text-black" />
              </button>
              <button onClick={reset} className="text-white/30 text-[9px] uppercase tracking-[0.3em] hover:text-white/50 transition-colors">Volver al inicio</button>
            </div>
          </div>
        )}

        {stage === AppStage.PREVIEW && photo && (
          <div className="w-full space-y-8 fade-up-luxury">
            <div className="aspect-square rounded-[3rem] overflow-hidden glass-card shadow-2xl relative">
              <img src={photo.original} className="w-full h-full object-cover" alt="Captured" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent pointer-events-none"></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <button onClick={() => setStage(AppStage.CAMERA)} className="btn-secondary py-4 rounded-full text-white/60 text-[9px] uppercase tracking-[0.2em] flex items-center justify-center gap-2"><RefreshCcw size={14} /> Repetir</button>
              <button onClick={processAndUpload} className="btn-luxury py-4 rounded-full text-[9px] uppercase tracking-[0.2em] font-bold flex items-center justify-center gap-2">Subir al Medley <Sparkles size={14} /></button>
            </div>
          </div>
        )}

        {stage === AppStage.ENHANCING && (
          <div className="text-center space-y-16 py-12 fade-up-luxury w-full">
            <div className="relative inline-block">
              <div className="absolute inset-0 bg-[#d4af37]/20 blur-[60px] rounded-full animate-pulse"></div>
              <Sparkles size={64} className="text-[#d4af37] relative animate-bounce" />
            </div>
            
            <div className="space-y-10 px-4">
              <div className="space-y-2">
                <h2 className="text-4xl font-luxury text-gold">Revelando Magia</h2>
                <div className="loading-shimmer-container"><div className="loading-shimmer-bar"></div></div>
                <p className="text-[#f3e5ab]/30 text-[9px] tracking-[0.4em] uppercase pt-2">{processingStatus}</p>
              </div>

              {/* Romantic Quote Transition */}
              <div className="min-h-[80px] flex items-center justify-center">
                <p key={currentQuote} className="text-[#f3e5ab]/70 font-luxury italic text-xl animate-fade-in px-6 leading-relaxed">
                  {ROMANTIC_QUOTES[currentQuote]}
                </p>
              </div>
            </div>
          </div>
        )}

        {stage === AppStage.SUCCESS && photo && (
          <div className="text-center space-y-8 fade-up-luxury w-full">
            <div className="glass-card p-8 rounded-[3.5rem] space-y-8 relative overflow-hidden">
              <div className="w-16 h-16 bg-[#d4af37]/10 text-[#d4af37] rounded-full mx-auto flex items-center justify-center border border-[#d4af37]/20 shadow-inner">
                <CheckCircle size={32} />
              </div>
              
              <div className="space-y-4">
                <h2 className="text-3xl font-luxury text-gold">¡Momento Inmortalizado!</h2>
                <p className="text-[#f3e5ab]/60 text-xs px-6 font-light">Su fotografía ha sido enviada con éxito. Estén atentos a la pantalla principal durante el show.</p>
              </div>

              <div className="relative group mx-auto w-52 aspect-square rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
                <img src={photo.enhanced || photo.original} className="w-full h-full object-cover" alt="Final Result" />
                <button 
                  onClick={() => setShowFullImage(true)}
                  className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                >
                  <Eye className="text-white" size={24} />
                </button>
              </div>

              <div className="flex flex-col gap-3 pt-4">
                <button onClick={downloadImage} className="btn-luxury py-4 rounded-full text-[9px] uppercase tracking-[0.2em] font-bold flex items-center justify-center gap-2 shadow-lg">
                  <Download size={16} /> Guardar recuerdo
                </button>
                <button onClick={reset} className="btn-secondary py-3 rounded-full text-white/40 text-[9px] uppercase tracking-[0.2em] flex items-center justify-center gap-2">
                  <RefreshCcw size={14} /> Tomar otra
                </button>
              </div>
            </div>
            <p className="text-[8px] text-white/20 uppercase tracking-[0.3em] font-medium">ID de Sesión: {photo.timestamp.toString().slice(-6)}</p>
          </div>
        )}
      </div>

      {/* Full Image Modal */}
      {showFullImage && photo && (
        <div className="fixed inset-0 z-[100] bg-black/98 flex flex-col items-center justify-center p-6 backdrop-blur-xl" onClick={() => setShowFullImage(false)}>
          <img src={photo.enhanced || photo.original} className="max-w-full max-h-[75vh] rounded-2xl shadow-[0_0_50px_rgba(212,175,55,0.2)] border border-white/10" alt="Full" />
          <p className="text-white/40 text-center mt-10 text-[9px] uppercase tracking-[0.5em] font-light">Toque para cerrar</p>
        </div>
      )}

      {error && (
        <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-red-900/80 border border-red-500/50 text-white px-6 py-3 rounded-full text-xs backdrop-blur-md z-[100] animate-bounce">
          {error}
        </div>
      )}

      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default App;
