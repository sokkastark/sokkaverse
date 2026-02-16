import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { BrowserRouter, Routes, Route, useNavigate } from 'react-router-dom';

// Universal Components
import GalaxyHome from './GalaxyHome';

// Universe Components
import DesignStudio from './universes/DesignStudio';
import CinematicMind from './universes/CinematicMind';
import SoulAndLogic from './universes/SoulAndLogic';
import LearnerTerminal from './universes/LearnerTerminal';
import SokkaLab from './universes/SokkaLab';

import './App.css';

const terminalPrompt = "System Ready. Ask anything about Sokkanathan (Sokka Stark):";

const sokkaKnowledge = {
    identity: [
        "Sokkanathan, also known as Sokka Stark, is the creator of Sokkaverse.",
        "He combines design, storytelling, film-making, and technical experimentation into one creative identity.",
    ],
    work: [
        "Sokka's core zones in this universe are Design Studio, Cinematic Mind, Soul & Logic, Learner Terminal, and Sokka Lab.",
        "His work style blends visual design, product thinking, and narrative communication.",
    ],
    personality: [
        "Sokka values curiosity, continuous learning, and expressive storytelling.",
        "He approaches projects with both structure (logic) and emotion (soul).",
    ],
    contact: [
        "You can ask for Sokka's background, skills, goals, design approach, film interests, or ongoing projects.",
    ],
};

const isAboutSokka = (query) => {
    const scopeKeywords = [
        'sokka',
        'sokkanathan',
        'stark',
        'you',
        'your',
        'design',
        'film',
        'lab',
        'learning',
        'story',
        'career',
        'goal',
        'skill',
        'project',
        'portfolio',
        'why are you',
    ];

    return scopeKeywords.some((keyword) => query.includes(keyword));
};

const generateSokkaResponse = (input) => {
    const query = input.toLowerCase();

    if (!query) {
        return "Ask me anything about Sokkanathan (Sokka Stark) — his story, work, skills, or vision.";
    }

    if (!isAboutSokka(query)) {
        return "I’m focused on Sokkanathan (Sokka Stark). Please ask me about his background, skills, projects, design work, film work, or goals.";
    }

    if (query.includes('who are you') || query.includes('about you') || query.includes('who is sokka')) {
        return sokkaKnowledge.identity.join(' ');
    }

    if (query.includes('what do you do') || query.includes('work') || query.includes('project') || query.includes('portfolio')) {
        return sokkaKnowledge.work.join(' ');
    }

    if (query.includes('personality') || query.includes('mindset') || query.includes('why') || query.includes('soul')) {
        return sokkaKnowledge.personality.join(' ');
    }

    if (query.includes('contact') || query.includes('reach') || query.includes('connect')) {
        return sokkaKnowledge.contact.join(' ');
    }

    if (query.includes('design')) {
        return "Sokka's design approach is user-centered and system-driven. In Design Studio, he showcases structured thinking, rationale, and execution-focused creativity.";
    }

    if (query.includes('film') || query.includes('cinematic') || query.includes('video') || query.includes('photography')) {
        return "In Cinematic Mind, Sokka explores photography, videography, and storytelling direction. He treats visual media as narrative craft — from frame composition to concept-level vision.";
    }

    if (query.includes('code') || query.includes('learn') || query.includes('terminal')) {
        return "Learner Terminal represents Sokka's builder mindset — continuous learning, experimentation, and applying technical knowledge to creative ideas.";
    }

    if (query.includes('lab') || query.includes('research') || query.includes('experiment')) {
        return "Sokka Lab is his experimentation zone for deep dives, prototypes, and idea validation.";
    }

    return "Great question. I can answer that in the context of Sokkanathan (Sokka Stark). Ask about his journey, design work, film-making, learning path, or future goals.";
};

// TypingLine and TerminalLoader components remain unchanged here
const TypingLine = ({ text, speed = 45, onComplete, withCursor = false }) => {
    const [displayed, setDisplayed] = useState('');
    const [done, setDone] = useState(false);

    useEffect(() => {
        let i = 0;
        const interval = setInterval(() => {
            setDisplayed(text.slice(0, i));
            i++;
            if (i > text.length) {
                clearInterval(interval);
                setDone(true);
                if (onComplete) onComplete();
            }
        }, speed);

        return () => clearInterval(interval);
    }, [text, speed, onComplete]);

    return (
        <div className="terminal-line">
            {displayed}
            {withCursor && done && <span className="blink-cursor">|</span>}
        </div>
    );
};

