import { CRMWorkspace } from "@/components/crm-workspace";
import { getDashboardById, getLeadsByDashboardId, getScriptTemplates } from "@/lib/data";

type DashboardPageProps = {
  params: Promise<{ dashboardId: string }>;
};

export default async function DashboardPage({ params }: DashboardPageProps) {
  const { dashboardId } = await params;
  const dashboard = await getDashboardById(dashboardId);
  const leads = await getLeadsByDashboardId(dashboardId);
  const scripts = await getScriptTemplates();

  if (!dashboard) {
    return (
      <section className="card empty-state">
        <h1>Dashboard not found</h1>
        <p>Create the dashboard in Supabase or check the route id.</p>
      </section>
    );
  }

  return <CRMWorkspace dashboard={dashboard} initialLeads={leads} scripts={scripts} />;
}
