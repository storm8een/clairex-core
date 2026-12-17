import type { RouterEntry, IchikaHandler } from "./types";

/**
 * @internal
 * Route storage. Used internally by Ichika (for the matched route table) and by
 * IchikaKey (for per-resource registration).
 *
 * Not part of the public API — define routes with `this.routes()` inside a IchikaKey.
 */
export class IchikaRouter {
  protected _routes: RouterEntry[] = [];

  private register(method: string, path: string, handler: IchikaHandler): void {
    this._routes.push({ method, pattern: path, handler });
  }

  get(path: string, handler: IchikaHandler): void {
    this.register("GET", path, handler);
  }

  post(path: string, handler: IchikaHandler): void {
    this.register("POST", path, handler);
  }

  patch(path: string, handler: IchikaHandler): void {
    this.register("PATCH", path, handler);
  }

  put(path: string, handler: IchikaHandler): void {
    this.register("PUT", path, handler);
  }

  delete(path: string, handler: IchikaHandler): void {
    this.register("DELETE", path, handler);
  }

  /**
   * @internal
   * Exposes the flat array of registered routes.
   */
  get routes(): RouterEntry[] {
    return this._routes;
  }
}
