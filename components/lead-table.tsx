import type { Lead } from "@/lib/types";

const columnDefs = [
  { key: "Not Contacted", label: "Not Contacted", color: "#f4be49" },
  { key: "Contacted", label: "Contacted", color: "#68aefc" },
  { key: "Interested", label: "Interested", color: "#46d3a2" }
] as const;

function getLeadScore(lead: Lead) {
  let score = 28;
  if (lead.phone) score += 18;
  if (lead.city) score += 10;
  if (lead.whatsappStatus === "yes") score += 22;
  if (lead.status === "Interested" || lead.status === "Free Trial") score += 18;
  if (lead.priority === "hot") score += 18;
  if (lead.priority === "warm") score += 10;
  return Math.min(score, 100);
}

function getStatusClass(status: Lead["status"]) {
  if (status === "Contacted") return "status-contacted";
  if (status === "Interested") return "status-interested";
  if (status === "Free Trial") return "status-trial";
  if (status === "Closed") return "status-closed";
  if (status === "Not Interested") return "status-lost";
  return "status-new";
}

function getLeadAction(lead: Lead) {
  if (lead.whatsappStatus === "unknown") return "Check WhatsApp first";
  if (lead.status === "Not Contacted") return "Send first message";
  if (lead.status === "Contacted") return "Follow up within 24h";
  if (lead.status === "Interested" || lead.status === "Free Trial") return "Send offer and close";
  if (lead.status === "Closed") return "Ask for referral";
  return "Re-engage with a softer angle";
}

export function LeadTable({ leads }: { leads: Lead[] }) {
  const total = leads.length;
  const whatsappReady = leads.filter((lead) => lead.whatsappStatus === "yes").length;
  const unchecked = leads.filter((lead) => lead.whatsappStatus === "unknown").length;
  const hot = leads.filter((lead) => lead.priority === "hot").length;
  const recent = [...leads]
    .sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))
    .slice(0, 3);

  return (
    <div className="stack">
      <div className="mini-grid">
        <div className="mini-card">
          <div className="eyebrow">Pipeline Health</div>
          <h3>{total} active leads</h3>
          <p className="mini-copy">The board keeps the old LeadOS flow: WhatsApp first, then outreach, follow-up, and close.</p>
        </div>
        <div className="mini-card">
          <div className="eyebrow">WhatsApp Queue</div>
          <h3>{unchecked} unchecked</h3>
          <p className="mini-copy">{whatsappReady} leads are already confirmed for WhatsApp-first outreach.</p>
        </div>
        <div className="mini-card">
          <div className="eyebrow">Closer Watch</div>
          <h3>{hot} hot leads</h3>
          <p className="mini-copy">Prioritize hot leads with confirmed WhatsApp for the fastest wins.</p>
        </div>
        <div className="mini-card">
          <div className="eyebrow">Latest Added</div>
          <h3>{recent[0]?.name ?? "No leads yet"}</h3>
          <p className="mini-copy">{recent[0]?.city ?? "Import or push a lead source to get started."}</p>
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <div className="eyebrow">Workflow Modes</div>
            <h2>Work the board the same way you did in the old app</h2>
          </div>
          <span>{total} leads across the core stages</span>
        </div>
        <div className="workflow-grid">
          <article className="workflow-card">
            <strong>WhatsApp Check Mode</strong>
            <h3>Start with the unknowns</h3>
            <p>Check every fresh lead for WhatsApp before spending time on the rest of the funnel.</p>
            <div className="button-row">
              <span className="ghost-button primary">{unchecked} pending</span>
            </div>
          </article>
          <article className="workflow-card">
            <strong>Outreach Mode</strong>
            <h3>Hit the ready leads fast</h3>
            <p>Use the confirmed WhatsApp leads in the first column for fast first-message volume.</p>
            <div className="button-row">
              <span className="ghost-button blue">{leads.filter((lead) => lead.status === "Not Contacted").length} to message</span>
            </div>
          </article>
          <article className="workflow-card">
            <strong>Closing Mode</strong>
            <h3>Focus on the money now</h3>
            <p>Interested and trial-stage leads stay visible so you can send offers and close quickly.</p>
            <div className="button-row">
              <span className="ghost-button purple">{leads.filter((lead) => lead.status === "Interested" || lead.status === "Free Trial").length} closeable</span>
            </div>
          </article>
        </div>
      </div>

      <div className="card">
        <div className="section-head">
          <div>
            <div className="eyebrow">Pipeline Board</div>
            <h2>LeadOS-style working board</h2>
          </div>
          <span>Cards show WhatsApp status, score, next step, and source</span>
        </div>
        <div className="lead-board">
          {columnDefs.map((column) => {
            const statusLeads = leads.filter((lead) =>
              column.key === "Interested"
                ? lead.status === "Interested" || lead.status === "Free Trial"
                : lead.status === column.key
            );

            return (
              <section key={column.key} className="lead-column">
                <div className="lead-column-header">
                  <div className="lead-column-title">
                    <span className="lead-column-dot" style={{ background: column.color }} />
                    {column.label}
                  </div>
                  <span>{statusLeads.length}</span>
                </div>

                {statusLeads.length === 0 ? (
                  <div className="empty-state">
                    <div className="mini-copy">No leads in this stage yet.</div>
                  </div>
                ) : (
                  statusLeads.map((lead) => {
                    const score = getLeadScore(lead);
                    return (
                      <article key={lead.id} className="lead-card">
                        <div className="lead-card-top">
                          <div>
                            <h3>{lead.name}</h3>
                            <div className="lead-card-sub">{lead.niche}{lead.city ? ` · ${lead.city}` : ""}</div>
                          </div>
                          <span className={`pill ${getStatusClass(lead.status)}`}>{lead.priority}</span>
                        </div>

                        <div className="wa-row">
                          <span className={`wa-status ${lead.whatsappStatus === "yes" ? "wa-yes" : lead.whatsappStatus === "no" ? "wa-no" : "wa-unknown"}`}>
                            {lead.whatsappStatus === "yes"
                              ? "Has WhatsApp"
                              : lead.whatsappStatus === "no"
                                ? "No WhatsApp"
                                : "WhatsApp Unknown"}
                          </span>
                          <span className="lead-score">Score {score}/100</span>
                        </div>

                        <div className="score-bar">
                          <span style={{ width: `${score}%` }} />
                        </div>

                        <div className="lead-card-sub">{getLeadAction(lead)}</div>

                        <div className="lead-meta">
                          <div>
                            <strong>{lead.phone || "-"}</strong>
                            <span>Phone</span>
                          </div>
                          <div>
                            <strong>{lead.source}</strong>
                            <span>Source</span>
                          </div>
                        </div>

                        <div className="button-row">
                          <span className="tiny-button">Scripts</span>
                          <span className="tiny-button">Offer</span>
                          <span className="tiny-button">Checklist</span>
                          <span className="tiny-button">Notes</span>
                        </div>
                      </article>
                    );
                  })
                )}
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}
