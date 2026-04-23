import { useState, useRef } from "react";

const COPY_TYPES = ["Auto-detect","Landing Page","Email Copy","Product Description","Ad Copy","LinkedIn Post","Sales Page","VSL Script","Social Media Caption","Technical Writing","About Page","Tagline","SMS Copy","Bio Copy"];
const TONES = ["Persuasive","Direct","Conversational","Professional","Urgent","Empathetic","Bold","Playful"];
const MODELS = [
  { value: "openrouter/free", label: "Auto-select best free model — Recommended" },
  { value: "meta-llama/llama-3.3-70b-instruct:free", label: "Llama 3.3 70B (Meta) — Best for copy" },
  { value: "openai/gpt-oss-120b:free", label: "GPT-OSS 120B (OpenAI) — High quality" },
  { value: "google/gemma-3-27b-it:free", label: "Gemma 3 27B (Google) — Creative" },
  { value: "nvidia/nemotron-3-super-120b-a12b:free", label: "Nemotron 120B (NVIDIA) — Strong" },
  { value: "nousresearch/hermes-3-llama-3.1-405b:free", label: "Hermes 405B — Detailed output" },
  { value: "qwen/qwen3-next-80b-a3b-instruct:free", label: "Qwen3 80B — Sharp reasoning" }
];
const FORMULA_DESC = {
  "AIDA":"Attention → Interest → Desire → Action",
  "PAS":"Problem → Agitate → Solution",
  "FOMO":"Fear Of Missing Out — urgency and scarcity",
  "FAB":"Features → Advantages → Benefits",
  "BAB":"Before → After → Bridge",
  "4Ps":"Promise → Picture → Proof → Push",
  "SLAP":"Stop → Look → Act → Purchase",
  "Hook-Story-Offer":"Hook the reader → Tell the story → Make the offer",
  "Star-Chain-Hook":"Star → Chain of reasons → Hook to act",
  "Storytelling Arc":"Setup → Conflict → Resolution → CTA",
  "Open Loop":"Open a curiosity gap → Answer it after the CTA",
  "Bucket Brigade":"Keep pulling them forward with connective phrases",
  "Inverted Pyramid":"Most important info first, details below"
};

const sc = s => s>=85?"#c8a04a":s>=70?"#8fa868":"#e07070";
const sl = s => s>=90?"Elite Copy":s>=80?"Strong Copy":s>=70?"Solid Draft":"Needs Work";

function ScoreRing({ score }) {
  const r=42, circ=2*Math.PI*r, offset=circ-(score/100)*circ, col=sc(score);
  return (
    <div style={{position:"relative",width:110,height:110}}>
      <svg width="110" height="110" style={{transform:"rotate(-90deg)"}}>
        <circle cx="55" cy="55" r={r} fill="none" stroke="#1a1814" strokeWidth="8"/>
        <circle cx="55" cy="55" r={r} fill="none" stroke={col} strokeWidth="8"
          strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round"
          style={{transition:"stroke-dashoffset 1.2s cubic-bezier(0.4,0,0.2,1)"}}/>
      </svg>
      <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
        <span style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:30,color:col,lineHeight:1}}>{score}</span>
        <span style={{fontSize:9,color:"#3a3830",letterSpacing:2,marginTop:2,fontFamily:"'DM Mono',monospace"}}>/100</span>
      </div>
    </div>
  );
}

function Bar({ label, val, max }) {
  const pct=(val/max)*100, col=sc(pct);
  return (
    <div style={{marginBottom:10}}>
      <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}>
        <span style={{fontSize:11,color:"#4a4540",textTransform:"capitalize",fontFamily:"'DM Mono',monospace"}}>{label.replace(/_/g," ")}</span>
        <span style={{fontSize:11,fontWeight:600,color:col,fontFamily:"'DM Mono',monospace"}}>{val}/{max}</span>
      </div>
      <div style={{height:3,background:"#1a1814",borderRadius:2,overflow:"hidden"}}>
        <div style={{height:"100%",width:`${pct}%`,background:col,borderRadius:2,transition:"width 1s cubic-bezier(0.4,0,0.2,1)"}}/>
      </div>
    </div>
  );
}

