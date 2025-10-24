import React, { useState } from 'react';


const API_BASE = import.meta.env.VITE_API_BASE || '/api';

export default function App() {
    const [loading, setLoading] = useState(false);
    const [prompt, setPrompt] = useState('');
    const [imageUrl, setImageUrl] = useState('');
    const [error, setError] = useState('');

    async function generate() {
        setLoading(true);
        setError('');
        setImageUrl('');

        try {
            const res = await fetch(`${API_BASE}/generate`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt }),
            })
            if(!res.ok) throw new Error(await res.text());
            const data = await res.json();
            if(data.presigned_url) {
                setImageUrl(data.presigned_url);
            } else if(data.image_data_url) {
                setImageUrl(data.image_data_url) 
            } else if(data.s3_url){
                setImageUrl(data.s3_url)
            } else {
                setError('unexpected response from backend')
            }

        
        } catch(e) {
            setError(String(e))
        } finally{setLoading(false)}
    }

    
    return (
        <div className='container'>
            <h1>Convert text to image</h1>
            <p>Enter the prompt and click generate. </p>
            <textarea rows={4} value={prompt} onChange={e=>setPrompt(e.target.value)}/>
            <div>
                <button onClick={generate} disabled={loading}>
                    {loading ? 'Generating...' : 'Generate'}
                </button>
            </div>
            {error && <pre style={{color: 'crimson'}}>{error}</pre>}
            {imageUrl && <img src={imageUrl} alt="generated"className='generated' />}
            <hr/>
            <h3>Tips</h3>
            <ul>
                <li>Use clear subject e.g. "A photorealistic portrait of any elderly man studio lighting"</li>
            </ul>
        </div>
    )
}