// https://discourse.threejs.org/t/meshes-push-away-from-mouse-hover/68397

import * as THREE from 'three'
import { useRef, useMemo, useState, useEffect } from 'react'
import { Canvas, extend, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, Sparkles, MeshReflectorMaterial } from '@react-three/drei'
import { RoundedBoxGeometry } from 'three-stdlib'
import { easing } from 'maath'

extend({ RoundedBoxGeometry })

let audioCtx = null
let soundEnabled = true

function initAudio() {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    }
}

function playSound(type) {
    if (!soundEnabled) return
    try {
        initAudio()
        if (!audioCtx) return

        const now = audioCtx.currentTime
        const osc = audioCtx.createOscillator()
        const gain = audioCtx.createGain()
        osc.connect(gain)
        gain.connect(audioCtx.destination)

        if (type === 'click') {
            osc.type = 'sine'
            osc.frequency.setValueAtTime(900, now)
            osc.frequency.exponentialRampToValueAtTime(300, now + 0.08)
            gain.gain.setValueAtTime(0.15, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
            osc.start(now)
            osc.stop(now + 0.08)
        } else if (type === 'hover') {
            osc.type = 'sine'
            osc.frequency.setValueAtTime(580, now)
            osc.frequency.exponentialRampToValueAtTime(880, now + 0.04)
            gain.gain.setValueAtTime(0.08, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04)
            osc.start(now)
            osc.stop(now + 0.04)
        } else if (type === 'chaos') {
            osc.type = 'sawtooth'
            osc.frequency.setValueAtTime(140, now)
            osc.frequency.exponentialRampToValueAtTime(20, now + 0.5)
            gain.gain.setValueAtTime(0.35, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5)
            osc.start(now)
            osc.stop(now + 0.5)
        } else if (type === 'neural') {
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(400, now)
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.25)
            gain.gain.setValueAtTime(0.2, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25)
            osc.start(now)
            osc.stop(now + 0.25)
        } else if (type === 'fix') {
            osc.type = 'sine'
            osc.frequency.setValueAtTime(300, now)
            osc.frequency.exponentialRampToValueAtTime(1200, now + 0.3)
            gain.gain.setValueAtTime(0.15, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3)
            osc.start(now)
            osc.stop(now + 0.3)
        } else if (type === 'impact') {
            osc.type = 'triangle'
            osc.frequency.setValueAtTime(180, now)
            osc.frequency.exponentialRampToValueAtTime(40, now + 0.06)
            gain.gain.setValueAtTime(0.08, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06)
            osc.start(now)
            osc.stop(now + 0.06)
        } else if (type === 'hud') {
            osc.type = 'square'
            osc.frequency.setValueAtTime(1200, now)
            osc.frequency.setValueAtTime(1800, now + 0.04)
            gain.gain.setValueAtTime(0.1, now)
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08)
            osc.start(now)
            osc.stop(now + 0.08)
        }
    } catch (e) {
        // Fallback catch
    }
}

