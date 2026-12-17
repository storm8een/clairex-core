import { logIchikaException } from './utils';

/**
 * Base exception class for Ichika.
 * Extend this to create custom typed exceptions.
 * Use `throw new IchikaException(...)` to bubble to the global catch, or `.toResponse()` to return inline.
 *
 * @example
 * // Throw (bubbles to Ichika catch block):
 * throw new IchikaException(404, 'User not found');
 *
 * // Return inline (handler stays in control):
 * return new IchikaException(400, 'Invalid input').toResponse();
 */
export class IchikaException extends Error {
    private _statusCode: number;
    private _content: string;
    private _metadata?: Record<string, string>;

    /**
     * Creates a typed exception.
     *
     * @param statusCode - The HTTP status code to respond with.
     * @param content - The error message, sent to the client and used as the Error message.
     * @param metadata - Optional extra detail (validation errors, debug info).
     *
     * @example
     * throw new IchikaException(404, 'User not found');
     * throw new IchikaException(400, 'Invalid input', { field: 'email' });
     */
    constructor (statusCode: number, content: string, metadata?: Record<string, string>) {
        super(content);
        this._statusCode = statusCode;
        this._content = content;
        this.name = 'IchikaException';
        this._metadata = metadata;
    }

    /**
     * Returns the HTTP status code carried by this exception.
     *
     * @returns The status code.
     */
    get statusCode(): number {
        return this._statusCode;
    }

    /**
     * Returns the error message carried by this exception.
     *
     * @returns The error content.
     */
    get content(): string {
        return this._content;
    }

    /**
     * Returns the optional metadata attached to this exception.
     *
     * @returns The metadata, or undefined if none was provided.
     */
    get metadata(): Record<string, string> | undefined {
        return this._metadata;
    }

    /**
     * Converts the exception into a structured JSON Response.
     * Logs the error to the console in a styled format.
     *
     * @returns A native Response with JSON body `{ exception: content }` and the appropriate status code.
     *
     * @example
     * return new IchikaException(404, 'Not found').toResponse();
     */
    toResponse(): Response {
        logIchikaException('IchikaException', this.statusCode, this.content);
        return new Response(JSON.stringify({ exception: this._content }), {
            status: this._statusCode,
            headers: { "Content-Type": "application/json" },
        });
    }
}