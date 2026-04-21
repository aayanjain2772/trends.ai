import { WorkspaceShell } from '../../../components/workspace-shell';
import { requireWorkspaceMembership } from '../../../lib/server/auth';

export default async function WorkspaceLayout({ children, params }) {
  const { workspaceId } = await params;
  const { workspace } = await requireWorkspaceMembership(workspaceId);
  return <WorkspaceShell workspace={workspace}>{children}</WorkspaceShell>;
}
