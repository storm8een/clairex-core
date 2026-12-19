import type * as ts from "typescript/lib/tsserverlibrary";
import { check } from "@ichikajs/rules";

export function ichikaDiagnostics(tsModule: typeof ts, sf: ts.SourceFile): ts.Diagnostic[] {
  return check(tsModule, sf).map((v) => ({
    file: sf,
    start: v.start,
    length: v.length,
    messageText: `Ichika: ${v.message}`,
    category:
      v.severity === "warning"
        ? tsModule.DiagnosticCategory.Warning
        : tsModule.DiagnosticCategory.Error,
    code: 90001,
    source: "ichika",
  }));
}