const SECTIONS = [
    {
        id: 'home',
        title: 'BUILT FROM CURIOSITY.',
        desc: 'Harshit Singh — Data Science Undergraduate at IIT Madras. Documenting the process of building, breaking, learning, and improving one data-driven solution at a time.',
        nodes: [
            { label: "IIT Madras +", pos: [-2.2, 1.5, 0.5], detail: "Enrolled in the prestigious BS Degree in Data Science and Applications program." },
            { label: "Data Science +", pos: [1.8, -1.2, 1.0], detail: "Focused on quantitative analysis, computational mathematics, and rigorous statistical methods." },
            { label: "Python Expert +", pos: [-1.5, -1.8, -1.0], detail: "Strong technical foundation in Python programming, handling data structures and algorithms." },
            { label: "Web Developer +", pos: [2.0, 1.2, -0.8], detail: "Building immersive interactive browser experiences using React, Three.js, and modern CSS." },
            { label: "Problem Solver +", pos: [0.0, 2.2, -1.5], detail: "Deep passion for breaking down complex real-world challenges into clean, structured code." },
            { label: "Tech Explorer +", pos: [-2.0, 0.0, 1.8], detail: "Constantly experimenting with cutting-edge frameworks, libraries, and design patterns." },
            { label: "Continuous Learner +", pos: [1.5, 2.0, 0.8], detail: "Dedicated to daily self-improvement, expanding technical horizons, and adopting best practices." }
        ]
    },
    {
        id: 'about',
        title: 'ABOUT ME',
        desc: 'Data Science undergraduate at IIT Madras with a strong foundation in Python, statistical analysis, and machine learning. Comfortable working across the entire data pipeline.',
        nodes: [
            { label: "Calisthenics Athlete +", pos: [-2.0, 1.0, 1.2], detail: "Strict adherence to a structured 6-day Push-Pull-Legs fitness routine to build a lean physique." },
            { label: "Home Gym Setup +", pos: [2.0, -1.0, -0.8], detail: "Equipped with custom weight plates and bars for progressive overload home training sessions." },
            { label: "Gamer & Dev +", pos: [0.5, 2.0, 1.0], detail: "Passionate about immersive Role-Playing Games and aspiring to enter professional game development." },
            { label: "Sketch Artist +", pos: [-1.8, -1.5, 1.2], detail: "Enjoys hand-drawn illustrations, character design, and custom artwork on personal belongings." },
            { label: "Musician +", pos: [1.8, 1.5, -1.2], detail: "Plays both the guitar and flute, featuring custom painted artwork on instrument surfaces." },
            { label: "Rubik's Cubist +", pos: [-0.5, -2.2, -1.0], detail: "Skilled at solving multiple Rubik's Cubes rapidly and configuring custom visual speed patterns." },
            { label: "Pet Parent +", pos: [0.0, 1.8, 1.8], detail: "Proud owner of a friendly, grey-coated female pet cat named Boa." }
        ]
    },
    {
        id: 'projects',
        title: 'PROJECTS',
        desc: '• End-to-End ML Prediction Pipeline\n• Data Dashboard Web App (React/Node)\n• SQL Data Analysis Case Study\n• Student Performance Analysis',
        nodes: [
            { label: "ML Pipeline +", pos: [-1.8, 1.8, -0.5], detail: "End-to-end predictive machine learning workflow featuring automated cleaning and inference." },
            { label: "Dashboard App +", pos: [1.8, 1.0, 1.2], detail: "Dynamic React and Node.js web application for real-time data visualization and monitoring." },
            { label: "SQL Case Study +", pos: [-0.5, -2.0, 1.5], detail: "Comprehensive relational database analysis uncovering underlying business intelligence metrics." },
            { label: "IPL Analysis +", pos: [1.5, -1.8, -1.2], detail: "Detailed data structure and visualization layout utilizing Pandas and Matplotlib." },
            { label: "Hotel Management +", pos: [-2.0, 0.0, 1.5], detail: "Robust console application built using Python to streamline booking and customer records." },
            { label: "Portfolio Next.js +", pos: [0.0, 2.2, -1.2], detail: "Optimized personal portfolio website transitioned to Next.js for high performance." },
            { label: "Garment Design +", pos: [2.0, 1.8, 0.0], detail: "Avant-garde grey textured handloom garment concept designed for college jury exhibitions." }
        ]
    },
    {
        id: 'skills',
        title: 'SKILLS',
        desc: 'Programming: Python, SQL, JS basics\nData Science: Pandas, NumPy, Matplotlib, Scikit-learn\nTools: Jupyter, Git/GitHub, VS Code',
        nodes: [
            { label: "Python & SQL +", pos: [-2.2, 0.5, 1.0], detail: "Core programming languages utilized for complex data manipulation, scripting, and queries." },
            { label: "Pandas & NumPy +", pos: [1.5, 1.8, -1.0], detail: "Essential data science libraries for efficient vectorization, cleaning, and transformation." },
            { label: "Machine Learning +", pos: [-1.2, -1.8, -1.2], detail: "Scikit-learn modeling, predictive regressions, and classification performance evaluations." },
            { label: "HTML5 & CSS3 +", pos: [2.0, -1.2, 0.8], detail: "Clean semantic markup and styling foundations powering responsive web interfaces." },
            { label: "Git & GitHub +", pos: [-0.5, 2.2, 1.2], detail: "Version control workflows for managing source code repositories and project branches." },
            { label: "Jupyter & VS Code +", pos: [1.8, 0.5, -1.5], detail: "Primary developer IDE environments used for rapid experimentation and debugging." },
            { label: "Excel & Power BI +", pos: [-1.8, 1.2, -0.8], detail: "Business intelligence tools for tabular reporting, dashboards, and visual data summaries." }
        ]
    },
    {
        id: 'contact',
        title: 'CONTACTS',
        desc: '📧 vipinharshit007@gmail.com\n📞 +91 8755374290\n🌐 github.com/DASH009\n💼 Harshit Singh | LinkedIn',
        nodes: [
            { 
                label: "vipinharshit007@gmail.com +", 
                pos: [-1.8, 1.2, 1.0], 
                detail: "Primary email address for professional inquiries, collaborations, and opportunities.",
                linkText: "Send Email (vipinharshit007@gmail.com)",
                linkUrl: "mailto:vipinharshit007@gmail.com"
            },
            { 
                label: "+91 8755374290 +", 
                pos: [2.0, -0.8, -0.5], 
                detail: "Direct telephone contact line available for prompt communication." 
            },
            { 
                label: "GitHub / DASH009 +", 
                pos: [0.0, 2.0, -1.5], 
                detail: "Official developer repository profile showcasing source code and project milestones.",
                linkText: "Visit GitHub Profile (DASH009)",
                linkUrl: "https://github.com/DASH009"
            },
            { 
                label: "Harshit Singh | LinkedIn +", 
                pos: [-1.5, -1.8, 0.8], 
                detail: "Professional networking profile connecting with industry peers and mentors.",
                linkText: "Connect on LinkedIn",
                linkUrl: "https://www.linkedin.com/in/harshit-singh-687422380/?skipRedirect=true"
            },
            { label: "LinkedIn Network +", pos: [1.8, 1.5, 0.5], detail: "Explore professional updates and recommendations." },
            { label: "Collaboration +", pos: [-2.2, 0.0, -1.2], detail: "Open to discussing innovative data science, web development, and tech projects." },
            { 
                label: "Direct Message +", 
                pos: [1.2, -1.5, -1.0], 
                detail: "Send a direct inquiry or message straight to Harshit's inbox.",
                isForm: true
            }
        ]
    }
]

const textureCache = {}
function getCachedTextTexture(text) {
    if (textureCache[text]) return textureCache[text]

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    const fontSize = 28
    ctx.font = `600 ${fontSize}px "Questrial", sans-serif`
    
    const metrics = ctx.measureText(text)
    const textWidth = Math.ceil(metrics.width) + 40
    const textHeight = 58

    canvas.width = textWidth
    canvas.height = textHeight

    ctx.fillStyle = 'rgba(22, 18, 10, 0.98)'
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.9)'
    ctx.lineWidth = 4

    ctx.beginPath()
    ctx.roundRect(2, 2, textWidth - 4, textHeight - 4, 12)
    ctx.fill()
    ctx.stroke()

    ctx.fillStyle = '#facc15'
    ctx.font = `600 ${fontSize - 4}px "Questrial", sans-serif`
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillText(text, textWidth / 2, textHeight / 2)

    const texture = new THREE.CanvasTexture(canvas)
    texture.needsUpdate = true
    const result = { texture, aspect: textWidth / textHeight }
    textureCache[text] = result
    return result
}

function RocketFireTrail() {
    const canvasRef = useRef(null)

    useEffect(() => {
        const canvas = canvasRef.current
        const ctx = canvas.getContext('2d')
        let animationFrameId

        let width = (canvas.width = window.innerWidth)
        let height = (canvas.height = window.innerHeight)

        const handleResize = () => {
            width = canvas.width = window.innerWidth
            height = canvas.height = window.innerHeight
        }
        window.addEventListener('resize', handleResize)

        const particles = []
        let mouseX = width / 2
        let mouseY = height / 2

        const handleInput = (clientX, clientY) => {
            mouseX = clientX
            mouseY = clientY

            const count = window.innerWidth < 768 ? 1 : 2

            for (let i = 0; i < count; i++) {
                particles.push({
                    x: mouseX,
                    y: mouseY,
                    size: Math.random() * 3 + 2,
                    speedX: (Math.random() - 0.5) * 2 - 1,
                    speedY: (Math.random() - 0.5) * 2 + 1,
                    life: 1.0,
                    decay: Math.random() * 0.05 + 0.04
                })
            }
        }

        const handleMouseMove = (e) => handleInput(e.clientX, e.clientY)
        const handleTouchMove = (e) => {
            if (e.touches.length > 0) {
                handleInput(e.touches[0].clientX, e.touches[0].clientY)
            }
        }

        window.addEventListener('mousemove', handleMouseMove)
        window.addEventListener('touchmove', handleTouchMove, { passive: true })

        const render = () => {
            ctx.clearRect(0, 0, width, height)

            for (let i = particles.length - 1; i >= 0; i--) {
                const p = particles[i]
                p.x += p.speedX
                p.y += p.speedY
                p.life -= p.decay

                if (p.life <= 0) {
                    particles.splice(i, 1)
                } else {
                    ctx.beginPath()
                    ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2)
                    ctx.fillStyle = `rgba(250, 204, 21, ${p.life * 0.8})`
                    ctx.shadowBlur = 12
                    ctx.shadowColor = '#f59e0b'
                    ctx.fill()
                }
            }

            animationFrameId = requestAnimationFrame(render)
        }
        render()

        return () => {
            window.removeEventListener('resize', handleResize)
            window.removeEventListener('mousemove', handleMouseMove)
            window.removeEventListener('touchmove', handleTouchMove)
            cancelAnimationFrame(animationFrameId)
        }
    }, [])

    return (
        <canvas 
            ref={canvasRef} 
            style={{
                position: 'fixed',
                inset: 0,
                width: '100vw',
                height: '100vh',
                pointerEvents: 'none',
                zIndex: 5,
                background: 'transparent'
            }}
        />
    )
}

