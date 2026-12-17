import type { IchikaContext } from "../../src/core/context";
import { IchikaMiddleware } from "../../src/core/middleware";

export class middle extends IchikaMiddleware {
    override before(c: IchikaContext): void {
        console.log('Middle Middleware');
    }
}