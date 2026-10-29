import React, { useState, useEffect, useRef } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RotateCcw,
  Volume2,
  Globe,
  ArrowRight,
} from 'lucide-react';
import { Button } from '../common/Button';

export const VoiceReportAssistant = ({ onApplyParsedData }) => {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [lang, setLang] = useState('en-IN'); // 'en-IN' or 'ta-IN'
  const [isSupported, setIsSupported] = useState(true);
  const [parsedPreview, setParsedPreview] = useState(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = lang;

    recognition.onresult = (event) => {
      let current = '';
      for (let i = 0; i < event.results.length; i++) {
        current += event.results[i][0].transcript + ' ';
      }
      setTranscript(current.trim());
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
  }, [lang]);

  const toggleRecording = () => {
    if (!recognitionRef.current) return;
    if (isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    } else {
      setTranscript('');
      setParsedPreview(null);
      try {
        recognitionRef.current.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Failed to start recognition:', err);
      }
    }
  };

  // Zero-Cost Natural Language Parser for Painting Daily Reports
  const parseVoiceText = (text) => {
    if (!text || text.trim().length === 0) return null;

    const lower = text.toLowerCase();
    let hoursWorked = 8;
    let workerCount = 4;
    let delaysEncountered = '';
    let plannedActivities = '';
    let workCompletedSummary = text.trim();

    // 1. Detect Hours
    const hoursMatch = lower.match(/(\d{1,2})\s*(?:hours|hrs|hr)/);
    if (hoursMatch) {
      hoursWorked = Number(hoursMatch[1]);
    }

    // 2. Detect Workers / Crew Count
    const workerMatch = lower.match(/(\d{1,2})\s*(?:workers|painters|men|coolies|people|aal)/);
    if (workerMatch) {
      workerCount = Number(workerMatch[1]);
    }

    // 3. Detect Delays or Issues
    const delayKeywords = ['rain', 'monsoon', 'power cut', 'electricity', 'outage', 'delay', 'shortage', 'scaffolding problem'];
    for (const kw of delayKeywords) {
      if (lower.includes(kw)) {
        const sentences = text.split(/[.,;\n]/);
        const matchSentence = sentences.find((s) => s.toLowerCase().includes(kw));
        if (matchSentence) {
          delaysEncountered = matchSentence.trim();
        } else {
          delaysEncountered = `Site delayed due to ${kw}`;
        }
        break;
      }
    }

    // 4. Detect Next Day / Tomorrow's Plan
    const planKeywords = ['tomorrow', 'next day', 'starting tomorrow', 'will start', 'plan to'];
    for (const kw of planKeywords) {
      if (lower.includes(kw)) {
        const sentences = text.split(/[.,;\n]/);
        const matchSentence = sentences.find((s) => s.toLowerCase().includes(kw));
        if (matchSentence) {
          plannedActivities = matchSentence.replace(/tomorrow|next day|starting tomorrow/gi, '').trim();
          // Clean up completed summary so tomorrow's plan isn't duplicated
          workCompletedSummary = workCompletedSummary.replace(matchSentence, '').trim();
        }
        break;
      }
    }

    return {
      workCompletedSummary,
      hoursWorked,
      workerCount,
      delaysEncountered: delaysEncountered || 'None (Work proceeded smoothly)',
      plannedActivities: plannedActivities || 'Continue scheduled coating phases',
    };
  };

  const handleParseTranscript = () => {
    const result = parseVoiceText(transcript);
    setParsedPreview(result);
  };

  const handleApplyToForm = () => {
    if (!parsedPreview) return;
    onApplyParsedData(parsedPreview);
    setTranscript('');
    setParsedPreview(null);
  };

  return (
    <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-500/25 rounded-2xl p-4 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-500 text-neutral-950 flex items-center justify-center font-bold">
            <Mic className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-xs font-black text-neutral-900 tracking-tight">
                AI Voice Site Logger (100% Free • Zero Cost)
              </h4>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-100 text-amber-900 border border-amber-300">
                Web Speech AI
              </span>
            </div>
            <p className="text-[11px] text-neutral-500">
              Speak today's site work in English or Tamil. AI auto-extracts work completed, worker count, delays, and tomorrow's plan.
            </p>
          </div>
        </div>

        {/* Language selector & mic toggle */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            disabled={isRecording}
            className="text-[11px] font-bold px-2.5 py-1 bg-white rounded-xl border border-neutral-200 text-neutral-700 focus:outline-none"
          >
            <option value="en-IN">English (India)</option>
            <option value="ta-IN">Tamil (தமிழ்)</option>
            <option value="en-US">English (US)</option>
          </select>

          <button
            type="button"
            onClick={toggleRecording}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs ${
              isRecording
                ? 'bg-rose-600 hover:bg-rose-700 text-white animate-pulse'
                : 'bg-neutral-900 hover:bg-neutral-800 text-white'
            }`}
          >
            {isRecording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            <span>{isRecording ? 'Listening... Tap to Stop' : 'Start Speaking'}</span>
          </button>
        </div>
      </div>

      {/* Live speech transcript box */}
      {(transcript || isRecording) && (
        <div className="bg-white rounded-xl p-3 border border-amber-200/80 shadow-2xs space-y-2">
          <div className="flex items-center justify-between text-[10px] text-neutral-400 font-bold uppercase tracking-wider">
            <span className="flex items-center gap-1 text-amber-600">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping inline-block" />
              Live Speech Transcript
            </span>
            <span>{transcript.split(' ').filter(Boolean).length} words</span>
          </div>
          <p className="text-xs text-neutral-800 font-medium italic">
            "{transcript || 'Listening for supervisor speech...'}"
          </p>

          <div className="flex items-center justify-end gap-2 pt-1 border-t border-neutral-100">
            <button
              type="button"
              onClick={() => {
                setTranscript('');
                setParsedPreview(null);
              }}
              className="text-[11px] font-bold text-neutral-500 hover:text-neutral-800"
            >
              Clear
            </button>
            <Button
              type="button"
              variant="outline"
              size="xs"
              onClick={handleParseTranscript}
              disabled={!transcript.trim()}
              icon={Sparkles}
              className="text-amber-900 border-amber-300 hover:bg-amber-50 font-bold"
            >
              AI Parse & Extract Tasks
            </Button>
          </div>
        </div>
      )}

      {/* AI Parsed Results Card */}
      {parsedPreview && (
        <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-emerald-900 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
              AI Extracted Report Breakdown:
            </span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
              Ready to Fill
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="bg-white p-2 rounded-lg border border-emerald-100">
              <span className="text-[10px] font-bold text-neutral-400 block uppercase">Work Completed</span>
              <p className="text-neutral-800 font-semibold mt-0.5">{parsedPreview.workCompletedSummary}</p>
            </div>
            <div className="bg-white p-2 rounded-lg border border-emerald-100">
              <span className="text-[10px] font-bold text-neutral-400 block uppercase">Delays Encountered</span>
              <p className="text-neutral-800 font-semibold mt-0.5">{parsedPreview.delaysEncountered}</p>
            </div>
            <div className="bg-white p-2 rounded-lg border border-emerald-100">
              <span className="text-[10px] font-bold text-neutral-400 block uppercase">Hours & Crew</span>
              <p className="text-neutral-800 font-semibold mt-0.5">{parsedPreview.hoursWorked} hrs • {parsedPreview.workerCount} workers</p>
            </div>
            <div className="bg-white p-2 rounded-lg border border-emerald-100">
              <span className="text-[10px] font-bold text-neutral-400 block uppercase">Tomorrow's Plan</span>
              <p className="text-neutral-800 font-semibold mt-0.5">{parsedPreview.plannedActivities}</p>
            </div>
          </div>

          <div className="flex justify-end pt-1">
            <Button
              type="button"
              variant="primary"
              size="xs"
              onClick={handleApplyToForm}
              icon={ArrowRight}
              className="bg-emerald-700 hover:bg-emerald-800 text-white font-bold"
            >
              Auto-Fill Daily Report Form
            </Button>
          </div>
        </div>
      )}

      {!isSupported && (
        <div className="text-[11px] text-neutral-500 bg-neutral-100 p-2 rounded-xl">
          💡 Web Speech API is best supported in Google Chrome & Android Chrome. You can also paste text to parse.
        </div>
      )}
    </div>
  );
};
export default VoiceReportAssistant;

