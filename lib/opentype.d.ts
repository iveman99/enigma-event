declare module "opentype.js" {
  export interface RenderOptions {
    kerning?: boolean;
    letterSpacing?: number;
  }

  export interface OpentypePath {
    toPathData(decimalPlaces?: number): string;
  }

  export interface Font {
    numGlyphs: number;
    getPath(text: string, x: number, y: number, fontSize: number, options?: RenderOptions): OpentypePath;
    getAdvanceWidth(text: string, fontSize: number, options?: RenderOptions): number;
  }

  export function parse(buffer: ArrayBuffer): Font;
}
