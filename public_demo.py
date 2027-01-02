"""Safe public retrieval walkthrough using the original BM25 code and synthetic non-clinical documents."""
from pathlib import Path
from importlib.util import spec_from_file_location, module_from_spec
from fastapi import FastAPI, HTTPException
from fastapi.responses import HTMLResponse

path=Path(__file__).resolve().parent/"mh_report_rag"/"mh_report"/"knowledge"/"bm25.py"
spec=spec_from_file_location("mindful_bm25_demo",path)
bm25=module_from_spec(spec)
spec.loader.exec_module(bm25)
DOCUMENTS={"fixture-1":"Source provenance records document identifiers and passage text so the retrieved evidence can be traced.","fixture-2":"Questionnaire scoring is separated from report generation. Experimental model outputs are not clinical probabilities.","fixture-3":"Retrieval uses BM25 keyword ranking to identify passages relevant to a query.","fixture-4":"The report pipeline distinguishes experimental model outputs from screening questionnaire scores and source excerpts.","fixture-5":"A missing source or insufficient evidence should be disclosed instead of inventing an unsupported claim."}
QUERIES={"provenance":"source provenance document passage", "retrieval":"BM25 retrieval ranking", "separation":"questionnaire scoring model outputs report", "unavailable":"astronomy planets orbit"}
index=bm25.BM25(DOCUMENTS)
app=FastAPI(title="Mindful | Retrieval walkthrough",docs_url=None,redoc_url=None,openapi_url=None)
@app.get("/health")
def health():return {"status":"ok","mode":"synthetic retrieval walkthrough"}
@app.get("/retrieve/{preset}")
def retrieve(preset:str):
    if preset not in QUERIES:raise HTTPException(404,"Unknown preset")
    q=QUERIES[preset]
    passages=[{"id":i,"score":round(s,3),"text":DOCUMENTS[i]} for i,s in index.search(q)[:3]]
    return {"query":q,"passages":passages,"report_status":"Evidence retrieved; no clinical report generated." if passages else "Insufficient matching evidence; no report generated."}
@app.get("/",response_class=HTMLResponse)
def home():return """<!doctype html><html lang='en'><head><meta charset='utf-8'><meta name='viewport' content='width=device-width,initial-scale=1'><title>Mindful | Evidence Retrieval Demo</title><style>
*{box-sizing:border-box}body{margin:0;background:#f5f7f5;color:#223832;font:16px/1.65 system-ui,sans-serif}main{max-width:930px;margin:auto;padding:36px 24px}header{display:flex;justify-content:space-between;align-items:center}header strong{font-size:22px}a{color:#12624f}h1{font-size:clamp(32px,5vw,50px);line-height:1.15;margin:42px 0 12px}p{color:#425952}section{background:white;border:1px solid #cddcd5;padding:24px;margin:24px 0;border-radius:15px}button{background:#daece4;border:1px solid #90b7a7;padding:11px 14px;border-radius:9px;color:#164a3b;font:inherit;cursor:pointer;margin:4px}button:hover{background:#c8e3d8}button:focus-visible{outline:3px solid #12624f}article{background:#f0f7f3;border:1px solid #cadbd2;padding:14px;margin:12px 0;border-radius:9px}small,footer{color:#536a60}#status{font-weight:650}</style></head><body><main><header><strong>Mindful</strong><a href='https://github.com/RoshniJaipal/Mindful'>GitHub source</a></header><h1>Evidence retrieval walkthrough</h1><p>Explore the original BM25 keyword ranking component of an experimental mental-health screening-support project on synthetic technical passages.</p><section><h2>Choose a technical query</h2><button data-p='provenance'>Source provenance</button><button data-p='retrieval'>BM25 ranking</button><button data-p='separation'>Scoring vs. reporting</button><button data-p='unavailable'>No matching evidence</button><p><small>No health information, personal inputs, model predictions, diagnosis, or medical advice. This is a technical demonstration only.</small></p></section><section aria-live='polite'><h2>Retrieved passages</h2><p id='q'>Select a preset.</p><div id='evidence'></div><p id='status'></p></section><footer>The full research prototype is not clinically validated. Private model weights and the complete corpus are not included in this public demo. All passages shown here are synthetic technical notes.</footer></main><script>document.querySelectorAll('[data-p]').forEach(b=>b.addEventListener('click',async()=>{let e=document.getElementById('evidence'),s=document.getElementById('status'),q=document.getElementById('q');e.replaceChildren();s.textContent='Retrieving…';try{let r=await fetch('/retrieve/'+b.dataset.p);let d=await r.json();if(!r.ok)throw Error('Request failed');q.textContent='Query: '+d.query;for(let p of d.passages){let a=document.createElement('article'),h=document.createElement('strong'),t=document.createElement('p');h.textContent=p.id+' | BM25 '+p.score;t.textContent=p.text;a.append(h,t);e.append(a)}s.textContent=d.report_status}catch(err){s.textContent=err.message}}))</script></body></html>"""