function HudOverlay({ onClose }) {
    const [activeTab, setActiveTab] = useState('matrix')
    const [logText, setLogText] = useState('')
    
    const logs = `> INITIALIZING SYSTEM KERNEL v4.09...
> TARGET USER: HARSHIT SINGH [IIT MADRAS]
> ENCRYPTION: SHA-256 SECURE STREAM ACTIVE
> LOADING CORE MODULES:
   [✔] Python & SQL Engine .......... [ONLINE]
   [✔] Pandas / NumPy Pipelines .... [STABLE]
   [✔] Machine Learning Models ..... [OPTIMIZED]
   [✔] Calisthenics & Fitness Node ... [PEAK CONDITION]
   [✔] Pet Unit (Boa - Cat) ........ [ACTIVE & SLEEPING]
> ALL DIAGNOSTIC CHECKS PASSED SUCCESSFULLY.`

    useEffect(() => {
        let i = 0
        const interval = setInterval(() => {
            setLogText(logs.substring(0, i))
            i++
            if (i > logs.length) clearInterval(interval)
        }, 12)
        return () => clearInterval(interval)
    }, [])

    return (
        <div style={{
            position: 'fixed', inset: 0, background: 'rgba(3, 7, 5, 0.95)',
            backdropFilter: 'blur(10px)', zIndex: 10000, display: 'flex', flexDirection: 'column',
            padding: window.innerWidth < 768 ? '20px 15px' : '40px', color: '#4ade80',
            fontFamily: "'Courier New', Courier, monospace", boxSizing: 'border-box'
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #4ade80', paddingBottom: '16px', marginTop: window.innerWidth < 768 ? '25px' : '10px', marginBottom: '20px' }}>
                <h2 style={{ margin: 0, fontSize: window.innerWidth < 768 ? '0.95rem' : '1.4rem', letterSpacing: '2px', textShadow: '0 0 10px #4ade80' }}>
                    ⚡ HUD COMMAND CENTER // v4.0
                </h2>
                <button onClick={() => { playSound('click'); onClose(); }} style={{
                    background: 'rgba(74, 222, 128, 0.1)', border: '1px solid #4ade80', color: '#4ade80',
                    padding: '8px 16px', borderRadius: '6px', cursor: 'pointer', fontFamily: 'inherit',
                    fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.8rem', boxShadow: '0 0 10px rgba(74,222,128,0.2)'
                }}>
                    [ EXIT HUD ]
                </button>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' }}>
                {['matrix', 'stats', 'database'].map((tab) => (
                    <button key={tab} onClick={() => { playSound('click'); setActiveTab(tab); }} style={{
                        background: activeTab === tab ? '#4ade80' : 'transparent',
                        color: activeTab === tab ? '#030705' : '#4ade80',
                        border: '1px solid #4ade80', padding: '6px 14px', borderRadius: '4px',
                        cursor: 'pointer', fontFamily: 'inherit', fontWeight: 'bold', textTransform: 'uppercase', fontSize: '0.75rem',
                        transition: 'all 0.2s ease'
                    }}>
                        // {tab.toUpperCase()}
                    </button>
                ))}
            </div>

            <div style={{ flex: 1, border: '1px solid rgba(74, 222, 128, 0.4)', background: 'rgba(0, 0, 0, 0.6)', padding: '20px', borderRadius: '8px', overflowY: 'auto' }}>
                {activeTab === 'matrix' && (
                    <div style={{ whiteSpace: 'pre-line', fontSize: window.innerWidth < 768 ? '0.75rem' : '0.95rem', lineHeight: 1.6, textShadow: '0 0 6px rgba(74, 222, 128, 0.5)' }}>
                        {logText}
                        <span style={{ animation: 'blink 0.8s infinite', background: '#4ade80', color: '#4ade80' }}>_</span>
                    </div>
                )}

                {activeTab === 'stats' && (
                    <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth < 768 ? '1fr' : 'repeat(2, 1fr)', gap: '20px' }}>
                        {[
                            { label: 'INSTITUTION', value: 'IIT Madras (BS Data Science)' },
                            { label: 'PRIMARY STACK', value: 'Python, SQL, React, Three.js' },
                            { label: 'FITNESS ROUTINE', value: '6-Day Push-Pull-Legs (Calisthenics)' },
                            { label: 'HOBBIES', value: 'Guitar, Flute, Sketching, Rubik\'s Cube' },
                            { label: 'PET COMPANION', value: 'Boa (Grey Female Cat)' },
                            { label: 'TARGET GOAL', value: 'Professional Game Dev & ML Engineering' }
                        ].map((stat, idx) => (
                            <div key={idx} style={{ border: '1px dashed rgba(74, 222, 128, 0.4)', padding: '15px', borderRadius: '6px' }}>
                                <div style={{ fontSize: '0.7rem', opacity: 0.7, marginBottom: '5px' }}>{stat.label}</div>
                                <div style={{ fontSize: '0.95rem', fontWeight: 'bold', color: '#fff', textShadow: '0 0 8px rgba(255,255,255,0.4)' }}>{stat.value}</div>
                            </div>
                        ))}
                    </div>
                )}

                {activeTab === 'database' && (
                    <div style={{ fontSize: '0.85rem', lineHeight: 1.8 }}>
                        <p style={{ color: '#fff', margin: '0 0 10px 0' }}>// LIVE REPOSITORY ENDPOINTS:</p>
                        <ul style={{ paddingLeft: '20px', margin: 0 }}>
                            <li>GitHub: github.com/DASH009</li>
                            <li>Contact Email: vipinharshit007@gmail.com</li>
                            <li>Phone: +91 8755374290</li>
                            <li>Deployment Status: 100% Operational on Vercel Edge Network</li>
                        </ul>
                    </div>
                )}
            </div>

            <div style={{ borderTop: '1px solid rgba(74, 222, 128, 0.3)', paddingTop: '15px', marginTop: '15px', display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', opacity: 0.8 }}>
                <span>SECURE HOST: AGRA // ENCRYPTED NODE</span>
                <span>STATUS: OVERRIDE READY</span>
            </div>

            <style>{`
                @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
            `}</style>
        </div>
    )
}

export default function App() {
    const [scrollTarget, setScrollTarget] = useState(0)
    const [scrollProgress, setScrollProgress] = useState(0)
    const [selectedNode, setSelectedNode] = useState(null)
    const [prevIndex, setPrevIndex] = useState(0)

    const [progress, setProgress] = useState(0)
    const [isLoaded, setIsLoaded] = useState(false)
    const [removeLoader, setRemoveLoader] = useState(false)
    const [isHudMode, setIsHudMode] = useState(false)
    const [isChaosMode, setIsChaosMode] = useState(false)
    const [isNeuralMode, setIsNeuralMode] = useState(false)
    const [chaosKey, setChaosKey] = useState(0)
    const [isMuted, setIsMuted] = useState(false)
    const [isShaking, setIsShaking] = useState(false)

    const [senderName, setSenderName] = useState('')
    const [senderEmail, setSenderEmail] = useState('')
    const [senderMessage, setSenderMessage] = useState('')
    const [isSent, setIsSent] = useState(false)

    useEffect(() => {
        let current = 0
        const interval = setInterval(() => {
            current += Math.floor(Math.random() * 15) + 12
            if (current >= 100) {
                current = 100
                clearInterval(interval)
                setIsLoaded(true)
                setTimeout(() => setRemoveLoader(true), 900)
            }
            setProgress(current)
        }, 80)

        return () => clearInterval(interval)
    }, [])

    useEffect(() => {
        let animationFrameId
        const updateScroll = () => {
            if (isChaosMode) return
            setScrollProgress(prev => {
                const diff = scrollTarget - prev
                if (Math.abs(diff) < 0.0001) return scrollTarget
                return prev + diff * 0.08
            })
            animationFrameId = requestAnimationFrame(updateScroll)
        }
        animationFrameId = requestAnimationFrame(updateScroll)
        return () => cancelAnimationFrame(animationFrameId)
    }, [scrollTarget, isChaosMode])

    useEffect(() => {
        const handleWheel = (e) => {
            if (isChaosMode) return
            e.preventDefault()
            setScrollTarget(prev => {
                let next = prev + e.deltaY * 0.0008
                return Math.max(0, Math.min(1, next))
            })
        }

        let touchStartY = 0
        const handleTouchStart = (e) => {
            if (e.touches.length > 0) touchStartY = e.touches[0].clientY
        }
        const handleTouchMove = (e) => {
            if (isChaosMode || e.touches.length === 0) return
            const deltaY = touchStartY - e.touches[0].clientY
            touchStartY = e.touches[0].clientY
            setScrollTarget(prev => {
                let next = prev + deltaY * 0.002
                return Math.max(0, Math.min(1, next))
            })
        }

        window.addEventListener('wheel', handleWheel, { passive: false })
        window.addEventListener('touchstart', handleTouchStart, { passive: true })
        window.addEventListener('touchmove', handleTouchMove, { passive: true })

        return () => {
            window.removeEventListener('wheel', handleWheel)
            window.removeEventListener('touchstart', handleTouchStart)
            window.removeEventListener('touchmove', handleTouchMove)
        }
    }, [isChaosMode])

    const rawIndex = scrollProgress * (SECTIONS.length - 1)
    const currentIndex = Math.min(Math.max(0, Math.floor(rawIndex + 0.5)), SECTIONS.length - 1)
    const activeSection = SECTIONS[currentIndex] || SECTIONS[0]

    useEffect(() => {
        if (currentIndex !== prevIndex) {
            setPrevIndex(currentIndex)
        }
    }, [currentIndex])

    const handleToggleChaos = () => {
        if (!isChaosMode) {
            playSound('chaos')
            setChaosKey(prev => prev + 1)
            setIsShaking(true)
            setTimeout(() => setIsShaking(false), 350)
        } else {
            playSound('fix')
        }
        setIsChaosMode(!isChaosMode)
    }

    const handleToggleNeural = () => {
        playSound('neural')
        setIsNeuralMode(!isNeuralMode)
    }

    const handleToggleSound = () => {
        soundEnabled = !soundEnabled
        setIsMuted(!soundEnabled)
        playSound('click')
    }

    const handleSendMessage = (e) => {
        e.preventDefault()
        if (!senderName || !senderEmail || !senderMessage) return
        
        playSound('click')
        const mailtoLink = `mailto:vipinharshit007@gmail.com?subject=Message from ${encodeURIComponent(senderName)} (${encodeURIComponent(senderEmail)})&body=${encodeURIComponent(senderMessage)}`
        window.location.href = mailtoLink
        
        setIsSent(true)
        setTimeout(() => {
            setIsSent(false)
            setSelectedNode(null)
            setSenderName('')
            setSenderEmail('')
            setSenderMessage('')
        }, 1500)
    }

    return (
        <div className={isShaking ? 'screen-shake' : ''} style={{ width: '100vw', height: '100vh', position: 'relative', overflow: 'hidden', backgroundColor: '#0a0a0e', fontFamily: "'Questrial', 'Inter', sans-serif", margin: 0, padding: 0, boxSizing: 'border-box' }}>
            <RocketFireTrail />

            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Bitcount+Grid+Double:wght@100..900&family=Geist+Pixel&family=Oswald:wght@200..700&family=Prosto+One&family=Questrial&display=swap');
                
                html, body, #root {
                    width: 100vw;
                    height: 100vh;
                    margin: 0;
                    padding: 0;
                    overflow: hidden;
                    background-color: #0a0a0e;
                }

                @keyframes shake {
                    0% { transform: translate(0, 0) rotate(0deg); }
                    20% { transform: translate(-12px, 8px) rotate(-1deg); }
                    40% { transform: translate(12px, -10px) rotate(1.5deg); }
                    60% { transform: translate(-8px, -6px) rotate(-0.5deg); }
                    80% { transform: translate(10px, 6px) rotate(1deg); }
                    100% { transform: translate(0, 0) rotate(0deg); }
                }

                .screen-shake {
                    animation: shake 0.35s cubic-bezier(0.36, 0.07, 0.19, 0.97) both;
                }

                .project-title { font-family: 'Bitcount Grid Double', monospace, sans-serif; }
                .heading-font { font-family: 'Prosto One', sans-serif; }

                .cinematic-loader {
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: #0a0a0e; display: flex; flex-direction: column;
                    justify-content: center; align-items: center; z-index: 9999;
                    transition: opacity 0.6s ease;
                }

                .shared-title {
                    position: fixed;
                    top: 50%;
                    left: 50%;
                    transform: translate(-50%, -50%) scale(1.6);
                    font-family: 'Bitcount Grid Double', monospace, sans-serif;
                    color: #facc15;
                    font-size: 2rem;
                    font-weight: 300;
                    letter-spacing: 2px;
                    text-transform: uppercase;
                    cursor: pointer;
                    z-index: 10000;
                    transition: all 0.9s cubic-bezier(0.16, 1, 0.3, 1);
                    white-space: nowrap;
                    margin: 0;
                }

                .shared-title.slided {
                    top: 20px;
                    left: 20px;
                    transform: translate(0, 0) scale(0.85);
                }

                .reveal-container {
                    opacity: 0;
                    transform: scale(0.95);
                    filter: blur(8px);
                    transition: all 0.9s cubic-bezier(0.16, 1, 0.3, 1) 0.2s;
                }

                .reveal-container.active {
                    opacity: 1;
                    transform: scale(1);
                    filter: blur(0px);
                }

                .hud-btn, .sound-btn {
                    background: rgba(234, 179, 8, 0.15);
                    border: 1px solid #facc15;
                    color: #facc15;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: bold;
                    cursor: pointer;
                    text-transform: uppercase;
                    transition: all 0.3s ease;
                    pointer-events: auto;
                }
                .hud-btn:hover, .sound-btn:hover {
                    background: #facc15;
                    color: #0a0a0e;
                }

                .neural-btn {
                    background: rgba(6, 182, 212, 0.2);
                    border: 1px solid #06b6d4;
                    color: #06b6d4;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: bold;
                    cursor: pointer;
                    text-transform: uppercase;
                    transition: all 0.3s ease;
                    pointer-events: auto;
                }
                .neural-btn:hover {
                    background: #06b6d4;
                    color: #0a0a0e;
                }

                .chaos-btn {
                    background: rgba(239, 68, 68, 0.2);
                    border: 1px solid #ef4444;
                    color: #ef4444;
                    padding: 6px 12px;
                    border-radius: 8px;
                    font-size: 0.75rem;
                    font-weight: bold;
                    cursor: pointer;
                    text-transform: uppercase;
                    transition: all 0.3s ease;
                    pointer-events: auto;
                }
                .chaos-btn:hover {
                    background: #ef4444;
                    color: #0a0a0e;
                }

                .fixed-side-card {
                    background: rgba(15, 15, 22, 0.95);
                    backdrop-filter: blur(16px);
                    border: 1px solid rgba(234, 179, 8, 0.35);
                    padding: 18px;
                    border-radius: 18px;
                    width: 360px;
                    max-width: 90vw;
                    color: white;
                    box-shadow: 0 20px 40px rgba(0,0,0,0.7);
                    pointer-events: auto;
                    position: relative;
                    z-index: 20;
                }

                .node-modal-overlay {
                    position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
                    background: rgba(0, 0, 0, 0.7); backdrop-filter: blur(12px);
                    display: flex; justify-content: center; align-items: center;
                    z-index: 1000; opacity: 0;
                    animation: fadeInSmooth 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }

                .node-modal-card {
                    background: rgba(18, 18, 26, 0.95);
                    border: 1px solid #facc15;
                    padding: 30px; border-radius: 20px;
                    width: 400px; max-width: 90vw; color: white;
                    box-shadow: 0 25px 50px rgba(0,0,0,0.9);
                    transform: scale(0.92) translateY(15px);
                    animation: scaleUpSmooth 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
                }

                .modal-external-link {
                    display: inline-block; margin-top: 15px; margin-bottom: 20px;
                    background: rgba(234, 179, 8, 0.15); border: 1px solid #facc15;
                    color: #facc15; padding: 10px 16px; border-radius: 8px;
                    font-size: 0.85rem; font-weight: 600; text-decoration: none;
                    transition: all 0.3s ease;
                }

                .modal-external-link:hover {
                    background: #facc15; color: #0a0a0e; transform: translateY(-2px);
                }

                .modal-input, .modal-textarea {
                    width: 100%; background: rgba(10, 10, 15, 0.8);
                    border: 1px solid rgba(234, 179, 8, 0.3);
                    padding: 10px 14px; border-radius: 8px; color: white;
                    font-size: 0.9rem; margin-top: 8px; margin-bottom: 15px;
                    box-sizing: border-box; outline: none; transition: border-color 0.3s ease;
                }
                .modal-input:focus, .modal-textarea:focus { border-color: #facc15; }
                .modal-textarea { resize: none; height: 90px; }

                @keyframes fadeInSmooth { to { opacity: 1; } }
                @keyframes scaleUpSmooth { to { transform: scale(1) translateY(0); } }

                @media (max-width: 768px) {
                    .fixed-side-card { 
                        width: 92vw; 
                        padding: 14px; 
                        margin-bottom: 75px; 
                    }
                    .shared-title.slided { 
                        font-size: 1.1rem; 
                        top: 15px; 
                        left: 15px; 
                    }
                }
            `}</style>

            {!removeLoader && (
                <div className="cinematic-loader" style={{ opacity: isLoaded ? 0 : 1, pointerEvents: isLoaded ? 'none' : 'auto' }}>
                    <div style={{ position: 'absolute', display: 'flex', flexDirection: 'column', alignItems: 'center', top: '58%' }}>
                        <div style={{ width: '220px', height: '3px', background: 'rgba(255,255,255,0.1)', borderRadius: '2px', overflow: 'hidden' }}>
                            <div style={{ width: `${progress}%`, height: '100%', background: '#facc15', transition: 'width 0.15s ease', boxShadow: '0 0 10px #facc15' }} />
                        </div>
                        <p style={{ color: '#94a3b8', fontSize: '0.8rem', marginTop: '15px', letterSpacing: '2px', textTransform: 'uppercase' }}>
                            INITIALIZING EXPERIENCE — {progress}%
                        </p>
                    </div>
                </div>
            )}

            <h1 className={`shared-title ${isLoaded ? 'slided' : ''}`} onClick={() => { playSound('click'); setScrollTarget(0); }}>
                PROJECT009
            </h1>

            <div className={`reveal-container ${isLoaded ? 'active' : ''}`} style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, overflow: 'hidden' }}>
                <Canvas 
                    dpr={[1, 1.5]} 
                    gl={{ antialias: false, powerPreference: "high-performance" }} 
                    camera={{ position: window.innerWidth < 768 ? [0, 0, 18] : [15, 15, 15], fov: window.innerWidth < 768 ? 40 : 25 }} 
                    style={{ width: '100vw', height: '100vh', display: 'block' }}
                >
                    <color attach="background" args={['#0a0a0e']} />
                    <ambientLight intensity={1.2} />
                    <directionalLight position={[10, 20, 15]} intensity={2.0} />
                    
                    <Sparkles count={window.innerWidth < 768 ? 200 : 350} scale={30} size={3.5} speed={0.5} color={isNeuralMode ? "#06b6d4" : "#facc15"} />
                    
                    <SceneManager key={chaosKey} scrollProgress={scrollProgress} onSelectNode={(node) => { playSound('click'); setSelectedNode(node); }} isModalOpen={!!selectedNode} activeSection={activeSection} isChaosMode={isChaosMode} isNeuralMode={isNeuralMode} />
                </Canvas>

                <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100vw', height: '100vh',
                    pointerEvents: 'none', display: 'flex', flexDirection: 'column',
                    justifyContent: window.innerWidth < 768 ? 'flex-end' : 'space-between', 
                    padding: window.innerWidth < 768 ? '10px 12px 18px 12px' : '30px 40px', 
                    boxSizing: 'border-box', zIndex: 10
                }}>
                    <header style={{ pointerEvents: 'auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ width: window.innerWidth < 768 ? '90px' : '180px' }} />

                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', pointerEvents: 'auto', flexWrap: 'wrap' }}>
                            <button onClick={handleToggleSound} className="sound-btn">
                                {isMuted ? '🔇 Muted' : '🔊 SFX: ON'}
                            </button>
                            <button onClick={handleToggleNeural} className="neural-btn" style={{ background: isNeuralMode ? '#06b6d4' : 'rgba(6, 182, 212, 0.2)', color: isNeuralMode ? '#fff' : '#06b6d4' }}>
                                {isNeuralMode ? '🌌 Neural: ON' : '🌐 Neural Link'}
                            </button>
                            <button onClick={handleToggleChaos} className="chaos-btn" style={{ background: isChaosMode ? '#ef4444' : 'rgba(239, 68, 68, 0.15)', color: isChaosMode ? '#fff' : '#ef4444' }}>
                                {isChaosMode ? '🔥 Chaos: ON' : '💥 Chaos Mode'}
                            </button>
                            <button onClick={() => { playSound('hud'); setIsHudMode(true); }} className="hud-btn">
                                ⚡ HUD Mode
                            </button>
                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                {SECTIONS.map((sec, idx) => (
                                    <div key={sec.id} onClick={() => { if(!isChaosMode) { playSound('click'); setScrollTarget(idx / (SECTIONS.length - 1)); } }} style={{
                                        width: currentIndex === idx ? '20px' : '6px',
                                        height: '6px', borderRadius: '3px',
                                        background: currentIndex === idx ? '#facc15' : 'rgba(255,255,255,0.2)',
                                        cursor: isChaosMode ? 'not-allowed' : 'pointer', transition: 'all 0.4s ease', opacity: isChaosMode ? 0.4 : 1
                                    }} />
                                ))}
                            </div>
                        </div>
                    </header>

                    <main style={{ pointerEvents: 'auto', maxWidth: '400px', width: window.innerWidth < 768 ? '100%' : 'auto' }}>
                        <div key={activeSection.id} className="fixed-side-card">
                            <h2 className="heading-font" style={{ margin: '0 0 6px 0', fontSize: window.innerWidth < 768 ? '1rem' : '1.5rem', lineHeight: 1.2, textTransform: 'uppercase', color: isNeuralMode ? '#06b6d4' : '#facc15' }}>
                                {isNeuralMode ? '🌐 NEURAL LINK ACTIVE' : isChaosMode ? '⚠️ GRAB & THROW CHAOS' : activeSection.title}
                            </h2>
                            <p style={{ margin: 0, color: '#94a3b8', fontSize: window.innerWidth < 768 ? '0.75rem' : '0.9rem', lineHeight: 1.3, whiteSpace: 'pre-line' }}>
                                {isNeuralMode ? 'Neural constellation web engaged! Dynamic laser beams map proximity lattices across the node cluster in real-time.' : isChaosMode ? 'Click and drag any cube to grab and throw it across the screen! Gravity and floor bounce are fully active.' : activeSection.desc}
                            </p>
                        </div>
                    </main>

                    <footer style={{ pointerEvents: 'auto', display: window.innerWidth < 768 ? 'none' : 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: '#64748b' }}>
                        <span>© 2026 Harshit Singh.</span>
                        <span>({currentIndex + 1} / {SECTIONS.length})</span>
                    </footer>
                </div>

                {isHudMode && <HudOverlay onClose={() => setIsHudMode(false)} />}

                {selectedNode && (
                    <div className="node-modal-overlay" onClick={() => { playSound('click'); setSelectedNode(null); }}>
                        <div className="node-modal-card" onClick={(e) => e.stopPropagation()}>
                            <h3 className="heading-font" style={{ margin: '0 0 12px 0', fontSize: '1.4rem', color: '#facc15', textTransform: 'uppercase' }}>
                                {selectedNode.label.replace(' +', '')}
                            </h3>
                            <p style={{ margin: '0 0 15px 0', color: '#cbd5e1', fontSize: '0.95rem', lineHeight: 1.6 }}>
                                {selectedNode.detail}
                            </p>

                            {selectedNode.isForm ? (
                                <form onSubmit={handleSendMessage}>
                                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Name</label>
                                    <input type="text" className="modal-input" placeholder="Enter your name..." value={senderName} onChange={(e) => setSenderName(e.target.value)} required />

                                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Email</label>
                                    <input type="email" className="modal-input" placeholder="Enter your email..." value={senderEmail} onChange={(e) => setSenderEmail(e.target.value)} required />

                                    <label style={{ fontSize: '0.75rem', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '1px' }}>Your Message</label>
                                    <textarea className="modal-textarea" placeholder="Write your message here..." value={senderMessage} onChange={(e) => setSenderMessage(e.target.value)} required />

                                    <div style={{ display: 'flex', gap: '10px' }}>
                                        <button type="submit" style={{
                                            background: isSent ? '#10b981' : '#facc15', color: '#0a0a0e', border: 'none',
                                            padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer',
                                            textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem', flex: 1, transition: 'all 0.3s ease'
                                        }}>
                                            {isSent ? 'Sending...' : 'Send Message 🚀'}
                                        </button>
                                        <button type="button" onClick={() => { playSound('click'); setSelectedNode(null); }} style={{
                                            background: 'transparent', color: '#94a3b8', border: '1px solid rgba(255,255,255,0.2)',
                                            padding: '10px 15px', borderRadius: '8px', cursor: 'pointer', textTransform: 'uppercase', fontSize: '0.8rem'
                                        }}>
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <>
                                    {selectedNode.linkUrl && (
                                        <a href={selectedNode.linkUrl} target="_blank" rel="noopener noreferrer" className="modal-external-link" onClick={() => playSound('click')}>
                                            🔗 {selectedNode.linkText || "Open Link"} ↗
                                        </a>
                                    )}
                                    <div style={{ marginTop: selectedNode.linkUrl ? '15px' : '20px' }}>
                                        <button onClick={() => { playSound('click'); setSelectedNode(null); }} style={{
                                            background: '#facc15', color: '#0a0a0e', border: 'none',
                                            padding: '10px 20px', borderRadius: '8px', fontWeight: 'bold', cursor: 'pointer',
                                            textTransform: 'uppercase', letterSpacing: '1px', fontSize: '0.8rem',
                                            transition: 'transform 0.2s ease, background 0.2s ease'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.03)'}
                                        onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                                        >
                                            Close Detail
                                        </button>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </div>
    )
}

function SceneManager({ scrollProgress, onSelectNode, isModalOpen, activeSection, isChaosMode, isNeuralMode }) {
    const { camera, pointer } = useThree()
    
    useFrame((_, delta) => {
        if (isChaosMode) {
            camera.position.lerp(new THREE.Vector3(0, 4, 18), delta * 2)
            camera.lookAt(0, 0, 0)
            return
        }

        const p = scrollProgress * 4

        const pos1 = new THREE.Vector3(15, 15, 15)
        const pos2 = new THREE.Vector3(18, 5, 10)
        const pos3 = new THREE.Vector3(5, 18, 12)
        const pos4 = new THREE.Vector3(-15, 12, 15)
        const pos5 = new THREE.Vector3(12, -15, 15)

        const targetPos = new THREE.Vector3()

        if (p <= 1) {
            targetPos.copy(pos1).lerp(pos2, p)
        } else if (p <= 2) {
            targetPos.copy(pos2).lerp(pos3, p - 1)
        } else if (p <= 3) {
            targetPos.copy(pos3).lerp(pos4, p - 2)
        } else {
            targetPos.copy(pos4).lerp(pos5, p - 3)
        }

        targetPos.x += pointer.x * 2.0
        targetPos.y += pointer.y * 2.0

        camera.position.lerp(targetPos, delta * 3)
        camera.lookAt(0, 0, 0)
    })

    return (
        <>
            <NetworkCubes gap={0.12} stride={5} displacement={4.5} intensity={1} scrollProgress={scrollProgress} onSelectNode={onSelectNode} isModalOpen={isModalOpen} activeSection={activeSection} isChaosMode={isChaosMode} isNeuralMode={isNeuralMode} />
            <OrbitControls enableZoom={false} enablePan={false} rotateSpeed={0.4} />
        </>
    )
}

function NodeSprite({ node, onSelectNode }) {
    const spriteRef = useRef()
    const { texture, aspect } = getCachedTextTexture(node.label)

    useFrame((_, delta) => {
        if (spriteRef.current) {
            easing.damp3(spriteRef.current.scale, [aspect * 0.32, 0.32, 1], 0.15, delta)
        }
    })

    return (
        <sprite 
            ref={spriteRef}
            position={node.pos} 
            scale={[aspect * 0.32, 0.32, 1]}
            onClick={(e) => {
                e.stopPropagation()
                onSelectNode(node)
            }}
            onPointerOver={(e) => {
                e.stopPropagation()
                playSound('hover')
                document.body.style.cursor = 'pointer'
            }}
            onPointerOut={(e) => {
                document.body.style.cursor = 'default'
            }}
        >
            <spriteMaterial map={texture} transparent={true} depthTest={false} depthWrite={false} />
        </sprite>
    )
}

function NetworkCubes({ gap = 0.12, stride = 5, displacement = 4.5, intensity = 1, scrollProgress, onSelectNode, isModalOpen, activeSection, isChaosMode, isNeuralMode }) {
    const cursor = new THREE.Vector3()
    const oPos = new THREE.Vector3()
    const vec = new THREE.Vector3()
    const dir = new THREE.Vector3()
    const groupRef = useRef()
    const linesRef = useRef()

    const [grabbedIndex, setGrabbedIndex] = useState(null)

    const positions = useMemo(() => {
        const temp = []
        const center = stride / 2 - stride * gap + gap
        for (let x = 0; x < stride; x++)
            for (let y = 0; y < stride; y++)
                for (let z = 0; z < stride; z++) {
                    const isCore = (x === 1 || x === 2 || x === 3) && 
                                   (y === 1 || y === 2 || y === 3) && 
                                   (z === 1 || z === 2 || z === 3)
                    if (!isCore) {
                        temp.push([x + x * gap - center, y + y * gap - center, z + z * gap - center])
                    }
                }
        return temp
    }, [stride, gap])

    const cubePhysics = useMemo(() => {
        return positions.map((pos) => {
            const angle = Math.random() * Math.PI * 2
            const speed = 7 + Math.random() * 10
            return {
                currentPos: new THREE.Vector3(...pos),
                velocity: new THREE.Vector3(
                    Math.cos(angle) * speed,
                    5 + Math.random() * 12,
                    Math.sin(angle) * speed
                ),
                rotationSpeed: new THREE.Vector3(
                    (Math.random() - 0.5) * 8,
                    (Math.random() - 0.5) * 8,
                    (Math.random() - 0.5) * 8
                ),
                hasBounced: false
            }
        })
    }, [positions])

    const lineIndices = useMemo(() => {
        const pairs = []
        for (let i = 0; i < positions.length; i++) {
            for (let j = i + 1; j < positions.length; j++) {
                const p1 = new THREE.Vector3(...positions[i])
                const p2 = new THREE.Vector3(...positions[j])
                if (p1.distanceTo(p2) < 1.5) {
                    pairs.push([i, j])
                }
            }
        }
        return pairs
    }, [positions])

    const lineGeometry = useMemo(() => {
        const geo = new THREE.BufferGeometry()
        const pts = new Float32Array(lineIndices.length * 6)
        geo.setAttribute('position', new THREE.BufferAttribute(pts, 3))
        return geo
    }, [lineIndices])

    useFrame(({ pointer, camera }, delta) => {
        if (isChaosMode && groupRef.current) {
            cursor.set(pointer.x, pointer.y, 0.5).unproject(camera)
            dir.copy(cursor).sub(camera.position).normalize()
            const targetIntersection = new THREE.Vector3()
            const raycaster = new THREE.Raycaster()
            raycaster.setFromCamera(pointer, camera)

            let i = 0
            for (let child of groupRef.current.children) {
                const phys = cubePhysics[i]
                if (phys) {
                    if (grabbedIndex === i) {
                        raycaster.ray.at(12, targetIntersection)
                        phys.velocity.copy(targetIntersection.clone().sub(phys.currentPos).divideScalar(delta))
                        phys.currentPos.copy(targetIntersection)
                        phys.hasBounced = false
                    } else {
                        phys.velocity.y -= 35 * delta
                        phys.currentPos.addScaledVector(phys.velocity, delta)

                        if (phys.currentPos.y < -3.5) {
                            phys.currentPos.y = -3.5
                            
                            if (Math.abs(phys.velocity.y) > 3 && !phys.hasBounced) {
                                playSound('impact')
                                phys.hasBounced = true
                            }

                            phys.velocity.y = -phys.velocity.y * 0.45
                            phys.velocity.x *= 0.82
                            phys.velocity.z *= 0.82
                        } else if (phys.currentPos.y > -3.0) {
                            phys.hasBounced = false
                        }
                    }

                    child.position.copy(phys.currentPos)
                    child.rotation.x += phys.rotationSpeed.x * delta
                    child.rotation.y += phys.rotationSpeed.y * delta
                }
                i++
            }
            return
        }

        cursor.set(pointer.x, pointer.y, 0.5).unproject(camera)
        dir.copy(cursor).sub(camera.position).normalize()
        cursor.add(dir.multiplyScalar(camera.position.length()))
        
        let count = 0
        const currentPositions = []

        if (groupRef.current) {
            for (let child of groupRef.current.children) {
                oPos.set(...positions[count++])
                
                const dist = oPos.distanceTo(cursor)
                const distInv = displacement - dist
                
                const systematicWave = Math.sin(scrollProgress * Math.PI * 4 + oPos.x * 0.5 + oPos.y * 0.5) * 0.3
                const mov = 1 + systematicWave

                const isHovered = dist < displacement * 1.5

                const targetColor = isHovered 
                    ? (isNeuralMode ? new THREE.Color("#06b6d4") : new THREE.Color("#ffd700"))
                    : (isNeuralMode ? new THREE.Color("#22d3ee") : new THREE.Color("#fffacd"))
                child.material.color.lerp(targetColor, 0.1)
                
                dir.copy(oPos).sub(cursor).normalize()
                const targetPos = dist > displacement ? oPos : vec.copy(oPos).add(dir.multiplyScalar(distInv * intensity + mov / 3))
                
                easing.damp3(child.position, targetPos, 0.2, delta)
                currentPositions.push(child.position.clone())
            }
        }

        if (linesRef.current && !isChaosMode) {
            const posAttr = linesRef.current.geometry.attributes.position
            let index = 0
            for (let [i, j] of lineIndices) {
                const p1 = currentPositions[i]
                const p2 = currentPositions[j]
                if (p1 && p2) {
                    const midX = (p1.x + p2.x) / 2
                    const midY = (p1.y + p2.y) / 2
                    const distToCursor = Math.hypot(midX - cursor.x, midY - cursor.y)
                    
                    if (!isNeuralMode || distToCursor < 3.5) {
                        posAttr.setXYZ(index++, p1.x, p1.y, p1.z)
                        posAttr.setXYZ(index++, p2.x, p2.y, p2.z)
                    } else {
                        posAttr.setXYZ(index++, 0, 0, 0)
                        posAttr.setXYZ(index++, 0, 0, 0)
                    }
                }
            }
            posAttr.needsUpdate = true
        }
    })

    const sectionNodes = activeSection?.nodes || []

    return (
        <group position={[0, 0, 0]}>
            {/* Glossy Cyberpunk Tokyo Mirror Reflection Floor */}
            <mesh position={[0, -4.0, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <planeGeometry args={[60, 60]} />
                <MeshReflectorMaterial
                    blur={[300, 100]}
                    resolution={512}
                    mixBlur={1}
                    mixStrength={50}
                    roughness={0.6}
                    depthScale={1.2}
                    minDepthThreshold={0.4}
                    maxDepthThreshold={1.4}
                    color="#050508"
                    metalness={0.8}
                    mirror={0.7}
                />
            </mesh>

            <group 
                ref={groupRef}
                onPointerUp={() => setGrabbedIndex(null)}
                onPointerLeave={() => setGrabbedIndex(null)}
            >
                {positions.map((pos, n) => (
                    <mesh 
                        key={n} 
                        position={pos} 
                        castShadow 
                        receiveShadow
                        onPointerDown={(e) => {
                            if (!isChaosMode) return
                            e.stopPropagation()
                            playSound('click')
                            setGrabbedIndex(n)
                        }}
                        onPointerOver={() => {
                            if (isChaosMode) {
                                playSound('hover')
                                document.body.style.cursor = 'grab'
                            }
                        }}
                        onPointerOut={() => {
                            if (isChaosMode) document.body.style.cursor = 'default'
                        }}
                    >
                        <roundedBoxGeometry args={[0.5, 0.5, 0.5, 8, 0.15]} />
                        <meshStandardMaterial 
                            color={isNeuralMode ? "#22d3ee" : "#fffacd"} 
                            emissive={isNeuralMode ? "#06b6d4" : "#ffd700"} 
                            emissiveIntensity={isNeuralMode ? 0.6 : 0.3} 
                            roughness={0.4} 
                            metalness={0.2} 
                        />
                    </mesh>
                ))}
            </group>

            {!isChaosMode && (
                <lineSegments ref={linesRef} geometry={lineGeometry}>
                    <lineBasicMaterial color={isNeuralMode ? "#06b6d4" : "#facc15"} transparent opacity={isNeuralMode ? 0.6 : 0.3} linewidth={isNeuralMode ? 2 : 1} />
                </lineSegments>
            )}

            {!isModalOpen && !isChaosMode && sectionNodes.map((node, i) => (
                <NodeSprite key={`${activeSection?.id}-${i}`} node={node} onSelectNode={onSelectNode} />
            ))}
        </group>
    )
}