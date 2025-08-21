/** @see https://github.com/L-Blondy/up-fetch/blob/v2.4.0/src/types.ts#L107 */
export interface ResponseStreamingEvent {
  /** The last streamed chunk */
  chunk: Uint8Array
  /** Total bytes, read from the Response "Content-Length" header */
  totalBytes: number | undefined
  /** Transferred bytes  */
  transferredBytes: number
}

/** @see https://github.com/L-Blondy/up-fetch/blob/v2.4.0/src/types.ts#L116 */
export interface RequestStreamingEvent {
  /** The last streamed chunk */
  chunk: Uint8Array
  /** Total bytes, read from the Request "Content-Length" header or from the Request body */
  totalBytes: number
  /** Transferred bytes  */
  transferredBytes: number
}

export type FetchOptions<Resp = unknown> = Pick<RequestInit, 'credentials' | 'headers' | 'method'> & {
  baseUrl?: string
  body?: object | BodyInit | null
  params?: object
  signal?: AbortSignal
  timeout?: number
  /**
   * 接口返回后立即调用
   *
   * 显式返回 false 中止
   */
  onResponse?: (response: Resp, options: FetchOptions<Resp>) => (boolean | undefined)

  /** Callback executed each time a chunk of the request stream is sent */
  onRequestStreaming?: (event: RequestStreamingEvent, request?: Request) => void
  /** Callback executed each time a chunk of the response stream is received */
  onResponseStreaming?: (event: ResponseStreamingEvent, response?: Response) => void
};