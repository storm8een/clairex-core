import { IchikaContext } from "./context";


/**
 * Abstract base class for creating middlewares.
 * Extend this class and override `before()` and/or `after()` to add custom logic.
 *
 * @example
 * class AuthGuard extends IchikaMiddleware {
 *     override before(c: IchikaContext) {
 *         if (!c.request.headers.get('authorization')) {
 *             return c.response.json({ error: 'Unauthorized' }, 401);
 *         }
 *     }
 * }
 */
export abstract class IchikaMiddleware {

    /**
   * Runs before the route handler. Return a Response to short-circuit (skip the handler).
   *
   * @param ctx - The request context.
   * @returns void to continue, or a Response to short-circuit.
   *
   * @example
   * override before(c: IchikaContext) {
   *     console.log(`${c.request.method} ${c.request.pathname}`);
   * }
   */
  before(ctx: IchikaContext): void | Response | Promise<void | Response> {}


  /**
   * Runs after the route handler in reverse order (onion model).
   *
   * @param ctx - The request context.
   * @param response - The response returned by the handler.
   * @returns The response (modified or unchanged).
   *
   * @example
   * override after(c: IchikaContext, response: Response): Response {
   *     console.log(`Response status: ${response.status}`);
   *     return response;
   * }
   */
  after(ctx: IchikaContext, response: Response): Response | Promise<Response> {
    return response;
  }
}
