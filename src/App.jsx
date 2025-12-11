import React, { useState, useEffect, useRef } from 'react';
import { Upload, Download, Trash2, FileText, Swords, ZoomIn, ZoomOut, ChevronLeft, ChevronRight, Trophy, Target, Clock, RotateCcw, Play, Pause, Save } from 'lucide-react';

// --- ASSETS VISUAIS (SVG) ---

const BeltSVG = ({ type }) => (
    <svg viewBox="0 0 100 40" className="w-full h-full drop-shadow-md pointer-events-none">
        <path d="M0,10 Q50,0 100,10 L100,30 Q50,40 0,30 Z" fill={type === 'time' ? '#1e3a8a' : '#991b1b'} stroke="#000" strokeWidth="1" />
        <ellipse cx="50" cy="20" rx="12" ry="10" fill="#fbbf24" stroke="#b45309" strokeWidth="1" />
        <rect x="45" y="15" width="10" height="10" fill="#f59e0b" />
        <circle cx="20" cy="20" r="2" fill="#fbbf24" />
        <circle cx="80" cy="20" r="2" fill="#fbbf24" />
    </svg>
);

const BoxingGlove = () => (
    <svg viewBox="0 0 400 600" className="w-full h-full filter drop-shadow-[0_0_15px_rgba(250,204,21,0.5)] overflow-visible">
        <g transform="rotate(-10 250 800)">
            <path d="M50,100 L150,100" stroke="#fef08a" strokeWidth="8" opacity="0.6" />
            <path d="M20,200 L100,200" stroke="#fef08a" strokeWidth="10" opacity="0.5" />
            <path d="M80,300 L180,300" stroke="#fef08a" strokeWidth="6" opacity="0.6" />
            <path d="M120,350 L280,800 L450,800 L300,350 Z" fill="#e5e7eb" stroke="#000" strokeWidth="3" />
            <path d="M140,320 L280,320 L260,500 L160,500 Z" fill="#fca5a5" stroke="#000" strokeWidth="3" />
            <g transform="translate(80, 50) scale(1.4)">
                <path d="M60,160 L140,160 L130,220 L70,220 Z" fill="#713f12" stroke="#451a03" strokeWidth="3" /> 
                <path d="M30,60 Q30,0 100,0 Q170,0 170,60 L160,150 Q160,170 100,170 Q40,170 40,150 Z" fill="#eab308" stroke="#854d0e" strokeWidth="3" />
                <path d="M130,90 Q180,90 180,120 Q180,150 130,140" fill="#facc15" stroke="#854d0e" strokeWidth="3" /> 
                <path d="M60,30 Q100,10 140,30" fill="none" stroke="#fefce8" strokeWidth="8" strokeLinecap="round" style={{filter: 'blur(2px)'}} />
                <path d="M50,80 Q70,70 90,80" fill="none" stroke="#fefce8" strokeWidth="4" strokeLinecap="round" />
            </g>
        </g>
    </svg>
);

const ScreenBlood = () => (
    <div className="absolute inset-0 pointer-events-none z-[9999] flex items-center justify-center overflow-hidden">
        <svg viewBox="0 0 800 600" className="w-full h-full opacity-0 animate-blood-screen">
            <defs>
                <filter id="drip">
                    <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
                    <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
                </filter>
            </defs>
            <g filter="url(#drip)" fill="#991b1b" opacity="0.9">
                <path d="M100,100 Q150,150 200,100 T300,150 T400,100 V300 H100 Z" transform="translate(100,100) scale(0.8)" />
                <circle cx="600" cy="200" r="60" />
                <circle cx="550" cy="250" r="40" />
                <path d="M50,500 Q100,450 150,500 T250,450" strokeWidth="30" stroke="#7f1d1d" fill="none"/>
                <circle cx="300" cy="400" r="20" />
                <circle cx="350" cy="380" r="15" />
            </g>
        </svg>
    </div>
);

const BonesExplosion = () => (
    <g className="animate-bones-explosion">
        <path d="M0,0 L20,0 M0,5 L20,5 M0,0 Q-5,2.5 0,5 M20,0 Q25,2.5 20,5" stroke="#e5e5e5" strokeWidth="4" fill="white" transform="translate(50, 100) rotate(45)" />
        <path d="M0,0 L20,0 M0,5 L20,5 M0,0 Q-5,2.5 0,5 M20,0 Q25,2.5 20,5" stroke="#e5e5e5" strokeWidth="4" fill="white" transform="translate(150, 100) rotate(-45)" />
        <path d="M0,0 L30,0 M0,8 L30,8 M0,0 Q-8,4 0,8 M30,0 Q38,4 30,8" stroke="#e5e5e5" strokeWidth="6" fill="white" transform="translate(100, 150) rotate(90)" />
        <circle cx="80" cy="120" r="10" fill="#991b1b" />
        <circle cx="120" cy="120" r="15" fill="#7f1d1d" />
        <circle cx="100" cy="80" r="8" fill="#b91c1c" />
    </g>
);