const TerminalLoader = ({ duration = 6, onComplete }) => {
    const [progress, setProgress] = useState(0);
    const [bar, setBar] = useState('[----------]');

    useEffect(() => {
        let start = Date.now();
        const interval = setInterval(() => {
            const elapsed = (Date.now() - start) / 1000;
            const next = Math.min(Math.floor((elapsed / duration) * 100), 100);
            const completedBars = Math.floor(next / 10);
            const loaderBar = `[${'#'.repeat(completedBars)}${'-'.repeat(10 - completedBars)}]`;

            setProgress(next);
            setBar(loaderBar);

            if (next >= 100) {
                clearInterval(interval);
                if (onComplete) onComplete();
            }
        }, 100);

        return () => clearInterval(interval);
    }, [duration, onComplete]);

    return (
        <div className="terminal-line">
            {`Loading multiverse gateways ${bar} ${progress}%`}
        </div>
    );
};


// This is the core App component that manages state and routing
function AppContent() {
    const [step, setStep] = useState(0);
    const [command, setCommand] = useState('');
    const [terminalOutput, setTerminalOutput] = useState([]);
    const [spaceshipDestination, setSpaceshipDestination] = useState(null);
    const [destinationId, setDestinationId] = useState(null); // New state to hold the planet ID
    
    // Hook to allow programmatic navigation
    const navigate = useNavigate();

    // Terminal startup logic remains here
    useEffect(() => {
        let timer;
        if (step === 0) {
            timer = setTimeout(() => setStep(1), "Initializing Sokkaverse OS...".length * 45 + 500);
        } else if (step === 1) {
            timer = setTimeout(() => setStep(2), 6000);
        } else if (step === 2) {
            timer = setTimeout(() => setStep(3), terminalPrompt.length * 45 + 500);
        } else if (step === 3) {
            setStep(4);
        }
        return () => clearTimeout(timer);
    }, [step]);

    const handleCommand = (event) => {
        if (event.key === 'Enter') {
            const inputCommand = command.trim();
            const response = generateSokkaResponse(inputCommand);

            setTerminalOutput(prevOutput => [
                ...prevOutput,
                `>> ${command}`,
                response
            ]);
            setCommand('');
        }
    };

    // TRIGGERS SHIP FLIGHT: Captures destination coordinates and ID
    const navigateToPlanet = (planetId, planetPosition) => {
        setSpaceshipDestination(planetPosition);
        setDestinationId(planetId); // Store the planet ID
        console.log('Planet clicked:', planetId, 'at position:', planetPosition);
    };

    // TRIGGERS PAGE JUMP: Called by Spaceship component when animation is complete
    const onArrival = () => {
        // Set a small delay to ensure the animation is fully rendered before jumping
        setTimeout(() => {
            if (destinationId) {
                navigate(`/${destinationId}`); // Navigate to the path based on planet ID (e.g., /design)
            }
            setSpaceshipDestination(null);
            setDestinationId(null);
        }, 100); 
    };

    return (
        <>
            <Routes>
                {/* Home/Galaxy Route: Displays the terminal and all galaxy elements */}
                <Route path="/" element={
                    <>
                        {/* The GalaxyHome component holds the Planets, Backgrounds, and Spaceship */}
                        <GalaxyHome 
                            navigateToPlanet={navigateToPlanet} 
                            spaceshipDestination={spaceshipDestination} 
                            onArrival={onArrival}
                        />

                        {/* Terminal Window (placed separately to ensure it stays on top) */}
                        <motion.div
                            className="terminal"
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                        >
                            {/* Terminal output logic remains here... */}
                            {step >= 0 && (<TypingLine text="Initializing Sokkaverse OS..." speed={45} />)}
                            {step >= 1 && (<TerminalLoader duration={6} />)}
                            {step >= 2 && (
                                <TypingLine
                                    text={terminalPrompt}
                                    speed={45}
                                    withCursor={true}
                                />
                            )}
                            {step >= 3 && terminalOutput.map((line, index) => (
                                <TypingLine key={index} text={line} speed={10} />
                            ))}
                            {step >= 3 && (
                                <motion.div
                                    className="command-input-container"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.5, delay: 0.2 }}
                                >
                                    <span className="prompt">{'>>'}</span>
                                    <input
                                        type="text"
                                        className="command-input"
                                        value={command}
                                        onChange={(e) => setCommand(e.target.value)}
                                        onKeyDown={handleCommand}
                                        autoFocus
                                    />
                                </motion.div>
                            )}
                        </motion.div>
                    </>
                } />

                {/* Specific Universe Routes: These pages replace the homepage entirely */}
                <Route path="/design" element={<DesignStudio />} />
                <Route path="/film" element={<CinematicMind />} />
                <Route path="/soul" element={<SoulAndLogic />} />
                <Route path="/code" element={<LearnerTerminal />} />
                <Route path="/lab" element={<SokkaLab />} />

            </Routes>
        </>
    );
}

// Main App Wrapper
function App() {
    return (
        <BrowserRouter basename={import.meta.env.BASE_URL}>
            <AppContent />
        </BrowserRouter>
    );
}

export default App;
