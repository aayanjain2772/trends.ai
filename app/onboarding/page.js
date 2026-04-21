import { redirect } from 'next/navigation';
import { OnboardingForm } from '../../components/onboarding-form';
import { getFirstWorkspaceForUser, requireUser } from '../../lib/server/auth';
import { hasSupabaseAdminEnv } from '../../lib/env';
import { getDemoWorkspaceId } from '../../lib/server/demo-store';

export default async function OnboardingPage() {
  if (!hasSupabaseAdminEnv()) {
    redirect(`/workspace/${getDemoWorkspaceId()}/dashboard`);
  }

  const user = await requireUser();
  const existingWorkspace = await getFirstWorkspaceForUser(user.id);

  if (existingWorkspace) {
    redirect(`/workspace/${existingWorkspace.id}/dashboard`);
  }

  return (
    <div className="page-shell" style={{ padding: '40px 0 56px', display: 'grid', gap: 20, maxWidth: 820 }}>
      <div>
        <div className="section-label">Onboarding</div>
        <h1>Create your organization and first protected workspace</h1>
        <p className="muted" style={{ marginTop: 8 }}>
          This step creates the organization, membership, and workspace records that power access control and billing.
        </p>
      </div>
      <OnboardingForm />
    </div>
  );
}
