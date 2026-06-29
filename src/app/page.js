"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  Volume2,
  VolumeX,
  MailOpen,
  Check,
  Sparkles,
  Users,
  Compass,
  MessageCircle,
  Map,
  Music,
  UtensilsCrossed,
  Award
} from "lucide-react";

export default function Home() {
  const [isOpen, setIsOpen] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [rsvpState, setRsvpState] = useState("idle"); // idle | sending | success
  const [formData, setFormData] = useState({
    name: "",
    guests: "1",
    message: ""
  });

  const audioCtxRef = useRef(null);
  const synthIntervalRef = useRef(null);

  // Traditional upbeat pentatonic melody generator (Andean Huayno/Morenada rhythm)
  const startAmbience = () => {
    try {
      if (!audioCtxRef.current) {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        audioCtxRef.current = new AudioContext();
      }

      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      setIsPlaying(true);

      // Play introductory arpeggio chime
      playChimeEffect(ctx);

      // Upbeat Huayno rhythm setup (Bass Drum + Snare + Pentatonic Flute Melody)
      // Notes: E4, G4, A4, B4, D5, E5
      const pentatonic = [329.63, 392.00, 440.00, 493.88, 587.33, 659.25];
      let step = 0;

      synthIntervalRef.current = setInterval(() => {
        const now = ctx.currentTime;

        // 1. Kick Drum (Bombo) on beats (step 0, 2, 4, 6)
        if (step % 2 === 0) {
          const bd = ctx.createOscillator();
          const bdGain = ctx.createGain();
          bd.connect(bdGain);
          bdGain.connect(ctx.destination);

          bd.frequency.setValueAtTime(140, now);
          bd.frequency.exponentialRampToValueAtTime(0.01, now + 0.12);

          bdGain.gain.setValueAtTime(0.25, now);
          bdGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

          bd.start(now);
          bd.stop(now + 0.15);
        }

        // 2. Snare / Snappy Block (Caja) on off-beats (step 1, 3, 5, 7)
        if (step % 2 === 1) {
          const sd = ctx.createOscillator();
          const sdGain = ctx.createGain();
          sd.connect(sdGain);
          sdGain.connect(ctx.destination);

          sd.type = "triangle";
          sd.frequency.setValueAtTime(750, now);

          sdGain.gain.setValueAtTime(0.05, now);
          sdGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

          sd.start(now);
          sd.stop(now + 0.1);
        }

        // 3. Catchy Pentatonic Melody (Quena/Zampoña simulation)
        // Huayno melody phrase
        const melodyPattern = [0, 2, 3, 4, 3, 2, 4, 5];
        const noteIndex = melodyPattern[step % 8];
        const freq = pentatonic[noteIndex];

        // Syncopated melody notes for folk vibe (skip on steps 3 and 7)
        if (step % 8 !== 3 && step % 8 !== 7) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);

          gain.gain.setValueAtTime(0, now);
          gain.gain.linearRampToValueAtTime(0.05, now + 0.04);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

          osc.start(now);
          osc.stop(now + 0.6);
        }

        step++;
      }, 350); // Lively tempo
    } catch (e) {
      console.warn("Web Audio API not supported or blocked: ", e);
    }
  };

  const playChimeEffect = (ctx) => {
    const now = ctx.currentTime;
    const notes = [440.00, 523.25, 587.33, 659.25, 783.99, 880.00];
    notes.forEach((freq, index) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now + index * 0.08);

      gain.gain.setValueAtTime(0, now + index * 0.08);
      gain.gain.linearRampToValueAtTime(0.06, now + index * 0.08 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.08 + 0.6);

      osc.start(now + index * 0.08);
      osc.stop(now + index * 0.08 + 0.7);
    });
  };

  const stopAmbience = () => {
    if (synthIntervalRef.current) {
      clearInterval(synthIntervalRef.current);
      synthIntervalRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state === "running") {
      audioCtxRef.current.suspend();
    }
    setIsPlaying(false);
  };

  const toggleMusic = () => {
    if (isPlaying) {
      stopAmbience();
    } else {
      startAmbience();
    }
  };

  const handleOpen = () => {
    setIsOpen(true);
    startAmbience();
  };

  const handleRsvpSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setRsvpState("sending");

    // Simulate API call
    setTimeout(() => {
      setRsvpState("success");
    }, 1500);
  };

  // Generate WhatsApp API URL
  const getWhatsAppLink = () => {
    const baseText = `¡Hola! Confirmo mi asistencia a la Fiesta Patronal del Apóstol Tata Santiago.\n\n*Nombre del Devoto:* ${formData.name}\n*Acompañantes:* ${formData.guests}${formData.message ? `\n*Mensaje/Buenos Deseos:* ${formData.message}` : ""}`;
    return `https://wa.me/59165715792?text=${encodeURIComponent(baseText)}`;
  };

  // Cleanup audio context on unmount
  useEffect(() => {
    return () => {
      if (synthIntervalRef.current) {
        clearInterval(synthIntervalRef.current);
      }
    };
  }, []);

  // Colored triangular flags (banderines) for a festive, patronal touch
  const renderBanderines = () => {
    const flagColors = ["bg-[#e53e3e]", "bg-[#ecc94b]", "bg-[#38a169]", "bg-[#3182ce]", "bg-[#dd6b20]", "bg-[#805ad5]", "bg-[#e53e3e]", "bg-[#ecc94b]"];
    return (
      <div className="absolute top-0 left-0 right-0 flex justify-around overflow-hidden h-6 pointer-events-none z-20">
        {flagColors.map((color, index) => (
          <div
            key={index}
            className={`w-6 h-6 ${color} transform -translate-y-2 rotate-45 border-b border-r border-black/10`}
            style={{
              clipPath: "polygon(0% 0%, 100% 0%, 50% 100%)",
              transform: `translateY(-4px) rotate(${index % 2 === 0 ? "5deg" : "-5deg"})`
            }}
          />
        ))}
      </div>
    );
  };

  return (
    <main className={`relative w-full flex flex-col items-center justify-start overflow-x-hidden bg-[#fdfbf7] ${isOpen ? "min-h-screen" : "h-screen overflow-hidden"
      }`}>

      {/* BACKGROUND GRAPHICS (Subtle Watermark & Borders) */}
      <div className="absolute inset-0 bg-[#fdfbf7] opacity-60 pointer-events-none z-0" />

      {/* Colorful Aguayo-style pattern border at the top */}
      <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-red-600 via-yellow-500 via-green-600 via-blue-600 via-pink-600 to-red-600 z-20 pointer-events-none shadow-sm" />

      {/* FLOAT MUSIC BUTTON (Available after opening) */}
      {isOpen && (
        <button
          onClick={toggleMusic}
          className="fixed bottom-6 right-6 z-50 p-4 rounded-full bg-crema border-2 border-dorado/50 text-cafe shadow-md hover:shadow-xl hover:border-dorado transition-all duration-300 group flex items-center justify-center cursor-pointer"
          aria-label="Música de ambiente"
        >
          {isPlaying ? (
            <>
              <Volume2 className="h-5 w-5 text-dorado animate-bounce" />
              <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-sans tracking-wider text-cafe ml-0 group-hover:ml-2">
                Pausar Banda
              </span>
            </>
          ) : (
            <>
              <VolumeX className="h-5 w-5 text-cafe/60" />
              <span className="max-w-0 overflow-hidden group-hover:max-w-xs transition-all duration-500 ease-in-out text-xs font-sans tracking-wider text-cafe/60 ml-0 group-hover:ml-2">
                Música de Banda
              </span>
            </>
          )}
        </button>
      )}

      {/* VIEW 1: ENVELOPE (SOBRE CERRADO - FESTIVE STYLE) */}
      <div
        className={`fixed inset-0 w-full h-full bg-[#fdfbf7] z-40 flex flex-col items-center justify-center transition-all duration-1000 ease-in-out border-2 sm:border-4 border-[#f5f1e6] shadow-2xl ${isOpen ? "-translate-y-full pointer-events-none opacity-0" : "translate-y-0"
          }`}
      >
        {/* Festive hanging flags inside the envelope view */}
        <div className="absolute top-3 left-0 right-0 flex justify-around overflow-hidden h-6 pointer-events-none">
          {["bg-[#e53e3e]", "bg-[#ecc94b]", "bg-[#38a169]", "bg-[#3182ce]", "bg-[#dd6b20]", "bg-[#e53e3e]", "bg-[#ecc94b]", "bg-[#38a169]"].map((color, idx) => (
            <div key={idx} className={`w-5 h-6 ${color} transform -translate-y-2`} style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }} />
          ))}
        </div>

        {/* Decorative Golden Corner Borders */}
        <div className="absolute top-8 left-8 w-16 h-16 border-t-2 border-l-2 border-dorado/40 pointer-events-none" />
        <div className="absolute top-8 right-8 w-16 h-16 border-t-2 border-r-2 border-dorado/40 pointer-events-none" />
        <div className="absolute bottom-8 left-8 w-16 h-16 border-b-2 border-l-2 border-dorado/40 pointer-events-none" />
        <div className="absolute bottom-8 right-8 w-16 h-16 border-b-2 border-r-2 border-dorado/40 pointer-events-none" />

        {/* Envelope Contents */}
        <div className="flex flex-col items-center max-w-lg px-6 text-center select-none z-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-dorado/10 text-dorado text-[10px] uppercase tracking-[0.25em] font-bold mb-4">
            <Sparkles className="h-3 w-3 animate-spin-slow" /> Gran Festividad Patronal
          </span>

          <h1 className="serif-title text-4xl sm:text-6xl font-normal tracking-wide text-cafe leading-tight mb-2">
            Tata Santiago
          </h1>

          <p className="font-sans text-xs uppercase tracking-widest text-cafe/60 mb-12">
            Sábado 25 de Julio • Misa &amp; Fiesta Tradicional
          </p>

          {/* Golden Interactive Wax Seal (More festive badge) */}
          <button
            onClick={handleOpen}
            className="relative flex flex-col items-center justify-center p-8 rounded-full border-2 border-dorado/30 hover:border-dorado bg-crema shadow-lg transition-all duration-500 cursor-pointer group hover:scale-105 active:scale-95"
          >
            {/* Pulsing ring outer */}
            <div className="absolute inset-0 rounded-full border border-dorado/50 animate-pulse pointer-events-none" />

            {/* Wax seal simulation */}
            <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#e6c253] via-[#d4af37] to-[#aa771c] flex items-center justify-center shadow-inner relative z-10">
              <MailOpen className="h-7 w-7 text-white drop-shadow" />
            </div>

            <span className="absolute -bottom-10 font-sans text-[10px] uppercase tracking-[0.2em] text-dorado font-bold animate-pulse-slow">
              Abrir Invitación
            </span>
          </button>
        </div>

        {/* Subtle Watermark on Envelope */}
        <div className="absolute bottom-16 left-1/2 transform -translate-x-1/2 opacity-5 pointer-events-none">
          <Compass className="w-32 h-32 text-cafe" />
        </div>
      </div>

      {/* VIEW 2: INTERIOR (MAIN CONTENT) */}
      <div
        className={`w-full max-w-3xl px-3 sm:px-8 py-8 sm:py-16 flex flex-col items-center transition-all duration-1000 delay-300 z-10 ${isOpen ? "opacity-100 translate-y-0" : "opacity-0 translate-y-12 pointer-events-none"
          }`}
      >

        {/* INVITATION CONTAINER (ELEGANT DECORATED PAPER) */}
        <div className="w-full bg-[#fdfbf7] border-2 border-dorado/30 shadow-2xl rounded-sm p-4 sm:p-12 md:p-16 relative overflow-hidden flex flex-col items-center">

          {/* Top colored flags banner (renders inside the invitation card for a traditional party vibe) */}
          {renderBanderines()}

          {/* Thin Gold Inner Border Frame */}
          <div className="absolute inset-3 border border-dorado/15 pointer-events-none" />
          <div className="absolute inset-4 border border-dorado/5 pointer-events-none" />

          {/* Biblical Quote */}
          <div className="text-center max-w-md mx-auto mb-8 mt-6 px-2">
            <p className="serif-title italic text-sm sm:text-base text-cafe/95 leading-relaxed">
              &ldquo;Acercaos a Dios, y él se acercará a vosotros.&rdquo;
            </p>
            <p className="font-sans text-[10px] uppercase tracking-widest text-dorado mt-1 font-semibold">
              Santiago 4:8
            </p>
          </div>

          {/* Top Decorative Floral SVG */}
          <div className="mb-4 opacity-80 text-dorado">
            <svg width="60" height="24" viewBox="0 0 100 50" fill="none" xmlns="http://www.w3.org/2000/svg" className="mx-auto stroke-current stroke-1">
              <path d="M50 45 C45 35, 10 35, 10 15 C10 5, 30 5, 50 25 C70 5, 90 5, 90 15 C90 35, 55 35, 50 45 Z" fill="none" />
              <circle cx="50" cy="20" r="3" fill="currentColor" />
            </svg>
          </div>

          {/* Hosts Section */}
          <div className="text-center max-w-lg mb-4 px-4">
            <h3 className="serif-title text-base sm:text-lg text-cafe font-semibold uppercase tracking-wider mb-1">
              Rodrigo Fernández Antezana
            </h3>
            <span className="font-sans text-xs text-cafe/50 lowercase tracking-widest block mb-1">&amp;</span>
            <h3 className="serif-title text-base sm:text-lg text-cafe font-semibold uppercase tracking-wider mb-4">
              María Esther Fernández García
            </h3>
            <p className="font-sans text-xs sm:text-sm text-cafe/70 tracking-wide leading-relaxed">
              tienen el agrado de invitarle(s) cordialmente a la gran celebración y fiesta en conmemoración al:
            </p>
          </div>

          <h2 className="serif-title text-3xl sm:text-5xl font-bold tracking-wide text-dorado text-center mb-6 leading-tight drop-shadow-sm uppercase">
            Apóstol Tata Santiago
          </h2>

          {/* Arched image altar frame for Tata Santiago */}
          <div className="relative my-8 w-full max-w-[260px] h-72 sm:w-64 sm:h-80 mx-auto border-4 border-dorado rounded-t-full overflow-hidden shadow-2xl bg-crema group transition-colors duration-500">
            <div className="absolute inset-0 bg-black/10 z-10 pointer-events-none group-hover:bg-transparent transition-colors duration-300" />
            <img
              src="https://www.urgente.bo/sites/default/files/guaqui.santiago.jpg"
              alt="Apóstol Tata Santiago"
              className="w-full h-full object-cover transform hover:scale-105 transition-transform duration-700"
            />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 to-transparent z-15 pointer-events-none" />
            <div className="absolute bottom-3 left-0 right-0 text-center text-white z-20 flex flex-col items-center">
              <span className="serif-title text-sm tracking-[0.2em] uppercase font-bold drop-shadow">
                Tata Santiago
              </span>
              <span className="font-sans text-[8px] uppercase tracking-wider text-dorado/90">
                Patrono de las Alturas
              </span>
            </div>
          </div>

          {/* Invitation Detail text */}
          <div className="text-center font-sans text-sm sm:text-base leading-relaxed text-cafe/80 max-w-lg mb-12 space-y-4 px-2">
            <p className="font-medium text-cafe">
              ¡Acompáñenos a festejar con fe, música y alegría!
            </p>
            <p>
              La conmemoración dará inicio con la <strong>Santa Misa</strong>, ofrecida en acción de gracias, para luego continuar con la fiesta tradicional en un ambiente de fraternidad y regocijo.
            </p>
          </div>

          {/* EVENT DETAILS SECTION */}
          <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 mb-12 relative z-10 px-2 sm:px-0">

            {/* CARD 1: FECHA */}
            <div className="flex flex-col items-center p-6 border-2 border-dorado/15 bg-crema/60 rounded hover:border-dorado/40 transition-all duration-300 shadow-sm">
              <div className="p-3 bg-red-100 rounded-full text-red-600 mb-4">
                <Calendar className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-xs uppercase tracking-widest text-cafe/60 font-bold mb-1">Fecha</h3>
              <p className="serif-title text-xl text-cafe text-center font-bold">25 de Julio</p>
              <p className="font-sans text-xs text-cafe/50">Sábado 2026</p>
            </div>

            {/* CARD 2: HORA */}
            <div className="flex flex-col items-center p-6 border-2 border-dorado/15 bg-crema/60 rounded hover:border-dorado/40 transition-all duration-300 shadow-sm">
              <div className="p-3 bg-yellow-100 rounded-full text-yellow-600 mb-4">
                <Clock className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-xs uppercase tracking-widest text-cafe/60 font-bold mb-1">Hora Misa</h3>
              <p className="serif-title text-xl text-cafe text-center font-bold">2:45 P.M.</p>
              <p className="font-sans text-xs text-cafe/50">Misa de Acción de Gracias</p>
            </div>

            {/* CARD 3: LUGAR (CLICKABLE MAP LINK) */}
            <a
              href="https://www.google.com/maps/search/?api=1&query=Sal%C3%B3n+de+eventos+KALU+Av+Forestal+Zona+Amancayas"
              target="_blank"
              rel="noopener noreferrer"
              className="flex flex-col items-center p-6 border-2 border-[#d4af37]/40 bg-crema/80 rounded hover:border-dorado hover:shadow-md transition-all duration-300 cursor-pointer text-center group/card shadow-sm"
            >
              <div className="p-3 bg-green-100 rounded-full text-green-600 mb-4 group-hover/card:bg-green-200 transition-colors">
                <MapPin className="h-6 w-6" />
              </div>
              <h3 className="font-sans text-xs uppercase tracking-widest text-cafe/60 font-bold mb-1">Ubicación</h3>
              <p className="serif-title text-base text-cafe font-bold group-hover/card:text-dorado transition-colors">Salón &ldquo;KALU&rdquo;</p>
              <p className="font-sans text-[11px] text-cafe/50 leading-tight">Av. Forestal, 2 cuadras al sur de la Av. Circunvalación</p>
              <span className="mt-2 text-[9px] uppercase tracking-wider text-dorado font-bold flex items-center gap-1 group-hover/card:underline">
                <Map className="h-3 w-3" /> Ver en Google Maps
              </span>
            </a>

          </div>

          {/* PARTY DETAIL BOX (Banda y Almuerzo details instead of simple notes) */}
          <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-xl mb-12 px-2">

            <div className="col-span-1 sm:col-span-2 text-center mt-2">
              <p className="font-sans text-[10px] text-cafe/50 italic">
                * Misa y fiesta se celebrarán dentro del salón.              </p>
            </div>
          </div>

          {/* MAP / CROQUIS SECTION (MINI MAP BEFORE CONFIRMATION) */}
          <div className="w-full max-w-lg border-t border-dorado/20 pt-12 relative z-10 px-2 sm:px-0 mb-12">
            <h3 className="serif-title text-2xl text-cafe text-center mb-1">¿Cómo Llegar?</h3>
            <p className="font-sans text-xs text-cafe/60 text-center mb-6 uppercase tracking-widest">
              Croquis de ubicación del Salón &ldquo;KALU&rdquo;
            </p>

            <div className="w-full h-64 rounded-sm border-2 border-dorado/30 overflow-hidden shadow-lg relative group hover:border-dorado transition-colors duration-300">
              <iframe
                title="Mapa de ubicación Salón KALU"
                src="https://maps.google.com/maps?q=Salon%20de%20eventos%20KALU%20Av%20Forestal%20Amancayas&t=&z=15&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                allowFullScreen=""
                loading="lazy"
              ></iframe>
            </div>

            <div className="text-center mt-3">
              <a
                href="https://www.google.com/maps/search/?api=1&query=Sal%C3%B3n+de+eventos+KALU+Av+Forestal+Zona+Amancayas"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs text-dorado font-bold hover:underline"
              >
                <Map className="h-3.5 w-3.5" /> Abrir en Google Maps de tu celular →
              </a>
            </div>
          </div>

          {/* RSVP FORM CONTAINER */}
          <div className="w-full max-w-lg border-t border-dorado/20 pt-12 relative z-10 px-2 sm:px-0">
            <h3 className="serif-title text-2xl text-cafe text-center mb-1">Confirmar Asistencia (RSVP)</h3>
            <p className="font-sans text-xs text-cafe/60 text-center mb-8 uppercase tracking-widest">
              Acompáñanos en esta festividad
            </p>

            {rsvpState === "idle" || rsvpState === "sending" ? (
              <form onSubmit={handleRsvpSubmit} className="space-y-6">
                <div>
                  <label htmlFor="name" className="block font-sans text-xs uppercase tracking-wider text-cafe/70 mb-2 font-bold">
                    Nombre del devoto / Invitado
                  </label>
                  <input
                    type="text"
                    id="name"
                    required
                    disabled={rsvpState === "sending"}
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Escriba su nombre completo"
                    className="w-full px-4 py-3 bg-[#fdfbf7] border border-dorado/20 focus:border-dorado rounded-sm outline-none text-cafe font-sans text-base transition-colors duration-300 text-[#4a3728]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="guests" className="block font-sans text-xs uppercase tracking-wider text-cafe/70 mb-2 font-bold">
                      Número de personas
                    </label>
                    <div className="relative">
                      <select
                        id="guests"
                        disabled={rsvpState === "sending"}
                        value={formData.guests}
                        onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                        className="w-full px-4 py-3 bg-[#fdfbf7] border border-dorado/20 focus:border-dorado rounded-sm outline-none text-[#4a3728] font-sans text-base appearance-none transition-colors duration-300 cursor-pointer"
                      >
                        <option value="1">1 Persona</option>
                        <option value="2">2 Personas</option>
                        <option value="3">3 Personas</option>
                        <option value="4">4 Personas</option>
                        <option value="5">5+ Personas</option>
                      </select>
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-dorado">
                        <Users className="h-4 w-4" />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block font-sans text-xs uppercase tracking-wider text-cafe/70 mb-2 font-bold">
                      Devoción y Compromiso
                    </label>
                    <div className="w-full px-4 py-3 bg-crema border border-dorado/20 rounded-sm text-cafe/60 text-xs flex items-center gap-2 select-none h-[46px]">
                      <Award className="h-4 w-4 text-dorado fill-dorado/10" />
                      <span>Con Fe al Tata Santiago</span>
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="message" className="block font-sans text-xs uppercase tracking-wider text-cafe/70 mb-2 font-bold">
                    Buenos deseos o mensaje de devoción
                  </label>
                  <textarea
                    id="message"
                    rows="3"
                    disabled={rsvpState === "sending"}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Escriba unas palabras de agradecimiento..."
                    className="w-full px-4 py-3 bg-[#fdfbf7] border border-dorado/20 focus:border-dorado rounded-sm outline-none text-[#4a3728] font-sans text-base resize-none transition-colors duration-300"
                  />
                </div>

                <button
                  type="submit"
                  disabled={rsvpState === "sending" || !formData.name.trim()}
                  className="w-full py-4 rounded-sm text-xs font-sans font-semibold uppercase tracking-widest text-[#fdfbf7] bg-[#4a3728] hover:bg-dorado active:scale-[0.99] transition-all duration-300 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-2 border border-dorado/25 hover:text-[#4a3728]"
                >
                  {rsvpState === "sending" ? (
                    <>
                      <div className="w-4 h-4 border-2 border-[#fdfbf7] border-t-transparent rounded-full animate-spin" />
                      <span>Enviando...</span>
                    </>
                  ) : (
                    <span>Confirmar Asistencia</span>
                  )}
                </button>
              </form>
            ) : (
              // RSVP SUCCESS VIEW
              <div className="text-center py-8 px-4 border-2 border-dorado/30 bg-[#fbf9f3] rounded flex flex-col items-center animate-fade-in shadow-inner">
                <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center text-green-600 mb-6">
                  <Check className="h-8 w-8 stroke-[3px]" />
                </div>
                <h4 className="serif-title text-xl text-cafe font-bold mb-2">¡Confirmación Exitosa!</h4>
                <p className="font-sans text-sm text-cafe/80 max-w-sm mb-6">
                  Muchas gracias <strong>{formData.name}</strong> por confirmar. Tu mensaje de devoción ha sido guardado.
                </p>

                {/* WhatsApp Integration Button */}
                <div className="w-full flex flex-col gap-3 items-center">
                  <a
                    href={getWhatsAppLink()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-6 py-3 bg-[#25d366] hover:bg-[#20ba5a] text-white font-sans text-xs uppercase tracking-wider font-bold rounded-sm shadow-md transition-colors duration-300 cursor-pointer"
                  >
                    <MessageCircle className="h-4 w-4 fill-white" />
                    Enviar Confirmación por WhatsApp
                  </a>
                  <p className="font-sans text-[10px] text-cafe/50">
                    O confirma directamente al número de los pasantes: <strong>65715792</strong>
                  </p>
                </div>

                <div className="mt-8 p-3 bg-crema border border-dorado/15 rounded text-xs text-dorado/85 font-sans italic max-w-xs">
                  &ldquo;Que el Apóstol Santiago derrame bendiciones sobre ti y toda tu familia.&rdquo;
                </div>
              </div>
            )}
          </div>

          {/* Bottom colored flags banner */}
          <div className="mt-16 opacity-80 rotate-180 relative w-full h-6 pointer-events-none">
            {renderBanderines()}
          </div>

        </div>

        {/* Footer info */}
        <p className="mt-8 text-center text-xs text-cafe/40 font-sans tracking-wide">
          Festividad Tata Santiago 2026 • Realizado con Devoción
        </p>

      </div>
    </main>
  );
}
