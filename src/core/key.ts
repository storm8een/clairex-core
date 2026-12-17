import { IchikaRouter } from "./router";
import type { RouterEntry, IchikaHandler } from "./types";
import { IchikaMiddleware } from "./middleware";
import { IchikaValidator } from "./validator";
import { IchikaException } from "./exception";

/**
 * Abstract base class for defining a self-contained unit of routes, handlers, and middleware.
 * Extend this class to create a key for each resource in your API.
 *
 * @example
 * export class UserKey extends IchikaKey {
 *     constructor() {
 *         super('/users', [new AuthGuard()]);
 *     }
 *
 *     register() {
 *         this.routes('get', '/', this.getUsers);
 *         this.routes('post', '/', this.createUser, [new UserValidator()]);
 *     }
 * }
 */
export abstract class IchikaKey {
  protected _router = new IchikaRouter();
  protected prefix: string;

  // each Key has its own middleware chain
  private _middlewareChain?: IchikaMiddleware[] = [];

  /**
   * Creates a key for one resource. Call via `super()` from your subclass.
   * `register()` is invoked automatically once the prefix is set, so routes
   * exist the moment the key is instantiated.
   *
   * @param prefix - Path prefix applied to every route on this key (e.g. `/users`).
   * @param middlewares - Optional middlewares scoped to all routes on this key.
   * @throws IchikaException 500 if a IchikaValidator is passed — validators are route-level only.
   *
   * @example
   * constructor() {
   *     super('/users', [new AuthGuard()]);
   * }
   */
  constructor(prefix: string, middlewares: IchikaMiddleware[] = []) {
    for (const mw of middlewares) {
          if (mw instanceof IchikaValidator) {
            throw new IchikaException(500, 'Validators must be used on the route level only!');
          }
    }
    this._middlewareChain = middlewares;
    this.prefix = prefix;
    this.register(); // have to call the register method after we have the prefix
  }

  /**
   * Define your routes and handlers here.
   * Called automatically in the constructor after the prefix is set.
   *
   * @abstract
   * @example
   * register() {
   *     this.routes('get', '/', this.getAll);
   *     this.routes('post', '/', this.create, [new MyValidator()]);
   * }
   */
  protected abstract register(): void;

  /**
   * Registers a route on this key with an optional array of route-level middlewares.
   *
   * @param method - The HTTP method (get, post, put, patch, delete).
   * @param path - The route path, appended to the key's prefix.
   * @param handler - The handler method for this route.
   * @param middleware - Optional array of middlewares scoped to this route only.
   *
   * @example
   * this.routes('get', '/:id', this.getById);
   * this.routes('post', '/', this.create, [new UserValidator()]);
   */
  protected routes(
    method: "get" | "post" | "put" | "patch" | "delete",
    path: string,
    handler: IchikaHandler,
    middleware?: IchikaMiddleware[],
  ): void {
    this._router.routes.push({
      method: method.toUpperCase(),
      pattern: `${this.prefix}${path}`,
      handler: handler.bind(this),
      routeMiddlewares: middleware,
    });
  }

  /**
   * @internal
   * Exposes this key's registered routes. Read by `IchikaX.unlock()` when mounting.
   */
  get router(): RouterEntry[] {
    return this._router.routes;
  }

  /**
   * @internal
   * Exposes this key's scoped middleware chain. Read by `IchikaX.unlock()` when mounting.
   */
  get middlewares(): IchikaMiddleware[] | undefined {
    return this._middlewareChain;
  }
}