const Boxer = ({ char, size = "md", zoom = 1, onClick, state = 'idle', hasTimeBelt, hasMetaBelt, onDragBelt }) => {
    const isBig = size === "xl";
    const isFemale = char.gender === 'female';
    
    let animClass = "";
    if (isBig && state === 'idle') animClass = "animate-bounce-idle";
    if (state === 'impact' || state === 'exploding') animClass = "animate-head-snap";
    if (state === 'falling') animClass = "animate-ko-fall";
    if (state === 'recovering') animClass = "animate-recover";
    if (state === 'running') animClass = "animate-run-away";
    if (state === 'exploding') animClass = "animate-explode-body";

    const baseW = 180; 
    const baseH = 380; 
    
    const currentW = isBig ? 450 : baseW * zoom;
    const currentH = isBig ? 750 : baseH * zoom;

    const containerStyle = isBig 
        ? { width: 'min(90vw, 450px)', height: 'min(70vh, 700px)', zIndex: 20, marginBottom: '20px', transform: 'translateY(100px)' } 
        : { width: currentW, height: currentH, zIndex: 10 };

    return (
        <div 
            onClick={onClick} 
            data-char-id={char.id}
            style={containerStyle}
            className={`relative flex flex-col items-center justify-end ${animClass} group select-none shrink-0 cursor-pointer hover:scale-105 transition-transform`}
        >
            {state !== 'exploding' && (
                <div 
                    className={`absolute bg-white border-2 border-black px-3 py-2 rounded-xl shadow-lg text-center z-[100] transition-all flex items-center justify-center`}
                    style={{
                        top: isBig ? '-160px' : `-${160 * zoom}px`, 
                        width: isBig ? '300px' : `${250 * Math.max(zoom, 0.6)}px`,
                        minHeight: isBig ? '60px' : `${70 * Math.max(zoom, 0.6)}px`,
                        left: '50%',
                        transform: 'translateX(-50%)'
                    }}
                >
                    <p 
                        className={`font-bold text-black uppercase tracking-tight break-words leading-tight`}
                        style={{ 
                            fontSize: isBig ? '24px' : `${Math.max(12, 18 * zoom)}px`, 
                            wordBreak: 'break-word',
                            width: '100%'
                        }}
                    >
                        {typeof char.filename === 'string' ? char.filename : 'Lutador'}
                    </p>
                    <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-3 h-3 bg-white border-b-2 border-r-2 border-black rotate-45"></div>
                </div>
            )}

            <svg viewBox="0 0 200 400" className="w-full h-full drop-shadow-2xl overflow-visible pointer-events-none">
                {state === 'exploding' ? (
                    <BonesExplosion />
                ) : (
                    <>
                        <g transform="translate(0, 50)">
                            <g transform="translate(0, 160)">
                                <path d={isFemale ? "M65,0 L60,130 L85,130 L80,0 Z" : "M60,0 L50,130 L90,130 L85,0 Z"} fill={char.skin} />
                                <path d={isFemale ? "M135,0 L140,130 L115,130 L120,0 Z" : "M140,0 L150,130 L110,130 L115,0 Z"} fill={char.skin} />
                                {isFemale ? (
                                    <g>
                                        <path d="M45,0 Q100,10 155,0 L170,80 Q100,90 30,80 Z" fill={char.shortsColor} stroke="#000" strokeWidth="2"/>
                                        <path d="M70,80 L70,20" stroke="rgba(0,0,0,0.2)" strokeWidth="2" />
                                        <path d="M130,80 L130,20" stroke="rgba(0,0,0,0.2)" strokeWidth="2" />
                                        <path d="M100,85 L100,20" stroke="rgba(0,0,0,0.2)" strokeWidth="2" />
                                    </g>
                                ) : (
                                    <path d="M35,0 Q100,20 165,0 L170,80 Q100,100 30,80 Z" fill={char.shortsColor} stroke="#000" strokeWidth="2"/>
                                )}
                                <rect x={isFemale ? 45 : 35} y="0" width={115} height={15} fill="#fff" opacity="0.3" /> 
                                
                                <foreignObject x={isFemale ? 45 : 35} y="-5" width="115" height="40" className="pointer-events-auto overflow-visible">
                                    {hasTimeBelt && (
                                        <div 
                                            className="w-full h-full cursor-grab active:cursor-grabbing hover:scale-110 transition-transform"
                                            onMouseDown={(e) => { e.stopPropagation(); onDragBelt(e, 'time'); }}
                                            title="Arrastar Cinturão de Tempo"
                                        >
                                            <BeltSVG type="time" />
                                        </div>
                                    )}
                                </foreignObject>
                                
                                <foreignObject x={isFemale ? 45 : 35} y={hasTimeBelt ? 25 : -5} width="115" height="40" className="pointer-events-auto overflow-visible">
                                    {hasMetaBelt && (
                                        <div 
                                            className="w-full h-full cursor-grab active:cursor-grabbing hover:scale-110 transition-transform"
                                            onMouseDown={(e) => { e.stopPropagation(); onDragBelt(e, 'meta'); }}
                                            title="Arrastar Cinturão de Meta"
                                        >
                                            <BeltSVG type="meta" />
                                        </div>
                                    )}
                                </foreignObject>

                                <path d={isFemale ? "M55,120 L90,120 L90,145 Q72,150 55,145 Z" : "M45,120 L95,120 L95,145 Q70,155 45,145 Z"} fill={char.glovesColor} stroke="#000" strokeWidth="1" />
                                <path d={isFemale ? "M110,120 L145,120 L145,145 Q128,150 110,145 Z" : "M105,120 L155,120 L155,145 Q130,155 105,145 Z"} fill={char.glovesColor} stroke="#000" strokeWidth="1" />
                            </g>

                            <path d={isFemale ? "M60,20 Q40,40 55,100 L45,160 L155,160 L145,100 Q160,40 140,20 Q100,30 60,20 Z" : "M35,20 Q15,40 30,100 L35,160 L165,160 L170,100 Q185,40 165,20 Q100,-5 35,20 Z"} fill={char.shirtColor} stroke="#000" strokeWidth="1" />
                            <path d="M100,20 L100,160" stroke="rgba(0,0,0,0.1)" strokeWidth="3" />

                            <g transform="translate(0, 40)"> 
                                <path d="M30,20 Q-10,70 20,110" stroke={char.skin} strokeWidth={isFemale ? "16" : "28"} fill="none" strokeLinecap="round" />
                                <circle cx="20" cy="110" r={isFemale ? "22" : "28"} fill={char.glovesColor} stroke="#000" strokeWidth="2" />
                                <path d="M170,20 Q210,70 180,110" stroke={char.skin} strokeWidth={isFemale ? "16" : "28"} fill="none" strokeLinecap="round" />
                                <circle cx="180" cy="110" r={isFemale ? "22" : "28"} fill={char.glovesColor} stroke="#000" strokeWidth="2" />
                            </g>
                        </g>

                        <g transform="translate(0, 10)">
                            <rect x="75" y="40" width="50" height="30" fill={char.skin} />
                            {isFemale && <path d="M40,50 Q100,-10 160,50 L170,140 Q100,160 30,140 Z" fill={char.hairColor} />}
                            <path d="M60,50 Q100,140 140,50 Q140,20 100,20 Q60,20 60,50" fill={char.skin} />
                            {!isFemale ? ( char.hairStyle === 0 ? <path d="M60,40 Q100,-5 140,40 Q100,15 60,40" fill={char.hairColor} /> : char.hairStyle === 1 ? <path d="M55,50 Q100,-25 145,50 L140,65 Q100,30 60,65 Z" fill={char.hairColor} /> : <path d="M60,40 Q100,5 140,40" fill="none" stroke={char.hairColor} strokeWidth="10" /> ) : ( char.hairStyle === 0 ? <path d="M50,50 Q100,10 150,50 Q100,25 50,50" fill={char.hairColor} /> : <path d="M50,50 Q100,80 150,50 Q100,20 50,50" fill={char.hairColor} /> )}
                            <g fill="#000">
                                {(state === 'impact' || state === 'falling') ? (
                                    <>
                                        <path d="M70,65 L85,80 M85,65 L70,80" stroke="black" strokeWidth="3" />
                                        <path d="M115,65 L130,80 M130,65 L115,80" stroke="black" strokeWidth="3" />
                                    </>
                                ) : (
                                    <>
                                        {char.eyeType === 0 ? ( <> <circle cx="75" cy="70" r="3" /> <circle cx="125" cy="70" r="3" /> </> ) : ( <> <ellipse cx="75" cy="70" rx="5" ry="3" /> <ellipse cx="125" cy="70" rx="5" ry="3" /> </> )}
                                        <path d="M65,60 L85,65" stroke={char.hairColor} strokeWidth="2" />
                                        <path d="M135,60 L115,65" stroke={char.hairColor} strokeWidth="2" />
                                    </>
                                )}
                                <path d="M100,70 L95,85 L105,85 Z" fill="rgba(0,0,0,0.1)" stroke="rgba(0,0,0,0.2)" strokeWidth="1" />
                            </g>
                            {(state === 'impact' || state === 'falling' || state === 'recovering') ? (
                                <g>
                                    <ellipse cx="100" cy="100" rx="12" ry="10" fill="#450a0a" stroke="#fff" strokeWidth="2" />
                                    {state === 'impact' && <rect x="95" y="95" width="5" height="5" fill="white" className="animate-tooth-fly" />}
                                </g>
                            ) : (
                                <path d="M90,105 Q100,110 110,105" stroke="#000" strokeWidth="2" fill="none" />
                            )}
                        </g>

                        {(state === 'impact' || state === 'falling') && state !== 'exploding' && (
                            <g transform="translate(0, 60)">
                                <path d="M100,100 Q140,90 170,110 Q130,160 100,110 Z" fill="#b91c1c" className="animate-blood-spurt" />
                                <circle cx="130" cy="100" r="6" fill="#b91c1c" className="blood-particle" style={{animationDelay: '0ms'}} />
                                <circle cx="150" cy="120" r="8" fill="#ef4444" className="blood-particle" style={{animationDelay: '50ms'}} />
                                <circle cx="120" cy="130" r="5" fill="#dc2626" className="blood-particle" style={{animationDelay: '100ms'}} />
                            </g>
                        )}
                    </>
                )}
            </svg>
        </div>
    );
};

