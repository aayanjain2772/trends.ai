export function SetupState({ title = 'Complete your SaaS setup', body }) {
  return (
    <div className="empty-block" style={{ marginTop: 24 }}>
      <div className="section-label">Configuration required</div>
      <h3 style={{ margin: '8px 0' }}>{title}</h3>
      <p className="muted">
        {body ||
          'Add the environment variables from .env.example and connect Supabase, Stripe, and OpenAI to unlock the full product.'}
      </p>
    </div>
  );
}
