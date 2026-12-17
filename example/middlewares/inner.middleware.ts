import type { IchikaContext } from "../../src/core/context";
import { IchikaMiddleware } from "../../src/core/middleware";

export class inner extends IchikaMiddleware {
    override before(c: IchikaContext):void {
        console.log('Inner Middleware');
    }
}