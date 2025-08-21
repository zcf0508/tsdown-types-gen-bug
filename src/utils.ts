import type { FetchOptions } from './types';
import { up } from 'up-fetch';

export { useFetch } from '@vueuse/core';

export const getUpfetch = (fetch = globalThis.fetch) => up(fetch);

export const DEFAULT_TIMEOUT = 30 * 1000;

export const DEFAULT_OPTIONS = {
  timeout: DEFAULT_TIMEOUT,
  credentials: 'include',
} satisfies FetchOptions;

/**
 * 安全地将参数添加到 URL
 * @param url - 基础 URL（可以是相对路径或完整 URL）
 * @param params - 要添加的参数对象
 * @returns 处理后的 URL 字符串
 */
export function appendUrlParams(url: string, params?: object): string {
  if (!params || Object.keys(params).length === 0) {
    return url;
  }

  // 创建 URLSearchParams 实例来处理现有参数
  const searchParams = new URLSearchParams();

  // 如果 URL 中已经有参数，先提取出来
  const [basePath, existingSearch] = url.split('?');
  if (existingSearch) {
    const existingParams = new URLSearchParams(existingSearch);
    existingParams.forEach((value, key) => {
      searchParams.append(key, value);
    });
  }

  // 添加新的参数
  Object.entries(params).forEach(([key, value]) => {
    if (value != null) { // 排除 null 和 undefined
      searchParams.append(key, String(value));
    }
  });

  const queryString = searchParams.toString();
  return queryString
    ? `${basePath}${basePath.includes('?')
      ? '&'
      : '?'}${queryString}`
    : basePath;
}

/**
 * 把一个 FormData 转成 multipart/form-data 的 Blob body
 */
export function buildMultipartBodyFromFormData(
  formData: FormData,
): { body: Blob, contentType: string } {
  const CRLF = '\r\n';
  // 随机 boundary，前缀仿 WebKit
  const boundary = `----WebKitFormBoundary${Math.random().toString(36).slice(2)}`;
  const chunks: Array<string | Blob> = [];

  // 遍历 FormData.entries()
  for (const [name, value] of formData.entries()) {
    chunks.push(`--${boundary}${CRLF}`);

    if (typeof value === 'string') {
      // 普通文本字段
      chunks.push(
        `Content-Disposition: form-data; name="${name}"${CRLF}${CRLF}`,
      );
      chunks.push(value + CRLF);
    }
    else {
      // Blob 或 File
      const blob = value as Blob;
      // 如果是 File，拿它的文件名；否则用字段名做 filename
      const filename
        = (value instanceof File && value.name) || name;
      const contentType = blob.type || 'application/octet-stream';

      chunks.push(
        `Content-Disposition: form-data; name="${name}"; filename="${filename}"${CRLF}`,
      );
      chunks.push(`Content-Type: ${contentType}${CRLF}${CRLF}`);
      chunks.push(blob);
      chunks.push(CRLF);
    }
  }

  // 结束 boundary
  chunks.push(`--${boundary}--${CRLF}`);

  // 合成一个 Blob
  const body = new Blob(chunks, {
    type: `multipart/form-data; boundary=${boundary}`,
  });

  return {
    body,
    contentType: `multipart/form-data; boundary=${boundary}`,
  };
}

export function filterObjectUndefined<T extends object | undefined>(obj: T): T {
  if (!obj) {
    return undefined as T;
  }

  return Object.fromEntries(
    Object.entries(obj).filter(([, value]) => (
      value !== undefined
      && value !== null
    )),
  ) as T;
}

/**
 * 判断是否是 Webkit 浏览器
 */
export function isWebkit(): boolean {
  return typeof window !== 'undefined' && /AppleWebKit/i.test(navigator.userAgent) && !/Chrome/i.test(navigator.userAgent);
}

/**
 * 获取请求体大小
 */
export function getBodySize(body: object | BodyInit | null | undefined): number {
  if (!body) { return 0; }

  // Blob
  if (body instanceof Blob) {
    return body.size;
  }

  // ArrayBuffer
  if (body instanceof ArrayBuffer) {
    return body.byteLength;
  }

  // TypedArray (BufferSource)
  if (ArrayBuffer.isView(body)) {
    return body.byteLength;
  }

  // string
  if (typeof body === 'string') {
    return new Blob([body]).size;
  }

  // FormData
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    // FormData size is not directly accessible, need to serialize it.
    // This is an approximation, not accurate for all platforms.
    const entries = Array.from((body as FormData).entries());
    let size = 0;
    for (const [key, value] of entries) {
      size += new Blob([key]).size;
      if (typeof value === 'string') {
        size += new Blob([value]).size;
      }
      else if (value instanceof Blob) {
        size += value.size;
      }
      // Files and other types handled as Blobs above.
    }
    return size;
  }

  // URLSearchParams
  if (typeof URLSearchParams !== 'undefined' && body instanceof URLSearchParams) {
    return new Blob([body.toString()]).size;
  }

  // ReadableStream (cannot synchronously get size)
  if (typeof ReadableStream !== 'undefined' && body instanceof ReadableStream) {
    // Size is impossible to know synchronously.
    return 0;
  }

  // Fallback: try to stringify objects
  if (typeof body === 'object') {
    try {
      return new Blob([JSON.stringify(body)]).size;
    }
    catch {
      return 0;
    }
  }

  return 0;
}

export function headersToObject(headers: HeadersInit | undefined) {
  if (typeof Headers !== 'undefined' && headers instanceof Headers) {
    return Object.fromEntries(headers.entries());
  }
  return headers;
}
