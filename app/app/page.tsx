import { DashboardCard } from "@/components/dashboard-card";
import { getDashboards } from "@/lib/data";

export default async function AppOverviewPage() {
  const dashboards = await getDashboards();
  const totalLeads = dashboards.reduce((sum, item) => sum + item.leadCount, 0);
  const totalUnchecked = dashboards.reduce((sum, item) => sum + item.uncheckedWhatsappCount, 0);

  return (
    <>
      <section className="page-title card">
        <div className="eyebrow">Control Room</div>
        <h1>Run every lead source from one serious command center.</h1>
        <p>
          This is the SaaS layer your original LeadOS deserved: separate dashboards, webhook-ready lead intake, AI script
          generation, and a cleaner way to see what deserves attention right now.
        </p>
      </section>

      <section className="stats-grid">
        <div className="stat card">
          <strong>{dashboards.length}</strong>
          <span>Active workspaces</span>
        </div>
        <div className="stat card">
          <strong>{totalLeads}</strong>
          <span>Total leads across all boards</span>
        </div>
        <div className="stat card">
          <strong>{totalUnchecked}</strong>
          <span>WhatsApp checks still pending</span>
        </div>
      </section>

      <section className="workspace-grid">
        <div className="stack">
          <section className="card">
            <div className="section-head">
              <div>
                <div className="eyebrow">Dashboards</div>
                <h2>Your revenue boards</h2>
              </div>
              <span>Each board can map to a client, niche, or form source</span>
            </div>
            <section className="dashboard-grid">
              {dashboards.map((dashboard) => (
                <DashboardCard key={dashboard.id} dashboard={dashboard} />
              ))}
            </section>
          </section>
        </div>

        <aside className="stack">
          <section className="card">
            <div className="section-head">
              <div>
                <div className="eyebrow">Priority Stack</div>
                <h2>What matters next</h2>
              </div>
            </div>
            <div className="text-list">
              <div className="text-list-item">Check WhatsApp on the newest leads before outreach.</div>
              <div className="text-list-item">Push hot dashboards into AI-assisted follow-up mode.</div>
              <div className="text-list-item">Use separate form endpoints to keep inbound traffic clean.</div>
            </div>
          </section>

          <section className="card">
            <div className="section-head">
              <div>
                <div className="eyebrow">Why this build matters</div>
                <h2>Old LeadOS, upgraded</h2>
              </div>
            </div>
            <div className="text-list">
              <div className="text-list-item">Multi-dashboard routing instead of one browser-local board.</div>
              <div className="text-list-item">Webhook-ready form ingestion instead of manual juggling.</div>
              <div className="text-list-item">AI routes ready for message generation, summaries, and lead triage.</div>
            </div>
          </section>
        </aside>
      </section>

    </>
  );
}
