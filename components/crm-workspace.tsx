"use client";

import { useEffect, useState } from "react";
import type { Dashboard, Lead, LeadStatus, ScriptTemplate, WhatsAppStatus } from "@/lib/types";

type CRMWorkspaceProps = {
  dashboard: Dashboard;
  initialLeads: Lead[];
  scripts: ScriptTemplate[];
};

const boardColumns: Array<{ key: LeadStatus; label: string; color: string }> = [
  { key: "Not Contacted", label: "Not Contacted", color: "#f4be49" },
  { key: "Contacted", label: "Contacted", color: "#68aefc" },
  { key: "Interested", label: "Interested", color: "#46d3a2" },
  { key: "Free Trial", label: "Free Trial", color: "#ad88ff" },
  { key: "Closed", label: "Closed", color: "#46d3a2" }
];

function getStageScripts(stage: ScriptTemplate["stage"], scripts: ScriptTemplate[]) {
  return scripts.filter((script) => script.stage === stage);
}

function fillTemplate(template: string, lead: Lead) {
  const firstName = lead.name.split(" ")[0] || "there";
  const replacements: Record<string, string> = {
    business: lead.name,
    firstName,
    name: lead.name,
    niche: lead.niche,
    city: lead.city || "your area"
  };

  return template.replace(/\{(\w+)\}/g, (_, token) => replacements[token] || "");
}

function getLeadScore(lead: Lead) {
  let score = 24;
  if (lead.phone) score += 15;
  if (lead.city) score += 8;
  if (lead.whatsappStatus === "yes") score += 22;
  if (lead.status === "Interested" || lead.status === "Free Trial") score += 18;
  if (lead.priority === "hot") score += 18;
  if (lead.priority === "warm") score += 10;
  if (lead.memory?.length) score += 8;
  return Math.min(score, 100);
}

function getNextAction(lead: Lead) {
  if (lead.whatsappStatus === "unknown") return "Check WhatsApp before anything else";
  if (lead.whatsappStatus === "no") return "Deprioritize or move to alternate outreach";
  if (lead.status === "Not Contacted") return "Send the first message now";
  if (lead.status === "Contacted") return "Follow up with a value drop";
  if (lead.status === "Interested") return "Send the offer and try to book";
  if (lead.status === "Free Trial") return "Deliver hard and convert";
  if (lead.status === "Closed") return "Keep the relationship warm";
  return "Revive with a softer angle";
}

