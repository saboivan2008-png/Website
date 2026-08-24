import React, { useState } from 'react';
import { 
  Cloud, 
  Globe, 
  CheckCircle2, 
  Terminal, 
  Copy, 
  Zap, 
  Layers,
  ArrowUpRight,
  Sparkles,
  Link2,
  Settings,
  Save
} from 'lucide-react';

export default function AdminCloudflareDeploy() {
  const PRESET_DOMAINS = [
    { name: 'Oficiálna Doména (Hlavná)', url: 'https://auru.space' },
    { name: 'Cloudflare Worker 1', url: 'https://website.saboivan2008.workers.dev' },
    { name: 'Cloudflare Worker 2 (Basterix)', url: 'https://website.basterix31.workers.dev' }
  ];

  const [workerUrl, setWorkerUrl] = useState(() => {
    return localStorage.getItem('usc_cf_worker_url') || 'https://auru.space';
  });
  const [copied, setCopied] = useState<string | null>(null);
  const [isTesting, setIsTesting] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [testResult, setTestResult] = useState<{ status: 'success' | 'error' | 'idle'; message?: string }>({ 
    status: 'idle' 
  });

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(null), 3000);
  };

  const handleSaveDomain = () => {
    let normalized = workerUrl.trim();
    if (!normalized.startsWith('http://') && !normalized.startsWith('https://')) {
      normalized = `https://${normalized}`;
    }
    setWorkerUrl(normalized);
    localStorage.setItem('usc_cf_worker_url', normalized);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleTestWorker = async () => {
    setIsTesting(true);
    setTestResult({ status: 'idle' });
    try {
      await fetch(workerUrl, { mode: 'no-cors' });
      setTestResult({
        status: 'success',
        message: `Spojenie s doménou / endpointom (${workerUrl}) je aktívne a odpovedá.`
      });
    } catch (err: any) {
      setTestResult({
        status: 'error',
        message: `Nepodarilo sa priamo overiť endpoint: ${err.message || 'CORS/Sieťová odozva'}`
      });
    } finally {
      setIsTesting(false);
    }
  };

  const selectPreset = (presetUrl: string) => {
    setWorkerUrl(presetUrl);
    localStorage.setItem('usc_cf_worker_url', presetUrl);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const wranglerDeployCommand = `npx wrangler deploy`;
  const pagesDeployCommand = `npm run build && npx wrangler pages deploy dist --project-name=underground-street-collective`;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 bg-orange-600/20 text-orange-400 border border-orange-600/30 px-3 py-1 text-xs font-black uppercase tracking-widest mb-2">
            <Cloud className="w-3.5 h-3.5" /> Cloudflare Workers & Custom Domain
          </div>
          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white flex items-center gap-3">
            Pripojenie <span className="text-orange-500">Domény & Edge</span>
          </h1>
          <p className="text-zinc-400 font-bold uppercase tracking-widest text-xs mt-1">
            Spravujte a synchronizujte svoju doménu s celým ekosystémom U.S.C.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <a
            href={workerUrl.startsWith('http') ? workerUrl : `https://${workerUrl}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-black uppercase tracking-widest text-xs flex items-center gap-2 shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] hover:translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            <Globe className="w-4 h-4" /> Otvoriť v novom okne <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Quick Preset Selector */}
      <div className="bg-zinc-900 border-4 border-black p-4 space-y-2">
        <div className="text-xs font-bold uppercase tracking-wider text-zinc-400">
          Rýchly výber nakonfigurovaných adries:
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {PRESET_DOMAINS.map((preset) => (
            <button
              key={preset.url}
              onClick={() => selectPreset(preset.url)}
              className={`p-3 text-left border-2 transition-all flex flex-col justify-between gap-1 ${
                workerUrl === preset.url
                  ? 'bg-orange-600/20 border-orange-500 text-white'
                  : 'bg-black/60 border-zinc-800 text-zinc-300 hover:border-zinc-600 hover:text-white'
              }`}
            >
              <div className="text-xs font-bold text-orange-400">{preset.name}</div>
              <div className="text-[11px] font-mono truncate">{preset.url}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Domain Input & Connect Box */}
      <div className="bg-zinc-900 border-4 border-black p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-2">
            <Link2 className="w-4 h-4 text-orange-500" /> Vlastná Doména / Worker Adresa
          </h2>
          {isSaved && (
            <span className="text-xs font-bold text-emerald-400 flex items-center gap-1">
              <CheckCircle2 className="w-4 h-4" /> Doména uložená a prepojená!
            </span>
          )}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Globe className="w-4 h-4 absolute left-3 top-3.5 text-zinc-500" />
            <input
              type="text"
              value={workerUrl}
              onChange={(e) => setWorkerUrl(e.target.value)}
              placeholder="Napr. website.saboivan2008.workers.dev alebo auru.space"
              className="w-full bg-zinc-950 border-2 border-zinc-800 focus:border-orange-500 pl-10 pr-4 py-2.5 text-sm font-mono text-white focus:outline-none transition-colors"
            />
          </div>
          <button
            onClick={handleSaveDomain}
            className="px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 shadow-[3px_3px_0px_0px_rgba(255,255,255,1)] hover:translate-x-0.5 hover:-translate-y-0.5 transition-all"
          >
            <Save className="w-4 h-4" /> Uložiť & Prepojiť
          </button>
          <button
            onClick={handleTestWorker}
            disabled={isTesting}
            className="px-5 py-2.5 bg-zinc-800 hover:bg-zinc-700 border-2 border-zinc-700 text-white font-black uppercase tracking-wider text-xs flex items-center justify-center gap-2 transition-all disabled:opacity-50"
          >
            <Zap className={`w-4 h-4 text-orange-400 ${isTesting ? 'animate-spin' : ''}`} />
            {isTesting ? 'Testujem...' : 'Otestovať'}
          </button>
        </div>
      </div>

      {/* Active Worker Status Card */}
      <div className="bg-zinc-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_rgba(234,88,12,1)]">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-orange-400 uppercase tracking-wider">
              <Zap className="w-4 h-4" /> Aktívny cieľ smerovania
            </div>
            <div className="text-lg md:text-xl font-mono font-bold text-white bg-black/60 px-4 py-2 border border-zinc-800 break-all flex items-center gap-3">
              <span>{workerUrl}</span>
              <button
                onClick={() => copyToClipboard(workerUrl, 'workerUrl')}
                className="text-xs text-zinc-400 hover:text-white uppercase font-sans font-bold flex items-center gap-1 shrink-0 ml-auto"
              >
                <Copy className="w-3.5 h-3.5" /> {copied === 'workerUrl' ? 'Skopírované!' : 'Kopírovať'}
              </button>
            </div>
          </div>
        </div>

        {testResult.status === 'success' && (
          <div className="mt-4 p-3 bg-emerald-950/60 border border-emerald-600/60 text-emerald-300 text-xs font-bold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{testResult.message}</span>
          </div>
        )}

        {testResult.status === 'error' && (
          <div className="mt-4 p-3 bg-amber-950/60 border border-amber-600/60 text-amber-300 text-xs font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{testResult.message}</span>
          </div>
        )}
      </div>

      {/* Cloudflare DNS & Custom Domain Setup Guide */}
      <div className="bg-zinc-900 border-4 border-black p-6">
        <h3 className="text-lg font-black uppercase tracking-tight text-white mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-orange-500" /> Ako pripojiť vlastnú doménu v Cloudflare Dashboarde
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="p-4 bg-black/60 border border-zinc-800 space-y-2">
            <div className="font-bold text-orange-400 uppercase">1. Workers & Pages</div>
            <p className="text-zinc-400 leading-relaxed">
              V Cloudflare Dashboarde prejdite do sekcie <strong>Workers & Pages</strong> a vyberte váš worker <strong>website</strong>.
            </p>
          </div>

          <div className="p-4 bg-black/60 border border-zinc-800 space-y-2">
            <div className="font-bold text-orange-400 uppercase">2. Custom Domains</div>
            <p className="text-zinc-400 leading-relaxed">
              Kliknite na záložku <strong>Settings &rarr; Domains & Routes</strong> a zvoľte <strong>Add &rarr; Custom Domain</strong>.
            </p>
          </div>

          <div className="p-4 bg-black/60 border border-zinc-800 space-y-2">
            <div className="font-bold text-orange-400 uppercase">3. Automatické SSL & DNS</div>
            <p className="text-zinc-400 leading-relaxed">
              Cloudflare automaticky vygeneruje DNS CNAME záznamy a vystaví bezplatný SSL certifikát do 60 sekúnd.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
