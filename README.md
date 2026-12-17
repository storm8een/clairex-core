<div align="center">
  <a href="https://ichikajs.vercel.app/">
    <img src="https://ichikajs.vercel.app/images/ichika.png" width="500" alt="Ichika"/>
  </a>
</div>

<p align="center">
  <a href="https://www.npmjs.com/package/ichika"><img src="https://img.shields.io/npm/v/ichika" alt="npm"/></a>
  <img src="https://img.shields.io/badge/runtime-Bun-000000" alt="Bun"/>
  <img src="https://img.shields.io/badge/third--party%20deps-0-brightgreen" alt="Dependencies"/>
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License"/></a>
  <a href="https://ichikajs.vercel.app/"><img src="https://img.shields.io/badge/docs-Ichika--docs-722f37" alt="Docs"/></a>
</p>

<hr />



Ichika (One folwer 🌸 in Japanese) is a class-based, explicitly-typed web framework for Bun. One class per resource, validation built in, three-level middleware and zero third-party runtime dependencies.

```ts
import { Ichika } from "ichika";

new Ichika().listen();
```
## Why Ichika

Most Bun frameworks give you a function-based router and leave the structure to you. NestJS gives you structure, but through decorators, modules and a DI container. Ichika takes the structure and drops the decorators: **one class per resource, plain TypeScript, nothing to configure.**

- **One class owns a resource.** A `IchikaKey` holds the prefix, routes, handlers and scoped middleware. `unlock()` mounts all of it; routes are never defined on the app.
- **No decorators, no schema library.** Validation is a class with a `rules()` method, written once per resource. The HTTP method decides how strict it is: `POST`/`PUT` need every field, `PATCH` treats them as optional but still checks types and bounds.
- **Explicit by design.** `override` and explicit return types are enforced, so you always know when you're replacing framework behaviour.

The same endpoint, `POST /users` with a validated body:

**Ichika**

```ts
export class userValidator extends IchikaValidator {
  override rules(): ValidationSchema {
    return {
      name: { type: "string", required: true, min: 3, max: 50 },
      age: { type: "number", required: true, min: 18 },
    };
  }
}

export class userKey extends IchikaKey {
  constructor() {
    super("/users");
  }

  protected register(): void {
    this.routes("post", "/", this.createUser, [new userValidator()]);
  }

  private createUser(c: IchikaContext): Response {
    return c.response.json(c.valid<User>(), 201);
  }
}

new Ichika(3000).unlock(new userKey()).listen();
```

<details>
<summary>Hono, Elysia and NestJS versions</summary>

**Hono** (with `@hono/zod-validator` and `zod`)

```ts
const app = new Hono();

app.post(
  "/users",
  zValidator("json", z.object({
    name: z.string().min(3).max(50),
    age: z.number().min(18),
  })),
  (c) => c.json(c.req.valid("json"), 201),
);
```

**Elysia** (built-in validation with TypeBox)

```ts
new Elysia()
  .post("/users", ({ body }) => body, {
    body: t.Object({
      name: t.String({ minLength: 3, maxLength: 50 }),
      age: t.Number({ minimum: 18 }),
    }),
  })
  .listen(3000);
```

**NestJS** (with `class-validator`, `class-transformer` and a `ValidationPipe`)

```ts
class CreateUserDto {
  @IsString() @Length(3, 50) name: string;
  @IsInt() @Min(18) age: number;
}

@Controller("users")
export class UsersController {
  @Post()
  create(@Body() dto: CreateUserDto) {
    return dto;
  }
}
```

</details>

**When to pick something else.** Hono if you need to run on several runtimes or at the edge. Elysia if you want end-to-end type inference and a client generated from your routes. Ichika is for people who want NestJS-style structure on Bun without decorators or a DI container.

## Features

- **OOP First** Everything is a class you instantiate, extend, and override. No decorators, no config objects, no magic strings. `override` is enforced, so you always know when you're replacing framework behaviour.

- **Built-in Validation** One `IchikaValidator` per resource, not one per action. No Zod, no Yup, no Joi. Enforcement adapts to the method: `POST` and `PUT` require every field, `PATCH` treats them as optional while still checking types and bounds, and `immutable` fields are rejected on update.

- **IchikaKey (5 in 1)** Controller, router group, module, middleware scope, and plugin in a single class. A key owns its prefix, routes, handlers, and scoped middleware; `unlock()` mounts all of it at once. Routes are never defined on the app.

- **`.cx` files** An optional file extension: TypeScript with two extra rules enforced when the file loads. It must export a class, and methods declared with `private`, `public`, `protected`, or `override` must declare an explicit return type. Break either and the process stops before the server starts, a violation is an error, not a warning.

## Quick Start

```bash
  bun create Ichika my-app && cd my-app && bun install && bun dev
```

## Documentation

Full documentation: [Ichika-docs.vercel.app](https://Ichika-docs.vercel.app/)

## Configuration

`bunfig.toml` required if you use `.cx` files:

```toml
# root
preload = ["@Ichika/core/plugin"]
```

Without this, Bun parses `.cx` files with no loader and their exports come back empty. You get `Export named 'userKey' not found`, which doesn't hint at the cause. Plain `.ts` files need no configuration.

`tsconfig.json` Ichika expects strict, explicit typing:

```json
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "noImplicitOverride": true,
    "verbatimModuleSyntax": true,
    "types": ["bun"]
  }
}
```

`noImplicitOverride` matters. Ichika relies on `override` being explicit when you extend its classes.

Imports of `.cx` files must include the extension: `./keys/user.key.cx`.

## Editor Support (Optional)

Ichika ships a **VS Code extension** that teaches the editor about `.cx`
files, it resolves `.cx` imports and gives them full TypeScript language
support (autocomplete, go-to-definition, inline errors).

This is optional. `.cx` files run correctly without it; only the editing
experience changes.

The extension is bundled in this repo as a `.vsix`. From a clone of
`Ichika-core`:

```bash
code --install-extension packages/vscode-extension/Ichika-vscode-0.1.0.vsix
```
If the code command isn't on your PATH, install it through the VS Code UI instead: Extensions → ⋯ → Install from VSIX… and select the file above.

Then reload VS Code.

## Attribution

Ichika has **zero third-party runtime dependencies**.

| | |
|---|---|
| [Bun](https://bun.sh) | runtime: `Bun.serve` and `Bun.plugin` |
| `@Ichika/rules` | first-party, installed with the framework (the rules enforced on `.cx` files) |
| `typescript` | peer dependency, used by the `.cx` loader |
| `@types/bun` | development only |

The documentation site is built with Nuxt, Nuxt Content, Nuxt UI, and Tailwind CSS.

## License

[MIT](LICENSE) © 2026 - present, Storm 18

## Author

[Storm 18](https://github.com/storm8een)