export function CRMWorkspace({ dashboard, initialLeads, scripts }: CRMWorkspaceProps) {
  const [leads, setLeads] = useState<Lead[]>(initialLeads);
  const [selectedId, setSelectedId] = useState<string>(initialLeads[0]?.id ?? "");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<LeadStatus | "all">("all");
  const [whatsAppFilter, setWhatsAppFilter] = useState<WhatsAppStatus | "all">("all");
  const [showAddLead, setShowAddLead] = useState(false);
  const [newLead, setNewLead] = useState({
    name: "",
    niche: "",
    phone: "",
    city: "",
    address: "",
    source: "Manual Add"
  });

  useEffect(() => {
    if (!selectedId && leads[0]) {
      setSelectedId(leads[0].id);
    }
  }, [leads, selectedId]);

  const selectedLead = leads.find((lead) => lead.id === selectedId) ?? leads[0] ?? null;

  const visibleLeads = leads.filter((lead) => {
    const haystack = `${lead.name} ${lead.niche} ${lead.city} ${lead.phone}`.toLowerCase();
    const matchesSearch = !search || haystack.includes(search.toLowerCase());
    const matchesStatus = statusFilter === "all" || lead.status === statusFilter;
    const matchesWA = whatsAppFilter === "all" || lead.whatsappStatus === whatsAppFilter;
    return matchesSearch && matchesStatus && matchesWA;
  });

  const updateLead = (leadId: string, patch: Partial<Lead>) => {
    setLeads((current) =>
      current.map((lead) => (lead.id === leadId ? { ...lead, ...patch } : lead))
    );
  };

  const createLead = () => {
    if (!newLead.name.trim()) return;
    const lead: Lead = {
      id: `lead-${Date.now()}`,
      dashboardId: dashboard.id,
      name: newLead.name.trim(),
      niche: newLead.niche.trim() || "Other",
      phone: newLead.phone.trim(),
      address: newLead.address.trim(),
      city: newLead.city.trim(),
      status: "Not Contacted",
      priority: "warm",
      whatsappStatus: "unknown",
      notes: "",
      source: newLead.source,
      createdAt: new Date().toISOString(),
      memory: []
    };
    setLeads((current) => [lead, ...current]);
    setSelectedId(lead.id);
    setNewLead({ name: "", niche: "", phone: "", city: "", address: "", source: "Manual Add" });
    setShowAddLead(false);
  };

  const firstMessageScripts = selectedLead ? getStageScripts("first-message", scripts).map((script) => fillTemplate(script.body, selectedLead)) : [];
  const followUpScripts = selectedLead ? getStageScripts("follow-up", scripts).map((script) => fillTemplate(script.body, selectedLead)) : [];
  const reactivationScripts = selectedLead ? getStageScripts("reactivation", scripts).map((script) => fillTemplate(script.body, selectedLead)) : [];
  const closingScripts = selectedLead ? getStageScripts("closing", scripts).map((script) => fillTemplate(script.body, selectedLead)) : [];

  return (
    <div className="stack">
      <section className="card workspace-header">
        <div className="section-head">
          <div>
            <div className="eyebrow">Personal client acquisition dashboard</div>
            <h2>{dashboard.name}</h2>
            <p className="mini-copy">Use this as the daily operating system for your marketing agency: find leads, check WhatsApp, send scripts, follow up, and close.</p>
          </div>
          <div className="button-row">
            <button className="ghost-button primary" type="button" onClick={() => setShowAddLead((value) => !value)}>
              {showAddLead ? "Close add lead" : "Add lead"}
            </button>
          </div>
        </div>

        <div className="toolbar-grid">
          <input
            className="control-input"
            placeholder="Search name, niche, city, or phone"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <select
            className="control-input"
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value as LeadStatus | "all")}
          >
            <option value="all">All statuses</option>
            <option value="Not Contacted">Not Contacted</option>
            <option value="Contacted">Contacted</option>
            <option value="Interested">Interested</option>
            <option value="Free Trial">Free Trial</option>
            <option value="Closed">Closed</option>
            <option value="Not Interested">Not Interested</option>
          </select>
          <select
            className="control-input"
            value={whatsAppFilter}
            onChange={(event) => setWhatsAppFilter(event.target.value as WhatsAppStatus | "all")}
          >
            <option value="all">All WhatsApp states</option>
            <option value="unknown">Unknown</option>
            <option value="yes">Has WhatsApp</option>
            <option value="no">No WhatsApp</option>
          </select>
        </div>

        {showAddLead ? (
          <div className="add-lead-grid">
            <input className="control-input" placeholder="Business name" value={newLead.name} onChange={(event) => setNewLead((current) => ({ ...current, name: event.target.value }))} />
            <input className="control-input" placeholder="Category / niche" value={newLead.niche} onChange={(event) => setNewLead((current) => ({ ...current, niche: event.target.value }))} />
            <input className="control-input" placeholder="Phone" value={newLead.phone} onChange={(event) => setNewLead((current) => ({ ...current, phone: event.target.value }))} />
            <input className="control-input" placeholder="City" value={newLead.city} onChange={(event) => setNewLead((current) => ({ ...current, city: event.target.value }))} />
            <input className="control-input add-lead-wide" placeholder="Address" value={newLead.address} onChange={(event) => setNewLead((current) => ({ ...current, address: event.target.value }))} />
            <div className="button-row">
              <button className="ghost-button primary" type="button" onClick={createLead}>Create lead</button>
            </div>
          </div>
        ) : null}
      </section>

      <section className="workspace-grid">
        <div className="stack">
          <section className="card">
            <div className="section-head">
              <div>
                <div className="eyebrow">Workflow board</div>
                <h2>Old CRM flow inside the SaaS dashboard</h2>
              </div>
              <span>{visibleLeads.length} visible leads</span>
            </div>
            <div className="lead-board lead-board-wide">
              {boardColumns.map((column) => {
                const leadsForColumn = visibleLeads.filter((lead) => lead.status === column.key);
                return (
                  <section key={column.key} className="lead-column">
                    <div className="lead-column-header">
                      <div className="lead-column-title">
                        <span className="lead-column-dot" style={{ background: column.color }} />
                        {column.label}
                      </div>
                      <span>{leadsForColumn.length}</span>
                    </div>

                    {leadsForColumn.length === 0 ? (
                      <div className="empty-state">
                        <div className="mini-copy">No leads here yet.</div>
                      </div>
                    ) : (
                      leadsForColumn.map((lead) => {
                        const score = getLeadScore(lead);
                        return (
                          <article
                            key={lead.id}
                            className={`lead-card selectable-card ${selectedLead?.id === lead.id ? "selected-card" : ""}`}
                            onClick={() => setSelectedId(lead.id)}
                          >
                            <div className="lead-card-top">
                              <div>
                                <h3>{lead.name}</h3>
                                <div className="lead-card-sub">{lead.niche}{lead.city ? ` · ${lead.city}` : ""}</div>
                              </div>
                              <span className={`pill ${lead.priority === "hot" ? "danger" : lead.priority === "warm" ? "accent" : "muted"}`}>{lead.priority}</span>
                            </div>

                            <div className="wa-row">
                              <span className={`wa-status ${lead.whatsappStatus === "yes" ? "wa-yes" : lead.whatsappStatus === "no" ? "wa-no" : "wa-unknown"}`}>
                                {lead.whatsappStatus === "yes" ? "Has WhatsApp" : lead.whatsappStatus === "no" ? "No WhatsApp" : "WhatsApp unknown"}
                              </span>
                              <span className="lead-score">Score {score}/100</span>
                            </div>

                            <div className="score-bar">
                              <span style={{ width: `${score}%` }} />
                            </div>

                            <div className="lead-card-sub">{getNextAction(lead)}</div>

                            <div className="button-row">
                              <button className="tiny-button" type="button" onClick={(event) => { event.stopPropagation(); updateLead(lead.id, { whatsappStatus: "yes" }); }}>Has WA</button>
                              <button className="tiny-button" type="button" onClick={(event) => { event.stopPropagation(); updateLead(lead.id, { whatsappStatus: "no" }); }}>No WA</button>
                              <button className="tiny-button" type="button" onClick={(event) => { event.stopPropagation(); updateLead(lead.id, { status: "Contacted", lastContact: new Date().toISOString().slice(0, 10) }); }}>Contacted</button>
                            </div>
                          </article>
                        );
                      })
                    )}
                  </section>
                );
              })}
            </div>
          </section>
        </div>

        <aside className="stack">
          {selectedLead ? (
            <>
              <section className="card detail-panel">
                <div className="section-head">
                  <div>
                    <div className="eyebrow">Selected lead</div>
                    <h2>{selectedLead.name}</h2>
                  </div>
                  <span>{selectedLead.source}</span>
                </div>

                <div className="mini-grid">
                  <div className="mini-card">
                    <strong>Category</strong>
                    <p>{selectedLead.niche}</p>
                  </div>
                  <div className="mini-card">
                    <strong>City</strong>
                    <p>{selectedLead.city || "-"}</p>
                  </div>
                  <div className="mini-card">
                    <strong>Phone</strong>
                    <p>{selectedLead.phone || "-"}</p>
                  </div>
                  <div className="mini-card">
                    <strong>Follow-up</strong>
                    <p>{selectedLead.followupDate || "Not set"}</p>
                  </div>
                </div>

                <div className="button-row">
                  <button className="ghost-button primary" type="button" onClick={() => updateLead(selectedLead.id, { whatsappStatus: "yes" })}>Mark Has WhatsApp</button>
                  <button className="ghost-button red" type="button" onClick={() => updateLead(selectedLead.id, { whatsappStatus: "no" })}>Mark No WhatsApp</button>
                  <button className="ghost-button blue" type="button" onClick={() => updateLead(selectedLead.id, { status: "Interested" })}>Move to Interested</button>
                </div>

                <div className="text-list">
                  <div className="text-list-item">
                    <strong>Next move</strong>
                    <div className="mini-copy">{getNextAction(selectedLead)}</div>
                  </div>
                  <div className="text-list-item">
                    <strong>Address</strong>
                    <div className="mini-copy">{selectedLead.address || "No address on file"}</div>
                  </div>
                </div>
              </section>

              <section className="card">
                <div className="section-head">
                  <div>
                    <div className="eyebrow">Notes and memory</div>
                    <h2>Personalization memory</h2>
                  </div>
                </div>
                <textarea
                  className="notes-box"
                  value={selectedLead.notes}
                  onChange={(event) => updateLead(selectedLead.id, { notes: event.target.value })}
                />
                <div className="text-list">
                  {(selectedLead.memory?.length ? selectedLead.memory : ["No memory saved yet. Add owner names, angle ideas, or client hooks once wired to backend."]).map((item, index) => (
                    <div key={`${selectedLead.id}-memory-${index}`} className="text-list-item">{item}</div>
                  ))}
                </div>
              </section>
            </>
          ) : null}
        </aside>
      </section>

      {selectedLead ? (
        <section className="stack">
          <section className="card">
            <div className="section-head">
              <div>
                <div className="eyebrow">Script engine</div>
                <h2>First-message and follow-up stack</h2>
              </div>
              <span>{selectedLead.name}</span>
            </div>
            <div className="script-grid">
              {firstMessageScripts.map((text, index) => (
                <article key={`first-${index}`} className="script-card">
                  <div className="card-chip">first message</div>
                  <h3>Opening angle {index + 1}</h3>
                  <div className="script-body">{text}</div>
                </article>
              ))}
              {followUpScripts.map((text, index) => (
                <article key={`follow-${index}`} className="script-card">
                  <div className="card-chip">follow up</div>
                  <h3>Follow-up angle {index + 1}</h3>
                  <div className="script-body">{text}</div>
                </article>
              ))}
              {reactivationScripts.map((text, index) => (
                <article key={`reactivation-${index}`} className="script-card">
                  <div className="card-chip">reactivation</div>
                  <h3>Reactivation angle {index + 1}</h3>
                  <div className="script-body">{text}</div>
                </article>
              ))}
              {closingScripts.map((text, index) => (
                <article key={`closing-${index}`} className="script-card">
                  <div className="card-chip">closing</div>
                  <h3>Closing angle {index + 1}</h3>
                  <div className="script-body">{text}</div>
                </article>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="section-head">
              <div>
                <div className="eyebrow">Offer and numbers</div>
                <h2>Simple closer surface</h2>
              </div>
            </div>
            <div className="mini-grid">
              <div className="mini-card">
                <strong>Projected deal</strong>
                <p>${selectedLead.dealValue ?? 0}</p>
              </div>
              <div className="mini-card">
                <strong>Monthly retainer</strong>
                <p>${selectedLead.retainer ?? 0}</p>
              </div>
            </div>
            <div className="text-list">
              <div className="text-list-item">
                Offer angle: pitch a short free trial, show one or two niche-specific content wins, and make the next step a quick call or audit.
              </div>
            </div>
          </section>
        </section>
      ) : null}
    </div>
  );
}
