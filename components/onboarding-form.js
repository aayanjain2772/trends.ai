'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function OnboardingForm() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    organizationName: '',
    workspaceName: '',
    industry: '',
    businessType: '',
    focus: '',
  });

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setMessage('');

    const response = await fetch('/api/onboarding', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setMessage(data.error || 'Unable to create workspace.');
      return;
    }

    router.push(`/workspace/${data.workspace.id}/dashboard`);
    router.refresh();
  }

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  return (
    <form onSubmit={handleSubmit} className="surface" style={{ padding: 28, display: 'grid', gap: 16 }}>
      <div className="grid-2">
        <div className="field">
          <label>Organization name</label>
          <input value={form.organizationName} onChange={(event) => setField('organizationName', event.target.value)} required />
        </div>
        <div className="field">
          <label>Workspace name</label>
          <input value={form.workspaceName} onChange={(event) => setField('workspaceName', event.target.value)} required />
        </div>
      </div>
      <div className="grid-2">
        <div className="field">
          <label>Industry</label>
          <input value={form.industry} onChange={(event) => setField('industry', event.target.value)} required />
        </div>
        <div className="field">
          <label>Business type</label>
          <input value={form.businessType} onChange={(event) => setField('businessType', event.target.value)} required />
        </div>
      </div>
      <div className="field">
        <label>What are you building?</label>
        <textarea rows={4} value={form.focus} onChange={(event) => setField('focus', event.target.value)} required />
      </div>
      <button className="btn-primary" disabled={loading} type="submit">
        {loading ? 'Creating workspace...' : 'Create organization and workspace'}
      </button>
      {message ? <p className="muted">{message}</p> : null}
    </form>
  );
}
