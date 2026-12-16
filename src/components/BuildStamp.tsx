/**
 * The build's short commit SHA, displayed inline in the header bar.
 *
 * It exists so a bug report from a tester names the build it came from without
 * overlapping stage content.
 */
export function BuildStamp() {
  return (
    <span
      data-testid="build-stamp"
      title={`Build ${__BUILD_SHA__}`}
      className="shrink-0 select-none font-mono text-[10px] text-slate-600"
    >
      {__BUILD_SHA__}
    </span>
  )
}
