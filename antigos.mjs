// Celulares com navegador de 2021 para cá: completa o que ainda não existe neles.
const por = (o, k, f) => { if (!o[k]) Object.defineProperty(o, k, { value: f, writable: true, configurable: true }); };
por(Object, 'hasOwn', (o, k) => Object.prototype.hasOwnProperty.call(o, k));
por(Array.prototype, 'at', function (i) { return this[i < 0 ? this.length + i : i]; });
por(Array.prototype, 'findLastIndex', function (f) { for (let i = this.length - 1; i >= 0; i--) if (f(this[i], i, this)) return i; return -1; });
