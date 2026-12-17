import type { IchikaContext } from "../../src/core/context";
import { IchikaMiddleware } from "../../src/core/middleware";

export class global extends IchikaMiddleware {
    override before(c: IchikaContext): void {
        console.log('Global Middleware');
    }
}