import type { ScriptTemplate } from "@/lib/types";

const stageLabels: Record<ScriptTemplate["stage"], string> = {
  "first-message": "First messages",
  "follow-up": "Follow-ups",
  reactivation: "Reactivation",
  closing: "Closing"
};

export function ScriptLibrary({ scripts }: { scripts: ScriptTemplate[] }) {
  const grouped = scripts.reduce<Record<ScriptTemplate["stage"], ScriptTemplate[]>>(
    (acc, script) => {
      acc[script.stage].push(script);
      return acc;
    },
    {
      "first-message": [],
      "follow-up": [],
      reactivation: [],
      closing: []
    }
  );

  return (
    <div className="stack">
      {Object.entries(grouped).map(([stage, items]) => (
        <section key={stage} className="script-stage card">
          <div className="script-stage-header">
            <div>
              <div className="eyebrow">Script stage</div>
              <div className="script-stage-title">{stageLabels[stage as ScriptTemplate["stage"]]}</div>
            </div>
            <span>{items.length} templates</span>
          </div>

          <div className="script-grid">
            {items.map((script) => (
              <article key={script.id} className="script-card">
                <div className="card-chip">{script.stage.replace("-", " ")}</div>
                <h3>{script.title}</h3>
                <div className="script-body">{script.body}</div>
                <div className="button-row">
                  <span className="tiny-button">Copy</span>
                  <span className="tiny-button">A/B Test</span>
                  <span className="tiny-button">Use in AI</span>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
