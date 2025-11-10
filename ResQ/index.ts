import { registerRootComponent } from 'expo';

declare var global: any;
declare const ErrorUtils: any;

// Reforçar console.error para imprimir stack quando existir
try {
    const _origConsoleError = console.error.bind(console);
    console.error = (...args: any[]) => {
        try {
            _origConsoleError('[console.error]', ...args);
            const first = args[0];
            if (first && typeof first === 'object') {
                if ((first as any).stack) _origConsoleError('[console.error stack]', (first as any).stack);
                if ((first as any).reason) _origConsoleError('[console.error reason]', (first as any).reason);
            }
        } catch (e) { /* ignore */ }
    };
} catch (e) { /* ignore */ }

// Capturar unhandled promise rejections (se houver)
if (typeof (global as any).onunhandledrejection === 'undefined') {
    (global as any).onunhandledrejection = (event: any) => {
        try {
            console.error('Unhandled Promise Rejection:', event && event.reason ? event.reason : event);
            if (event && event.reason && event.reason.stack) console.error('Unhandled rejection stack:', event.reason.stack);
        } catch (e) { /* ignore */ }
    };
}

// Handler global para erros de inicialização
if (typeof ErrorUtils !== 'undefined' && ErrorUtils.setGlobalHandler) {
    const defaultHandler = ErrorUtils.getGlobalHandler && ErrorUtils.getGlobalHandler();
    ErrorUtils.setGlobalHandler((error: any, isFatal?: boolean) => {
        try {
            console.error('Global JS Error:', { message: error?.message, stack: error?.stack, isFatal });
        } catch (e) {
            // ignore
        }
        if (defaultHandler) defaultHandler(error, isFatal);
    });
}

// Importar o App dinamicamente dentro de um try/catch para capturar erros
// que ocorram durante a avaliação dos módulos (antes do registerRootComponent).
let AppModule: any;
try {
    // usar require para que possamos pegar erros de avaliação e logá-los
    AppModule = require('./App');
    if (!AppModule || !AppModule.default) {
        throw new Error('App module did not export a default component');
    }
} catch (err: any) {
    console.error('Failed to load ./App or its dependencies:', err && err.stack ? err.stack : err);
    // Re-throw para que o bundler/Expo também mostre o erro em vermelho
    throw err;
}

try {
    registerRootComponent(AppModule.default);
} catch (err: any) {
    console.error('registerRootComponent error:', err && err.stack ? err.stack : err);
    throw err;
}
