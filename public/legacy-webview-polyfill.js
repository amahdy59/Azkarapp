/* eslint-disable @typescript-eslint/no-unused-expressions */
Array.prototype.at||Object.defineProperty(Array.prototype,"at",{configurable:!0,value(r){const e=this.length>>>0;let t=Math.trunc(Number(r)||0);return t<0&&(t+=e),t<0||t>=e?void 0:this[t]}});
