import type ts from 'typescript/lib/tsserverlibrary';
import { ichikaDiagnostics } from './diagnostics';

const ICHIKA_FILE = /\.(key|validator|middleware)\.ts$/;

function init(modules: { typescript: typeof ts }): ts.server.PluginModule {
    const tsModule = modules.typescript;

    function create(info: ts.server.PluginCreateInfo) {
        // Copy every method of the original language service onto a new object,
        // so we can override just the ones we want to change
        const proxy = Object.create(null) as ts.LanguageService;
        for (const key of Object.keys(info.languageService) as Array<keyof ts.LanguageService>) {
            const original = info.languageService[key];
            (proxy as any)[key] = (...args: unknown[]) => (original as any).apply(info.languageService, args);
        }

        // Add Ichika diagnostics on top of the normal TypeScript ones
        proxy.getSemanticDiagnostics = (fileName) => {
            const prior = info.languageService.getSemanticDiagnostics(fileName);
            if (!ICHIKA_FILE.test(fileName)) return prior;

            const program = info.languageService.getProgram();
            const sf = program?.getSourceFile(fileName);
            return sf ? [...prior, ...ichikaDiagnostics(tsModule, sf)] : prior;
        };

        return proxy;
    }

    return { create };
}

export = init;