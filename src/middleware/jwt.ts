import type { IchikaContext } from "../core/context";
import { IchikaException } from "../core/exception";
import { IchikaMiddleware } from "../core/middleware";
import { IchikaUtil } from "../utils/util";

/**
 * Built-in JWT authentication middleware.
 * Verifies Bearer tokens from the Authorization header using HMAC-SHA256.
 * Stores the decoded payload on context — access via c.auth<T>().
 *
 * @example
 * // Attach to protected routes:
 * super('/users', [new IchikaJWT(process.env.JWT_SECRET)]);
 *
 * // Access payload in handler:
 * const user = c.auth<{ userId: number, role: string }>();
 */
export class IchikaJWT extends IchikaMiddleware {
  private _secret: string;

  /**
   * Creates a IchikaJWT middleware instance.
   *
   * @param secret - The secret key used to verify token signatures.
   *
   * @example
   * new IchikaJWT('my-secret-key');
   * new IchikaJWT(process.env.JWT_SECRET);
   */
  constructor(secret: string) {
    super();
    this._secret = secret;
  }

  override async before(c: IchikaContext): Promise<void | Response> {
    const authHeader = c.request.headers.get("authorization");

    // 1. Check if the header exists
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return new IchikaException(401, "Missing or invalid token!").toResponse();
    }

    // 2. Extract token
    const token = authHeader.split(" ")[1] as string;

    // 3. Verify token
    try {
      const payload = await IchikaUtil.verifyToken(token, this._secret);
      c.setAuth = payload;
    } catch {
      return new IchikaException(401, "Invalid or Expired token").toResponse();
    }
  }
}
