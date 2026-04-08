// Type declarations for qrcode — used as fallback if @types/qrcode is unavailable
declare module 'qrcode' {
  interface QRCodeOptions {
    width?: number
    margin?: number
    errorCorrectionLevel?: 'L' | 'M' | 'Q' | 'H'
    color?: { dark?: string; light?: string }
  }
  export function toDataURL(text: string, options?: QRCodeOptions): Promise<string>
  export function toCanvas(
    canvas: HTMLCanvasElement,
    text: string,
    options?: QRCodeOptions
  ): Promise<void>
  const _default: {
    toDataURL: typeof toDataURL
    toCanvas: typeof toCanvas
  }
  export default _default
}
