'use client';

import { useState } from 'react';

export function ConceptStudioClient({ workspace, savedTrends }) {
  const [selectedTrendId, setSelectedTrendId] = useState(savedTrends[0]?.trends?.id || '');
  const [concepts, setConcepts] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const selectedTrend = savedTrends.find((item) => item.trends.id === selectedTrendId)?.trends;

  async function generateConcepts() {
    if (!selectedTrendId) return;
    setLoading(true);
    setMessage('');

    const response = await fetch(`/api/workspaces/${workspace.id}/concepts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ trendId: selectedTrendId }),
    });
    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setMessage(data.error || 'Unable to generate concepts.');
      return;
    }

    setConcepts(data.concepts || []);
  }

  async function addToPipeline(concept) {
    const response = await fetch(`/api/workspaces/${workspace.id}/pipeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trendId: selectedTrendId,
        title: concept.title,
        description: concept.description,
      }),
    });

    const data = await response.json();
    setMessage(response.ok ? 'Concept added to pipeline.' : data.error || 'Unable to add pipeline item.');
  }

  return (
    <div className="grid-2" style={{ alignItems: 'start' }}>
      <div className="surface" style={{ padding: 24, display: 'grid', gap: 16 }}>
        <div className="section-label">Concept generation</div>
        <div className="field">
          <label>Saved trend</label>
          <select value={selectedTrendId} onChange={(event) => setSelectedTrendId(event.target.value)}>
            {!savedTrends.length ? <option value="">No saved trends yet</option> : null}
            {savedTrends.map((item) => (
              <option key={item.id} value={item.trends.id}>
                {item.trends.title}
              </option>
            ))}
          </select>
        </div>
        {selectedTrend?.metadata?.assumptions?.length ? (
          <div style={{ display: 'grid', gap: 8 }}>
            <div className="section-label">Trend assumptions</div>
            {selectedTrend.metadata.assumptions.slice(0, 3).map((assumption, index) => (
              <div key={index} className="muted">
                {assumption}
              </div>
            ))}
          </div>
        ) : null}
        <button className="btn-primary" disabled={!selectedTrendId || loading} onClick={generateConcepts} type="button">
          {loading ? 'Generating...' : 'Generate OpenAI-backed concepts'}
        </button>
        {message ? <p className="muted">{message}</p> : null}
      </div>

      <div className="surface" style={{ padding: 24, display: 'grid', gap: 16 }}>
        <div className="section-label">Concepts</div>
        {!concepts.length ? (
          <div className="empty-block">Generate concepts from a saved trend to see source-backed innovation ideas.</div>
        ) : (
          concepts.map((concept, index) => (
            <div key={`${concept.title}-${index}`} style={{ paddingBottom: 14, borderBottom: '1px solid var(--line)' }}>
              <strong>{concept.title}</strong>
              <p className="muted" style={{ marginTop: 8 }}>
                {concept.description}
              </p>
              <button className="btn-secondary" onClick={() => addToPipeline(concept)} style={{ marginTop: 12 }} type="button">
                Add to pipeline
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
