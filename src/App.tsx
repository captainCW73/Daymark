import { InterceptorSurface, NewTabSurface, OptionsSurface, PopupSurface, PreviewBoard } from "./components/Surfaces";
import { useDaymark } from "./useDaymark";

type Surface = "popup" | "newtab" | "preview" | "options" | "interceptor";

export function App({ forcedSurface }: { forcedSurface?: Surface }) {
  const surface = forcedSurface ?? (document.documentElement.dataset.surface as Surface | undefined) ?? "newtab";
  const demo = surface === "preview" || new URLSearchParams(location.search).has("demo");
  const demoNow = demo ? new Date(2026, 6, 28, 15, 45, 23) : undefined;
  const model = useDaymark(demo, demoNow);
  if (!model.ready) return null;
  const data = {
    now: model.now,
    settings: model.settings,
    commitments: model.commitments,
    focus: model.focus,
    day: model.day,
    paused: model.paused,
    pauseRemainingMs: model.pauseRemainingMs,
    toggleCommitment: model.toggleCommitment,
    updateCommitment: model.updateCommitment,
    addCommitment: model.addCommitment,
    deleteCommitment: model.deleteCommitment,
    setPaused: model.setPaused,
  };

  if (surface === "popup") return <PopupSurface data={data} />;
  if (surface === "preview") return <PreviewBoard data={data} />;
  if (surface === "options") return <OptionsSurface settings={model.settings} siteRules={model.siteRules} onChange={model.updateSettings} onRuleChange={model.updateSiteRule} />;
  if (surface === "interceptor") return <InterceptorSurface data={data} />;
  return <NewTabSurface data={data} />;
}
