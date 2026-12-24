export async function httpGet<T>(url: string): Promise<T> {
    return httpSend("GET", url);
}
export async function httpPost<T>(url: string, body?: unknown): Promise<T> {
    return httpSend("POST", url, body);
}

export async function httpSend<T>(method: "GET" | "POST" | "PUT" | "DELETE", url: string, body?: unknown): Promise<T> {
    const res = await fetch(url, {
        method: method,
        headers: { "Content-Type": "application/json" },
        body: body === undefined ? undefined : JSON.stringify(body)
    });

    if (!res.ok) throw new HttpError(res.status, `${method ?? "GET"} ${url} failed: ${res.status}`);
    
    const text = await res.text();
    return (text? JSON.parse(text) : undefined) as T;
}

export class HttpError extends Error {
  constructor(
    status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
status: number;
}