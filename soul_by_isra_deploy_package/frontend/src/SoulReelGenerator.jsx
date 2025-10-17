import React, { useState } from 'react';

export default function SoulReelGenerator() {
  const [idea, setIdea] = useState('');
  const [format, setFormat] = useState('reel');
  const [tone, setTone] = useState('gentle');
  const [length, setLength] = useState(30);
  const [status, setStatus] = useState('');
  const [script, setScript] = useState('');
  const [storyboard, setStoryboard] = useState([]);
  const [hashtags, setHashtags] = useState('');
  const [thumbnailPrompt, setThumbnailPrompt] = useState('');
  const [generatedAssetsUrl, setGeneratedAssetsUrl] = useState('');

  async function handleGenerate(e) {
    e.preventDefault();
    if (!idea.trim()) {
      setStatus('Write a short idea or prompt first — what should the reel be about?');
      return;
    }
    setStatus('Generating script...');
    setScript(''); setStoryboard([]); setHashtags(''); setGeneratedAssetsUrl('');
    try {
      const res = await fetch('/api/generateScript', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idea, format, tone, length }),
      });
      if (!res.ok) throw new Error('Script generation failed');
      const data = await res.json();
      setScript(data.script || '');
      setStoryboard(data.storyboard || []);
      setHashtags(data.hashtags || '');
      setThumbnailPrompt(data.thumbnailPrompt || '');
      setStatus('Script generated — preview below.');
    } catch (err) {
      console.error(err);
      setStatus('Something went wrong generating the script.');
    }
  }

  async function handleGenerateAssets() {
    if (!script) {
      setStatus('Generate a script first.');
      return;
    }
    setStatus('Generating assets...');
    try {
      const res = await fetch('/api/generateAssets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ script, storyboard, thumbnailPrompt, format, length }),
      });
      if (!res.ok) throw new Error('Asset generation failed');
      const data = await res.json();
      setGeneratedAssetsUrl(data.zipUrl || data.previewUrl || '');
      setStatus('Assets generated!');
    } catch (err) {
      console.error(err);
      setStatus('Failed to generate assets.');
    }
  }

  function downloadScript() {
    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'soul-script.txt'; a.click(); URL.revokeObjectURL(url);
  }

  return (
    <div style={{fontFamily: 'Inter, system-ui, -apple-system, Roboto, Arial', padding: 20, backgroundColor: '#FFF8F2'}}>
      <div style={{maxWidth: 900, margin: '0 auto', background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 6px 20px rgba(0,0,0,0.08)'}}>
        <header>
          <h1 style={{fontFamily: 'Playfair Display, serif', fontSize: 28}}>Soul by Isra — Reel & Short Maker</h1>
          <p style={{color: '#666', marginTop: 6}}>Turn an idea into a script, storyboard, captions, and simple assets.</p>
        </header>

        <form onSubmit={handleGenerate} style={{marginTop: 16}}>
          <label style={{display: 'block', marginBottom: 8}}>
            <div style={{fontSize: 14, color: '#444'}}>Idea / Prompt</div>
            <textarea value={idea} onChange={e => setIdea(e.target.value)} rows={3} style={{width: '100%', padding: 10, marginTop: 6, borderRadius: 8}} placeholder="e.g. 'forgive yourself after a breakup — 15s emotional reel'"></textarea>
          </label>

          <div style={{display: 'flex', gap: 12}}>
            <select value={format} onChange={e=>setFormat(e.target.value)} style={{padding: 10, borderRadius: 8}}>
              <option value="reel">Instagram Reel</option>
              <option value="short">YouTube Short</option>
            </select>
            <select value={tone} onChange={e=>setTone(e.target.value)} style={{padding: 10, borderRadius: 8}}>
              <option value="gentle">Gentle</option>
              <option value="firm">Firm</option>
              <option value="motivational">Motivational</option>
            </select>
            <input type="number" value={length} onChange={e=>setLength(Number(e.target.value))} min={10} max={60} style={{padding: 10, borderRadius: 8, width: 100}} />
          </div>

          <div style={{marginTop: 12, display: 'flex', gap: 8}}>
            <button type="submit" style={{padding: '8px 12px', borderRadius: 8, background: '#F6E7E5'}}>Generate Script</button>
            <button type="button" onClick={handleGenerateAssets} style={{padding: '8px 12px', borderRadius: 8, background: '#EDE7E3'}}>Generate Assets</button>
            <button type="button" onClick={downloadScript} style={{padding: '8px 12px', borderRadius: 8}}>Download Script</button>
          </div>

          <div style={{marginTop: 8, color: '#666'}}>{status}</div>
        </form>

        <div style={{display: 'flex', gap: 16, marginTop: 18}}>
          <div style={{flex: 1, background: '#FFF8F2', padding: 12, borderRadius: 10}}>
            <h3 style={{margin: 0}}>Script Preview</h3>
            <div style={{marginTop: 8, minHeight: 120, maxHeight: 320, overflow: 'auto', padding: 8, background: '#fff', borderRadius: 8}}>{script ? <pre style={{whiteSpace: 'pre-wrap'}}>{script}</pre> : <div style={{color: '#999'}}>Your script will appear here after generation.</div>}</div>
            <div style={{marginTop: 10}}><strong>Hashtags</strong><div style={{color: '#666'}}>{hashtags || '—'}</div></div>
          </div>

          <div style={{flex: 1, background: '#FFF8F2', padding: 12, borderRadius: 10}}>
            <h3 style={{margin: 0}}>Storyboard</h3>
            <div style={{marginTop: 8}}>{storyboard.length ? storyboard.map((s,i)=>(
              <div key={i} style={{background:'#fff', padding:8, borderRadius:8, marginBottom:8}}>
                <div style={{fontSize:12, color:'#888'}}>{s.time}</div>
                <div style={{fontWeight:600}}>{s.shot}</div>
                <div style={{color:'#555'}}>{s.text}</div>
              </div>
            )) : <div style={{color:'#999'}}>Storyboard will appear here with suggested shots.</div>}</div>
          </div>
        </div>

        <div style={{marginTop: 18}}>
          <h3>Generated Assets</h3>
          {generatedAssetsUrl ? <a href={generatedAssetsUrl} target="_blank" rel="noreferrer">Download generated ZIP / preview</a> : <div style={{color:'#999'}}>No assets generated yet.</div>}
          <p style={{fontSize:12, color:'#888'}}>Notes: This UI needs a backend to actually generate audio/images/video using AI APIs. The backend endpoints in this demo are placeholders.</p>
        </div>

        <footer style={{marginTop: 18, fontSize: 13, color: '#777'}}>Contact: soul199604@gmail.com</footer>
      </div>
    </div>
  );
}
