// Módulo virtual resolvido pelo `alias` do wrangler.jsonc para o Worker gerado pelo adapter-cloudflare.
declare module 'sveltekit-worker' {
  const worker: {
    fetch(request: Request, env: unknown, ctx: unknown): Promise<Response>
  }
  export default worker
}

// Módulo do próprio Worker. Os tipos oficiais (@cloudflare/workers-types) redefinem globais do navegador, como
// `HTMLElement.append`, então só o que o site usa é declarado: os bindings, descritos por `ActivityEnv`.
declare module 'cloudflare:workers' {
  export const env: import('./lib/server/compose').ActivityEnv
}