const App = () => {
    const [queue, setQueue] = useState(() => {
        const saved = localStorage.getItem('boxingQueueV35');
        if (saved) {
            try { return JSON.parse(saved); } catch (e) {}
        }
        return [];
    });

    const [activeChar, setActiveChar] = useState(null);
    const [punchState, setPunchState] = useState('idle');
    const [zoomLevel, setZoomLevel] = useState(0.4);
    
    const [belts, setBelts] = useState({
        time: { ownerId: null },
        meta: { ownerId: null }
    });
    
    const [draggedBelt, setDraggedBelt] = useState(null);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    
    const [time, setTime] = useState(0);
    const [isTimerRunning, setIsTimerRunning] = useState(false);
    
    const fileInputRef = useRef(null);
    const queueContainerRef = useRef(null);

    useEffect(() => {
        let interval = null;
        if (isTimerRunning && belts.time.ownerId === null) {
            interval = setInterval(() => {
                setTime(t => t + 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [isTimerRunning, belts.time.ownerId]);

    const formatTime = (s) => {
        const mins = Math.floor(s / 60);
        const secs = s % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    const styles = `
        @keyframes punchAction { 0% { transform: translateY(100%) translateX(20%) scale(0.5) rotate(-10deg); opacity: 0; } 20% { opacity: 1; transform: translateY(50%) translateX(10%) scale(0.8) rotate(-5deg); } 40% { transform: translateY(30%) scale(1) rotate(0deg); } 60% { transform: translateY(-10%) scale(1.3) rotate(5deg); } 80% { transform: translateY(-10%) scale(1.3) rotate(5deg); } 100% { transform: translateY(100%) opacity: 0; } }
        @keyframes bloodSpurt { 0% { opacity: 0; transform: scale(0); } 20% { opacity: 1; transform: scale(1.5) translate(20px, -10px); } 100% { opacity: 0; transform: scale(2) translate(100px, 80px); } }
        @keyframes bloodScreen { 0% { opacity: 0; transform: scale(1); } 10% { opacity: 1; transform: scale(1.05); } 80% { opacity: 0.8; } 100% { opacity: 0; transform: scale(1.1) translateY(50px); } }
        @keyframes toothFly { 0% { transform: translate(0,0) rotate(0deg); opacity: 1; } 100% { transform: translate(80px, -80px) rotate(720deg); opacity: 0; } }
        @keyframes headSnap { 0% { transform: rotate(0deg); } 30% { transform: rotate(45deg) translateX(30px) translateY(-10deg); } 100% { transform: rotate(45deg) translateX(30px) translateY(-10deg); } }
        @keyframes koFall { 0% { transform: rotate(45deg); opacity: 1; } 100% { transform: rotate(90deg) translateY(800px); opacity: 1; } }
        @keyframes recover { 0% { transform: rotate(90deg) translateY(600px); opacity: 1; } 50% { transform: rotate(45deg) translateY(400px); opacity: 1; } 100% { transform: rotate(10deg) translateY(100px); opacity: 1; } }
        @keyframes runAway { 0% { transform: rotate(10deg) translateY(100px); opacity: 1; } 100% { transform: translateX(1500px) translateY(100px); opacity: 0; } }
        @keyframes bounceIdle { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
        @keyframes walkIn { 0% { transform: scale(0.2) translateY(200px); opacity: 0; } 100% { transform: scale(1) translateY(0); opacity: 1; } }
        @keyframes toastyPop { 0% { transform: translateX(100%) rotate(0deg); } 30% { transform: translateX(0%) rotate(-10deg); } 80% { transform: translateX(0%) rotate(-10deg); } 100% { transform: translateX(100%) rotate(0deg); } }
        @keyframes explodeBones { 0% { opacity: 1; transform: scale(1); } 50% { opacity: 1; transform: scale(1.5); } 100% { opacity: 0; transform: scale(2) translateY(-100px); } }
        @keyframes explodeBody { 0% { opacity: 1; } 10% { opacity: 0; } 100% { opacity: 0; } }
        
        .animate-punch { animation: punchAction 0.5s ease-in-out forwards; }
        .animate-blood-spurt { animation: bloodSpurt 0.5s ease-out forwards; }
        .animate-blood-screen { animation: bloodScreen 2.5s ease-out forwards; }
        .animate-tooth-fly { animation: toothFly 0.8s ease-out forwards; }
        .animate-head-snap { animation: headSnap 0.5s ease-out forwards; }
        .animate-ko-fall { animation: koFall 1.5s ease-in forwards; }
        .animate-recover { animation: recover 1.5s ease-in-out forwards; }
        .animate-run-away { animation: runAway 1.5s linear forwards; }
        .animate-bounce-idle { animation: bounceIdle 1s infinite ease-in-out; }
        .animate-walk-in { animation: walkIn 0.8s ease-out forwards; }
        .animate-toasty-pop { animation: toastyPop 2.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
        .animate-bones-explosion { animation: explodeBones 1s ease-out forwards; }
        .animate-explode-body { animation: explodeBody 1s ease-out forwards; }
        .ring-floor { background: #2563eb; background-image: linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px); background-size: 50px 50px; box-shadow: inset 0 0 100px rgba(0,0,0,0.5); }
        .blood-particle { position: absolute; }
        .custom-scrollbar::-webkit-scrollbar { height: 16px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: #0f172a; border-top: 2px solid #1e293b; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #3b82f6; border-radius: 8px; border: 2px solid #0f172a; }
    `;

    const generateAppearance = (filename) => {
        const lowerName = filename.toLowerCase();
        let gender = Math.random() > 0.5 ? 'male' : 'female';
        if (/(maria|ana|julia|carla|fernanda|patricia|amanda|bruna|jessica|camila|leticia|alice|sofia|clara|beatriz)/.test(lowerName) || lowerName.endsWith('a.pdf')) gender = 'female';
        if (/(joao|pedro|lucas|marcos|paulo|rafael|gabriel|felipe|bruno|thiago|rodrigo|carlos|jose|gustavo)/.test(lowerName) || lowerName.endsWith('o.pdf')) gender = 'male';

        const skinTones = ['#f5d0b0', '#eac086', '#d2a679', '#8d5524', '#593c28'];
        const hairColors = ['#facc15', '#0f0f0f', '#78350f', '#b91c1c', '#333'];
        const clothesColors = ['#16a34a', '#dc2626', '#2563eb', '#9333ea', '#eab308', '#000', '#fff'];
        const gloveColors = ['#dc2626', '#1d4ed8', '#16a34a', '#facc15', '#000'];

        return {
            id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`, 
            filename: filename,
            gender: gender,
            skin: skinTones[Math.floor(Math.random() * skinTones.length)],
            hairColor: hairColors[Math.floor(Math.random() * hairColors.length)],
            shirtColor: clothesColors[Math.floor(Math.random() * clothesColors.length)],
            shortsColor: clothesColors[Math.floor(Math.random() * clothesColors.length)],
            glovesColor: gloveColors[Math.floor(Math.random() * gloveColors.length)],
            hairStyle: Math.floor(Math.random() * 3),
            eyeType: Math.floor(Math.random() * 2),
        };
    };

    useEffect(() => { localStorage.setItem('boxingQueueV35', JSON.stringify(queue)); }, [queue]);

    const handleFileUpload = (e) => {
        if (!e.target.files) return;
        const files = Array.from(e.target.files);
        let newChars = files.map(file => generateAppearance(file.name));
        for (let i = newChars.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newChars[i], newChars[j]] = [newChars[j], newChars[i]];
        }
        setQueue(prev => [...prev, ...newChars]);
        e.target.value = '';
        setTimeout(() => {
            if(queueContainerRef.current) queueContainerRef.current.scrollLeft = queueContainerRef.current.scrollWidth;
        }, 100);
    };

    const handleSelectChar = (char, index) => {
        if (activeChar) return; 
        const newQueue = [...queue];
        newQueue.splice(index, 1);
        setQueue(newQueue);
        setActiveChar(char);
        setPunchState('idle');
    };

    const handlePunch = () => {
        if (punchState !== 'idle') return;
        setPunchState('winding_up');
        
        const isMetaFatality = belts.meta.ownerId === activeChar.id;

        setTimeout(() => {
            setPunchState(isMetaFatality ? 'exploding' : 'impact'); 
            
            setTimeout(() => {
                if (!isMetaFatality) setPunchState('falling'); 
                
                if (belts.meta.ownerId === activeChar.id) {
                    setBelts(prev => ({ ...prev, meta: { ownerId: null } }));
                }
                if (belts.time.ownerId === activeChar.id) {
                    setBelts(prev => ({ ...prev, time: { ownerId: null } }));
                    setIsTimerRunning(true);
                }

                setTimeout(() => {
                    if (isMetaFatality) {
                         setActiveChar(null); 
                         setPunchState('idle');
                    } else {
                        setPunchState('recovering'); 
                        setTimeout(() => {
                            setPunchState('running'); 
                            setTimeout(() => {
                                setActiveChar(null); 
                                setPunchState('idle');
                            }, 800);
                        }, 800);
                    }
                }, 800);
            }, 300);
        }, 250);
    };

    const clearQueue = () => {
        setQueue([]);
        setActiveChar(null);
        setBelts({ time: { ownerId: null }, meta: { ownerId: null } });
        setTime(0);
        setIsTimerRunning(false);
    };

    const handleDragStart = (e, type) => {
        e.preventDefault(); 
        setDraggedBelt(type);
        setMousePos({ x: e.clientX, y: e.clientY }); 
    };

    const handleMouseMove = (e) => {
        if (draggedBelt) {
            setMousePos({ x: e.clientX, y: e.clientY });
        }
    };

    const handleGlobalMouseUp = (e) => {
        if (!draggedBelt) return;

        const elements = document.elementsFromPoint(e.clientX, e.clientY);
        const characterElement = elements.find(el => el.hasAttribute('data-char-id'));
        const dropZone = elements.find(el => el.hasAttribute('data-drop-zone'));

        if (characterElement) {
            const charId = characterElement.getAttribute('data-char-id');
            setBelts(prev => ({ ...prev, [draggedBelt]: { ownerId: charId } }));
            if (draggedBelt === 'time') {
                setIsTimerRunning(false);
            }
        } else if (dropZone) {
            const zoneType = dropZone.getAttribute('data-drop-zone');
            if (zoneType === 'clock' && draggedBelt === 'time') {
                setBelts(prev => ({ ...prev, time: { ownerId: null } }));
                setIsTimerRunning(true);
            }
            if (zoneType === 'meta-box' && draggedBelt === 'meta') {
                setBelts(prev => ({ ...prev, meta: { ownerId: null } }));
            }
        }

        setDraggedBelt(null);
    };

    useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleGlobalMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleGlobalMouseUp);
        };
    }, [draggedBelt]);

    const handleWheelScroll = (e) => {
        if (queueContainerRef.current) {
            queueContainerRef.current.scrollLeft += e.deltaY;
        }
    };

    const scrollQueue = (direction) => {
        if (queueContainerRef.current) {
            queueContainerRef.current.scrollBy({ left: direction === 'left' ? -400 : 400, behavior: 'smooth' });
        }
    };

    const exportJSON = () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(queue));
        const a = document.createElement('a');
        a.href = dataStr;
        a.download = "campeonato_boxe.json";
        a.click();
    };

    const importJSON = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            try {
                const loaded = JSON.parse(ev.target.result);
                if (Array.isArray(loaded)) setQueue(loaded);
            } catch {}
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    return (
        <div className="h-screen w-full flex flex-col bg-slate-900 overflow-hidden font-sans select-none relative text-white">
            <style>{styles}</style>
            
            {draggedBelt && (
                <div 
                    className="fixed z-[3000] pointer-events-none w-24 h-10 drop-shadow-2xl"
                    style={{ left: mousePos.x, top: mousePos.y, transform: 'translate(-50%, -50%)' }}
                >
                    <BeltSVG type={draggedBelt} />
                </div>
            )}

            <div className="fixed bottom-4 right-4 flex gap-2 z-[2000]">
                 <button onClick={() => scrollQueue('left')} className="bg-yellow-500 p-2 rounded shadow-lg border-2 border-black active:translate-y-1 hover:bg-yellow-400"><ChevronLeft size={24} color="black" strokeWidth={3}/></button>
                 <button onClick={() => scrollQueue('right')} className="bg-yellow-500 p-2 rounded shadow-lg border-2 border-black active:translate-y-1 hover:bg-yellow-400"><ChevronRight size={24} color="black" strokeWidth={3}/></button>
            </div>

            <div className="bg-black border-b-4 border-yellow-500 p-2 z-[60] flex justify-between items-center h-[70px] shadow-2xl relative">
                <div className="flex items-center gap-4">
                    <div className="text-yellow-400 font-black text-2xl italic tracking-widest flex items-center gap-2 drop-shadow-[2px_2px_0_rgba(255,0,0,1)]">
                        <Swords size={32} /> SUPER KO
                    </div>
                    <div className="flex items-center gap-2 bg-slate-800 px-3 py-1 rounded border border-slate-600">
                        <button onClick={() => setZoomLevel(z => Math.max(z - 0.1, 0.1))} className="hover:text-yellow-400 p-1"><ZoomOut size={20}/></button>
                        <span className="w-10 text-center font-bold text-sm text-yellow-400">{Math.round(zoomLevel * 100)}%</span>
                        <button onClick={() => setZoomLevel(z => Math.min(z + 0.1, 0.6))} className="hover:text-yellow-400 p-1"><ZoomIn size={20}/></button>
                    </div>
                </div>
                <div className="flex gap-2 items-center">
                    
                    <div className="flex bg-slate-800 rounded p-1 border border-slate-600 mr-2">
                        <button onClick={exportJSON} className="flex items-center gap-1 bg-green-700 hover:bg-green-600 text-white px-3 py-2 rounded border-b-2 border-green-900 active:border-b-0 active:translate-y-1 transition-all text-xs font-bold" title="Salvar JSON"><Save size={16}/> SALVAR</button>
                        <div className="w-px bg-slate-600 mx-1"></div>
                        <label className="flex items-center gap-1 bg-yellow-600 hover:bg-yellow-500 text-white px-3 py-2 rounded border-b-2 border-yellow-800 active:border-b-0 active:translate-y-1 transition-all text-xs font-bold cursor-pointer"><Upload size={16}/> CARREGAR<input type="file" accept=".json" className="hidden" onChange={importJSON} /></label>
                    </div>

                    <input type="file" multiple accept=".pdf" className="hidden" ref={fileInputRef} onChange={handleFileUpload} />
                    <button onClick={() => fileInputRef.current?.click()} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 rounded font-bold uppercase text-sm border-b-4 border-blue-800 active:border-b-0 active:translate-y-1 transition-all">
                        Adicionar Lutador
                    </button>
                    <button onClick={clearQueue} className="bg-red-600 hover:bg-red-500 px-3 py-2 rounded border-b-4 border-red-800 active:border-b-0 active:translate-y-1 transition-all"><Trash2 size={20}/></button>
                </div>
            </div>

            <div className="absolute top-[80px] right-4 z-[999] flex flex-col gap-4 items-end">
                <div 
                    className="relative w-32 h-32 cursor-pointer transition-transform hover:scale-105 z-[1000] group"
                    data-drop-zone="clock"
                    title="Área do Cronômetro"
                >
                    <svg viewBox="0 0 100 100" className="absolute inset-0 drop-shadow-xl pointer-events-none">
                        <path d="M20,40 Q10,10 50,10 Q90,10 80,40 L70,80 Q70,90 50,90 Q30,90 30,80 Z" fill="#dc2626" stroke="#7f1d1d" strokeWidth="2" />
                        <rect x="30" y="80" width="40" height="15" fill="#991b1b" stroke="#000" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center pt-2 pointer-events-none">
                        <span className="font-mono font-black text-2xl text-white drop-shadow-md">{formatTime(time)}</span>
                    </div>
                    
                    <button 
                        className="absolute top-[-10px] left-[-10px] bg-green-500 text-white p-2 rounded-full shadow-lg border-2 border-white hover:scale-110 active:scale-95 transition-transform z-[1001]"
                        onClick={(e) => { e.stopPropagation(); setIsTimerRunning(!isTimerRunning); }}
                        title={isTimerRunning ? "Pausar Geral" : "Iniciar Cronômetro"}
                    >
                        {isTimerRunning ? <Pause size={16} fill="white"/> : <Play size={16} fill="white"/>}
                    </button>

                    <button 
                        className="absolute top-[-10px] right-[-10px] bg-white text-red-600 p-2 rounded-full shadow-lg hover:scale-110 active:scale-95 transition-transform z-[1001]"
                        onClick={(e) => { e.stopPropagation(); setTime(0); setIsTimerRunning(false); }}
                        title="Zerar e Parar"
                    >
                        <RotateCcw size={16} />
                    </button>

                    {belts.time.ownerId === null && (
                        <div 
                            className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-24 h-10 cursor-grab active:cursor-grabbing hover:scale-110 transition-transform"
                            onMouseDown={(e) => handleDragStart(e, 'time')}
                        >
                            <BeltSVG type="time" />
                        </div>
                    )}
                </div>

                <div 
                    className="relative w-28 h-28 bg-slate-800 border-4 border-yellow-500 rounded-lg shadow-xl flex flex-col items-center justify-center gap-2 z-[1000]"
                    data-drop-zone="meta-box"
                >
                    <Target className="text-yellow-500 opacity-50 pointer-events-none" size={40} />
                    <span className="text-yellow-500 font-bold text-xs uppercase pointer-events-none">META</span>
                    {belts.meta.ownerId === null && (
                        <div 
                            className="absolute w-24 h-10 cursor-grab active:cursor-grabbing hover:scale-110 transition-transform"
                            onMouseDown={(e) => handleDragStart(e, 'meta')}
                        >
                            <BeltSVG type="meta" />
                        </div>
                    )}
                </div>
            </div>

            {punchState === 'impact' && (
                <div className="absolute top-1/4 right-10 z-[2000] animate-toasty-pop origin-bottom-right">
                    <div className="relative bg-white border-4 border-black px-6 py-4 rounded-3xl shadow-[8px_8px_0_0_#b91c1c] rotate-[-10deg]">
                        <h1 className="text-6xl font-black italic tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-red-600 to-red-900" style={{ WebkitTextStroke: '2px black' }}>
                            IUPIIIIIIIIII!
                        </h1>
                        <div className="absolute bottom-[-15px] right-10 w-8 h-8 bg-white border-r-4 border-b-4 border-black rotate-45"></div>
                    </div>
                </div>
            )}

            {(punchState === 'impact' || punchState === 'exploding') && <ScreenBlood />}

            <div className="flex-1 relative overflow-y-auto overflow-x-hidden flex flex-col bg-slate-800 scrollbar-thin scrollbar-thumb-slate-600">
                <div className="absolute inset-0 z-0 opacity-30 bg-[url('https://www.transparenttextures.com/patterns/black-scales.png')] min-h-screen pointer-events-none"></div>

                <div className="relative w-full h-[1200px] z-10 flex flex-col pointer-events-auto mt-[50px]"> 
                    <div className="flex-1 bg-slate-700/80 border-t-8 border-slate-600 shadow-inner flex items-end group relative backdrop-blur-sm" style={{ zIndex: 5 }}>
                        <div 
                            ref={queueContainerRef}
                            onWheel={handleWheelScroll} 
                            className="w-full h-full overflow-x-auto overflow-y-hidden custom-scrollbar px-4 flex items-end pb-12 pointer-events-auto relative pt-[400px] scroll-smooth"
                        >
                            <div className="flex items-end gap-32 min-w-max ml-32 pr-32 h-full">
                                {queue.map((char, index) => (
                                    <Boxer 
                                        key={char.id} 
                                        char={char} 
                                        size="md" 
                                        zoom={zoomLevel} 
                                        onClick={() => handleSelectChar(char, index)}
                                        hasTimeBelt={belts.time.ownerId === char.id}
                                        hasMetaBelt={belts.meta.ownerId === char.id}
                                        onDragBelt={handleDragStart}
                                    />
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="relative w-full h-[120px] z-30 pointer-events-none mt-auto">
                    <div className="absolute bottom-0 w-full h-[60px] ring-floor border-t-4 border-white shadow-[0_-10px_20px_rgba(0,0,0,0.5)]"></div>
                </div>

                <div className="fixed inset-0 z-20 flex items-center justify-center pointer-events-none pb-0">
                    {activeChar && (
                        <div className="pointer-events-auto relative">
                            {(punchState === 'winding_up' || punchState === 'impact' || punchState === 'exploding') && (
                                <div className="animate-punch absolute bottom-[-100px] right-[-100px] w-[500px] h-[600px] z-[200]">
                                    <BoxingGlove />
                                </div>
                            )}
                            
                            <Boxer 
                                char={activeChar} 
                                size="xl" 
                                state={punchState}
                                onClick={handlePunch}
                                hasTimeBelt={belts.time.ownerId === activeChar.id}
                                hasMetaBelt={belts.meta.ownerId === activeChar.id}
                                onDragBelt={handleDragStart}
                            />
                        </div>
                    )}
                </div>

            </div>
        </div>
    );
};

export default App;
