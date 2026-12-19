export const matchRoute = (
  route: string,
  path: string,
): Record<string, string> | null => {
  const routeParts: string[] = route.split("/").filter(Boolean);
  const pathParts: string[] = path.split("/").filter(Boolean);

  if (routeParts.length !== pathParts.length) {
    return null;
  }

  const params: Record<string, string> = {};

  for (let i: number = 0; i < routeParts.length; i++) {
    const routePart: string | undefined = routeParts[i];
    const pathPart: string | undefined = pathParts[i];

    if (!routePart || !pathPart) return null;

    if (routePart.startsWith(":")) {
      params[routePart.slice(1)] = pathPart;
      continue;
    }

    if (routePart !== pathPart) {
      return null;
    }
  }

  return params;
};

export const IchikaBanner = (port: number): void => {
  const useColor: boolean = Boolean(process.stdout.isTTY) && !process.env.NO_COLOR;
  const esc = (code: string): string => (useColor ? `\x1b[${code}m` : "");

  // Palette sampled from the Ichika logo
  const bgWine: string = esc("48;2;118;38;50");   // deep burgundy backdrop
  const edge: string = esc("38;2;234;184;188");   // soft blush sticker edge
  const shadow: string = esc("38;2;217;104;128"); // sakura/rose extrusion
  const cream: string = esc("38;2;250;240;228");  // warm cream main fill
  const kana: string = esc("38;2;247;224;218");   // soft hiragana tint
  const meta: string = esc("38;2;244;216;214");   // footer text
  const bold: string = esc("1");
  const dim: string = esc("2");
  const reset: string = esc("0");

  // Terminal columns taken by a string: kana/CJK take two, everything else (blocks, box lines) one
  const isWide = (cp: number): boolean =>
    (cp >= 0x1100 && cp <= 0x115f) ||
    (cp >= 0x2e80 && cp <= 0xa4cf) ||
    (cp >= 0xac00 && cp <= 0xd7a3) ||
    (cp >= 0xf900 && cp <= 0xfaff) ||
    (cp >= 0xff00 && cp <= 0xff60);
  const cols = (text: string): number =>
    [...text].reduce((sum, ch) => sum + (isWide(ch.codePointAt(0) ?? 0) ? 2 : 1), 0);

  // "ICHIKA" in a shadowed block font: █ is the cream fill, box-drawing chars the rose extrusion
  const art: string[] = [
    "██╗ ██████╗██╗  ██╗██╗██╗  ██╗ █████╗ ",
    "██║██╔════╝██║  ██║██║██║ ██╔╝██╔══██╗",
    "██║██║     ███████║██║█████╔╝ ███████║",
    "██║██║     ██╔══██║██║██╔═██╗ ██╔══██║",
    "██║╚██████╗██║  ██║██║██║  ██╗██║  ██║",
    "╚═╝ ╚═════╝╚═╝  ╚═╝╚═╝╚═╝  ╚═╝╚═╝  ╚═╝",
  ];

  const paint = (line: string): string =>
    [...line].map((ch) => (ch === "█" ? `${cream}${ch}` : ch === " " ? ch : `${shadow}${ch}`)).join("");

  const inner: number = Math.max(...art.map((l) => cols(l))) + 8; // 4 spaces of margin each side

  // Centers already-colored content inside the frame, measured from its plain text
  const row = (colored: string, plain: string): string => {
    const free = inner - cols(plain);
    const left = Math.floor(free / 2);
    return `${bgWine}${edge}│${" ".repeat(left)}${colored}${bgWine}${" ".repeat(free - left)}${edge}│${reset}`;
  };

  const blank = row("", "");
  const kanaText = "い  ち  か";

  const lines: string[] = [
    "",
    `${bgWine}${edge}╭${"─".repeat(inner)}╮${reset}`,
    blank,
    row(`${bold}${kana}${kanaText}`, kanaText),
    blank,
    ...art.map((l) => row(paint(l), l)),
    blank,
    `${bgWine}${edge}╰${"─".repeat(inner)}╯${reset}`,
    `${meta} 🌸 Ichika Framework${reset}`,
    `${meta} 🌸 Running on port ${bold}${port}${reset}`,
    `${dim}${meta} 🌸 Class-based • Bun-native • Explicitly typed${reset}`,
    "",
  ];

  // Terminal too narrow for the frame: print a short plain banner instead
  if ((process.stdout.columns ?? 80) < inner + 2) {
    console.log(`\n🌸 Ichika - running on port ${port}\n`);
    return;
  }

  console.log(lines.join("\n"));
};

export const logIchikaException = (
  name: string,
  statusCode: number,
  content: string,
  hint?: string,
): void => {
  const red: string = "\x1b[38;2;220;50;50m";
  const yellow: string = "\x1b[38;2;220;180;50m";
  const dim: string = "\x1b[2m";
  const reset: string = "\x1b[0m";

  const width: number = 56;
  const header: string = `${name} [${statusCode}]`;
  const headerPad: string = header.padEnd(width - 2);
  const contentPad: string = content.padEnd(width - 2);

  let output: string = `
${red}   ╔${"═".repeat(width)}╗
   ║  ${headerPad}║
   ╠${"═".repeat(width)}╣
   ║  ${contentPad}║
   ║${" ".repeat(width)}║`;

  if (hint) {
    const hintPad: string = `Hint: ${hint}`.padEnd(width - 2);
    output += `
${yellow}   ║  ${hintPad}${red}║`;
  }

  output += `
   ╚${"═".repeat(width)}╝${reset}`;

  console.log(output);
};

export const colorMethod = (method: string): string => {
  const reset: string = "\x1b[0m";
  const bold: string = "\x1b[1m";

  const colors: Record<string, string> = {
    GET: "\x1b[38;2;80;200;120m", // green
    POST: "\x1b[38;2;60;140;230m", // blue
    PUT: "\x1b[38;2;220;180;50m", // yellow
    PATCH: "\x1b[38;2;180;130;220m", // purple
    DELETE: "\x1b[38;2;220;70;70m", // red
  };

  const color: string = colors[method] ?? "\x1b[37m";
  return `${bold}${color}${method}${reset}`;
};

// ─── JWT Utilities (zero external dependencies) ───────────────────────────────

/**
 * Base64url encodes a string or Uint8Array.
 */
export const base64urlEncode = (data: string | Uint8Array): string => {
  const str: string =
    typeof data === "string" ? btoa(data) : btoa(String.fromCharCode(...data));
  return str.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
};

/**
 * Base64url decodes a string to raw bytes.
 */
export const base64urlDecode = (str: string): Uint8Array => {
  const padded: string = str.replace(/-/g, "+").replace(/_/g, "/");
  const binary: string = atob(padded);
  const bytes: Uint8Array = new Uint8Array(binary.length);
  for (let i: number = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
};

/**
 * Creates the HMAC-SHA256 signing key from a secret string.
 */
export const createSigningKey = async (secret: string): Promise<CryptoKey> => {
  const encoder: TextEncoder = new TextEncoder();
  return await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
};
