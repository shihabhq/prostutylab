import "katex/dist/katex.min.css";
import { RichHtml } from "./rich";

/** Same as RichHtml but pulls in KaTeX CSS; use only where questions or explanations are shown. */
export function MathRich(props: React.ComponentProps<typeof RichHtml>) {
  return <RichHtml {...props} />;
}
