import { IchikaRouter } from "./router";
import { IchikaContext } from "./context";
import { IchikaxBanner, matchRoute } from "./utils";
import { IchikaMiddleware } from "./middleware";
import { IchikaException } from "./exception";
import { IchikaLogger } from "../middleware/logger";
import { IchikaKey } from "./key";
import { IchikaValidator } from "./validator";

/**
 * The main application class for Ichika.
 * Uses composition — owns a IchikaRouter internally for route storage.
 *
 * Three methods only: `unlock()` to mount a resource, `use()` to add global
 * middleware, `listen()` to start the server. Routes are never defined here —
 * they live on IchikaKey.
 *
 * `unlock()` and `use()` return `this`, so calls can be chained.
 *
 * @example
 * new Ichika(3000)
 *     .unlock(new UserKey())
 *     .unlock(new PostKey())
 *     .use(new IchikaCors('*'))
 *     .listen();
 */
export class Ichika {
  private port;

  private middlewareChain: IchikaMiddleware[] = [];

  private router = new IchikaRouter();

  /**
   * Creates a new Ichika application.
   *
   * @param port - The port to listen on. Defaults to 3000.
   *
   * @example
   * const app = new Ichika(8080);
   */
  constructor(port?: number) {
    this.port = port ?? 3000;
    this.middlewareChain.push(new IchikaLogger());
  }

  /**
   * Registers a global middleware that runs on every route.
   * Order matters — middlewares execute in the order they are registered.
   *
   * @param middleware - An instance of a class extending IchikaMiddleware.
   * @returns The application instance, for chaining.
   * @throws IchikaException 500 if a IchikaValidator is passed — validators are route-level only.
   *
   * @example
   * app.use(new AuthGuard());
   * app.use(new RateLimiter());
   */
  use(middleware: IchikaMiddleware): this {
    if (middleware instanceof IchikaValidator) {
      throw new IchikaException(
        500,
        "Validators must be used on the route level!",
      ).toResponse();
    }
    this.middlewareChain.push(middleware);
    return this;
  }

  /**
   * Unlocks a resource into the application using a IchikaKey.
   * A key grants access to its routes, handlers, and scoped middlewares.
   *
   * @param key - An instance of a class extending IchikaKey.
   * @returns The application instance, for chaining.
   *
   * @example
   * app.unlock(new UserKey());
   * app.unlock(new PostKey());
   */
  unlock(key: IchikaKey): this {
    const tagged = key.router.map((route) => ({
      ...route,
      middlewares: key.middlewares,
    }));
    this.router.routes.push(...tagged);
    return this;
  }

  /**
   * Starts the server on the configured port.
   * Registers the Bun.serve fetch handler with route matching, middleware execution, and error handling.
   *
   * @example
   * app.listen();
   */
  listen(): void {
    Bun.serve({
      port: this.port,

      fetch: async (req: Request) => {
        try {
          for (const route of this.router.routes) {
             const url = new URL(req.url);

            if (route.method !== req.method) continue; //skip to next iteration

            const params = matchRoute(route.pattern, url.pathname);

            if (params === null) continue;

                        // Context created AFTER matching — params passed at birth
            const context = new IchikaContext(req, params);
            // check and loop throught the middleware
            // 1. the before loop
            for (const middleware of this.middlewareChain) {
              const early = await middleware.before(context);
              // check if that before returns a Response or not

              if (early instanceof Response) return early;
            }

            // 2. the scoped before
            if (route.middlewares) {
              for (const middleware of route.middlewares) {
                const early = await middleware.before(context);
                if (early instanceof Response) return early;
              }
            }

            // route level middleware
            if (route.routeMiddlewares) {
              for (const middleware of route.routeMiddlewares) {
                const early = await middleware.before(context);
                if (early instanceof Response) return early;
              }
            }

            // 3. Call the handler
            const response = await route.handler(context);

            // route level before
            if (route.routeMiddlewares) {
              for (let i = route.routeMiddlewares.length - 1; i >= 0; i--) {
                await route.routeMiddlewares[i]?.after(context, response);
              }
            }

            // 4. the scoped after
            if (route.middlewares) {
              for (let i = route.middlewares.length - 1; i >= 0; i--) {
                await route.middlewares[i]?.after(context, response);
              }
            }

            // 5. the after loop (reverse)
            for (let i = this.middlewareChain.length - 1; i >= 0; i--) {
              await this.middlewareChain[i]?.after(context, response);
            }

            return response;
          }

          return new IchikaException(404, "Route Not Found!").toResponse();
        } catch (e) {
          console.log("something went wrong!", e);
          if (e instanceof IchikaException) return e.toResponse();
          return new IchikaException(
            500,
            " Internal Server Error",
          ).toResponse();
        }
      },
    });

    IchikaxBanner(this.port);
  }
}