export default function App() {
  const [brief,setBrief]=useState("");
  const [copyType,setCopyType]=useState("Auto-detect");
  const [tone,setTone]=useState("Persuasive");
  const [audience,setAudience]=useState("");
  const [model,setModel]=useState("openrouter/free");
  const [result,setResult]=useState(null);
  const [loading,setLoading]=useState(false);
  const [error,setError]=useState("");
  const [copied,setCopied]=useState(false);
  const resultRef=useRef(null);

  const generate = async () => {
    if (!brief.trim()) { setError("Paste a brief first. Even rough notes work."); return; }
    setError(""); setLoading(true); setResult(null);
    try {
      const res = await fetch("/.netlify/functions/generate", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({brief,copyType,tone,audience,model})
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error||"Unknown error");
      setResult(data);
      setTimeout(()=>resultRef.current?.scrollIntoView({behavior:"smooth",block:"start"}),100);
    } catch(e) {
      setError(e.message||"Something went wrong. Try a different model or rephrase your brief.");
    } finally { setLoading(false); }
  };

  const cats = result ? Object.entries(result.score_breakdown).filter(([k])=>!k.endsWith("_max")).map(([k,v])=>({label:k,val:v,max:result.score_breakdown[k+"_max"]})) : [];

  const S = (obj) => obj;

  return (
    <div style={{minHeight:"100vh",background:"#0d0c0b",color:"#e8e0d0",fontFamily:"'Lora',Georgia,serif"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Lora:ital,wght@0,400;0,600;1,400&family=DM+Mono:wght@400;500&display=swap');
        *{box-sizing:border-box} ::selection{background:#c8a04a;color:#0d0c0b}
        ::-webkit-scrollbar{width:3px} ::-webkit-scrollbar-thumb{background:#2a2520}
        textarea:focus,input:focus,select:focus{outline:none;border-color:#c8a04a!important}
        .input-field{background:#0a0907;border:1px solid #1e1c18;border-radius:5px;color:#e8e0d0;font-family:'Lora',serif;font-size:13.5px;width:100%;transition:border-color 0.2s}
      `}</style>

      <div style={{borderBottom:"1px solid #1e1c18",padding:"18px 32px",display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <div style={{width:38,height:38,background:"#c8a04a",borderRadius:4,display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>✍️</div>
          <div>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:26,letterSpacing:2,color:"#f0e8d0",lineHeight:1}}>CopyBrain</div>
            <div style={{fontSize:10,color:"#3a3830",letterSpacing:2,textTransform:"uppercase",marginTop:3,fontFamily:"'DM Mono',monospace"}}>Pro Copywriter · OpenRouter</div>
          </div>
        </div>
        <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
          {["AIDA","PAS","FOMO","FAB","BAB","4Ps","HSO"].map(f=>(
            <span key={f} style={{fontSize:9,padding:"2px 7px",border:"1px solid #1e1c18",borderRadius:2,color:"#2e2c28",letterSpacing:1,fontFamily:"'DM Mono',monospace"}}>{f}</span>
          ))}
        </div>
      </div>

      <div style={{maxWidth:880,margin:"0 auto",padding:"28px 20px"}}>
        <div style={{background:"#111009",border:"1px solid #1a1814",borderRadius:8,padding:"24px 26px",marginBottom:20}}>

          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:9,color:"#4a4540",letterSpacing:2,textTransform:"uppercase",marginBottom:8,fontFamily:"'DM Mono',monospace"}}>Free Model</label>
            <select className="input-field" value={model} onChange={e=>setModel(e.target.value)} style={{padding:"10px 13px",appearance:"none",cursor:"pointer"}}>
              {MODELS.map(m=><option key={m.value} value={m.value}>{m.label}</option>)}
            </select>
          </div>

          <div style={{marginBottom:16}}>
            <label style={{display:"block",fontSize:9,color:"#4a4540",letterSpacing:2,textTransform:"uppercase",marginBottom:8,fontFamily:"'DM Mono',monospace"}}>Client Brief</label>
            <textarea className="input-field" value={brief} onChange={e=>setBrief(e.target.value)}
              placeholder="Paste your client brief. Product, audience, goal — rough notes work fine." style={{padding:14,resize:"vertical",lineHeight:1.7,minHeight:130}}/>
            <div style={{textAlign:"right",fontSize:10,color:"#252220",marginTop:3,fontFamily:"'DM Mono',monospace"}}>{brief.length} chars</div>
          </div>

          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14,marginBottom:16}}>
            <div>
              <label style={{display:"block",fontSize:9,color:"#4a4540",letterSpacing:2,textTransform:"uppercase",marginBottom:8,fontFamily:"'DM Mono',monospace"}}>Copy Type</label>
              <select className="input-field" value={copyType} onChange={e=>setCopyType(e.target.value)} style={{padding:"10px 13px",appearance:"none",cursor:"pointer"}}>
                {COPY_TYPES.map(t=><option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label style={{display:"block",fontSize:9,color:"#4a4540",letterSpacing:2,textTransform:"uppercase",marginBottom:8,fontFamily:"'DM Mono',monospace"}}>Audience <span style={{color:"#252220"}}>(optional)</span></label>
              <input className="input-field" value={audience} onChange={e=>setAudience(e.target.value)} placeholder="e.g. SaaS founders, freelancers..." style={{padding:"10px 13px"}}/>
            </div>
          </div>

          <div style={{marginBottom:22}}>
            <label style={{display:"block",fontSize:9,color:"#4a4540",letterSpacing:2,textTransform:"uppercase",marginBottom:10,fontFamily:"'DM Mono',monospace"}}>Tone</label>
            <div style={{display:"flex",gap:7,flexWrap:"wrap"}}>
              {TONES.map(t=>(
                <button key={t} onClick={()=>setTone(t)} style={{padding:"5px 13px",borderRadius:20,fontSize:11,cursor:"pointer",border:`1px solid ${tone===t?"#c8a04a":"#1e1c18"}`,background:tone===t?"#c8a04a":"#0a0907",color:tone===t?"#0d0c0b":"#4a4540",fontFamily:"'DM Mono',monospace",transition:"all 0.15s"}}>{t}</button>
              ))}
            </div>
          </div>

          {error && <div style={{background:"#1a0e0e",border:"1px solid #3a1515",borderRadius:5,padding:"10px 13px",marginBottom:14,fontSize:12,color:"#e07070",fontFamily:"'DM Mono',monospace",lineHeight:1.5}}>{error}</div>}

          <button onClick={generate} disabled={loading} style={{width:"100%",padding:"14px",background:loading?"#1a1505":"#c8a04a",border:"none",color:loading?"#5a4820":"#0d0c0b",fontFamily:"'Bebas Neue',sans-serif",fontSize:20,letterSpacing:3,borderRadius:5,cursor:loading?"not-allowed":"pointer",transition:"all 0.2s"}}>
            {loading?"WRITING YOUR COPY...":"GENERATE COPY"}
          </button>
        </div>

        {result && (
          <div ref={resultRef}>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",alignItems:"center",marginBottom:18}}>
              <span style={{padding:"3px 10px",borderRadius:2,fontSize:9,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",background:"#1a1505",color:"#c8a04a",fontFamily:"'DM Mono',monospace"}}>{result.formula}</span>
              <span style={{padding:"3px 10px",borderRadius:2,fontSize:9,fontWeight:600,letterSpacing:1.5,textTransform:"uppercase",background:"#050a1a",color:"#6888d8",fontFamily:"'DM Mono',monospace"}}>{result.copy_type}</span>
              <span style={{fontSize:11,color:"#3a3830",fontStyle:"italic"}}>{result.formula_why}</span>
            </div>

            <div style={{display:"grid",gridTemplateColumns:"1fr 260px",gap:18}}>
              <div>
                <div style={{background:"#111009",border:"1px solid #1a1814",borderRadius:8,overflow:"hidden",marginBottom:16}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"11px 18px",borderBottom:"1px solid #161410"}}>
                    <span style={{fontSize:9,color:"#3a3830",letterSpacing:2,textTransform:"uppercase",fontFamily:"'DM Mono',monospace"}}>Output</span>
                    <button onClick={()=>{navigator.clipboard.writeText(result.copy);setCopied(true);setTimeout(()=>setCopied(false),2000);}}
                      style={{background:"#1a1814",border:`1px solid ${copied?"#c8a04a":"#252220"}`,color:copied?"#c8a04a":"#888",fontSize:11,fontFamily:"'DM Mono',monospace",padding:"5px 14px",borderRadius:3,cursor:"pointer",transition:"all 0.2s"}}>
                      {copied?"✓ Copied":"Copy"}
                    </button>
                  </div>
                  <div style={{padding:"22px 24px",whiteSpace:"pre-wrap",lineHeight:1.9,fontSize:13.5,color:"#c8c0b0"}}>{result.copy}</div>
                </div>
                <div style={{background:"#111009",border:"1px solid #1a1814",borderRadius:8,padding:20}}>
                  <div style={{fontSize:9,color:"#3a3830",letterSpacing:2,textTransform:"uppercase",marginBottom:14,fontFamily:"'DM Mono',monospace"}}>Marcus's Take</div>
                  <p style={{fontSize:13,color:"#888078",lineHeight:1.85}}>{result.critique}</p>
                  <div style={{marginTop:16,paddingTop:14,borderTop:"1px solid #161410"}}>
                    <div style={{fontSize:9,color:"#3a3830",letterSpacing:2,textTransform:"uppercase",marginBottom:12,fontFamily:"'DM Mono',monospace"}}>3 Ways to Sharpen It</div>
                    {(result.tips||[]).map((t,i)=>(
                      <div key={i} style={{display:"flex",gap:12,marginBottom:10,alignItems:"flex-start"}}>
                        <span style={{color:"#c8a04a",fontWeight:600,fontSize:12,flexShrink:0,fontFamily:"'DM Mono',monospace",marginTop:2}}>0{i+1}</span>
                        <span style={{fontSize:12.5,color:"#5a5248",lineHeight:1.65}}>{t}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <div style={{background:"#111009",border:"1px solid #1a1814",borderRadius:8,padding:20,marginBottom:16}}>
                  <div style={{fontSize:9,color:"#3a3830",letterSpacing:2,textTransform:"uppercase",marginBottom:14,fontFamily:"'DM Mono',monospace"}}>Copy Score</div>
                  <div style={{display:"flex",justifyContent:"center",marginBottom:14}}><ScoreRing score={result.score}/></div>
                  <div style={{textAlign:"center",marginBottom:18,paddingBottom:14,borderBottom:"1px solid #161410",fontSize:11,fontWeight:600,color:sc(result.score),fontFamily:"'DM Mono',monospace",letterSpacing:1}}>{sl(result.score)}</div>
                  {cats.map(({label,val,max})=><Bar key={label} label={label} val={val} max={max}/>)}
                </div>
                <div style={{background:"#111009",border:"1px solid #1a1814",borderRadius:8,padding:18}}>
                  <div style={{fontSize:9,color:"#3a3830",letterSpacing:2,textTransform:"uppercase",marginBottom:12,fontFamily:"'DM Mono',monospace"}}>Formula Used</div>
                  <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:28,color:"#c8a04a",letterSpacing:2,marginBottom:6}}>{result.formula}</div>
                  <div style={{fontSize:11,color:"#3a3830",lineHeight:1.7,fontFamily:"'DM Mono',monospace"}}>{FORMULA_DESC[result.formula]||result.formula_why}</div>
                </div>
              </div>
            </div>

            <div style={{textAlign:"center",marginTop:24}}>
              <button onClick={()=>{setResult(null);setBrief("");setAudience("");window.scrollTo({top:0,behavior:"smooth"});}}
                style={{background:"transparent",border:"1px solid #1a1814",color:"#3a3830",padding:"9px 22px",borderRadius:5,cursor:"pointer",fontSize:12,fontFamily:"'DM Mono',monospace",transition:"all 0.2s"}}>
                ← New Brief
              </button>
            </div>
          </div>
        )}

        {!result && !loading && (
          <div style={{textAlign:"center",padding:"48px 20px"}}>
            <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:42,color:"#1a1814",letterSpacing:3,lineHeight:1.1,marginBottom:10}}>Every great brand<br/>started with one brief.</div>
            <div style={{fontSize:12,color:"#252220",fontFamily:"'DM Mono',monospace",letterSpacing:1}}>Paste yours above. Marcus handles the rest.</div>
          </div>
        )}
      </div>
    </div>
  );
}
