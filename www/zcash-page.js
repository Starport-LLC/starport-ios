(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __esm = (fn, res, err) => function __init() {
    if (err) throw err[0];
    try {
      return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
    } catch (e) {
      throw err = [e], e;
    }
  };
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // <define:import.meta.env>
  var init_define_import_meta_env = __esm({
    "<define:import.meta.env>"() {
    }
  });

  // node_modules/base64-js/index.js
  var require_base64_js = __commonJS({
    "node_modules/base64-js/index.js"(exports) {
      "use strict";
      init_define_import_meta_env();
      init_buffer_inject();
      exports.byteLength = byteLength;
      exports.toByteArray = toByteArray;
      exports.fromByteArray = fromByteArray;
      var lookup = [];
      var revLookup = [];
      var Arr = typeof Uint8Array !== "undefined" ? Uint8Array : Array;
      var code = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
      for (i = 0, len = code.length; i < len; ++i) {
        lookup[i] = code[i];
        revLookup[code.charCodeAt(i)] = i;
      }
      var i;
      var len;
      revLookup["-".charCodeAt(0)] = 62;
      revLookup["_".charCodeAt(0)] = 63;
      function getLens(b64) {
        var len2 = b64.length;
        if (len2 % 4 > 0) {
          throw new Error("Invalid string. Length must be a multiple of 4");
        }
        var validLen = b64.indexOf("=");
        if (validLen === -1) validLen = len2;
        var placeHoldersLen = validLen === len2 ? 0 : 4 - validLen % 4;
        return [validLen, placeHoldersLen];
      }
      function byteLength(b64) {
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function _byteLength(b64, validLen, placeHoldersLen) {
        return (validLen + placeHoldersLen) * 3 / 4 - placeHoldersLen;
      }
      function toByteArray(b64) {
        var tmp;
        var lens = getLens(b64);
        var validLen = lens[0];
        var placeHoldersLen = lens[1];
        var arr = new Arr(_byteLength(b64, validLen, placeHoldersLen));
        var curByte = 0;
        var len2 = placeHoldersLen > 0 ? validLen - 4 : validLen;
        var i2;
        for (i2 = 0; i2 < len2; i2 += 4) {
          tmp = revLookup[b64.charCodeAt(i2)] << 18 | revLookup[b64.charCodeAt(i2 + 1)] << 12 | revLookup[b64.charCodeAt(i2 + 2)] << 6 | revLookup[b64.charCodeAt(i2 + 3)];
          arr[curByte++] = tmp >> 16 & 255;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 2) {
          tmp = revLookup[b64.charCodeAt(i2)] << 2 | revLookup[b64.charCodeAt(i2 + 1)] >> 4;
          arr[curByte++] = tmp & 255;
        }
        if (placeHoldersLen === 1) {
          tmp = revLookup[b64.charCodeAt(i2)] << 10 | revLookup[b64.charCodeAt(i2 + 1)] << 4 | revLookup[b64.charCodeAt(i2 + 2)] >> 2;
          arr[curByte++] = tmp >> 8 & 255;
          arr[curByte++] = tmp & 255;
        }
        return arr;
      }
      function tripletToBase64(num) {
        return lookup[num >> 18 & 63] + lookup[num >> 12 & 63] + lookup[num >> 6 & 63] + lookup[num & 63];
      }
      function encodeChunk(uint8, start, end) {
        var tmp;
        var output = [];
        for (var i2 = start; i2 < end; i2 += 3) {
          tmp = (uint8[i2] << 16 & 16711680) + (uint8[i2 + 1] << 8 & 65280) + (uint8[i2 + 2] & 255);
          output.push(tripletToBase64(tmp));
        }
        return output.join("");
      }
      function fromByteArray(uint8) {
        var tmp;
        var len2 = uint8.length;
        var extraBytes = len2 % 3;
        var parts = [];
        var maxChunkLength = 16383;
        for (var i2 = 0, len22 = len2 - extraBytes; i2 < len22; i2 += maxChunkLength) {
          parts.push(encodeChunk(uint8, i2, i2 + maxChunkLength > len22 ? len22 : i2 + maxChunkLength));
        }
        if (extraBytes === 1) {
          tmp = uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 2] + lookup[tmp << 4 & 63] + "=="
          );
        } else if (extraBytes === 2) {
          tmp = (uint8[len2 - 2] << 8) + uint8[len2 - 1];
          parts.push(
            lookup[tmp >> 10] + lookup[tmp >> 4 & 63] + lookup[tmp << 2 & 63] + "="
          );
        }
        return parts.join("");
      }
    }
  });

  // node_modules/ieee754/index.js
  var require_ieee754 = __commonJS({
    "node_modules/ieee754/index.js"(exports) {
      init_define_import_meta_env();
      init_buffer_inject();
      exports.read = function(buffer, offset, isLE, mLen, nBytes) {
        var e, m;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var nBits = -7;
        var i = isLE ? nBytes - 1 : 0;
        var d = isLE ? -1 : 1;
        var s = buffer[offset + i];
        i += d;
        e = s & (1 << -nBits) - 1;
        s >>= -nBits;
        nBits += eLen;
        for (; nBits > 0; e = e * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        m = e & (1 << -nBits) - 1;
        e >>= -nBits;
        nBits += mLen;
        for (; nBits > 0; m = m * 256 + buffer[offset + i], i += d, nBits -= 8) {
        }
        if (e === 0) {
          e = 1 - eBias;
        } else if (e === eMax) {
          return m ? NaN : (s ? -1 : 1) * Infinity;
        } else {
          m = m + Math.pow(2, mLen);
          e = e - eBias;
        }
        return (s ? -1 : 1) * m * Math.pow(2, e - mLen);
      };
      exports.write = function(buffer, value, offset, isLE, mLen, nBytes) {
        var e, m, c;
        var eLen = nBytes * 8 - mLen - 1;
        var eMax = (1 << eLen) - 1;
        var eBias = eMax >> 1;
        var rt = mLen === 23 ? Math.pow(2, -24) - Math.pow(2, -77) : 0;
        var i = isLE ? 0 : nBytes - 1;
        var d = isLE ? 1 : -1;
        var s = value < 0 || value === 0 && 1 / value < 0 ? 1 : 0;
        value = Math.abs(value);
        if (isNaN(value) || value === Infinity) {
          m = isNaN(value) ? 1 : 0;
          e = eMax;
        } else {
          e = Math.floor(Math.log(value) / Math.LN2);
          if (value * (c = Math.pow(2, -e)) < 1) {
            e--;
            c *= 2;
          }
          if (e + eBias >= 1) {
            value += rt / c;
          } else {
            value += rt * Math.pow(2, 1 - eBias);
          }
          if (value * c >= 2) {
            e++;
            c /= 2;
          }
          if (e + eBias >= eMax) {
            m = 0;
            e = eMax;
          } else if (e + eBias >= 1) {
            m = (value * c - 1) * Math.pow(2, mLen);
            e = e + eBias;
          } else {
            m = value * Math.pow(2, eBias - 1) * Math.pow(2, mLen);
            e = 0;
          }
        }
        for (; mLen >= 8; buffer[offset + i] = m & 255, i += d, m /= 256, mLen -= 8) {
        }
        e = e << mLen | m;
        eLen += mLen;
        for (; eLen > 0; buffer[offset + i] = e & 255, i += d, e /= 256, eLen -= 8) {
        }
        buffer[offset + i - d] |= s * 128;
      };
    }
  });

  // node_modules/buffer/index.js
  var require_buffer = __commonJS({
    "node_modules/buffer/index.js"(exports) {
      "use strict";
      init_define_import_meta_env();
      init_buffer_inject();
      var base64 = require_base64_js();
      var ieee754 = require_ieee754();
      var customInspectSymbol = typeof Symbol === "function" && typeof Symbol["for"] === "function" ? Symbol["for"]("nodejs.util.inspect.custom") : null;
      exports.Buffer = Buffer3;
      exports.SlowBuffer = SlowBuffer;
      exports.INSPECT_MAX_BYTES = 50;
      var K_MAX_LENGTH = 2147483647;
      exports.kMaxLength = K_MAX_LENGTH;
      Buffer3.TYPED_ARRAY_SUPPORT = typedArraySupport();
      if (!Buffer3.TYPED_ARRAY_SUPPORT && typeof console !== "undefined" && typeof console.error === "function") {
        console.error(
          "This browser lacks typed array (Uint8Array) support which is required by `buffer` v5.x. Use `buffer` v4.x if you require old browser support."
        );
      }
      function typedArraySupport() {
        try {
          const arr = new Uint8Array(1);
          const proto = { foo: function() {
            return 42;
          } };
          Object.setPrototypeOf(proto, Uint8Array.prototype);
          Object.setPrototypeOf(arr, proto);
          return arr.foo() === 42;
        } catch (e) {
          return false;
        }
      }
      Object.defineProperty(Buffer3.prototype, "parent", {
        enumerable: true,
        get: function() {
          if (!Buffer3.isBuffer(this)) return void 0;
          return this.buffer;
        }
      });
      Object.defineProperty(Buffer3.prototype, "offset", {
        enumerable: true,
        get: function() {
          if (!Buffer3.isBuffer(this)) return void 0;
          return this.byteOffset;
        }
      });
      function createBuffer(length) {
        if (length > K_MAX_LENGTH) {
          throw new RangeError('The value "' + length + '" is invalid for option "size"');
        }
        const buf = new Uint8Array(length);
        Object.setPrototypeOf(buf, Buffer3.prototype);
        return buf;
      }
      function Buffer3(arg, encodingOrOffset, length) {
        if (typeof arg === "number") {
          if (typeof encodingOrOffset === "string") {
            throw new TypeError(
              'The "string" argument must be of type string. Received type number'
            );
          }
          return allocUnsafe(arg);
        }
        return from(arg, encodingOrOffset, length);
      }
      Buffer3.poolSize = 8192;
      function from(value, encodingOrOffset, length) {
        if (typeof value === "string") {
          return fromString(value, encodingOrOffset);
        }
        if (ArrayBuffer.isView(value)) {
          return fromArrayView(value);
        }
        if (value == null) {
          throw new TypeError(
            "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
          );
        }
        if (isInstance(value, ArrayBuffer) || value && isInstance(value.buffer, ArrayBuffer)) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof SharedArrayBuffer !== "undefined" && (isInstance(value, SharedArrayBuffer) || value && isInstance(value.buffer, SharedArrayBuffer))) {
          return fromArrayBuffer(value, encodingOrOffset, length);
        }
        if (typeof value === "number") {
          throw new TypeError(
            'The "value" argument must not be of type number. Received type number'
          );
        }
        const valueOf = value.valueOf && value.valueOf();
        if (valueOf != null && valueOf !== value) {
          return Buffer3.from(valueOf, encodingOrOffset, length);
        }
        const b = fromObject(value);
        if (b) return b;
        if (typeof Symbol !== "undefined" && Symbol.toPrimitive != null && typeof value[Symbol.toPrimitive] === "function") {
          return Buffer3.from(value[Symbol.toPrimitive]("string"), encodingOrOffset, length);
        }
        throw new TypeError(
          "The first argument must be one of type string, Buffer, ArrayBuffer, Array, or Array-like Object. Received type " + typeof value
        );
      }
      Buffer3.from = function(value, encodingOrOffset, length) {
        return from(value, encodingOrOffset, length);
      };
      Object.setPrototypeOf(Buffer3.prototype, Uint8Array.prototype);
      Object.setPrototypeOf(Buffer3, Uint8Array);
      function assertSize(size) {
        if (typeof size !== "number") {
          throw new TypeError('"size" argument must be of type number');
        } else if (size < 0) {
          throw new RangeError('The value "' + size + '" is invalid for option "size"');
        }
      }
      function alloc(size, fill, encoding) {
        assertSize(size);
        if (size <= 0) {
          return createBuffer(size);
        }
        if (fill !== void 0) {
          return typeof encoding === "string" ? createBuffer(size).fill(fill, encoding) : createBuffer(size).fill(fill);
        }
        return createBuffer(size);
      }
      Buffer3.alloc = function(size, fill, encoding) {
        return alloc(size, fill, encoding);
      };
      function allocUnsafe(size) {
        assertSize(size);
        return createBuffer(size < 0 ? 0 : checked(size) | 0);
      }
      Buffer3.allocUnsafe = function(size) {
        return allocUnsafe(size);
      };
      Buffer3.allocUnsafeSlow = function(size) {
        return allocUnsafe(size);
      };
      function fromString(string, encoding) {
        if (typeof encoding !== "string" || encoding === "") {
          encoding = "utf8";
        }
        if (!Buffer3.isEncoding(encoding)) {
          throw new TypeError("Unknown encoding: " + encoding);
        }
        const length = byteLength(string, encoding) | 0;
        let buf = createBuffer(length);
        const actual = buf.write(string, encoding);
        if (actual !== length) {
          buf = buf.slice(0, actual);
        }
        return buf;
      }
      function fromArrayLike(array) {
        const length = array.length < 0 ? 0 : checked(array.length) | 0;
        const buf = createBuffer(length);
        for (let i = 0; i < length; i += 1) {
          buf[i] = array[i] & 255;
        }
        return buf;
      }
      function fromArrayView(arrayView) {
        if (isInstance(arrayView, Uint8Array)) {
          const copy = new Uint8Array(arrayView);
          return fromArrayBuffer(copy.buffer, copy.byteOffset, copy.byteLength);
        }
        return fromArrayLike(arrayView);
      }
      function fromArrayBuffer(array, byteOffset, length) {
        if (byteOffset < 0 || array.byteLength < byteOffset) {
          throw new RangeError('"offset" is outside of buffer bounds');
        }
        if (array.byteLength < byteOffset + (length || 0)) {
          throw new RangeError('"length" is outside of buffer bounds');
        }
        let buf;
        if (byteOffset === void 0 && length === void 0) {
          buf = new Uint8Array(array);
        } else if (length === void 0) {
          buf = new Uint8Array(array, byteOffset);
        } else {
          buf = new Uint8Array(array, byteOffset, length);
        }
        Object.setPrototypeOf(buf, Buffer3.prototype);
        return buf;
      }
      function fromObject(obj) {
        if (Buffer3.isBuffer(obj)) {
          const len = checked(obj.length) | 0;
          const buf = createBuffer(len);
          if (buf.length === 0) {
            return buf;
          }
          obj.copy(buf, 0, 0, len);
          return buf;
        }
        if (obj.length !== void 0) {
          if (typeof obj.length !== "number" || numberIsNaN(obj.length)) {
            return createBuffer(0);
          }
          return fromArrayLike(obj);
        }
        if (obj.type === "Buffer" && Array.isArray(obj.data)) {
          return fromArrayLike(obj.data);
        }
      }
      function checked(length) {
        if (length >= K_MAX_LENGTH) {
          throw new RangeError("Attempt to allocate Buffer larger than maximum size: 0x" + K_MAX_LENGTH.toString(16) + " bytes");
        }
        return length | 0;
      }
      function SlowBuffer(length) {
        if (+length != length) {
          length = 0;
        }
        return Buffer3.alloc(+length);
      }
      Buffer3.isBuffer = function isBuffer(b) {
        return b != null && b._isBuffer === true && b !== Buffer3.prototype;
      };
      Buffer3.compare = function compare(a, b) {
        if (isInstance(a, Uint8Array)) a = Buffer3.from(a, a.offset, a.byteLength);
        if (isInstance(b, Uint8Array)) b = Buffer3.from(b, b.offset, b.byteLength);
        if (!Buffer3.isBuffer(a) || !Buffer3.isBuffer(b)) {
          throw new TypeError(
            'The "buf1", "buf2" arguments must be one of type Buffer or Uint8Array'
          );
        }
        if (a === b) return 0;
        let x = a.length;
        let y = b.length;
        for (let i = 0, len = Math.min(x, y); i < len; ++i) {
          if (a[i] !== b[i]) {
            x = a[i];
            y = b[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      Buffer3.isEncoding = function isEncoding(encoding) {
        switch (String(encoding).toLowerCase()) {
          case "hex":
          case "utf8":
          case "utf-8":
          case "ascii":
          case "latin1":
          case "binary":
          case "base64":
          case "ucs2":
          case "ucs-2":
          case "utf16le":
          case "utf-16le":
            return true;
          default:
            return false;
        }
      };
      Buffer3.concat = function concat(list, length) {
        if (!Array.isArray(list)) {
          throw new TypeError('"list" argument must be an Array of Buffers');
        }
        if (list.length === 0) {
          return Buffer3.alloc(0);
        }
        let i;
        if (length === void 0) {
          length = 0;
          for (i = 0; i < list.length; ++i) {
            length += list[i].length;
          }
        }
        const buffer = Buffer3.allocUnsafe(length);
        let pos = 0;
        for (i = 0; i < list.length; ++i) {
          let buf = list[i];
          if (isInstance(buf, Uint8Array)) {
            if (pos + buf.length > buffer.length) {
              if (!Buffer3.isBuffer(buf)) buf = Buffer3.from(buf);
              buf.copy(buffer, pos);
            } else {
              Uint8Array.prototype.set.call(
                buffer,
                buf,
                pos
              );
            }
          } else if (!Buffer3.isBuffer(buf)) {
            throw new TypeError('"list" argument must be an Array of Buffers');
          } else {
            buf.copy(buffer, pos);
          }
          pos += buf.length;
        }
        return buffer;
      };
      function byteLength(string, encoding) {
        if (Buffer3.isBuffer(string)) {
          return string.length;
        }
        if (ArrayBuffer.isView(string) || isInstance(string, ArrayBuffer)) {
          return string.byteLength;
        }
        if (typeof string !== "string") {
          throw new TypeError(
            'The "string" argument must be one of type string, Buffer, or ArrayBuffer. Received type ' + typeof string
          );
        }
        const len = string.length;
        const mustMatch = arguments.length > 2 && arguments[2] === true;
        if (!mustMatch && len === 0) return 0;
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "ascii":
            case "latin1":
            case "binary":
              return len;
            case "utf8":
            case "utf-8":
              return utf8ToBytes2(string).length;
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return len * 2;
            case "hex":
              return len >>> 1;
            case "base64":
              return base64ToBytes(string).length;
            default:
              if (loweredCase) {
                return mustMatch ? -1 : utf8ToBytes2(string).length;
              }
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer3.byteLength = byteLength;
      function slowToString(encoding, start, end) {
        let loweredCase = false;
        if (start === void 0 || start < 0) {
          start = 0;
        }
        if (start > this.length) {
          return "";
        }
        if (end === void 0 || end > this.length) {
          end = this.length;
        }
        if (end <= 0) {
          return "";
        }
        end >>>= 0;
        start >>>= 0;
        if (end <= start) {
          return "";
        }
        if (!encoding) encoding = "utf8";
        while (true) {
          switch (encoding) {
            case "hex":
              return hexSlice(this, start, end);
            case "utf8":
            case "utf-8":
              return utf8Slice(this, start, end);
            case "ascii":
              return asciiSlice(this, start, end);
            case "latin1":
            case "binary":
              return latin1Slice(this, start, end);
            case "base64":
              return base64Slice(this, start, end);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return utf16leSlice(this, start, end);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = (encoding + "").toLowerCase();
              loweredCase = true;
          }
        }
      }
      Buffer3.prototype._isBuffer = true;
      function swap(b, n, m) {
        const i = b[n];
        b[n] = b[m];
        b[m] = i;
      }
      Buffer3.prototype.swap16 = function swap16() {
        const len = this.length;
        if (len % 2 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 16-bits");
        }
        for (let i = 0; i < len; i += 2) {
          swap(this, i, i + 1);
        }
        return this;
      };
      Buffer3.prototype.swap32 = function swap32() {
        const len = this.length;
        if (len % 4 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 32-bits");
        }
        for (let i = 0; i < len; i += 4) {
          swap(this, i, i + 3);
          swap(this, i + 1, i + 2);
        }
        return this;
      };
      Buffer3.prototype.swap64 = function swap64() {
        const len = this.length;
        if (len % 8 !== 0) {
          throw new RangeError("Buffer size must be a multiple of 64-bits");
        }
        for (let i = 0; i < len; i += 8) {
          swap(this, i, i + 7);
          swap(this, i + 1, i + 6);
          swap(this, i + 2, i + 5);
          swap(this, i + 3, i + 4);
        }
        return this;
      };
      Buffer3.prototype.toString = function toString() {
        const length = this.length;
        if (length === 0) return "";
        if (arguments.length === 0) return utf8Slice(this, 0, length);
        return slowToString.apply(this, arguments);
      };
      Buffer3.prototype.toLocaleString = Buffer3.prototype.toString;
      Buffer3.prototype.equals = function equals(b) {
        if (!Buffer3.isBuffer(b)) throw new TypeError("Argument must be a Buffer");
        if (this === b) return true;
        return Buffer3.compare(this, b) === 0;
      };
      Buffer3.prototype.inspect = function inspect() {
        let str = "";
        const max = exports.INSPECT_MAX_BYTES;
        str = this.toString("hex", 0, max).replace(/(.{2})/g, "$1 ").trim();
        if (this.length > max) str += " ... ";
        return "<Buffer " + str + ">";
      };
      if (customInspectSymbol) {
        Buffer3.prototype[customInspectSymbol] = Buffer3.prototype.inspect;
      }
      Buffer3.prototype.compare = function compare(target, start, end, thisStart, thisEnd) {
        if (isInstance(target, Uint8Array)) {
          target = Buffer3.from(target, target.offset, target.byteLength);
        }
        if (!Buffer3.isBuffer(target)) {
          throw new TypeError(
            'The "target" argument must be one of type Buffer or Uint8Array. Received type ' + typeof target
          );
        }
        if (start === void 0) {
          start = 0;
        }
        if (end === void 0) {
          end = target ? target.length : 0;
        }
        if (thisStart === void 0) {
          thisStart = 0;
        }
        if (thisEnd === void 0) {
          thisEnd = this.length;
        }
        if (start < 0 || end > target.length || thisStart < 0 || thisEnd > this.length) {
          throw new RangeError("out of range index");
        }
        if (thisStart >= thisEnd && start >= end) {
          return 0;
        }
        if (thisStart >= thisEnd) {
          return -1;
        }
        if (start >= end) {
          return 1;
        }
        start >>>= 0;
        end >>>= 0;
        thisStart >>>= 0;
        thisEnd >>>= 0;
        if (this === target) return 0;
        let x = thisEnd - thisStart;
        let y = end - start;
        const len = Math.min(x, y);
        const thisCopy = this.slice(thisStart, thisEnd);
        const targetCopy = target.slice(start, end);
        for (let i = 0; i < len; ++i) {
          if (thisCopy[i] !== targetCopy[i]) {
            x = thisCopy[i];
            y = targetCopy[i];
            break;
          }
        }
        if (x < y) return -1;
        if (y < x) return 1;
        return 0;
      };
      function bidirectionalIndexOf(buffer, val, byteOffset, encoding, dir) {
        if (buffer.length === 0) return -1;
        if (typeof byteOffset === "string") {
          encoding = byteOffset;
          byteOffset = 0;
        } else if (byteOffset > 2147483647) {
          byteOffset = 2147483647;
        } else if (byteOffset < -2147483648) {
          byteOffset = -2147483648;
        }
        byteOffset = +byteOffset;
        if (numberIsNaN(byteOffset)) {
          byteOffset = dir ? 0 : buffer.length - 1;
        }
        if (byteOffset < 0) byteOffset = buffer.length + byteOffset;
        if (byteOffset >= buffer.length) {
          if (dir) return -1;
          else byteOffset = buffer.length - 1;
        } else if (byteOffset < 0) {
          if (dir) byteOffset = 0;
          else return -1;
        }
        if (typeof val === "string") {
          val = Buffer3.from(val, encoding);
        }
        if (Buffer3.isBuffer(val)) {
          if (val.length === 0) {
            return -1;
          }
          return arrayIndexOf(buffer, val, byteOffset, encoding, dir);
        } else if (typeof val === "number") {
          val = val & 255;
          if (typeof Uint8Array.prototype.indexOf === "function") {
            if (dir) {
              return Uint8Array.prototype.indexOf.call(buffer, val, byteOffset);
            } else {
              return Uint8Array.prototype.lastIndexOf.call(buffer, val, byteOffset);
            }
          }
          return arrayIndexOf(buffer, [val], byteOffset, encoding, dir);
        }
        throw new TypeError("val must be string, number or Buffer");
      }
      function arrayIndexOf(arr, val, byteOffset, encoding, dir) {
        let indexSize = 1;
        let arrLength = arr.length;
        let valLength = val.length;
        if (encoding !== void 0) {
          encoding = String(encoding).toLowerCase();
          if (encoding === "ucs2" || encoding === "ucs-2" || encoding === "utf16le" || encoding === "utf-16le") {
            if (arr.length < 2 || val.length < 2) {
              return -1;
            }
            indexSize = 2;
            arrLength /= 2;
            valLength /= 2;
            byteOffset /= 2;
          }
        }
        function read(buf, i2) {
          if (indexSize === 1) {
            return buf[i2];
          } else {
            return buf.readUInt16BE(i2 * indexSize);
          }
        }
        let i;
        if (dir) {
          let foundIndex = -1;
          for (i = byteOffset; i < arrLength; i++) {
            if (read(arr, i) === read(val, foundIndex === -1 ? 0 : i - foundIndex)) {
              if (foundIndex === -1) foundIndex = i;
              if (i - foundIndex + 1 === valLength) return foundIndex * indexSize;
            } else {
              if (foundIndex !== -1) i -= i - foundIndex;
              foundIndex = -1;
            }
          }
        } else {
          if (byteOffset + valLength > arrLength) byteOffset = arrLength - valLength;
          for (i = byteOffset; i >= 0; i--) {
            let found = true;
            for (let j = 0; j < valLength; j++) {
              if (read(arr, i + j) !== read(val, j)) {
                found = false;
                break;
              }
            }
            if (found) return i;
          }
        }
        return -1;
      }
      Buffer3.prototype.includes = function includes(val, byteOffset, encoding) {
        return this.indexOf(val, byteOffset, encoding) !== -1;
      };
      Buffer3.prototype.indexOf = function indexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, true);
      };
      Buffer3.prototype.lastIndexOf = function lastIndexOf(val, byteOffset, encoding) {
        return bidirectionalIndexOf(this, val, byteOffset, encoding, false);
      };
      function hexWrite(buf, string, offset, length) {
        offset = Number(offset) || 0;
        const remaining = buf.length - offset;
        if (!length) {
          length = remaining;
        } else {
          length = Number(length);
          if (length > remaining) {
            length = remaining;
          }
        }
        const strLen = string.length;
        if (length > strLen / 2) {
          length = strLen / 2;
        }
        let i;
        for (i = 0; i < length; ++i) {
          const parsed = parseInt(string.substr(i * 2, 2), 16);
          if (numberIsNaN(parsed)) return i;
          buf[offset + i] = parsed;
        }
        return i;
      }
      function utf8Write(buf, string, offset, length) {
        return blitBuffer(utf8ToBytes2(string, buf.length - offset), buf, offset, length);
      }
      function asciiWrite(buf, string, offset, length) {
        return blitBuffer(asciiToBytes(string), buf, offset, length);
      }
      function base64Write(buf, string, offset, length) {
        return blitBuffer(base64ToBytes(string), buf, offset, length);
      }
      function ucs2Write(buf, string, offset, length) {
        return blitBuffer(utf16leToBytes(string, buf.length - offset), buf, offset, length);
      }
      Buffer3.prototype.write = function write(string, offset, length, encoding) {
        if (offset === void 0) {
          encoding = "utf8";
          length = this.length;
          offset = 0;
        } else if (length === void 0 && typeof offset === "string") {
          encoding = offset;
          length = this.length;
          offset = 0;
        } else if (isFinite(offset)) {
          offset = offset >>> 0;
          if (isFinite(length)) {
            length = length >>> 0;
            if (encoding === void 0) encoding = "utf8";
          } else {
            encoding = length;
            length = void 0;
          }
        } else {
          throw new Error(
            "Buffer.write(string, encoding, offset[, length]) is no longer supported"
          );
        }
        const remaining = this.length - offset;
        if (length === void 0 || length > remaining) length = remaining;
        if (string.length > 0 && (length < 0 || offset < 0) || offset > this.length) {
          throw new RangeError("Attempt to write outside buffer bounds");
        }
        if (!encoding) encoding = "utf8";
        let loweredCase = false;
        for (; ; ) {
          switch (encoding) {
            case "hex":
              return hexWrite(this, string, offset, length);
            case "utf8":
            case "utf-8":
              return utf8Write(this, string, offset, length);
            case "ascii":
            case "latin1":
            case "binary":
              return asciiWrite(this, string, offset, length);
            case "base64":
              return base64Write(this, string, offset, length);
            case "ucs2":
            case "ucs-2":
            case "utf16le":
            case "utf-16le":
              return ucs2Write(this, string, offset, length);
            default:
              if (loweredCase) throw new TypeError("Unknown encoding: " + encoding);
              encoding = ("" + encoding).toLowerCase();
              loweredCase = true;
          }
        }
      };
      Buffer3.prototype.toJSON = function toJSON() {
        return {
          type: "Buffer",
          data: Array.prototype.slice.call(this._arr || this, 0)
        };
      };
      function base64Slice(buf, start, end) {
        if (start === 0 && end === buf.length) {
          return base64.fromByteArray(buf);
        } else {
          return base64.fromByteArray(buf.slice(start, end));
        }
      }
      function utf8Slice(buf, start, end) {
        end = Math.min(buf.length, end);
        const res = [];
        let i = start;
        while (i < end) {
          const firstByte = buf[i];
          let codePoint = null;
          let bytesPerSequence = firstByte > 239 ? 4 : firstByte > 223 ? 3 : firstByte > 191 ? 2 : 1;
          if (i + bytesPerSequence <= end) {
            let secondByte, thirdByte, fourthByte, tempCodePoint;
            switch (bytesPerSequence) {
              case 1:
                if (firstByte < 128) {
                  codePoint = firstByte;
                }
                break;
              case 2:
                secondByte = buf[i + 1];
                if ((secondByte & 192) === 128) {
                  tempCodePoint = (firstByte & 31) << 6 | secondByte & 63;
                  if (tempCodePoint > 127) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 3:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 12 | (secondByte & 63) << 6 | thirdByte & 63;
                  if (tempCodePoint > 2047 && (tempCodePoint < 55296 || tempCodePoint > 57343)) {
                    codePoint = tempCodePoint;
                  }
                }
                break;
              case 4:
                secondByte = buf[i + 1];
                thirdByte = buf[i + 2];
                fourthByte = buf[i + 3];
                if ((secondByte & 192) === 128 && (thirdByte & 192) === 128 && (fourthByte & 192) === 128) {
                  tempCodePoint = (firstByte & 15) << 18 | (secondByte & 63) << 12 | (thirdByte & 63) << 6 | fourthByte & 63;
                  if (tempCodePoint > 65535 && tempCodePoint < 1114112) {
                    codePoint = tempCodePoint;
                  }
                }
            }
          }
          if (codePoint === null) {
            codePoint = 65533;
            bytesPerSequence = 1;
          } else if (codePoint > 65535) {
            codePoint -= 65536;
            res.push(codePoint >>> 10 & 1023 | 55296);
            codePoint = 56320 | codePoint & 1023;
          }
          res.push(codePoint);
          i += bytesPerSequence;
        }
        return decodeCodePointsArray(res);
      }
      var MAX_ARGUMENTS_LENGTH = 4096;
      function decodeCodePointsArray(codePoints) {
        const len = codePoints.length;
        if (len <= MAX_ARGUMENTS_LENGTH) {
          return String.fromCharCode.apply(String, codePoints);
        }
        let res = "";
        let i = 0;
        while (i < len) {
          res += String.fromCharCode.apply(
            String,
            codePoints.slice(i, i += MAX_ARGUMENTS_LENGTH)
          );
        }
        return res;
      }
      function asciiSlice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i] & 127);
        }
        return ret;
      }
      function latin1Slice(buf, start, end) {
        let ret = "";
        end = Math.min(buf.length, end);
        for (let i = start; i < end; ++i) {
          ret += String.fromCharCode(buf[i]);
        }
        return ret;
      }
      function hexSlice(buf, start, end) {
        const len = buf.length;
        if (!start || start < 0) start = 0;
        if (!end || end < 0 || end > len) end = len;
        let out = "";
        for (let i = start; i < end; ++i) {
          out += hexSliceLookupTable[buf[i]];
        }
        return out;
      }
      function utf16leSlice(buf, start, end) {
        const bytes = buf.slice(start, end);
        let res = "";
        for (let i = 0; i < bytes.length - 1; i += 2) {
          res += String.fromCharCode(bytes[i] + bytes[i + 1] * 256);
        }
        return res;
      }
      Buffer3.prototype.slice = function slice(start, end) {
        const len = this.length;
        start = ~~start;
        end = end === void 0 ? len : ~~end;
        if (start < 0) {
          start += len;
          if (start < 0) start = 0;
        } else if (start > len) {
          start = len;
        }
        if (end < 0) {
          end += len;
          if (end < 0) end = 0;
        } else if (end > len) {
          end = len;
        }
        if (end < start) end = start;
        const newBuf = this.subarray(start, end);
        Object.setPrototypeOf(newBuf, Buffer3.prototype);
        return newBuf;
      };
      function checkOffset(offset, ext, length) {
        if (offset % 1 !== 0 || offset < 0) throw new RangeError("offset is not uint");
        if (offset + ext > length) throw new RangeError("Trying to access beyond buffer length");
      }
      Buffer3.prototype.readUintLE = Buffer3.prototype.readUIntLE = function readUIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        return val;
      };
      Buffer3.prototype.readUintBE = Buffer3.prototype.readUIntBE = function readUIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          checkOffset(offset, byteLength2, this.length);
        }
        let val = this[offset + --byteLength2];
        let mul = 1;
        while (byteLength2 > 0 && (mul *= 256)) {
          val += this[offset + --byteLength2] * mul;
        }
        return val;
      };
      Buffer3.prototype.readUint8 = Buffer3.prototype.readUInt8 = function readUInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        return this[offset];
      };
      Buffer3.prototype.readUint16LE = Buffer3.prototype.readUInt16LE = function readUInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] | this[offset + 1] << 8;
      };
      Buffer3.prototype.readUint16BE = Buffer3.prototype.readUInt16BE = function readUInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        return this[offset] << 8 | this[offset + 1];
      };
      Buffer3.prototype.readUint32LE = Buffer3.prototype.readUInt32LE = function readUInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return (this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16) + this[offset + 3] * 16777216;
      };
      Buffer3.prototype.readUint32BE = Buffer3.prototype.readUInt32BE = function readUInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] * 16777216 + (this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3]);
      };
      Buffer3.prototype.readBigUInt64LE = defineBigIntMethod(function readBigUInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const lo = first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24;
        const hi2 = this[++offset] + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + last * 2 ** 24;
        return BigInt(lo) + (BigInt(hi2) << BigInt(32));
      });
      Buffer3.prototype.readBigUInt64BE = defineBigIntMethod(function readBigUInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const hi2 = first * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        const lo = this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last;
        return (BigInt(hi2) << BigInt(32)) + BigInt(lo);
      });
      Buffer3.prototype.readIntLE = function readIntLE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let val = this[offset];
        let mul = 1;
        let i = 0;
        while (++i < byteLength2 && (mul *= 256)) {
          val += this[offset + i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer3.prototype.readIntBE = function readIntBE(offset, byteLength2, noAssert) {
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) checkOffset(offset, byteLength2, this.length);
        let i = byteLength2;
        let mul = 1;
        let val = this[offset + --i];
        while (i > 0 && (mul *= 256)) {
          val += this[offset + --i] * mul;
        }
        mul *= 128;
        if (val >= mul) val -= Math.pow(2, 8 * byteLength2);
        return val;
      };
      Buffer3.prototype.readInt8 = function readInt8(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 1, this.length);
        if (!(this[offset] & 128)) return this[offset];
        return (255 - this[offset] + 1) * -1;
      };
      Buffer3.prototype.readInt16LE = function readInt16LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset] | this[offset + 1] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer3.prototype.readInt16BE = function readInt16BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 2, this.length);
        const val = this[offset + 1] | this[offset] << 8;
        return val & 32768 ? val | 4294901760 : val;
      };
      Buffer3.prototype.readInt32LE = function readInt32LE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] | this[offset + 1] << 8 | this[offset + 2] << 16 | this[offset + 3] << 24;
      };
      Buffer3.prototype.readInt32BE = function readInt32BE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return this[offset] << 24 | this[offset + 1] << 16 | this[offset + 2] << 8 | this[offset + 3];
      };
      Buffer3.prototype.readBigInt64LE = defineBigIntMethod(function readBigInt64LE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = this[offset + 4] + this[offset + 5] * 2 ** 8 + this[offset + 6] * 2 ** 16 + (last << 24);
        return (BigInt(val) << BigInt(32)) + BigInt(first + this[++offset] * 2 ** 8 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 24);
      });
      Buffer3.prototype.readBigInt64BE = defineBigIntMethod(function readBigInt64BE(offset) {
        offset = offset >>> 0;
        validateNumber(offset, "offset");
        const first = this[offset];
        const last = this[offset + 7];
        if (first === void 0 || last === void 0) {
          boundsError(offset, this.length - 8);
        }
        const val = (first << 24) + // Overflow
        this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + this[++offset];
        return (BigInt(val) << BigInt(32)) + BigInt(this[++offset] * 2 ** 24 + this[++offset] * 2 ** 16 + this[++offset] * 2 ** 8 + last);
      });
      Buffer3.prototype.readFloatLE = function readFloatLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, true, 23, 4);
      };
      Buffer3.prototype.readFloatBE = function readFloatBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 4, this.length);
        return ieee754.read(this, offset, false, 23, 4);
      };
      Buffer3.prototype.readDoubleLE = function readDoubleLE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, true, 52, 8);
      };
      Buffer3.prototype.readDoubleBE = function readDoubleBE(offset, noAssert) {
        offset = offset >>> 0;
        if (!noAssert) checkOffset(offset, 8, this.length);
        return ieee754.read(this, offset, false, 52, 8);
      };
      function checkInt(buf, value, offset, ext, max, min) {
        if (!Buffer3.isBuffer(buf)) throw new TypeError('"buffer" argument must be a Buffer instance');
        if (value > max || value < min) throw new RangeError('"value" argument is out of bounds');
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
      }
      Buffer3.prototype.writeUintLE = Buffer3.prototype.writeUIntLE = function writeUIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let mul = 1;
        let i = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeUintBE = Buffer3.prototype.writeUIntBE = function writeUIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        byteLength2 = byteLength2 >>> 0;
        if (!noAssert) {
          const maxBytes = Math.pow(2, 8 * byteLength2) - 1;
          checkInt(this, value, offset, byteLength2, maxBytes, 0);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          this[offset + i] = value / mul & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeUint8 = Buffer3.prototype.writeUInt8 = function writeUInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 255, 0);
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer3.prototype.writeUint16LE = Buffer3.prototype.writeUInt16LE = function writeUInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer3.prototype.writeUint16BE = Buffer3.prototype.writeUInt16BE = function writeUInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 65535, 0);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer3.prototype.writeUint32LE = Buffer3.prototype.writeUInt32LE = function writeUInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset + 3] = value >>> 24;
        this[offset + 2] = value >>> 16;
        this[offset + 1] = value >>> 8;
        this[offset] = value & 255;
        return offset + 4;
      };
      Buffer3.prototype.writeUint32BE = Buffer3.prototype.writeUInt32BE = function writeUInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 4294967295, 0);
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      function wrtBigUInt64LE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        lo = lo >> 8;
        buf[offset++] = lo;
        let hi2 = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset++] = hi2;
        hi2 = hi2 >> 8;
        buf[offset++] = hi2;
        hi2 = hi2 >> 8;
        buf[offset++] = hi2;
        hi2 = hi2 >> 8;
        buf[offset++] = hi2;
        return offset;
      }
      function wrtBigUInt64BE(buf, value, offset, min, max) {
        checkIntBI(value, min, max, buf, offset, 7);
        let lo = Number(value & BigInt(4294967295));
        buf[offset + 7] = lo;
        lo = lo >> 8;
        buf[offset + 6] = lo;
        lo = lo >> 8;
        buf[offset + 5] = lo;
        lo = lo >> 8;
        buf[offset + 4] = lo;
        let hi2 = Number(value >> BigInt(32) & BigInt(4294967295));
        buf[offset + 3] = hi2;
        hi2 = hi2 >> 8;
        buf[offset + 2] = hi2;
        hi2 = hi2 >> 8;
        buf[offset + 1] = hi2;
        hi2 = hi2 >> 8;
        buf[offset] = hi2;
        return offset + 8;
      }
      Buffer3.prototype.writeBigUInt64LE = defineBigIntMethod(function writeBigUInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer3.prototype.writeBigUInt64BE = defineBigIntMethod(function writeBigUInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, BigInt(0), BigInt("0xffffffffffffffff"));
      });
      Buffer3.prototype.writeIntLE = function writeIntLE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = 0;
        let mul = 1;
        let sub = 0;
        this[offset] = value & 255;
        while (++i < byteLength2 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i - 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeIntBE = function writeIntBE(value, offset, byteLength2, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          const limit = Math.pow(2, 8 * byteLength2 - 1);
          checkInt(this, value, offset, byteLength2, limit - 1, -limit);
        }
        let i = byteLength2 - 1;
        let mul = 1;
        let sub = 0;
        this[offset + i] = value & 255;
        while (--i >= 0 && (mul *= 256)) {
          if (value < 0 && sub === 0 && this[offset + i + 1] !== 0) {
            sub = 1;
          }
          this[offset + i] = (value / mul >> 0) - sub & 255;
        }
        return offset + byteLength2;
      };
      Buffer3.prototype.writeInt8 = function writeInt8(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 1, 127, -128);
        if (value < 0) value = 255 + value + 1;
        this[offset] = value & 255;
        return offset + 1;
      };
      Buffer3.prototype.writeInt16LE = function writeInt16LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        return offset + 2;
      };
      Buffer3.prototype.writeInt16BE = function writeInt16BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 2, 32767, -32768);
        this[offset] = value >>> 8;
        this[offset + 1] = value & 255;
        return offset + 2;
      };
      Buffer3.prototype.writeInt32LE = function writeInt32LE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        this[offset] = value & 255;
        this[offset + 1] = value >>> 8;
        this[offset + 2] = value >>> 16;
        this[offset + 3] = value >>> 24;
        return offset + 4;
      };
      Buffer3.prototype.writeInt32BE = function writeInt32BE(value, offset, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) checkInt(this, value, offset, 4, 2147483647, -2147483648);
        if (value < 0) value = 4294967295 + value + 1;
        this[offset] = value >>> 24;
        this[offset + 1] = value >>> 16;
        this[offset + 2] = value >>> 8;
        this[offset + 3] = value & 255;
        return offset + 4;
      };
      Buffer3.prototype.writeBigInt64LE = defineBigIntMethod(function writeBigInt64LE(value, offset = 0) {
        return wrtBigUInt64LE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      Buffer3.prototype.writeBigInt64BE = defineBigIntMethod(function writeBigInt64BE(value, offset = 0) {
        return wrtBigUInt64BE(this, value, offset, -BigInt("0x8000000000000000"), BigInt("0x7fffffffffffffff"));
      });
      function checkIEEE754(buf, value, offset, ext, max, min) {
        if (offset + ext > buf.length) throw new RangeError("Index out of range");
        if (offset < 0) throw new RangeError("Index out of range");
      }
      function writeFloat(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 4, 34028234663852886e22, -34028234663852886e22);
        }
        ieee754.write(buf, value, offset, littleEndian, 23, 4);
        return offset + 4;
      }
      Buffer3.prototype.writeFloatLE = function writeFloatLE(value, offset, noAssert) {
        return writeFloat(this, value, offset, true, noAssert);
      };
      Buffer3.prototype.writeFloatBE = function writeFloatBE(value, offset, noAssert) {
        return writeFloat(this, value, offset, false, noAssert);
      };
      function writeDouble(buf, value, offset, littleEndian, noAssert) {
        value = +value;
        offset = offset >>> 0;
        if (!noAssert) {
          checkIEEE754(buf, value, offset, 8, 17976931348623157e292, -17976931348623157e292);
        }
        ieee754.write(buf, value, offset, littleEndian, 52, 8);
        return offset + 8;
      }
      Buffer3.prototype.writeDoubleLE = function writeDoubleLE(value, offset, noAssert) {
        return writeDouble(this, value, offset, true, noAssert);
      };
      Buffer3.prototype.writeDoubleBE = function writeDoubleBE(value, offset, noAssert) {
        return writeDouble(this, value, offset, false, noAssert);
      };
      Buffer3.prototype.copy = function copy(target, targetStart, start, end) {
        if (!Buffer3.isBuffer(target)) throw new TypeError("argument should be a Buffer");
        if (!start) start = 0;
        if (!end && end !== 0) end = this.length;
        if (targetStart >= target.length) targetStart = target.length;
        if (!targetStart) targetStart = 0;
        if (end > 0 && end < start) end = start;
        if (end === start) return 0;
        if (target.length === 0 || this.length === 0) return 0;
        if (targetStart < 0) {
          throw new RangeError("targetStart out of bounds");
        }
        if (start < 0 || start >= this.length) throw new RangeError("Index out of range");
        if (end < 0) throw new RangeError("sourceEnd out of bounds");
        if (end > this.length) end = this.length;
        if (target.length - targetStart < end - start) {
          end = target.length - targetStart + start;
        }
        const len = end - start;
        if (this === target && typeof Uint8Array.prototype.copyWithin === "function") {
          this.copyWithin(targetStart, start, end);
        } else {
          Uint8Array.prototype.set.call(
            target,
            this.subarray(start, end),
            targetStart
          );
        }
        return len;
      };
      Buffer3.prototype.fill = function fill(val, start, end, encoding) {
        if (typeof val === "string") {
          if (typeof start === "string") {
            encoding = start;
            start = 0;
            end = this.length;
          } else if (typeof end === "string") {
            encoding = end;
            end = this.length;
          }
          if (encoding !== void 0 && typeof encoding !== "string") {
            throw new TypeError("encoding must be a string");
          }
          if (typeof encoding === "string" && !Buffer3.isEncoding(encoding)) {
            throw new TypeError("Unknown encoding: " + encoding);
          }
          if (val.length === 1) {
            const code = val.charCodeAt(0);
            if (encoding === "utf8" && code < 128 || encoding === "latin1") {
              val = code;
            }
          }
        } else if (typeof val === "number") {
          val = val & 255;
        } else if (typeof val === "boolean") {
          val = Number(val);
        }
        if (start < 0 || this.length < start || this.length < end) {
          throw new RangeError("Out of range index");
        }
        if (end <= start) {
          return this;
        }
        start = start >>> 0;
        end = end === void 0 ? this.length : end >>> 0;
        if (!val) val = 0;
        let i;
        if (typeof val === "number") {
          for (i = start; i < end; ++i) {
            this[i] = val;
          }
        } else {
          const bytes = Buffer3.isBuffer(val) ? val : Buffer3.from(val, encoding);
          const len = bytes.length;
          if (len === 0) {
            throw new TypeError('The value "' + val + '" is invalid for argument "value"');
          }
          for (i = 0; i < end - start; ++i) {
            this[i + start] = bytes[i % len];
          }
        }
        return this;
      };
      var errors = {};
      function E(sym, getMessage, Base) {
        errors[sym] = class NodeError extends Base {
          constructor() {
            super();
            Object.defineProperty(this, "message", {
              value: getMessage.apply(this, arguments),
              writable: true,
              configurable: true
            });
            this.name = `${this.name} [${sym}]`;
            this.stack;
            delete this.name;
          }
          get code() {
            return sym;
          }
          set code(value) {
            Object.defineProperty(this, "code", {
              configurable: true,
              enumerable: true,
              value,
              writable: true
            });
          }
          toString() {
            return `${this.name} [${sym}]: ${this.message}`;
          }
        };
      }
      E(
        "ERR_BUFFER_OUT_OF_BOUNDS",
        function(name) {
          if (name) {
            return `${name} is outside of buffer bounds`;
          }
          return "Attempt to access memory outside buffer bounds";
        },
        RangeError
      );
      E(
        "ERR_INVALID_ARG_TYPE",
        function(name, actual) {
          return `The "${name}" argument must be of type number. Received type ${typeof actual}`;
        },
        TypeError
      );
      E(
        "ERR_OUT_OF_RANGE",
        function(str, range, input2) {
          let msg = `The value of "${str}" is out of range.`;
          let received = input2;
          if (Number.isInteger(input2) && Math.abs(input2) > 2 ** 32) {
            received = addNumericalSeparator(String(input2));
          } else if (typeof input2 === "bigint") {
            received = String(input2);
            if (input2 > BigInt(2) ** BigInt(32) || input2 < -(BigInt(2) ** BigInt(32))) {
              received = addNumericalSeparator(received);
            }
            received += "n";
          }
          msg += ` It must be ${range}. Received ${received}`;
          return msg;
        },
        RangeError
      );
      function addNumericalSeparator(val) {
        let res = "";
        let i = val.length;
        const start = val[0] === "-" ? 1 : 0;
        for (; i >= start + 4; i -= 3) {
          res = `_${val.slice(i - 3, i)}${res}`;
        }
        return `${val.slice(0, i)}${res}`;
      }
      function checkBounds(buf, offset, byteLength2) {
        validateNumber(offset, "offset");
        if (buf[offset] === void 0 || buf[offset + byteLength2] === void 0) {
          boundsError(offset, buf.length - (byteLength2 + 1));
        }
      }
      function checkIntBI(value, min, max, buf, offset, byteLength2) {
        if (value > max || value < min) {
          const n = typeof min === "bigint" ? "n" : "";
          let range;
          if (byteLength2 > 3) {
            if (min === 0 || min === BigInt(0)) {
              range = `>= 0${n} and < 2${n} ** ${(byteLength2 + 1) * 8}${n}`;
            } else {
              range = `>= -(2${n} ** ${(byteLength2 + 1) * 8 - 1}${n}) and < 2 ** ${(byteLength2 + 1) * 8 - 1}${n}`;
            }
          } else {
            range = `>= ${min}${n} and <= ${max}${n}`;
          }
          throw new errors.ERR_OUT_OF_RANGE("value", range, value);
        }
        checkBounds(buf, offset, byteLength2);
      }
      function validateNumber(value, name) {
        if (typeof value !== "number") {
          throw new errors.ERR_INVALID_ARG_TYPE(name, "number", value);
        }
      }
      function boundsError(value, length, type) {
        if (Math.floor(value) !== value) {
          validateNumber(value, type);
          throw new errors.ERR_OUT_OF_RANGE(type || "offset", "an integer", value);
        }
        if (length < 0) {
          throw new errors.ERR_BUFFER_OUT_OF_BOUNDS();
        }
        throw new errors.ERR_OUT_OF_RANGE(
          type || "offset",
          `>= ${type ? 1 : 0} and <= ${length}`,
          value
        );
      }
      var INVALID_BASE64_RE = /[^+/0-9A-Za-z-_]/g;
      function base64clean(str) {
        str = str.split("=")[0];
        str = str.trim().replace(INVALID_BASE64_RE, "");
        if (str.length < 2) return "";
        while (str.length % 4 !== 0) {
          str = str + "=";
        }
        return str;
      }
      function utf8ToBytes2(string, units2) {
        units2 = units2 || Infinity;
        let codePoint;
        const length = string.length;
        let leadSurrogate = null;
        const bytes = [];
        for (let i = 0; i < length; ++i) {
          codePoint = string.charCodeAt(i);
          if (codePoint > 55295 && codePoint < 57344) {
            if (!leadSurrogate) {
              if (codePoint > 56319) {
                if ((units2 -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              } else if (i + 1 === length) {
                if ((units2 -= 3) > -1) bytes.push(239, 191, 189);
                continue;
              }
              leadSurrogate = codePoint;
              continue;
            }
            if (codePoint < 56320) {
              if ((units2 -= 3) > -1) bytes.push(239, 191, 189);
              leadSurrogate = codePoint;
              continue;
            }
            codePoint = (leadSurrogate - 55296 << 10 | codePoint - 56320) + 65536;
          } else if (leadSurrogate) {
            if ((units2 -= 3) > -1) bytes.push(239, 191, 189);
          }
          leadSurrogate = null;
          if (codePoint < 128) {
            if ((units2 -= 1) < 0) break;
            bytes.push(codePoint);
          } else if (codePoint < 2048) {
            if ((units2 -= 2) < 0) break;
            bytes.push(
              codePoint >> 6 | 192,
              codePoint & 63 | 128
            );
          } else if (codePoint < 65536) {
            if ((units2 -= 3) < 0) break;
            bytes.push(
              codePoint >> 12 | 224,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else if (codePoint < 1114112) {
            if ((units2 -= 4) < 0) break;
            bytes.push(
              codePoint >> 18 | 240,
              codePoint >> 12 & 63 | 128,
              codePoint >> 6 & 63 | 128,
              codePoint & 63 | 128
            );
          } else {
            throw new Error("Invalid code point");
          }
        }
        return bytes;
      }
      function asciiToBytes(str) {
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          byteArray.push(str.charCodeAt(i) & 255);
        }
        return byteArray;
      }
      function utf16leToBytes(str, units2) {
        let c, hi2, lo;
        const byteArray = [];
        for (let i = 0; i < str.length; ++i) {
          if ((units2 -= 2) < 0) break;
          c = str.charCodeAt(i);
          hi2 = c >> 8;
          lo = c % 256;
          byteArray.push(lo);
          byteArray.push(hi2);
        }
        return byteArray;
      }
      function base64ToBytes(str) {
        return base64.toByteArray(base64clean(str));
      }
      function blitBuffer(src, dst, offset, length) {
        let i;
        for (i = 0; i < length; ++i) {
          if (i + offset >= dst.length || i >= src.length) break;
          dst[i + offset] = src[i];
        }
        return i;
      }
      function isInstance(obj, type) {
        return obj instanceof type || obj != null && obj.constructor != null && obj.constructor.name != null && obj.constructor.name === type.name;
      }
      function numberIsNaN(obj) {
        return obj !== obj;
      }
      var hexSliceLookupTable = (function() {
        const alphabet = "0123456789abcdef";
        const table = new Array(256);
        for (let i = 0; i < 16; ++i) {
          const i16 = i * 16;
          for (let j = 0; j < 16; ++j) {
            table[i16 + j] = alphabet[i] + alphabet[j];
          }
        }
        return table;
      })();
      function defineBigIntMethod(fn) {
        return typeof BigInt === "undefined" ? BufferBigIntNotDefined : fn;
      }
      function BufferBigIntNotDefined() {
        throw new Error("BigInt not supported");
      }
    }
  });

  // shims/buffer-inject.js
  var import_buffer;
  var init_buffer_inject = __esm({
    "shims/buffer-inject.js"() {
      import_buffer = __toESM(require_buffer());
    }
  });

  // src/zcash-page.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // src/session.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var SKEY = "starport_session";
  async function getSession() {
    const r = await chrome.storage.session.get(SKEY);
    const s = r[SKEY];
    if (!s || !s.mnemonic && !s.rawKey) return null;
    if (Date.now() > s.expiresAt) {
      await chrome.storage.session.remove(SKEY);
      return null;
    }
    if (typeof s.passphrase !== "string") s.passphrase = "";
    if (typeof s.generation !== "number") s.generation = 0;
    return s;
  }

  // src/accounts.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // src/vault.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var te = new TextEncoder();
  var td = new TextDecoder();

  // src/privkeychains.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // src/accounts.ts
  var KEY = "starport_accounts";
  var ACTIVE = "starport_active_account";
  async function listAccounts() {
    const r = await chrome.storage.local.get(KEY);
    const list = r[KEY] ?? [];
    if (!list.length) {
      const main = {
        id: "acct_main",
        name: "Main",
        kind: "derived",
        index: 0,
        createdAt: Date.now()
      };
      await chrome.storage.local.set({ [KEY]: [main], [ACTIVE]: main.id });
      return [main];
    }
    return list;
  }
  async function activeAccount() {
    const list = await listAccounts();
    const r = await chrome.storage.local.get(ACTIVE);
    return list.find((a) => a.id === r[ACTIVE]) ?? list[0];
  }

  // src/zcash-state.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var encoder = new TextEncoder();
  var decoder = new TextDecoder("utf-8", { fatal: true });
  var MAX_DATABASE = 64 * 1024 * 1024;
  function scopeId(scope) {
    if (!["main", "test"].includes(scope.network) || !/^[-a-zA-Z0-9_]{1,128}$/.test(scope.walletId)) throw new Error("Invalid shielded wallet scope");
    return `starport-zcash-v1:${scope.network}:${scope.walletId}`;
  }
  function revision(n) {
    if (!Number.isSafeInteger(n) || n < 1) throw new Error("Invalid shielded checkpoint revision");
  }
  function txids(ids) {
    if (!Array.isArray(ids) || ids.length > 256 || ids.some((id2) => typeof id2 !== "string" || !/^[0-9a-f]{64}$/.test(id2)) || new Set(ids).size !== ids.length) throw new Error("Invalid shielded transaction references");
  }
  async function keyFor(seed, scope, salt) {
    if (seed.length !== 64) throw new Error("Shielded storage requires the 64-byte wallet seed");
    const copy = new Uint8Array(seed);
    let material;
    try {
      material = await crypto.subtle.importKey("raw", copy, "HKDF", false, ["deriveKey"]);
    } finally {
      copy.fill(0);
    }
    return crypto.subtle.deriveKey({ name: "HKDF", hash: "SHA-256", salt: new Uint8Array(salt), info: encoder.encode(scopeId(scope)) }, material, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function sealZcashCheckpoint(scope, state, seed) {
    revision(state.revision);
    txids(state.pendingTxids);
    if (!(state.database instanceof Uint8Array) || !state.database.length || state.database.length > MAX_DATABASE) throw new Error("Shielded database exceeds supported checkpoint size");
    const meta = encoder.encode(JSON.stringify({ pendingTxids: state.pendingTxids }));
    const plain = new Uint8Array(4 + meta.length + state.database.length);
    new DataView(plain.buffer).setUint32(0, meta.length);
    plain.set(meta, 4);
    plain.set(state.database, 4 + meta.length);
    const salt = crypto.getRandomValues(new Uint8Array(32)), iv = crypto.getRandomValues(new Uint8Array(12));
    try {
      const key = await keyFor(seed, scope, salt);
      const ciphertext = await crypto.subtle.encrypt({ name: "AES-GCM", iv, additionalData: encoder.encode(`${scopeId(scope)}:${state.revision}`) }, key, plain);
      return { version: 1, revision: state.revision, salt, iv, ciphertext };
    } finally {
      plain.fill(0);
      meta.fill(0);
    }
  }
  async function openZcashCheckpoint(scope, record, seed) {
    revision(record.revision);
    if (record.version !== 1 || record.salt?.length !== 32 || record.iv?.length !== 12 || !(record.ciphertext instanceof ArrayBuffer) || record.ciphertext.byteLength > MAX_DATABASE + 32768) throw new Error("Invalid shielded checkpoint");
    const key = await keyFor(seed, scope, record.salt);
    let plain;
    try {
      plain = new Uint8Array(await crypto.subtle.decrypt({ name: "AES-GCM", iv: new Uint8Array(record.iv), additionalData: encoder.encode(`${scopeId(scope)}:${record.revision}`) }, key, record.ciphertext));
      if (plain.length < 5) throw new Error("Empty checkpoint");
      const length = new DataView(plain.buffer).getUint32(0);
      if (length > 32768 || length + 4 >= plain.length) throw new Error("Invalid checkpoint metadata");
      const meta = JSON.parse(decoder.decode(plain.subarray(4, 4 + length)));
      txids(meta.pendingTxids);
      return { revision: record.revision, database: plain.slice(4 + length), pendingTxids: meta.pendingTxids };
    } catch {
      throw new Error("Shielded checkpoint authentication or decoding failed");
    } finally {
      plain?.fill(0);
    }
  }
  async function openZcashStore(factory = indexedDB) {
    const db = await new Promise((resolve, reject) => {
      const request = factory.open("starport-shielded-zcash", 1);
      request.onupgradeneeded = () => request.result.createObjectStore("checkpoints");
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
      request.onblocked = () => reject(new Error("Close other shielded wallet views to update storage"));
    });
    db.onversionchange = () => db.close();
    return {
      close() {
        db.close();
      },
      read(scope) {
        return new Promise((resolve, reject) => {
          const transaction = db.transaction("checkpoints", "readonly"), request = transaction.objectStore("checkpoints").get(scopeId(scope));
          transaction.oncomplete = () => resolve(request.result ?? null);
          transaction.onabort = () => reject(transaction.error ?? new Error("Shielded storage read failed"));
        });
      },
      commit(scope, expectedRevision, record) {
        revision(record.revision);
        if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0 || record.revision !== expectedRevision + 1) return Promise.reject(new Error("Invalid checkpoint sequence"));
        return new Promise((resolve, reject) => {
          const transaction = db.transaction("checkpoints", "readwrite", { durability: "strict" }), store = transaction.objectStore("checkpoints");
          let conflict = false;
          const request = store.get(scopeId(scope));
          request.onsuccess = () => {
            if ((request.result?.revision ?? 0) !== expectedRevision) {
              conflict = true;
              transaction.abort();
              return;
            }
            store.put(record, scopeId(scope));
          };
          transaction.oncomplete = () => resolve();
          transaction.onabort = () => reject(conflict ? new Error("Shielded checkpoint changed in another view; reload before continuing") : transaction.error ?? new Error("Shielded checkpoint write failed"));
        });
      }
    };
  }
  async function checkpointAuthorizedZcash(wallet, scope, seed, store, expectedRevision, pendingTxids, resolvedTxids = []) {
    txids(resolvedTxids);
    const database = await wallet.db_to_bytes();
    try {
      const next = expectedRevision + 1;
      let retained = pendingTxids;
      if (expectedRevision > 0) {
        const previous = await store.read(scope);
        if (!previous || previous.revision !== expectedRevision) throw new Error("Shielded checkpoint changed; reload before continuing");
        const opened = await openZcashCheckpoint(scope, previous, seed);
        try {
          retained = [.../* @__PURE__ */ new Set([...opened.pendingTxids, ...pendingTxids])].filter((id2) => !resolvedTxids.includes(id2));
        } finally {
          opened.database.fill(0);
        }
      }
      const envelope = await sealZcashCheckpoint(scope, { revision: next, database, pendingTxids: retained }, seed);
      await store.commit(scope, expectedRevision, envelope);
      return next;
    } finally {
      database.fill(0);
    }
  }

  // src/zcash-runtime.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // node_modules/@scure/bip39/index.js
  init_define_import_meta_env();
  init_buffer_inject();

  // node_modules/@scure/bip39/node_modules/@noble/hashes/pbkdf2.js
  init_define_import_meta_env();
  init_buffer_inject();

  // node_modules/@scure/bip39/node_modules/@noble/hashes/hmac.js
  init_define_import_meta_env();
  init_buffer_inject();

  // node_modules/@scure/bip39/node_modules/@noble/hashes/utils.js
  init_define_import_meta_env();
  init_buffer_inject();
  function isBytes(a) {
    return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array" && "BYTES_PER_ELEMENT" in a && a.BYTES_PER_ELEMENT === 1;
  }
  var atitle = (title) => title ? `"${title}" ` : "";
  function anumber(n, title = "") {
    if (typeof n !== "number")
      throw new TypeError(atitle(title) + "expected number, got " + typeof n);
    if (!Number.isSafeInteger(n) || n < 0)
      throw new RangeError(atitle(title) + "expected integer >= 0, got " + n);
    return n;
  }
  function abytes(value, length, title = "") {
    if (isBytes(value) && (length === void 0 || value.length === length))
      return value;
    if (length !== void 0)
      anumber(length, "length");
    const bytes = isBytes(value);
    const ofLen = length !== void 0 ? ` of length ${length}` : "";
    const got = bytes ? `length=${value.length}` : `type=${typeof value}`;
    const message = atitle(title) + "expected Uint8Array" + ofLen + ", got " + got;
    if (!bytes)
      throw new TypeError(message);
    throw new RangeError(message);
  }
  function ahash(h) {
    if (typeof h !== "function" || typeof h.create !== "function")
      throw new TypeError("expected hash wrapped by utils.createHasher");
    anumber(h.outputLen);
    anumber(h.blockLen);
    if (h.outputLen < 1 || h.blockLen < 1)
      throw new Error("hash blockLen / outputLen must be >= 1");
  }
  var aobject = (value, label) => {
    if (value === null || typeof value !== "object" || Array.isArray(value))
      throw new TypeError((label === "object" ? "" : `"${label}" `) + "expected object, got type=" + typeof value);
  };
  var aopts = (value, label) => {
    aobject(value, label);
    const proto = Object.getPrototypeOf(value);
    if (proto !== Object.prototype && proto !== null)
      throw new TypeError(`"${label}" expected plain object`);
    if (Object.hasOwn(value, "__proto__"))
      throw new TypeError(`"${label}.__proto__" is not allowed`);
  };
  function aexists(instance, checkFinished = true) {
    if (instance.destroyed)
      throw new Error("hash was destroyed");
    if (checkFinished && instance.finished)
      throw new Error("digest() was already called");
  }
  function aoutput(out, instance) {
    abytes(out, void 0, "output");
    const min = instance.outputLen;
    if (!(out.length >= min)) {
      throw new RangeError('"output" expected length >= ' + min);
    }
  }
  function clean(...arrays) {
    for (let i = 0; i < arrays.length; i++) {
      arrays[i].fill(0);
    }
  }
  function createView(arr) {
    return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
  }
  function nextTick(onReject) {
    const host = globalThis;
    if (typeof host.scheduler?.yield === "function") {
      const promise = host.scheduler.yield();
      if (onReject)
        promise.catch(onReject);
      return promise;
    }
    return new Promise((resolve) => host.setTimeout(resolve, 0));
  }
  async function asyncLoop(iters, tick, cb, onReject) {
    anumber(iters, "iters");
    anumber(tick, "tick");
    if (typeof cb !== "function")
      throw new TypeError("callback must be a function");
    let ts = Date.now();
    for (let i = 0; i < iters; i++) {
      cb(i);
      const diff = Date.now() - ts;
      if (diff >= 0 && diff < tick)
        continue;
      await nextTick(onReject);
      ts = Date.now();
    }
  }
  function utf8ToBytes(str) {
    if (typeof str !== "string")
      throw new TypeError("string expected");
    const encoded = new TextEncoder().encode(str);
    try {
      return new Uint8Array(encoded);
    } finally {
      clean(encoded);
    }
  }
  function kdfInputToBytes(data, errorTitle = "") {
    if (typeof data === "string")
      return utf8ToBytes(data);
    return abytes(data, void 0, errorTitle);
  }
  function checkOpts(defaults, opts, title = "opts") {
    aopts(defaults, "defaults");
    if (opts !== void 0)
      aopts(opts, title);
    const merged = Object.assign(/* @__PURE__ */ Object.create(null), defaults, opts);
    return merged;
  }
  function createHasher(hashCons, info = {}) {
    if (typeof hashCons !== "function")
      throw new TypeError('"hashCons" expected function, got type=' + typeof hashCons);
    info = checkOpts({}, info, "info");
    const hashC = (msg, opts) => hashCons(opts).update(msg).digest();
    const tmp = hashCons(void 0);
    hashC.outputLen = tmp.outputLen;
    hashC.blockLen = tmp.blockLen;
    hashC.canXOF = tmp.canXOF;
    hashC.create = (opts) => hashCons(opts);
    Object.assign(hashC, info);
    return Object.freeze(hashC);
  }
  var oidNist = (suffix) => ({
    // Current NIST hashAlgs suffixes used here fit in one DER subidentifier octet.
    // Larger suffix values would need base-128 OID encoding and a different length byte.
    oid: Uint8Array.from([6, 9, 96, 134, 72, 1, 101, 3, 4, 2, suffix])
  });

  // node_modules/@scure/bip39/node_modules/@noble/hashes/hmac.js
  var _HMAC = class {
    oHash;
    iHash;
    blockLen;
    outputLen;
    canXOF = false;
    finished = false;
    destroyed = false;
    constructor(hash, key) {
      ahash(hash);
      abytes(key, void 0, "key");
      this.iHash = hash.create();
      if (typeof this.iHash.update !== "function")
        throw new Error("expected Hash instance");
      this.blockLen = this.iHash.blockLen;
      this.outputLen = this.iHash.outputLen;
      const blockLen = this.blockLen;
      const pad = new Uint8Array(blockLen);
      pad.set(key.length > blockLen ? hash.create().update(key).digest() : key);
      for (let i = 0; i < pad.length; i++)
        pad[i] ^= 54;
      this.iHash.update(pad);
      this.oHash = hash.create();
      for (let i = 0; i < pad.length; i++)
        pad[i] ^= 54 ^ 92;
      this.oHash.update(pad);
      clean(pad);
    }
    update(buf) {
      aexists(this);
      this.iHash.update(buf);
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const buf = out.subarray(0, this.outputLen);
      this.iHash.digestInto(buf);
      this.oHash.update(buf);
      this.oHash.digestInto(buf);
      this.destroy();
    }
    digest() {
      const out = new Uint8Array(this.oHash.outputLen);
      this.digestInto(out);
      return out;
    }
    _cloneInto(to) {
      to ||= Object.create(Object.getPrototypeOf(this), {});
      const { oHash, iHash, finished, destroyed, blockLen, outputLen, canXOF } = this;
      to = to;
      to.finished = finished;
      to.destroyed = destroyed;
      to.blockLen = blockLen;
      to.outputLen = outputLen;
      to.canXOF = canXOF;
      to.oHash = oHash._cloneInto(to.oHash);
      to.iHash = iHash._cloneInto(to.iHash);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
    destroy() {
      this.destroyed = true;
      this.oHash.destroy();
      this.iHash.destroy();
    }
  };
  var hmac = /* @__PURE__ */ (() => {
    const hmac_ = ((hash, key, message) => new _HMAC(hash, key).update(message).digest());
    hmac_.create = (hash, key) => new _HMAC(hash, key);
    return hmac_;
  })();

  // node_modules/@scure/bip39/node_modules/@noble/hashes/pbkdf2.js
  function pbkdf2Init(hash, _password, _salt, _opts) {
    ahash(hash);
    const opts = checkOpts({ dkLen: 32, asyncTick: 10 }, _opts);
    const { c, dkLen, asyncTick } = opts;
    anumber(c, "c");
    anumber(dkLen, "dkLen");
    anumber(asyncTick, "asyncTick");
    if (c < 1)
      throw new Error('"c" (iterations) must be >= 1');
    if (dkLen < 1)
      throw new Error('"dkLen" must be >= 1');
    if (dkLen > (2 ** 32 - 1) * hash.outputLen)
      throw new Error("derived key too long");
    const p = kdfInputToBytes(_password, "password");
    try {
      const s = kdfInputToBytes(_salt, "salt");
      try {
        const DK = new Uint8Array(dkLen);
        const { iHash, oHash, outputLen } = hmac.create(hash, p);
        const u = new Uint8Array(outputLen);
        const eng = pbkdf2Engine(iHash, oHash, s, u);
        return { c, dkLen, asyncTick, DK, outputLen, eng };
      } finally {
        if (typeof _salt === "string")
          clean(s);
      }
    } finally {
      if (typeof _password === "string")
        clean(p);
    }
  }
  function pbkdf2Engine(iHash, oHash, salt, u) {
    const counter = new Uint8Array(4);
    const view = createView(counter);
    const salted = iHash._cloneInto().update(salt);
    const work = oHash._cloneInto();
    const iClone = iHash._cloneInto;
    const oClone = oHash._cloneInto;
    return {
      u1: (ti, Ti) => {
        view.setInt32(0, ti, false);
        salted._cloneInto(work).update(counter).digestInto(u);
        oHash._cloneInto(work).update(u).digestInto(u);
        Ti.set(u.subarray(0, Ti.length));
      },
      // Whole `F` inner loop for the sync variant: one optimized function owns the hot loop.
      rounds: (c, Ti) => {
        for (let ui = 1; ui < c; ui++) {
          iClone.call(iHash, work).update(u).digestInto(u);
          oClone.call(oHash, work).update(u).digestInto(u);
          for (let i = 0; i < Ti.length; i++)
            Ti[i] ^= u[i];
        }
      },
      output: (DK) => {
        iHash.destroy();
        oHash.destroy();
        salted.destroy();
        work.destroy();
        clean(u);
        return DK;
      }
    };
  }
  async function pbkdf2Async(hash, password, salt, opts) {
    const { c, dkLen, asyncTick, DK, outputLen, eng } = pbkdf2Init(hash, password, salt, opts);
    const abort = () => {
      eng.output(DK);
      clean(DK);
    };
    for (let ti = 1, pos = 0; pos < dkLen; ti++, pos += outputLen) {
      const Ti = DK.subarray(pos, pos + outputLen);
      eng.u1(ti, Ti);
      await asyncLoop(c - 1, asyncTick, () => {
        eng.rounds(2, Ti);
      }, abort);
    }
    return eng.output(DK);
  }

  // node_modules/@scure/bip39/node_modules/@noble/hashes/sha2.js
  init_define_import_meta_env();
  init_buffer_inject();

  // node_modules/@scure/bip39/node_modules/@noble/hashes/_md.js
  init_define_import_meta_env();
  init_buffer_inject();

  // node_modules/@scure/bip39/node_modules/@noble/hashes/_u64.js
  init_define_import_meta_env();
  init_buffer_inject();
  var U32_MASK64 = /* @__PURE__ */ (() => BigInt(2 ** 32 - 1))();
  var _32n = /* @__PURE__ */ BigInt(32);
  function fromBig(n, le = false) {
    if (le)
      return { h: Number(n & U32_MASK64), l: Number(n >> _32n & U32_MASK64) };
    return { h: Number(n >> _32n & U32_MASK64) | 0, l: Number(n & U32_MASK64) | 0 };
  }
  function split(lst, le = false) {
    const len = lst.length;
    let Ah = new Uint32Array(len);
    let Al = new Uint32Array(len);
    for (let i = 0; i < len; i++) {
      const { h, l } = fromBig(lst[i], le);
      [Ah[i], Al[i]] = [h, l];
    }
    return [Ah, Al];
  }
  var fromNumH = (n) => n / 2 ** 32 | 0;
  var fromNumL = (n) => n >>> 0;
  function setU64FromNum(view, byteOffset, n, isLE) {
    const h = fromNumH(n);
    const l = fromNumL(n);
    view.setUint32(byteOffset, isLE ? l : h, isLE);
    view.setUint32(byteOffset + 4, isLE ? h : l, isLE);
  }
  var shrSH = (h, _l, s) => h >>> s;
  var shrSL = (h, l, s) => h << 32 - s | l >>> s;
  var rotrSH = (h, l, s) => h >>> s | l << 32 - s;
  var rotrSL = (h, l, s) => h << 32 - s | l >>> s;
  var rotrBH = (h, l, s) => h << 64 - s | l >>> s - 32;
  var rotrBL = (h, l, s) => h >>> s - 32 | l << 64 - s;
  function add(Ah, Al, Bh, Bl) {
    const l = (Al >>> 0) + (Bl >>> 0);
    return { h: Ah + Bh + (l / 2 ** 32 | 0) | 0, l: l | 0 };
  }
  var add3L = (Al, Bl, Cl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0);
  var add3H = (low, Ah, Bh, Ch) => Ah + Bh + Ch + (low / 2 ** 32 | 0) | 0;
  var add4L = (Al, Bl, Cl, Dl) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0);
  var add4H = (low, Ah, Bh, Ch, Dh) => Ah + Bh + Ch + Dh + (low / 2 ** 32 | 0) | 0;
  var add5L = (Al, Bl, Cl, Dl, El) => (Al >>> 0) + (Bl >>> 0) + (Cl >>> 0) + (Dl >>> 0) + (El >>> 0);
  var add5H = (low, Ah, Bh, Ch, Dh, Eh) => Ah + Bh + Ch + Dh + Eh + (low / 2 ** 32 | 0) | 0;

  // node_modules/@scure/bip39/node_modules/@noble/hashes/_md.js
  var HashMD = class {
    blockLen;
    outputLen;
    canXOF = false;
    padOffset;
    isLE;
    // For partial updates less than block size
    buffer;
    view;
    finished = false;
    length = 0;
    pos = 0;
    destroyed = false;
    constructor(blockLen, outputLen, padOffset, isLE) {
      this.blockLen = blockLen;
      this.outputLen = outputLen;
      this.padOffset = padOffset;
      this.isLE = isLE;
      this.buffer = new Uint8Array(blockLen);
      this.view = createView(this.buffer);
    }
    update(data) {
      aexists(this);
      abytes(data);
      const { view, buffer, blockLen } = this;
      const len = data.length;
      let processed = false;
      for (let pos = 0; pos < len; ) {
        const take = Math.min(blockLen - this.pos, len - pos);
        if (take === blockLen) {
          const dataView = createView(data);
          for (; blockLen <= len - pos; pos += blockLen)
            this.process(dataView, pos);
          processed = true;
          continue;
        }
        buffer.set(pos === 0 && take === len ? data : data.subarray(pos, pos + take), this.pos);
        this.pos += take;
        pos += take;
        if (this.pos === blockLen) {
          this.process(view, 0);
          this.pos = 0;
          processed = true;
        }
      }
      this.length += data.length;
      if (processed)
        this.roundClean();
      return this;
    }
    digestInto(out) {
      aexists(this);
      aoutput(out, this);
      this.finished = true;
      const { buffer, view, blockLen, isLE } = this;
      let { pos } = this;
      buffer[pos++] = 128;
      buffer.fill(0, pos);
      if (this.padOffset > blockLen - pos) {
        this.process(view, 0);
        buffer.fill(0);
      }
      setU64FromNum(view, blockLen - 8, this.length * 8, isLE);
      this.process(view, 0);
      this.roundClean();
      const oview = out === buffer ? view : createView(out);
      const len = this.outputLen;
      const outLen = len / 4;
      const state = this.get();
      if (len % 4 || outLen > state.length)
        throw new Error("invalid outputLen");
      for (let i = 0; i < outLen; i++)
        oview.setUint32(4 * i, state[i], isLE);
    }
    digest() {
      const { buffer, outputLen } = this;
      this.digestInto(buffer);
      const res = buffer.slice(0, outputLen);
      this.destroy();
      return res;
    }
    _cloneIntoMeta(to) {
      const { buffer, length, finished, destroyed, pos } = this;
      to.destroyed = destroyed;
      to.finished = finished;
      to.length = length;
      to.pos = pos;
      if (pos)
        to.buffer.set(buffer);
      return to;
    }
    clone() {
      return this._cloneInto();
    }
  };
  var SHA512_IV = /* @__PURE__ */ Uint32Array.from([
    1779033703,
    4089235720,
    3144134277,
    2227873595,
    1013904242,
    4271175723,
    2773480762,
    1595750129,
    1359893119,
    2917565137,
    2600822924,
    725511199,
    528734635,
    4215389547,
    1541459225,
    327033209
  ]);

  // node_modules/@scure/bip39/node_modules/@noble/hashes/sha2.js
  var K512 = /* @__PURE__ */ (() => split([
    "0x428a2f98d728ae22",
    "0x7137449123ef65cd",
    "0xb5c0fbcfec4d3b2f",
    "0xe9b5dba58189dbbc",
    "0x3956c25bf348b538",
    "0x59f111f1b605d019",
    "0x923f82a4af194f9b",
    "0xab1c5ed5da6d8118",
    "0xd807aa98a3030242",
    "0x12835b0145706fbe",
    "0x243185be4ee4b28c",
    "0x550c7dc3d5ffb4e2",
    "0x72be5d74f27b896f",
    "0x80deb1fe3b1696b1",
    "0x9bdc06a725c71235",
    "0xc19bf174cf692694",
    "0xe49b69c19ef14ad2",
    "0xefbe4786384f25e3",
    "0x0fc19dc68b8cd5b5",
    "0x240ca1cc77ac9c65",
    "0x2de92c6f592b0275",
    "0x4a7484aa6ea6e483",
    "0x5cb0a9dcbd41fbd4",
    "0x76f988da831153b5",
    "0x983e5152ee66dfab",
    "0xa831c66d2db43210",
    "0xb00327c898fb213f",
    "0xbf597fc7beef0ee4",
    "0xc6e00bf33da88fc2",
    "0xd5a79147930aa725",
    "0x06ca6351e003826f",
    "0x142929670a0e6e70",
    "0x27b70a8546d22ffc",
    "0x2e1b21385c26c926",
    "0x4d2c6dfc5ac42aed",
    "0x53380d139d95b3df",
    "0x650a73548baf63de",
    "0x766a0abb3c77b2a8",
    "0x81c2c92e47edaee6",
    "0x92722c851482353b",
    "0xa2bfe8a14cf10364",
    "0xa81a664bbc423001",
    "0xc24b8b70d0f89791",
    "0xc76c51a30654be30",
    "0xd192e819d6ef5218",
    "0xd69906245565a910",
    "0xf40e35855771202a",
    "0x106aa07032bbd1b8",
    "0x19a4c116b8d2d0c8",
    "0x1e376c085141ab53",
    "0x2748774cdf8eeb99",
    "0x34b0bcb5e19b48a8",
    "0x391c0cb3c5c95a63",
    "0x4ed8aa4ae3418acb",
    "0x5b9cca4f7763e373",
    "0x682e6ff3d6b2b8a3",
    "0x748f82ee5defb2fc",
    "0x78a5636f43172f60",
    "0x84c87814a1f0ab72",
    "0x8cc702081a6439ec",
    "0x90befffa23631e28",
    "0xa4506cebde82bde9",
    "0xbef9a3f7b2c67915",
    "0xc67178f2e372532b",
    "0xca273eceea26619c",
    "0xd186b8c721c0c207",
    "0xeada7dd6cde0eb1e",
    "0xf57d4f7fee6ed178",
    "0x06f067aa72176fba",
    "0x0a637dc5a2c898a6",
    "0x113f9804bef90dae",
    "0x1b710b35131c471b",
    "0x28db77f523047d84",
    "0x32caab7b40c72493",
    "0x3c9ebe0a15c9bebc",
    "0x431d67c49c100d4c",
    "0x4cc5d4becb3e42b6",
    "0x597f299cfc657e2a",
    "0x5fcb6fab3ad6faec",
    "0x6c44198c4a475817"
  ].map((n) => BigInt(n))))();
  var SHA512_Kh = /* @__PURE__ */ (() => K512[0])();
  var SHA512_Kl = /* @__PURE__ */ (() => K512[1])();
  var SHA512_W_H = /* @__PURE__ */ new Uint32Array(80);
  var SHA512_W_L = /* @__PURE__ */ new Uint32Array(80);
  var SHA2_64B = class extends HashMD {
    // We cannot use array here since array allows indexing by variable
    // which means optimizer/compiler cannot use registers.
    // h -- high 32 bits, l -- low 32 bits
    // Numeric initializers matter: starting the fields as `undefined` changes
    // V8's field representation and slows hashing down (measured on sha256).
    Ah = 0;
    Al = 0;
    Bh = 0;
    Bl = 0;
    Ch = 0;
    Cl = 0;
    Dh = 0;
    Dl = 0;
    Eh = 0;
    El = 0;
    Fh = 0;
    Fl = 0;
    Gh = 0;
    Gl = 0;
    Hh = 0;
    Hl = 0;
    constructor(outputLen, IV) {
      super(128, outputLen, 16, false);
      this.Ah = IV[0] | 0;
      this.Al = IV[1] | 0;
      this.Bh = IV[2] | 0;
      this.Bl = IV[3] | 0;
      this.Ch = IV[4] | 0;
      this.Cl = IV[5] | 0;
      this.Dh = IV[6] | 0;
      this.Dl = IV[7] | 0;
      this.Eh = IV[8] | 0;
      this.El = IV[9] | 0;
      this.Fh = IV[10] | 0;
      this.Fl = IV[11] | 0;
      this.Gh = IV[12] | 0;
      this.Gl = IV[13] | 0;
      this.Hh = IV[14] | 0;
      this.Hl = IV[15] | 0;
    }
    // prettier-ignore
    get() {
      const { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
      return [Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl];
    }
    // prettier-ignore
    set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl) {
      this.Ah = Ah | 0;
      this.Al = Al | 0;
      this.Bh = Bh | 0;
      this.Bl = Bl | 0;
      this.Ch = Ch | 0;
      this.Cl = Cl | 0;
      this.Dh = Dh | 0;
      this.Dl = Dl | 0;
      this.Eh = Eh | 0;
      this.El = El | 0;
      this.Fh = Fh | 0;
      this.Fl = Fl | 0;
      this.Gh = Gh | 0;
      this.Gl = Gl | 0;
      this.Hh = Hh | 0;
      this.Hl = Hl | 0;
    }
    _cloneInto(to) {
      (to ||= new this.constructor()).set(...this.get());
      return this._cloneIntoMeta(to);
    }
    process(view, offset) {
      for (let i = 0; i < 16; i++, offset += 4) {
        SHA512_W_H[i] = view.getUint32(offset);
        SHA512_W_L[i] = view.getUint32(offset += 4);
      }
      for (let i = 16; i < 80; i++) {
        const W15h = SHA512_W_H[i - 15] | 0;
        const W15l = SHA512_W_L[i - 15] | 0;
        const s0h = rotrSH(W15h, W15l, 1) ^ rotrSH(W15h, W15l, 8) ^ shrSH(W15h, W15l, 7);
        const s0l = rotrSL(W15h, W15l, 1) ^ rotrSL(W15h, W15l, 8) ^ shrSL(W15h, W15l, 7);
        const W2h = SHA512_W_H[i - 2] | 0;
        const W2l = SHA512_W_L[i - 2] | 0;
        const s1h = rotrSH(W2h, W2l, 19) ^ rotrBH(W2h, W2l, 61) ^ shrSH(W2h, W2l, 6);
        const s1l = rotrSL(W2h, W2l, 19) ^ rotrBL(W2h, W2l, 61) ^ shrSL(W2h, W2l, 6);
        const SUMl = add4L(s0l, s1l, SHA512_W_L[i - 7], SHA512_W_L[i - 16]);
        const SUMh = add4H(SUMl, s0h, s1h, SHA512_W_H[i - 7], SHA512_W_H[i - 16]);
        SHA512_W_H[i] = SUMh | 0;
        SHA512_W_L[i] = SUMl | 0;
      }
      let { Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl } = this;
      for (let i = 0; i < 80; i++) {
        const sigma1h = rotrSH(Eh, El, 14) ^ rotrSH(Eh, El, 18) ^ rotrBH(Eh, El, 41);
        const sigma1l = rotrSL(Eh, El, 14) ^ rotrSL(Eh, El, 18) ^ rotrBL(Eh, El, 41);
        const CHIh = Eh & Fh ^ ~Eh & Gh;
        const CHIl = El & Fl ^ ~El & Gl;
        const T1ll = add5L(Hl, sigma1l, CHIl, SHA512_Kl[i], SHA512_W_L[i]);
        const T1h = add5H(T1ll, Hh, sigma1h, CHIh, SHA512_Kh[i], SHA512_W_H[i]);
        const T1l = T1ll | 0;
        const sigma0h = rotrSH(Ah, Al, 28) ^ rotrBH(Ah, Al, 34) ^ rotrBH(Ah, Al, 39);
        const sigma0l = rotrSL(Ah, Al, 28) ^ rotrBL(Ah, Al, 34) ^ rotrBL(Ah, Al, 39);
        const MAJh = Ah & Bh ^ Ah & Ch ^ Bh & Ch;
        const MAJl = Al & Bl ^ Al & Cl ^ Bl & Cl;
        Hh = Gh | 0;
        Hl = Gl | 0;
        Gh = Fh | 0;
        Gl = Fl | 0;
        Fh = Eh | 0;
        Fl = El | 0;
        ({ h: Eh, l: El } = add(Dh | 0, Dl | 0, T1h | 0, T1l | 0));
        Dh = Ch | 0;
        Dl = Cl | 0;
        Ch = Bh | 0;
        Cl = Bl | 0;
        Bh = Ah | 0;
        Bl = Al | 0;
        const All = add3L(T1l, sigma0l, MAJl);
        Ah = add3H(All, T1h, sigma0h, MAJh);
        Al = All | 0;
      }
      ({ h: Ah, l: Al } = add(this.Ah | 0, this.Al | 0, Ah | 0, Al | 0));
      ({ h: Bh, l: Bl } = add(this.Bh | 0, this.Bl | 0, Bh | 0, Bl | 0));
      ({ h: Ch, l: Cl } = add(this.Ch | 0, this.Cl | 0, Ch | 0, Cl | 0));
      ({ h: Dh, l: Dl } = add(this.Dh | 0, this.Dl | 0, Dh | 0, Dl | 0));
      ({ h: Eh, l: El } = add(this.Eh | 0, this.El | 0, Eh | 0, El | 0));
      ({ h: Fh, l: Fl } = add(this.Fh | 0, this.Fl | 0, Fh | 0, Fl | 0));
      ({ h: Gh, l: Gl } = add(this.Gh | 0, this.Gl | 0, Gh | 0, Gl | 0));
      ({ h: Hh, l: Hl } = add(this.Hh | 0, this.Hl | 0, Hh | 0, Hl | 0));
      this.set(Ah, Al, Bh, Bl, Ch, Cl, Dh, Dl, Eh, El, Fh, Fl, Gh, Gl, Hh, Hl);
    }
    roundClean() {
      clean(SHA512_W_H, SHA512_W_L);
    }
    destroy() {
      this.destroyed = true;
      clean(this.buffer);
      this.set(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0);
    }
  };
  var _SHA512 = class extends SHA2_64B {
    constructor() {
      super(64, SHA512_IV);
    }
  };
  var sha512 = /* @__PURE__ */ createHasher(
    () => new _SHA512(),
    /* @__PURE__ */ oidNist(3)
  );

  // node_modules/@scure/bip39/index.js
  function isWellFormedUnicode(value) {
    for (let i = 0; i < value.length; i++) {
      const current2 = value.charCodeAt(i);
      if (current2 >= 55296 && current2 <= 56319) {
        if (i + 1 >= value.length)
          return false;
        const next = value.charCodeAt(++i);
        if (next < 56320 || next > 57343)
          return false;
      } else if (current2 >= 56320 && current2 <= 57343) {
        return false;
      }
    }
    return true;
  }
  function nfkd(str) {
    if (typeof str !== "string")
      throw new TypeError("invalid mnemonic type: " + typeof str);
    if (!isWellFormedUnicode(str))
      throw new TypeError("expected well-formed Unicode string");
    return str.normalize("NFKD");
  }
  function normalize(str) {
    const norm = nfkd(str);
    const words = norm.split(" ");
    if (![12, 15, 18, 21, 24].includes(words.length))
      throw new Error("Invalid mnemonic");
    return { nfkd: norm, words };
  }
  var psalt = (passphrase) => {
    if (typeof passphrase !== "string")
      throw new TypeError("invalid passphrase type: " + typeof passphrase);
    return nfkd("mnemonic" + passphrase);
  };
  function mnemonicToSeed(mnemonic, passphrase = "") {
    return pbkdf2Async(sha512, normalize(mnemonic).nfkd, psalt(passphrase), {
      c: 2048,
      dkLen: 64
    });
  }

  // src/zcash-pools.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var SHIELDED_POOLS = ["sapling", "orchard", "ironwood"];
  var balanceKey = (pool) => `${pool}_balance`;
  var poolLabel = {
    sapling: "Sapling",
    orchard: "Orchard",
    ironwood: "Ironwood"
  };
  function normalizePool(pool) {
    if (typeof pool !== "string") return null;
    const name = pool.toLowerCase();
    return SHIELDED_POOLS.includes(name) ? name : null;
  }
  var SHIELDED_POOL_LABELS = SHIELDED_POOLS.map((p) => poolLabel[p]);

  // src/zcash-controller.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // src/zcash-review.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var MAX_ZAT = 2100000000000000n;
  function units(v) {
    if (typeof v !== "string" || !/^(0|[1-9]\d*)$/.test(v)) throw new Error("Invalid Zcash amount");
    const n = BigInt(v);
    if (n > MAX_ZAT) throw new Error("Zcash amount exceeds money supply");
    return n;
  }
  function shielded(pool) {
    if (!normalizePool(pool)) throw new Error("Private send requires a verified shielded pool (" + SHIELDED_POOL_LABELS.join(", ") + ")");
  }
  async function reviewShieldedZcash(description, intent) {
    if (description?.version !== 1 || !Array.isArray(description.steps) || description.steps.length !== 1) throw new Error("Unsupported Zcash proposal shape");
    const step = description.steps[0];
    if (step?.transparent_inputs !== 0) throw new Error("Private send cannot spend transparent inputs");
    if (!Array.isArray(step.payments) || step.payments.length !== 1 || !Array.isArray(step.change) || step.change.length > 16) throw new Error("Unsupported Zcash payments or change");
    const payment = step.payments[0];
    if (!intent.recipient || payment?.recipient !== intent.recipient) throw new Error("Zcash recipient changed");
    shielded(payment.pool);
    const amount = units(payment.amount), requested = units(intent.amount), fee = units(step.fee), maxFee = units(intent.maxFee);
    if (amount === 0n || amount !== requested) throw new Error("Zcash payment amount changed");
    if (fee > maxFee || amount + fee > MAX_ZAT) throw new Error("Zcash fee exceeds approved maximum");
    let total = amount + fee;
    const change = step.change.map((c) => {
      shielded(c?.pool);
      const value = units(c.amount);
      total += value;
      return { pool: c.pool, amount: value.toString() };
    });
    if (total > MAX_ZAT) throw new Error("Invalid Zcash transaction balance");
    const review = { version: 1, recipient: payment.recipient, pool: payment.pool, amount: amount.toString(), fee: fee.toString(), change, transparentInputs: 0 };
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify(review)));
    return { ...review, digest: Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("") };
  }

  // src/zcash-controller.ts
  var ShieldedController = class {
    constructor(deps) {
      this.deps = deps;
      this.revision = deps.revision;
      this.seed = new Uint8Array(deps.seed);
    }
    deps;
    queue = Promise.resolve();
    stopped = false;
    revision;
    seed;
    prepared;
    serial(fn) {
      const result = this.queue.then(fn);
      this.queue = result.catch(() => {
      });
      return result;
    }
    async live() {
      if (this.stopped || !await this.deps.current()) throw new Error("Shielded session changed or locked; reopen the wallet");
    }
    discard() {
      this.prepared?.proposal.free();
      this.prepared = void 0;
    }
    /** Immediately revokes approval. Memory cleanup follows any in-flight proof checkpoint. */
    close() {
      this.stopped = true;
      return this.serial(async () => {
        this.discard();
        this.seed.fill(0);
      });
    }
    async checkpoint(ids = [], resolved = []) {
      try {
        this.revision = await checkpointAuthorizedZcash(
          this.deps.engine,
          this.deps.scope,
          this.seed,
          this.deps.store,
          this.revision,
          ids,
          resolved
        );
      } catch (error) {
        this.stopped = true;
        throw error;
      }
    }
    sync() {
      return this.serial(async () => {
        await this.live();
        this.discard();
        let complete = false;
        try {
          await this.deps.engine.sync();
          complete = true;
        } finally {
          let resolved = [], historyError;
          if (complete && this.deps.resolved) try {
            resolved = await this.deps.resolved();
          } catch (error) {
            historyError = error;
          }
          await this.checkpoint([], resolved);
          if (historyError) throw historyError;
        }
        await this.live();
      });
    }
    read(fn) {
      return this.serial(async () => {
        await this.live();
        const value = await fn();
        await this.live();
        return value;
      });
    }
    prepare(intent) {
      return this.serial(async () => {
        await this.live();
        this.discard();
        if (this.deps.requireNoPending) {
          const state = await restoreShieldedCheckpoint(this.deps.scope, this.seed, this.deps.store);
          if (state) {
            state.database.fill(0);
            if (state.pendingTxids.length) throw new Error("A saved private transaction is unresolved. Sync and check its status before another send. Do not send it again.");
          }
        }
        const bound2 = { ...intent };
        if (!/^[1-9][0-9]*$/.test(bound2.amount) || BigInt(bound2.amount) > 2100000000000000n)
          throw new Error("Invalid Zcash amount");
        const proposal = await this.deps.engine.propose_transfer(this.deps.account, bound2.recipient, BigInt(bound2.amount));
        try {
          const review = await reviewShieldedZcash(proposal.describe(), bound2);
          await this.live();
          const ticket2 = crypto.randomUUID();
          this.prepared = { proposal, intent: bound2, review, ticket: ticket2 };
          return { ticket: ticket2, review: structuredClone(review) };
        } catch (error) {
          proposal.free();
          throw error;
        }
      });
    }
    confirm(ticket2) {
      return this.serial(async () => {
        await this.live();
        const selected = this.prepared;
        if (!selected || selected.ticket !== ticket2) throw new Error("Review this private send again");
        this.prepared = void 0;
        let consumed = false;
        try {
          const checked = await reviewShieldedZcash(selected.proposal.describe(), selected.intent);
          if (checked.digest !== selected.review.digest) throw new Error("Shielded proposal changed");
          const secret2 = await this.deps.secret();
          await this.live();
          consumed = true;
          const raw = await this.deps.engine.create_proposed_transactions_with_passphrase(
            selected.proposal,
            secret2.phrase,
            secret2.passphrase,
            this.deps.index
          );
          if (!(raw instanceof Uint8Array) || raw.length !== 32) {
            this.stopped = true;
            throw new Error("Unexpected shielded transaction count; reopen before continuing");
          }
          const rawId = Array.from(raw, (b) => b.toString(16).padStart(2, "0")).join("");
          const txid = Array.from(raw).reverse().map((b) => b.toString(16).padStart(2, "0")).join("");
          await this.checkpoint([rawId]);
          await this.live();
          try {
            await this.deps.engine.send_authorized_transactions(raw);
            return { txid, status: "submitted" };
          } catch {
            return { txid, status: "broadcast-unknown" };
          }
        } catch (error) {
          if (consumed) this.stopped = true;
          throw error;
        } finally {
          if (!consumed) selected.proposal.free();
        }
      });
    }
  };
  async function restoreShieldedCheckpoint(scope, seed, store) {
    const record = await store.read(scope);
    return record ? openZcashCheckpoint(scope, record, seed) : null;
  }

  // src/zcash-runtime.ts
  var ZCASH_ENDPOINTS = { test: "https://zcash-testnet.chainsafe.dev", main: "https://zcash-mainnet.chainsafe.dev" };
  var MAX = 2100000000000000n;
  function zatoshis(value) {
    if (!/^(0|[1-9]\d*)(\.\d{1,8})?$/.test(value)) throw new Error("Enter a ZEC amount with up to 8 decimal places.");
    const [whole, part = ""] = value.split(".");
    const amount = BigInt(whole) * 100000000n + BigInt(part.padEnd(8, "0"));
    if (amount > MAX) throw new Error("Amount exceeds the Zcash supply");
    return amount.toString();
  }
  function formatZec(value) {
    const n = BigInt(value), sign = n < 0n ? "-" : "", v = n < 0n ? -n : n;
    return sign + (v / 100000000n).toString() + "." + (v % 100000000n).toString().padStart(8, "0");
  }
  function displayTxid(raw) {
    if (!/^[0-9a-f]{64}$/.test(raw)) throw new Error("Invalid Zcash transaction ID");
    return raw.match(/../g).reverse().join("");
  }
  function numeric(value) {
    if (typeof value === "number" && !Number.isSafeInteger(value)) throw new Error("Inexact engine amount");
    if (!["number", "bigint", "string"].includes(typeof value) || !/^\d+$/.test(String(value))) throw new Error("Invalid engine amount");
    const n = BigInt(value);
    if (n > MAX) throw new Error("Invalid engine amount");
    return n;
  }
  function summaryValues(summary, account) {
    if (!summary) return null;
    const balances = summary.account_balances;
    if (!Array.isArray(balances)) throw new Error("Invalid engine balances");
    const balance = balances.find((r) => Array.isArray(r) && r[0] === account)?.[1];
    if (!balance) throw new Error("Active account is missing from the shielded summary");
    const has = (key) => balance instanceof Map ? balance.has(key) : Object.prototype.hasOwnProperty.call(balance, key);
    const get = (key) => numeric(balance instanceof Map ? balance.get(key) : balance[key]);
    const pools = {};
    let shielded2 = 0n;
    for (const pool of SHIELDED_POOLS) {
      const value = has(balanceKey(pool)) ? get(balanceKey(pool)) : 0n;
      pools[pool] = value.toString();
      shielded2 += value;
    }
    const tip = summary.chain_tip_height, scanned = summary.fully_scanned_height;
    if (!Number.isSafeInteger(tip) || !Number.isSafeInteger(scanned) || tip < 0 || scanned < 0 || scanned > tip) throw new Error("Invalid engine scan height");
    return { tip, scanned, pools, spendable: shielded2.toString(), pending: (get("pending_change") + get("pending_spendable")).toString(), transparent: get("unshielded_balance").toString() };
  }
  function resolvedFromHistory(history, summary) {
    if (!summary || summary.scanned !== summary.tip) return [];
    return history.filter((row) => /^[0-9a-f]{64}$/.test(row.txid) && (row.status === "Confirmed" && Number.isSafeInteger(row.confirmations) && row.confirmations >= 10 && Number.isSafeInteger(row.block_height) && row.block_height > 0 && row.block_height <= summary.scanned && summary.tip - row.block_height + 1 >= 10 || row.status === "Expired")).map((row) => row.txid);
  }
  function sameShieldedSession(a, b, now = Date.now()) {
    return !!b && a.expiresAt > now && b.expiresAt > now && b.kind !== "privkey" && ["generation", "kind", "accountId", "index", "mnemonic", "passphrase"].every((k) => a[k] === b[k]);
  }
  var ShieldedRuntime = class _ShieldedRuntime {
    constructor(options) {
      this.options = options;
    }
    options;
    engine;
    controller;
    seed;
    scope;
    account;
    closing;
    static async identity(session, network) {
      if (!["main", "test"].includes(network) || session.kind === "privkey" || !session.mnemonic || !Number.isSafeInteger(session.index) || session.index < 0 || session.index >= 2147483648) throw new Error("Private Zcash requires an unlocked recovery-phrase account. Imported single-chain keys are not supported.");
      const seed = await mnemonicToSeed(session.mnemonic, session.passphrase || "");
      try {
        const bytes = new Uint8Array(seed.length + 4);
        bytes.set(seed);
        new DataView(bytes.buffer).setUint32(seed.length, session.index);
        try {
          const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
          return { network, walletId: Array.from(hash, (b) => b.toString(16).padStart(2, "0")).join("") };
        } finally {
          bytes.fill(0);
        }
      } finally {
        seed.fill(0);
      }
    }
    static async open(options) {
      const r = new _ShieldedRuntime(options);
      try {
        if (!await options.current()) throw new Error("Unlock your wallet first.");
        r.scope = await _ShieldedRuntime.identity(options.session, options.network);
        r.seed = await mnemonicToSeed(options.session.mnemonic, options.session.passphrase || "");
        const restored = await restoreShieldedCheckpoint(r.scope, r.seed, options.store);
        try {
          r.engine = new options.engineModule.WebWallet(options.network, ZCASH_ENDPOINTS[options.network], 10, 10, restored?.database);
        } finally {
          restored?.database.fill(0);
        }
        let revision2 = restored?.revision ?? 0;
        if (restored) {
          const accounts = Array.from(await r.engine.account_ids());
          if (accounts.length !== 1 || !Number.isSafeInteger(accounts[0])) throw new Error("Unexpected shielded account database. Do not reset it.");
          r.account = accounts[0];
        } else {
          const tip = Number(await r.engine.get_latest_block());
          if (!Number.isSafeInteger(tip) || tip < 1) throw new Error("Invalid gateway height");
          const birthday = options.newAccount ? Math.max(0, tip - 10) : options.birthday;
          if (birthday !== void 0 && (!Number.isSafeInteger(birthday) || birthday < 0 || birthday > tip)) throw new Error("Recovery height must be a block at or before the current tip.");
          if (!await options.current()) throw new Error("Wallet session changed.");
          const secret2 = await options.secret();
          r.account = await r.engine.create_account_with_passphrase("Starport", secret2.phrase, secret2.passphrase, options.session.index, birthday);
          revision2 = await checkpointAuthorizedZcash(r.engine, r.scope, r.seed, options.store, 0, []);
        }
        r.controller = new ShieldedController({
          engine: r.engine,
          scope: r.scope,
          seed: r.seed,
          store: options.store,
          revision: revision2,
          account: r.account,
          index: options.session.index,
          current: options.current,
          secret: options.secret,
          requireNoPending: true,
          resolved: async () => {
            const snap = await r.readEngine();
            return resolvedFromHistory(snap.history, snap.summary);
          }
        });
        if (!await options.current()) throw new Error("Wallet session changed.");
        return r;
      } catch (error) {
        await r.close();
        throw error;
      }
    }
    async readEngine() {
      const summary = await this.engine.get_wallet_summary();
      let values;
      try {
        values = summaryValues(summary, this.account);
      } finally {
        summary?.free();
      }
      const history = await this.engine.get_transaction_history(this.account, 256, 0);
      let rows;
      try {
        rows = history.transactions;
        if (!Array.isArray(rows)) throw new Error("Invalid shielded history");
        rows = rows.map((row) => row instanceof Map ? Object.fromEntries(row) : row);
      } finally {
        history.free();
      }
      return { summary: values, history: rows };
    }
    async snapshot() {
      return this.controller.read(async () => {
        const data = await this.readEngine();
        const restored = await restoreShieldedCheckpoint(this.scope, this.seed, this.options.store);
        try {
          return { ...data, address: await this.engine.get_shielded_address(this.account), pendingTxids: restored?.pendingTxids ?? [] };
        } finally {
          restored?.database.fill(0);
        }
      });
    }
    sync() {
      return this.controller.sync();
    }
    prepare(intent) {
      return this.controller.prepare(intent);
    }
    confirm(ticket2) {
      return this.controller.confirm(ticket2);
    }
    close() {
      if (!this.closing) this.closing = (async () => {
        try {
          await this.controller?.close();
        } finally {
          this.engine?.free();
          this.engine = null;
          this.seed?.fill(0);
        }
      })();
      return this.closing;
    }
  };

  // src/html.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // src/locales/index.ts
  init_define_import_meta_env();
  init_buffer_inject();

  // src/i18n.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var DEFAULT_FALLBACK = "en-US";
  var TOKEN = /\{(\w+)\}/g;
  function interpolate(template, params) {
    if (!params) return template;
    return template.replace(TOKEN, (whole, key) => Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : whole);
  }
  function localeChain(locale, fallback = DEFAULT_FALLBACK) {
    const chain = [];
    const push = (code) => {
      if (code && !chain.includes(code)) chain.push(code);
    };
    push(locale);
    push(locale.split("-")[0]);
    push(fallback);
    push(fallback.split("-")[0]);
    return chain;
  }
  function createI18n(opts = {}) {
    let active = opts.locale && opts.locale.length ? opts.locale : DEFAULT_FALLBACK;
    const catalogs = opts.catalogs ?? {};
    const fallback = opts.fallback ?? DEFAULT_FALLBACK;
    function lookup(key) {
      for (const locale of localeChain(active, fallback)) {
        const dict = catalogs[locale];
        if (dict && typeof dict[key] === "string") return dict[key];
      }
      return void 0;
    }
    return {
      t(key, params) {
        const template = lookup(key);
        return template === void 0 ? key : interpolate(template, params);
      },
      setLocale(locale) {
        if (typeof locale === "string" && locale.length) active = locale;
      },
      locale() {
        return active;
      },
      has(key) {
        return lookup(key) !== void 0;
      }
    };
  }

  // src/locales/en.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var en = {
    // ---- shared
    "common.back": "Back",
    "common.saved": "Preferences saved",
    "common.saveFailed": "Could not save. Please try again.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 wallet approval",
    "approval.account": "account",
    "approval.chain": "chain",
    "approval.undecodedTitle": "Not decoded by the wallet \u2014 inspect carefully:",
    "approval.payloadSummary": "Raw request payload",
    "approval.payloadLabel": "payload",
    "approval.reject": "Reject",
    "approval.approve": "Approve",
    "approval.kind.connect": "wants to connect to your wallet",
    "approval.kind.signMessage": "wants you to sign a message",
    "approval.kind.signTransaction": "wants you to approve a transaction",
    "approval.kind.switchChain": "wants to switch your wallet's network (EIP-3326)",
    "approval.kind.addChain": "wants to add a custom EVM network",
    // ---- onboarding + import
    "onboarding.intro": "Create a new wallet or restore one.",
    "onboarding.create": "Create new wallet",
    "onboarding.import": "Import existing phrase",
    "onboarding.advancedPassphrase": "Advanced: add a passphrase (25th word)",
    "onboarding.startingEngine": "Starting key engine\u2026",
    "onboarding.showWords.title": "Your recovery phrase",
    "onboarding.showWords.warn": "Write these {count} words on paper, in order. They ARE the wallet \u2014 anyone who has them has everything, and no one (including us) can recover them for you.",
    "onboarding.showWords.done": "I wrote them down",
    "onboarding.verify.title": "Prove it",
    "onboarding.verify.intro": "Enter the requested words from your written backup \u2014 not from memory.",
    "onboarding.verify.wordPlaceholder": "Word #{index}",
    "onboarding.verify.showAgain": "Show words again",
    "onboarding.verify.check": "Verify",
    "onboarding.verify.mismatch": "One or more words don't match. Check your paper backup.",
    "onboarding.import.title": "Import wallet",
    "onboarding.import.placeholder": "Your 12/24-word phrase",
    "onboarding.import.continue": "Continue",
    "onboarding.setPassword.title": "Set a password",
    "onboarding.setPassword.save": "Save wallet",
    "onboarding.setPassword.encrypting": "Encrypting\u2026",
    "onboarding.setPassword.deriving": "Deriving addresses\u2026",
    "onboarding.setPassword.mismatch": "Passphrases don't match.",
    // ---- send / confirm
    "send.title": "Send",
    "send.intro": "Send to another wallet. Match the network to the recipient.",
    "send.network": "Network",
    "send.recipient": "Recipient address",
    "send.recipientPlaceholder": "Paste wallet address",
    "send.amountPlaceholder": "Amount",
    "send.memoPlaceholder": "Memo (XRP deposits \u2014 paste from the bridge)",
    "send.back": "Back",
    "send.reviewAndSend": "Review & send",
    "send.belowBaseFee": "That fee is below the current base fee \u2014 the transaction would never be included. Raise it before sending.",
    "send.feeConfirm": "{message}\n\nSend anyway?",
    "send.confirm": "Send {amount} to\n{recipient}\n\nvia {network}?\n\nThis cannot be undone.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F NO MEMO attached. If this destination requires a memo (bridge, exchange, or deposit address), the funds may be UNRECOVERABLE without it.",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain minimum for {network} is {minimum} \u2014 bridge deposits below it are refunded, not swapped.",
    // ---- settings hub
    "settings.title": "Settings",
    "settings.intro": "Make this wallet yours.",
    "settings.section.experience": "Your experience",
    "settings.section.security": "Security & privacy",
    "settings.section.networks": "Networks & connections",
    "settings.section.about": "About Starport",
    "settings.display.row": "Language & currency",
    "settings.display.detail": "Display preferences",
    "settings.lock.row": "Auto-lock",
    "settings.password.row": "Change password",
    "settings.password.detail": "Protect this device",
    "settings.sites.row": "Connected sites",
    "settings.sites.detail": "Review or disconnect apps",
    "settings.recovery.group": "Recovery & advanced security",
    "settings.seed.row": "Recovery phrase",
    "settings.seed.detail": "View after entering your password",
    "settings.keys.row": "Private keys",
    "settings.keys.detail": "Export a key for a specific network",
    "settings.passphrase.row": "Extra passphrase",
    "settings.customNetworks.row": "Networks for websites",
    "settings.customNetworks.detail": "Add networks and choose RPCs",
    "settings.rpc.row": "Custom RPC",
    "settings.rpc.detail": "Use your preferred network providers",
    "settings.api.row": "API keys",
    "settings.api.detail": "Manage optional provider access",
    "settings.devnets.row": "Developer networks",
    "settings.devnets.detail": "Devnet & testnet reference guides",
    "settings.network.group": "App connection network",
    "settings.network.row": "Solana-compatible apps",
    "settings.xdex.row": "XDEX connection compatibility",
    "settings.xdex.detail": "Off by default \xB7 connect via Backpack",
    "settings.about.publisher": "Starport is published by Starport LLC.",
    "settings.website.row": "Product website",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Wallet updates",
    "settings.updates.detail": "Version, automatic updates and update status",
    "settings.help.row": "Help & support",
    "settings.help.detail": "Sending, receiving, swaps and backups",
    "settings.privacy.row": "Privacy notice",
    "settings.privacy.detail": "How wallet data is handled",
    "settings.terms.row": "Terms & user agreement",
    "settings.terms.detail": "Effective October 2, 2026",
    "settings.back": "Back",
    // ---- Language & currency (display preferences) screen
    "display.title": "Language & currency",
    "display.intro": "Choose how your wallet reads. These settings do not change your assets or transaction amounts.",
    "display.languageLabel": "Language & region",
    "display.previewNote": "Interface translation is in progress. Any text without a translation is shown in English.",
    "display.currencyLabel": "Portfolio display currency",
    "display.currencyNote": "Portfolio values are estimates. Quotes and fee limits retain their explicitly stated currency. Conversion rates come from CoinGecko; if unavailable, values are labelled USD.",
    "display.save": "Save preferences"
  };

  // src/locales/es.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var es = {
    // ---- shared
    "common.back": "Atr\xE1s",
    "common.saved": "Preferencias guardadas",
    "common.saveFailed": "No se pudo guardar. Int\xE9ntalo de nuevo.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 aprobaci\xF3n de cartera",
    "approval.account": "cuenta",
    "approval.chain": "red",
    "approval.undecodedTitle": "No descifrado por la cartera \u2014 revisa con cuidado:",
    "approval.payloadSummary": "Solicitud sin procesar",
    "approval.payloadLabel": "carga \xFAtil",
    "approval.reject": "Rechazar",
    "approval.approve": "Aprobar",
    "approval.kind.connect": "quiere conectarse a tu cartera",
    "approval.kind.signMessage": "quiere que firmes un mensaje",
    "approval.kind.signTransaction": "quiere que apruebes una transacci\xF3n",
    "approval.kind.switchChain": "quiere cambiar la red de tu cartera (EIP-3326)",
    "approval.kind.addChain": "quiere a\xF1adir una red EVM personalizada",
    // ---- onboarding + import
    "onboarding.intro": "Crea una cartera nueva o restaura una existente.",
    "onboarding.create": "Crear cartera nueva",
    "onboarding.import": "Importar frase existente",
    "onboarding.advancedPassphrase": "Avanzado: a\xF1adir una frase de paso (palabra 25)",
    "onboarding.startingEngine": "Iniciando el motor de claves\u2026",
    "onboarding.showWords.title": "Tu frase de recuperaci\xF3n",
    "onboarding.showWords.warn": "Escribe estas {count} palabras en papel, en orden. SON la cartera: quien las tenga lo tiene todo, y nadie (ni nosotros) puede recuperarlas por ti.",
    "onboarding.showWords.done": "Las he anotado",
    "onboarding.verify.title": "Demu\xE9stralo",
    "onboarding.verify.intro": "Introduce las palabras solicitadas de tu copia escrita, no de memoria.",
    "onboarding.verify.wordPlaceholder": "Palabra n.\xBA {index}",
    "onboarding.verify.showAgain": "Mostrar las palabras otra vez",
    "onboarding.verify.check": "Verificar",
    "onboarding.verify.mismatch": "Una o m\xE1s palabras no coinciden. Revisa tu copia en papel.",
    "onboarding.import.title": "Importar cartera",
    "onboarding.import.placeholder": "Tu frase de 12/24 palabras",
    "onboarding.import.continue": "Continuar",
    "onboarding.setPassword.title": "Establece una contrase\xF1a",
    "onboarding.setPassword.save": "Guardar cartera",
    "onboarding.setPassword.encrypting": "Cifrando\u2026",
    "onboarding.setPassword.deriving": "Derivando direcciones\u2026",
    "onboarding.setPassword.mismatch": "Las frases de paso no coinciden.",
    // ---- send / confirm
    "send.title": "Enviar",
    "send.intro": "Env\xEDa a otra cartera. Haz coincidir la red con el destinatario.",
    "send.network": "Red",
    "send.recipient": "Direcci\xF3n del destinatario",
    "send.recipientPlaceholder": "Pega la direcci\xF3n de la cartera",
    "send.amountPlaceholder": "Importe",
    "send.memoPlaceholder": "Memo (dep\xF3sitos XRP \u2014 p\xE9galo desde el puente)",
    "send.back": "Atr\xE1s",
    "send.reviewAndSend": "Revisar y enviar",
    "send.belowBaseFee": "Esa comisi\xF3n est\xE1 por debajo de la comisi\xF3n base actual: la transacci\xF3n nunca se incluir\xEDa. Aum\xE9ntala antes de enviar.",
    "send.feeConfirm": "{message}\n\n\xBFEnviar de todos modos?",
    "send.confirm": "\xBFEnviar {amount} a\n{recipient}\n\nv\xEDa {network}?\n\nEsto no se puede deshacer.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F SIN MEMO adjunto. Si este destino requiere un memo (puente, exchange o direcci\xF3n de dep\xF3sito), los fondos pueden ser IRRECUPERABLES sin \xE9l.",
    "send.thorMinimum": "\n\n\u2139\uFE0F El m\xEDnimo de THORChain para {network} es {minimum} \u2014 los dep\xF3sitos de puente por debajo de esa cifra se reembolsan, no se intercambian.",
    // ---- settings hub
    "settings.title": "Ajustes",
    "settings.intro": "Haz tuya esta cartera.",
    "settings.section.experience": "Tu experiencia",
    "settings.section.security": "Seguridad y privacidad",
    "settings.section.networks": "Redes y conexiones",
    "settings.section.about": "Acerca de Starport",
    "settings.display.row": "Idioma y moneda",
    "settings.display.detail": "Preferencias de visualizaci\xF3n",
    "settings.lock.row": "Bloqueo autom\xE1tico",
    "settings.password.row": "Cambiar contrase\xF1a",
    "settings.password.detail": "Protege este dispositivo",
    "settings.sites.row": "Sitios conectados",
    "settings.sites.detail": "Revisa o desconecta aplicaciones",
    "settings.recovery.group": "Recuperaci\xF3n y seguridad avanzada",
    "settings.seed.row": "Frase de recuperaci\xF3n",
    "settings.seed.detail": "Ver despu\xE9s de introducir tu contrase\xF1a",
    "settings.keys.row": "Claves privadas",
    "settings.keys.detail": "Exporta una clave para una red concreta",
    "settings.passphrase.row": "Frase de paso adicional",
    "settings.customNetworks.row": "Redes para sitios web",
    "settings.customNetworks.detail": "A\xF1ade redes y elige RPC",
    "settings.rpc.row": "RPC personalizado",
    "settings.rpc.detail": "Usa tus proveedores de red preferidos",
    "settings.api.row": "Claves de API",
    "settings.api.detail": "Gestiona el acceso opcional a proveedores",
    "settings.devnets.row": "Redes de desarrollo",
    "settings.devnets.detail": "Gu\xEDas de referencia de devnet y testnet",
    "settings.network.group": "Red de conexi\xF3n de aplicaciones",
    "settings.network.row": "Aplicaciones compatibles con Solana",
    "settings.xdex.row": "Compatibilidad de conexi\xF3n con XDEX",
    "settings.xdex.detail": "Desactivado por defecto \xB7 con\xE9ctate v\xEDa Backpack",
    "settings.about.publisher": "Starport es publicado por Starport LLC.",
    "settings.website.row": "Sitio web del producto",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Actualizaciones de la cartera",
    "settings.updates.detail": "Versi\xF3n, actualizaciones autom\xE1ticas y estado",
    "settings.help.row": "Ayuda y soporte",
    "settings.help.detail": "Env\xEDos, recepciones, swaps y copias de seguridad",
    "settings.privacy.row": "Aviso de privacidad",
    "settings.privacy.detail": "C\xF3mo se tratan los datos de la cartera",
    "settings.terms.row": "T\xE9rminos y acuerdo de usuario",
    "settings.terms.detail": "En vigor el 2 de octubre de 2026",
    "settings.back": "Atr\xE1s",
    // ---- Language & currency (display preferences) screen
    "display.title": "Idioma y moneda",
    "display.intro": "Elige c\xF3mo se muestra tu cartera. Estos ajustes no cambian tus activos ni los importes de las transacciones.",
    "display.languageLabel": "Idioma y regi\xF3n",
    "display.previewNote": "La traducci\xF3n de la interfaz est\xE1 en curso. Cualquier texto sin traducci\xF3n se muestra en ingl\xE9s.",
    "display.currencyLabel": "Moneda de visualizaci\xF3n del portafolio",
    "display.currencyNote": "Los valores del portafolio son estimaciones. Las cotizaciones y los l\xEDmites de comisi\xF3n conservan su moneda indicada. Los tipos de conversi\xF3n provienen de CoinGecko; si no est\xE1n disponibles, los valores se muestran en USD.",
    "display.save": "Guardar preferencias"
  };

  // src/locales/pt.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var pt = {
    // ---- shared
    "common.back": "Voltar",
    "common.saved": "Prefer\xEAncias salvas",
    "common.saveFailed": "N\xE3o foi poss\xEDvel salvar. Tente novamente.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 aprova\xE7\xE3o da carteira",
    "approval.account": "conta",
    "approval.chain": "rede",
    "approval.undecodedTitle": "N\xE3o decodificado pela carteira \u2014 inspecione com aten\xE7\xE3o:",
    "approval.payloadSummary": "Solicita\xE7\xE3o bruta",
    "approval.payloadLabel": "carga \xFAtil",
    "approval.reject": "Rejeitar",
    "approval.approve": "Aprovar",
    "approval.kind.connect": "quer se conectar \xE0 sua carteira",
    "approval.kind.signMessage": "quer que voc\xEA assine uma mensagem",
    "approval.kind.signTransaction": "quer que voc\xEA aprove uma transa\xE7\xE3o",
    "approval.kind.switchChain": "quer trocar a rede da sua carteira (EIP-3326)",
    "approval.kind.addChain": "quer adicionar uma rede EVM personalizada",
    // ---- onboarding + import
    "onboarding.intro": "Crie uma nova carteira ou restaure uma existente.",
    "onboarding.create": "Criar nova carteira",
    "onboarding.import": "Importar frase existente",
    "onboarding.advancedPassphrase": "Avan\xE7ado: adicionar uma frase secreta (25\xAA palavra)",
    "onboarding.startingEngine": "Iniciando o motor de chaves\u2026",
    "onboarding.showWords.title": "Sua frase de recupera\xE7\xE3o",
    "onboarding.showWords.warn": "Escreva estas {count} palavras no papel, em ordem. Elas S\xC3O a carteira \u2014 quem as tiver tem tudo, e ningu\xE9m (nem n\xF3s) pode recuper\xE1-las por voc\xEA.",
    "onboarding.showWords.done": "Eu as anotei",
    "onboarding.verify.title": "Comprove",
    "onboarding.verify.intro": "Digite as palavras solicitadas do seu backup escrito \u2014 n\xE3o de mem\xF3ria.",
    "onboarding.verify.wordPlaceholder": "Palavra n\xBA {index}",
    "onboarding.verify.showAgain": "Mostrar as palavras novamente",
    "onboarding.verify.check": "Verificar",
    "onboarding.verify.mismatch": "Uma ou mais palavras n\xE3o conferem. Confira seu backup em papel.",
    "onboarding.import.title": "Importar carteira",
    "onboarding.import.placeholder": "Sua frase de 12/24 palavras",
    "onboarding.import.continue": "Continuar",
    "onboarding.setPassword.title": "Defina uma senha",
    "onboarding.setPassword.save": "Salvar carteira",
    "onboarding.setPassword.encrypting": "Criptografando\u2026",
    "onboarding.setPassword.deriving": "Derivando endere\xE7os\u2026",
    "onboarding.setPassword.mismatch": "As senhas n\xE3o coincidem.",
    // ---- send / confirm
    "send.title": "Enviar",
    "send.intro": "Envie para outra carteira. Combine a rede com o destinat\xE1rio.",
    "send.network": "Rede",
    "send.recipient": "Endere\xE7o do destinat\xE1rio",
    "send.recipientPlaceholder": "Cole o endere\xE7o da carteira",
    "send.amountPlaceholder": "Valor",
    "send.memoPlaceholder": "Memo (dep\xF3sitos XRP \u2014 cole do bridge)",
    "send.back": "Voltar",
    "send.reviewAndSend": "Revisar e enviar",
    "send.belowBaseFee": "Essa taxa est\xE1 abaixo da taxa base atual \u2014 a transa\xE7\xE3o nunca seria inclu\xEDda. Aumente-a antes de enviar.",
    "send.feeConfirm": "{message}\n\nEnviar mesmo assim?",
    "send.confirm": "Enviar {amount} para\n{recipient}\n\nvia {network}?\n\nIsso n\xE3o pode ser desfeito.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F SEM MEMO anexado. Se este destino exigir um memo (bridge, exchange ou endere\xE7o de dep\xF3sito), os fundos podem ser IRRECUPER\xC1VEIS sem ele.",
    "send.thorMinimum": "\n\n\u2139\uFE0F O m\xEDnimo da THORChain para {network} \xE9 {minimum} \u2014 dep\xF3sitos bridge abaixo disso s\xE3o reembolsados, n\xE3o trocados.",
    // ---- settings hub
    "settings.title": "Configura\xE7\xF5es",
    "settings.intro": "Personalize esta carteira.",
    "settings.section.experience": "Sua experi\xEAncia",
    "settings.section.security": "Seguran\xE7a e privacidade",
    "settings.section.networks": "Redes e conex\xF5es",
    "settings.section.about": "Sobre o Starport",
    "settings.display.row": "Idioma e moeda",
    "settings.display.detail": "Prefer\xEAncias de exibi\xE7\xE3o",
    "settings.lock.row": "Bloqueio autom\xE1tico",
    "settings.password.row": "Alterar senha",
    "settings.password.detail": "Proteja este dispositivo",
    "settings.sites.row": "Sites conectados",
    "settings.sites.detail": "Revise ou desconecte aplicativos",
    "settings.recovery.group": "Recupera\xE7\xE3o e seguran\xE7a avan\xE7ada",
    "settings.seed.row": "Frase de recupera\xE7\xE3o",
    "settings.seed.detail": "Ver ap\xF3s inserir sua senha",
    "settings.keys.row": "Chaves privadas",
    "settings.keys.detail": "Exporte uma chave para uma rede espec\xEDfica",
    "settings.passphrase.row": "Frase secreta extra",
    "settings.customNetworks.row": "Redes para sites",
    "settings.customNetworks.detail": "Adicione redes e escolha RPCs",
    "settings.rpc.row": "RPC personalizado",
    "settings.rpc.detail": "Use seus provedores de rede preferidos",
    "settings.api.row": "Chaves de API",
    "settings.api.detail": "Gerencie o acesso opcional a provedores",
    "settings.devnets.row": "Redes de desenvolvedor",
    "settings.devnets.detail": "Guias de refer\xEAncia de devnet e testnet",
    "settings.network.group": "Rede de conex\xE3o de aplicativos",
    "settings.network.row": "Aplicativos compat\xEDveis com Solana",
    "settings.xdex.row": "Compatibilidade de conex\xE3o com XDEX",
    "settings.xdex.detail": "Desativado por padr\xE3o \xB7 conecte-se via Backpack",
    "settings.about.publisher": "Starport \xE9 publicado pela Starport LLC.",
    "settings.website.row": "Site do produto",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Atualiza\xE7\xF5es da carteira",
    "settings.updates.detail": "Vers\xE3o, atualiza\xE7\xF5es autom\xE1ticas e status",
    "settings.help.row": "Ajuda e suporte",
    "settings.help.detail": "Envio, recebimento, swaps e backups",
    "settings.privacy.row": "Aviso de privacidade",
    "settings.privacy.detail": "Como os dados da carteira s\xE3o tratados",
    "settings.terms.row": "Termos e contrato do usu\xE1rio",
    "settings.terms.detail": "Em vigor em 2 de outubro de 2026",
    "settings.back": "Voltar",
    // ---- Language & currency (display preferences) screen
    "display.title": "Idioma e moeda",
    "display.intro": "Escolha como sua carteira \xE9 exibida. Essas configura\xE7\xF5es n\xE3o alteram seus ativos nem os valores das transa\xE7\xF5es.",
    "display.languageLabel": "Idioma e regi\xE3o",
    "display.previewNote": "A tradu\xE7\xE3o da interface est\xE1 em andamento. Qualquer texto sem tradu\xE7\xE3o \xE9 exibido em ingl\xEAs.",
    "display.currencyLabel": "Moeda de exibi\xE7\xE3o do portf\xF3lio",
    "display.currencyNote": "Os valores do portf\xF3lio s\xE3o estimativas. Cota\xE7\xF5es e limites de taxa mant\xEAm a moeda indicada explicitamente. As taxas de convers\xE3o v\xEAm do CoinGecko; se indispon\xEDveis, os valores s\xE3o exibidos em USD.",
    "display.save": "Salvar prefer\xEAncias"
  };

  // src/locales/fr.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var fr = {
    // ---- shared
    "common.back": "Retour",
    "common.saved": "Pr\xE9f\xE9rences enregistr\xE9es",
    "common.saveFailed": "\xC9chec de l'enregistrement. Veuillez r\xE9essayer.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 approbation du portefeuille",
    "approval.account": "compte",
    "approval.chain": "r\xE9seau",
    "approval.undecodedTitle": "Non d\xE9cod\xE9 par le portefeuille \u2014 v\xE9rifiez attentivement :",
    "approval.payloadSummary": "Requ\xEAte brute",
    "approval.payloadLabel": "charge utile",
    "approval.reject": "Rejeter",
    "approval.approve": "Approuver",
    "approval.kind.connect": "souhaite se connecter \xE0 votre portefeuille",
    "approval.kind.signMessage": "souhaite que vous signiez un message",
    "approval.kind.signTransaction": "souhaite que vous approuviez une transaction",
    "approval.kind.switchChain": "souhaite changer le r\xE9seau de votre portefeuille (EIP-3326)",
    "approval.kind.addChain": "souhaite ajouter un r\xE9seau EVM personnalis\xE9",
    // ---- onboarding + import
    "onboarding.intro": "Cr\xE9ez un nouveau portefeuille ou restaurez-en un.",
    "onboarding.create": "Cr\xE9er un nouveau portefeuille",
    "onboarding.import": "Importer une phrase existante",
    "onboarding.advancedPassphrase": "Avanc\xE9 : ajouter une phrase secr\xE8te (25e mot)",
    "onboarding.startingEngine": "D\xE9marrage du moteur de cl\xE9s\u2026",
    "onboarding.showWords.title": "Votre phrase de r\xE9cup\xE9ration",
    "onboarding.showWords.warn": "Notez ces {count} mots sur papier, dans l'ordre. Ils SONT le portefeuille \u2014 quiconque les poss\xE8de a tout, et personne (pas m\xEAme nous) ne peut les r\xE9cup\xE9rer pour vous.",
    "onboarding.showWords.done": "Je les ai not\xE9s",
    "onboarding.verify.title": "Prouvez-le",
    "onboarding.verify.intro": "Saisissez les mots demand\xE9s \xE0 partir de votre sauvegarde \xE9crite \u2014 pas de m\xE9moire.",
    "onboarding.verify.wordPlaceholder": "Mot n\xB0 {index}",
    "onboarding.verify.showAgain": "Afficher \xE0 nouveau les mots",
    "onboarding.verify.check": "V\xE9rifier",
    "onboarding.verify.mismatch": "Un ou plusieurs mots ne correspondent pas. V\xE9rifiez votre sauvegarde papier.",
    "onboarding.import.title": "Importer le portefeuille",
    "onboarding.import.placeholder": "Votre phrase de 12/24 mots",
    "onboarding.import.continue": "Continuer",
    "onboarding.setPassword.title": "D\xE9finir un mot de passe",
    "onboarding.setPassword.save": "Enregistrer le portefeuille",
    "onboarding.setPassword.encrypting": "Chiffrement\u2026",
    "onboarding.setPassword.deriving": "D\xE9rivation des adresses\u2026",
    "onboarding.setPassword.mismatch": "Les phrases secr\xE8tes ne correspondent pas.",
    // ---- send / confirm
    "send.title": "Envoyer",
    "send.intro": "Envoyez vers un autre portefeuille. Faites correspondre le r\xE9seau au destinataire.",
    "send.network": "R\xE9seau",
    "send.recipient": "Adresse du destinataire",
    "send.recipientPlaceholder": "Collez l'adresse du portefeuille",
    "send.amountPlaceholder": "Montant",
    "send.memoPlaceholder": "Memo (d\xE9p\xF4ts XRP \u2014 collez depuis le bridge)",
    "send.back": "Retour",
    "send.reviewAndSend": "V\xE9rifier et envoyer",
    "send.belowBaseFee": "Ces frais sont inf\xE9rieurs aux frais de base actuels \u2014 la transaction ne serait jamais incluse. Augmentez-les avant d'envoyer.",
    "send.feeConfirm": "{message}\n\nEnvoyer quand m\xEAme ?",
    "send.confirm": "Envoyer {amount} vers\n{recipient}\n\nvia {network} ?\n\nCette action est irr\xE9versible.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F AUCUN MEMO joint. Si cette destination exige un memo (bridge, plateforme d'\xE9change ou adresse de d\xE9p\xF4t), les fonds peuvent \xEAtre IRR\xC9CUP\xC9RABLES sans lui.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Le minimum THORChain pour {network} est de {minimum} \u2014 les d\xE9p\xF4ts bridge en dessous de ce seuil sont rembours\xE9s, pas \xE9chang\xE9s.",
    // ---- settings hub
    "settings.title": "Param\xE8tres",
    "settings.intro": "Personnalisez ce portefeuille.",
    "settings.section.experience": "Votre exp\xE9rience",
    "settings.section.security": "S\xE9curit\xE9 et confidentialit\xE9",
    "settings.section.networks": "R\xE9seaux et connexions",
    "settings.section.about": "\xC0 propos de Starport",
    "settings.display.row": "Langue et devise",
    "settings.display.detail": "Pr\xE9f\xE9rences d'affichage",
    "settings.lock.row": "Verrouillage automatique",
    "settings.password.row": "Changer le mot de passe",
    "settings.password.detail": "Prot\xE9gez cet appareil",
    "settings.sites.row": "Sites connect\xE9s",
    "settings.sites.detail": "V\xE9rifier ou d\xE9connecter des applications",
    "settings.recovery.group": "R\xE9cup\xE9ration et s\xE9curit\xE9 avanc\xE9e",
    "settings.seed.row": "Phrase de r\xE9cup\xE9ration",
    "settings.seed.detail": "Afficher apr\xE8s saisie du mot de passe",
    "settings.keys.row": "Cl\xE9s priv\xE9es",
    "settings.keys.detail": "Exporter une cl\xE9 pour un r\xE9seau donn\xE9",
    "settings.passphrase.row": "Phrase secr\xE8te suppl\xE9mentaire",
    "settings.customNetworks.row": "R\xE9seaux pour les sites web",
    "settings.customNetworks.detail": "Ajouter des r\xE9seaux et choisir les RPC",
    "settings.rpc.row": "RPC personnalis\xE9",
    "settings.rpc.detail": "Utilisez vos fournisseurs de r\xE9seau pr\xE9f\xE9r\xE9s",
    "settings.api.row": "Cl\xE9s d'API",
    "settings.api.detail": "G\xE9rer l'acc\xE8s facultatif aux fournisseurs",
    "settings.devnets.row": "R\xE9seaux de d\xE9veloppement",
    "settings.devnets.detail": "Guides de r\xE9f\xE9rence devnet et testnet",
    "settings.network.group": "R\xE9seau de connexion des applications",
    "settings.network.row": "Applications compatibles Solana",
    "settings.xdex.row": "Compatibilit\xE9 de connexion XDEX",
    "settings.xdex.detail": "D\xE9sactiv\xE9 par d\xE9faut \xB7 connectez-vous via Backpack",
    "settings.about.publisher": "Starport est publi\xE9 par Starport LLC.",
    "settings.website.row": "Site web du produit",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Mises \xE0 jour du portefeuille",
    "settings.updates.detail": "Version, mises \xE0 jour automatiques et \xE9tat",
    "settings.help.row": "Aide et assistance",
    "settings.help.detail": "Envoi, r\xE9ception, \xE9changes et sauvegardes",
    "settings.privacy.row": "Avis de confidentialit\xE9",
    "settings.privacy.detail": "Comment les donn\xE9es du portefeuille sont trait\xE9es",
    "settings.terms.row": "Conditions et contrat utilisateur",
    "settings.terms.detail": "En vigueur le 2 octobre 2026",
    "settings.back": "Retour",
    // ---- Language & currency (display preferences) screen
    "display.title": "Langue et devise",
    "display.intro": "Choisissez l'affichage de votre portefeuille. Ces param\xE8tres ne modifient ni vos actifs ni les montants des transactions.",
    "display.languageLabel": "Langue et r\xE9gion",
    "display.previewNote": "La traduction de l'interface est en cours. Tout texte sans traduction s'affiche en anglais.",
    "display.currencyLabel": "Devise d'affichage du portefeuille",
    "display.currencyNote": "Les valeurs du portefeuille sont des estimations. Les cotations et les limites de frais conservent leur devise indiqu\xE9e explicitement. Les taux de conversion proviennent de CoinGecko ; s'ils sont indisponibles, les valeurs sont affich\xE9es en USD.",
    "display.save": "Enregistrer les pr\xE9f\xE9rences"
  };

  // src/locales/de.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var de = {
    // ---- shared
    "common.back": "Zur\xFCck",
    "common.saved": "Einstellungen gespeichert",
    "common.saveFailed": "Speichern fehlgeschlagen. Bitte versuchen Sie es erneut.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 Wallet-Freigabe",
    "approval.account": "Konto",
    "approval.chain": "Netzwerk",
    "approval.undecodedTitle": "Von der Wallet nicht entschl\xFCsselt \u2014 bitte sorgf\xE4ltig pr\xFCfen:",
    "approval.payloadSummary": "Roh-Anfrage",
    "approval.payloadLabel": "Nutzlast",
    "approval.reject": "Ablehnen",
    "approval.approve": "Genehmigen",
    "approval.kind.connect": "m\xF6chte sich mit Ihrer Wallet verbinden",
    "approval.kind.signMessage": "m\xF6chte, dass Sie eine Nachricht signieren",
    "approval.kind.signTransaction": "m\xF6chte, dass Sie eine Transaktion genehmigen",
    "approval.kind.switchChain": "m\xF6chte das Netzwerk Ihrer Wallet wechseln (EIP-3326)",
    "approval.kind.addChain": "m\xF6chte ein benutzerdefiniertes EVM-Netzwerk hinzuf\xFCgen",
    // ---- onboarding + import
    "onboarding.intro": "Erstellen Sie eine neue Wallet oder stellen Sie eine bestehende wieder her.",
    "onboarding.create": "Neue Wallet erstellen",
    "onboarding.import": "Vorhandene Phrase importieren",
    "onboarding.advancedPassphrase": "Erweitert: Passphrase hinzuf\xFCgen (25. Wort)",
    "onboarding.startingEngine": "Schl\xFCssel-Engine wird gestartet\u2026",
    "onboarding.showWords.title": "Ihre Wiederherstellungsphrase",
    "onboarding.showWords.warn": "Schreiben Sie diese {count} W\xF6rter in der richtigen Reihenfolge auf Papier. Sie SIND die Wallet \u2014 wer sie hat, hat alles, und niemand (auch wir nicht) kann sie f\xFCr Sie wiederherstellen.",
    "onboarding.showWords.done": "Ich habe sie notiert",
    "onboarding.verify.title": "Nachweisen",
    "onboarding.verify.intro": "Geben Sie die verlangten W\xF6rter aus Ihrer schriftlichen Sicherung ein \u2014 nicht aus dem Ged\xE4chtnis.",
    "onboarding.verify.wordPlaceholder": "Wort Nr. {index}",
    "onboarding.verify.showAgain": "W\xF6rter erneut anzeigen",
    "onboarding.verify.check": "\xDCberpr\xFCfen",
    "onboarding.verify.mismatch": "Ein oder mehrere W\xF6rter stimmen nicht \xFCberein. Pr\xFCfen Sie Ihre Papier-Sicherung.",
    "onboarding.import.title": "Wallet importieren",
    "onboarding.import.placeholder": "Ihre 12/24-W\xF6rter-Phrase",
    "onboarding.import.continue": "Weiter",
    "onboarding.setPassword.title": "Passwort festlegen",
    "onboarding.setPassword.save": "Wallet speichern",
    "onboarding.setPassword.encrypting": "Wird verschl\xFCsselt\u2026",
    "onboarding.setPassword.deriving": "Adressen werden abgeleitet\u2026",
    "onboarding.setPassword.mismatch": "Die Passphrasen stimmen nicht \xFCberein.",
    // ---- send / confirm
    "send.title": "Senden",
    "send.intro": "Senden Sie an eine andere Wallet. Achten Sie darauf, dass Netzwerk und Empf\xE4nger zusammenpassen.",
    "send.network": "Netzwerk",
    "send.recipient": "Empf\xE4ngeradresse",
    "send.recipientPlaceholder": "Wallet-Adresse einf\xFCgen",
    "send.amountPlaceholder": "Betrag",
    "send.memoPlaceholder": "Memo (XRP-Einzahlungen \u2014 aus der Bridge einf\xFCgen)",
    "send.back": "Zur\xFCck",
    "send.reviewAndSend": "Pr\xFCfen & senden",
    "send.belowBaseFee": "Diese Geb\xFChr liegt unter der aktuellen Basisgeb\xFChr \u2014 die Transaktion w\xFCrde nie aufgenommen. Erh\xF6hen Sie sie vor dem Senden.",
    "send.feeConfirm": "{message}\n\nTrotzdem senden?",
    "send.confirm": "{amount} an\n{recipient}\n\n\xFCber {network} senden?\n\nDies kann nicht r\xFCckg\xE4ngig gemacht werden.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F KEIN MEMO angeh\xE4ngt. Wenn dieses Ziel ein Memo erfordert (Bridge, B\xF6rse oder Einzahlungsadresse), k\xF6nnen die Mittel ohne es NICHT WIEDERHERSTELLBAR sein.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Das THORChain-Minimum f\xFCr {network} betr\xE4gt {minimum} \u2014 Bridge-Einzahlungen darunter werden erstattet, nicht getauscht.",
    // ---- settings hub
    "settings.title": "Einstellungen",
    "settings.intro": "Machen Sie diese Wallet zu Ihrer.",
    "settings.section.experience": "Ihr Erlebnis",
    "settings.section.security": "Sicherheit & Datenschutz",
    "settings.section.networks": "Netzwerke & Verbindungen",
    "settings.section.about": "\xDCber Starport",
    "settings.display.row": "Sprache & W\xE4hrung",
    "settings.display.detail": "Anzeigeeinstellungen",
    "settings.lock.row": "Automatische Sperre",
    "settings.password.row": "Passwort \xE4ndern",
    "settings.password.detail": "Dieses Ger\xE4t sch\xFCtzen",
    "settings.sites.row": "Verbundene Websites",
    "settings.sites.detail": "Apps pr\xFCfen oder trennen",
    "settings.recovery.group": "Wiederherstellung & erweiterte Sicherheit",
    "settings.seed.row": "Wiederherstellungsphrase",
    "settings.seed.detail": "Nach Eingabe Ihres Passworts anzeigen",
    "settings.keys.row": "Private Schl\xFCssel",
    "settings.keys.detail": "Einen Schl\xFCssel f\xFCr ein bestimmtes Netzwerk exportieren",
    "settings.passphrase.row": "Zus\xE4tzliche Passphrase",
    "settings.customNetworks.row": "Netzwerke f\xFCr Websites",
    "settings.customNetworks.detail": "Netzwerke hinzuf\xFCgen und RPCs w\xE4hlen",
    "settings.rpc.row": "Benutzerdefiniertes RPC",
    "settings.rpc.detail": "Verwenden Sie Ihre bevorzugten Netzwerkanbieter",
    "settings.api.row": "API-Schl\xFCssel",
    "settings.api.detail": "Optionalen Anbieterzugriff verwalten",
    "settings.devnets.row": "Entwicklernetzwerke",
    "settings.devnets.detail": "Referenzleitf\xE4den f\xFCr Devnet & Testnet",
    "settings.network.group": "Netzwerk f\xFCr App-Verbindungen",
    "settings.network.row": "Solana-kompatible Apps",
    "settings.xdex.row": "XDEX-Verbindungskompatibilit\xE4t",
    "settings.xdex.detail": "Standardm\xE4\xDFig aus \xB7 \xFCber Backpack verbinden",
    "settings.about.publisher": "Starport wird von Starport LLC herausgegeben.",
    "settings.website.row": "Produkt-Website",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Wallet-Updates",
    "settings.updates.detail": "Version, automatische Updates und Status",
    "settings.help.row": "Hilfe & Support",
    "settings.help.detail": "Senden, Empfangen, Swaps und Backups",
    "settings.privacy.row": "Datenschutzhinweis",
    "settings.privacy.detail": "Wie Wallet-Daten behandelt werden",
    "settings.terms.row": "Bedingungen & Nutzervereinbarung",
    "settings.terms.detail": "G\xFCltig ab 2. Oktober 2026",
    "settings.back": "Zur\xFCck",
    // ---- Language & currency (display preferences) screen
    "display.title": "Sprache & W\xE4hrung",
    "display.intro": "W\xE4hlen Sie, wie Ihre Wallet angezeigt wird. Diese Einstellungen \xE4ndern weder Ihre Verm\xF6genswerte noch Transaktionsbetr\xE4ge.",
    "display.languageLabel": "Sprache & Region",
    "display.previewNote": "Die \xDCbersetzung der Oberfl\xE4che l\xE4uft noch. Jeder Text ohne \xDCbersetzung wird auf Englisch angezeigt.",
    "display.currencyLabel": "Anzeigew\xE4hrung des Portfolios",
    "display.currencyNote": "Portfoliowerte sind Sch\xE4tzungen. Kurse und Geb\xFChrenlimits behalten ihre ausdr\xFCcklich angegebene W\xE4hrung. Umrechnungskurse stammen von CoinGecko; sind sie nicht verf\xFCgbar, werden die Werte in USD angezeigt.",
    "display.save": "Einstellungen speichern"
  };

  // src/locales/it.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var it = {
    // ---- shared
    "common.back": "Indietro",
    "common.saved": "Preferenze salvate",
    "common.saveFailed": "Salvataggio non riuscito. Riprova.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 approvazione del portafoglio",
    "approval.account": "account",
    "approval.chain": "rete",
    "approval.undecodedTitle": "Non decodificato dal portafoglio \u2014 controlla con attenzione:",
    "approval.payloadSummary": "Richiesta grezza",
    "approval.payloadLabel": "payload",
    "approval.reject": "Rifiuta",
    "approval.approve": "Approva",
    "approval.kind.connect": "vuole connettersi al tuo portafoglio",
    "approval.kind.signMessage": "vuole che tu firmi un messaggio",
    "approval.kind.signTransaction": "vuole che tu approvi una transazione",
    "approval.kind.switchChain": "vuole cambiare la rete del tuo portafoglio (EIP-3326)",
    "approval.kind.addChain": "vuole aggiungere una rete EVM personalizzata",
    // ---- onboarding + import
    "onboarding.intro": "Crea un nuovo portafoglio o ripristina un portafoglio esistente.",
    "onboarding.create": "Crea nuovo portafoglio",
    "onboarding.import": "Importa frase esistente",
    "onboarding.advancedPassphrase": "Avanzate: aggiungi una passphrase (25\xAA parola)",
    "onboarding.startingEngine": "Avvio del motore delle chiavi\u2026",
    "onboarding.showWords.title": "La tua frase di recupero",
    "onboarding.showWords.warn": "Scrivi queste {count} parole su carta, in ordine. Esse SONO il portafoglio \u2014 chi le possiede ha tutto, e nessuno (noi compresi) pu\xF2 recuperarle per te.",
    "onboarding.showWords.done": "Le ho annotate",
    "onboarding.verify.title": "Dimostralo",
    "onboarding.verify.intro": "Inserisci le parole richieste dal tuo backup scritto \u2014 non a memoria.",
    "onboarding.verify.wordPlaceholder": "Parola n. {index}",
    "onboarding.verify.showAgain": "Mostra di nuovo le parole",
    "onboarding.verify.check": "Verifica",
    "onboarding.verify.mismatch": "Una o pi\xF9 parole non corrispondono. Controlla il tuo backup cartaceo.",
    "onboarding.import.title": "Importa portafoglio",
    "onboarding.import.placeholder": "La tua frase di 12/24 parole",
    "onboarding.import.continue": "Continua",
    "onboarding.setPassword.title": "Imposta una password",
    "onboarding.setPassword.save": "Salva portafoglio",
    "onboarding.setPassword.encrypting": "Crittografia\u2026",
    "onboarding.setPassword.deriving": "Derivazione degli indirizzi\u2026",
    "onboarding.setPassword.mismatch": "Le passphrase non corrispondono.",
    // ---- send / confirm
    "send.title": "Invia",
    "send.intro": "Invia a un altro portafoglio. Fai combaciare la rete con il destinatario.",
    "send.network": "Rete",
    "send.recipient": "Indirizzo del destinatario",
    "send.recipientPlaceholder": "Incolla l'indirizzo del portafoglio",
    "send.amountPlaceholder": "Importo",
    "send.memoPlaceholder": "Memo (depositi XRP \u2014 incolla dal bridge)",
    "send.back": "Indietro",
    "send.reviewAndSend": "Controlla e invia",
    "send.belowBaseFee": "Questa commissione \xE8 inferiore alla commissione base attuale \u2014 la transazione non verrebbe mai inclusa. Aumentala prima di inviare.",
    "send.feeConfirm": "{message}\n\nInviare comunque?",
    "send.confirm": "Inviare {amount} a\n{recipient}\n\nvia {network}?\n\nQuesta operazione non pu\xF2 essere annullata.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F NESSUN MEMO allegato. Se questa destinazione richiede un memo (bridge, exchange o indirizzo di deposito), i fondi potrebbero essere IRRECUPERABILI senza di esso.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Il minimo THORChain per {network} \xE8 {minimum} \u2014 i depositi bridge al di sotto di tale soglia vengono rimborsati, non scambiati.",
    // ---- settings hub
    "settings.title": "Impostazioni",
    "settings.intro": "Rendi questo portafoglio tuo.",
    "settings.section.experience": "La tua esperienza",
    "settings.section.security": "Sicurezza e privacy",
    "settings.section.networks": "Reti e connessioni",
    "settings.section.about": "Informazioni su Starport",
    "settings.display.row": "Lingua e valuta",
    "settings.display.detail": "Preferenze di visualizzazione",
    "settings.lock.row": "Blocco automatico",
    "settings.password.row": "Cambia password",
    "settings.password.detail": "Proteggi questo dispositivo",
    "settings.sites.row": "Siti connessi",
    "settings.sites.detail": "Controlla o disconnetti le app",
    "settings.recovery.group": "Recupero e sicurezza avanzata",
    "settings.seed.row": "Frase di recupero",
    "settings.seed.detail": "Visualizza dopo aver inserito la password",
    "settings.keys.row": "Chiavi private",
    "settings.keys.detail": "Esporta una chiave per una rete specifica",
    "settings.passphrase.row": "Passphrase aggiuntiva",
    "settings.customNetworks.row": "Reti per i siti web",
    "settings.customNetworks.detail": "Aggiungi reti e scegli gli RPC",
    "settings.rpc.row": "RPC personalizzato",
    "settings.rpc.detail": "Usa i tuoi provider di rete preferiti",
    "settings.api.row": "Chiavi API",
    "settings.api.detail": "Gestisci l'accesso opzionale ai provider",
    "settings.devnets.row": "Reti di sviluppo",
    "settings.devnets.detail": "Guide di riferimento per devnet e testnet",
    "settings.network.group": "Rete di connessione delle app",
    "settings.network.row": "App compatibili con Solana",
    "settings.xdex.row": "Compatibilit\xE0 di connessione XDEX",
    "settings.xdex.detail": "Disattivato per impostazione predefinita \xB7 connettiti via Backpack",
    "settings.about.publisher": "Starport \xE8 pubblicato da Starport LLC.",
    "settings.website.row": "Sito web del prodotto",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Aggiornamenti del portafoglio",
    "settings.updates.detail": "Versione, aggiornamenti automatici e stato",
    "settings.help.row": "Aiuto e supporto",
    "settings.help.detail": "Invio, ricezione, swap e backup",
    "settings.privacy.row": "Informativa sulla privacy",
    "settings.privacy.detail": "Come vengono gestiti i dati del portafoglio",
    "settings.terms.row": "Termini e contratto utente",
    "settings.terms.detail": "In vigore dal 2 ottobre 2026",
    "settings.back": "Indietro",
    // ---- Language & currency (display preferences) screen
    "display.title": "Lingua e valuta",
    "display.intro": "Scegli come viene visualizzato il tuo portafoglio. Queste impostazioni non modificano i tuoi asset n\xE9 gli importi delle transazioni.",
    "display.languageLabel": "Lingua e regione",
    "display.previewNote": "La traduzione dell'interfaccia \xE8 in corso. Qualsiasi testo senza traduzione viene mostrato in inglese.",
    "display.currencyLabel": "Valuta di visualizzazione del portafoglio",
    "display.currencyNote": "I valori del portafoglio sono stime. Le quotazioni e i limiti delle commissioni mantengono la valuta indicata esplicitamente. I tassi di conversione provengono da CoinGecko; se non disponibili, i valori sono mostrati in USD.",
    "display.save": "Salva preferenze"
  };

  // src/locales/ru.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ru = {
    // ---- shared
    "common.back": "\u041D\u0430\u0437\u0430\u0434",
    "common.saved": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0441\u043E\u0445\u0440\u0430\u043D\u0435\u043D\u044B",
    "common.saveFailed": "\u041D\u0435 \u0443\u0434\u0430\u043B\u043E\u0441\u044C \u0441\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C. \u041F\u043E\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0435\u0449\u0451 \u0440\u0430\u0437.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \u043F\u043E\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0435\u043D\u0438\u0435 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "approval.account": "\u0430\u043A\u043A\u0430\u0443\u043D\u0442",
    "approval.chain": "\u0441\u0435\u0442\u044C",
    "approval.undecodedTitle": "\u041D\u0435 \u0440\u0430\u0441\u0448\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u043E \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u043E\u043C \u2014 \u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u044C\u043D\u043E \u043F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435:",
    "approval.payloadSummary": "\u041D\u0435\u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0430\u043D\u043D\u044B\u0439 \u0437\u0430\u043F\u0440\u043E\u0441",
    "approval.payloadLabel": "\u043F\u043E\u043B\u0435\u0437\u043D\u0430\u044F \u043D\u0430\u0433\u0440\u0443\u0437\u043A\u0430",
    "approval.reject": "\u041E\u0442\u043A\u043B\u043E\u043D\u0438\u0442\u044C",
    "approval.approve": "\u041E\u0434\u043E\u0431\u0440\u0438\u0442\u044C",
    "approval.kind.connect": "\u0445\u043E\u0447\u0435\u0442 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u044C\u0441\u044F \u043A \u0432\u0430\u0448\u0435\u043C\u0443 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0443",
    "approval.kind.signMessage": "\u0445\u043E\u0447\u0435\u0442, \u0447\u0442\u043E\u0431\u044B \u0432\u044B \u043F\u043E\u0434\u043F\u0438\u0441\u0430\u043B\u0438 \u0441\u043E\u043E\u0431\u0449\u0435\u043D\u0438\u0435",
    "approval.kind.signTransaction": "\u0445\u043E\u0447\u0435\u0442, \u0447\u0442\u043E\u0431\u044B \u0432\u044B \u043E\u0434\u043E\u0431\u0440\u0438\u043B\u0438 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044E",
    "approval.kind.switchChain": "\u0445\u043E\u0447\u0435\u0442 \u0441\u043C\u0435\u043D\u0438\u0442\u044C \u0441\u0435\u0442\u044C \u0432\u0430\u0448\u0435\u0433\u043E \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430 (EIP-3326)",
    "approval.kind.addChain": "\u0445\u043E\u0447\u0435\u0442 \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u0443\u044E \u0441\u0435\u0442\u044C EVM",
    // ---- onboarding + import
    "onboarding.intro": "\u0421\u043E\u0437\u0434\u0430\u0439\u0442\u0435 \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0448\u0435\u043B\u0451\u043A \u0438\u043B\u0438 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u0435 \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0438\u0439.",
    "onboarding.create": "\u0421\u043E\u0437\u0434\u0430\u0442\u044C \u043D\u043E\u0432\u044B\u0439 \u043A\u043E\u0448\u0435\u043B\u0451\u043A",
    "onboarding.import": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u043E\u0432\u0430\u0442\u044C \u0441\u0443\u0449\u0435\u0441\u0442\u0432\u0443\u044E\u0449\u0443\u044E \u0444\u0440\u0430\u0437\u0443",
    "onboarding.advancedPassphrase": "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u043E: \u0434\u043E\u0431\u0430\u0432\u0438\u0442\u044C \u043F\u0430\u0440\u043E\u043B\u044C\u043D\u0443\u044E \u0444\u0440\u0430\u0437\u0443 (25-\u0435 \u0441\u043B\u043E\u0432\u043E)",
    "onboarding.startingEngine": "\u0417\u0430\u043F\u0443\u0441\u043A \u043C\u0435\u0445\u0430\u043D\u0438\u0437\u043C\u0430 \u043A\u043B\u044E\u0447\u0435\u0439\u2026",
    "onboarding.showWords.title": "\u0412\u0430\u0448\u0430 \u0444\u0440\u0430\u0437\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F",
    "onboarding.showWords.warn": "\u0417\u0430\u043F\u0438\u0448\u0438\u0442\u0435 \u044D\u0442\u0438 {count} \u0441\u043B\u043E\u0432 \u043D\u0430 \u0431\u0443\u043C\u0430\u0433\u0435 \u043F\u043E \u043F\u043E\u0440\u044F\u0434\u043A\u0443. \u041E\u043D\u0438 \u0418 \u0415\u0421\u0422\u042C \u043A\u043E\u0448\u0435\u043B\u0451\u043A \u2014 \u0443 \u043A\u043E\u0433\u043E \u043E\u043D\u0438 \u0435\u0441\u0442\u044C, \u0443 \u0442\u043E\u0433\u043E \u0435\u0441\u0442\u044C \u0432\u0441\u0451, \u0438 \u043D\u0438\u043A\u0442\u043E (\u0432\u043A\u043B\u044E\u0447\u0430\u044F \u043D\u0430\u0441) \u043D\u0435 \u0441\u043C\u043E\u0436\u0435\u0442 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u0438\u0442\u044C \u0438\u0445 \u0437\u0430 \u0432\u0430\u0441.",
    "onboarding.showWords.done": "\u042F \u0437\u0430\u043F\u0438\u0441\u0430\u043B(\u0430) \u0438\u0445",
    "onboarding.verify.title": "\u041F\u043E\u0434\u0442\u0432\u0435\u0440\u0434\u0438\u0442\u0435",
    "onboarding.verify.intro": "\u0412\u0432\u0435\u0434\u0438\u0442\u0435 \u0437\u0430\u043F\u0440\u043E\u0448\u0435\u043D\u043D\u044B\u0435 \u0441\u043B\u043E\u0432\u0430 \u0438\u0437 \u0432\u0430\u0448\u0435\u0439 \u043F\u0438\u0441\u044C\u043C\u0435\u043D\u043D\u043E\u0439 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E\u0439 \u043A\u043E\u043F\u0438\u0438, \u0430 \u043D\u0435 \u043F\u043E \u043F\u0430\u043C\u044F\u0442\u0438.",
    "onboarding.verify.wordPlaceholder": "\u0421\u043B\u043E\u0432\u043E \u2116 {index}",
    "onboarding.verify.showAgain": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u0441\u043B\u043E\u0432\u0430 \u0435\u0449\u0451 \u0440\u0430\u0437",
    "onboarding.verify.check": "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C",
    "onboarding.verify.mismatch": "\u041E\u0434\u043D\u043E \u0438\u043B\u0438 \u043D\u0435\u0441\u043A\u043E\u043B\u044C\u043A\u043E \u0441\u043B\u043E\u0432 \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u044E\u0442. \u041F\u0440\u043E\u0432\u0435\u0440\u044C\u0442\u0435 \u0431\u0443\u043C\u0430\u0436\u043D\u0443\u044E \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u0443\u044E \u043A\u043E\u043F\u0438\u044E.",
    "onboarding.import.title": "\u0418\u043C\u043F\u043E\u0440\u0442 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "onboarding.import.placeholder": "\u0412\u0430\u0448\u0430 \u0444\u0440\u0430\u0437\u0430 \u0438\u0437 12/24 \u0441\u043B\u043E\u0432",
    "onboarding.import.continue": "\u041F\u0440\u043E\u0434\u043E\u043B\u0436\u0438\u0442\u044C",
    "onboarding.setPassword.title": "\u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u043F\u0430\u0440\u043E\u043B\u044C",
    "onboarding.setPassword.save": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043A\u043E\u0448\u0435\u043B\u0451\u043A",
    "onboarding.setPassword.encrypting": "\u0428\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0438\u0435\u2026",
    "onboarding.setPassword.deriving": "\u041F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u0435 \u0430\u0434\u0440\u0435\u0441\u043E\u0432\u2026",
    "onboarding.setPassword.mismatch": "\u041F\u0430\u0440\u043E\u043B\u044C\u043D\u044B\u0435 \u0444\u0440\u0430\u0437\u044B \u043D\u0435 \u0441\u043E\u0432\u043F\u0430\u0434\u0430\u044E\u0442.",
    // ---- send / confirm
    "send.title": "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "send.intro": "\u041E\u0442\u043F\u0440\u0430\u0432\u044C\u0442\u0435 \u043D\u0430 \u0434\u0440\u0443\u0433\u043E\u0439 \u043A\u043E\u0448\u0435\u043B\u0451\u043A. \u0421\u0435\u0442\u044C \u0434\u043E\u043B\u0436\u043D\u0430 \u0441\u043E\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u043E\u0432\u0430\u0442\u044C \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044E.",
    "send.network": "\u0421\u0435\u0442\u044C",
    "send.recipient": "\u0410\u0434\u0440\u0435\u0441 \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044F",
    "send.recipientPlaceholder": "\u0412\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0430\u0434\u0440\u0435\u0441 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "send.amountPlaceholder": "\u0421\u0443\u043C\u043C\u0430",
    "send.memoPlaceholder": "Memo (\u0434\u0435\u043F\u043E\u0437\u0438\u0442\u044B XRP \u2014 \u0432\u0441\u0442\u0430\u0432\u044C\u0442\u0435 \u0438\u0437 \u043C\u043E\u0441\u0442\u0430)",
    "send.back": "\u041D\u0430\u0437\u0430\u0434",
    "send.reviewAndSend": "\u041F\u0440\u043E\u0432\u0435\u0440\u0438\u0442\u044C \u0438 \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C",
    "send.belowBaseFee": "\u042D\u0442\u0430 \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u044F \u043D\u0438\u0436\u0435 \u0442\u0435\u043A\u0443\u0449\u0435\u0439 \u0431\u0430\u0437\u043E\u0432\u043E\u0439 \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u0438 \u2014 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F \u043D\u0438\u043A\u043E\u0433\u0434\u0430 \u043D\u0435 \u0431\u0443\u0434\u0435\u0442 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430. \u0423\u0432\u0435\u043B\u0438\u0447\u044C\u0442\u0435 \u0435\u0451 \u043F\u0435\u0440\u0435\u0434 \u043E\u0442\u043F\u0440\u0430\u0432\u043A\u043E\u0439.",
    "send.feeConfirm": "{message}\n\n\u0412\u0441\u0451 \u0440\u0430\u0432\u043D\u043E \u043E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C?",
    "send.confirm": "\u041E\u0442\u043F\u0440\u0430\u0432\u0438\u0442\u044C {amount} \u043D\u0430\n{recipient}\n\n\u0447\u0435\u0440\u0435\u0437 {network}?\n\n\u042D\u0442\u043E \u0434\u0435\u0439\u0441\u0442\u0432\u0438\u0435 \u043D\u0435\u043E\u0431\u0440\u0430\u0442\u0438\u043C\u043E.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F MEMO \u043D\u0435 \u043F\u0440\u0438\u043A\u0440\u0435\u043F\u043B\u0451\u043D. \u0415\u0441\u043B\u0438 \u044D\u0442\u043E\u043C\u0443 \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044E \u0442\u0440\u0435\u0431\u0443\u0435\u0442\u0441\u044F memo (\u043C\u043E\u0441\u0442, \u0431\u0438\u0440\u0436\u0430 \u0438\u043B\u0438 \u0430\u0434\u0440\u0435\u0441 \u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0430), \u0441\u0440\u0435\u0434\u0441\u0442\u0432\u0430 \u043C\u043E\u0433\u0443\u0442 \u0431\u044B\u0442\u044C \u041D\u0415\u0412\u041E\u0417\u0412\u0420\u0410\u0422\u0418\u041C\u042B \u0431\u0435\u0437 \u043D\u0435\u0433\u043E.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u041C\u0438\u043D\u0438\u043C\u0443\u043C THORChain \u0434\u043B\u044F {network} \u2014 {minimum} \u2014 \u0434\u0435\u043F\u043E\u0437\u0438\u0442\u044B \u0447\u0435\u0440\u0435\u0437 \u043C\u043E\u0441\u0442 \u043D\u0438\u0436\u0435 \u044D\u0442\u043E\u0433\u043E \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u0432\u043E\u0437\u0432\u0440\u0430\u0449\u0430\u044E\u0442\u0441\u044F, \u0430 \u043D\u0435 \u043E\u0431\u043C\u0435\u043D\u0438\u0432\u0430\u044E\u0442\u0441\u044F.",
    // ---- settings hub
    "settings.title": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    "settings.intro": "\u0421\u0434\u0435\u043B\u0430\u0439\u0442\u0435 \u044D\u0442\u043E\u0442 \u043A\u043E\u0448\u0435\u043B\u0451\u043A \u0441\u0432\u043E\u0438\u043C.",
    "settings.section.experience": "\u0412\u0430\u0448 \u043E\u043F\u044B\u0442",
    "settings.section.security": "\u0411\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C \u0438 \u043A\u043E\u043D\u0444\u0438\u0434\u0435\u043D\u0446\u0438\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u044C",
    "settings.section.networks": "\u0421\u0435\u0442\u0438 \u0438 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F",
    "settings.section.about": "\u041E Starport",
    "settings.display.row": "\u042F\u0437\u044B\u043A \u0438 \u0432\u0430\u043B\u044E\u0442\u0430",
    "settings.display.detail": "\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u044B \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F",
    "settings.lock.row": "\u0410\u0432\u0442\u043E\u0431\u043B\u043E\u043A\u0438\u0440\u043E\u0432\u043A\u0430",
    "settings.password.row": "\u0421\u043C\u0435\u043D\u0438\u0442\u044C \u043F\u0430\u0440\u043E\u043B\u044C",
    "settings.password.detail": "\u0417\u0430\u0449\u0438\u0442\u0438\u0442\u0435 \u044D\u0442\u043E \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u043E",
    "settings.sites.row": "\u041F\u043E\u0434\u043A\u043B\u044E\u0447\u0451\u043D\u043D\u044B\u0435 \u0441\u0430\u0439\u0442\u044B",
    "settings.sites.detail": "\u041F\u0440\u043E\u0441\u043C\u043E\u0442\u0440\u0438\u0442\u0435 \u0438\u043B\u0438 \u043E\u0442\u043A\u043B\u044E\u0447\u0438\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
    "settings.recovery.group": "\u0412\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u0435 \u0438 \u0440\u0430\u0441\u0448\u0438\u0440\u0435\u043D\u043D\u0430\u044F \u0431\u0435\u0437\u043E\u043F\u0430\u0441\u043D\u043E\u0441\u0442\u044C",
    "settings.seed.row": "\u0424\u0440\u0430\u0437\u0430 \u0432\u043E\u0441\u0441\u0442\u0430\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F",
    "settings.seed.detail": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u044C \u043F\u043E\u0441\u043B\u0435 \u0432\u0432\u043E\u0434\u0430 \u043F\u0430\u0440\u043E\u043B\u044F",
    "settings.keys.row": "\u041F\u0440\u0438\u0432\u0430\u0442\u043D\u044B\u0435 \u043A\u043B\u044E\u0447\u0438",
    "settings.keys.detail": "\u042D\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u0443\u0439\u0442\u0435 \u043A\u043B\u044E\u0447 \u0434\u043B\u044F \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0439 \u0441\u0435\u0442\u0438",
    "settings.passphrase.row": "\u0414\u043E\u043F\u043E\u043B\u043D\u0438\u0442\u0435\u043B\u044C\u043D\u0430\u044F \u043F\u0430\u0440\u043E\u043B\u044C\u043D\u0430\u044F \u0444\u0440\u0430\u0437\u0430",
    "settings.customNetworks.row": "\u0421\u0435\u0442\u0438 \u0434\u043B\u044F \u0441\u0430\u0439\u0442\u043E\u0432",
    "settings.customNetworks.detail": "\u0414\u043E\u0431\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u0441\u0435\u0442\u0438 \u0438 \u0432\u044B\u0431\u0438\u0440\u0430\u0439\u0442\u0435 RPC",
    "settings.rpc.row": "\u041F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u0438\u0439 RPC",
    "settings.rpc.detail": "\u0418\u0441\u043F\u043E\u043B\u044C\u0437\u0443\u0439\u0442\u0435 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0438\u0442\u0430\u0435\u043C\u044B\u0445 \u043F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A\u043E\u0432 \u0441\u0435\u0442\u0438",
    "settings.api.row": "\u041A\u043B\u044E\u0447\u0438 API",
    "settings.api.detail": "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0439\u0442\u0435 \u043D\u0435\u043E\u0431\u044F\u0437\u0430\u0442\u0435\u043B\u044C\u043D\u044B\u043C \u0434\u043E\u0441\u0442\u0443\u043F\u043E\u043C \u043A \u043F\u043E\u0441\u0442\u0430\u0432\u0449\u0438\u043A\u0430\u043C",
    "settings.devnets.row": "\u0421\u0435\u0442\u0438 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u043A\u043E\u0432",
    "settings.devnets.detail": "\u0421\u043F\u0440\u0430\u0432\u043E\u0447\u043D\u044B\u0435 \u0440\u0443\u043A\u043E\u0432\u043E\u0434\u0441\u0442\u0432\u0430 \u043F\u043E devnet \u0438 testnet",
    "settings.network.group": "\u0421\u0435\u0442\u044C \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u0439",
    "settings.network.row": "\u041F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F, \u0441\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u044B\u0435 \u0441 Solana",
    "settings.xdex.row": "\u0421\u043E\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442\u044C \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0438\u044F XDEX",
    "settings.xdex.detail": "\u041E\u0442\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u043F\u043E \u0443\u043C\u043E\u043B\u0447\u0430\u043D\u0438\u044E \xB7 \u043F\u043E\u0434\u043A\u043B\u044E\u0447\u0430\u0439\u0442\u0435\u0441\u044C \u0447\u0435\u0440\u0435\u0437 Backpack",
    "settings.about.publisher": "Starport \u043F\u0443\u0431\u043B\u0438\u043A\u0443\u0435\u0442\u0441\u044F \u043A\u043E\u043C\u043F\u0430\u043D\u0438\u0435\u0439 Starport LLC.",
    "settings.website.row": "\u0412\u0435\u0431-\u0441\u0430\u0439\u0442 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u0430",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u041E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "settings.updates.detail": "\u0412\u0435\u0440\u0441\u0438\u044F, \u0430\u0432\u0442\u043E\u043E\u0431\u043D\u043E\u0432\u043B\u0435\u043D\u0438\u044F \u0438 \u0441\u0442\u0430\u0442\u0443\u0441",
    "settings.help.row": "\u041F\u043E\u043C\u043E\u0449\u044C \u0438 \u043F\u043E\u0434\u0434\u0435\u0440\u0436\u043A\u0430",
    "settings.help.detail": "\u041E\u0442\u043F\u0440\u0430\u0432\u043A\u0430, \u043F\u043E\u043B\u0443\u0447\u0435\u043D\u0438\u0435, \u043E\u0431\u043C\u0435\u043D\u044B \u0438 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u044B\u0435 \u043A\u043E\u043F\u0438\u0438",
    "settings.privacy.row": "\u0423\u0432\u0435\u0434\u043E\u043C\u043B\u0435\u043D\u0438\u0435 \u043E \u043A\u043E\u043D\u0444\u0438\u0434\u0435\u043D\u0446\u0438\u0430\u043B\u044C\u043D\u043E\u0441\u0442\u0438",
    "settings.privacy.detail": "\u041A\u0430\u043A \u043E\u0431\u0440\u0430\u0431\u0430\u0442\u044B\u0432\u0430\u044E\u0442\u0441\u044F \u0434\u0430\u043D\u043D\u044B\u0435 \u043A\u043E\u0448\u0435\u043B\u044C\u043A\u0430",
    "settings.terms.row": "\u0423\u0441\u043B\u043E\u0432\u0438\u044F \u0438 \u043F\u043E\u043B\u044C\u0437\u043E\u0432\u0430\u0442\u0435\u043B\u044C\u0441\u043A\u043E\u0435 \u0441\u043E\u0433\u043B\u0430\u0448\u0435\u043D\u0438\u0435",
    "settings.terms.detail": "\u0412\u0441\u0442\u0443\u043F\u0430\u0435\u0442 \u0432 \u0441\u0438\u043B\u0443 2 \u043E\u043A\u0442\u044F\u0431\u0440\u044F 2026 \u0433.",
    "settings.back": "\u041D\u0430\u0437\u0430\u0434",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u042F\u0437\u044B\u043A \u0438 \u0432\u0430\u043B\u044E\u0442\u0430",
    "display.intro": "\u0412\u044B\u0431\u0435\u0440\u0438\u0442\u0435, \u043A\u0430\u043A \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u0442\u0441\u044F \u0432\u0430\u0448 \u043A\u043E\u0448\u0435\u043B\u0451\u043A. \u042D\u0442\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043D\u0435 \u043C\u0435\u043D\u044F\u044E\u0442 \u0432\u0430\u0448\u0438 \u0430\u043A\u0442\u0438\u0432\u044B \u0438 \u0441\u0443\u043C\u043C\u044B \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0439.",
    "display.languageLabel": "\u042F\u0437\u044B\u043A \u0438 \u0440\u0435\u0433\u0438\u043E\u043D",
    "display.previewNote": "\u041F\u0435\u0440\u0435\u0432\u043E\u0434 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430 \u0432\u044B\u043F\u043E\u043B\u043D\u044F\u0435\u0442\u0441\u044F. \u041B\u044E\u0431\u043E\u0439 \u0442\u0435\u043A\u0441\u0442 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u0432\u043E\u0434\u0430 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u0435\u0442\u0441\u044F \u043D\u0430 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u043E\u043C.",
    "display.currencyLabel": "\u0412\u0430\u043B\u044E\u0442\u0430 \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u0438\u044F \u043F\u043E\u0440\u0442\u0444\u0435\u043B\u044F",
    "display.currencyNote": "\u0421\u0442\u043E\u0438\u043C\u043E\u0441\u0442\u044C \u043F\u043E\u0440\u0442\u0444\u0435\u043B\u044F \u044F\u0432\u043B\u044F\u0435\u0442\u0441\u044F \u043F\u0440\u0438\u0431\u043B\u0438\u0437\u0438\u0442\u0435\u043B\u044C\u043D\u043E\u0439. \u041A\u043E\u0442\u0438\u0440\u043E\u0432\u043A\u0438 \u0438 \u043B\u0438\u043C\u0438\u0442\u044B \u043A\u043E\u043C\u0438\u0441\u0441\u0438\u0439 \u0441\u043E\u0445\u0440\u0430\u043D\u044F\u044E\u0442 \u044F\u0432\u043D\u043E \u0443\u043A\u0430\u0437\u0430\u043D\u043D\u0443\u044E \u0432\u0430\u043B\u044E\u0442\u0443. \u041A\u0443\u0440\u0441\u044B \u043A\u043E\u043D\u0432\u0435\u0440\u0442\u0430\u0446\u0438\u0438 \u0431\u0435\u0440\u0443\u0442\u0441\u044F \u0438\u0437 CoinGecko; \u0435\u0441\u043B\u0438 \u043E\u043D\u0438 \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u044B, \u0437\u043D\u0430\u0447\u0435\u043D\u0438\u044F \u043E\u0442\u043E\u0431\u0440\u0430\u0436\u0430\u044E\u0442\u0441\u044F \u0432 USD.",
    "display.save": "\u0421\u043E\u0445\u0440\u0430\u043D\u0438\u0442\u044C \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438"
  };

  // src/locales/pl.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var pl = {
    // ---- shared
    "common.back": "Wstecz",
    "common.saved": "Preferencje zapisane",
    "common.saveFailed": "Nie uda\u0142o si\u0119 zapisa\u0107. Spr\xF3buj ponownie.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 zatwierdzenie portfela",
    "approval.account": "konto",
    "approval.chain": "sie\u0107",
    "approval.undecodedTitle": "Nie zdekodowano w portfelu \u2014 sprawd\u017A dok\u0142adnie:",
    "approval.payloadSummary": "Nieprzetworzone \u017C\u0105danie",
    "approval.payloadLabel": "payload",
    "approval.reject": "Odrzu\u0107",
    "approval.approve": "Zatwierd\u017A",
    "approval.kind.connect": "chce po\u0142\u0105czy\u0107 si\u0119 z Twoim portfelem",
    "approval.kind.signMessage": "chce, aby\u015B podpisa\u0142 wiadomo\u015B\u0107",
    "approval.kind.signTransaction": "chce, aby\u015B zatwierdzi\u0142 transakcj\u0119",
    "approval.kind.switchChain": "chce zmieni\u0107 sie\u0107 Twojego portfela (EIP-3326)",
    "approval.kind.addChain": "chce doda\u0107 niestandardow\u0105 sie\u0107 EVM",
    // ---- onboarding + import
    "onboarding.intro": "Utw\xF3rz nowy portfel lub przywr\xF3\u0107 istniej\u0105cy.",
    "onboarding.create": "Utw\xF3rz nowy portfel",
    "onboarding.import": "Zaimportuj istniej\u0105c\u0105 fraz\u0119",
    "onboarding.advancedPassphrase": "Zaawansowane: dodaj passphrase (25. s\u0142owo)",
    "onboarding.startingEngine": "Uruchamianie silnika kluczy\u2026",
    "onboarding.showWords.title": "Twoja fraza odzyskiwania",
    "onboarding.showWords.warn": "Zapisz te {count} s\u0142\xF3w na papierze, w kolejno\u015Bci. One S\u0104 portfelem \u2014 kto je ma, ma wszystko, a nikt (\u0142\u0105cznie z nami) nie odzyska ich za Ciebie.",
    "onboarding.showWords.done": "Zapisa\u0142em je",
    "onboarding.verify.title": "Udowodnij to",
    "onboarding.verify.intro": "Wpisz \u017C\u0105dane s\u0142owa z pisemnej kopii zapasowej \u2014 nie z pami\u0119ci.",
    "onboarding.verify.wordPlaceholder": "S\u0142owo nr {index}",
    "onboarding.verify.showAgain": "Poka\u017C s\u0142owa ponownie",
    "onboarding.verify.check": "Zweryfikuj",
    "onboarding.verify.mismatch": "Co najmniej jedno s\u0142owo si\u0119 nie zgadza. Sprawd\u017A papierow\u0105 kopi\u0119 zapasow\u0105.",
    "onboarding.import.title": "Importuj portfel",
    "onboarding.import.placeholder": "Twoja fraza 12/24 s\u0142\xF3w",
    "onboarding.import.continue": "Kontynuuj",
    "onboarding.setPassword.title": "Ustaw has\u0142o",
    "onboarding.setPassword.save": "Zapisz portfel",
    "onboarding.setPassword.encrypting": "Szyfrowanie\u2026",
    "onboarding.setPassword.deriving": "Wyprowadzanie adres\xF3w\u2026",
    "onboarding.setPassword.mismatch": "Has\u0142a nie s\u0105 zgodne.",
    // ---- send / confirm
    "send.title": "Wy\u015Blij",
    "send.intro": "Wy\u015Blij do innego portfela. Dopasuj sie\u0107 do odbiorcy.",
    "send.network": "Sie\u0107",
    "send.recipient": "Adres odbiorcy",
    "send.recipientPlaceholder": "Wklej adres portfela",
    "send.amountPlaceholder": "Kwota",
    "send.memoPlaceholder": "Memo (wp\u0142aty XRP \u2014 wklej z mostu)",
    "send.back": "Wstecz",
    "send.reviewAndSend": "Sprawd\u017A i wy\u015Blij",
    "send.belowBaseFee": "Ta op\u0142ata jest ni\u017Csza od bie\u017C\u0105cej op\u0142aty podstawowej \u2014 transakcja nigdy nie zosta\u0142aby do\u0142\u0105czona. Zwi\u0119ksz j\u0105 przed wys\u0142aniem.",
    "send.feeConfirm": "{message}\n\nWys\u0142a\u0107 mimo to?",
    "send.confirm": "Wys\u0142a\u0107 {amount} do\n{recipient}\n\nprzez {network}?\n\nTego nie mo\u017Cna cofn\u0105\u0107.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F BRAK MEMO. Je\u015Bli to miejsce docelowe wymaga memo (most, gie\u0142da lub adres wp\u0142aty), \u015Brodki mog\u0105 by\u0107 NIEODZYSKALNE bez niego.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Minimum THORChain dla {network} wynosi {minimum} \u2014 wp\u0142aty przez most poni\u017Cej tej kwoty s\u0105 zwracane, a nie wymieniane.",
    // ---- settings hub
    "settings.title": "Ustawienia",
    "settings.intro": "Uczy\u0144 ten portfel swoim.",
    "settings.section.experience": "Twoje \u015Brodowisko",
    "settings.section.security": "Bezpiecze\u0144stwo i prywatno\u015B\u0107",
    "settings.section.networks": "Sieci i po\u0142\u0105czenia",
    "settings.section.about": "O Starport",
    "settings.display.row": "J\u0119zyk i waluta",
    "settings.display.detail": "Preferencje wy\u015Bwietlania",
    "settings.lock.row": "Automatyczna blokada",
    "settings.password.row": "Zmie\u0144 has\u0142o",
    "settings.password.detail": "Chro\u0144 to urz\u0105dzenie",
    "settings.sites.row": "Po\u0142\u0105czone witryny",
    "settings.sites.detail": "Sprawd\u017A lub roz\u0142\u0105cz aplikacje",
    "settings.recovery.group": "Odzyskiwanie i zaawansowane bezpiecze\u0144stwo",
    "settings.seed.row": "Fraza odzyskiwania",
    "settings.seed.detail": "Poka\u017C po wpisaniu has\u0142a",
    "settings.keys.row": "Klucze prywatne",
    "settings.keys.detail": "Wyeksportuj klucz dla konkretnej sieci",
    "settings.passphrase.row": "Dodatkowa passphrase",
    "settings.customNetworks.row": "Sieci dla witryn",
    "settings.customNetworks.detail": "Dodawaj sieci i wybieraj RPC",
    "settings.rpc.row": "Niestandardowy RPC",
    "settings.rpc.detail": "U\u017Cywaj preferowanych dostawc\xF3w sieci",
    "settings.api.row": "Klucze API",
    "settings.api.detail": "Zarz\u0105dzaj opcjonalnym dost\u0119pem dostawc\xF3w",
    "settings.devnets.row": "Sieci deweloperskie",
    "settings.devnets.detail": "Przewodniki referencyjne devnet i testnet",
    "settings.network.group": "Sie\u0107 po\u0142\u0105czenia aplikacji",
    "settings.network.row": "Aplikacje zgodne z Solana",
    "settings.xdex.row": "Zgodno\u015B\u0107 po\u0142\u0105czenia XDEX",
    "settings.xdex.detail": "Domy\u015Blnie wy\u0142\u0105czone \xB7 po\u0142\u0105cz przez Backpack",
    "settings.about.publisher": "Starport jest wydawany przez Starport LLC.",
    "settings.website.row": "Strona produktu",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Aktualizacje portfela",
    "settings.updates.detail": "Wersja, automatyczne aktualizacje i status",
    "settings.help.row": "Pomoc i wsparcie",
    "settings.help.detail": "Wysy\u0142anie, odbieranie, swapy i kopie zapasowe",
    "settings.privacy.row": "Informacja o prywatno\u015Bci",
    "settings.privacy.detail": "Jak przetwarzane s\u0105 dane portfela",
    "settings.terms.row": "Warunki i umowa u\u017Cytkownika",
    "settings.terms.detail": "Obowi\u0105zuje od 2 pa\u017Adziernika 2026 r.",
    "settings.back": "Wstecz",
    // ---- Language & currency (display preferences) screen
    "display.title": "J\u0119zyk i waluta",
    "display.intro": "Wybierz spos\xF3b wy\u015Bwietlania portfela. Te ustawienia nie zmieniaj\u0105 Twoich aktyw\xF3w ani kwot transakcji.",
    "display.languageLabel": "J\u0119zyk i region",
    "display.previewNote": "T\u0142umaczenie interfejsu jest w toku. Tekst bez t\u0142umaczenia jest wy\u015Bwietlany po angielsku.",
    "display.currencyLabel": "Waluta wy\u015Bwietlania portfela",
    "display.currencyNote": "Warto\u015Bci portfela s\u0105 szacunkowe. Notowania i limity op\u0142at zachowuj\u0105 wyra\u017Anie podan\u0105 walut\u0119. Kursy wymiany pochodz\u0105 z CoinGecko; je\u015Bli s\u0105 niedost\u0119pne, warto\u015Bci s\u0105 wy\u015Bwietlane w USD.",
    "display.save": "Zapisz preferencje"
  };

  // src/locales/zh-CN.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var zhCN = {
    // ---- shared
    "common.back": "\u8FD4\u56DE",
    "common.saved": "\u504F\u597D\u8BBE\u7F6E\u5DF2\u4FDD\u5B58",
    "common.saveFailed": "\u65E0\u6CD5\u4FDD\u5B58\uFF0C\u8BF7\u91CD\u8BD5\u3002",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \u94B1\u5305\u6388\u6743",
    "approval.account": "\u8D26\u6237",
    "approval.chain": "\u7F51\u7EDC",
    "approval.undecodedTitle": "\u94B1\u5305\u65E0\u6CD5\u89E3\u7801\u6B64\u5185\u5BB9\u2014\u2014\u8BF7\u4ED4\u7EC6\u6838\u5BF9\uFF1A",
    "approval.payloadSummary": "\u539F\u59CB\u8BF7\u6C42\u8F7D\u8377",
    "approval.payloadLabel": "\u8F7D\u8377",
    "approval.reject": "\u62D2\u7EDD",
    "approval.approve": "\u6279\u51C6",
    "approval.kind.connect": "\u60F3\u8981\u8FDE\u63A5\u5230\u4F60\u7684\u94B1\u5305",
    "approval.kind.signMessage": "\u60F3\u8981\u4F60\u7B7E\u7F72\u4E00\u6761\u6D88\u606F",
    "approval.kind.signTransaction": "\u60F3\u8981\u4F60\u6279\u51C6\u4E00\u7B14\u4EA4\u6613",
    "approval.kind.switchChain": "\u60F3\u8981\u5207\u6362\u4F60\u94B1\u5305\u7684\u7F51\u7EDC\uFF08EIP-3326\uFF09",
    "approval.kind.addChain": "\u60F3\u8981\u6DFB\u52A0\u4E00\u4E2A\u81EA\u5B9A\u4E49 EVM \u7F51\u7EDC",
    // ---- onboarding + import
    "onboarding.intro": "\u521B\u5EFA\u65B0\u94B1\u5305\u6216\u6062\u590D\u5DF2\u6709\u94B1\u5305\u3002",
    "onboarding.create": "\u521B\u5EFA\u65B0\u94B1\u5305",
    "onboarding.import": "\u5BFC\u5165\u5DF2\u6709\u52A9\u8BB0\u8BCD",
    "onboarding.advancedPassphrase": "\u9AD8\u7EA7\uFF1A\u6DFB\u52A0\u5BC6\u7801\u77ED\u8BED\uFF08\u7B2C 25 \u4E2A\u5355\u8BCD\uFF09",
    "onboarding.startingEngine": "\u6B63\u5728\u542F\u52A8\u5BC6\u94A5\u5F15\u64CE\u2026",
    "onboarding.showWords.title": "\u4F60\u7684\u6062\u590D\u52A9\u8BB0\u8BCD",
    "onboarding.showWords.warn": "\u5C06\u8FD9 {count} \u4E2A\u5355\u8BCD\u6309\u987A\u5E8F\u5199\u5728\u7EB8\u4E0A\u3002\u5B83\u4EEC\u5C31\u662F\u94B1\u5305\u672C\u8EAB\u2014\u2014\u4EFB\u4F55\u6301\u6709\u5B83\u4EEC\u7684\u4EBA\u90FD\u62E5\u6709\u4E00\u5207\uFF0C\u4E14\u4EFB\u4F55\u4EBA\uFF08\u5305\u62EC\u6211\u4EEC\uFF09\u90FD\u65E0\u6CD5\u4E3A\u4F60\u627E\u56DE\u3002",
    "onboarding.showWords.done": "\u6211\u5DF2\u6284\u5199\u4E0B\u6765",
    "onboarding.verify.title": "\u9A8C\u8BC1\u4E00\u4E0B",
    "onboarding.verify.intro": "\u8BF7\u4ECE\u4F60\u7684\u4E66\u9762\u5907\u4EFD\u4E2D\u8F93\u5165\u6240\u8981\u6C42\u7684\u5355\u8BCD\u2014\u2014\u4E0D\u8981\u51ED\u8BB0\u5FC6\u3002",
    "onboarding.verify.wordPlaceholder": "\u7B2C {index} \u4E2A\u5355\u8BCD",
    "onboarding.verify.showAgain": "\u518D\u6B21\u663E\u793A\u52A9\u8BB0\u8BCD",
    "onboarding.verify.check": "\u9A8C\u8BC1",
    "onboarding.verify.mismatch": "\u4E00\u4E2A\u6216\u591A\u4E2A\u5355\u8BCD\u4E0D\u5339\u914D\u3002\u8BF7\u68C0\u67E5\u4F60\u7684\u7EB8\u8D28\u5907\u4EFD\u3002",
    "onboarding.import.title": "\u5BFC\u5165\u94B1\u5305",
    "onboarding.import.placeholder": "\u4F60\u7684 12/24 \u4E2A\u5355\u8BCD\u52A9\u8BB0\u8BCD",
    "onboarding.import.continue": "\u7EE7\u7EED",
    "onboarding.setPassword.title": "\u8BBE\u7F6E\u5BC6\u7801",
    "onboarding.setPassword.save": "\u4FDD\u5B58\u94B1\u5305",
    "onboarding.setPassword.encrypting": "\u6B63\u5728\u52A0\u5BC6\u2026",
    "onboarding.setPassword.deriving": "\u6B63\u5728\u6D3E\u751F\u5730\u5740\u2026",
    "onboarding.setPassword.mismatch": "\u5BC6\u7801\u77ED\u8BED\u4E0D\u4E00\u81F4\u3002",
    // ---- send / confirm
    "send.title": "\u53D1\u9001",
    "send.intro": "\u53D1\u9001\u5230\u53E6\u4E00\u4E2A\u94B1\u5305\u3002\u8BF7\u8BA9\u7F51\u7EDC\u4E0E\u6536\u6B3E\u65B9\u5339\u914D\u3002",
    "send.network": "\u7F51\u7EDC",
    "send.recipient": "\u6536\u6B3E\u5730\u5740",
    "send.recipientPlaceholder": "\u7C98\u8D34\u94B1\u5305\u5730\u5740",
    "send.amountPlaceholder": "\u91D1\u989D",
    "send.memoPlaceholder": "memo\uFF08XRP \u5145\u503C\u2014\u2014\u8BF7\u4ECE\u8DE8\u94FE\u6865\u7C98\u8D34\uFF09",
    "send.back": "\u8FD4\u56DE",
    "send.reviewAndSend": "\u68C0\u67E5\u5E76\u53D1\u9001",
    "send.belowBaseFee": "\u8BE5\u624B\u7EED\u8D39\u4F4E\u4E8E\u5F53\u524D\u57FA\u7840\u624B\u7EED\u8D39\u2014\u2014\u4EA4\u6613\u5C06\u6C38\u8FDC\u65E0\u6CD5\u88AB\u6253\u5305\u3002\u8BF7\u63D0\u9AD8\u540E\u518D\u53D1\u9001\u3002",
    "send.feeConfirm": "{message}\n\n\u4ECD\u8981\u53D1\u9001\u5417\uFF1F",
    "send.confirm": "\u5C06 {amount} \u53D1\u9001\u81F3\n{recipient}\n\n\u901A\u8FC7 {network}\uFF1F\n\n\u6B64\u64CD\u4F5C\u65E0\u6CD5\u64A4\u9500\u3002{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u672A\u9644\u52A0 MEMO\u3002\u5982\u679C\u8BE5\u76EE\u6807\u5730\u5740\u9700\u8981 memo\uFF08\u8DE8\u94FE\u6865\u3001\u4EA4\u6613\u6240\u6216\u5145\u503C\u5730\u5740\uFF09\uFF0C\u7F3A\u5C11\u5B83\u8D44\u91D1\u53EF\u80FD\u65E0\u6CD5\u627E\u56DE\u3002",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain \u5BF9 {network} \u7684\u6700\u4F4E\u9650\u989D\u4E3A {minimum}\u2014\u2014\u4F4E\u4E8E\u6B64\u6570\u989D\u7684\u8DE8\u94FE\u6865\u5145\u503C\u4F1A\u88AB\u9000\u56DE\uFF0C\u800C\u4E0D\u4F1A\u8FDB\u884C\u5151\u6362\u3002",
    // ---- settings hub
    "settings.title": "\u8BBE\u7F6E",
    "settings.intro": "\u8BA9\u8FD9\u4E2A\u94B1\u5305\u771F\u6B63\u5C5E\u4E8E\u4F60\u3002",
    "settings.section.experience": "\u4F60\u7684\u4F7F\u7528\u4F53\u9A8C",
    "settings.section.security": "\u5B89\u5168\u4E0E\u9690\u79C1",
    "settings.section.networks": "\u7F51\u7EDC\u4E0E\u8FDE\u63A5",
    "settings.section.about": "\u5173\u4E8E Starport",
    "settings.display.row": "\u8BED\u8A00\u4E0E\u8D27\u5E01",
    "settings.display.detail": "\u663E\u793A\u504F\u597D",
    "settings.lock.row": "\u81EA\u52A8\u9501\u5B9A",
    "settings.password.row": "\u4FEE\u6539\u5BC6\u7801",
    "settings.password.detail": "\u4FDD\u62A4\u6B64\u8BBE\u5907",
    "settings.sites.row": "\u5DF2\u8FDE\u63A5\u7684\u7F51\u7AD9",
    "settings.sites.detail": "\u67E5\u770B\u6216\u65AD\u5F00\u5E94\u7528\u8FDE\u63A5",
    "settings.recovery.group": "\u6062\u590D\u4E0E\u9AD8\u7EA7\u5B89\u5168",
    "settings.seed.row": "\u6062\u590D\u52A9\u8BB0\u8BCD",
    "settings.seed.detail": "\u8F93\u5165\u5BC6\u7801\u540E\u67E5\u770B",
    "settings.keys.row": "\u79C1\u94A5",
    "settings.keys.detail": "\u5BFC\u51FA\u7279\u5B9A\u7F51\u7EDC\u7684\u5BC6\u94A5",
    "settings.passphrase.row": "\u9644\u52A0\u5BC6\u7801\u77ED\u8BED",
    "settings.customNetworks.row": "\u7F51\u7AD9\u53EF\u7528\u7684\u7F51\u7EDC",
    "settings.customNetworks.detail": "\u6DFB\u52A0\u7F51\u7EDC\u5E76\u9009\u62E9 RPC",
    "settings.rpc.row": "\u81EA\u5B9A\u4E49 RPC",
    "settings.rpc.detail": "\u4F7F\u7528\u4F60\u504F\u597D\u7684\u7F51\u7EDC\u63D0\u4F9B\u5546",
    "settings.api.row": "API \u5BC6\u94A5",
    "settings.api.detail": "\u7BA1\u7406\u53EF\u9009\u7684\u63D0\u4F9B\u5546\u8BBF\u95EE",
    "settings.devnets.row": "\u5F00\u53D1\u8005\u7F51\u7EDC",
    "settings.devnets.detail": "Devnet \u4E0E testnet \u53C2\u8003\u6307\u5357",
    "settings.network.group": "\u5E94\u7528\u8FDE\u63A5\u7F51\u7EDC",
    "settings.network.row": "\u517C\u5BB9 Solana \u7684\u5E94\u7528",
    "settings.xdex.row": "XDEX \u8FDE\u63A5\u517C\u5BB9\u6027",
    "settings.xdex.detail": "\u9ED8\u8BA4\u5173\u95ED \xB7 \u901A\u8FC7 Backpack \u8FDE\u63A5",
    "settings.about.publisher": "Starport \u7531 Starport LLC \u53D1\u5E03\u3002",
    "settings.website.row": "\u4EA7\u54C1\u7F51\u7AD9",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u94B1\u5305\u66F4\u65B0",
    "settings.updates.detail": "\u7248\u672C\u3001\u81EA\u52A8\u66F4\u65B0\u4E0E\u66F4\u65B0\u72B6\u6001",
    "settings.help.row": "\u5E2E\u52A9\u4E0E\u652F\u6301",
    "settings.help.detail": "\u53D1\u9001\u3001\u63A5\u6536\u3001\u5151\u6362\u4E0E\u5907\u4EFD",
    "settings.privacy.row": "\u9690\u79C1\u58F0\u660E",
    "settings.privacy.detail": "\u94B1\u5305\u6570\u636E\u7684\u5904\u7406\u65B9\u5F0F",
    "settings.terms.row": "\u6761\u6B3E\u4E0E\u7528\u6237\u534F\u8BAE",
    "settings.terms.detail": "2026 \u5E74 10 \u6708 2 \u65E5\u751F\u6548",
    "settings.back": "\u8FD4\u56DE",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u8BED\u8A00\u4E0E\u8D27\u5E01",
    "display.intro": "\u9009\u62E9\u94B1\u5305\u7684\u663E\u793A\u65B9\u5F0F\u3002\u8FD9\u4E9B\u8BBE\u7F6E\u4E0D\u4F1A\u6539\u53D8\u4F60\u7684\u8D44\u4EA7\u6216\u4EA4\u6613\u91D1\u989D\u3002",
    "display.languageLabel": "\u8BED\u8A00\u4E0E\u5730\u533A",
    "display.previewNote": "\u754C\u9762\u7FFB\u8BD1\u4ECD\u5728\u8FDB\u884C\u4E2D\u3002\u4EFB\u4F55\u5C1A\u672A\u7FFB\u8BD1\u7684\u6587\u672C\u5C06\u4EE5\u82F1\u6587\u663E\u793A\u3002",
    "display.currencyLabel": "\u8D44\u4EA7\u7EC4\u5408\u663E\u793A\u8D27\u5E01",
    "display.currencyNote": "\u8D44\u4EA7\u7EC4\u5408\u4EF7\u503C\u5747\u4E3A\u4F30\u7B97\u3002\u62A5\u4EF7\u548C\u624B\u7EED\u8D39\u4E0A\u9650\u4FDD\u7559\u5176\u660E\u786E\u6807\u793A\u7684\u8D27\u5E01\u3002\u6362\u7B97\u6C47\u7387\u6765\u81EA CoinGecko\uFF1B\u5982\u65E0\u6CD5\u83B7\u53D6\uFF0C\u4EF7\u503C\u5C06\u4EE5 USD \u6807\u793A\u3002",
    "display.save": "\u4FDD\u5B58\u504F\u597D\u8BBE\u7F6E"
  };

  // src/locales/zh-TW.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var zhTW = {
    // ---- shared
    "common.back": "\u8FD4\u56DE",
    "common.saved": "\u504F\u597D\u8A2D\u5B9A\u5DF2\u5132\u5B58",
    "common.saveFailed": "\u7121\u6CD5\u5132\u5B58\uFF0C\u8ACB\u518D\u8A66\u4E00\u6B21\u3002",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \u9322\u5305\u6388\u6B0A",
    "approval.account": "\u5E33\u6236",
    "approval.chain": "\u7DB2\u8DEF",
    "approval.undecodedTitle": "\u9322\u5305\u7121\u6CD5\u89E3\u78BC\u6B64\u5167\u5BB9\u2014\u2014\u8ACB\u4ED4\u7D30\u6838\u5C0D\uFF1A",
    "approval.payloadSummary": "\u539F\u59CB\u8ACB\u6C42\u8CA0\u8F09",
    "approval.payloadLabel": "\u8CA0\u8F09",
    "approval.reject": "\u62D2\u7D55",
    "approval.approve": "\u6838\u51C6",
    "approval.kind.connect": "\u60F3\u8981\u9023\u7DDA\u5230\u4F60\u7684\u9322\u5305",
    "approval.kind.signMessage": "\u60F3\u8981\u4F60\u7C3D\u7F72\u4E00\u5247\u8A0A\u606F",
    "approval.kind.signTransaction": "\u60F3\u8981\u4F60\u6838\u51C6\u4E00\u7B46\u4EA4\u6613",
    "approval.kind.switchChain": "\u60F3\u8981\u5207\u63DB\u4F60\u9322\u5305\u7684\u7DB2\u8DEF\uFF08EIP-3326\uFF09",
    "approval.kind.addChain": "\u60F3\u8981\u65B0\u589E\u4E00\u500B\u81EA\u8A02 EVM \u7DB2\u8DEF",
    // ---- onboarding + import
    "onboarding.intro": "\u5EFA\u7ACB\u65B0\u9322\u5305\u6216\u9084\u539F\u73FE\u6709\u9322\u5305\u3002",
    "onboarding.create": "\u5EFA\u7ACB\u65B0\u9322\u5305",
    "onboarding.import": "\u532F\u5165\u73FE\u6709\u52A9\u8A18\u8A5E",
    "onboarding.advancedPassphrase": "\u9032\u968E\uFF1A\u65B0\u589E\u5BC6\u78BC\u77ED\u8A9E\uFF08\u7B2C 25 \u500B\u55AE\u8A5E\uFF09",
    "onboarding.startingEngine": "\u6B63\u5728\u555F\u52D5\u91D1\u9470\u5F15\u64CE\u2026",
    "onboarding.showWords.title": "\u4F60\u7684\u5FA9\u539F\u52A9\u8A18\u8A5E",
    "onboarding.showWords.warn": "\u5C07\u9019 {count} \u500B\u55AE\u8A5E\u4F9D\u5E8F\u5BEB\u5728\u7D19\u4E0A\u3002\u5B83\u5011\u5C31\u662F\u9322\u5305\u672C\u8EAB\u2014\u2014\u4EFB\u4F55\u6301\u6709\u5B83\u5011\u7684\u4EBA\u90FD\u64C1\u6709\u4E00\u5207\uFF0C\u4E14\u4EFB\u4F55\u4EBA\uFF08\u5305\u62EC\u6211\u5011\uFF09\u90FD\u7121\u6CD5\u70BA\u4F60\u627E\u56DE\u3002",
    "onboarding.showWords.done": "\u6211\u5DF2\u6284\u5BEB\u4E0B\u4F86",
    "onboarding.verify.title": "\u9A57\u8B49\u4E00\u4E0B",
    "onboarding.verify.intro": "\u8ACB\u5F9E\u4F60\u7684\u66F8\u9762\u5099\u4EFD\u4E2D\u8F38\u5165\u6240\u8981\u6C42\u7684\u55AE\u8A5E\u2014\u2014\u4E0D\u8981\u6191\u8A18\u61B6\u3002",
    "onboarding.verify.wordPlaceholder": "\u7B2C {index} \u500B\u55AE\u8A5E",
    "onboarding.verify.showAgain": "\u518D\u6B21\u986F\u793A\u52A9\u8A18\u8A5E",
    "onboarding.verify.check": "\u9A57\u8B49",
    "onboarding.verify.mismatch": "\u4E00\u500B\u6216\u591A\u500B\u55AE\u8A5E\u4E0D\u76F8\u7B26\u3002\u8ACB\u6AA2\u67E5\u4F60\u7684\u7D19\u672C\u5099\u4EFD\u3002",
    "onboarding.import.title": "\u532F\u5165\u9322\u5305",
    "onboarding.import.placeholder": "\u4F60\u7684 12/24 \u500B\u55AE\u8A5E\u52A9\u8A18\u8A5E",
    "onboarding.import.continue": "\u7E7C\u7E8C",
    "onboarding.setPassword.title": "\u8A2D\u5B9A\u5BC6\u78BC",
    "onboarding.setPassword.save": "\u5132\u5B58\u9322\u5305",
    "onboarding.setPassword.encrypting": "\u6B63\u5728\u52A0\u5BC6\u2026",
    "onboarding.setPassword.deriving": "\u6B63\u5728\u884D\u751F\u5730\u5740\u2026",
    "onboarding.setPassword.mismatch": "\u5BC6\u78BC\u77ED\u8A9E\u4E0D\u4E00\u81F4\u3002",
    // ---- send / confirm
    "send.title": "\u50B3\u9001",
    "send.intro": "\u50B3\u9001\u5230\u53E6\u4E00\u500B\u9322\u5305\u3002\u8ACB\u8B93\u7DB2\u8DEF\u8207\u6536\u6B3E\u65B9\u76F8\u7B26\u3002",
    "send.network": "\u7DB2\u8DEF",
    "send.recipient": "\u6536\u6B3E\u5730\u5740",
    "send.recipientPlaceholder": "\u8CBC\u4E0A\u9322\u5305\u5730\u5740",
    "send.amountPlaceholder": "\u91D1\u984D",
    "send.memoPlaceholder": "memo\uFF08XRP \u5165\u91D1\u2014\u2014\u8ACB\u5F9E\u8DE8\u93C8\u6A4B\u8CBC\u4E0A\uFF09",
    "send.back": "\u8FD4\u56DE",
    "send.reviewAndSend": "\u6AA2\u67E5\u4E26\u50B3\u9001",
    "send.belowBaseFee": "\u8A72\u624B\u7E8C\u8CBB\u4F4E\u65BC\u76EE\u524D\u7684\u57FA\u672C\u624B\u7E8C\u8CBB\u2014\u2014\u4EA4\u6613\u5C07\u6C38\u9060\u7121\u6CD5\u88AB\u6253\u5305\u3002\u8ACB\u63D0\u9AD8\u5F8C\u518D\u50B3\u9001\u3002",
    "send.feeConfirm": "{message}\n\n\u4ECD\u8981\u50B3\u9001\u55CE\uFF1F",
    "send.confirm": "\u5C07 {amount} \u50B3\u9001\u81F3\n{recipient}\n\n\u900F\u904E {network}\uFF1F\n\n\u6B64\u64CD\u4F5C\u7121\u6CD5\u5FA9\u539F\u3002{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u672A\u9644\u52A0 MEMO\u3002\u5982\u679C\u6B64\u76EE\u6A19\u5730\u5740\u9700\u8981 memo\uFF08\u8DE8\u93C8\u6A4B\u3001\u4EA4\u6613\u6240\u6216\u5165\u91D1\u5730\u5740\uFF09\uFF0C\u7F3A\u5C11\u5B83\u8CC7\u91D1\u53EF\u80FD\u7121\u6CD5\u8FFD\u56DE\u3002",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain \u5C0D {network} \u7684\u6700\u4F4E\u9650\u984D\u70BA {minimum}\u2014\u2014\u4F4E\u65BC\u6B64\u91D1\u984D\u7684\u8DE8\u93C8\u6A4B\u5165\u91D1\u6703\u88AB\u9000\u56DE\uFF0C\u800C\u4E0D\u6703\u9032\u884C\u514C\u63DB\u3002",
    // ---- settings hub
    "settings.title": "\u8A2D\u5B9A",
    "settings.intro": "\u8B93\u9019\u500B\u9322\u5305\u771F\u6B63\u5C6C\u65BC\u4F60\u3002",
    "settings.section.experience": "\u4F60\u7684\u4F7F\u7528\u9AD4\u9A57",
    "settings.section.security": "\u5B89\u5168\u6027\u8207\u96B1\u79C1",
    "settings.section.networks": "\u7DB2\u8DEF\u8207\u9023\u7DDA",
    "settings.section.about": "\u95DC\u65BC Starport",
    "settings.display.row": "\u8A9E\u8A00\u8207\u8CA8\u5E63",
    "settings.display.detail": "\u986F\u793A\u504F\u597D",
    "settings.lock.row": "\u81EA\u52D5\u9396\u5B9A",
    "settings.password.row": "\u8B8A\u66F4\u5BC6\u78BC",
    "settings.password.detail": "\u4FDD\u8B77\u6B64\u88DD\u7F6E",
    "settings.sites.row": "\u5DF2\u9023\u7DDA\u7684\u7DB2\u7AD9",
    "settings.sites.detail": "\u67E5\u770B\u6216\u4E2D\u65B7\u61C9\u7528\u7A0B\u5F0F\u9023\u7DDA",
    "settings.recovery.group": "\u5FA9\u539F\u8207\u9032\u968E\u5B89\u5168\u6027",
    "settings.seed.row": "\u5FA9\u539F\u52A9\u8A18\u8A5E",
    "settings.seed.detail": "\u8F38\u5165\u5BC6\u78BC\u5F8C\u6AA2\u8996",
    "settings.keys.row": "\u79C1\u5BC6\u91D1\u9470",
    "settings.keys.detail": "\u532F\u51FA\u7279\u5B9A\u7DB2\u8DEF\u7684\u91D1\u9470",
    "settings.passphrase.row": "\u9644\u52A0\u5BC6\u78BC\u77ED\u8A9E",
    "settings.customNetworks.row": "\u7DB2\u7AD9\u53EF\u7528\u7684\u7DB2\u8DEF",
    "settings.customNetworks.detail": "\u65B0\u589E\u7DB2\u8DEF\u4E26\u9078\u64C7 RPC",
    "settings.rpc.row": "\u81EA\u8A02 RPC",
    "settings.rpc.detail": "\u4F7F\u7528\u4F60\u504F\u597D\u7684\u7DB2\u8DEF\u4F9B\u61C9\u5546",
    "settings.api.row": "API \u91D1\u9470",
    "settings.api.detail": "\u7BA1\u7406\u9078\u7528\u7684\u4F9B\u61C9\u5546\u5B58\u53D6",
    "settings.devnets.row": "\u958B\u767C\u8005\u7DB2\u8DEF",
    "settings.devnets.detail": "Devnet \u8207 testnet \u53C3\u8003\u6307\u5357",
    "settings.network.group": "\u61C9\u7528\u7A0B\u5F0F\u9023\u7DDA\u7DB2\u8DEF",
    "settings.network.row": "\u76F8\u5BB9\u65BC Solana \u7684\u61C9\u7528\u7A0B\u5F0F",
    "settings.xdex.row": "XDEX \u9023\u7DDA\u76F8\u5BB9\u6027",
    "settings.xdex.detail": "\u9810\u8A2D\u95DC\u9589 \xB7 \u900F\u904E Backpack \u9023\u7DDA",
    "settings.about.publisher": "Starport \u7531 Starport LLC \u767C\u884C\u3002",
    "settings.website.row": "\u7522\u54C1\u7DB2\u7AD9",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u9322\u5305\u66F4\u65B0",
    "settings.updates.detail": "\u7248\u672C\u3001\u81EA\u52D5\u66F4\u65B0\u8207\u66F4\u65B0\u72C0\u614B",
    "settings.help.row": "\u8AAA\u660E\u8207\u652F\u63F4",
    "settings.help.detail": "\u50B3\u9001\u3001\u63A5\u6536\u3001\u514C\u63DB\u8207\u5099\u4EFD",
    "settings.privacy.row": "\u96B1\u79C1\u6B0A\u8072\u660E",
    "settings.privacy.detail": "\u9322\u5305\u8CC7\u6599\u7684\u8655\u7406\u65B9\u5F0F",
    "settings.terms.row": "\u689D\u6B3E\u8207\u4F7F\u7528\u8005\u5354\u8B70",
    "settings.terms.detail": "2026 \u5E74 10 \u6708 2 \u65E5\u751F\u6548",
    "settings.back": "\u8FD4\u56DE",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u8A9E\u8A00\u8207\u8CA8\u5E63",
    "display.intro": "\u9078\u64C7\u9322\u5305\u7684\u986F\u793A\u65B9\u5F0F\u3002\u9019\u4E9B\u8A2D\u5B9A\u4E0D\u6703\u6539\u8B8A\u4F60\u7684\u8CC7\u7522\u6216\u4EA4\u6613\u91D1\u984D\u3002",
    "display.languageLabel": "\u8A9E\u8A00\u8207\u5730\u5340",
    "display.previewNote": "\u4ECB\u9762\u7FFB\u8B6F\u4ECD\u5728\u9032\u884C\u4E2D\u3002\u4EFB\u4F55\u5C1A\u672A\u7FFB\u8B6F\u7684\u6587\u5B57\u5C07\u4EE5\u82F1\u6587\u986F\u793A\u3002",
    "display.currencyLabel": "\u6295\u8CC7\u7D44\u5408\u986F\u793A\u8CA8\u5E63",
    "display.currencyNote": "\u6295\u8CC7\u7D44\u5408\u50F9\u503C\u5747\u70BA\u4F30\u7B97\u3002\u5831\u50F9\u8207\u624B\u7E8C\u8CBB\u4E0A\u9650\u4FDD\u7559\u5176\u660E\u78BA\u6A19\u793A\u7684\u8CA8\u5E63\u3002\u63DB\u7B97\u532F\u7387\u4F86\u81EA CoinGecko\uFF1B\u82E5\u7121\u6CD5\u53D6\u5F97\uFF0C\u50F9\u503C\u5C07\u4EE5 USD \u6A19\u793A\u3002",
    "display.save": "\u5132\u5B58\u504F\u597D\u8A2D\u5B9A"
  };

  // src/locales/ja.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ja = {
    // ---- shared
    "common.back": "\u623B\u308B",
    "common.saved": "\u8A2D\u5B9A\u3092\u4FDD\u5B58\u3057\u307E\u3057\u305F",
    "common.saveFailed": "\u4FDD\u5B58\u3067\u304D\u307E\u305B\u3093\u3067\u3057\u305F\u3002\u3082\u3046\u4E00\u5EA6\u304A\u8A66\u3057\u304F\u3060\u3055\u3044\u3002",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \u30A6\u30A9\u30EC\u30C3\u30C8\u627F\u8A8D",
    "approval.account": "\u30A2\u30AB\u30A6\u30F3\u30C8",
    "approval.chain": "\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    "approval.undecodedTitle": "\u30A6\u30A9\u30EC\u30C3\u30C8\u3067\u306F\u30C7\u30B3\u30FC\u30C9\u3067\u304D\u307E\u305B\u3093 \u2014 \u614E\u91CD\u306B\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\uFF1A",
    "approval.payloadSummary": "\u751F\u306E\u30EA\u30AF\u30A8\u30B9\u30C8",
    "approval.payloadLabel": "\u30DA\u30A4\u30ED\u30FC\u30C9",
    "approval.reject": "\u62D2\u5426",
    "approval.approve": "\u627F\u8A8D",
    "approval.kind.connect": "\u304C\u3042\u306A\u305F\u306E\u30A6\u30A9\u30EC\u30C3\u30C8\u3078\u306E\u63A5\u7D9A\u3092\u6C42\u3081\u3066\u3044\u307E\u3059",
    "approval.kind.signMessage": "\u304C\u30E1\u30C3\u30BB\u30FC\u30B8\u3078\u306E\u7F72\u540D\u3092\u6C42\u3081\u3066\u3044\u307E\u3059",
    "approval.kind.signTransaction": "\u304C\u30C8\u30E9\u30F3\u30B6\u30AF\u30B7\u30E7\u30F3\u306E\u627F\u8A8D\u3092\u6C42\u3081\u3066\u3044\u307E\u3059",
    "approval.kind.switchChain": "\u304C\u30A6\u30A9\u30EC\u30C3\u30C8\u306E\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u306E\u5207\u308A\u66FF\u3048\u3092\u6C42\u3081\u3066\u3044\u307E\u3059\uFF08EIP-3326\uFF09",
    "approval.kind.addChain": "\u304C\u30AB\u30B9\u30BF\u30E0 EVM \u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u306E\u8FFD\u52A0\u3092\u6C42\u3081\u3066\u3044\u307E\u3059",
    // ---- onboarding + import
    "onboarding.intro": "\u65B0\u3057\u3044\u30A6\u30A9\u30EC\u30C3\u30C8\u3092\u4F5C\u6210\u3059\u308B\u304B\u3001\u65E2\u5B58\u306E\u30A6\u30A9\u30EC\u30C3\u30C8\u3092\u5FA9\u5143\u3057\u307E\u3059\u3002",
    "onboarding.create": "\u65B0\u3057\u3044\u30A6\u30A9\u30EC\u30C3\u30C8\u3092\u4F5C\u6210",
    "onboarding.import": "\u65E2\u5B58\u306E\u30D5\u30EC\u30FC\u30BA\u3092\u30A4\u30F3\u30DD\u30FC\u30C8",
    "onboarding.advancedPassphrase": "\u8A73\u7D30\u8A2D\u5B9A\uFF1A\u30D1\u30B9\u30D5\u30EC\u30FC\u30BA\u3092\u8FFD\u52A0\uFF0825 \u756A\u76EE\u306E\u5358\u8A9E\uFF09",
    "onboarding.startingEngine": "\u9375\u30A8\u30F3\u30B8\u30F3\u3092\u8D77\u52D5\u3057\u3066\u3044\u307E\u3059\u2026",
    "onboarding.showWords.title": "\u30EA\u30AB\u30D0\u30EA\u30FC\u30D5\u30EC\u30FC\u30BA",
    "onboarding.showWords.warn": "\u3053\u306E {count} \u500B\u306E\u5358\u8A9E\u3092\u9806\u756A\u3069\u304A\u308A\u7D19\u306B\u66F8\u304D\u7559\u3081\u3066\u304F\u3060\u3055\u3044\u3002\u3053\u308C\u3089\u306F\u30A6\u30A9\u30EC\u30C3\u30C8\u305D\u306E\u3082\u306E\u3067\u3059 \u2014 \u6301\u3063\u3066\u3044\u308B\u4EBA\u306F\u3059\u3079\u3066\u3092\u6301\u3061\u3001\u79C1\u305F\u3061\u3092\u542B\u3081\u8AB0\u3082\u3042\u306A\u305F\u306E\u4EE3\u308F\u308A\u306B\u5FA9\u5143\u3059\u308B\u3053\u3068\u306F\u3067\u304D\u307E\u305B\u3093\u3002",
    "onboarding.showWords.done": "\u66F8\u304D\u7559\u3081\u307E\u3057\u305F",
    "onboarding.verify.title": "\u78BA\u8A8D\u3057\u307E\u3057\u3087\u3046",
    "onboarding.verify.intro": "\u66F8\u9762\u306E\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u304B\u3089\u3001\u6307\u5B9A\u3055\u308C\u305F\u5358\u8A9E\u3092\u5165\u529B\u3057\u3066\u304F\u3060\u3055\u3044 \u2014 \u8A18\u61B6\u304B\u3089\u3067\u306F\u306A\u304F\u3002",
    "onboarding.verify.wordPlaceholder": "{index} \u756A\u76EE\u306E\u5358\u8A9E",
    "onboarding.verify.showAgain": "\u5358\u8A9E\u3092\u518D\u8868\u793A",
    "onboarding.verify.check": "\u78BA\u8A8D",
    "onboarding.verify.mismatch": "1 \u3064\u4EE5\u4E0A\u306E\u5358\u8A9E\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093\u3002\u7D19\u306E\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7\u3092\u78BA\u8A8D\u3057\u3066\u304F\u3060\u3055\u3044\u3002",
    "onboarding.import.title": "\u30A6\u30A9\u30EC\u30C3\u30C8\u3092\u30A4\u30F3\u30DD\u30FC\u30C8",
    "onboarding.import.placeholder": "12/24 \u5358\u8A9E\u306E\u30D5\u30EC\u30FC\u30BA",
    "onboarding.import.continue": "\u7D9A\u884C",
    "onboarding.setPassword.title": "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u8A2D\u5B9A",
    "onboarding.setPassword.save": "\u30A6\u30A9\u30EC\u30C3\u30C8\u3092\u4FDD\u5B58",
    "onboarding.setPassword.encrypting": "\u6697\u53F7\u5316\u3057\u3066\u3044\u307E\u3059\u2026",
    "onboarding.setPassword.deriving": "\u30A2\u30C9\u30EC\u30B9\u3092\u5C0E\u51FA\u3057\u3066\u3044\u307E\u3059\u2026",
    "onboarding.setPassword.mismatch": "\u30D1\u30B9\u30D5\u30EC\u30FC\u30BA\u304C\u4E00\u81F4\u3057\u307E\u305B\u3093\u3002",
    // ---- send / confirm
    "send.title": "\u9001\u91D1",
    "send.intro": "\u5225\u306E\u30A6\u30A9\u30EC\u30C3\u30C8\u3078\u9001\u91D1\u3057\u307E\u3059\u3002\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u3092\u53D7\u53D6\u4EBA\u306B\u5408\u308F\u305B\u3066\u304F\u3060\u3055\u3044\u3002",
    "send.network": "\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    "send.recipient": "\u53D7\u53D6\u30A2\u30C9\u30EC\u30B9",
    "send.recipientPlaceholder": "\u30A6\u30A9\u30EC\u30C3\u30C8\u30A2\u30C9\u30EC\u30B9\u3092\u8CBC\u308A\u4ED8\u3051",
    "send.amountPlaceholder": "\u91D1\u984D",
    "send.memoPlaceholder": "memo\uFF08XRP \u5165\u91D1 \u2014 \u30D6\u30EA\u30C3\u30B8\u304B\u3089\u8CBC\u308A\u4ED8\u3051\uFF09",
    "send.back": "\u623B\u308B",
    "send.reviewAndSend": "\u78BA\u8A8D\u3057\u3066\u9001\u91D1",
    "send.belowBaseFee": "\u3053\u306E\u624B\u6570\u6599\u306F\u73FE\u5728\u306E\u57FA\u672C\u624B\u6570\u6599\u3092\u4E0B\u56DE\u3063\u3066\u3044\u307E\u3059 \u2014 \u3053\u306E\u30C8\u30E9\u30F3\u30B6\u30AF\u30B7\u30E7\u30F3\u306F\u6C7A\u3057\u3066\u542B\u307E\u308C\u307E\u305B\u3093\u3002\u9001\u91D1\u524D\u306B\u5F15\u304D\u4E0A\u3052\u3066\u304F\u3060\u3055\u3044\u3002",
    "send.feeConfirm": "{message}\n\n\u305D\u308C\u3067\u3082\u9001\u91D1\u3057\u307E\u3059\u304B\uFF1F",
    "send.confirm": "{amount} \u3092\n{recipient}\n\n{network} \u7D4C\u7531\u3067\u9001\u91D1\u3057\u307E\u3059\u304B\uFF1F\n\n\u3053\u306E\u64CD\u4F5C\u306F\u53D6\u308A\u6D88\u305B\u307E\u305B\u3093\u3002{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F MEMO \u304C\u6DFB\u4ED8\u3055\u308C\u3066\u3044\u307E\u305B\u3093\u3002\u3053\u306E\u5B9B\u5148\u304C memo \u3092\u5FC5\u8981\u3068\u3059\u308B\u5834\u5408\uFF08\u30D6\u30EA\u30C3\u30B8\u3001\u53D6\u5F15\u6240\u3001\u5165\u91D1\u30A2\u30C9\u30EC\u30B9\u306A\u3069\uFF09\u3001memo \u304C\u306A\u3044\u3068\u8CC7\u91D1\u3092\u56DE\u53CE\u3067\u304D\u306A\u3044\u53EF\u80FD\u6027\u304C\u3042\u308A\u307E\u3059\u3002",
    "send.thorMinimum": "\n\n\u2139\uFE0F {network} \u306E THORChain \u6700\u4F4E\u984D\u306F {minimum} \u3067\u3059 \u2014 \u3053\u308C\u3092\u4E0B\u56DE\u308B\u30D6\u30EA\u30C3\u30B8\u5165\u91D1\u306F\u4EA4\u63DB\u3055\u308C\u305A\u8FD4\u91D1\u3055\u308C\u307E\u3059\u3002",
    // ---- settings hub
    "settings.title": "\u8A2D\u5B9A",
    "settings.intro": "\u3053\u306E\u30A6\u30A9\u30EC\u30C3\u30C8\u3092\u3042\u306A\u305F\u3089\u3057\u304F\u3002",
    "settings.section.experience": "\u4F7F\u7528\u4F53\u9A13",
    "settings.section.security": "\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3\u3068\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC",
    "settings.section.networks": "\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u3068\u63A5\u7D9A",
    "settings.section.about": "Starport \u306B\u3064\u3044\u3066",
    "settings.display.row": "\u8A00\u8A9E\u3068\u901A\u8CA8",
    "settings.display.detail": "\u8868\u793A\u306E\u8A2D\u5B9A",
    "settings.lock.row": "\u81EA\u52D5\u30ED\u30C3\u30AF",
    "settings.password.row": "\u30D1\u30B9\u30EF\u30FC\u30C9\u3092\u5909\u66F4",
    "settings.password.detail": "\u3053\u306E\u7AEF\u672B\u3092\u4FDD\u8B77",
    "settings.sites.row": "\u63A5\u7D9A\u6E08\u307F\u306E\u30B5\u30A4\u30C8",
    "settings.sites.detail": "\u30A2\u30D7\u30EA\u3092\u78BA\u8A8D\u307E\u305F\u306F\u5207\u65AD",
    "settings.recovery.group": "\u5FA9\u5143\u3068\u9AD8\u5EA6\u306A\u30BB\u30AD\u30E5\u30EA\u30C6\u30A3",
    "settings.seed.row": "\u30EA\u30AB\u30D0\u30EA\u30FC\u30D5\u30EC\u30FC\u30BA",
    "settings.seed.detail": "\u30D1\u30B9\u30EF\u30FC\u30C9\u5165\u529B\u5F8C\u306B\u8868\u793A",
    "settings.keys.row": "\u79D8\u5BC6\u9375",
    "settings.keys.detail": "\u7279\u5B9A\u306E\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u306E\u9375\u3092\u30A8\u30AF\u30B9\u30DD\u30FC\u30C8",
    "settings.passphrase.row": "\u8FFD\u52A0\u306E\u30D1\u30B9\u30D5\u30EC\u30FC\u30BA",
    "settings.customNetworks.row": "\u30A6\u30A7\u30D6\u30B5\u30A4\u30C8\u7528\u306E\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    "settings.customNetworks.detail": "\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u3092\u8FFD\u52A0\u3057\u3066 RPC \u3092\u9078\u629E",
    "settings.rpc.row": "\u30AB\u30B9\u30BF\u30E0 RPC",
    "settings.rpc.detail": "\u304A\u597D\u307F\u306E\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF\u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u3092\u4F7F\u7528",
    "settings.api.row": "API \u30AD\u30FC",
    "settings.api.detail": "\u4EFB\u610F\u306E\u30D7\u30ED\u30D0\u30A4\u30C0\u30FC\u30A2\u30AF\u30BB\u30B9\u3092\u7BA1\u7406",
    "settings.devnets.row": "\u958B\u767A\u8005\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    "settings.devnets.detail": "devnet \u3068 testnet \u306E\u30EA\u30D5\u30A1\u30EC\u30F3\u30B9\u30AC\u30A4\u30C9",
    "settings.network.group": "\u30A2\u30D7\u30EA\u63A5\u7D9A\u30CD\u30C3\u30C8\u30EF\u30FC\u30AF",
    "settings.network.row": "Solana \u4E92\u63DB\u30A2\u30D7\u30EA",
    "settings.xdex.row": "XDEX \u63A5\u7D9A\u4E92\u63DB\u6027",
    "settings.xdex.detail": "\u65E2\u5B9A\u3067\u30AA\u30D5 \xB7 Backpack \u7D4C\u7531\u3067\u63A5\u7D9A",
    "settings.about.publisher": "Starport \u306F Starport LLC \u306B\u3088\u3063\u3066\u516C\u958B\u3055\u308C\u3066\u3044\u307E\u3059\u3002",
    "settings.website.row": "\u88FD\u54C1\u30A6\u30A7\u30D6\u30B5\u30A4\u30C8",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u30A6\u30A9\u30EC\u30C3\u30C8\u306E\u66F4\u65B0",
    "settings.updates.detail": "\u30D0\u30FC\u30B8\u30E7\u30F3\u3001\u81EA\u52D5\u66F4\u65B0\u3001\u66F4\u65B0\u72B6\u6CC1",
    "settings.help.row": "\u30D8\u30EB\u30D7\u3068\u30B5\u30DD\u30FC\u30C8",
    "settings.help.detail": "\u9001\u91D1\u3001\u53D7\u53D6\u3001\u30B9\u30EF\u30C3\u30D7\u3001\u30D0\u30C3\u30AF\u30A2\u30C3\u30D7",
    "settings.privacy.row": "\u30D7\u30E9\u30A4\u30D0\u30B7\u30FC\u901A\u77E5",
    "settings.privacy.detail": "\u30A6\u30A9\u30EC\u30C3\u30C8\u30C7\u30FC\u30BF\u306E\u53D6\u308A\u6271\u3044",
    "settings.terms.row": "\u898F\u7D04\u3068\u30E6\u30FC\u30B6\u30FC\u5951\u7D04",
    "settings.terms.detail": "2026 \u5E74 10 \u6708 2 \u65E5\u767A\u52B9",
    "settings.back": "\u623B\u308B",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u8A00\u8A9E\u3068\u901A\u8CA8",
    "display.intro": "\u30A6\u30A9\u30EC\u30C3\u30C8\u306E\u8868\u793A\u65B9\u6CD5\u3092\u9078\u629E\u3057\u307E\u3059\u3002\u3053\u308C\u3089\u306E\u8A2D\u5B9A\u306F\u8CC7\u7523\u3084\u53D6\u5F15\u984D\u3092\u5909\u66F4\u3057\u307E\u305B\u3093\u3002",
    "display.languageLabel": "\u8A00\u8A9E\u3068\u5730\u57DF",
    "display.previewNote": "\u30A4\u30F3\u30BF\u30FC\u30D5\u30A7\u30FC\u30B9\u306E\u7FFB\u8A33\u306F\u9032\u884C\u4E2D\u3067\u3059\u3002\u7FFB\u8A33\u306E\u306A\u3044\u30C6\u30AD\u30B9\u30C8\u306F\u82F1\u8A9E\u3067\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
    "display.currencyLabel": "\u30DD\u30FC\u30C8\u30D5\u30A9\u30EA\u30AA\u8868\u793A\u901A\u8CA8",
    "display.currencyNote": "\u30DD\u30FC\u30C8\u30D5\u30A9\u30EA\u30AA\u306E\u4FA1\u5024\u306F\u63A8\u5B9A\u5024\u3067\u3059\u3002\u898B\u7A4D\u3082\u308A\u3068\u624B\u6570\u6599\u4E0A\u9650\u306F\u660E\u793A\u3055\u308C\u305F\u901A\u8CA8\u3092\u4FDD\u6301\u3057\u307E\u3059\u3002\u63DB\u7B97\u30EC\u30FC\u30C8\u306F CoinGecko \u304B\u3089\u53D6\u5F97\u3057\u307E\u3059\u3002\u5229\u7528\u3067\u304D\u306A\u3044\u5834\u5408\u3001\u4FA1\u5024\u306F USD \u3067\u8868\u793A\u3055\u308C\u307E\u3059\u3002",
    "display.save": "\u8A2D\u5B9A\u3092\u4FDD\u5B58"
  };

  // src/locales/ko.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ko = {
    // ---- shared
    "common.back": "\uB4A4\uB85C",
    "common.saved": "\uD658\uACBD\uC124\uC815\uC774 \uC800\uC7A5\uB418\uC5C8\uC2B5\uB2C8\uB2E4",
    "common.saveFailed": "\uC800\uC7A5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4. \uB2E4\uC2DC \uC2DC\uB3C4\uD574 \uC8FC\uC138\uC694.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \uC9C0\uAC11 \uC2B9\uC778",
    "approval.account": "\uACC4\uC815",
    "approval.chain": "\uB124\uD2B8\uC6CC\uD06C",
    "approval.undecodedTitle": "\uC9C0\uAC11\uC5D0\uC11C \uD574\uB3C5\uD558\uC9C0 \uBABB\uD588\uC2B5\uB2C8\uB2E4 \u2014 \uC8FC\uC758 \uAE4A\uAC8C \uD655\uC778\uD558\uC138\uC694:",
    "approval.payloadSummary": "\uC6D0\uBCF8 \uC694\uCCAD",
    "approval.payloadLabel": "\uD398\uC774\uB85C\uB4DC",
    "approval.reject": "\uAC70\uBD80",
    "approval.approve": "\uC2B9\uC778",
    "approval.kind.connect": "\uC774(\uAC00) \uC9C0\uAC11\uC5D0 \uC5F0\uACB0\uD558\uB824 \uD569\uB2C8\uB2E4",
    "approval.kind.signMessage": "\uC774(\uAC00) \uBA54\uC2DC\uC9C0 \uC11C\uBA85\uC744 \uC694\uCCAD\uD569\uB2C8\uB2E4",
    "approval.kind.signTransaction": "\uC774(\uAC00) \uD2B8\uB79C\uC7AD\uC158 \uC2B9\uC778\uC744 \uC694\uCCAD\uD569\uB2C8\uB2E4",
    "approval.kind.switchChain": "\uC774(\uAC00) \uC9C0\uAC11\uC758 \uB124\uD2B8\uC6CC\uD06C \uC804\uD658\uC744 \uC694\uCCAD\uD569\uB2C8\uB2E4 (EIP-3326)",
    "approval.kind.addChain": "\uC774(\uAC00) \uC0AC\uC6A9\uC790 \uC9C0\uC815 EVM \uB124\uD2B8\uC6CC\uD06C \uCD94\uAC00\uB97C \uC694\uCCAD\uD569\uB2C8\uB2E4",
    // ---- onboarding + import
    "onboarding.intro": "\uC0C8 \uC9C0\uAC11\uC744 \uB9CC\uB4E4\uAC70\uB098 \uAE30\uC874 \uC9C0\uAC11\uC744 \uBCF5\uC6D0\uD558\uC138\uC694.",
    "onboarding.create": "\uC0C8 \uC9C0\uAC11 \uB9CC\uB4E4\uAE30",
    "onboarding.import": "\uAE30\uC874 \uBCF5\uAD6C \uAD6C\uBB38 \uAC00\uC838\uC624\uAE30",
    "onboarding.advancedPassphrase": "\uACE0\uAE09: \uC554\uD638 \uBB38\uAD6C \uCD94\uAC00(25\uBC88\uC9F8 \uB2E8\uC5B4)",
    "onboarding.startingEngine": "\uD0A4 \uC5D4\uC9C4\uC744 \uC2DC\uC791\uD558\uB294 \uC911\u2026",
    "onboarding.showWords.title": "\uBCF5\uAD6C \uAD6C\uBB38",
    "onboarding.showWords.warn": "\uC774 {count}\uAC1C\uC758 \uB2E8\uC5B4\uB97C \uC21C\uC11C\uB300\uB85C \uC885\uC774\uC5D0 \uC801\uC5B4 \uB450\uC138\uC694. \uC774\uAC83\uC774 \uBC14\uB85C \uC9C0\uAC11\uC785\uB2C8\uB2E4 \u2014 \uAC00\uC9C4 \uC0AC\uB78C\uC740 \uBAA8\uB4E0 \uAC83\uC744 \uAC00\uC9C0\uBA70, \uC6B0\uB9AC\uB97C \uD3EC\uD568\uD55C \uB204\uAD6C\uB3C4 \uB300\uC2E0 \uBCF5\uAD6C\uD574 \uC904 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.",
    "onboarding.showWords.done": "\uC801\uC5B4 \uB450\uC5C8\uC2B5\uB2C8\uB2E4",
    "onboarding.verify.title": "\uD655\uC778\uD574 \uBCF4\uC138\uC694",
    "onboarding.verify.intro": "\uAE30\uC5B5\uC774 \uC544\uB2C8\uB77C \uC791\uC131\uD574 \uB454 \uBC31\uC5C5\uC5D0\uC11C \uC694\uCCAD\uB41C \uB2E8\uC5B4\uB97C \uC785\uB825\uD558\uC138\uC694.",
    "onboarding.verify.wordPlaceholder": "{index}\uBC88\uC9F8 \uB2E8\uC5B4",
    "onboarding.verify.showAgain": "\uB2E8\uC5B4 \uB2E4\uC2DC \uD45C\uC2DC",
    "onboarding.verify.check": "\uD655\uC778",
    "onboarding.verify.mismatch": "\uD558\uB098 \uC774\uC0C1\uC758 \uB2E8\uC5B4\uAC00 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uC885\uC774 \uBC31\uC5C5\uC744 \uD655\uC778\uD558\uC138\uC694.",
    "onboarding.import.title": "\uC9C0\uAC11 \uAC00\uC838\uC624\uAE30",
    "onboarding.import.placeholder": "12/24\uAC1C \uB2E8\uC5B4 \uAD6C\uBB38",
    "onboarding.import.continue": "\uACC4\uC18D",
    "onboarding.setPassword.title": "\uBE44\uBC00\uBC88\uD638 \uC124\uC815",
    "onboarding.setPassword.save": "\uC9C0\uAC11 \uC800\uC7A5",
    "onboarding.setPassword.encrypting": "\uC554\uD638\uD654\uD558\uB294 \uC911\u2026",
    "onboarding.setPassword.deriving": "\uC8FC\uC18C\uB97C \uD30C\uC0DD\uD558\uB294 \uC911\u2026",
    "onboarding.setPassword.mismatch": "\uC554\uD638 \uBB38\uAD6C\uAC00 \uC77C\uCE58\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    // ---- send / confirm
    "send.title": "\uBCF4\uB0B4\uAE30",
    "send.intro": "\uB2E4\uB978 \uC9C0\uAC11\uC73C\uB85C \uBCF4\uB0C5\uB2C8\uB2E4. \uB124\uD2B8\uC6CC\uD06C\uB97C \uC218\uC2E0\uC790\uC5D0 \uB9DE\uCD94\uC138\uC694.",
    "send.network": "\uB124\uD2B8\uC6CC\uD06C",
    "send.recipient": "\uBC1B\uB294 \uC8FC\uC18C",
    "send.recipientPlaceholder": "\uC9C0\uAC11 \uC8FC\uC18C \uBD99\uC5EC\uB123\uAE30",
    "send.amountPlaceholder": "\uAE08\uC561",
    "send.memoPlaceholder": "memo (XRP \uC785\uAE08 \u2014 \uBE0C\uB9AC\uC9C0\uC5D0\uC11C \uBD99\uC5EC\uB123\uAE30)",
    "send.back": "\uB4A4\uB85C",
    "send.reviewAndSend": "\uAC80\uD1A0 \uD6C4 \uBCF4\uB0B4\uAE30",
    "send.belowBaseFee": "\uC774 \uC218\uC218\uB8CC\uB294 \uD604\uC7AC \uAE30\uBCF8 \uC218\uC218\uB8CC\uBCF4\uB2E4 \uB0AE\uC2B5\uB2C8\uB2E4 \u2014 \uD2B8\uB79C\uC7AD\uC158\uC774 \uC808\uB300 \uD3EC\uD568\uB418\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4. \uBCF4\uB0B4\uAE30 \uC804\uC5D0 \uC62C\uB9AC\uC138\uC694.",
    "send.feeConfirm": "{message}\n\n\uADF8\uB798\uB3C4 \uBCF4\uB0BC\uAE4C\uC694?",
    "send.confirm": "{amount}\uC744(\uB97C)\n{recipient}(\uC73C)\uB85C\n\n{network}\uC744(\uB97C) \uD1B5\uD574 \uBCF4\uB0BC\uAE4C\uC694?\n\n\uC774 \uC791\uC5C5\uC740 \uB418\uB3CC\uB9B4 \uC218 \uC5C6\uC2B5\uB2C8\uB2E4.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F MEMO\uAC00 \uCCA8\uBD80\uB418\uC9C0 \uC54A\uC558\uC2B5\uB2C8\uB2E4. \uC774 \uB300\uC0C1\uC774 memo\uB97C \uD544\uC694\uB85C \uD558\uB294 \uACBD\uC6B0(\uBE0C\uB9AC\uC9C0, \uAC70\uB798\uC18C \uB610\uB294 \uC785\uAE08 \uC8FC\uC18C), memo\uAC00 \uC5C6\uC73C\uBA74 \uC790\uAE08\uC744 \uB418\uCC3E\uC9C0 \uBABB\uD560 \uC218 \uC788\uC2B5\uB2C8\uB2E4.",
    "send.thorMinimum": "\n\n\u2139\uFE0F {network}\uC758 THORChain \uCD5C\uC18C \uAE08\uC561\uC740 {minimum}\uC785\uB2C8\uB2E4 \u2014 \uC774\uBCF4\uB2E4 \uC801\uC740 \uBE0C\uB9AC\uC9C0 \uC785\uAE08\uC740 \uC2A4\uC651\uB418\uC9C0 \uC54A\uACE0 \uD658\uBD88\uB429\uB2C8\uB2E4.",
    // ---- settings hub
    "settings.title": "\uC124\uC815",
    "settings.intro": "\uC774 \uC9C0\uAC11\uC744 \uB098\uB9CC\uC758 \uAC83\uC73C\uB85C \uB9CC\uB4DC\uC138\uC694.",
    "settings.section.experience": "\uC0AC\uC6A9 \uD658\uACBD",
    "settings.section.security": "\uBCF4\uC548 \uBC0F \uAC1C\uC778\uC815\uBCF4 \uBCF4\uD638",
    "settings.section.networks": "\uB124\uD2B8\uC6CC\uD06C \uBC0F \uC5F0\uACB0",
    "settings.section.about": "Starport \uC815\uBCF4",
    "settings.display.row": "\uC5B8\uC5B4 \uBC0F \uD1B5\uD654",
    "settings.display.detail": "\uD45C\uC2DC \uD658\uACBD\uC124\uC815",
    "settings.lock.row": "\uC790\uB3D9 \uC7A0\uAE08",
    "settings.password.row": "\uBE44\uBC00\uBC88\uD638 \uBCC0\uACBD",
    "settings.password.detail": "\uC774 \uAE30\uAE30 \uBCF4\uD638",
    "settings.sites.row": "\uC5F0\uACB0\uB41C \uC0AC\uC774\uD2B8",
    "settings.sites.detail": "\uC571 \uAC80\uD1A0 \uB610\uB294 \uC5F0\uACB0 \uD574\uC81C",
    "settings.recovery.group": "\uBCF5\uAD6C \uBC0F \uACE0\uAE09 \uBCF4\uC548",
    "settings.seed.row": "\uBCF5\uAD6C \uAD6C\uBB38",
    "settings.seed.detail": "\uBE44\uBC00\uBC88\uD638 \uC785\uB825 \uD6C4 \uBCF4\uAE30",
    "settings.keys.row": "\uAC1C\uC778 \uD0A4",
    "settings.keys.detail": "\uD2B9\uC815 \uB124\uD2B8\uC6CC\uD06C\uC758 \uD0A4 \uB0B4\uBCF4\uB0B4\uAE30",
    "settings.passphrase.row": "\uCD94\uAC00 \uC554\uD638 \uBB38\uAD6C",
    "settings.customNetworks.row": "\uC6F9\uC0AC\uC774\uD2B8\uC6A9 \uB124\uD2B8\uC6CC\uD06C",
    "settings.customNetworks.detail": "\uB124\uD2B8\uC6CC\uD06C \uCD94\uAC00 \uBC0F RPC \uC120\uD0DD",
    "settings.rpc.row": "\uC0AC\uC6A9\uC790 \uC9C0\uC815 RPC",
    "settings.rpc.detail": "\uC120\uD638\uD558\uB294 \uB124\uD2B8\uC6CC\uD06C \uC81C\uACF5\uC790 \uC0AC\uC6A9",
    "settings.api.row": "API \uD0A4",
    "settings.api.detail": "\uC120\uD0DD\uC801 \uC81C\uACF5\uC790 \uC561\uC138\uC2A4 \uAD00\uB9AC",
    "settings.devnets.row": "\uAC1C\uBC1C\uC790 \uB124\uD2B8\uC6CC\uD06C",
    "settings.devnets.detail": "devnet \uBC0F testnet \uCC38\uC870 \uAC00\uC774\uB4DC",
    "settings.network.group": "\uC571 \uC5F0\uACB0 \uB124\uD2B8\uC6CC\uD06C",
    "settings.network.row": "Solana \uD638\uD658 \uC571",
    "settings.xdex.row": "XDEX \uC5F0\uACB0 \uD638\uD658\uC131",
    "settings.xdex.detail": "\uAE30\uBCF8\uC801\uC73C\uB85C \uAEBC\uC9D0 \xB7 Backpack\uC744 \uD1B5\uD574 \uC5F0\uACB0",
    "settings.about.publisher": "Starport\uB294 Starport LLC\uAC00 \uBC1C\uD589\uD569\uB2C8\uB2E4.",
    "settings.website.row": "\uC81C\uD488 \uC6F9\uC0AC\uC774\uD2B8",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\uC9C0\uAC11 \uC5C5\uB370\uC774\uD2B8",
    "settings.updates.detail": "\uBC84\uC804, \uC790\uB3D9 \uC5C5\uB370\uC774\uD2B8 \uBC0F \uC5C5\uB370\uC774\uD2B8 \uC0C1\uD0DC",
    "settings.help.row": "\uB3C4\uC6C0\uB9D0 \uBC0F \uC9C0\uC6D0",
    "settings.help.detail": "\uBCF4\uB0B4\uAE30, \uBC1B\uAE30, \uC2A4\uC651 \uBC0F \uBC31\uC5C5",
    "settings.privacy.row": "\uAC1C\uC778\uC815\uBCF4 \uCC98\uB9AC\uBC29\uCE68",
    "settings.privacy.detail": "\uC9C0\uAC11 \uB370\uC774\uD130 \uCC98\uB9AC \uBC29\uC2DD",
    "settings.terms.row": "\uC57D\uAD00 \uBC0F \uC0AC\uC6A9\uC790 \uACC4\uC57D",
    "settings.terms.detail": "2026\uB144 10\uC6D4 2\uC77C \uC2DC\uD589",
    "settings.back": "\uB4A4\uB85C",
    // ---- Language & currency (display preferences) screen
    "display.title": "\uC5B8\uC5B4 \uBC0F \uD1B5\uD654",
    "display.intro": "\uC9C0\uAC11 \uD45C\uC2DC \uBC29\uC2DD\uC744 \uC120\uD0DD\uD558\uC138\uC694. \uC774 \uC124\uC815\uC740 \uC790\uC0B0\uC774\uB098 \uAC70\uB798 \uAE08\uC561\uC744 \uBCC0\uACBD\uD558\uC9C0 \uC54A\uC2B5\uB2C8\uB2E4.",
    "display.languageLabel": "\uC5B8\uC5B4 \uBC0F \uC9C0\uC5ED",
    "display.previewNote": "\uC778\uD130\uD398\uC774\uC2A4 \uBC88\uC5ED\uC774 \uC9C4\uD589 \uC911\uC785\uB2C8\uB2E4. \uBC88\uC5ED\uC774 \uC5C6\uB294 \uD14D\uC2A4\uD2B8\uB294 \uC601\uC5B4\uB85C \uD45C\uC2DC\uB429\uB2C8\uB2E4.",
    "display.currencyLabel": "\uD3EC\uD2B8\uD3F4\uB9AC\uC624 \uD45C\uC2DC \uD1B5\uD654",
    "display.currencyNote": "\uD3EC\uD2B8\uD3F4\uB9AC\uC624 \uAC00\uCE58\uB294 \uCD94\uC815\uCE58\uC785\uB2C8\uB2E4. \uACAC\uC801\uACFC \uC218\uC218\uB8CC \uD55C\uB3C4\uB294 \uBA85\uC2DC\uB41C \uD1B5\uD654\uB97C \uC720\uC9C0\uD569\uB2C8\uB2E4. \uD658\uC728\uC740 CoinGecko\uC5D0\uC11C \uAC00\uC838\uC624\uBA70, \uC774\uC6A9\uD560 \uC218 \uC5C6\uB294 \uACBD\uC6B0 \uAC12\uC740 USD\uB85C \uD45C\uC2DC\uB429\uB2C8\uB2E4.",
    "display.save": "\uD658\uACBD\uC124\uC815 \uC800\uC7A5"
  };

  // src/locales/vi.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var vi = {
    // ---- shared
    "common.back": "Quay l\u1EA1i",
    "common.saved": "\u0110\xE3 l\u01B0u t\xF9y ch\u1ECDn",
    "common.saveFailed": "Kh\xF4ng th\u1EC3 l\u01B0u. Vui l\xF2ng th\u1EED l\u1EA1i.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 ph\xEA duy\u1EC7t v\xED",
    "approval.account": "t\xE0i kho\u1EA3n",
    "approval.chain": "m\u1EA1ng",
    "approval.undecodedTitle": "V\xED kh\xF4ng gi\u1EA3i m\xE3 \u0111\u01B0\u1EE3c \u2014 h\xE3y ki\u1EC3m tra k\u1EF9:",
    "approval.payloadSummary": "Y\xEAu c\u1EA7u th\xF4",
    "approval.payloadLabel": "payload",
    "approval.reject": "T\u1EEB ch\u1ED1i",
    "approval.approve": "Ph\xEA duy\u1EC7t",
    "approval.kind.connect": "mu\u1ED1n k\u1EBFt n\u1ED1i v\u1EDBi v\xED c\u1EE7a b\u1EA1n",
    "approval.kind.signMessage": "mu\u1ED1n b\u1EA1n k\xFD m\u1ED9t th\xF4ng \u0111i\u1EC7p",
    "approval.kind.signTransaction": "mu\u1ED1n b\u1EA1n ph\xEA duy\u1EC7t m\u1ED9t giao d\u1ECBch",
    "approval.kind.switchChain": "mu\u1ED1n chuy\u1EC3n m\u1EA1ng c\u1EE7a v\xED b\u1EA1n (EIP-3326)",
    "approval.kind.addChain": "mu\u1ED1n th\xEAm m\u1ED9t m\u1EA1ng EVM t\xF9y ch\u1EC9nh",
    // ---- onboarding + import
    "onboarding.intro": "T\u1EA1o v\xED m\u1EDBi ho\u1EB7c kh\xF4i ph\u1EE5c v\xED hi\u1EC7n c\xF3.",
    "onboarding.create": "T\u1EA1o v\xED m\u1EDBi",
    "onboarding.import": "Nh\u1EADp c\u1EE5m t\u1EEB hi\u1EC7n c\xF3",
    "onboarding.advancedPassphrase": "N\xE2ng cao: th\xEAm c\u1EE5m m\u1EADt kh\u1EA9u (t\u1EEB th\u1EE9 25)",
    "onboarding.startingEngine": "\u0110ang kh\u1EDFi \u0111\u1ED9ng c\xF4ng c\u1EE5 kh\xF3a\u2026",
    "onboarding.showWords.title": "C\u1EE5m t\u1EEB kh\xF4i ph\u1EE5c c\u1EE7a b\u1EA1n",
    "onboarding.showWords.warn": "H\xE3y vi\u1EBFt {count} t\u1EEB n\xE0y ra gi\u1EA5y, theo \u0111\xFAng th\u1EE9 t\u1EF1. Ch\xFAng CH\xCDNH L\xC0 v\xED \u2014 ai c\xF3 ch\xFAng l\xE0 c\xF3 t\u1EA5t c\u1EA3, v\xE0 kh\xF4ng ai (k\u1EC3 c\u1EA3 ch\xFAng t\xF4i) c\xF3 th\u1EC3 kh\xF4i ph\u1EE5c ch\xFAng cho b\u1EA1n.",
    "onboarding.showWords.done": "T\xF4i \u0111\xE3 ghi l\u1EA1i",
    "onboarding.verify.title": "Ch\u1EE9ng minh \u0111i",
    "onboarding.verify.intro": "Nh\u1EADp c\xE1c t\u1EEB \u0111\u01B0\u1EE3c y\xEAu c\u1EA7u t\u1EEB b\u1EA3n sao l\u01B0u \u0111\xE3 vi\u1EBFt c\u1EE7a b\u1EA1n \u2014 kh\xF4ng ph\u1EA3i t\u1EEB tr\xED nh\u1EDB.",
    "onboarding.verify.wordPlaceholder": "T\u1EEB s\u1ED1 {index}",
    "onboarding.verify.showAgain": "Hi\u1EC7n l\u1EA1i c\xE1c t\u1EEB",
    "onboarding.verify.check": "X\xE1c minh",
    "onboarding.verify.mismatch": "M\u1ED9t ho\u1EB7c nhi\u1EC1u t\u1EEB kh\xF4ng kh\u1EDBp. H\xE3y ki\u1EC3m tra b\u1EA3n sao l\u01B0u gi\u1EA5y c\u1EE7a b\u1EA1n.",
    "onboarding.import.title": "Nh\u1EADp v\xED",
    "onboarding.import.placeholder": "C\u1EE5m t\u1EEB 12/24 t\u1EEB c\u1EE7a b\u1EA1n",
    "onboarding.import.continue": "Ti\u1EBFp t\u1EE5c",
    "onboarding.setPassword.title": "\u0110\u1EB7t m\u1EADt kh\u1EA9u",
    "onboarding.setPassword.save": "L\u01B0u v\xED",
    "onboarding.setPassword.encrypting": "\u0110ang m\xE3 h\xF3a\u2026",
    "onboarding.setPassword.deriving": "\u0110ang t\u1EA1o \u0111\u1ECBa ch\u1EC9\u2026",
    "onboarding.setPassword.mismatch": "C\u1EE5m m\u1EADt kh\u1EA9u kh\xF4ng kh\u1EDBp.",
    // ---- send / confirm
    "send.title": "G\u1EEDi",
    "send.intro": "G\u1EEDi \u0111\u1EBFn m\u1ED9t v\xED kh\xE1c. Ch\u1ECDn m\u1EA1ng ph\xF9 h\u1EE3p v\u1EDBi ng\u01B0\u1EDDi nh\u1EADn.",
    "send.network": "M\u1EA1ng",
    "send.recipient": "\u0110\u1ECBa ch\u1EC9 ng\u01B0\u1EDDi nh\u1EADn",
    "send.recipientPlaceholder": "D\xE1n \u0111\u1ECBa ch\u1EC9 v\xED",
    "send.amountPlaceholder": "S\u1ED1 ti\u1EC1n",
    "send.memoPlaceholder": "Memo (n\u1EA1p XRP \u2014 d\xE1n t\u1EEB c\u1EA7u n\u1ED1i)",
    "send.back": "Quay l\u1EA1i",
    "send.reviewAndSend": "Xem l\u1EA1i v\xE0 g\u1EEDi",
    "send.belowBaseFee": "M\u1EE9c ph\xED n\xE0y th\u1EA5p h\u01A1n ph\xED c\u01A1 s\u1EDF hi\u1EC7n t\u1EA1i \u2014 giao d\u1ECBch s\u1EBD kh\xF4ng bao gi\u1EDD \u0111\u01B0\u1EE3c \u0111\u01B0a v\xE0o. H\xE3y t\u0103ng ph\xED tr\u01B0\u1EDBc khi g\u1EEDi.",
    "send.feeConfirm": "{message}\n\nV\u1EABn g\u1EEDi?",
    "send.confirm": "G\u1EEDi {amount} \u0111\u1EBFn\n{recipient}\n\nqua {network}?\n\nKh\xF4ng th\u1EC3 ho\xE0n t\xE1c thao t\xE1c n\xE0y.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F KH\xD4NG c\xF3 MEMO \u0111\xEDnh k\xE8m. N\u1EBFu \u0111i\u1EC3m \u0111\u1EBFn n\xE0y y\xEAu c\u1EA7u memo (c\u1EA7u n\u1ED1i, s\xE0n giao d\u1ECBch ho\u1EB7c \u0111\u1ECBa ch\u1EC9 n\u1EA1p), s\u1ED1 ti\u1EC1n c\xF3 th\u1EC3 KH\xD4NG TH\u1EC2 THU H\u1ED2I n\u1EBFu thi\u1EBFu n\xF3.",
    "send.thorMinimum": "\n\n\u2139\uFE0F M\u1EE9c t\u1ED1i thi\u1EC3u THORChain cho {network} l\xE0 {minimum} \u2014 kho\u1EA3n n\u1EA1p qua c\u1EA7u n\u1ED1i th\u1EA5p h\u01A1n m\u1EE9c n\xE0y s\u1EBD \u0111\u01B0\u1EE3c ho\xE0n l\u1EA1i, kh\xF4ng \u0111\u01B0\u1EE3c ho\xE1n \u0111\u1ED5i.",
    // ---- settings hub
    "settings.title": "C\xE0i \u0111\u1EB7t",
    "settings.intro": "Bi\u1EBFn v\xED n\xE0y th\xE0nh c\u1EE7a ri\xEAng b\u1EA1n.",
    "settings.section.experience": "Tr\u1EA3i nghi\u1EC7m c\u1EE7a b\u1EA1n",
    "settings.section.security": "B\u1EA3o m\u1EADt v\xE0 quy\u1EC1n ri\xEAng t\u01B0",
    "settings.section.networks": "M\u1EA1ng v\xE0 k\u1EBFt n\u1ED1i",
    "settings.section.about": "Gi\u1EDBi thi\u1EC7u Starport",
    "settings.display.row": "Ng\xF4n ng\u1EEF v\xE0 ti\u1EC1n t\u1EC7",
    "settings.display.detail": "T\xF9y ch\u1ECDn hi\u1EC3n th\u1ECB",
    "settings.lock.row": "T\u1EF1 \u0111\u1ED9ng kh\xF3a",
    "settings.password.row": "\u0110\u1ED5i m\u1EADt kh\u1EA9u",
    "settings.password.detail": "B\u1EA3o v\u1EC7 thi\u1EBFt b\u1ECB n\xE0y",
    "settings.sites.row": "Trang web \u0111\xE3 k\u1EBFt n\u1ED1i",
    "settings.sites.detail": "Xem l\u1EA1i ho\u1EB7c ng\u1EAFt k\u1EBFt n\u1ED1i \u1EE9ng d\u1EE5ng",
    "settings.recovery.group": "Kh\xF4i ph\u1EE5c v\xE0 b\u1EA3o m\u1EADt n\xE2ng cao",
    "settings.seed.row": "C\u1EE5m t\u1EEB kh\xF4i ph\u1EE5c",
    "settings.seed.detail": "Xem sau khi nh\u1EADp m\u1EADt kh\u1EA9u",
    "settings.keys.row": "Kh\xF3a ri\xEAng t\u01B0",
    "settings.keys.detail": "Xu\u1EA5t kh\xF3a cho m\u1ED9t m\u1EA1ng c\u1EE5 th\u1EC3",
    "settings.passphrase.row": "C\u1EE5m m\u1EADt kh\u1EA9u b\u1ED5 sung",
    "settings.customNetworks.row": "M\u1EA1ng cho trang web",
    "settings.customNetworks.detail": "Th\xEAm m\u1EA1ng v\xE0 ch\u1ECDn RPC",
    "settings.rpc.row": "RPC t\xF9y ch\u1EC9nh",
    "settings.rpc.detail": "D\xF9ng nh\xE0 cung c\u1EA5p m\u1EA1ng b\u1EA1n th\xEDch",
    "settings.api.row": "Kh\xF3a API",
    "settings.api.detail": "Qu\u1EA3n l\xFD quy\u1EC1n truy c\u1EADp nh\xE0 cung c\u1EA5p t\xF9y ch\u1ECDn",
    "settings.devnets.row": "M\u1EA1ng d\xE0nh cho nh\xE0 ph\xE1t tri\u1EC3n",
    "settings.devnets.detail": "H\u01B0\u1EDBng d\u1EABn tham kh\u1EA3o devnet v\xE0 testnet",
    "settings.network.group": "M\u1EA1ng k\u1EBFt n\u1ED1i \u1EE9ng d\u1EE5ng",
    "settings.network.row": "\u1EE8ng d\u1EE5ng t\u01B0\u01A1ng th\xEDch Solana",
    "settings.xdex.row": "Kh\u1EA3 n\u0103ng t\u01B0\u01A1ng th\xEDch k\u1EBFt n\u1ED1i XDEX",
    "settings.xdex.detail": "M\u1EB7c \u0111\u1ECBnh t\u1EAFt \xB7 k\u1EBFt n\u1ED1i qua Backpack",
    "settings.about.publisher": "Starport \u0111\u01B0\u1EE3c ph\xE1t h\xE0nh b\u1EDFi Starport LLC.",
    "settings.website.row": "Trang web s\u1EA3n ph\u1EA9m",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "C\u1EADp nh\u1EADt v\xED",
    "settings.updates.detail": "Phi\xEAn b\u1EA3n, c\u1EADp nh\u1EADt t\u1EF1 \u0111\u1ED9ng v\xE0 tr\u1EA1ng th\xE1i c\u1EADp nh\u1EADt",
    "settings.help.row": "Tr\u1EE3 gi\xFAp v\xE0 h\u1ED7 tr\u1EE3",
    "settings.help.detail": "G\u1EEDi, nh\u1EADn, ho\xE1n \u0111\u1ED5i v\xE0 sao l\u01B0u",
    "settings.privacy.row": "Th\xF4ng b\xE1o quy\u1EC1n ri\xEAng t\u01B0",
    "settings.privacy.detail": "C\xE1ch x\u1EED l\xFD d\u1EEF li\u1EC7u v\xED",
    "settings.terms.row": "\u0110i\u1EC1u kho\u1EA3n v\xE0 th\u1ECFa thu\u1EADn ng\u01B0\u1EDDi d\xF9ng",
    "settings.terms.detail": "C\xF3 hi\u1EC7u l\u1EF1c t\u1EEB ng\xE0y 2 th\xE1ng 10 n\u0103m 2026",
    "settings.back": "Quay l\u1EA1i",
    // ---- Language & currency (display preferences) screen
    "display.title": "Ng\xF4n ng\u1EEF v\xE0 ti\u1EC1n t\u1EC7",
    "display.intro": "Ch\u1ECDn c\xE1ch v\xED c\u1EE7a b\u1EA1n hi\u1EC3n th\u1ECB. Nh\u1EEFng c\xE0i \u0111\u1EB7t n\xE0y kh\xF4ng thay \u0111\u1ED5i t\xE0i s\u1EA3n hay s\u1ED1 ti\u1EC1n giao d\u1ECBch c\u1EE7a b\u1EA1n.",
    "display.languageLabel": "Ng\xF4n ng\u1EEF v\xE0 khu v\u1EF1c",
    "display.previewNote": "B\u1EA3n d\u1ECBch giao di\u1EC7n \u0111ang \u0111\u01B0\u1EE3c th\u1EF1c hi\u1EC7n. M\u1ECDi v\u0103n b\u1EA3n ch\u01B0a c\xF3 b\u1EA3n d\u1ECBch s\u1EBD hi\u1EC3n th\u1ECB b\u1EB1ng ti\u1EBFng Anh.",
    "display.currencyLabel": "\u0110\u01A1n v\u1ECB ti\u1EC1n hi\u1EC3n th\u1ECB danh m\u1EE5c \u0111\u1EA7u t\u01B0",
    "display.currencyNote": "Gi\xE1 tr\u1ECB danh m\u1EE5c ch\u1EC9 l\xE0 \u01B0\u1EDBc t\xEDnh. B\xE1o gi\xE1 v\xE0 gi\u1EDBi h\u1EA1n ph\xED gi\u1EEF nguy\xEAn \u0111\u01A1n v\u1ECB ti\u1EC1n \u0111\u01B0\u1EE3c n\xEAu r\xF5. T\u1EF7 gi\xE1 quy \u0111\u1ED5i l\u1EA5y t\u1EEB CoinGecko; n\u1EBFu kh\xF4ng c\xF3, gi\xE1 tr\u1ECB s\u1EBD \u0111\u01B0\u1EE3c hi\u1EC3n th\u1ECB b\u1EB1ng USD.",
    "display.save": "L\u01B0u t\xF9y ch\u1ECDn"
  };

  // src/locales/hi.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var hi = {
    // ---- shared
    "common.back": "\u0935\u093E\u092A\u0938",
    "common.saved": "\u092A\u094D\u0930\u093E\u0925\u092E\u093F\u0915\u0924\u093E\u090F\u0901 \u0938\u0939\u0947\u091C\u0940 \u0917\u0908\u0902",
    "common.saveFailed": "\u0938\u0939\u0947\u091C\u093E \u0928\u0939\u0940\u0902 \u091C\u093E \u0938\u0915\u093E\u0964 \u0915\u0943\u092A\u092F\u093E \u092A\u0941\u0928\u0903 \u092A\u094D\u0930\u092F\u093E\u0938 \u0915\u0930\u0947\u0902\u0964",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \u0935\u0949\u0932\u0947\u091F \u0905\u0928\u0941\u092E\u094B\u0926\u0928",
    "approval.account": "\u0916\u093E\u0924\u093E",
    "approval.chain": "\u0928\u0947\u091F\u0935\u0930\u094D\u0915",
    "approval.undecodedTitle": "\u0935\u0949\u0932\u0947\u091F \u0926\u094D\u0935\u093E\u0930\u093E \u0921\u093F\u0915\u094B\u0921 \u0928\u0939\u0940\u0902 \u0915\u093F\u092F\u093E \u0917\u092F\u093E \u2014 \u0927\u094D\u092F\u093E\u0928 \u0938\u0947 \u091C\u093E\u0901\u091A\u0947\u0902:",
    "approval.payloadSummary": "\u0915\u091A\u094D\u091A\u093E \u0905\u0928\u0941\u0930\u094B\u0927",
    "approval.payloadLabel": "\u092A\u0947\u0932\u094B\u0921",
    "approval.reject": "\u0905\u0938\u094D\u0935\u0940\u0915\u093E\u0930 \u0915\u0930\u0947\u0902",
    "approval.approve": "\u0905\u0928\u0941\u092E\u094B\u0926\u093F\u0924 \u0915\u0930\u0947\u0902",
    "approval.kind.connect": "\u0906\u092A\u0915\u0947 \u0935\u0949\u0932\u0947\u091F \u0938\u0947 \u0915\u0928\u0947\u0915\u094D\u091F \u0939\u094B\u0928\u093E \u091A\u093E\u0939\u0924\u093E \u0939\u0948",
    "approval.kind.signMessage": "\u091A\u093E\u0939\u0924\u093E \u0939\u0948 \u0915\u093F \u0906\u092A \u090F\u0915 \u0938\u0902\u0926\u0947\u0936 \u092A\u0930 \u0939\u0938\u094D\u0924\u093E\u0915\u094D\u0937\u0930 \u0915\u0930\u0947\u0902",
    "approval.kind.signTransaction": "\u091A\u093E\u0939\u0924\u093E \u0939\u0948 \u0915\u093F \u0906\u092A \u090F\u0915 \u0932\u0947\u0928-\u0926\u0947\u0928 \u0915\u094B \u0905\u0928\u0941\u092E\u094B\u0926\u093F\u0924 \u0915\u0930\u0947\u0902",
    "approval.kind.switchChain": "\u0906\u092A\u0915\u0947 \u0935\u0949\u0932\u0947\u091F \u0915\u093E \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u092C\u0926\u0932\u0928\u093E \u091A\u093E\u0939\u0924\u093E \u0939\u0948 (EIP-3326)",
    "approval.kind.addChain": "\u090F\u0915 \u0915\u0938\u094D\u091F\u092E EVM \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u091C\u094B\u0921\u093C\u0928\u093E \u091A\u093E\u0939\u0924\u093E \u0939\u0948",
    // ---- onboarding + import
    "onboarding.intro": "\u0928\u092F\u093E \u0935\u0949\u0932\u0947\u091F \u092C\u0928\u093E\u090F\u0901 \u092F\u093E \u092E\u094C\u091C\u0942\u0926\u093E \u0915\u094B \u092A\u0941\u0928\u0930\u094D\u0938\u094D\u0925\u093E\u092A\u093F\u0924 \u0915\u0930\u0947\u0902\u0964",
    "onboarding.create": "\u0928\u092F\u093E \u0935\u0949\u0932\u0947\u091F \u092C\u0928\u093E\u090F\u0901",
    "onboarding.import": "\u092E\u094C\u091C\u0942\u0926\u093E \u0935\u093E\u0915\u094D\u092F\u093E\u0902\u0936 \u0906\u092F\u093E\u0924 \u0915\u0930\u0947\u0902",
    "onboarding.advancedPassphrase": "\u0909\u0928\u094D\u0928\u0924: \u090F\u0915 \u092A\u093E\u0938\u092B\u093C\u094D\u0930\u0947\u091C\u093C \u091C\u094B\u0921\u093C\u0947\u0902 (25\u0935\u093E\u0901 \u0936\u092C\u094D\u0926)",
    "onboarding.startingEngine": "\u0915\u0941\u0902\u091C\u0940 \u0907\u0902\u091C\u0928 \u092A\u094D\u0930\u093E\u0930\u0902\u092D \u0939\u094B \u0930\u0939\u093E \u0939\u0948\u2026",
    "onboarding.showWords.title": "\u0906\u092A\u0915\u093E \u0930\u093F\u0915\u0935\u0930\u0940 \u0935\u093E\u0915\u094D\u092F\u093E\u0902\u0936",
    "onboarding.showWords.warn": "\u0907\u0928 {count} \u0936\u092C\u094D\u0926\u094B\u0902 \u0915\u094B \u0915\u094D\u0930\u092E \u092E\u0947\u0902 \u0915\u093E\u0917\u091C\u093C \u092A\u0930 \u0932\u093F\u0916\u0947\u0902\u0964 \u092F\u0947 \u0939\u0940 \u0935\u0949\u0932\u0947\u091F \u0939\u0948\u0902 \u2014 \u091C\u093F\u0938\u0915\u0947 \u092A\u093E\u0938 \u092F\u0947 \u0939\u0948\u0902 \u0909\u0938\u0915\u0947 \u092A\u093E\u0938 \u0938\u092C \u0915\u0941\u091B \u0939\u0948, \u0914\u0930 \u0915\u094B\u0908 \u092D\u0940 (\u0939\u092E \u092D\u0940 \u0928\u0939\u0940\u0902) \u0907\u0928\u094D\u0939\u0947\u0902 \u0906\u092A\u0915\u0947 \u0932\u093F\u090F \u0935\u093E\u092A\u0938 \u0928\u0939\u0940\u0902 \u092A\u093E \u0938\u0915\u0924\u093E\u0964",
    "onboarding.showWords.done": "\u092E\u0948\u0902\u0928\u0947 \u0907\u0928\u094D\u0939\u0947\u0902 \u0932\u093F\u0916 \u0932\u093F\u092F\u093E",
    "onboarding.verify.title": "\u0907\u0938\u0947 \u0938\u093F\u0926\u094D\u0927 \u0915\u0930\u0947\u0902",
    "onboarding.verify.intro": "\u0905\u092A\u0928\u0947 \u0932\u093F\u0916\u093F\u0924 \u092C\u0948\u0915\u0905\u092A \u0938\u0947 \u092E\u093E\u0901\u0917\u0947 \u0917\u090F \u0936\u092C\u094D\u0926 \u0926\u0930\u094D\u091C \u0915\u0930\u0947\u0902 \u2014 \u092F\u093E\u0926 \u0938\u0947 \u0928\u0939\u0940\u0902\u0964",
    "onboarding.verify.wordPlaceholder": "\u0936\u092C\u094D\u0926 #{index}",
    "onboarding.verify.showAgain": "\u0936\u092C\u094D\u0926 \u092B\u093F\u0930 \u0926\u093F\u0916\u093E\u090F\u0901",
    "onboarding.verify.check": "\u0938\u0924\u094D\u092F\u093E\u092A\u093F\u0924 \u0915\u0930\u0947\u0902",
    "onboarding.verify.mismatch": "\u090F\u0915 \u092F\u093E \u0905\u0927\u093F\u0915 \u0936\u092C\u094D\u0926 \u092E\u0947\u0932 \u0928\u0939\u0940\u0902 \u0916\u093E\u0924\u0947\u0964 \u0905\u092A\u0928\u093E \u0915\u093E\u0917\u091C\u093C\u0940 \u092C\u0948\u0915\u0905\u092A \u091C\u093E\u0901\u091A\u0947\u0902\u0964",
    "onboarding.import.title": "\u0935\u0949\u0932\u0947\u091F \u0906\u092F\u093E\u0924 \u0915\u0930\u0947\u0902",
    "onboarding.import.placeholder": "\u0906\u092A\u0915\u093E 12/24-\u0936\u092C\u094D\u0926 \u0935\u093E\u0915\u094D\u092F\u093E\u0902\u0936",
    "onboarding.import.continue": "\u091C\u093E\u0930\u0940 \u0930\u0916\u0947\u0902",
    "onboarding.setPassword.title": "\u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0938\u0947\u091F \u0915\u0930\u0947\u0902",
    "onboarding.setPassword.save": "\u0935\u0949\u0932\u0947\u091F \u0938\u0939\u0947\u091C\u0947\u0902",
    "onboarding.setPassword.encrypting": "\u090F\u0928\u094D\u0915\u094D\u0930\u093F\u092A\u094D\u091F \u0939\u094B \u0930\u0939\u093E \u0939\u0948\u2026",
    "onboarding.setPassword.deriving": "\u092A\u0924\u0947 \u0935\u094D\u092F\u0941\u0924\u094D\u092A\u0928\u094D\u0928 \u0939\u094B \u0930\u0939\u0947 \u0939\u0948\u0902\u2026",
    "onboarding.setPassword.mismatch": "\u092A\u093E\u0938\u092B\u093C\u094D\u0930\u0947\u091C\u093C \u092E\u0947\u0932 \u0928\u0939\u0940\u0902 \u0916\u093E\u0924\u0947\u0964",
    // ---- send / confirm
    "send.title": "\u092D\u0947\u091C\u0947\u0902",
    "send.intro": "\u0915\u093F\u0938\u0940 \u0905\u0928\u094D\u092F \u0935\u0949\u0932\u0947\u091F \u0915\u094B \u092D\u0947\u091C\u0947\u0902\u0964 \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0915\u094B \u092A\u094D\u0930\u093E\u092A\u094D\u0924\u0915\u0930\u094D\u0924\u093E \u0938\u0947 \u092E\u093F\u0932\u093E\u090F\u0901\u0964",
    "send.network": "\u0928\u0947\u091F\u0935\u0930\u094D\u0915",
    "send.recipient": "\u092A\u094D\u0930\u093E\u092A\u094D\u0924\u0915\u0930\u094D\u0924\u093E \u0915\u093E \u092A\u0924\u093E",
    "send.recipientPlaceholder": "\u0935\u0949\u0932\u0947\u091F \u092A\u0924\u093E \u091A\u093F\u092A\u0915\u093E\u090F\u0901",
    "send.amountPlaceholder": "\u0930\u093E\u0936\u093F",
    "send.memoPlaceholder": "Memo (XRP \u091C\u092E\u093E \u2014 \u092C\u094D\u0930\u093F\u091C \u0938\u0947 \u091A\u093F\u092A\u0915\u093E\u090F\u0901)",
    "send.back": "\u0935\u093E\u092A\u0938",
    "send.reviewAndSend": "\u0938\u092E\u0940\u0915\u094D\u0937\u093E \u0915\u0930\u0947\u0902 \u0914\u0930 \u092D\u0947\u091C\u0947\u0902",
    "send.belowBaseFee": "\u092F\u0939 \u0936\u0941\u0932\u094D\u0915 \u0935\u0930\u094D\u0924\u092E\u093E\u0928 \u0906\u0927\u093E\u0930 \u0936\u0941\u0932\u094D\u0915 \u0938\u0947 \u0915\u092E \u0939\u0948 \u2014 \u0932\u0947\u0928-\u0926\u0947\u0928 \u0915\u092D\u0940 \u0936\u093E\u092E\u093F\u0932 \u0928\u0939\u0940\u0902 \u0939\u094B\u0917\u093E\u0964 \u092D\u0947\u091C\u0928\u0947 \u0938\u0947 \u092A\u0939\u0932\u0947 \u0907\u0938\u0947 \u092C\u0922\u093C\u093E\u090F\u0901\u0964",
    "send.feeConfirm": "{message}\n\n\u092B\u093F\u0930 \u092D\u0940 \u092D\u0947\u091C\u0947\u0902?",
    "send.confirm": "{amount} \u0915\u094B\n{recipient}\n\n{network} \u0915\u0947 \u092E\u093E\u0927\u094D\u092F\u092E \u0938\u0947 \u092D\u0947\u091C\u0947\u0902?\n\n\u0907\u0938\u0947 \u092A\u0942\u0930\u094D\u0935\u0935\u0924 \u0928\u0939\u0940\u0902 \u0915\u093F\u092F\u093E \u091C\u093E \u0938\u0915\u0924\u093E\u0964{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0915\u094B\u0908 MEMO \u0938\u0902\u0932\u0917\u094D\u0928 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u092F\u0926\u093F \u0907\u0938 \u0917\u0902\u0924\u0935\u094D\u092F \u0915\u094B memo \u0915\u0940 \u0906\u0935\u0936\u094D\u092F\u0915\u0924\u093E \u0939\u0948 (\u092C\u094D\u0930\u093F\u091C, \u090F\u0915\u094D\u0938\u091A\u0947\u0902\u091C \u092F\u093E \u091C\u092E\u093E \u092A\u0924\u093E), \u0924\u094B \u0907\u0938\u0915\u0947 \u092C\u093F\u0928\u093E \u0927\u0928\u0930\u093E\u0936\u093F \u0935\u093E\u092A\u0938 \u0928\u0939\u0940\u0902 \u092A\u093E\u0908 \u091C\u093E \u0938\u0915\u0924\u0940\u0964",
    "send.thorMinimum": "\n\n\u2139\uFE0F {network} \u0915\u0947 \u0932\u093F\u090F THORChain \u0915\u0940 \u0928\u094D\u092F\u0942\u0928\u0924\u092E \u0938\u0940\u092E\u093E {minimum} \u0939\u0948 \u2014 \u0907\u0938\u0938\u0947 \u0915\u092E \u0915\u0947 \u092C\u094D\u0930\u093F\u091C \u091C\u092E\u093E \u0935\u093E\u092A\u0938 \u0915\u093F\u090F \u091C\u093E\u0924\u0947 \u0939\u0948\u0902, \u0938\u094D\u0935\u0948\u092A \u0928\u0939\u0940\u0902 \u0915\u093F\u090F \u091C\u093E\u0924\u0947\u0964",
    // ---- settings hub
    "settings.title": "\u0938\u0947\u091F\u093F\u0902\u0917\u094D\u0938",
    "settings.intro": "\u0907\u0938 \u0935\u0949\u0932\u0947\u091F \u0915\u094B \u0905\u092A\u0928\u093E \u092C\u0928\u093E\u090F\u0901\u0964",
    "settings.section.experience": "\u0906\u092A\u0915\u093E \u0905\u0928\u0941\u092D\u0935",
    "settings.section.security": "\u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0914\u0930 \u0917\u094B\u092A\u0928\u0940\u092F\u0924\u093E",
    "settings.section.networks": "\u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0914\u0930 \u0915\u0928\u0947\u0915\u094D\u0936\u0928",
    "settings.section.about": "Starport \u0915\u0947 \u092C\u093E\u0930\u0947 \u092E\u0947\u0902",
    "settings.display.row": "\u092D\u093E\u0937\u093E \u0914\u0930 \u092E\u0941\u0926\u094D\u0930\u093E",
    "settings.display.detail": "\u092A\u094D\u0930\u0926\u0930\u094D\u0936\u0928 \u092A\u094D\u0930\u093E\u0925\u092E\u093F\u0915\u0924\u093E\u090F\u0901",
    "settings.lock.row": "\u0938\u094D\u0935\u0924\u0903 \u0932\u0949\u0915",
    "settings.password.row": "\u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u092C\u0926\u0932\u0947\u0902",
    "settings.password.detail": "\u0907\u0938 \u0921\u093F\u0935\u093E\u0907\u0938 \u0915\u0940 \u0938\u0941\u0930\u0915\u094D\u0937\u093E \u0915\u0930\u0947\u0902",
    "settings.sites.row": "\u0915\u0928\u0947\u0915\u094D\u091F\u0947\u0921 \u0938\u093E\u0907\u091F\u0947\u0902",
    "settings.sites.detail": "\u0910\u092A\u094D\u0938 \u0915\u0940 \u0938\u092E\u0940\u0915\u094D\u0937\u093E \u0915\u0930\u0947\u0902 \u092F\u093E \u0921\u093F\u0938\u094D\u0915\u0928\u0947\u0915\u094D\u091F \u0915\u0930\u0947\u0902",
    "settings.recovery.group": "\u0930\u093F\u0915\u0935\u0930\u0940 \u0914\u0930 \u0909\u0928\u094D\u0928\u0924 \u0938\u0941\u0930\u0915\u094D\u0937\u093E",
    "settings.seed.row": "\u0930\u093F\u0915\u0935\u0930\u0940 \u0935\u093E\u0915\u094D\u092F\u093E\u0902\u0936",
    "settings.seed.detail": "\u092A\u093E\u0938\u0935\u0930\u094D\u0921 \u0926\u0930\u094D\u091C \u0915\u0930\u0928\u0947 \u0915\u0947 \u092C\u093E\u0926 \u0926\u0947\u0916\u0947\u0902",
    "settings.keys.row": "\u0928\u093F\u091C\u0940 \u0915\u0941\u0902\u091C\u093F\u092F\u093E\u0901",
    "settings.keys.detail": "\u0915\u093F\u0938\u0940 \u0935\u093F\u0936\u093F\u0937\u094D\u091F \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u0915\u0947 \u0932\u093F\u090F \u0915\u0941\u0902\u091C\u0940 \u0928\u093F\u0930\u094D\u092F\u093E\u0924 \u0915\u0930\u0947\u0902",
    "settings.passphrase.row": "\u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092A\u093E\u0938\u092B\u093C\u094D\u0930\u0947\u091C\u093C",
    "settings.customNetworks.row": "\u0935\u0947\u092C\u0938\u093E\u0907\u091F\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u0928\u0947\u091F\u0935\u0930\u094D\u0915",
    "settings.customNetworks.detail": "\u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u091C\u094B\u0921\u093C\u0947\u0902 \u0914\u0930 RPC \u091A\u0941\u0928\u0947\u0902",
    "settings.rpc.row": "\u0915\u0938\u094D\u091F\u092E RPC",
    "settings.rpc.detail": "\u0905\u092A\u0928\u0947 \u092A\u0938\u0902\u0926\u0940\u0926\u093E \u0928\u0947\u091F\u0935\u0930\u094D\u0915 \u092A\u094D\u0930\u0926\u093E\u0924\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902",
    "settings.api.row": "API \u0915\u0941\u0902\u091C\u093F\u092F\u093E\u0901",
    "settings.api.detail": "\u0935\u0948\u0915\u0932\u094D\u092A\u093F\u0915 \u092A\u094D\u0930\u0926\u093E\u0924\u093E \u092A\u0939\u0941\u0901\u091A \u092A\u094D\u0930\u092C\u0902\u0927\u093F\u0924 \u0915\u0930\u0947\u0902",
    "settings.devnets.row": "\u0921\u0947\u0935\u0932\u092A\u0930 \u0928\u0947\u091F\u0935\u0930\u094D\u0915",
    "settings.devnets.detail": "devnet \u0914\u0930 testnet \u0938\u0902\u0926\u0930\u094D\u092D \u0917\u093E\u0907\u0921",
    "settings.network.group": "\u0910\u092A \u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u0928\u0947\u091F\u0935\u0930\u094D\u0915",
    "settings.network.row": "Solana-\u0938\u0902\u0917\u0924 \u0910\u092A\u094D\u0938",
    "settings.xdex.row": "XDEX \u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u0938\u0902\u0917\u0924\u0924\u093E",
    "settings.xdex.detail": "\u0921\u093F\u092B\u093C\u0949\u0932\u094D\u091F \u0930\u0942\u092A \u0938\u0947 \u092C\u0902\u0926 \xB7 Backpack \u0915\u0947 \u092E\u093E\u0927\u094D\u092F\u092E \u0938\u0947 \u0915\u0928\u0947\u0915\u094D\u091F \u0915\u0930\u0947\u0902",
    "settings.about.publisher": "Starport \u0915\u094B Starport LLC \u0926\u094D\u0935\u093E\u0930\u093E \u092A\u094D\u0930\u0915\u093E\u0936\u093F\u0924 \u0915\u093F\u092F\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964",
    "settings.website.row": "\u0909\u0924\u094D\u092A\u093E\u0926 \u0935\u0947\u092C\u0938\u093E\u0907\u091F",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0935\u0949\u0932\u0947\u091F \u0905\u092A\u0921\u0947\u091F",
    "settings.updates.detail": "\u0938\u0902\u0938\u094D\u0915\u0930\u0923, \u0938\u094D\u0935\u0924\u0903 \u0905\u092A\u0921\u0947\u091F \u0914\u0930 \u0905\u092A\u0921\u0947\u091F \u0938\u094D\u0925\u093F\u0924\u093F",
    "settings.help.row": "\u0938\u0939\u093E\u092F\u0924\u093E \u0914\u0930 \u0938\u092E\u0930\u094D\u0925\u0928",
    "settings.help.detail": "\u092D\u0947\u091C\u0928\u093E, \u092A\u094D\u0930\u093E\u092A\u094D\u0924 \u0915\u0930\u0928\u093E, \u0938\u094D\u0935\u0948\u092A \u0914\u0930 \u092C\u0948\u0915\u0905\u092A",
    "settings.privacy.row": "\u0917\u094B\u092A\u0928\u0940\u092F\u0924\u093E \u0938\u0942\u091A\u0928\u093E",
    "settings.privacy.detail": "\u0935\u0949\u0932\u0947\u091F \u0921\u0947\u091F\u093E \u0915\u0948\u0938\u0947 \u0938\u0902\u092D\u093E\u0932\u093E \u091C\u093E\u0924\u093E \u0939\u0948",
    "settings.terms.row": "\u0936\u0930\u094D\u0924\u0947\u0902 \u0914\u0930 \u0909\u092A\u092F\u094B\u0917\u0915\u0930\u094D\u0924\u093E \u0905\u0928\u0941\u092C\u0902\u0927",
    "settings.terms.detail": "2 \u0905\u0915\u094D\u091F\u0942\u092C\u0930 2026 \u0938\u0947 \u092A\u094D\u0930\u092D\u093E\u0935\u0940",
    "settings.back": "\u0935\u093E\u092A\u0938",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u092D\u093E\u0937\u093E \u0914\u0930 \u092E\u0941\u0926\u094D\u0930\u093E",
    "display.intro": "\u091A\u0941\u0928\u0947\u0902 \u0915\u093F \u0906\u092A\u0915\u093E \u0935\u0949\u0932\u0947\u091F \u0915\u0948\u0938\u0947 \u0926\u093F\u0916\u0947\u0964 \u092F\u0947 \u0938\u0947\u091F\u093F\u0902\u0917\u094D\u0938 \u0906\u092A\u0915\u0940 \u0938\u0902\u092A\u0924\u094D\u0924\u093F \u092F\u093E \u0932\u0947\u0928-\u0926\u0947\u0928 \u0915\u0940 \u0930\u093E\u0936\u093F \u0928\u0939\u0940\u0902 \u092C\u0926\u0932\u0924\u0940\u0902\u0964",
    "display.languageLabel": "\u092D\u093E\u0937\u093E \u0914\u0930 \u0915\u094D\u0937\u0947\u0924\u094D\u0930",
    "display.previewNote": "\u0907\u0902\u091F\u0930\u092B\u093C\u0947\u0938 \u0915\u093E \u0905\u0928\u0941\u0935\u093E\u0926 \u091C\u093E\u0930\u0940 \u0939\u0948\u0964 \u092C\u093F\u0928\u093E \u0905\u0928\u0941\u0935\u093E\u0926 \u0935\u093E\u0932\u093E \u0915\u094B\u0908 \u092D\u0940 \u092A\u093E\u0920 \u0905\u0902\u0917\u094D\u0930\u0947\u091C\u093C\u0940 \u092E\u0947\u0902 \u0926\u093F\u0916\u093E\u092F\u093E \u091C\u093E\u0924\u093E \u0939\u0948\u0964",
    "display.currencyLabel": "\u092A\u094B\u0930\u094D\u091F\u092B\u093C\u094B\u0932\u093F\u092F\u094B \u092A\u094D\u0930\u0926\u0930\u094D\u0936\u0928 \u092E\u0941\u0926\u094D\u0930\u093E",
    "display.currencyNote": "\u092A\u094B\u0930\u094D\u091F\u092B\u093C\u094B\u0932\u093F\u092F\u094B \u092E\u093E\u0928 \u0905\u0928\u0941\u092E\u093E\u0928\u093F\u0924 \u0939\u0948\u0902\u0964 \u0915\u094B\u091F\u0947\u0936\u0928 \u0914\u0930 \u0936\u0941\u0932\u094D\u0915 \u0938\u0940\u092E\u093E\u090F\u0901 \u0905\u092A\u0928\u0940 \u0938\u094D\u092A\u0937\u094D\u091F \u0930\u0942\u092A \u0938\u0947 \u092C\u0924\u093E\u0908 \u0917\u0908 \u092E\u0941\u0926\u094D\u0930\u093E \u092C\u0928\u093E\u090F \u0930\u0916\u0924\u0940 \u0939\u0948\u0902\u0964 \u0930\u0942\u092A\u093E\u0902\u0924\u0930\u0923 \u0926\u0930\u0947\u0902 CoinGecko \u0938\u0947 \u0906\u0924\u0940 \u0939\u0948\u0902; \u092F\u0926\u093F \u0909\u092A\u0932\u092C\u094D\u0927 \u0928 \u0939\u094B\u0902, \u0924\u094B \u092E\u093E\u0928 USD \u092E\u0947\u0902 \u0926\u093F\u0916\u093E\u090F \u091C\u093E\u0924\u0947 \u0939\u0948\u0902\u0964",
    "display.save": "\u092A\u094D\u0930\u093E\u0925\u092E\u093F\u0915\u0924\u093E\u090F\u0901 \u0938\u0939\u0947\u091C\u0947\u0902"
  };

  // src/locales/fil.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var fil = {
    // ---- shared
    "common.back": "Bumalik",
    "common.saved": "Na-save ang mga kagustuhan",
    "common.saveFailed": "Hindi ma-save. Pakisubukang muli.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 pag-apruba ng wallet",
    "approval.account": "account",
    "approval.chain": "network",
    "approval.undecodedTitle": "Hindi na-decode ng wallet \u2014 suriing mabuti:",
    "approval.payloadSummary": "Raw na kahilingan",
    "approval.payloadLabel": "payload",
    "approval.reject": "Tanggihan",
    "approval.approve": "Aprubahan",
    "approval.kind.connect": "gustong kumonekta sa iyong wallet",
    "approval.kind.signMessage": "gustong pumirma ka ng mensahe",
    "approval.kind.signTransaction": "gustong aprubahan mo ang isang transaksyon",
    "approval.kind.switchChain": "gustong palitan ang network ng iyong wallet (EIP-3326)",
    "approval.kind.addChain": "gustong magdagdag ng custom na EVM network",
    // ---- onboarding + import
    "onboarding.intro": "Gumawa ng bagong wallet o i-restore ang isang mayroon na.",
    "onboarding.create": "Gumawa ng bagong wallet",
    "onboarding.import": "I-import ang umiiral na parirala",
    "onboarding.advancedPassphrase": "Advanced: magdagdag ng passphrase (ika-25 na salita)",
    "onboarding.startingEngine": "Sinisimulan ang key engine\u2026",
    "onboarding.showWords.title": "Ang iyong recovery phrase",
    "onboarding.showWords.warn": "Isulat ang {count} salitang ito sa papel, ayon sa pagkakasunod-sunod. Ang mga ito ANG wallet \u2014 sinumang may taglay nito ay may lahat, at walang sinuman (kasama kami) ang makakabawi nito para sa iyo.",
    "onboarding.showWords.done": "Isinulat ko na",
    "onboarding.verify.title": "Patunayan",
    "onboarding.verify.intro": "Ilagay ang hinihinging mga salita mula sa iyong nakasulat na backup \u2014 hindi mula sa alaala.",
    "onboarding.verify.wordPlaceholder": "Salita #{index}",
    "onboarding.verify.showAgain": "Ipakita muli ang mga salita",
    "onboarding.verify.check": "I-verify",
    "onboarding.verify.mismatch": "Hindi tumutugma ang isa o higit pang salita. Suriin ang iyong papel na backup.",
    "onboarding.import.title": "I-import ang wallet",
    "onboarding.import.placeholder": "Ang iyong 12/24-na-salitang parirala",
    "onboarding.import.continue": "Magpatuloy",
    "onboarding.setPassword.title": "Magtakda ng password",
    "onboarding.setPassword.save": "I-save ang wallet",
    "onboarding.setPassword.encrypting": "Ini-encrypt\u2026",
    "onboarding.setPassword.deriving": "Ginagawa ang mga address\u2026",
    "onboarding.setPassword.mismatch": "Hindi magkatugma ang mga passphrase.",
    // ---- send / confirm
    "send.title": "Ipadala",
    "send.intro": "Ipadala sa ibang wallet. Itugma ang network sa tatanggap.",
    "send.network": "Network",
    "send.recipient": "Address ng tatanggap",
    "send.recipientPlaceholder": "I-paste ang address ng wallet",
    "send.amountPlaceholder": "Halaga",
    "send.memoPlaceholder": "Memo (XRP deposit \u2014 i-paste mula sa bridge)",
    "send.back": "Bumalik",
    "send.reviewAndSend": "Suriin at ipadala",
    "send.belowBaseFee": "Ang bayad na ito ay mas mababa sa kasalukuyang base fee \u2014 hindi kailanman maisasama ang transaksyon. Taasan ito bago ipadala.",
    "send.feeConfirm": "{message}\n\nIpadala pa rin?",
    "send.confirm": "Ipadala ang {amount} sa\n{recipient}\n\ngamit ang {network}?\n\nHindi na ito maibabalik.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F WALANG MEMO na nakalakip. Kung ang destinasyong ito ay nangangailangan ng memo (bridge, exchange, o deposit address), maaaring HINDI NA MABABAWI ang pondo kung wala ito.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Ang minimum ng THORChain para sa {network} ay {minimum} \u2014 ang mga bridge deposit na mas mababa dito ay ibinabalik, hindi ipinapalit.",
    // ---- settings hub
    "settings.title": "Mga setting",
    "settings.intro": "Gawing iyo ang wallet na ito.",
    "settings.section.experience": "Ang iyong karanasan",
    "settings.section.security": "Seguridad at privacy",
    "settings.section.networks": "Mga network at koneksyon",
    "settings.section.about": "Tungkol sa Starport",
    "settings.display.row": "Wika at pera",
    "settings.display.detail": "Mga kagustuhan sa display",
    "settings.lock.row": "Auto-lock",
    "settings.password.row": "Palitan ang password",
    "settings.password.detail": "Protektahan ang device na ito",
    "settings.sites.row": "Mga konektadong site",
    "settings.sites.detail": "Suriin o idiskonekta ang mga app",
    "settings.recovery.group": "Recovery at advanced na seguridad",
    "settings.seed.row": "Recovery phrase",
    "settings.seed.detail": "Tingnan pagkatapos ilagay ang iyong password",
    "settings.keys.row": "Mga private key",
    "settings.keys.detail": "I-export ang key para sa partikular na network",
    "settings.passphrase.row": "Karagdagang passphrase",
    "settings.customNetworks.row": "Mga network para sa mga website",
    "settings.customNetworks.detail": "Magdagdag ng network at pumili ng RPC",
    "settings.rpc.row": "Custom na RPC",
    "settings.rpc.detail": "Gamitin ang gusto mong network provider",
    "settings.api.row": "Mga API key",
    "settings.api.detail": "Pamahalaan ang opsyonal na access sa provider",
    "settings.devnets.row": "Mga developer network",
    "settings.devnets.detail": "Mga reference guide ng devnet at testnet",
    "settings.network.group": "Network ng koneksyon ng app",
    "settings.network.row": "Mga app na compatible sa Solana",
    "settings.xdex.row": "Compatibility ng koneksyon sa XDEX",
    "settings.xdex.detail": "Naka-off bilang default \xB7 kumonekta sa pamamagitan ng Backpack",
    "settings.about.publisher": "Ang Starport ay inilalathala ng Starport LLC.",
    "settings.website.row": "Website ng produkto",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Mga update ng wallet",
    "settings.updates.detail": "Bersyon, awtomatikong update at status ng update",
    "settings.help.row": "Tulong at suporta",
    "settings.help.detail": "Pagpapadala, pagtanggap, swap at backup",
    "settings.privacy.row": "Abiso sa privacy",
    "settings.privacy.detail": "Paano pinoproseso ang data ng wallet",
    "settings.terms.row": "Mga tuntunin at kasunduan ng user",
    "settings.terms.detail": "Epektibo noong Oktubre 2, 2026",
    "settings.back": "Bumalik",
    // ---- Language & currency (display preferences) screen
    "display.title": "Wika at pera",
    "display.intro": "Piliin kung paano ipinapakita ang iyong wallet. Hindi binabago ng mga setting na ito ang iyong mga asset o halaga ng transaksyon.",
    "display.languageLabel": "Wika at rehiyon",
    "display.previewNote": "Isinasagawa pa ang pagsasalin ng interface. Anumang tekstong walang salin ay ipinapakita sa Ingles.",
    "display.currencyLabel": "Pera sa pagpapakita ng portfolio",
    "display.currencyNote": "Ang mga halaga ng portfolio ay pagtatantya. Ang mga quote at limitasyon ng bayad ay pinapanatili ang sinabing pera. Ang mga rate ng conversion ay mula sa CoinGecko; kung hindi available, ang mga halaga ay ipapakita sa USD.",
    "display.save": "I-save ang mga kagustuhan"
  };

  // src/locales/tr.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var tr = {
    // ---- shared
    "common.back": "Geri",
    "common.saved": "Tercihler kaydedildi",
    "common.saveFailed": "Kaydedilemedi. L\xFCtfen tekrar deneyin.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 c\xFCzdan onay\u0131",
    "approval.account": "hesap",
    "approval.chain": "a\u011F",
    "approval.undecodedTitle": "C\xFCzdan taraf\u0131ndan \xE7\xF6z\xFCmlenmedi \u2014 dikkatlice inceleyin:",
    "approval.payloadSummary": "Ham istek y\xFCk\xFC",
    "approval.payloadLabel": "y\xFCk",
    "approval.reject": "Reddet",
    "approval.approve": "Onayla",
    "approval.kind.connect": "c\xFCzdan\u0131n\u0131za ba\u011Flanmak istiyor",
    "approval.kind.signMessage": "bir mesaj imzalaman\u0131z\u0131 istiyor",
    "approval.kind.signTransaction": "bir i\u015Flemi onaylaman\u0131z\u0131 istiyor",
    "approval.kind.switchChain": "c\xFCzdan\u0131n\u0131z\u0131n a\u011F\u0131n\u0131 de\u011Fi\u015Ftirmek istiyor (EIP-3326)",
    "approval.kind.addChain": "\xF6zel bir EVM a\u011F\u0131 eklemek istiyor",
    // ---- onboarding + import
    "onboarding.intro": "Yeni bir c\xFCzdan olu\u015Fturun veya mevcut olan\u0131 geri y\xFCkleyin.",
    "onboarding.create": "Yeni c\xFCzdan olu\u015Ftur",
    "onboarding.import": "Mevcut ifadeyi i\xE7e aktar",
    "onboarding.advancedPassphrase": "Geli\u015Fmi\u015F: bir parola ekleyin (25. kelime)",
    "onboarding.startingEngine": "Anahtar motoru ba\u015Flat\u0131l\u0131yor\u2026",
    "onboarding.showWords.title": "Kurtarma ifadeniz",
    "onboarding.showWords.warn": "Bu {count} kelimeyi s\u0131rayla k\xE2\u011F\u0131da yaz\u0131n. C\xFCzdan\u0131n kendisi ONLARDIR \u2014 onlara sahip olan her \u015Feye sahiptir ve kimse (biz dahil) bunlar\u0131 sizin i\xE7in kurtaramaz.",
    "onboarding.showWords.done": "Onlar\u0131 yazd\u0131m",
    "onboarding.verify.title": "Kan\u0131tla",
    "onboarding.verify.intro": "\u0130stenen kelimeleri yaz\u0131l\u0131 yede\u011Finizden girin \u2014 ezberden de\u011Fil.",
    "onboarding.verify.wordPlaceholder": "{index}. kelime",
    "onboarding.verify.showAgain": "Kelimeleri tekrar g\xF6ster",
    "onboarding.verify.check": "Do\u011Frula",
    "onboarding.verify.mismatch": "Bir veya daha fazla kelime e\u015Fle\u015Fmiyor. K\xE2\u011F\u0131t yede\u011Finizi kontrol edin.",
    "onboarding.import.title": "C\xFCzdan\u0131 i\xE7e aktar",
    "onboarding.import.placeholder": "12/24 kelimelik ifadeniz",
    "onboarding.import.continue": "Devam et",
    "onboarding.setPassword.title": "Bir parola belirleyin",
    "onboarding.setPassword.save": "C\xFCzdan\u0131 kaydet",
    "onboarding.setPassword.encrypting": "\u015Eifreleniyor\u2026",
    "onboarding.setPassword.deriving": "Adresler t\xFCretiliyor\u2026",
    "onboarding.setPassword.mismatch": "Parolalar e\u015Fle\u015Fmiyor.",
    // ---- send / confirm
    "send.title": "G\xF6nder",
    "send.intro": "Ba\u015Fka bir c\xFCzdana g\xF6nderin. A\u011F\u0131 al\u0131c\u0131yla e\u015Fle\u015Ftirin.",
    "send.network": "A\u011F",
    "send.recipient": "Al\u0131c\u0131 adresi",
    "send.recipientPlaceholder": "C\xFCzdan adresini yap\u0131\u015Ft\u0131r\u0131n",
    "send.amountPlaceholder": "Tutar",
    "send.memoPlaceholder": "Memo (XRP yat\u0131r\u0131mlar\u0131 \u2014 k\xF6pr\xFCden yap\u0131\u015Ft\u0131r\u0131n)",
    "send.back": "Geri",
    "send.reviewAndSend": "\u0130ncele ve g\xF6nder",
    "send.belowBaseFee": "Bu \xFCcret mevcut taban \xFCcretin alt\u0131nda \u2014 i\u015Flem asla dahil edilmez. G\xF6ndermeden \xF6nce art\u0131r\u0131n.",
    "send.feeConfirm": "{message}\n\nYine de g\xF6nderilsin mi?",
    "send.confirm": "{amount} \u015Furaya g\xF6nderilsin mi:\n{recipient}\n\n{network} \xFCzerinden?\n\nBu geri al\u0131namaz.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F MEMO eklenmedi. Bu hedef bir memo gerektiriyorsa (k\xF6pr\xFC, borsa veya yat\u0131rma adresi), fonlar memosuz KURTARILAMAZ olabilir.",
    "send.thorMinimum": "\n\n\u2139\uFE0F {network} i\xE7in THORChain minimumu {minimum} \u2014 bunun alt\u0131ndaki k\xF6pr\xFC yat\u0131r\u0131mlar\u0131 takas edilmez, iade edilir.",
    // ---- settings hub
    "settings.title": "Ayarlar",
    "settings.intro": "Bu c\xFCzdan\u0131 kendinize ait yap\u0131n.",
    "settings.section.experience": "Deneyiminiz",
    "settings.section.security": "G\xFCvenlik ve gizlilik",
    "settings.section.networks": "A\u011Flar ve ba\u011Flant\u0131lar",
    "settings.section.about": "Starport hakk\u0131nda",
    "settings.display.row": "Dil ve para birimi",
    "settings.display.detail": "G\xF6r\xFCnt\xFCleme tercihleri",
    "settings.lock.row": "Otomatik kilit",
    "settings.password.row": "Parolay\u0131 de\u011Fi\u015Ftir",
    "settings.password.detail": "Bu cihaz\u0131 koruyun",
    "settings.sites.row": "Ba\u011Fl\u0131 siteler",
    "settings.sites.detail": "Uygulamalar\u0131 inceleyin veya ba\u011Flant\u0131y\u0131 kesin",
    "settings.recovery.group": "Kurtarma ve geli\u015Fmi\u015F g\xFCvenlik",
    "settings.seed.row": "Kurtarma ifadesi",
    "settings.seed.detail": "Parolan\u0131z\u0131 girdikten sonra g\xF6r\xFCnt\xFCleyin",
    "settings.keys.row": "\xD6zel anahtarlar",
    "settings.keys.detail": "Belirli bir a\u011F i\xE7in anahtar d\u0131\u015Fa aktar\u0131n",
    "settings.passphrase.row": "Ek parola",
    "settings.customNetworks.row": "Web siteleri i\xE7in a\u011Flar",
    "settings.customNetworks.detail": "A\u011F ekleyin ve RPC se\xE7in",
    "settings.rpc.row": "\xD6zel RPC",
    "settings.rpc.detail": "Tercih etti\u011Finiz a\u011F sa\u011Flay\u0131c\u0131lar\u0131n\u0131 kullan\u0131n",
    "settings.api.row": "API anahtarlar\u0131",
    "settings.api.detail": "\u0130ste\u011Fe ba\u011Fl\u0131 sa\u011Flay\u0131c\u0131 eri\u015Fimini y\xF6netin",
    "settings.devnets.row": "Geli\u015Ftirici a\u011Flar\u0131",
    "settings.devnets.detail": "Devnet ve testnet ba\u015Fvuru k\u0131lavuzlar\u0131",
    "settings.network.group": "Uygulama ba\u011Flant\u0131 a\u011F\u0131",
    "settings.network.row": "Solana uyumlu uygulamalar",
    "settings.xdex.row": "XDEX ba\u011Flant\u0131 uyumlulu\u011Fu",
    "settings.xdex.detail": "Varsay\u0131lan olarak kapal\u0131 \xB7 Backpack \xFCzerinden ba\u011Flan",
    "settings.about.publisher": "Starport, Starport LLC taraf\u0131ndan yay\u0131mlan\u0131r.",
    "settings.website.row": "\xDCr\xFCn web sitesi",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "C\xFCzdan g\xFCncellemeleri",
    "settings.updates.detail": "S\xFCr\xFCm, otomatik g\xFCncellemeler ve g\xFCncelleme durumu",
    "settings.help.row": "Yard\u0131m ve destek",
    "settings.help.detail": "G\xF6nderme, alma, takaslar ve yedeklemeler",
    "settings.privacy.row": "Gizlilik bildirimi",
    "settings.privacy.detail": "C\xFCzdan verilerinin nas\u0131l i\u015Flendi\u011Fi",
    "settings.terms.row": "\u015Eartlar ve kullan\u0131c\u0131 s\xF6zle\u015Fmesi",
    "settings.terms.detail": "2 Ekim 2026 tarihinden itibaren ge\xE7erli",
    "settings.back": "Geri",
    // ---- Language & currency (display preferences) screen
    "display.title": "Dil ve para birimi",
    "display.intro": "C\xFCzdan\u0131n\u0131z\u0131n nas\u0131l g\xF6r\xFCnt\xFClenece\u011Fini se\xE7in. Bu ayarlar varl\u0131klar\u0131n\u0131z\u0131 veya i\u015Flem tutarlar\u0131n\u0131z\u0131 de\u011Fi\u015Ftirmez.",
    "display.languageLabel": "Dil ve b\xF6lge",
    "display.previewNote": "Aray\xFCz \xE7evirisi devam ediyor. \xC7evirisi olmayan metinler \u0130ngilizce g\xF6sterilir.",
    "display.currencyLabel": "Portf\xF6y g\xF6r\xFCnt\xFCleme para birimi",
    "display.currencyNote": "Portf\xF6y de\u011Ferleri tahminidir. Fiyat teklifleri ve \xFCcret limitleri a\xE7\u0131k\xE7a belirtilen para birimini korur. D\xF6n\xFC\u015F\xFCm oranlar\u0131 CoinGecko'dan gelir; kullan\u0131lamazsa de\u011Ferler USD olarak etiketlenir.",
    "display.save": "Tercihleri kaydet"
  };

  // src/locales/nl.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var nl = {
    // ---- shared
    "common.back": "Terug",
    "common.saved": "Voorkeuren opgeslagen",
    "common.saveFailed": "Opslaan mislukt. Probeer het opnieuw.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 walletgoedkeuring",
    "approval.account": "account",
    "approval.chain": "netwerk",
    "approval.undecodedTitle": "Niet gedecodeerd door de wallet \u2014 controleer zorgvuldig:",
    "approval.payloadSummary": "Ruwe verzoekpayload",
    "approval.payloadLabel": "payload",
    "approval.reject": "Weigeren",
    "approval.approve": "Goedkeuren",
    "approval.kind.connect": "wil verbinding maken met je wallet",
    "approval.kind.signMessage": "wil dat je een bericht ondertekent",
    "approval.kind.signTransaction": "wil dat je een transactie goedkeurt",
    "approval.kind.switchChain": "wil het netwerk van je wallet wijzigen (EIP-3326)",
    "approval.kind.addChain": "wil een aangepast EVM-netwerk toevoegen",
    // ---- onboarding + import
    "onboarding.intro": "Maak een nieuwe wallet aan of herstel er een.",
    "onboarding.create": "Nieuwe wallet aanmaken",
    "onboarding.import": "Bestaande zin importeren",
    "onboarding.advancedPassphrase": "Geavanceerd: een wachtwoordzin toevoegen (25e woord)",
    "onboarding.startingEngine": "Sleutelmotor wordt gestart\u2026",
    "onboarding.showWords.title": "Je herstelzin",
    "onboarding.showWords.warn": "Schrijf deze {count} woorden op papier, in volgorde. Ze ZIJN de wallet \u2014 wie ze heeft, heeft alles, en niemand (ook wij niet) kan ze voor je herstellen.",
    "onboarding.showWords.done": "Ik heb ze opgeschreven",
    "onboarding.verify.title": "Bewijs het",
    "onboarding.verify.intro": "Voer de gevraagde woorden in uit je geschreven back-up \u2014 niet uit je geheugen.",
    "onboarding.verify.wordPlaceholder": "Woord #{index}",
    "onboarding.verify.showAgain": "Woorden opnieuw tonen",
    "onboarding.verify.check": "Verifi\xEBren",
    "onboarding.verify.mismatch": "Een of meer woorden komen niet overeen. Controleer je papieren back-up.",
    "onboarding.import.title": "Wallet importeren",
    "onboarding.import.placeholder": "Je zin van 12/24 woorden",
    "onboarding.import.continue": "Doorgaan",
    "onboarding.setPassword.title": "Stel een wachtwoord in",
    "onboarding.setPassword.save": "Wallet opslaan",
    "onboarding.setPassword.encrypting": "Versleutelen\u2026",
    "onboarding.setPassword.deriving": "Adressen afleiden\u2026",
    "onboarding.setPassword.mismatch": "Wachtwoordzinnen komen niet overeen.",
    // ---- send / confirm
    "send.title": "Verzenden",
    "send.intro": "Verzend naar een andere wallet. Laat het netwerk overeenkomen met de ontvanger.",
    "send.network": "Netwerk",
    "send.recipient": "Ontvangeradres",
    "send.recipientPlaceholder": "Plak walletadres",
    "send.amountPlaceholder": "Bedrag",
    "send.memoPlaceholder": "Memo (XRP-stortingen \u2014 plak vanuit de bridge)",
    "send.back": "Terug",
    "send.reviewAndSend": "Controleren en verzenden",
    "send.belowBaseFee": "Die vergoeding ligt onder de huidige basisvergoeding \u2014 de transactie wordt nooit opgenomen. Verhoog deze voordat je verzendt.",
    "send.feeConfirm": "{message}\n\nToch verzenden?",
    "send.confirm": "{amount} verzenden naar\n{recipient}\n\nvia {network}?\n\nDit kan niet ongedaan worden gemaakt.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F GEEN MEMO toegevoegd. Als deze bestemming een memo vereist (bridge, exchange of stortingsadres), kunnen de fondsen zonder memo ONHERSTELBAAR zijn.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Het THORChain-minimum voor {network} is {minimum} \u2014 bridgestortingen daaronder worden terugbetaald, niet geruild.",
    // ---- settings hub
    "settings.title": "Instellingen",
    "settings.intro": "Maak deze wallet van jou.",
    "settings.section.experience": "Jouw ervaring",
    "settings.section.security": "Beveiliging en privacy",
    "settings.section.networks": "Netwerken en verbindingen",
    "settings.section.about": "Over Starport",
    "settings.display.row": "Taal en valuta",
    "settings.display.detail": "Weergavevoorkeuren",
    "settings.lock.row": "Automatisch vergrendelen",
    "settings.password.row": "Wachtwoord wijzigen",
    "settings.password.detail": "Beveilig dit apparaat",
    "settings.sites.row": "Verbonden sites",
    "settings.sites.detail": "Apps bekijken of loskoppelen",
    "settings.recovery.group": "Herstel en geavanceerde beveiliging",
    "settings.seed.row": "Herstelzin",
    "settings.seed.detail": "Bekijk na het invoeren van je wachtwoord",
    "settings.keys.row": "Priv\xE9sleutels",
    "settings.keys.detail": "Exporteer een sleutel voor een specifiek netwerk",
    "settings.passphrase.row": "Extra wachtwoordzin",
    "settings.customNetworks.row": "Netwerken voor websites",
    "settings.customNetworks.detail": "Netwerken toevoegen en RPC's kiezen",
    "settings.rpc.row": "Aangepaste RPC",
    "settings.rpc.detail": "Gebruik je voorkeursnetwerkproviders",
    "settings.api.row": "API-sleutels",
    "settings.api.detail": "Optionele providertoegang beheren",
    "settings.devnets.row": "Ontwikkelaarsnetwerken",
    "settings.devnets.detail": "Naslaggidsen voor devnet en testnet",
    "settings.network.group": "App-verbindingsnetwerk",
    "settings.network.row": "Solana-compatibele apps",
    "settings.xdex.row": "XDEX-verbindingscompatibiliteit",
    "settings.xdex.detail": "Standaard uit \xB7 verbind via Backpack",
    "settings.about.publisher": "Starport wordt uitgegeven door Starport LLC.",
    "settings.website.row": "Productwebsite",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Walletupdates",
    "settings.updates.detail": "Versie, automatische updates en updatestatus",
    "settings.help.row": "Hulp en ondersteuning",
    "settings.help.detail": "Verzenden, ontvangen, swaps en back-ups",
    "settings.privacy.row": "Privacyverklaring",
    "settings.privacy.detail": "Hoe walletgegevens worden verwerkt",
    "settings.terms.row": "Voorwaarden en gebruikersovereenkomst",
    "settings.terms.detail": "Van kracht op 2 oktober 2026",
    "settings.back": "Terug",
    // ---- Language & currency (display preferences) screen
    "display.title": "Taal en valuta",
    "display.intro": "Kies hoe je wallet wordt weergegeven. Deze instellingen wijzigen je activa of transactiebedragen niet.",
    "display.languageLabel": "Taal en regio",
    "display.previewNote": "De interfacevertaling is in uitvoering. Tekst zonder vertaling wordt in het Engels weergegeven.",
    "display.currencyLabel": "Weergavevaluta van portefeuille",
    "display.currencyNote": "Portefeuillewaarden zijn schattingen. Koersen en vergoedingslimieten behouden hun expliciet vermelde valuta. Conversiekoersen komen van CoinGecko; als die niet beschikbaar zijn, worden waarden aangeduid als USD.",
    "display.save": "Voorkeuren opslaan"
  };

  // src/locales/uk.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var uk = {
    // ---- shared
    "common.back": "\u041D\u0430\u0437\u0430\u0434",
    "common.saved": "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F \u0437\u0431\u0435\u0440\u0435\u0436\u0435\u043D\u043E",
    "common.saveFailed": "\u041D\u0435 \u0432\u0434\u0430\u043B\u043E\u0441\u044F \u0437\u0431\u0435\u0440\u0435\u0433\u0442\u0438. \u0421\u043F\u0440\u043E\u0431\u0443\u0439\u0442\u0435 \u0449\u0435 \u0440\u0430\u0437.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u0441\u0445\u0432\u0430\u043B\u0435\u043D\u043D\u044F \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "approval.account": "\u0430\u043A\u0430\u0443\u043D\u0442",
    "approval.chain": "\u043C\u0435\u0440\u0435\u0436\u0430",
    "approval.undecodedTitle": "\u041D\u0435 \u0434\u0435\u043A\u043E\u0434\u043E\u0432\u0430\u043D\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u0435\u043C \u2014 \u043F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u0443\u0432\u0430\u0436\u043D\u043E:",
    "approval.payloadSummary": "\u041D\u0435\u043E\u0431\u0440\u043E\u0431\u043B\u0435\u043D\u0438\u0439 \u0437\u0430\u043F\u0438\u0442",
    "approval.payloadLabel": "\u043A\u043E\u0440\u0438\u0441\u043D\u0435 \u043D\u0430\u0432\u0430\u043D\u0442\u0430\u0436\u0435\u043D\u043D\u044F",
    "approval.reject": "\u0412\u0456\u0434\u0445\u0438\u043B\u0438\u0442\u0438",
    "approval.approve": "\u0421\u0445\u0432\u0430\u043B\u0438\u0442\u0438",
    "approval.kind.connect": "\u0445\u043E\u0447\u0435 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0438\u0442\u0438\u0441\u044F \u0434\u043E \u0432\u0430\u0448\u043E\u0433\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "approval.kind.signMessage": "\u0445\u043E\u0447\u0435, \u0449\u043E\u0431 \u0432\u0438 \u043F\u0456\u0434\u043F\u0438\u0441\u0430\u043B\u0438 \u043F\u043E\u0432\u0456\u0434\u043E\u043C\u043B\u0435\u043D\u043D\u044F",
    "approval.kind.signTransaction": "\u0445\u043E\u0447\u0435, \u0449\u043E\u0431 \u0432\u0438 \u0441\u0445\u0432\u0430\u043B\u0438\u043B\u0438 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u044E",
    "approval.kind.switchChain": "\u0445\u043E\u0447\u0435 \u0437\u043C\u0456\u043D\u0438\u0442\u0438 \u043C\u0435\u0440\u0435\u0436\u0443 \u0432\u0430\u0448\u043E\u0433\u043E \u0433\u0430\u043C\u0430\u043D\u0446\u044F (EIP-3326)",
    "approval.kind.addChain": "\u0445\u043E\u0447\u0435 \u0434\u043E\u0434\u0430\u0442\u0438 \u0432\u043B\u0430\u0441\u043D\u0443 \u043C\u0435\u0440\u0435\u0436\u0443 EVM",
    // ---- onboarding + import
    "onboarding.intro": "\u0421\u0442\u0432\u043E\u0440\u0456\u0442\u044C \u043D\u043E\u0432\u0438\u0439 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C \u0430\u0431\u043E \u0432\u0456\u0434\u043D\u043E\u0432\u0456\u0442\u044C \u043D\u0430\u044F\u0432\u043D\u0438\u0439.",
    "onboarding.create": "\u0421\u0442\u0432\u043E\u0440\u0438\u0442\u0438 \u043D\u043E\u0432\u0438\u0439 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "onboarding.import": "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u043D\u0430\u044F\u0432\u043D\u0443 \u0444\u0440\u0430\u0437\u0443",
    "onboarding.advancedPassphrase": "\u0414\u043E\u0434\u0430\u0442\u043A\u043E\u0432\u043E: \u0434\u043E\u0434\u0430\u0439\u0442\u0435 \u043F\u0430\u0440\u043E\u043B\u044C\u043D\u0443 \u0444\u0440\u0430\u0437\u0443 (25-\u0442\u0435 \u0441\u043B\u043E\u0432\u043E)",
    "onboarding.startingEngine": "\u0417\u0430\u043F\u0443\u0441\u043A \u043A\u043B\u044E\u0447\u043E\u0432\u043E\u0433\u043E \u0440\u0443\u0448\u0456\u044F\u2026",
    "onboarding.showWords.title": "\u0412\u0430\u0448\u0430 \u0444\u0440\u0430\u0437\u0430 \u0432\u0456\u0434\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044F",
    "onboarding.showWords.warn": "\u0417\u0430\u043F\u0438\u0448\u0456\u0442\u044C \u0446\u0456 {count} \u0441\u043B\u0456\u0432 \u043D\u0430 \u043F\u0430\u043F\u0435\u0440\u0456, \u043F\u043E \u043F\u043E\u0440\u044F\u0434\u043A\u0443. \u0412\u043E\u043D\u0438 \u0404 \u0433\u0430\u043C\u0430\u043D\u0446\u0435\u043C \u2014 \u0445\u0442\u043E \u0457\u0445 \u043C\u0430\u0454, \u043C\u0430\u0454 \u0432\u0441\u0435, \u0456 \u043D\u0456\u0445\u0442\u043E (\u0432\u043A\u043B\u044E\u0447\u043D\u043E \u0437 \u043D\u0430\u043C\u0438) \u043D\u0435 \u043C\u043E\u0436\u0435 \u0432\u0456\u0434\u043D\u043E\u0432\u0438\u0442\u0438 \u0457\u0445 \u0437\u0430 \u0432\u0430\u0441.",
    "onboarding.showWords.done": "\u042F \u0457\u0445 \u0437\u0430\u043F\u0438\u0441\u0430\u0432",
    "onboarding.verify.title": "\u0414\u043E\u0432\u0435\u0434\u0456\u0442\u044C \u0446\u0435",
    "onboarding.verify.intro": "\u0412\u0432\u0435\u0434\u0456\u0442\u044C \u043F\u043E\u0442\u0440\u0456\u0431\u043D\u0456 \u0441\u043B\u043E\u0432\u0430 \u0437\u0456 \u0441\u0432\u043E\u0433\u043E \u043F\u0438\u0441\u044C\u043C\u043E\u0432\u043E\u0433\u043E \u0431\u0435\u043A\u0430\u043F\u0443 \u2014 \u043D\u0435 \u0437 \u043F\u0430\u043C'\u044F\u0442\u0456.",
    "onboarding.verify.wordPlaceholder": "\u0421\u043B\u043E\u0432\u043E \u2116{index}",
    "onboarding.verify.showAgain": "\u041F\u043E\u043A\u0430\u0437\u0430\u0442\u0438 \u0441\u043B\u043E\u0432\u0430 \u0437\u043D\u043E\u0432\u0443",
    "onboarding.verify.check": "\u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0438\u0442\u0438",
    "onboarding.verify.mismatch": "\u041E\u0434\u043D\u0435 \u0430\u0431\u043E \u043A\u0456\u043B\u044C\u043A\u0430 \u0441\u043B\u0456\u0432 \u043D\u0435 \u0437\u0431\u0456\u0433\u0430\u044E\u0442\u044C\u0441\u044F. \u041F\u0435\u0440\u0435\u0432\u0456\u0440\u0442\u0435 \u043F\u0430\u043F\u0435\u0440\u043E\u0432\u0438\u0439 \u0431\u0435\u043A\u0430\u043F.",
    "onboarding.import.title": "\u0406\u043C\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "onboarding.import.placeholder": "\u0412\u0430\u0448\u0430 \u0444\u0440\u0430\u0437\u0430 \u0437 12/24 \u0441\u043B\u0456\u0432",
    "onboarding.import.continue": "\u041F\u0440\u043E\u0434\u043E\u0432\u0436\u0438\u0442\u0438",
    "onboarding.setPassword.title": "\u0423\u0441\u0442\u0430\u043D\u043E\u0432\u0456\u0442\u044C \u043F\u0430\u0440\u043E\u043B\u044C",
    "onboarding.setPassword.save": "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C",
    "onboarding.setPassword.encrypting": "\u0428\u0438\u0444\u0440\u0443\u0432\u0430\u043D\u043D\u044F\u2026",
    "onboarding.setPassword.deriving": "\u0412\u0438\u0432\u0435\u0434\u0435\u043D\u043D\u044F \u0430\u0434\u0440\u0435\u0441\u2026",
    "onboarding.setPassword.mismatch": "\u041F\u0430\u0440\u043E\u043B\u044C\u043D\u0456 \u0444\u0440\u0430\u0437\u0438 \u043D\u0435 \u0437\u0431\u0456\u0433\u0430\u044E\u0442\u044C\u0441\u044F.",
    // ---- send / confirm
    "send.title": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "send.intro": "\u041D\u0430\u0434\u0456\u0448\u043B\u0456\u0442\u044C \u043D\u0430 \u0456\u043D\u0448\u0438\u0439 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C. \u0423\u0437\u0433\u043E\u0434\u044C\u0442\u0435 \u043C\u0435\u0440\u0435\u0436\u0443 \u0437 \u043E\u0434\u0435\u0440\u0436\u0443\u0432\u0430\u0447\u0435\u043C.",
    "send.network": "\u041C\u0435\u0440\u0435\u0436\u0430",
    "send.recipient": "\u0410\u0434\u0440\u0435\u0441\u0430 \u043E\u0434\u0435\u0440\u0436\u0443\u0432\u0430\u0447\u0430",
    "send.recipientPlaceholder": "\u0412\u0441\u0442\u0430\u0432\u0442\u0435 \u0430\u0434\u0440\u0435\u0441\u0443 \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "send.amountPlaceholder": "\u0421\u0443\u043C\u0430",
    "send.memoPlaceholder": "Memo (\u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0438 XRP \u2014 \u0432\u0441\u0442\u0430\u0432\u0442\u0435 \u0437 \u043C\u043E\u0441\u0442\u0443)",
    "send.back": "\u041D\u0430\u0437\u0430\u0434",
    "send.reviewAndSend": "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0439 \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438",
    "send.belowBaseFee": "\u0426\u044F \u043A\u043E\u043C\u0456\u0441\u0456\u044F \u043D\u0438\u0436\u0447\u0430 \u0437\u0430 \u043F\u043E\u0442\u043E\u0447\u043D\u0443 \u0431\u0430\u0437\u043E\u0432\u0443 \u2014 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u044E \u043D\u0456\u043A\u043E\u043B\u0438 \u043D\u0435 \u0431\u0443\u0434\u0435 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u043E. \u0417\u0431\u0456\u043B\u044C\u0448\u0442\u0435 \u0457\u0457 \u043F\u0435\u0440\u0435\u0434 \u043D\u0430\u0434\u0441\u0438\u043B\u0430\u043D\u043D\u044F\u043C.",
    "send.feeConfirm": "{message}\n\n\u0423\u0441\u0435 \u043E\u0434\u043D\u043E \u043D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438?",
    "send.confirm": "\u041D\u0430\u0434\u0456\u0441\u043B\u0430\u0442\u0438 {amount} \u043D\u0430\n{recipient}\n\n\u0447\u0435\u0440\u0435\u0437 {network}?\n\n\u0426\u0435 \u043D\u0435 \u043C\u043E\u0436\u043D\u0430 \u0441\u043A\u0430\u0441\u0443\u0432\u0430\u0442\u0438.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F MEMO \u041D\u0415 \u0434\u043E\u0434\u0430\u043D\u043E. \u042F\u043A\u0449\u043E \u0446\u044C\u043E\u043C\u0443 \u043F\u0440\u0438\u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044E \u043F\u043E\u0442\u0440\u0456\u0431\u0435\u043D memo (\u043C\u0456\u0441\u0442, \u0431\u0456\u0440\u0436\u0430 \u0430\u0431\u043E \u0430\u0434\u0440\u0435\u0441\u0430 \u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0443), \u043A\u043E\u0448\u0442\u0438 \u043C\u043E\u0436\u0443\u0442\u044C \u0431\u0443\u0442\u0438 \u041D\u0415\u0412\u0406\u0414\u041D\u041E\u0412\u041D\u0418\u041C\u0418 \u0431\u0435\u0437 \u043D\u044C\u043E\u0433\u043E.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u041C\u0456\u043D\u0456\u043C\u0443\u043C THORChain \u0434\u043B\u044F {network} \u2014 {minimum} \u2014 \u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0438 \u0447\u0435\u0440\u0435\u0437 \u043C\u0456\u0441\u0442 \u043D\u0438\u0436\u0447\u0435 \u0446\u044C\u043E\u0433\u043E \u043F\u043E\u0432\u0435\u0440\u0442\u0430\u044E\u0442\u044C\u0441\u044F, \u0430 \u043D\u0435 \u043E\u0431\u043C\u0456\u043D\u044E\u044E\u0442\u044C\u0441\u044F.",
    // ---- settings hub
    "settings.title": "\u041D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F",
    "settings.intro": "\u0417\u0440\u043E\u0431\u0456\u0442\u044C \u0446\u0435\u0439 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C \u0441\u0432\u043E\u0457\u043C.",
    "settings.section.experience": "\u0412\u0430\u0448 \u0434\u043E\u0441\u0432\u0456\u0434",
    "settings.section.security": "\u0411\u0435\u0437\u043F\u0435\u043A\u0430 \u0442\u0430 \u043F\u0440\u0438\u0432\u0430\u0442\u043D\u0456\u0441\u0442\u044C",
    "settings.section.networks": "\u041C\u0435\u0440\u0435\u0436\u0456 \u0442\u0430 \u0437'\u0454\u0434\u043D\u0430\u043D\u043D\u044F",
    "settings.section.about": "\u041F\u0440\u043E Starport",
    "settings.display.row": "\u041C\u043E\u0432\u0430 \u0442\u0430 \u0432\u0430\u043B\u044E\u0442\u0430",
    "settings.display.detail": "\u041F\u0430\u0440\u0430\u043C\u0435\u0442\u0440\u0438 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F",
    "settings.lock.row": "\u0410\u0432\u0442\u043E\u0431\u043B\u043E\u043A\u0443\u0432\u0430\u043D\u043D\u044F",
    "settings.password.row": "\u0417\u043C\u0456\u043D\u0438\u0442\u0438 \u043F\u0430\u0440\u043E\u043B\u044C",
    "settings.password.detail": "\u0417\u0430\u0445\u0438\u0441\u0442\u0456\u0442\u044C \u0446\u0435\u0439 \u043F\u0440\u0438\u0441\u0442\u0440\u0456\u0439",
    "settings.sites.row": "\u041F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u0456 \u0441\u0430\u0439\u0442\u0438",
    "settings.sites.detail": "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u0430\u0431\u043E \u0432\u0456\u0434'\u0454\u0434\u043D\u0430\u0442\u0438 \u0437\u0430\u0441\u0442\u043E\u0441\u0443\u043D\u043A\u0438",
    "settings.recovery.group": "\u0412\u0456\u0434\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044F \u0442\u0430 \u0440\u043E\u0437\u0448\u0438\u0440\u0435\u043D\u0430 \u0431\u0435\u0437\u043F\u0435\u043A\u0430",
    "settings.seed.row": "\u0424\u0440\u0430\u0437\u0430 \u0432\u0456\u0434\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044F",
    "settings.seed.detail": "\u041F\u0435\u0440\u0435\u0433\u043B\u044F\u043D\u0443\u0442\u0438 \u043F\u0456\u0441\u043B\u044F \u0432\u0432\u0435\u0434\u0435\u043D\u043D\u044F \u043F\u0430\u0440\u043E\u043B\u044F",
    "settings.keys.row": "\u041F\u0440\u0438\u0432\u0430\u0442\u043D\u0456 \u043A\u043B\u044E\u0447\u0456",
    "settings.keys.detail": "\u0415\u043A\u0441\u043F\u043E\u0440\u0442\u0443\u0432\u0430\u0442\u0438 \u043A\u043B\u044E\u0447 \u0434\u043B\u044F \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u043E\u0457 \u043C\u0435\u0440\u0435\u0436\u0456",
    "settings.passphrase.row": "\u0414\u043E\u0434\u0430\u0442\u043A\u043E\u0432\u0430 \u043F\u0430\u0440\u043E\u043B\u044C\u043D\u0430 \u0444\u0440\u0430\u0437\u0430",
    "settings.customNetworks.row": "\u041C\u0435\u0440\u0435\u0436\u0456 \u0434\u043B\u044F \u0432\u0435\u0431\u0441\u0430\u0439\u0442\u0456\u0432",
    "settings.customNetworks.detail": "\u0414\u043E\u0434\u0430\u0432\u0430\u0439\u0442\u0435 \u043C\u0435\u0440\u0435\u0436\u0456 \u0442\u0430 \u0432\u0438\u0431\u0438\u0440\u0430\u0439\u0442\u0435 RPC",
    "settings.rpc.row": "\u0412\u043B\u0430\u0441\u043D\u0438\u0439 RPC",
    "settings.rpc.detail": "\u0412\u0438\u043A\u043E\u0440\u0438\u0441\u0442\u043E\u0432\u0443\u0439\u0442\u0435 \u0431\u0430\u0436\u0430\u043D\u0456 \u043C\u0435\u0440\u0435\u0436\u0435\u0432\u0456 \u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440\u0438",
    "settings.api.row": "\u041A\u043B\u044E\u0447\u0456 API",
    "settings.api.detail": "\u041A\u0435\u0440\u0443\u0439\u0442\u0435 \u043D\u0435\u043E\u0431\u043E\u0432'\u044F\u0437\u043A\u043E\u0432\u0438\u043C \u0434\u043E\u0441\u0442\u0443\u043F\u043E\u043C \u043F\u0440\u043E\u0432\u0430\u0439\u0434\u0435\u0440\u0456\u0432",
    "settings.devnets.row": "\u041C\u0435\u0440\u0435\u0436\u0456 \u0440\u043E\u0437\u0440\u043E\u0431\u043D\u0438\u043A\u0430",
    "settings.devnets.detail": "\u0414\u043E\u0432\u0456\u0434\u043D\u0438\u043A\u0438 \u0437 devnet \u0456 testnet",
    "settings.network.group": "\u041C\u0435\u0440\u0435\u0436\u0430 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044F \u0437\u0430\u0441\u0442\u043E\u0441\u0443\u043D\u043A\u0456\u0432",
    "settings.network.row": "\u0417\u0430\u0441\u0442\u043E\u0441\u0443\u043D\u043A\u0438, \u0441\u0443\u043C\u0456\u0441\u043D\u0456 \u0437 Solana",
    "settings.xdex.row": "\u0421\u0443\u043C\u0456\u0441\u043D\u0456\u0441\u0442\u044C \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044F XDEX",
    "settings.xdex.detail": "\u0412\u0438\u043C\u043A\u043D\u0435\u043D\u043E \u0437\u0430 \u0437\u0430\u043C\u043E\u0432\u0447\u0443\u0432\u0430\u043D\u043D\u044F\u043C \xB7 \u043F\u0456\u0434\u043A\u043B\u044E\u0447\u0435\u043D\u043D\u044F \u0447\u0435\u0440\u0435\u0437 Backpack",
    "settings.about.publisher": "Starport \u043F\u0443\u0431\u043B\u0456\u043A\u0443\u0454\u0442\u044C\u0441\u044F Starport LLC.",
    "settings.website.row": "\u0412\u0435\u0431\u0441\u0430\u0439\u0442 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u0443",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u041E\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044F \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "settings.updates.detail": "\u0412\u0435\u0440\u0441\u0456\u044F, \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u0456 \u043E\u043D\u043E\u0432\u043B\u0435\u043D\u043D\u044F \u0442\u0430 \u0441\u0442\u0430\u043D \u043E\u043D\u043E\u0432\u043B\u0435\u043D\u044C",
    "settings.help.row": "\u0414\u043E\u0432\u0456\u0434\u043A\u0430 \u0442\u0430 \u043F\u0456\u0434\u0442\u0440\u0438\u043C\u043A\u0430",
    "settings.help.detail": "\u041D\u0430\u0434\u0441\u0438\u043B\u0430\u043D\u043D\u044F, \u043E\u0442\u0440\u0438\u043C\u0430\u043D\u043D\u044F, \u043E\u0431\u043C\u0456\u043D\u0438 \u0442\u0430 \u0431\u0435\u043A\u0430\u043F\u0438",
    "settings.privacy.row": "\u041F\u043E\u0432\u0456\u0434\u043E\u043C\u043B\u0435\u043D\u043D\u044F \u043F\u0440\u043E \u043F\u0440\u0438\u0432\u0430\u0442\u043D\u0456\u0441\u0442\u044C",
    "settings.privacy.detail": "\u042F\u043A \u043E\u0431\u0440\u043E\u0431\u043B\u044F\u044E\u0442\u044C\u0441\u044F \u0434\u0430\u043D\u0456 \u0433\u0430\u043C\u0430\u043D\u0446\u044F",
    "settings.terms.row": "\u0423\u043C\u043E\u0432\u0438 \u0442\u0430 \u043A\u043E\u0440\u0438\u0441\u0442\u0443\u0432\u0430\u0446\u044C\u043A\u0430 \u0443\u0433\u043E\u0434\u0430",
    "settings.terms.detail": "\u0427\u0438\u043D\u043D\u0456 \u0437 2 \u0436\u043E\u0432\u0442\u043D\u044F 2026 \u0440\u043E\u043A\u0443",
    "settings.back": "\u041D\u0430\u0437\u0430\u0434",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u041C\u043E\u0432\u0430 \u0442\u0430 \u0432\u0430\u043B\u044E\u0442\u0430",
    "display.intro": "\u0412\u0438\u0431\u0435\u0440\u0456\u0442\u044C, \u044F\u043A \u0447\u0438\u0442\u0430\u0454\u0442\u044C\u0441\u044F \u0432\u0430\u0448 \u0433\u0430\u043C\u0430\u043D\u0435\u0446\u044C. \u0426\u0456 \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F \u043D\u0435 \u0437\u043C\u0456\u043D\u044E\u044E\u0442\u044C \u0432\u0430\u0448\u0456 \u0430\u043A\u0442\u0438\u0432\u0438 \u0447\u0438 \u0441\u0443\u043C\u0438 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0456\u0439.",
    "display.languageLabel": "\u041C\u043E\u0432\u0430 \u0442\u0430 \u0440\u0435\u0433\u0456\u043E\u043D",
    "display.previewNote": "\u041F\u0435\u0440\u0435\u043A\u043B\u0430\u0434 \u0456\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0443 \u0442\u0440\u0438\u0432\u0430\u0454. \u0411\u0443\u0434\u044C-\u044F\u043A\u0438\u0439 \u0442\u0435\u043A\u0441\u0442 \u0431\u0435\u0437 \u043F\u0435\u0440\u0435\u043A\u043B\u0430\u0434\u0443 \u043F\u043E\u043A\u0430\u0437\u0443\u0454\u0442\u044C\u0441\u044F \u0430\u043D\u0433\u043B\u0456\u0439\u0441\u044C\u043A\u043E\u044E.",
    "display.currencyLabel": "\u0412\u0430\u043B\u044E\u0442\u0430 \u0432\u0456\u0434\u043E\u0431\u0440\u0430\u0436\u0435\u043D\u043D\u044F \u043F\u043E\u0440\u0442\u0444\u0435\u043B\u044F",
    "display.currencyNote": "\u0412\u0430\u0440\u0442\u043E\u0441\u0442\u0456 \u043F\u043E\u0440\u0442\u0444\u0435\u043B\u044F \u0454 \u043E\u0446\u0456\u043D\u043A\u0430\u043C\u0438. \u041A\u043E\u0442\u0438\u0440\u0443\u0432\u0430\u043D\u043D\u044F \u0442\u0430 \u043B\u0456\u043C\u0456\u0442\u0438 \u043A\u043E\u043C\u0456\u0441\u0456\u0439 \u0437\u0431\u0435\u0440\u0456\u0433\u0430\u044E\u0442\u044C \u044F\u0432\u043D\u043E \u0437\u0430\u0437\u043D\u0430\u0447\u0435\u043D\u0443 \u0432\u0430\u043B\u044E\u0442\u0443. \u041A\u0443\u0440\u0441\u0438 \u043A\u043E\u043D\u0432\u0435\u0440\u0442\u0430\u0446\u0456\u0457 \u043D\u0430\u0434\u0445\u043E\u0434\u044F\u0442\u044C \u0432\u0456\u0434 CoinGecko; \u044F\u043A\u0449\u043E \u043D\u0435\u0434\u043E\u0441\u0442\u0443\u043F\u043D\u0456, \u0437\u043D\u0430\u0447\u0435\u043D\u043D\u044F \u043F\u043E\u0437\u043D\u0430\u0447\u0430\u044E\u0442\u044C\u0441\u044F \u044F\u043A USD.",
    "display.save": "\u0417\u0431\u0435\u0440\u0435\u0433\u0442\u0438 \u043D\u0430\u043B\u0430\u0448\u0442\u0443\u0432\u0430\u043D\u043D\u044F"
  };

  // src/locales/sv.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var sv = {
    // ---- shared
    "common.back": "Tillbaka",
    "common.saved": "Inst\xE4llningar sparade",
    "common.saveFailed": "Kunde inte spara. F\xF6rs\xF6k igen.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 pl\xE5nboksgodk\xE4nnande",
    "approval.account": "konto",
    "approval.chain": "n\xE4tverk",
    "approval.undecodedTitle": "Inte avkodat av pl\xE5nboken \u2014 granska noggrant:",
    "approval.payloadSummary": "R\xE5 f\xF6rfr\xE5gningsnyttolast",
    "approval.payloadLabel": "nyttolast",
    "approval.reject": "Avvisa",
    "approval.approve": "Godk\xE4nn",
    "approval.kind.connect": "vill ansluta till din pl\xE5nbok",
    "approval.kind.signMessage": "vill att du signerar ett meddelande",
    "approval.kind.signTransaction": "vill att du godk\xE4nner en transaktion",
    "approval.kind.switchChain": "vill byta din pl\xE5nboks n\xE4tverk (EIP-3326)",
    "approval.kind.addChain": "vill l\xE4gga till ett anpassat EVM-n\xE4tverk",
    // ---- onboarding + import
    "onboarding.intro": "Skapa en ny pl\xE5nbok eller \xE5terst\xE4ll en befintlig.",
    "onboarding.create": "Skapa ny pl\xE5nbok",
    "onboarding.import": "Importera befintlig fras",
    "onboarding.advancedPassphrase": "Avancerat: l\xE4gg till en l\xF6senfras (25:e ordet)",
    "onboarding.startingEngine": "Startar nyckelmotorn\u2026",
    "onboarding.showWords.title": "Din \xE5terst\xE4llningsfras",
    "onboarding.showWords.warn": "Skriv ner dessa {count} ord p\xE5 papper, i ordning. De \xC4R pl\xE5nboken \u2014 den som har dem har allt, och ingen (inte ens vi) kan \xE5terst\xE4lla dem \xE5t dig.",
    "onboarding.showWords.done": "Jag har skrivit ner dem",
    "onboarding.verify.title": "Bevisa det",
    "onboarding.verify.intro": "Ange de beg\xE4rda orden fr\xE5n din skriftliga backup \u2014 inte fr\xE5n minnet.",
    "onboarding.verify.wordPlaceholder": "Ord #{index}",
    "onboarding.verify.showAgain": "Visa orden igen",
    "onboarding.verify.check": "Verifiera",
    "onboarding.verify.mismatch": "Ett eller flera ord st\xE4mmer inte. Kontrollera din pappersbackup.",
    "onboarding.import.title": "Importera pl\xE5nbok",
    "onboarding.import.placeholder": "Din fras med 12/24 ord",
    "onboarding.import.continue": "Forts\xE4tt",
    "onboarding.setPassword.title": "Ange ett l\xF6senord",
    "onboarding.setPassword.save": "Spara pl\xE5nbok",
    "onboarding.setPassword.encrypting": "Krypterar\u2026",
    "onboarding.setPassword.deriving": "H\xE4rleder adresser\u2026",
    "onboarding.setPassword.mismatch": "L\xF6senfraserna st\xE4mmer inte.",
    // ---- send / confirm
    "send.title": "Skicka",
    "send.intro": "Skicka till en annan pl\xE5nbok. Matcha n\xE4tverket med mottagaren.",
    "send.network": "N\xE4tverk",
    "send.recipient": "Mottagaradress",
    "send.recipientPlaceholder": "Klistra in pl\xE5nboksadress",
    "send.amountPlaceholder": "Belopp",
    "send.memoPlaceholder": "Memo (XRP-ins\xE4ttningar \u2014 klistra in fr\xE5n bryggan)",
    "send.back": "Tillbaka",
    "send.reviewAndSend": "Granska och skicka",
    "send.belowBaseFee": "Den avgiften ligger under den aktuella basavgiften \u2014 transaktionen skulle aldrig inkluderas. H\xF6j den innan du skickar.",
    "send.feeConfirm": "{message}\n\nSkicka \xE4nd\xE5?",
    "send.confirm": "Skicka {amount} till\n{recipient}\n\nvia {network}?\n\nDetta kan inte \xE5ngras.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F INGET MEMO bifogat. Om denna destination kr\xE4ver en memo (brygga, b\xF6rs eller ins\xE4ttningsadress) kan medlen vara O\xC5TERKALLELIGA utan den.",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain-minimum f\xF6r {network} \xE4r {minimum} \u2014 bryggins\xE4ttningar under det \xE5terbetalas, inte v\xE4xlas.",
    // ---- settings hub
    "settings.title": "Inst\xE4llningar",
    "settings.intro": "G\xF6r denna pl\xE5nbok till din.",
    "settings.section.experience": "Din upplevelse",
    "settings.section.security": "S\xE4kerhet och integritet",
    "settings.section.networks": "N\xE4tverk och anslutningar",
    "settings.section.about": "Om Starport",
    "settings.display.row": "Spr\xE5k och valuta",
    "settings.display.detail": "Visningsinst\xE4llningar",
    "settings.lock.row": "Automatisk l\xE5sning",
    "settings.password.row": "Byt l\xF6senord",
    "settings.password.detail": "Skydda denna enhet",
    "settings.sites.row": "Anslutna webbplatser",
    "settings.sites.detail": "Granska eller koppla fr\xE5n appar",
    "settings.recovery.group": "\xC5terst\xE4llning och avancerad s\xE4kerhet",
    "settings.seed.row": "\xC5terst\xE4llningsfras",
    "settings.seed.detail": "Visa efter att du angett ditt l\xF6senord",
    "settings.keys.row": "Privata nycklar",
    "settings.keys.detail": "Exportera en nyckel f\xF6r ett specifikt n\xE4tverk",
    "settings.passphrase.row": "Extra l\xF6senfras",
    "settings.customNetworks.row": "N\xE4tverk f\xF6r webbplatser",
    "settings.customNetworks.detail": "L\xE4gg till n\xE4tverk och v\xE4lj RPC:er",
    "settings.rpc.row": "Anpassad RPC",
    "settings.rpc.detail": "Anv\xE4nd dina f\xF6redragna n\xE4tverksleverant\xF6rer",
    "settings.api.row": "API-nycklar",
    "settings.api.detail": "Hantera valfri leverant\xF6rs\xE5tkomst",
    "settings.devnets.row": "Utvecklarn\xE4tverk",
    "settings.devnets.detail": "Referensguider f\xF6r devnet och testnet",
    "settings.network.group": "Appanslutningsn\xE4tverk",
    "settings.network.row": "Solana-kompatibla appar",
    "settings.xdex.row": "XDEX-anslutningskompatibilitet",
    "settings.xdex.detail": "Av som standard \xB7 anslut via Backpack",
    "settings.about.publisher": "Starport ges ut av Starport LLC.",
    "settings.website.row": "Produktwebbplats",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Pl\xE5nboksuppdateringar",
    "settings.updates.detail": "Version, automatiska uppdateringar och uppdateringsstatus",
    "settings.help.row": "Hj\xE4lp och support",
    "settings.help.detail": "Skicka, ta emot, byten och s\xE4kerhetskopior",
    "settings.privacy.row": "Integritetsmeddelande",
    "settings.privacy.detail": "Hur pl\xE5nboksdata hanteras",
    "settings.terms.row": "Villkor och anv\xE4ndaravtal",
    "settings.terms.detail": "G\xE4ller fr\xE5n 2 oktober 2026",
    "settings.back": "Tillbaka",
    // ---- Language & currency (display preferences) screen
    "display.title": "Spr\xE5k och valuta",
    "display.intro": "V\xE4lj hur din pl\xE5nbok visas. Dessa inst\xE4llningar \xE4ndrar inte dina tillg\xE5ngar eller transaktionsbelopp.",
    "display.languageLabel": "Spr\xE5k och region",
    "display.previewNote": "Gr\xE4nssnitts\xF6vers\xE4ttningen p\xE5g\xE5r. Text utan \xF6vers\xE4ttning visas p\xE5 engelska.",
    "display.currencyLabel": "Visningsvaluta f\xF6r portf\xF6lj",
    "display.currencyNote": "Portf\xF6ljv\xE4rden \xE4r uppskattningar. Kurser och avgiftsgr\xE4nser beh\xE5ller sin uttryckligen angivna valuta. Omr\xE4kningskurser kommer fr\xE5n CoinGecko; om de inte \xE4r tillg\xE4ngliga m\xE4rks v\xE4rdena som USD.",
    "display.save": "Spara inst\xE4llningar"
  };

  // src/locales/no.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var no = {
    // ---- shared
    "common.back": "Tilbake",
    "common.saved": "Innstillinger lagret",
    "common.saveFailed": "Kunne ikke lagre. Pr\xF8v igjen.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 lommebokgodkjenning",
    "approval.account": "konto",
    "approval.chain": "nettverk",
    "approval.undecodedTitle": "Ikke dekodet av lommeboken \u2014 unders\xF8k n\xF8ye:",
    "approval.payloadSummary": "R\xE5 foresp\xF8rselspayload",
    "approval.payloadLabel": "payload",
    "approval.reject": "Avvis",
    "approval.approve": "Godkjenn",
    "approval.kind.connect": "vil koble til lommeboken din",
    "approval.kind.signMessage": "vil at du signerer en melding",
    "approval.kind.signTransaction": "vil at du godkjenner en transaksjon",
    "approval.kind.switchChain": "vil bytte lommebokens nettverk (EIP-3326)",
    "approval.kind.addChain": "vil legge til et tilpasset EVM-nettverk",
    // ---- onboarding + import
    "onboarding.intro": "Opprett en ny lommebok eller gjenopprett en eksisterende.",
    "onboarding.create": "Opprett ny lommebok",
    "onboarding.import": "Importer eksisterende frase",
    "onboarding.advancedPassphrase": "Avansert: legg til en passfrase (25. ord)",
    "onboarding.startingEngine": "Starter n\xF8kkelmotoren\u2026",
    "onboarding.showWords.title": "Gjenopprettingsfrasen din",
    "onboarding.showWords.warn": "Skriv disse {count} ordene p\xE5 papir, i rekkef\xF8lge. De ER lommeboken \u2014 den som har dem har alt, og ingen (heller ikke vi) kan gjenopprette dem for deg.",
    "onboarding.showWords.done": "Jeg har skrevet dem ned",
    "onboarding.verify.title": "Bevis det",
    "onboarding.verify.intro": "Skriv inn de forespurte ordene fra den skriftlige sikkerhetskopien din \u2014 ikke fra minnet.",
    "onboarding.verify.wordPlaceholder": "Ord #{index}",
    "onboarding.verify.showAgain": "Vis ordene igjen",
    "onboarding.verify.check": "Bekreft",
    "onboarding.verify.mismatch": "Ett eller flere ord stemmer ikke. Sjekk papirsikkerhetskopien.",
    "onboarding.import.title": "Importer lommebok",
    "onboarding.import.placeholder": "Frasen din med 12/24 ord",
    "onboarding.import.continue": "Fortsett",
    "onboarding.setPassword.title": "Angi et passord",
    "onboarding.setPassword.save": "Lagre lommebok",
    "onboarding.setPassword.encrypting": "Krypterer\u2026",
    "onboarding.setPassword.deriving": "Utleder adresser\u2026",
    "onboarding.setPassword.mismatch": "Passfrasene stemmer ikke.",
    // ---- send / confirm
    "send.title": "Send",
    "send.intro": "Send til en annen lommebok. Match nettverket med mottakeren.",
    "send.network": "Nettverk",
    "send.recipient": "Mottakeradresse",
    "send.recipientPlaceholder": "Lim inn lommebokadresse",
    "send.amountPlaceholder": "Bel\xF8p",
    "send.memoPlaceholder": "Memo (XRP-innskudd \u2014 lim inn fra broen)",
    "send.back": "Tilbake",
    "send.reviewAndSend": "Se gjennom og send",
    "send.belowBaseFee": "Den avgiften er under gjeldende grunnavgift \u2014 transaksjonen vil aldri bli inkludert. \xD8k den f\xF8r du sender.",
    "send.feeConfirm": "{message}\n\nSend likevel?",
    "send.confirm": "Send {amount} til\n{recipient}\n\nvia {network}?\n\nDette kan ikke angres.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F INGEN MEMO vedlagt. Hvis denne destinasjonen krever en memo (bro, b\xF8rs eller innskuddsadresse), kan midlene v\xE6re UGJENOPPRETTBARE uten den.",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain-minimum for {network} er {minimum} \u2014 broinnskudd under det refunderes, ikke byttes.",
    // ---- settings hub
    "settings.title": "Innstillinger",
    "settings.intro": "Gj\xF8r denne lommeboken til din.",
    "settings.section.experience": "Din opplevelse",
    "settings.section.security": "Sikkerhet og personvern",
    "settings.section.networks": "Nettverk og tilkoblinger",
    "settings.section.about": "Om Starport",
    "settings.display.row": "Spr\xE5k og valuta",
    "settings.display.detail": "Visningsinnstillinger",
    "settings.lock.row": "Automatisk l\xE5s",
    "settings.password.row": "Endre passord",
    "settings.password.detail": "Beskytt denne enheten",
    "settings.sites.row": "Tilkoblede nettsteder",
    "settings.sites.detail": "Se gjennom eller koble fra apper",
    "settings.recovery.group": "Gjenoppretting og avansert sikkerhet",
    "settings.seed.row": "Gjenopprettingsfrase",
    "settings.seed.detail": "Vis etter at du har angitt passordet",
    "settings.keys.row": "Private n\xF8kler",
    "settings.keys.detail": "Eksporter en n\xF8kkel for et bestemt nettverk",
    "settings.passphrase.row": "Ekstra passfrase",
    "settings.customNetworks.row": "Nettverk for nettsteder",
    "settings.customNetworks.detail": "Legg til nettverk og velg RPC-er",
    "settings.rpc.row": "Tilpasset RPC",
    "settings.rpc.detail": "Bruk dine foretrukne nettverksleverand\xF8rer",
    "settings.api.row": "API-n\xF8kler",
    "settings.api.detail": "Administrer valgfri leverand\xF8rtilgang",
    "settings.devnets.row": "Utviklernettverk",
    "settings.devnets.detail": "Referanseguider for devnet og testnet",
    "settings.network.group": "App-tilkoblingsnettverk",
    "settings.network.row": "Solana-kompatible apper",
    "settings.xdex.row": "XDEX-tilkoblingskompatibilitet",
    "settings.xdex.detail": "Av som standard \xB7 koble til via Backpack",
    "settings.about.publisher": "Starport utgis av Starport LLC.",
    "settings.website.row": "Produktnettsted",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Lommebokoppdateringer",
    "settings.updates.detail": "Versjon, automatiske oppdateringer og oppdateringsstatus",
    "settings.help.row": "Hjelp og st\xF8tte",
    "settings.help.detail": "Sende, motta, bytter og sikkerhetskopier",
    "settings.privacy.row": "Personvernerkl\xE6ring",
    "settings.privacy.detail": "Hvordan lommebokdata h\xE5ndteres",
    "settings.terms.row": "Vilk\xE5r og brukeravtale",
    "settings.terms.detail": "Gyldig fra 2. oktober 2026",
    "settings.back": "Tilbake",
    // ---- Language & currency (display preferences) screen
    "display.title": "Spr\xE5k og valuta",
    "display.intro": "Velg hvordan lommeboken vises. Disse innstillingene endrer ikke eiendelene eller transaksjonsbel\xF8pene dine.",
    "display.languageLabel": "Spr\xE5k og region",
    "display.previewNote": "Grensesnittoversettelsen p\xE5g\xE5r. Tekst uten oversettelse vises p\xE5 engelsk.",
    "display.currencyLabel": "Visningsvaluta for portef\xF8lje",
    "display.currencyNote": "Portef\xF8ljeverdier er estimater. Kurser og avgiftsgrenser beholder sin eksplisitt oppgitte valuta. Konverteringskurser kommer fra CoinGecko; hvis utilgjengelige merkes verdiene som USD.",
    "display.save": "Lagre innstillinger"
  };

  // src/locales/da.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var da = {
    // ---- shared
    "common.back": "Tilbage",
    "common.saved": "Indstillinger gemt",
    "common.saveFailed": "Kunne ikke gemme. Pr\xF8v igen.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 tegnebogsgodkendelse",
    "approval.account": "konto",
    "approval.chain": "netv\xE6rk",
    "approval.undecodedTitle": "Ikke afkodet af tegnebogen \u2014 unders\xF8g omhyggeligt:",
    "approval.payloadSummary": "R\xE5 anmodningsnyttelast",
    "approval.payloadLabel": "nyttelast",
    "approval.reject": "Afvis",
    "approval.approve": "Godkend",
    "approval.kind.connect": "vil oprette forbindelse til din tegnebog",
    "approval.kind.signMessage": "vil have dig til at underskrive en meddelelse",
    "approval.kind.signTransaction": "vil have dig til at godkende en transaktion",
    "approval.kind.switchChain": "vil skifte din tegnebogs netv\xE6rk (EIP-3326)",
    "approval.kind.addChain": "vil tilf\xF8je et brugerdefineret EVM-netv\xE6rk",
    // ---- onboarding + import
    "onboarding.intro": "Opret en ny tegnebog eller gendan en eksisterende.",
    "onboarding.create": "Opret ny tegnebog",
    "onboarding.import": "Import\xE9r eksisterende frase",
    "onboarding.advancedPassphrase": "Avanceret: tilf\xF8j en adgangss\xE6tning (25. ord)",
    "onboarding.startingEngine": "Starter n\xF8glemotoren\u2026",
    "onboarding.showWords.title": "Din gendannelsesfrase",
    "onboarding.showWords.warn": "Skriv disse {count} ord ned p\xE5 papir, i r\xE6kkef\xF8lge. De ER tegnebogen \u2014 den, der har dem, har alt, og ingen (heller ikke vi) kan gendanne dem for dig.",
    "onboarding.showWords.done": "Jeg har skrevet dem ned",
    "onboarding.verify.title": "Bevis det",
    "onboarding.verify.intro": "Indtast de \xF8nskede ord fra din skriftlige sikkerhedskopi \u2014 ikke fra hukommelsen.",
    "onboarding.verify.wordPlaceholder": "Ord #{index}",
    "onboarding.verify.showAgain": "Vis ordene igen",
    "onboarding.verify.check": "Bekr\xE6ft",
    "onboarding.verify.mismatch": "Et eller flere ord stemmer ikke. Tjek din papirsikkerhedskopi.",
    "onboarding.import.title": "Import\xE9r tegnebog",
    "onboarding.import.placeholder": "Din frase med 12/24 ord",
    "onboarding.import.continue": "Forts\xE6t",
    "onboarding.setPassword.title": "Angiv en adgangskode",
    "onboarding.setPassword.save": "Gem tegnebog",
    "onboarding.setPassword.encrypting": "Krypterer\u2026",
    "onboarding.setPassword.deriving": "Udleder adresser\u2026",
    "onboarding.setPassword.mismatch": "Adgangss\xE6tningerne stemmer ikke.",
    // ---- send / confirm
    "send.title": "Send",
    "send.intro": "Send til en anden tegnebog. S\xF8rg for, at netv\xE6rket matcher modtageren.",
    "send.network": "Netv\xE6rk",
    "send.recipient": "Modtageradresse",
    "send.recipientPlaceholder": "Inds\xE6t tegnebogsadresse",
    "send.amountPlaceholder": "Bel\xF8b",
    "send.memoPlaceholder": "Memo (XRP-indskud \u2014 inds\xE6t fra broen)",
    "send.back": "Tilbage",
    "send.reviewAndSend": "Gennemse og send",
    "send.belowBaseFee": "Det gebyr er under det aktuelle basisgebyr \u2014 transaktionen bliver aldrig inkluderet. H\xE6v det, f\xF8r du sender.",
    "send.feeConfirm": "{message}\n\nSend alligevel?",
    "send.confirm": "Send {amount} til\n{recipient}\n\nvia {network}?\n\nDette kan ikke fortrydes.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F INGEN MEMO vedh\xE6ftet. Hvis denne destination kr\xE6ver en memo (bro, b\xF8rs eller indskudsadresse), kan midlerne v\xE6re UOPRETTELIGE uden den.",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain-minimum for {network} er {minimum} \u2014 broindskud derunder refunderes, ikke ombyttes.",
    // ---- settings hub
    "settings.title": "Indstillinger",
    "settings.intro": "G\xF8r denne tegnebog til din.",
    "settings.section.experience": "Din oplevelse",
    "settings.section.security": "Sikkerhed og privatliv",
    "settings.section.networks": "Netv\xE6rk og forbindelser",
    "settings.section.about": "Om Starport",
    "settings.display.row": "Sprog og valuta",
    "settings.display.detail": "Visningsindstillinger",
    "settings.lock.row": "Auto-l\xE5s",
    "settings.password.row": "Skift adgangskode",
    "settings.password.detail": "Beskyt denne enhed",
    "settings.sites.row": "Forbundne websteder",
    "settings.sites.detail": "Gennemse eller afbryd apps",
    "settings.recovery.group": "Gendannelse og avanceret sikkerhed",
    "settings.seed.row": "Gendannelsesfrase",
    "settings.seed.detail": "Vis efter indtastning af din adgangskode",
    "settings.keys.row": "Private n\xF8gler",
    "settings.keys.detail": "Eksport\xE9r en n\xF8gle til et bestemt netv\xE6rk",
    "settings.passphrase.row": "Ekstra adgangss\xE6tning",
    "settings.customNetworks.row": "Netv\xE6rk til websteder",
    "settings.customNetworks.detail": "Tilf\xF8j netv\xE6rk og v\xE6lg RPC'er",
    "settings.rpc.row": "Brugerdefineret RPC",
    "settings.rpc.detail": "Brug dine foretrukne netv\xE6rksudbydere",
    "settings.api.row": "API-n\xF8gler",
    "settings.api.detail": "Administrer valgfri udbyderadgang",
    "settings.devnets.row": "Udviklernetv\xE6rk",
    "settings.devnets.detail": "Referenceguider til devnet og testnet",
    "settings.network.group": "App-forbindelsesnetv\xE6rk",
    "settings.network.row": "Solana-kompatible apps",
    "settings.xdex.row": "XDEX-forbindelseskompatibilitet",
    "settings.xdex.detail": "Fra som standard \xB7 opret forbindelse via Backpack",
    "settings.about.publisher": "Starport udgives af Starport LLC.",
    "settings.website.row": "Produktwebsted",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Tegnebogsopdateringer",
    "settings.updates.detail": "Version, automatiske opdateringer og opdateringsstatus",
    "settings.help.row": "Hj\xE6lp og support",
    "settings.help.detail": "Sende, modtage, swaps og sikkerhedskopier",
    "settings.privacy.row": "Privatlivsmeddelelse",
    "settings.privacy.detail": "Hvordan tegnebogsdata h\xE5ndteres",
    "settings.terms.row": "Vilk\xE5r og brugeraftale",
    "settings.terms.detail": "G\xE6ldende fra 2. oktober 2026",
    "settings.back": "Tilbage",
    // ---- Language & currency (display preferences) screen
    "display.title": "Sprog og valuta",
    "display.intro": "V\xE6lg, hvordan din tegnebog vises. Disse indstillinger \xE6ndrer ikke dine aktiver eller transaktionsbel\xF8b.",
    "display.languageLabel": "Sprog og omr\xE5de",
    "display.previewNote": "Gr\xE6nsefladeovers\xE6ttelsen er i gang. Tekst uden overs\xE6ttelse vises p\xE5 engelsk.",
    "display.currencyLabel": "Visningsvaluta for portef\xF8lje",
    "display.currencyNote": "Portef\xF8ljev\xE6rdier er sk\xF8n. Kurser og gebyrgr\xE6nser bevarer deres udtrykkeligt angivne valuta. Omregningskurser kommer fra CoinGecko; hvis de ikke er tilg\xE6ngelige, m\xE6rkes v\xE6rdier som USD.",
    "display.save": "Gem indstillinger"
  };

  // src/locales/fi.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var fi = {
    // ---- shared
    "common.back": "Takaisin",
    "common.saved": "Asetukset tallennettu",
    "common.saveFailed": "Tallennus ep\xE4onnistui. Yrit\xE4 uudelleen.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 lompakon hyv\xE4ksynt\xE4",
    "approval.account": "tili",
    "approval.chain": "verkko",
    "approval.undecodedTitle": "Lompakko ei purkanut t\xE4t\xE4 \u2014 tarkista huolellisesti:",
    "approval.payloadSummary": "Raaka pyynt\xF6data",
    "approval.payloadLabel": "data",
    "approval.reject": "Hylk\xE4\xE4",
    "approval.approve": "Hyv\xE4ksy",
    "approval.kind.connect": "haluaa yhdist\xE4\xE4 lompakkoosi",
    "approval.kind.signMessage": "haluaa sinun allekirjoittavan viestin",
    "approval.kind.signTransaction": "haluaa sinun hyv\xE4ksyv\xE4n tapahtuman",
    "approval.kind.switchChain": "haluaa vaihtaa lompakkosi verkon (EIP-3326)",
    "approval.kind.addChain": "haluaa lis\xE4t\xE4 mukautetun EVM-verkon",
    // ---- onboarding + import
    "onboarding.intro": "Luo uusi lompakko tai palauta olemassa oleva.",
    "onboarding.create": "Luo uusi lompakko",
    "onboarding.import": "Tuo olemassa oleva lause",
    "onboarding.advancedPassphrase": "Lis\xE4asetus: lis\xE4\xE4 salalause (25. sana)",
    "onboarding.startingEngine": "K\xE4ynnistet\xE4\xE4n avainmoottoria\u2026",
    "onboarding.showWords.title": "Palautuslauseesi",
    "onboarding.showWords.warn": "Kirjoita n\xE4m\xE4 {count} sanaa paperille j\xE4rjestyksess\xE4. Ne OVAT lompakko \u2014 se, jolla ne on, omistaa kaiken, eik\xE4 kukaan (edes me) voi palauttaa niit\xE4 puolestasi.",
    "onboarding.showWords.done": "Kirjoitin ne muistiin",
    "onboarding.verify.title": "Todista se",
    "onboarding.verify.intro": "Sy\xF6t\xE4 pyydetyt sanat kirjallisesta varmuuskopiostasi \u2014 \xE4l\xE4 muistista.",
    "onboarding.verify.wordPlaceholder": "Sana #{index}",
    "onboarding.verify.showAgain": "N\xE4yt\xE4 sanat uudelleen",
    "onboarding.verify.check": "Vahvista",
    "onboarding.verify.mismatch": "Yksi tai useampi sana ei t\xE4sm\xE4\xE4. Tarkista paperivarmuuskopiosi.",
    "onboarding.import.title": "Tuo lompakko",
    "onboarding.import.placeholder": "12/24 sanan lauseesi",
    "onboarding.import.continue": "Jatka",
    "onboarding.setPassword.title": "Aseta salasana",
    "onboarding.setPassword.save": "Tallenna lompakko",
    "onboarding.setPassword.encrypting": "Salataan\u2026",
    "onboarding.setPassword.deriving": "Johdetaan osoitteita\u2026",
    "onboarding.setPassword.mismatch": "Salalauseet eiv\xE4t t\xE4sm\xE4\xE4.",
    // ---- send / confirm
    "send.title": "L\xE4het\xE4",
    "send.intro": "L\xE4het\xE4 toiseen lompakkoon. Sovita verkko vastaanottajan mukaan.",
    "send.network": "Verkko",
    "send.recipient": "Vastaanottajan osoite",
    "send.recipientPlaceholder": "Liit\xE4 lompakon osoite",
    "send.amountPlaceholder": "M\xE4\xE4r\xE4",
    "send.memoPlaceholder": "Memo (XRP-talletukset \u2014 liit\xE4 sillalta)",
    "send.back": "Takaisin",
    "send.reviewAndSend": "Tarkista ja l\xE4het\xE4",
    "send.belowBaseFee": "Tuo maksu on nykyisen perusmaksun alapuolella \u2014 tapahtumaa ei koskaan sis\xE4llytet\xE4. Korota sit\xE4 ennen l\xE4hett\xE4mist\xE4.",
    "send.feeConfirm": "{message}\n\nL\xE4hetet\xE4\xE4nk\xF6 silti?",
    "send.confirm": "L\xE4hetet\xE4\xE4n {amount} osoitteeseen\n{recipient}\n\nverkon {network} kautta?\n\nT\xE4t\xE4 ei voi peruuttaa.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F EI MEMOA liitetty. Jos t\xE4m\xE4 kohde vaatii memon (silta, p\xF6rssi tai talletusosoite), varat voivat olla PALAUTTAMATTOMIA ilman sit\xE4.",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChainin v\xE4himm\xE4ism\xE4\xE4r\xE4 verkolle {network} on {minimum} \u2014 sit\xE4 pienemm\xE4t siltatalletukset palautetaan, ei vaihdeta.",
    // ---- settings hub
    "settings.title": "Asetukset",
    "settings.intro": "Tee t\xE4st\xE4 lompakosta omasi.",
    "settings.section.experience": "Kokemuksesi",
    "settings.section.security": "Turvallisuus ja yksityisyys",
    "settings.section.networks": "Verkot ja yhteydet",
    "settings.section.about": "Tietoja Starportista",
    "settings.display.row": "Kieli ja valuutta",
    "settings.display.detail": "N\xE4ytt\xF6asetukset",
    "settings.lock.row": "Automaattinen lukitus",
    "settings.password.row": "Vaihda salasana",
    "settings.password.detail": "Suojaa t\xE4m\xE4 laite",
    "settings.sites.row": "Yhdistetyt sivustot",
    "settings.sites.detail": "Tarkista tai katkaise sovellukset",
    "settings.recovery.group": "Palautus ja edistynyt turvallisuus",
    "settings.seed.row": "Palautuslause",
    "settings.seed.detail": "N\xE4yt\xE4 salasanan sy\xF6tt\xE4misen j\xE4lkeen",
    "settings.keys.row": "Yksityiset avaimet",
    "settings.keys.detail": "Vie avain tietylle verkolle",
    "settings.passphrase.row": "Lis\xE4salalause",
    "settings.customNetworks.row": "Verkot verkkosivustoille",
    "settings.customNetworks.detail": "Lis\xE4\xE4 verkkoja ja valitse RPC:t",
    "settings.rpc.row": "Mukautettu RPC",
    "settings.rpc.detail": "K\xE4yt\xE4 haluamiasi verkkopalveluntarjoajia",
    "settings.api.row": "API-avaimet",
    "settings.api.detail": "Hallinnoi valinnaista tarjoajap\xE4\xE4sy\xE4",
    "settings.devnets.row": "Kehitt\xE4j\xE4verkot",
    "settings.devnets.detail": "Devnet- ja testnet-viiteoppaat",
    "settings.network.group": "Sovelluksen yhteysverkko",
    "settings.network.row": "Solana-yhteensopivat sovellukset",
    "settings.xdex.row": "XDEX-yhteensopivuus",
    "settings.xdex.detail": "Oletuksena pois \xB7 yhdist\xE4 Backpackin kautta",
    "settings.about.publisher": "Starportin julkaisee Starport LLC.",
    "settings.website.row": "Tuotesivusto",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Lompakon p\xE4ivitykset",
    "settings.updates.detail": "Versio, automaattiset p\xE4ivitykset ja p\xE4ivitystila",
    "settings.help.row": "Ohje ja tuki",
    "settings.help.detail": "L\xE4hett\xE4minen, vastaanottaminen, vaihdot ja varmuuskopiot",
    "settings.privacy.row": "Tietosuojailmoitus",
    "settings.privacy.detail": "Miten lompakkotietoja k\xE4sitell\xE4\xE4n",
    "settings.terms.row": "Ehdot ja k\xE4ytt\xF6sopimus",
    "settings.terms.detail": "Voimassa 2. lokakuuta 2026 alkaen",
    "settings.back": "Takaisin",
    // ---- Language & currency (display preferences) screen
    "display.title": "Kieli ja valuutta",
    "display.intro": "Valitse, miten lompakkosi n\xE4ytet\xE4\xE4n. N\xE4m\xE4 asetukset eiv\xE4t muuta varojasi tai tapahtumasummia.",
    "display.languageLabel": "Kieli ja alue",
    "display.previewNote": "K\xE4ytt\xF6liittym\xE4n k\xE4\xE4nn\xF6s on kesken. Teksti ilman k\xE4\xE4nn\xF6st\xE4 n\xE4ytet\xE4\xE4n englanniksi.",
    "display.currencyLabel": "Salkun n\xE4ytt\xF6valuutta",
    "display.currencyNote": "Salkun arvot ovat arvioita. Kurssit ja maksurajat s\xE4ilytt\xE4v\xE4t nimenomaisesti ilmoitetun valuuttansa. Muuntokurssit tulevat CoinGeckosta; jos niit\xE4 ei ole saatavilla, arvot merkit\xE4\xE4n USD:ksi.",
    "display.save": "Tallenna asetukset"
  };

  // src/locales/cs.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var cs = {
    // ---- shared
    "common.back": "Zp\u011Bt",
    "common.saved": "P\u0159edvolby ulo\u017Eeny",
    "common.saveFailed": "Ulo\u017Een\xED se nezda\u0159ilo. Zkuste to znovu.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 schv\xE1len\xED pen\u011B\u017Eenky",
    "approval.account": "\xFA\u010Det",
    "approval.chain": "s\xED\u0165",
    "approval.undecodedTitle": "Pen\u011B\u017Eenka to nedek\xF3dovala \u2014 pe\u010Dliv\u011B zkontrolujte:",
    "approval.payloadSummary": "Nezpracovan\xFD po\u017Eadavek",
    "approval.payloadLabel": "data",
    "approval.reject": "Odm\xEDtnout",
    "approval.approve": "Schv\xE1lit",
    "approval.kind.connect": "se chce p\u0159ipojit k va\u0161\xED pen\u011B\u017Eence",
    "approval.kind.signMessage": "chce, abyste podepsali zpr\xE1vu",
    "approval.kind.signTransaction": "chce, abyste schv\xE1lili transakci",
    "approval.kind.switchChain": "chce zm\u011Bnit s\xED\u0165 va\u0161\xED pen\u011B\u017Eenky (EIP-3326)",
    "approval.kind.addChain": "chce p\u0159idat vlastn\xED s\xED\u0165 EVM",
    // ---- onboarding + import
    "onboarding.intro": "Vytvo\u0159te novou pen\u011B\u017Eenku nebo obnovte st\xE1vaj\xEDc\xED.",
    "onboarding.create": "Vytvo\u0159it novou pen\u011B\u017Eenku",
    "onboarding.import": "Importovat existuj\xEDc\xED fr\xE1zi",
    "onboarding.advancedPassphrase": "Pokro\u010Dil\xE9: p\u0159idejte p\u0159\xEDstupovou fr\xE1zi (25. slovo)",
    "onboarding.startingEngine": "Spou\u0161t\u011Bn\xED kl\xED\u010Dov\xE9ho stroje\u2026",
    "onboarding.showWords.title": "Va\u0161e obnovovac\xED fr\xE1ze",
    "onboarding.showWords.warn": "Zapi\u0161te t\u011Bchto {count} slov na pap\xEDr, v po\u0159ad\xED. JSOU pen\u011B\u017Eenkou \u2014 kdo je m\xE1, m\xE1 v\u0161e, a nikdo (ani my) je za v\xE1s nem\u016F\u017Ee obnovit.",
    "onboarding.showWords.done": "Zapsal jsem je",
    "onboarding.verify.title": "Doka\u017Ete to",
    "onboarding.verify.intro": "Zadejte po\u017Eadovan\xE1 slova z pap\xEDrov\xE9 z\xE1lohy \u2014 ne z pam\u011Bti.",
    "onboarding.verify.wordPlaceholder": "Slovo \u010D. {index}",
    "onboarding.verify.showAgain": "Zobrazit slova znovu",
    "onboarding.verify.check": "Ov\u011B\u0159it",
    "onboarding.verify.mismatch": "Jedno nebo v\xEDce slov nesouhlas\xED. Zkontrolujte pap\xEDrovou z\xE1lohu.",
    "onboarding.import.title": "Importovat pen\u011B\u017Eenku",
    "onboarding.import.placeholder": "Va\u0161e fr\xE1ze o 12/24 slovech",
    "onboarding.import.continue": "Pokra\u010Dovat",
    "onboarding.setPassword.title": "Nastavte heslo",
    "onboarding.setPassword.save": "Ulo\u017Eit pen\u011B\u017Eenku",
    "onboarding.setPassword.encrypting": "\u0160ifruje se\u2026",
    "onboarding.setPassword.deriving": "Odvozov\xE1n\xED adres\u2026",
    "onboarding.setPassword.mismatch": "P\u0159\xEDstupov\xE9 fr\xE1ze se neshoduj\xED.",
    // ---- send / confirm
    "send.title": "Odeslat",
    "send.intro": "Ode\u0161lete do jin\xE9 pen\u011B\u017Eenky. Slad\u0165e s\xED\u0165 s p\u0159\xEDjemcem.",
    "send.network": "S\xED\u0165",
    "send.recipient": "Adresa p\u0159\xEDjemce",
    "send.recipientPlaceholder": "Vlo\u017Ete adresu pen\u011B\u017Eenky",
    "send.amountPlaceholder": "\u010C\xE1stka",
    "send.memoPlaceholder": "Memo (vklady XRP \u2014 vlo\u017Ete z mostu)",
    "send.back": "Zp\u011Bt",
    "send.reviewAndSend": "Zkontrolovat a odeslat",
    "send.belowBaseFee": "Tento poplatek je pod aktu\xE1ln\xEDm z\xE1kladn\xEDm poplatkem \u2014 transakce by nikdy nebyla za\u0159azena. P\u0159ed odesl\xE1n\xEDm jej zvy\u0161te.",
    "send.feeConfirm": "{message}\n\nP\u0159esto odeslat?",
    "send.confirm": "Odeslat {amount} na\n{recipient}\n\np\u0159es {network}?\n\nToto nelze vr\xE1tit zp\u011Bt.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F BEZ MEMO. Pokud toto m\xEDsto ur\u010Den\xED vy\u017Eaduje memo (most, burza nebo vkladov\xE1 adresa), prost\u0159edky mohou b\xFDt bez n\u011Bj NEVRATN\xC9.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Minimum THORChain pro {network} je {minimum} \u2014 vklady p\u0159es most pod touto \u010D\xE1stkou se vrac\xED, nikoli sm\u011B\u0148uj\xED.",
    // ---- settings hub
    "settings.title": "Nastaven\xED",
    "settings.intro": "Ud\u011Blejte si tuto pen\u011B\u017Eenku vlastn\xED.",
    "settings.section.experience": "Va\u0161e zku\u0161enost",
    "settings.section.security": "Zabezpe\u010Den\xED a soukrom\xED",
    "settings.section.networks": "S\xEDt\u011B a p\u0159ipojen\xED",
    "settings.section.about": "O Starport",
    "settings.display.row": "Jazyk a m\u011Bna",
    "settings.display.detail": "P\u0159edvolby zobrazen\xED",
    "settings.lock.row": "Automatick\xE9 uzam\u010Den\xED",
    "settings.password.row": "Zm\u011Bnit heslo",
    "settings.password.detail": "Chra\u0148te toto za\u0159\xEDzen\xED",
    "settings.sites.row": "P\u0159ipojen\xE9 weby",
    "settings.sites.detail": "Prohl\xE9dn\u011Bte nebo odpojte aplikace",
    "settings.recovery.group": "Obnoven\xED a pokro\u010Dil\xE9 zabezpe\u010Den\xED",
    "settings.seed.row": "Obnovovac\xED fr\xE1ze",
    "settings.seed.detail": "Zobrazit po zad\xE1n\xED hesla",
    "settings.keys.row": "Soukrom\xE9 kl\xED\u010De",
    "settings.keys.detail": "Exportovat kl\xED\u010D pro konkr\xE9tn\xED s\xED\u0165",
    "settings.passphrase.row": "Dodate\u010Dn\xE1 p\u0159\xEDstupov\xE1 fr\xE1ze",
    "settings.customNetworks.row": "S\xEDt\u011B pro weby",
    "settings.customNetworks.detail": "P\u0159id\xE1vejte s\xEDt\u011B a vyb\xEDrejte RPC",
    "settings.rpc.row": "Vlastn\xED RPC",
    "settings.rpc.detail": "Pou\u017Eijte preferovan\xE9 poskytovatele s\xEDt\u011B",
    "settings.api.row": "Kl\xED\u010De API",
    "settings.api.detail": "Spravujte voliteln\xFD p\u0159\xEDstup poskytovatel\u016F",
    "settings.devnets.row": "V\xFDvoj\xE1\u0159sk\xE9 s\xEDt\u011B",
    "settings.devnets.detail": "Referen\u010Dn\xED p\u0159\xEDru\u010Dky devnet a testnet",
    "settings.network.group": "S\xED\u0165 p\u0159ipojen\xED aplikac\xED",
    "settings.network.row": "Aplikace kompatibiln\xED se Solana",
    "settings.xdex.row": "Kompatibilita p\u0159ipojen\xED XDEX",
    "settings.xdex.detail": "Ve v\xFDchoz\xEDm stavu vypnuto \xB7 p\u0159ipojen\xED p\u0159es Backpack",
    "settings.about.publisher": "Starport vyd\xE1v\xE1 Starport LLC.",
    "settings.website.row": "Web produktu",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Aktualizace pen\u011B\u017Eenky",
    "settings.updates.detail": "Verze, automatick\xE9 aktualizace a stav aktualizac\xED",
    "settings.help.row": "N\xE1pov\u011Bda a podpora",
    "settings.help.detail": "Odes\xEDl\xE1n\xED, p\u0159ij\xEDm\xE1n\xED, sm\u011Bny a z\xE1lohy",
    "settings.privacy.row": "Ozn\xE1men\xED o ochran\u011B soukrom\xED",
    "settings.privacy.detail": "Jak se nakl\xE1d\xE1 s daty pen\u011B\u017Eenky",
    "settings.terms.row": "Podm\xEDnky a u\u017Eivatelsk\xE1 smlouva",
    "settings.terms.detail": "\xDA\u010Dinn\xE9 od 2. \u0159\xEDjna 2026",
    "settings.back": "Zp\u011Bt",
    // ---- Language & currency (display preferences) screen
    "display.title": "Jazyk a m\u011Bna",
    "display.intro": "Zvolte, jak se va\u0161e pen\u011B\u017Eenka zobrazuje. Tato nastaven\xED nem\u011Bn\xED va\u0161e aktiva ani \u010D\xE1stky transakc\xED.",
    "display.languageLabel": "Jazyk a oblast",
    "display.previewNote": "P\u0159eklad rozhran\xED prob\xEDh\xE1. Text bez p\u0159ekladu se zobrazuje v angli\u010Dtin\u011B.",
    "display.currencyLabel": "Zobrazovac\xED m\u011Bna portfolia",
    "display.currencyNote": "Hodnoty portfolia jsou odhady. Kurzy a limity poplatk\u016F si zachov\xE1vaj\xED v\xFDslovn\u011B uvedenou m\u011Bnu. Sm\u011Bnn\xE9 kurzy poch\xE1zej\xED z CoinGecko; pokud nejsou k dispozici, hodnoty se ozna\u010D\xED jako USD.",
    "display.save": "Ulo\u017Eit p\u0159edvolby"
  };

  // src/locales/hu.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var hu = {
    // ---- shared
    "common.back": "Vissza",
    "common.saved": "Be\xE1ll\xEDt\xE1sok mentve",
    "common.saveFailed": "Nem siker\xFClt menteni. Pr\xF3b\xE1lja \xFAjra.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 t\xE1rca j\xF3v\xE1hagy\xE1sa",
    "approval.account": "fi\xF3k",
    "approval.chain": "h\xE1l\xF3zat",
    "approval.undecodedTitle": "A t\xE1rca nem fejtette vissza \u2014 ellen\u0151rizze figyelmesen:",
    "approval.payloadSummary": "Nyers k\xE9r\xE9s adat",
    "approval.payloadLabel": "adat",
    "approval.reject": "Elutas\xEDt\xE1s",
    "approval.approve": "J\xF3v\xE1hagy\xE1s",
    "approval.kind.connect": "csatlakozni szeretne a t\xE1rc\xE1j\xE1hoz",
    "approval.kind.signMessage": "szeretn\xE9, hogy al\xE1\xEDrjon egy \xFCzenetet",
    "approval.kind.signTransaction": "szeretn\xE9, hogy j\xF3v\xE1hagyjon egy tranzakci\xF3t",
    "approval.kind.switchChain": "m\xF3dos\xEDtani szeretn\xE9 a t\xE1rc\xE1ja h\xE1l\xF3zat\xE1t (EIP-3326)",
    "approval.kind.addChain": "hozz\xE1 szeretne adni egy egy\xE9ni EVM-h\xE1l\xF3zatot",
    // ---- onboarding + import
    "onboarding.intro": "Hozzon l\xE9tre \xFAj t\xE1rc\xE1t, vagy \xE1ll\xEDtson vissza egy megl\xE9v\u0151t.",
    "onboarding.create": "\xDAj t\xE1rca l\xE9trehoz\xE1sa",
    "onboarding.import": "Megl\xE9v\u0151 mondat import\xE1l\xE1sa",
    "onboarding.advancedPassphrase": "Speci\xE1lis: adjon hozz\xE1 egy jelmondatot (25. sz\xF3)",
    "onboarding.startingEngine": "Kulcsmotor ind\xEDt\xE1sa\u2026",
    "onboarding.showWords.title": "A helyre\xE1ll\xEDt\xE1si mondata",
    "onboarding.showWords.warn": "\xCDrja le ezt a {count} sz\xF3t pap\xEDrra, sorrendben. EZEK a t\xE1rca \u2014 aki birtokolja \u0151ket, mindent birtokol, \xE9s senki (m\xE9g mi sem) nem tudja helyre\xE1ll\xEDtani \xD6nnek.",
    "onboarding.showWords.done": "Le\xEDrtam \u0151ket",
    "onboarding.verify.title": "Bizony\xEDtsa be",
    "onboarding.verify.intro": "\xCDrja be a k\xE9rt szavakat az \xEDr\xE1sos biztons\xE1gi ment\xE9s\xE9b\u0151l \u2014 ne eml\xE9kezetb\u0151l.",
    "onboarding.verify.wordPlaceholder": "{index}. sz\xF3",
    "onboarding.verify.showAgain": "Szavak \xFAjra mutat\xE1sa",
    "onboarding.verify.check": "Ellen\u0151rz\xE9s",
    "onboarding.verify.mismatch": "Egy vagy t\xF6bb sz\xF3 nem egyezik. Ellen\u0151rizze a pap\xEDr alap\xFA biztons\xE1gi ment\xE9s\xE9t.",
    "onboarding.import.title": "T\xE1rca import\xE1l\xE1sa",
    "onboarding.import.placeholder": "A 12/24 szavas mondata",
    "onboarding.import.continue": "Tov\xE1bb",
    "onboarding.setPassword.title": "\xC1ll\xEDtson be jelsz\xF3t",
    "onboarding.setPassword.save": "T\xE1rca ment\xE9se",
    "onboarding.setPassword.encrypting": "Titkos\xEDt\xE1s\u2026",
    "onboarding.setPassword.deriving": "C\xEDmek sz\xE1rmaztat\xE1sa\u2026",
    "onboarding.setPassword.mismatch": "A jelmondatok nem egyeznek.",
    // ---- send / confirm
    "send.title": "K\xFCld\xE9s",
    "send.intro": "K\xFCldj\xF6n egy m\xE1sik t\xE1rc\xE1ra. A h\xE1l\xF3zat egyezzen a c\xEDmzettel.",
    "send.network": "H\xE1l\xF3zat",
    "send.recipient": "C\xEDmzett c\xEDme",
    "send.recipientPlaceholder": "Illessze be a t\xE1rca c\xEDm\xE9t",
    "send.amountPlaceholder": "\xD6sszeg",
    "send.memoPlaceholder": "Memo (XRP-befizet\xE9sek \u2014 illessze be a h\xEDdr\xF3l)",
    "send.back": "Vissza",
    "send.reviewAndSend": "\xC1ttekint\xE9s \xE9s k\xFCld\xE9s",
    "send.belowBaseFee": "Ez a d\xEDj az aktu\xE1lis alapd\xEDj alatt van \u2014 a tranzakci\xF3 soha nem ker\xFClne bele. Emelje meg k\xFCld\xE9s el\u0151tt.",
    "send.feeConfirm": "{message}\n\nM\xE9gis elk\xFCldi?",
    "send.confirm": "{amount} k\xFCld\xE9se ide:\n{recipient}\n\n{network} h\xE1l\xF3zaton?\n\nEz nem vonhat\xF3 vissza.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F NINCS MEMO csatolva. Ha ez a c\xE9l megk\xF6vetel egy mem\xF3t (h\xEDd, t\u0151zsde vagy befizet\xE9si c\xEDm), a p\xE9nzeszk\xF6z\xF6k en\xE9lk\xFCl VISSZAHOZHATATLANOK lehetnek.",
    "send.thorMinimum": "\n\n\u2139\uFE0F A THORChain minimuma a {network} h\xE1l\xF3zathoz {minimum} \u2014 az ez alatti h\xEDdbefizet\xE9seket visszat\xE9r\xEDtik, nem v\xE1ltj\xE1k \xE1t.",
    // ---- settings hub
    "settings.title": "Be\xE1ll\xEDt\xE1sok",
    "settings.intro": "Tegye a saj\xE1tj\xE1v\xE1 ezt a t\xE1rc\xE1t.",
    "settings.section.experience": "Az \xD6n \xE9lm\xE9nye",
    "settings.section.security": "Biztons\xE1g \xE9s adatv\xE9delem",
    "settings.section.networks": "H\xE1l\xF3zatok \xE9s kapcsolatok",
    "settings.section.about": "A Starportr\xF3l",
    "settings.display.row": "Nyelv \xE9s p\xE9nznem",
    "settings.display.detail": "Megjelen\xEDt\xE9si be\xE1ll\xEDt\xE1sok",
    "settings.lock.row": "Automatikus z\xE1rol\xE1s",
    "settings.password.row": "Jelsz\xF3 m\xF3dos\xEDt\xE1sa",
    "settings.password.detail": "V\xE9dje ezt az eszk\xF6zt",
    "settings.sites.row": "Csatlakoztatott webhelyek",
    "settings.sites.detail": "Alkalmaz\xE1sok \xE1ttekint\xE9se vagy lev\xE1laszt\xE1sa",
    "settings.recovery.group": "Helyre\xE1ll\xEDt\xE1s \xE9s speci\xE1lis biztons\xE1g",
    "settings.seed.row": "Helyre\xE1ll\xEDt\xE1si mondat",
    "settings.seed.detail": "A jelsz\xF3 megad\xE1sa ut\xE1n tekinthet\u0151 meg",
    "settings.keys.row": "Priv\xE1t kulcsok",
    "settings.keys.detail": "Kulcs export\xE1l\xE1sa egy adott h\xE1l\xF3zathoz",
    "settings.passphrase.row": "Tov\xE1bbi jelmondat",
    "settings.customNetworks.row": "Webhelyek h\xE1l\xF3zatai",
    "settings.customNetworks.detail": "H\xE1l\xF3zatok hozz\xE1ad\xE1sa \xE9s RPC-k v\xE1laszt\xE1sa",
    "settings.rpc.row": "Egy\xE9ni RPC",
    "settings.rpc.detail": "Haszn\xE1lja a prefer\xE1lt h\xE1l\xF3zati szolg\xE1ltat\xF3kat",
    "settings.api.row": "API-kulcsok",
    "settings.api.detail": "Opcion\xE1lis szolg\xE1ltat\xF3i hozz\xE1f\xE9r\xE9s kezel\xE9se",
    "settings.devnets.row": "Fejleszt\u0151i h\xE1l\xF3zatok",
    "settings.devnets.detail": "Devnet- \xE9s testnet-referencia\xFAtmutat\xF3k",
    "settings.network.group": "Alkalmaz\xE1skapcsolati h\xE1l\xF3zat",
    "settings.network.row": "Solana-kompatibilis alkalmaz\xE1sok",
    "settings.xdex.row": "XDEX-kapcsolat kompatibilit\xE1sa",
    "settings.xdex.detail": "Alap\xE9rtelmez\xE9sben ki \xB7 csatlakoz\xE1s a Backpacken kereszt\xFCl",
    "settings.about.publisher": "A Starportot a Starport LLC adja ki.",
    "settings.website.row": "Term\xE9k webhely",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "T\xE1rca friss\xEDt\xE9sei",
    "settings.updates.detail": "Verzi\xF3, automatikus friss\xEDt\xE9sek \xE9s friss\xEDt\xE9si \xE1llapot",
    "settings.help.row": "S\xFAg\xF3 \xE9s t\xE1mogat\xE1s",
    "settings.help.detail": "K\xFCld\xE9s, fogad\xE1s, swapek \xE9s biztons\xE1gi ment\xE9sek",
    "settings.privacy.row": "Adatv\xE9delmi t\xE1j\xE9koztat\xF3",
    "settings.privacy.detail": "Hogyan kezelj\xFCk a t\xE1rca adatait",
    "settings.terms.row": "Felt\xE9telek \xE9s felhaszn\xE1l\xF3i szerz\u0151d\xE9s",
    "settings.terms.detail": "Hat\xE1lyos: 2026. okt\xF3ber 2.",
    "settings.back": "Vissza",
    // ---- Language & currency (display preferences) screen
    "display.title": "Nyelv \xE9s p\xE9nznem",
    "display.intro": "V\xE1lassza ki, hogyan jelenjen meg a t\xE1rc\xE1ja. Ezek a be\xE1ll\xEDt\xE1sok nem m\xF3dos\xEDtj\xE1k az eszk\xF6zeit vagy a tranzakci\xF3s \xF6sszegeket.",
    "display.languageLabel": "Nyelv \xE9s r\xE9gi\xF3",
    "display.previewNote": "A fel\xFClet ford\xEDt\xE1sa folyamatban van. A ford\xEDt\xE1s n\xE9lk\xFCli sz\xF6veg angolul jelenik meg.",
    "display.currencyLabel": "Portf\xF3li\xF3 megjelen\xEDt\xE9si p\xE9nzneme",
    "display.currencyNote": "A portf\xF3li\xF3\xE9rt\xE9kek becsl\xE9sek. Az \xE1rfolyamok \xE9s d\xEDjkorl\xE1tok megtartj\xE1k a kifejezetten megadott p\xE9nznem\xFCket. Az \xE1tv\xE1lt\xE1si \xE1rfolyamok a CoinGeck\xF3t\xF3l sz\xE1rmaznak; ha nem el\xE9rhet\u0151k, az \xE9rt\xE9kek USD-k\xE9nt vannak jel\xF6lve.",
    "display.save": "Be\xE1ll\xEDt\xE1sok ment\xE9se"
  };

  // src/locales/ro.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ro = {
    // ---- shared
    "common.back": "\xCEnapoi",
    "common.saved": "Preferin\u021Be salvate",
    "common.saveFailed": "Nu s-a putut salva. \xCEncearc\u0103 din nou.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 aprobare portofel",
    "approval.account": "cont",
    "approval.chain": "re\u021Bea",
    "approval.undecodedTitle": "Nedecodificat de portofel \u2014 verific\u0103 atent:",
    "approval.payloadSummary": "Solicitare brut\u0103",
    "approval.payloadLabel": "date",
    "approval.reject": "Respinge",
    "approval.approve": "Aprob\u0103",
    "approval.kind.connect": "vrea s\u0103 se conecteze la portofelul t\u0103u",
    "approval.kind.signMessage": "vrea s\u0103 semnezi un mesaj",
    "approval.kind.signTransaction": "vrea s\u0103 aprobi o tranzac\u021Bie",
    "approval.kind.switchChain": "vrea s\u0103 schimbe re\u021Beaua portofelului t\u0103u (EIP-3326)",
    "approval.kind.addChain": "vrea s\u0103 adauge o re\u021Bea EVM personalizat\u0103",
    // ---- onboarding + import
    "onboarding.intro": "Creeaz\u0103 un portofel nou sau restaureaz\u0103 unul existent.",
    "onboarding.create": "Creeaz\u0103 portofel nou",
    "onboarding.import": "Import\u0103 fraza existent\u0103",
    "onboarding.advancedPassphrase": "Avansat: adaug\u0103 o fraz\u0103 de acces (al 25-lea cuv\xE2nt)",
    "onboarding.startingEngine": "Se porne\u0219te motorul de chei\u2026",
    "onboarding.showWords.title": "Fraza ta de recuperare",
    "onboarding.showWords.warn": "Scrie aceste {count} cuvinte pe h\xE2rtie, \xEEn ordine. ELE sunt portofelul \u2014 cine le are are totul, iar nimeni (nici noi) nu le poate recupera pentru tine.",
    "onboarding.showWords.done": "Le-am notat",
    "onboarding.verify.title": "Dovede\u0219te",
    "onboarding.verify.intro": "Introdu cuvintele solicitate din backupul scris \u2014 nu din memorie.",
    "onboarding.verify.wordPlaceholder": "Cuv\xE2ntul #{index}",
    "onboarding.verify.showAgain": "Arat\u0103 cuvintele din nou",
    "onboarding.verify.check": "Verific\u0103",
    "onboarding.verify.mismatch": "Unul sau mai multe cuvinte nu se potrivesc. Verific\u0103 backupul pe h\xE2rtie.",
    "onboarding.import.title": "Import\u0103 portofel",
    "onboarding.import.placeholder": "Fraza ta de 12/24 cuvinte",
    "onboarding.import.continue": "Continu\u0103",
    "onboarding.setPassword.title": "Seteaz\u0103 o parol\u0103",
    "onboarding.setPassword.save": "Salveaz\u0103 portofelul",
    "onboarding.setPassword.encrypting": "Se cripteaz\u0103\u2026",
    "onboarding.setPassword.deriving": "Se deriv\u0103 adrese\u2026",
    "onboarding.setPassword.mismatch": "Frazele de acces nu se potrivesc.",
    // ---- send / confirm
    "send.title": "Trimite",
    "send.intro": "Trimite c\u0103tre alt portofel. Potrive\u0219te re\u021Beaua cu destinatarul.",
    "send.network": "Re\u021Bea",
    "send.recipient": "Adresa destinatarului",
    "send.recipientPlaceholder": "Lipe\u0219te adresa portofelului",
    "send.amountPlaceholder": "Sum\u0103",
    "send.memoPlaceholder": "Memo (depuneri XRP \u2014 lipe\u0219te din pod)",
    "send.back": "\xCEnapoi",
    "send.reviewAndSend": "Verific\u0103 \u0219i trimite",
    "send.belowBaseFee": "Acea tax\u0103 este sub taxa de baz\u0103 actual\u0103 \u2014 tranzac\u021Bia nu ar fi niciodat\u0103 inclus\u0103. Cre\u0219te-o \xEEnainte de a trimite.",
    "send.feeConfirm": "{message}\n\nTrimite oricum?",
    "send.confirm": "Trimi\u021Bi {amount} c\u0103tre\n{recipient}\n\nprin {network}?\n\nAceasta nu poate fi anulat\u0103.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F F\u0102R\u0102 MEMO ata\u0219at. Dac\u0103 aceast\u0103 destina\u021Bie necesit\u0103 un memo (pod, burs\u0103 sau adres\u0103 de depunere), fondurile pot fi NERECUPERABILE f\u0103r\u0103 el.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Minimul THORChain pentru {network} este {minimum} \u2014 depunerile prin pod sub aceast\u0103 valoare sunt rambursate, nu schimbate.",
    // ---- settings hub
    "settings.title": "Set\u0103ri",
    "settings.intro": "F\u0103 acest portofel al t\u0103u.",
    "settings.section.experience": "Experien\u021Ba ta",
    "settings.section.security": "Securitate \u0219i confiden\u021Bialitate",
    "settings.section.networks": "Re\u021Bele \u0219i conexiuni",
    "settings.section.about": "Despre Starport",
    "settings.display.row": "Limb\u0103 \u0219i moned\u0103",
    "settings.display.detail": "Preferin\u021Be de afi\u0219are",
    "settings.lock.row": "Blocare automat\u0103",
    "settings.password.row": "Schimb\u0103 parola",
    "settings.password.detail": "Protejeaz\u0103 acest dispozitiv",
    "settings.sites.row": "Site-uri conectate",
    "settings.sites.detail": "Verific\u0103 sau deconecteaz\u0103 aplica\u021Bii",
    "settings.recovery.group": "Recuperare \u0219i securitate avansat\u0103",
    "settings.seed.row": "Fraz\u0103 de recuperare",
    "settings.seed.detail": "Afi\u0219eaz\u0103 dup\u0103 introducerea parolei",
    "settings.keys.row": "Chei private",
    "settings.keys.detail": "Export\u0103 o cheie pentru o re\u021Bea anume",
    "settings.passphrase.row": "Fraz\u0103 de acces suplimentar\u0103",
    "settings.customNetworks.row": "Re\u021Bele pentru site-uri",
    "settings.customNetworks.detail": "Adaug\u0103 re\u021Bele \u0219i alege RPC-uri",
    "settings.rpc.row": "RPC personalizat",
    "settings.rpc.detail": "Folose\u0219te furnizorii de re\u021Bea prefera\u021Bi",
    "settings.api.row": "Chei API",
    "settings.api.detail": "Gestioneaz\u0103 accesul op\u021Bional al furnizorilor",
    "settings.devnets.row": "Re\u021Bele pentru dezvoltatori",
    "settings.devnets.detail": "Ghiduri de referin\u021B\u0103 devnet \u0219i testnet",
    "settings.network.group": "Re\u021Beaua de conexiune a aplica\u021Biilor",
    "settings.network.row": "Aplica\u021Bii compatibile cu Solana",
    "settings.xdex.row": "Compatibilitate conexiune XDEX",
    "settings.xdex.detail": "Oprit implicit \xB7 conectare prin Backpack",
    "settings.about.publisher": "Starport este publicat de Starport LLC.",
    "settings.website.row": "Site-ul produsului",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Actualiz\u0103ri portofel",
    "settings.updates.detail": "Versiune, actualiz\u0103ri automate \u0219i stare actualiz\u0103ri",
    "settings.help.row": "Ajutor \u0219i asisten\u021B\u0103",
    "settings.help.detail": "Trimitere, primire, swap-uri \u0219i backupuri",
    "settings.privacy.row": "Not\u0103 de confiden\u021Bialitate",
    "settings.privacy.detail": "Cum sunt gestionate datele portofelului",
    "settings.terms.row": "Termeni \u0219i acord de utilizare",
    "settings.terms.detail": "\xCEn vigoare din 2 octombrie 2026",
    "settings.back": "\xCEnapoi",
    // ---- Language & currency (display preferences) screen
    "display.title": "Limb\u0103 \u0219i moned\u0103",
    "display.intro": "Alege cum se afi\u0219eaz\u0103 portofelul t\u0103u. Aceste set\u0103ri nu \xEE\u021Bi schimb\u0103 activele sau sumele tranzac\u021Biilor.",
    "display.languageLabel": "Limb\u0103 \u0219i regiune",
    "display.previewNote": "Traducerea interfe\u021Bei este \xEEn curs. Orice text f\u0103r\u0103 traducere este afi\u0219at \xEEn englez\u0103.",
    "display.currencyLabel": "Moneda de afi\u0219are a portofoliului",
    "display.currencyNote": "Valorile portofoliului sunt estim\u0103ri. Cota\u021Biile \u0219i limitele de tax\u0103 \xEE\u0219i p\u0103streaz\u0103 moneda men\u021Bionat\u0103 explicit. Cursurile de conversie provin de la CoinGecko; dac\u0103 nu sunt disponibile, valorile sunt etichetate USD.",
    "display.save": "Salveaz\u0103 preferin\u021Bele"
  };

  // src/locales/el.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var el = {
    // ---- shared
    "common.back": "\u03A0\u03AF\u03C3\u03C9",
    "common.saved": "\u039F\u03B9 \u03C0\u03C1\u03BF\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03B9\u03C2 \u03B1\u03C0\u03BF\u03B8\u03B7\u03BA\u03B5\u03CD\u03C4\u03B7\u03BA\u03B1\u03BD",
    "common.saveFailed": "\u0394\u03B5\u03BD \u03AE\u03C4\u03B1\u03BD \u03B4\u03C5\u03BD\u03B1\u03C4\u03AE \u03B7 \u03B1\u03C0\u03BF\u03B8\u03AE\u03BA\u03B5\u03C5\u03C3\u03B7. \u0394\u03BF\u03BA\u03B9\u03BC\u03AC\u03C3\u03C4\u03B5 \u03BE\u03B1\u03BD\u03AC.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u03AD\u03B3\u03BA\u03C1\u03B9\u03C3\u03B7 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "approval.account": "\u03BB\u03BF\u03B3\u03B1\u03C1\u03B9\u03B1\u03C3\u03BC\u03CC\u03C2",
    "approval.chain": "\u03B4\u03AF\u03BA\u03C4\u03C5\u03BF",
    "approval.undecodedTitle": "\u0394\u03B5\u03BD \u03B1\u03C0\u03BF\u03BA\u03C9\u03B4\u03B9\u03BA\u03BF\u03C0\u03BF\u03B9\u03AE\u03B8\u03B7\u03BA\u03B5 \u03B1\u03C0\u03CC \u03C4\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9 \u2014 \u03B5\u03BB\u03AD\u03B3\u03BE\u03C4\u03B5 \u03C0\u03C1\u03BF\u03C3\u03B5\u03BA\u03C4\u03B9\u03BA\u03AC:",
    "approval.payloadSummary": "\u0391\u03BA\u03B1\u03C4\u03AD\u03C1\u03B3\u03B1\u03C3\u03C4\u03BF \u03B1\u03AF\u03C4\u03B7\u03BC\u03B1",
    "approval.payloadLabel": "\u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03B1",
    "approval.reject": "\u0391\u03C0\u03CC\u03C1\u03C1\u03B9\u03C8\u03B7",
    "approval.approve": "\u0388\u03B3\u03BA\u03C1\u03B9\u03C3\u03B7",
    "approval.kind.connect": "\u03B8\u03AD\u03BB\u03B5\u03B9 \u03BD\u03B1 \u03C3\u03C5\u03BD\u03B4\u03B5\u03B8\u03B5\u03AF \u03BC\u03B5 \u03C4\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9 \u03C3\u03B1\u03C2",
    "approval.kind.signMessage": "\u03B8\u03AD\u03BB\u03B5\u03B9 \u03BD\u03B1 \u03C5\u03C0\u03BF\u03B3\u03C1\u03AC\u03C8\u03B5\u03C4\u03B5 \u03AD\u03BD\u03B1 \u03BC\u03AE\u03BD\u03C5\u03BC\u03B1",
    "approval.kind.signTransaction": "\u03B8\u03AD\u03BB\u03B5\u03B9 \u03BD\u03B1 \u03B5\u03B3\u03BA\u03C1\u03AF\u03BD\u03B5\u03C4\u03B5 \u03BC\u03B9\u03B1 \u03C3\u03C5\u03BD\u03B1\u03BB\u03BB\u03B1\u03B3\u03AE",
    "approval.kind.switchChain": "\u03B8\u03AD\u03BB\u03B5\u03B9 \u03BD\u03B1 \u03B1\u03BB\u03BB\u03AC\u03BE\u03B5\u03B9 \u03C4\u03BF \u03B4\u03AF\u03BA\u03C4\u03C5\u03BF \u03C4\u03BF\u03C5 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD \u03C3\u03B1\u03C2 (EIP-3326)",
    "approval.kind.addChain": "\u03B8\u03AD\u03BB\u03B5\u03B9 \u03BD\u03B1 \u03C0\u03C1\u03BF\u03C3\u03B8\u03AD\u03C3\u03B5\u03B9 \u03AD\u03BD\u03B1 \u03C0\u03C1\u03BF\u03C3\u03B1\u03C1\u03BC\u03BF\u03C3\u03BC\u03AD\u03BD\u03BF \u03B4\u03AF\u03BA\u03C4\u03C5\u03BF EVM",
    // ---- onboarding + import
    "onboarding.intro": "\u0394\u03B7\u03BC\u03B9\u03BF\u03C5\u03C1\u03B3\u03AE\u03C3\u03C4\u03B5 \u03AD\u03BD\u03B1 \u03BD\u03AD\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9 \u03AE \u03B5\u03C0\u03B1\u03BD\u03B1\u03C6\u03AD\u03C1\u03B5\u03C4\u03B5 \u03AD\u03BD\u03B1 \u03C5\u03C0\u03AC\u03C1\u03C7\u03BF\u03BD.",
    "onboarding.create": "\u0394\u03B7\u03BC\u03B9\u03BF\u03C5\u03C1\u03B3\u03AF\u03B1 \u03BD\u03AD\u03BF\u03C5 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "onboarding.import": "\u0395\u03B9\u03C3\u03B1\u03B3\u03C9\u03B3\u03AE \u03C5\u03C0\u03AC\u03C1\u03C7\u03BF\u03C5\u03C3\u03B1\u03C2 \u03C6\u03C1\u03AC\u03C3\u03B7\u03C2",
    "onboarding.advancedPassphrase": "\u0393\u03B9\u03B1 \u03C0\u03C1\u03BF\u03C7\u03C9\u03C1\u03B7\u03BC\u03AD\u03BD\u03BF\u03C5\u03C2: \u03C0\u03C1\u03BF\u03C3\u03B8\u03AD\u03C3\u03C4\u03B5 \u03BC\u03B9\u03B1 \u03C6\u03C1\u03AC\u03C3\u03B7 \u03C0\u03C1\u03CC\u03C3\u03B2\u03B1\u03C3\u03B7\u03C2 (25\u03B7 \u03BB\u03AD\u03BE\u03B7)",
    "onboarding.startingEngine": "\u0395\u03BA\u03BA\u03AF\u03BD\u03B7\u03C3\u03B7 \u03BC\u03B7\u03C7\u03B1\u03BD\u03AE\u03C2 \u03BA\u03BB\u03B5\u03B9\u03B4\u03B9\u03CE\u03BD\u2026",
    "onboarding.showWords.title": "\u0397 \u03C6\u03C1\u03AC\u03C3\u03B7 \u03B1\u03BD\u03AC\u03BA\u03C4\u03B7\u03C3\u03AE\u03C2 \u03C3\u03B1\u03C2",
    "onboarding.showWords.warn": "\u0393\u03C1\u03AC\u03C8\u03C4\u03B5 \u03B1\u03C5\u03C4\u03AD\u03C2 \u03C4\u03B9\u03C2 {count} \u03BB\u03AD\u03BE\u03B5\u03B9\u03C2 \u03C3\u03B5 \u03C7\u03B1\u03C1\u03C4\u03AF, \u03BC\u03B5 \u03C3\u03B5\u03B9\u03C1\u03AC. \u0395\u0399\u039D\u0391\u0399 \u03C4\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9 \u2014 \u03CC\u03C0\u03BF\u03B9\u03BF\u03C2 \u03C4\u03B9\u03C2 \u03AD\u03C7\u03B5\u03B9 \u03C4\u03B1 \u03AD\u03C7\u03B5\u03B9 \u03CC\u03BB\u03B1, \u03BA\u03B1\u03B9 \u03BA\u03B1\u03BD\u03B5\u03AF\u03C2 (\u03BF\u03CD\u03C4\u03B5 \u03B5\u03BC\u03B5\u03AF\u03C2) \u03B4\u03B5\u03BD \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03C4\u03B9\u03C2 \u03B1\u03BD\u03B1\u03BA\u03C4\u03AE\u03C3\u03B5\u03B9 \u03B3\u03B9\u03B1 \u03B5\u03C3\u03AC\u03C2.",
    "onboarding.showWords.done": "\u03A4\u03B9\u03C2 \u03AD\u03B3\u03C1\u03B1\u03C8\u03B1",
    "onboarding.verify.title": "\u0391\u03C0\u03BF\u03B4\u03B5\u03AF\u03BE\u03C4\u03B5 \u03C4\u03BF",
    "onboarding.verify.intro": "\u0395\u03B9\u03C3\u03B1\u03B3\u03AC\u03B3\u03B5\u03C4\u03B5 \u03C4\u03B9\u03C2 \u03B6\u03B7\u03C4\u03BF\u03CD\u03BC\u03B5\u03BD\u03B5\u03C2 \u03BB\u03AD\u03BE\u03B5\u03B9\u03C2 \u03B1\u03C0\u03CC \u03C4\u03BF \u03B3\u03C1\u03B1\u03C0\u03C4\u03CC \u03B1\u03BD\u03C4\u03AF\u03B3\u03C1\u03B1\u03C6\u03BF \u03B1\u03C3\u03C6\u03B1\u03BB\u03B5\u03AF\u03B1\u03C2 \u2014 \u03CC\u03C7\u03B9 \u03B1\u03C0\u03CC \u03BC\u03BD\u03AE\u03BC\u03B7\u03C2.",
    "onboarding.verify.wordPlaceholder": "\u039B\u03AD\u03BE\u03B7 #{index}",
    "onboarding.verify.showAgain": "\u0395\u03BC\u03C6\u03AC\u03BD\u03B9\u03C3\u03B7 \u03BB\u03AD\u03BE\u03B5\u03C9\u03BD \u03BE\u03B1\u03BD\u03AC",
    "onboarding.verify.check": "\u0395\u03C0\u03B1\u03BB\u03AE\u03B8\u03B5\u03C5\u03C3\u03B7",
    "onboarding.verify.mismatch": "\u039C\u03AF\u03B1 \u03AE \u03C0\u03B5\u03C1\u03B9\u03C3\u03C3\u03CC\u03C4\u03B5\u03C1\u03B5\u03C2 \u03BB\u03AD\u03BE\u03B5\u03B9\u03C2 \u03B4\u03B5\u03BD \u03C4\u03B1\u03B9\u03C1\u03B9\u03AC\u03B6\u03BF\u03C5\u03BD. \u0395\u03BB\u03AD\u03B3\u03BE\u03C4\u03B5 \u03C4\u03BF \u03C7\u03AC\u03C1\u03C4\u03B9\u03BD\u03BF \u03B1\u03BD\u03C4\u03AF\u03B3\u03C1\u03B1\u03C6\u03BF \u03B1\u03C3\u03C6\u03B1\u03BB\u03B5\u03AF\u03B1\u03C2.",
    "onboarding.import.title": "\u0395\u03B9\u03C3\u03B1\u03B3\u03C9\u03B3\u03AE \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "onboarding.import.placeholder": "\u0397 \u03C6\u03C1\u03AC\u03C3\u03B7 \u03C3\u03B1\u03C2 12/24 \u03BB\u03AD\u03BE\u03B5\u03C9\u03BD",
    "onboarding.import.continue": "\u03A3\u03C5\u03BD\u03AD\u03C7\u03B5\u03B9\u03B1",
    "onboarding.setPassword.title": "\u039F\u03C1\u03AF\u03C3\u03C4\u03B5 \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC \u03C0\u03C1\u03CC\u03C3\u03B2\u03B1\u03C3\u03B7\u03C2",
    "onboarding.setPassword.save": "\u0391\u03C0\u03BF\u03B8\u03AE\u03BA\u03B5\u03C5\u03C3\u03B7 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "onboarding.setPassword.encrypting": "\u039A\u03C1\u03C5\u03C0\u03C4\u03BF\u03B3\u03C1\u03AC\u03C6\u03B7\u03C3\u03B7\u2026",
    "onboarding.setPassword.deriving": "\u03A0\u03B1\u03C1\u03B1\u03B3\u03C9\u03B3\u03AE \u03B4\u03B9\u03B5\u03C5\u03B8\u03CD\u03BD\u03C3\u03B5\u03C9\u03BD\u2026",
    "onboarding.setPassword.mismatch": "\u039F\u03B9 \u03C6\u03C1\u03AC\u03C3\u03B5\u03B9\u03C2 \u03C0\u03C1\u03CC\u03C3\u03B2\u03B1\u03C3\u03B7\u03C2 \u03B4\u03B5\u03BD \u03C4\u03B1\u03B9\u03C1\u03B9\u03AC\u03B6\u03BF\u03C5\u03BD.",
    // ---- send / confirm
    "send.title": "\u0391\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE",
    "send.intro": "\u03A3\u03C4\u03B5\u03AF\u03BB\u03C4\u03B5 \u03C3\u03B5 \u03AC\u03BB\u03BB\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9. \u03A4\u03B1\u03B9\u03C1\u03B9\u03AC\u03BE\u03C4\u03B5 \u03C4\u03BF \u03B4\u03AF\u03BA\u03C4\u03C5\u03BF \u03BC\u03B5 \u03C4\u03BF\u03BD \u03C0\u03B1\u03C1\u03B1\u03BB\u03AE\u03C0\u03C4\u03B7.",
    "send.network": "\u0394\u03AF\u03BA\u03C4\u03C5\u03BF",
    "send.recipient": "\u0394\u03B9\u03B5\u03CD\u03B8\u03C5\u03BD\u03C3\u03B7 \u03C0\u03B1\u03C1\u03B1\u03BB\u03AE\u03C0\u03C4\u03B7",
    "send.recipientPlaceholder": "\u0395\u03C0\u03B9\u03BA\u03BF\u03BB\u03BB\u03AE\u03C3\u03C4\u03B5 \u03C4\u03B7 \u03B4\u03B9\u03B5\u03CD\u03B8\u03C5\u03BD\u03C3\u03B7 \u03C4\u03BF\u03C5 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "send.amountPlaceholder": "\u03A0\u03BF\u03C3\u03CC",
    "send.memoPlaceholder": "Memo (\u03BA\u03B1\u03C4\u03B1\u03B8\u03AD\u03C3\u03B5\u03B9\u03C2 XRP \u2014 \u03B5\u03C0\u03B9\u03BA\u03BF\u03BB\u03BB\u03AE\u03C3\u03C4\u03B5 \u03B1\u03C0\u03CC \u03C4\u03B7 \u03B3\u03AD\u03C6\u03C5\u03C1\u03B1)",
    "send.back": "\u03A0\u03AF\u03C3\u03C9",
    "send.reviewAndSend": "\u0388\u03BB\u03B5\u03B3\u03C7\u03BF\u03C2 \u03BA\u03B1\u03B9 \u03B1\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE",
    "send.belowBaseFee": "\u0391\u03C5\u03C4\u03CC \u03C4\u03BF \u03C4\u03AD\u03BB\u03BF\u03C2 \u03B5\u03AF\u03BD\u03B1\u03B9 \u03BA\u03AC\u03C4\u03C9 \u03B1\u03C0\u03CC \u03C4\u03BF \u03C4\u03C1\u03AD\u03C7\u03BF\u03BD \u03B2\u03B1\u03C3\u03B9\u03BA\u03CC \u03C4\u03AD\u03BB\u03BF\u03C2 \u2014 \u03B7 \u03C3\u03C5\u03BD\u03B1\u03BB\u03BB\u03B1\u03B3\u03AE \u03B4\u03B5\u03BD \u03B8\u03B1 \u03C3\u03C5\u03BC\u03C0\u03B5\u03C1\u03B9\u03BB\u03B7\u03C6\u03B8\u03B5\u03AF \u03C0\u03BF\u03C4\u03AD. \u0391\u03C5\u03BE\u03AE\u03C3\u03C4\u03B5 \u03C4\u03BF \u03C0\u03C1\u03B9\u03BD \u03C4\u03B7\u03BD \u03B1\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE.",
    "send.feeConfirm": "{message}\n\n\u0391\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE \u03BF\u03CD\u03C4\u03C9\u03C2 \u03AE \u03AC\u03BB\u03BB\u03C9\u03C2;",
    "send.confirm": "\u0391\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE {amount} \u03C3\u03B5\n{recipient}\n\n\u03BC\u03AD\u03C3\u03C9 {network};\n\n\u0391\u03C5\u03C4\u03CC \u03B4\u03B5\u03BD \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B1\u03BD\u03B1\u03B9\u03C1\u03B5\u03B8\u03B5\u03AF.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0394\u0395\u039D \u03B5\u03C0\u03B9\u03C3\u03C5\u03BD\u03AC\u03C0\u03C4\u03B5\u03C4\u03B1\u03B9 MEMO. \u0391\u03BD \u03B1\u03C5\u03C4\u03CC\u03C2 \u03BF \u03C0\u03C1\u03BF\u03BF\u03C1\u03B9\u03C3\u03BC\u03CC\u03C2 \u03B1\u03C0\u03B1\u03B9\u03C4\u03B5\u03AF memo (\u03B3\u03AD\u03C6\u03C5\u03C1\u03B1, \u03B1\u03BD\u03C4\u03B1\u03BB\u03BB\u03B1\u03BA\u03C4\u03AE\u03C1\u03B9\u03BF \u03AE \u03B4\u03B9\u03B5\u03CD\u03B8\u03C5\u03BD\u03C3\u03B7 \u03BA\u03B1\u03C4\u03AC\u03B8\u03B5\u03C3\u03B7\u03C2), \u03C4\u03B1 \u03BA\u03B5\u03C6\u03AC\u03BB\u03B1\u03B9\u03B1 \u03BC\u03C0\u03BF\u03C1\u03B5\u03AF \u03BD\u03B1 \u03B5\u03AF\u03BD\u03B1\u03B9 \u039C\u0397 \u0391\u039D\u0391\u039A\u03A4\u0397\u03A3\u0399\u039C\u0391 \u03C7\u03C9\u03C1\u03AF\u03C2 \u03B1\u03C5\u03C4\u03CC.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u03A4\u03BF \u03B5\u03BB\u03AC\u03C7\u03B9\u03C3\u03C4\u03BF \u03C4\u03BF\u03C5 THORChain \u03B3\u03B9\u03B1 {network} \u03B5\u03AF\u03BD\u03B1\u03B9 {minimum} \u2014 \u03BF\u03B9 \u03BA\u03B1\u03C4\u03B1\u03B8\u03AD\u03C3\u03B5\u03B9\u03C2 \u03BC\u03AD\u03C3\u03C9 \u03B3\u03AD\u03C6\u03C5\u03C1\u03B1\u03C2 \u03BA\u03AC\u03C4\u03C9 \u03B1\u03C0\u03CC \u03B1\u03C5\u03C4\u03CC \u03B5\u03C0\u03B9\u03C3\u03C4\u03C1\u03AD\u03C6\u03BF\u03BD\u03C4\u03B1\u03B9, \u03B4\u03B5\u03BD \u03B1\u03BD\u03C4\u03B1\u03BB\u03BB\u03AC\u03C3\u03C3\u03BF\u03BD\u03C4\u03B1\u03B9.",
    // ---- settings hub
    "settings.title": "\u03A1\u03C5\u03B8\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2",
    "settings.intro": "\u039A\u03AC\u03BD\u03C4\u03B5 \u03B1\u03C5\u03C4\u03CC \u03C4\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9 \u03B4\u03B9\u03BA\u03CC \u03C3\u03B1\u03C2.",
    "settings.section.experience": "\u0397 \u03B5\u03BC\u03C0\u03B5\u03B9\u03C1\u03AF\u03B1 \u03C3\u03B1\u03C2",
    "settings.section.security": "\u0391\u03C3\u03C6\u03AC\u03BB\u03B5\u03B9\u03B1 \u03BA\u03B1\u03B9 \u03B1\u03C0\u03CC\u03C1\u03C1\u03B7\u03C4\u03BF",
    "settings.section.networks": "\u0394\u03AF\u03BA\u03C4\u03C5\u03B1 \u03BA\u03B1\u03B9 \u03C3\u03C5\u03BD\u03B4\u03AD\u03C3\u03B5\u03B9\u03C2",
    "settings.section.about": "\u03A3\u03C7\u03B5\u03C4\u03B9\u03BA\u03AC \u03BC\u03B5 \u03C4\u03BF Starport",
    "settings.display.row": "\u0393\u03BB\u03CE\u03C3\u03C3\u03B1 \u03BA\u03B1\u03B9 \u03BD\u03CC\u03BC\u03B9\u03C3\u03BC\u03B1",
    "settings.display.detail": "\u03A0\u03C1\u03BF\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03B9\u03C2 \u03B5\u03BC\u03C6\u03AC\u03BD\u03B9\u03C3\u03B7\u03C2",
    "settings.lock.row": "\u0391\u03C5\u03C4\u03CC\u03BC\u03B1\u03C4\u03BF \u03BA\u03BB\u03B5\u03AF\u03B4\u03C9\u03BC\u03B1",
    "settings.password.row": "\u0391\u03BB\u03BB\u03B1\u03B3\u03AE \u03BA\u03C9\u03B4\u03B9\u03BA\u03BF\u03CD",
    "settings.password.detail": "\u03A0\u03C1\u03BF\u03C3\u03C4\u03B1\u03C4\u03AD\u03C8\u03C4\u03B5 \u03B1\u03C5\u03C4\u03AE \u03C4\u03B7 \u03C3\u03C5\u03C3\u03BA\u03B5\u03C5\u03AE",
    "settings.sites.row": "\u03A3\u03C5\u03BD\u03B4\u03B5\u03B4\u03B5\u03BC\u03AD\u03BD\u03B5\u03C2 \u03C4\u03BF\u03C0\u03BF\u03B8\u03B5\u03C3\u03AF\u03B5\u03C2",
    "settings.sites.detail": "\u0388\u03BB\u03B5\u03B3\u03C7\u03BF\u03C2 \u03AE \u03B1\u03C0\u03BF\u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03B7 \u03B5\u03C6\u03B1\u03C1\u03BC\u03BF\u03B3\u03CE\u03BD",
    "settings.recovery.group": "\u0391\u03BD\u03AC\u03BA\u03C4\u03B7\u03C3\u03B7 \u03BA\u03B1\u03B9 \u03C0\u03C1\u03BF\u03B7\u03B3\u03BC\u03AD\u03BD\u03B7 \u03B1\u03C3\u03C6\u03AC\u03BB\u03B5\u03B9\u03B1",
    "settings.seed.row": "\u03A6\u03C1\u03AC\u03C3\u03B7 \u03B1\u03BD\u03AC\u03BA\u03C4\u03B7\u03C3\u03B7\u03C2",
    "settings.seed.detail": "\u03A0\u03C1\u03BF\u03B2\u03BF\u03BB\u03AE \u03B1\u03C6\u03BF\u03CD \u03B5\u03B9\u03C3\u03B1\u03B3\u03AC\u03B3\u03B5\u03C4\u03B5 \u03C4\u03BF\u03BD \u03BA\u03C9\u03B4\u03B9\u03BA\u03CC \u03C3\u03B1\u03C2",
    "settings.keys.row": "\u0399\u03B4\u03B9\u03C9\u03C4\u03B9\u03BA\u03AC \u03BA\u03BB\u03B5\u03B9\u03B4\u03B9\u03AC",
    "settings.keys.detail": "\u0395\u03BE\u03B1\u03B3\u03C9\u03B3\u03AE \u03BA\u03BB\u03B5\u03B9\u03B4\u03B9\u03BF\u03CD \u03B3\u03B9\u03B1 \u03C3\u03C5\u03B3\u03BA\u03B5\u03BA\u03C1\u03B9\u03BC\u03AD\u03BD\u03BF \u03B4\u03AF\u03BA\u03C4\u03C5\u03BF",
    "settings.passphrase.row": "\u03A0\u03C1\u03CC\u03C3\u03B8\u03B5\u03C4\u03B7 \u03C6\u03C1\u03AC\u03C3\u03B7 \u03C0\u03C1\u03CC\u03C3\u03B2\u03B1\u03C3\u03B7\u03C2",
    "settings.customNetworks.row": "\u0394\u03AF\u03BA\u03C4\u03C5\u03B1 \u03B3\u03B9\u03B1 \u03B9\u03C3\u03C4\u03CC\u03C4\u03BF\u03C0\u03BF\u03C5\u03C2",
    "settings.customNetworks.detail": "\u03A0\u03C1\u03BF\u03C3\u03B8\u03AD\u03C3\u03C4\u03B5 \u03B4\u03AF\u03BA\u03C4\u03C5\u03B1 \u03BA\u03B1\u03B9 \u03B5\u03C0\u03B9\u03BB\u03AD\u03BE\u03C4\u03B5 RPC",
    "settings.rpc.row": "\u03A0\u03C1\u03BF\u03C3\u03B1\u03C1\u03BC\u03BF\u03C3\u03BC\u03AD\u03BD\u03BF RPC",
    "settings.rpc.detail": "\u03A7\u03C1\u03B7\u03C3\u03B9\u03BC\u03BF\u03C0\u03BF\u03B9\u03AE\u03C3\u03C4\u03B5 \u03C4\u03BF\u03C5\u03C2 \u03C0\u03C1\u03BF\u03C4\u03B9\u03BC\u03CE\u03BC\u03B5\u03BD\u03BF\u03C5\u03C2 \u03C0\u03B1\u03C1\u03CC\u03C7\u03BF\u03C5\u03C2 \u03B4\u03B9\u03BA\u03C4\u03CD\u03BF\u03C5",
    "settings.api.row": "\u039A\u03BB\u03B5\u03B9\u03B4\u03B9\u03AC API",
    "settings.api.detail": "\u0394\u03B9\u03B1\u03C7\u03B5\u03AF\u03C1\u03B9\u03C3\u03B7 \u03C0\u03C1\u03BF\u03B1\u03B9\u03C1\u03B5\u03C4\u03B9\u03BA\u03AE\u03C2 \u03C0\u03C1\u03CC\u03C3\u03B2\u03B1\u03C3\u03B7\u03C2 \u03C0\u03B1\u03C1\u03CC\u03C7\u03C9\u03BD",
    "settings.devnets.row": "\u0394\u03AF\u03BA\u03C4\u03C5\u03B1 \u03C0\u03C1\u03BF\u03B3\u03C1\u03B1\u03BC\u03BC\u03B1\u03C4\u03B9\u03C3\u03C4\u03CE\u03BD",
    "settings.devnets.detail": "\u039F\u03B4\u03B7\u03B3\u03BF\u03AF \u03B1\u03BD\u03B1\u03C6\u03BF\u03C1\u03AC\u03C2 devnet \u03BA\u03B1\u03B9 testnet",
    "settings.network.group": "\u0394\u03AF\u03BA\u03C4\u03C5\u03BF \u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03B7\u03C2 \u03B5\u03C6\u03B1\u03C1\u03BC\u03BF\u03B3\u03CE\u03BD",
    "settings.network.row": "\u0395\u03C6\u03B1\u03C1\u03BC\u03BF\u03B3\u03AD\u03C2 \u03C3\u03C5\u03BC\u03B2\u03B1\u03C4\u03AD\u03C2 \u03BC\u03B5 Solana",
    "settings.xdex.row": "\u03A3\u03C5\u03BC\u03B2\u03B1\u03C4\u03CC\u03C4\u03B7\u03C4\u03B1 \u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03B7\u03C2 XDEX",
    "settings.xdex.detail": "\u0391\u03BD\u03B5\u03BD\u03B5\u03C1\u03B3\u03CC \u03B1\u03C0\u03CC \u03C0\u03C1\u03BF\u03B5\u03C0\u03B9\u03BB\u03BF\u03B3\u03AE \xB7 \u03C3\u03CD\u03BD\u03B4\u03B5\u03C3\u03B7 \u03BC\u03AD\u03C3\u03C9 Backpack",
    "settings.about.publisher": "\u03A4\u03BF Starport \u03B5\u03BA\u03B4\u03AF\u03B4\u03B5\u03C4\u03B1\u03B9 \u03B1\u03C0\u03CC \u03C4\u03B7 Starport LLC.",
    "settings.website.row": "\u0399\u03C3\u03C4\u03CC\u03C4\u03BF\u03C0\u03BF\u03C2 \u03C0\u03C1\u03BF\u03CA\u03CC\u03BD\u03C4\u03BF\u03C2",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0395\u03BD\u03B7\u03BC\u03B5\u03C1\u03CE\u03C3\u03B5\u03B9\u03C2 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "settings.updates.detail": "\u0388\u03BA\u03B4\u03BF\u03C3\u03B7, \u03B1\u03C5\u03C4\u03CC\u03BC\u03B1\u03C4\u03B5\u03C2 \u03B5\u03BD\u03B7\u03BC\u03B5\u03C1\u03CE\u03C3\u03B5\u03B9\u03C2 \u03BA\u03B1\u03B9 \u03BA\u03B1\u03C4\u03AC\u03C3\u03C4\u03B1\u03C3\u03B7 \u03B5\u03BD\u03B7\u03BC\u03B5\u03C1\u03CE\u03C3\u03B5\u03C9\u03BD",
    "settings.help.row": "\u0392\u03BF\u03AE\u03B8\u03B5\u03B9\u03B1 \u03BA\u03B1\u03B9 \u03C5\u03C0\u03BF\u03C3\u03C4\u03AE\u03C1\u03B9\u03BE\u03B7",
    "settings.help.detail": "\u0391\u03C0\u03BF\u03C3\u03C4\u03BF\u03BB\u03AE, \u03BB\u03AE\u03C8\u03B7, \u03B1\u03BD\u03C4\u03B1\u03BB\u03BB\u03B1\u03B3\u03AD\u03C2 \u03BA\u03B1\u03B9 \u03B1\u03BD\u03C4\u03AF\u03B3\u03C1\u03B1\u03C6\u03B1 \u03B1\u03C3\u03C6\u03B1\u03BB\u03B5\u03AF\u03B1\u03C2",
    "settings.privacy.row": "\u0395\u03B9\u03B4\u03BF\u03C0\u03BF\u03AF\u03B7\u03C3\u03B7 \u03B1\u03C0\u03BF\u03C1\u03C1\u03AE\u03C4\u03BF\u03C5",
    "settings.privacy.detail": "\u03A0\u03CE\u03C2 \u03B3\u03AF\u03BD\u03B5\u03C4\u03B1\u03B9 \u03B7 \u03B4\u03B9\u03B1\u03C7\u03B5\u03AF\u03C1\u03B9\u03C3\u03B7 \u03C4\u03C9\u03BD \u03B4\u03B5\u03B4\u03BF\u03BC\u03AD\u03BD\u03C9\u03BD \u03C4\u03BF\u03C5 \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03BF\u03BB\u03B9\u03BF\u03CD",
    "settings.terms.row": "\u038C\u03C1\u03BF\u03B9 \u03BA\u03B1\u03B9 \u03C3\u03C5\u03BC\u03C6\u03C9\u03BD\u03AF\u03B1 \u03C7\u03C1\u03AE\u03C3\u03C4\u03B7",
    "settings.terms.detail": "\u03A3\u03B5 \u03B9\u03C3\u03C7\u03CD \u03B1\u03C0\u03CC 2 \u039F\u03BA\u03C4\u03C9\u03B2\u03C1\u03AF\u03BF\u03C5 2026",
    "settings.back": "\u03A0\u03AF\u03C3\u03C9",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u0393\u03BB\u03CE\u03C3\u03C3\u03B1 \u03BA\u03B1\u03B9 \u03BD\u03CC\u03BC\u03B9\u03C3\u03BC\u03B1",
    "display.intro": "\u0395\u03C0\u03B9\u03BB\u03AD\u03BE\u03C4\u03B5 \u03C0\u03CE\u03C2 \u03B5\u03BC\u03C6\u03B1\u03BD\u03AF\u03B6\u03B5\u03C4\u03B1\u03B9 \u03C4\u03BF \u03C0\u03BF\u03C1\u03C4\u03BF\u03C6\u03CC\u03BB\u03B9 \u03C3\u03B1\u03C2. \u0391\u03C5\u03C4\u03AD\u03C2 \u03BF\u03B9 \u03C1\u03C5\u03B8\u03BC\u03AF\u03C3\u03B5\u03B9\u03C2 \u03B4\u03B5\u03BD \u03B1\u03BB\u03BB\u03AC\u03B6\u03BF\u03C5\u03BD \u03C4\u03B1 \u03C0\u03B5\u03C1\u03B9\u03BF\u03C5\u03C3\u03B9\u03B1\u03BA\u03AC \u03C3\u03B1\u03C2 \u03C3\u03C4\u03BF\u03B9\u03C7\u03B5\u03AF\u03B1 \u03AE \u03C4\u03B1 \u03C0\u03BF\u03C3\u03AC \u03C4\u03C9\u03BD \u03C3\u03C5\u03BD\u03B1\u03BB\u03BB\u03B1\u03B3\u03CE\u03BD.",
    "display.languageLabel": "\u0393\u03BB\u03CE\u03C3\u03C3\u03B1 \u03BA\u03B1\u03B9 \u03C0\u03B5\u03C1\u03B9\u03BF\u03C7\u03AE",
    "display.previewNote": "\u0397 \u03BC\u03B5\u03C4\u03AC\u03C6\u03C1\u03B1\u03C3\u03B7 \u03C4\u03B7\u03C2 \u03B4\u03B9\u03B5\u03C0\u03B1\u03C6\u03AE\u03C2 \u03B5\u03AF\u03BD\u03B1\u03B9 \u03C3\u03B5 \u03B5\u03BE\u03AD\u03BB\u03B9\u03BE\u03B7. \u039A\u03B5\u03AF\u03BC\u03B5\u03BD\u03BF \u03C7\u03C9\u03C1\u03AF\u03C2 \u03BC\u03B5\u03C4\u03AC\u03C6\u03C1\u03B1\u03C3\u03B7 \u03B5\u03BC\u03C6\u03B1\u03BD\u03AF\u03B6\u03B5\u03C4\u03B1\u03B9 \u03C3\u03C4\u03B1 \u03B1\u03B3\u03B3\u03BB\u03B9\u03BA\u03AC.",
    "display.currencyLabel": "\u039D\u03CC\u03BC\u03B9\u03C3\u03BC\u03B1 \u03B5\u03BC\u03C6\u03AC\u03BD\u03B9\u03C3\u03B7\u03C2 \u03C7\u03B1\u03C1\u03C4\u03BF\u03C6\u03C5\u03BB\u03B1\u03BA\u03AF\u03BF\u03C5",
    "display.currencyNote": "\u039F\u03B9 \u03B1\u03BE\u03AF\u03B5\u03C2 \u03C4\u03BF\u03C5 \u03C7\u03B1\u03C1\u03C4\u03BF\u03C6\u03C5\u03BB\u03B1\u03BA\u03AF\u03BF\u03C5 \u03B5\u03AF\u03BD\u03B1\u03B9 \u03B5\u03BA\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03B9\u03C2. \u039F\u03B9 \u03B9\u03C3\u03BF\u03C4\u03B9\u03BC\u03AF\u03B5\u03C2 \u03BA\u03B1\u03B9 \u03C4\u03B1 \u03CC\u03C1\u03B9\u03B1 \u03C4\u03B5\u03BB\u03CE\u03BD \u03B4\u03B9\u03B1\u03C4\u03B7\u03C1\u03BF\u03CD\u03BD \u03C4\u03BF \u03C1\u03B7\u03C4\u03AC \u03B1\u03BD\u03B1\u03C6\u03B5\u03C1\u03CC\u03BC\u03B5\u03BD\u03BF \u03BD\u03CC\u03BC\u03B9\u03C3\u03BC\u03AC \u03C4\u03BF\u03C5\u03C2. \u039F\u03B9 \u03B9\u03C3\u03BF\u03C4\u03B9\u03BC\u03AF\u03B5\u03C2 \u03BC\u03B5\u03C4\u03B1\u03C4\u03C1\u03BF\u03C0\u03AE\u03C2 \u03C0\u03C1\u03BF\u03AD\u03C1\u03C7\u03BF\u03BD\u03C4\u03B1\u03B9 \u03B1\u03C0\u03CC \u03C4\u03BF CoinGecko\xB7 \u03B1\u03BD \u03B4\u03B5\u03BD \u03B5\u03AF\u03BD\u03B1\u03B9 \u03B4\u03B9\u03B1\u03B8\u03AD\u03C3\u03B9\u03BC\u03B5\u03C2, \u03BF\u03B9 \u03B1\u03BE\u03AF\u03B5\u03C2 \u03B5\u03C0\u03B9\u03C3\u03B7\u03BC\u03B1\u03AF\u03BD\u03BF\u03BD\u03C4\u03B1\u03B9 \u03C9\u03C2 USD.",
    "display.save": "\u0391\u03C0\u03BF\u03B8\u03AE\u03BA\u03B5\u03C5\u03C3\u03B7 \u03C0\u03C1\u03BF\u03C4\u03B9\u03BC\u03AE\u03C3\u03B5\u03C9\u03BD"
  };

  // src/locales/bg.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var bg = {
    // ---- shared
    "common.back": "\u041D\u0430\u0437\u0430\u0434",
    "common.saved": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438\u0442\u0435 \u0441\u0430 \u0437\u0430\u043F\u0430\u0437\u0435\u043D\u0438",
    "common.saveFailed": "\u041D\u0435\u0443\u0441\u043F\u0435\u0448\u043D\u043E \u0437\u0430\u043F\u0430\u0437\u0432\u0430\u043D\u0435. \u041E\u043F\u0438\u0442\u0430\u0439\u0442\u0435 \u043E\u0442\u043D\u043E\u0432\u043E.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u043E\u0434\u043E\u0431\u0440\u0435\u043D\u0438\u0435 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B",
    "approval.account": "\u0430\u043A\u0430\u0443\u043D\u0442",
    "approval.chain": "\u043C\u0440\u0435\u0436\u0430",
    "approval.undecodedTitle": "\u041D\u0435 \u0435 \u0434\u0435\u043A\u043E\u0434\u0438\u0440\u0430\u043D\u043E \u043E\u0442 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430 \u2014 \u043F\u0440\u043E\u0432\u0435\u0440\u0435\u0442\u0435 \u0432\u043D\u0438\u043C\u0430\u0442\u0435\u043B\u043D\u043E:",
    "approval.payloadSummary": "\u0421\u0443\u0440\u043E\u0432\u0430 \u0437\u0430\u044F\u0432\u043A\u0430",
    "approval.payloadLabel": "\u0434\u0430\u043D\u043D\u0438",
    "approval.reject": "\u041E\u0442\u0445\u0432\u044A\u0440\u043B\u0438",
    "approval.approve": "\u041E\u0434\u043E\u0431\u0440\u0438",
    "approval.kind.connect": "\u0438\u0441\u043A\u0430 \u0434\u0430 \u0441\u0435 \u0441\u0432\u044A\u0440\u0436\u0435 \u0441 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430 \u0432\u0438",
    "approval.kind.signMessage": "\u0438\u0441\u043A\u0430 \u0434\u0430 \u043F\u043E\u0434\u043F\u0438\u0448\u0435\u0442\u0435 \u0441\u044A\u043E\u0431\u0449\u0435\u043D\u0438\u0435",
    "approval.kind.signTransaction": "\u0438\u0441\u043A\u0430 \u0434\u0430 \u043E\u0434\u043E\u0431\u0440\u0438\u0442\u0435 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F",
    "approval.kind.switchChain": "\u0438\u0441\u043A\u0430 \u0434\u0430 \u0441\u043C\u0435\u043D\u0438 \u043C\u0440\u0435\u0436\u0430\u0442\u0430 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430 \u0432\u0438 (EIP-3326)",
    "approval.kind.addChain": "\u0438\u0441\u043A\u0430 \u0434\u0430 \u0434\u043E\u0431\u0430\u0432\u0438 \u043F\u0435\u0440\u0441\u043E\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u0430\u043D\u0430 EVM \u043C\u0440\u0435\u0436\u0430",
    // ---- onboarding + import
    "onboarding.intro": "\u0421\u044A\u0437\u0434\u0430\u0439\u0442\u0435 \u043D\u043E\u0432 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B \u0438\u043B\u0438 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u0435\u0442\u0435 \u0441\u044A\u0449\u0435\u0441\u0442\u0432\u0443\u0432\u0430\u0449.",
    "onboarding.create": "\u0421\u044A\u0437\u0434\u0430\u0439 \u043D\u043E\u0432 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B",
    "onboarding.import": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u0430\u0439 \u0441\u044A\u0449\u0435\u0441\u0442\u0432\u0443\u0432\u0430\u0449\u0430 \u0444\u0440\u0430\u0437\u0430",
    "onboarding.advancedPassphrase": "\u0420\u0430\u0437\u0448\u0438\u0440\u0435\u043D\u0438: \u0434\u043E\u0431\u0430\u0432\u0435\u0442\u0435 \u043F\u0430\u0440\u043E\u043B\u0430 (25-\u0442\u0430 \u0434\u0443\u043C\u0430)",
    "onboarding.startingEngine": "\u0421\u0442\u0430\u0440\u0442\u0438\u0440\u0430\u043D\u0435 \u043D\u0430 \u043A\u043B\u044E\u0447\u043E\u0432\u0438\u044F \u0434\u0432\u0438\u0433\u0430\u0442\u0435\u043B\u2026",
    "onboarding.showWords.title": "\u0412\u0430\u0448\u0430\u0442\u0430 \u0444\u0440\u0430\u0437\u0430 \u0437\u0430 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435",
    "onboarding.showWords.warn": "\u0417\u0430\u043F\u0438\u0448\u0435\u0442\u0435 \u0442\u0435\u0437\u0438 {count} \u0434\u0443\u043C\u0438 \u043D\u0430 \u0445\u0430\u0440\u0442\u0438\u044F, \u043F\u043E \u0440\u0435\u0434. \u0422\u0435 \u0421\u0410 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u044A\u0442 \u2014 \u043A\u043E\u0439\u0442\u043E \u0433\u0438 \u0438\u043C\u0430, \u0438\u043C\u0430 \u0432\u0441\u0438\u0447\u043A\u043E, \u0438 \u043D\u0438\u043A\u043E\u0439 (\u0432\u043A\u043B\u044E\u0447\u0438\u0442\u0435\u043B\u043D\u043E \u043D\u0438\u0435) \u043D\u0435 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0433\u0438 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u0438 \u0432\u043C\u0435\u0441\u0442\u043E \u0432\u0430\u0441.",
    "onboarding.showWords.done": "\u0417\u0430\u043F\u0438\u0441\u0430\u0445 \u0433\u0438",
    "onboarding.verify.title": "\u0414\u043E\u043A\u0430\u0436\u0435\u0442\u0435 \u0433\u043E",
    "onboarding.verify.intro": "\u0412\u044A\u0432\u0435\u0434\u0435\u0442\u0435 \u0438\u0441\u043A\u0430\u043D\u0438\u0442\u0435 \u0434\u0443\u043C\u0438 \u043E\u0442 \u043F\u0438\u0441\u043C\u0435\u043D\u043E\u0442\u043E \u0441\u0438 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E \u043A\u043E\u043F\u0438\u0435 \u2014 \u043D\u0435 \u043E\u0442 \u043F\u0430\u043C\u0435\u0442\u0442\u0430.",
    "onboarding.verify.wordPlaceholder": "\u0414\u0443\u043C\u0430 \u2116{index}",
    "onboarding.verify.showAgain": "\u041F\u043E\u043A\u0430\u0436\u0438 \u0434\u0443\u043C\u0438\u0442\u0435 \u043E\u0442\u043D\u043E\u0432\u043E",
    "onboarding.verify.check": "\u041F\u0440\u043E\u0432\u0435\u0440\u0438",
    "onboarding.verify.mismatch": "\u0415\u0434\u043D\u0430 \u0438\u043B\u0438 \u043F\u043E\u0432\u0435\u0447\u0435 \u0434\u0443\u043C\u0438 \u043D\u0435 \u0441\u044A\u0432\u043F\u0430\u0434\u0430\u0442. \u041F\u0440\u043E\u0432\u0435\u0440\u0435\u0442\u0435 \u0445\u0430\u0440\u0442\u0438\u0435\u043D\u043E\u0442\u043E \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u043E \u043A\u043E\u043F\u0438\u0435.",
    "onboarding.import.title": "\u0418\u043C\u043F\u043E\u0440\u0442\u0438\u0440\u0430\u0439 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B",
    "onboarding.import.placeholder": "\u0412\u0430\u0448\u0430\u0442\u0430 \u0444\u0440\u0430\u0437\u0430 \u043E\u0442 12/24 \u0434\u0443\u043C\u0438",
    "onboarding.import.continue": "\u041F\u0440\u043E\u0434\u044A\u043B\u0436\u0438",
    "onboarding.setPassword.title": "\u0417\u0430\u0434\u0430\u0439\u0442\u0435 \u043F\u0430\u0440\u043E\u043B\u0430",
    "onboarding.setPassword.save": "\u0417\u0430\u043F\u0430\u0437\u0438 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430",
    "onboarding.setPassword.encrypting": "\u0428\u0438\u0444\u0440\u043E\u0432\u0430\u043D\u0435\u2026",
    "onboarding.setPassword.deriving": "\u0418\u0437\u0432\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u0430\u0434\u0440\u0435\u0441\u0438\u2026",
    "onboarding.setPassword.mismatch": "\u041F\u0430\u0440\u043E\u043B\u0438\u0442\u0435 \u043D\u0435 \u0441\u044A\u0432\u043F\u0430\u0434\u0430\u0442.",
    // ---- send / confirm
    "send.title": "\u0418\u0437\u043F\u0440\u0430\u0442\u0438",
    "send.intro": "\u0418\u0437\u043F\u0440\u0430\u0442\u0435\u0442\u0435 \u043A\u044A\u043C \u0434\u0440\u0443\u0433 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B. \u0421\u044A\u043E\u0442\u0432\u0435\u0442\u0441\u0442\u0432\u0430\u0439\u0442\u0435 \u043C\u0440\u0435\u0436\u0430\u0442\u0430 \u0441 \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044F.",
    "send.network": "\u041C\u0440\u0435\u0436\u0430",
    "send.recipient": "\u0410\u0434\u0440\u0435\u0441 \u043D\u0430 \u043F\u043E\u043B\u0443\u0447\u0430\u0442\u0435\u043B\u044F",
    "send.recipientPlaceholder": "\u041F\u043E\u0441\u0442\u0430\u0432\u0435\u0442\u0435 \u0430\u0434\u0440\u0435\u0441\u0430 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430",
    "send.amountPlaceholder": "\u0421\u0443\u043C\u0430",
    "send.memoPlaceholder": "Memo (\u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0438 XRP \u2014 \u043F\u043E\u0441\u0442\u0430\u0432\u0435\u0442\u0435 \u043E\u0442 \u043C\u043E\u0441\u0442\u0430)",
    "send.back": "\u041D\u0430\u0437\u0430\u0434",
    "send.reviewAndSend": "\u041F\u0440\u0435\u0433\u043B\u0435\u0434 \u0438 \u0438\u0437\u043F\u0440\u0430\u0449\u0430\u043D\u0435",
    "send.belowBaseFee": "\u0422\u0430\u0437\u0438 \u0442\u0430\u043A\u0441\u0430 \u0435 \u043F\u043E\u0434 \u0442\u0435\u043A\u0443\u0449\u0430\u0442\u0430 \u0431\u0430\u0437\u043E\u0432\u0430 \u0442\u0430\u043A\u0441\u0430 \u2014 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u044F\u0442\u0430 \u043D\u0438\u043A\u043E\u0433\u0430 \u043D\u044F\u043C\u0430 \u0434\u0430 \u0431\u044A\u0434\u0435 \u0432\u043A\u043B\u044E\u0447\u0435\u043D\u0430. \u0423\u0432\u0435\u043B\u0438\u0447\u0435\u0442\u0435 \u044F \u043F\u0440\u0435\u0434\u0438 \u0438\u0437\u043F\u0440\u0430\u0449\u0430\u043D\u0435.",
    "send.feeConfirm": "{message}\n\n\u0418\u0437\u043F\u0440\u0430\u0442\u0438 \u0432\u044A\u043F\u0440\u0435\u043A\u0438 \u0442\u043E\u0432\u0430?",
    "send.confirm": "\u0418\u0437\u043F\u0440\u0430\u0449\u0430\u043D\u0435 \u043D\u0430 {amount} \u043A\u044A\u043C\n{recipient}\n\n\u0447\u0440\u0435\u0437 {network}?\n\n\u0422\u043E\u0432\u0430 \u043D\u0435 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0431\u044A\u0434\u0435 \u043E\u0442\u043C\u0435\u043D\u0435\u043D\u043E.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0411\u0415\u0417 \u041F\u0420\u0418\u041A\u0410\u0427\u0415\u041D MEMO. \u0410\u043A\u043E \u0442\u0430\u0437\u0438 \u0434\u0435\u0441\u0442\u0438\u043D\u0430\u0446\u0438\u044F \u0438\u0437\u0438\u0441\u043A\u0432\u0430 memo (\u043C\u043E\u0441\u0442, \u0431\u043E\u0440\u0441\u0430 \u0438\u043B\u0438 \u0430\u0434\u0440\u0435\u0441 \u0437\u0430 \u0434\u0435\u043F\u043E\u0437\u0438\u0442), \u0441\u0440\u0435\u0434\u0441\u0442\u0432\u0430\u0442\u0430 \u043C\u043E\u0436\u0435 \u0434\u0430 \u0441\u0430 \u041D\u0415\u0412\u042A\u0417\u0421\u0422\u0410\u041D\u041E\u0412\u0418\u041C\u0418 \u0431\u0435\u0437 \u043D\u0435\u0433\u043E.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u041C\u0438\u043D\u0438\u043C\u0443\u043C\u044A\u0442 \u043D\u0430 THORChain \u0437\u0430 {network} \u0435 {minimum} \u2014 \u0434\u0435\u043F\u043E\u0437\u0438\u0442\u0438\u0442\u0435 \u043F\u0440\u0435\u0437 \u043C\u043E\u0441\u0442 \u043F\u043E\u0434 \u043D\u0435\u0433\u043E \u0441\u0435 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u0442, \u0430 \u043D\u0435 \u0441\u0435 \u043E\u0431\u043C\u0435\u043D\u044F\u0442.",
    // ---- settings hub
    "settings.title": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438",
    "settings.intro": "\u041D\u0430\u043F\u0440\u0430\u0432\u0435\u0442\u0435 \u0442\u043E\u0437\u0438 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B \u0441\u0432\u043E\u0439.",
    "settings.section.experience": "\u0412\u0430\u0448\u0435\u0442\u043E \u0438\u0437\u0436\u0438\u0432\u044F\u0432\u0430\u043D\u0435",
    "settings.section.security": "\u0421\u0438\u0433\u0443\u0440\u043D\u043E\u0441\u0442 \u0438 \u043F\u043E\u0432\u0435\u0440\u0438\u0442\u0435\u043B\u043D\u043E\u0441\u0442",
    "settings.section.networks": "\u041C\u0440\u0435\u0436\u0438 \u0438 \u0432\u0440\u044A\u0437\u043A\u0438",
    "settings.section.about": "\u041E\u0442\u043D\u043E\u0441\u043D\u043E Starport",
    "settings.display.row": "\u0415\u0437\u0438\u043A \u0438 \u0432\u0430\u043B\u0443\u0442\u0430",
    "settings.display.detail": "\u041D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u0437\u0430 \u043F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435",
    "settings.lock.row": "\u0410\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u043E \u0437\u0430\u043A\u043B\u044E\u0447\u0432\u0430\u043D\u0435",
    "settings.password.row": "\u0421\u043C\u044F\u043D\u0430 \u043D\u0430 \u043F\u0430\u0440\u043E\u043B\u0430",
    "settings.password.detail": "\u0417\u0430\u0449\u0438\u0442\u0435\u0442\u0435 \u0442\u043E\u0432\u0430 \u0443\u0441\u0442\u0440\u043E\u0439\u0441\u0442\u0432\u043E",
    "settings.sites.row": "\u0421\u0432\u044A\u0440\u0437\u0430\u043D\u0438 \u0441\u0430\u0439\u0442\u043E\u0432\u0435",
    "settings.sites.detail": "\u041F\u0440\u0435\u0433\u043B\u0435\u0434\u0430\u0439\u0442\u0435 \u0438\u043B\u0438 \u043F\u0440\u0435\u043A\u044A\u0441\u043D\u0435\u0442\u0435 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
    "settings.recovery.group": "\u0412\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435 \u0438 \u0440\u0430\u0437\u0448\u0438\u0440\u0435\u043D\u0430 \u0441\u0438\u0433\u0443\u0440\u043D\u043E\u0441\u0442",
    "settings.seed.row": "\u0424\u0440\u0430\u0437\u0430 \u0437\u0430 \u0432\u044A\u0437\u0441\u0442\u0430\u043D\u043E\u0432\u044F\u0432\u0430\u043D\u0435",
    "settings.seed.detail": "\u041F\u043E\u043A\u0430\u0436\u0438 \u0441\u043B\u0435\u0434 \u0432\u044A\u0432\u0435\u0436\u0434\u0430\u043D\u0435 \u043D\u0430 \u043F\u0430\u0440\u043E\u043B\u0430\u0442\u0430",
    "settings.keys.row": "\u0427\u0430\u0441\u0442\u043D\u0438 \u043A\u043B\u044E\u0447\u043E\u0432\u0435",
    "settings.keys.detail": "\u0415\u043A\u0441\u043F\u043E\u0440\u0442\u0438\u0440\u0430\u0439\u0442\u0435 \u043A\u043B\u044E\u0447 \u0437\u0430 \u043A\u043E\u043D\u043A\u0440\u0435\u0442\u043D\u0430 \u043C\u0440\u0435\u0436\u0430",
    "settings.passphrase.row": "\u0414\u043E\u043F\u044A\u043B\u043D\u0438\u0442\u0435\u043B\u043D\u0430 \u043F\u0430\u0440\u043E\u043B\u0430",
    "settings.customNetworks.row": "\u041C\u0440\u0435\u0436\u0438 \u0437\u0430 \u0441\u0430\u0439\u0442\u043E\u0432\u0435",
    "settings.customNetworks.detail": "\u0414\u043E\u0431\u0430\u0432\u044F\u0439\u0442\u0435 \u043C\u0440\u0435\u0436\u0438 \u0438 \u0438\u0437\u0431\u0438\u0440\u0430\u0439\u0442\u0435 RPC",
    "settings.rpc.row": "\u041F\u0435\u0440\u0441\u043E\u043D\u0430\u043B\u0438\u0437\u0438\u0440\u0430\u043D RPC",
    "settings.rpc.detail": "\u0418\u0437\u043F\u043E\u043B\u0437\u0432\u0430\u0439\u0442\u0435 \u043F\u0440\u0435\u0434\u043F\u043E\u0447\u0438\u0442\u0430\u043D\u0438\u0442\u0435 \u0434\u043E\u0441\u0442\u0430\u0432\u0447\u0438\u0446\u0438 \u043D\u0430 \u043C\u0440\u0435\u0436\u0430",
    "settings.api.row": "API \u043A\u043B\u044E\u0447\u043E\u0432\u0435",
    "settings.api.detail": "\u0423\u043F\u0440\u0430\u0432\u043B\u044F\u0432\u0430\u0439\u0442\u0435 \u043D\u0435\u0437\u0430\u0434\u044A\u043B\u0436\u0438\u0442\u0435\u043B\u0435\u043D \u0434\u043E\u0441\u0442\u044A\u043F \u043D\u0430 \u0434\u043E\u0441\u0442\u0430\u0432\u0447\u0438\u0446\u0438",
    "settings.devnets.row": "\u041C\u0440\u0435\u0436\u0438 \u0437\u0430 \u0440\u0430\u0437\u0440\u0430\u0431\u043E\u0442\u0447\u0438\u0446\u0438",
    "settings.devnets.detail": "\u0421\u043F\u0440\u0430\u0432\u043E\u0447\u043D\u0438 \u0440\u044A\u043A\u043E\u0432\u043E\u0434\u0441\u0442\u0432\u0430 \u0437\u0430 devnet \u0438 testnet",
    "settings.network.group": "\u041C\u0440\u0435\u0436\u0430 \u0437\u0430 \u0432\u0440\u044A\u0437\u043A\u0430 \u043D\u0430 \u043F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F",
    "settings.network.row": "\u041F\u0440\u0438\u043B\u043E\u0436\u0435\u043D\u0438\u044F, \u0441\u044A\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u0438 \u0441\u044A\u0441 Solana",
    "settings.xdex.row": "\u0421\u044A\u0432\u043C\u0435\u0441\u0442\u0438\u043C\u043E\u0441\u0442 \u043D\u0430 \u0432\u0440\u044A\u0437\u043A\u0430\u0442\u0430 \u0441 XDEX",
    "settings.xdex.detail": "\u0418\u0437\u043A\u043B\u044E\u0447\u0435\u043D\u043E \u043F\u043E \u043F\u043E\u0434\u0440\u0430\u0437\u0431\u0438\u0440\u0430\u043D\u0435 \xB7 \u0441\u0432\u044A\u0440\u0437\u0432\u0430\u043D\u0435 \u0447\u0440\u0435\u0437 Backpack",
    "settings.about.publisher": "Starport \u0441\u0435 \u0438\u0437\u0434\u0430\u0432\u0430 \u043E\u0442 Starport LLC.",
    "settings.website.row": "\u0423\u0435\u0431\u0441\u0430\u0439\u0442 \u043D\u0430 \u043F\u0440\u043E\u0434\u0443\u043A\u0442\u0430",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0410\u043A\u0442\u0443\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u0438 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430",
    "settings.updates.detail": "\u0412\u0435\u0440\u0441\u0438\u044F, \u0430\u0432\u0442\u043E\u043C\u0430\u0442\u0438\u0447\u043D\u0438 \u0430\u043A\u0442\u0443\u0430\u043B\u0438\u0437\u0430\u0446\u0438\u0438 \u0438 \u0441\u044A\u0441\u0442\u043E\u044F\u043D\u0438\u0435",
    "settings.help.row": "\u041F\u043E\u043C\u043E\u0449 \u0438 \u043F\u043E\u0434\u0434\u0440\u044A\u0436\u043A\u0430",
    "settings.help.detail": "\u0418\u0437\u043F\u0440\u0430\u0449\u0430\u043D\u0435, \u043F\u043E\u043B\u0443\u0447\u0430\u0432\u0430\u043D\u0435, \u0441\u0443\u0430\u043F\u043E\u0432\u0435 \u0438 \u0440\u0435\u0437\u0435\u0440\u0432\u043D\u0438 \u043A\u043E\u043F\u0438\u044F",
    "settings.privacy.row": "\u0418\u0437\u0432\u0435\u0441\u0442\u0438\u0435 \u0437\u0430 \u043F\u043E\u0432\u0435\u0440\u0438\u0442\u0435\u043B\u043D\u043E\u0441\u0442",
    "settings.privacy.detail": "\u041A\u0430\u043A \u0441\u0435 \u043E\u0431\u0440\u0430\u0431\u043E\u0442\u0432\u0430\u0442 \u0434\u0430\u043D\u043D\u0438\u0442\u0435 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430",
    "settings.terms.row": "\u0423\u0441\u043B\u043E\u0432\u0438\u044F \u0438 \u043F\u043E\u0442\u0440\u0435\u0431\u0438\u0442\u0435\u043B\u0441\u043A\u043E \u0441\u043F\u043E\u0440\u0430\u0437\u0443\u043C\u0435\u043D\u0438\u0435",
    "settings.terms.detail": "\u0412 \u0441\u0438\u043B\u0430 \u043E\u0442 2 \u043E\u043A\u0442\u043E\u043C\u0432\u0440\u0438 2026 \u0433.",
    "settings.back": "\u041D\u0430\u0437\u0430\u0434",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u0415\u0437\u0438\u043A \u0438 \u0432\u0430\u043B\u0443\u0442\u0430",
    "display.intro": "\u0418\u0437\u0431\u0435\u0440\u0435\u0442\u0435 \u043A\u0430\u043A \u0441\u0435 \u043F\u043E\u043A\u0430\u0437\u0432\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u044A\u0442 \u0432\u0438. \u0422\u0435\u0437\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438 \u043D\u0435 \u043F\u0440\u043E\u043C\u0435\u043D\u044F\u0442 \u0430\u043A\u0442\u0438\u0432\u0438\u0442\u0435 \u0432\u0438 \u0438\u043B\u0438 \u0441\u0443\u043C\u0438\u0442\u0435 \u043D\u0430 \u0442\u0440\u0430\u043D\u0437\u0430\u043A\u0446\u0438\u0438\u0442\u0435.",
    "display.languageLabel": "\u0415\u0437\u0438\u043A \u0438 \u0440\u0435\u0433\u0438\u043E\u043D",
    "display.previewNote": "\u041F\u0440\u0435\u0432\u043E\u0434\u044A\u0442 \u043D\u0430 \u0438\u043D\u0442\u0435\u0440\u0444\u0435\u0439\u0441\u0430 \u0435 \u0432 \u0445\u043E\u0434. \u0422\u0435\u043A\u0441\u0442 \u0431\u0435\u0437 \u043F\u0440\u0435\u0432\u043E\u0434 \u0441\u0435 \u043F\u043E\u043A\u0430\u0437\u0432\u0430 \u043D\u0430 \u0430\u043D\u0433\u043B\u0438\u0439\u0441\u043A\u0438.",
    "display.currencyLabel": "\u0412\u0430\u043B\u0443\u0442\u0430 \u0437\u0430 \u043F\u043E\u043A\u0430\u0437\u0432\u0430\u043D\u0435 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430",
    "display.currencyNote": "\u0421\u0442\u043E\u0439\u043D\u043E\u0441\u0442\u0438\u0442\u0435 \u043D\u0430 \u043F\u043E\u0440\u0442\u0444\u0435\u0439\u043B\u0430 \u0441\u0430 \u043F\u0440\u0438\u0431\u043B\u0438\u0437\u0438\u0442\u0435\u043B\u043D\u0438. \u041A\u043E\u0442\u0438\u0440\u043E\u0432\u043A\u0438\u0442\u0435 \u0438 \u043B\u0438\u043C\u0438\u0442\u0438\u0442\u0435 \u043D\u0430 \u0442\u0430\u043A\u0441\u0438 \u0437\u0430\u043F\u0430\u0437\u0432\u0430\u0442 \u0438\u0437\u0440\u0438\u0447\u043D\u043E \u043F\u043E\u0441\u043E\u0447\u0435\u043D\u0430\u0442\u0430 \u0441\u0438 \u0432\u0430\u043B\u0443\u0442\u0430. \u041E\u0431\u043C\u0435\u043D\u043D\u0438\u0442\u0435 \u043A\u0443\u0440\u0441\u043E\u0432\u0435 \u0438\u0434\u0432\u0430\u0442 \u043E\u0442 CoinGecko; \u0430\u043A\u043E \u043D\u0435 \u0441\u0430 \u043D\u0430\u043B\u0438\u0447\u043D\u0438, \u0441\u0442\u043E\u0439\u043D\u043E\u0441\u0442\u0438\u0442\u0435 \u0441\u0435 \u043E\u0437\u043D\u0430\u0447\u0430\u0432\u0430\u0442 \u043A\u0430\u0442\u043E USD.",
    "display.save": "\u0417\u0430\u043F\u0430\u0437\u0438 \u043D\u0430\u0441\u0442\u0440\u043E\u0439\u043A\u0438\u0442\u0435"
  };

  // src/locales/hr.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var hr = {
    // ---- shared
    "common.back": "Natrag",
    "common.saved": "Postavke spremljene",
    "common.saveFailed": "Spremanje nije uspjelo. Poku\u0161ajte ponovno.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 odobrenje nov\u010Danika",
    "approval.account": "ra\u010Dun",
    "approval.chain": "mre\u017Ea",
    "approval.undecodedTitle": "Nov\u010Danik nije dekodirao \u2014 pa\u017Eljivo provjerite:",
    "approval.payloadSummary": "Sirovi zahtjev",
    "approval.payloadLabel": "podaci",
    "approval.reject": "Odbij",
    "approval.approve": "Odobri",
    "approval.kind.connect": "\u017Eeli se povezati s va\u0161im nov\u010Danikom",
    "approval.kind.signMessage": "\u017Eeli da potpi\u0161ete poruku",
    "approval.kind.signTransaction": "\u017Eeli da odobrite transakciju",
    "approval.kind.switchChain": "\u017Eeli promijeniti mre\u017Eu va\u0161eg nov\u010Danika (EIP-3326)",
    "approval.kind.addChain": "\u017Eeli dodati prilago\u0111enu EVM mre\u017Eu",
    // ---- onboarding + import
    "onboarding.intro": "Stvorite novi nov\u010Danik ili obnovite postoje\u0107i.",
    "onboarding.create": "Stvori novi nov\u010Danik",
    "onboarding.import": "Uvezi postoje\u0107u frazu",
    "onboarding.advancedPassphrase": "Napredno: dodajte pristupnu frazu (25. rije\u010D)",
    "onboarding.startingEngine": "Pokretanje motora klju\u010Deva\u2026",
    "onboarding.showWords.title": "Va\u0161a fraza za oporavak",
    "onboarding.showWords.warn": "Zapi\u0161ite ovih {count} rije\u010Di na papir, po redu. ONE su nov\u010Danik \u2014 tko ih ima, ima sve, i nitko (ni mi) ih ne mo\u017Ee oporaviti umjesto vas.",
    "onboarding.showWords.done": "Zapisao sam ih",
    "onboarding.verify.title": "Doka\u017Eite to",
    "onboarding.verify.intro": "Unesite tra\u017Eene rije\u010Di iz pisane sigurnosne kopije \u2014 ne iz pam\u0107enja.",
    "onboarding.verify.wordPlaceholder": "Rije\u010D br. {index}",
    "onboarding.verify.showAgain": "Ponovno prika\u017Ei rije\u010Di",
    "onboarding.verify.check": "Provjeri",
    "onboarding.verify.mismatch": "Jedna ili vi\u0161e rije\u010Di se ne podudaraju. Provjerite papirnatu sigurnosnu kopiju.",
    "onboarding.import.title": "Uvezi nov\u010Danik",
    "onboarding.import.placeholder": "Va\u0161a fraza od 12/24 rije\u010Di",
    "onboarding.import.continue": "Nastavi",
    "onboarding.setPassword.title": "Postavite lozinku",
    "onboarding.setPassword.save": "Spremi nov\u010Danik",
    "onboarding.setPassword.encrypting": "\u0160ifriranje\u2026",
    "onboarding.setPassword.deriving": "Izvo\u0111enje adresa\u2026",
    "onboarding.setPassword.mismatch": "Pristupne fraze se ne podudaraju.",
    // ---- send / confirm
    "send.title": "Po\u0161alji",
    "send.intro": "Po\u0161aljite na drugi nov\u010Danik. Uskladite mre\u017Eu s primateljem.",
    "send.network": "Mre\u017Ea",
    "send.recipient": "Adresa primatelja",
    "send.recipientPlaceholder": "Zalijepite adresu nov\u010Danika",
    "send.amountPlaceholder": "Iznos",
    "send.memoPlaceholder": "Memo (XRP polog \u2014 zalijepite s mosta)",
    "send.back": "Natrag",
    "send.reviewAndSend": "Pregledaj i po\u0161alji",
    "send.belowBaseFee": "Ta naknada je ispod trenutne osnovne naknade \u2014 transakcija nikada ne bi bila uklju\u010Dena. Pove\u0107ajte je prije slanja.",
    "send.feeConfirm": "{message}\n\nIpak poslati?",
    "send.confirm": "Poslati {amount} na\n{recipient}\n\nputem {network}?\n\nTo se ne mo\u017Ee poni\u0161titi.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F BEZ MEMO-a. Ako ovo odredi\u0161te zahtijeva memo (most, burza ili adresa za polog), sredstva mogu biti NEPOVRATNA bez njega.",
    "send.thorMinimum": "\n\n\u2139\uFE0F THORChain minimum za {network} je {minimum} \u2014 polog preko mosta ispod toga se vra\u0107a, ne zamjenjuje.",
    // ---- settings hub
    "settings.title": "Postavke",
    "settings.intro": "U\u010Dinite ovaj nov\u010Danik svojim.",
    "settings.section.experience": "Va\u0161e iskustvo",
    "settings.section.security": "Sigurnost i privatnost",
    "settings.section.networks": "Mre\u017Ee i veze",
    "settings.section.about": "O Starportu",
    "settings.display.row": "Jezik i valuta",
    "settings.display.detail": "Postavke prikaza",
    "settings.lock.row": "Automatsko zaklju\u010Davanje",
    "settings.password.row": "Promijeni lozinku",
    "settings.password.detail": "Za\u0161titite ovaj ure\u0111aj",
    "settings.sites.row": "Povezana web-mjesta",
    "settings.sites.detail": "Pregledajte ili odspojite aplikacije",
    "settings.recovery.group": "Oporavak i napredna sigurnost",
    "settings.seed.row": "Fraza za oporavak",
    "settings.seed.detail": "Prika\u017Ei nakon unosa lozinke",
    "settings.keys.row": "Privatni klju\u010Devi",
    "settings.keys.detail": "Izvezite klju\u010D za odre\u0111enu mre\u017Eu",
    "settings.passphrase.row": "Dodatna pristupna fraza",
    "settings.customNetworks.row": "Mre\u017Ee za web-mjesta",
    "settings.customNetworks.detail": "Dodajte mre\u017Ee i odaberite RPC",
    "settings.rpc.row": "Prilago\u0111eni RPC",
    "settings.rpc.detail": "Koristite \u017Eeljene pru\u017Eatelje mre\u017Ee",
    "settings.api.row": "API klju\u010Devi",
    "settings.api.detail": "Upravljajte neobaveznim pristupom pru\u017Eatelja",
    "settings.devnets.row": "Razvojne mre\u017Ee",
    "settings.devnets.detail": "Referentni vodi\u010Di za devnet i testnet",
    "settings.network.group": "Mre\u017Ea veze aplikacija",
    "settings.network.row": "Aplikacije kompatibilne sa Solana",
    "settings.xdex.row": "Kompatibilnost veze XDEX",
    "settings.xdex.detail": "Isklju\u010Deno prema zadanim postavkama \xB7 povezivanje putem Backpacka",
    "settings.about.publisher": "Starport objavljuje Starport LLC.",
    "settings.website.row": "Web-mjesto proizvoda",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "A\u017Euriranja nov\u010Danika",
    "settings.updates.detail": "Verzija, automatska a\u017Euriranja i status a\u017Euriranja",
    "settings.help.row": "Pomo\u0107 i podr\u0161ka",
    "settings.help.detail": "Slanje, primanje, zamjene i sigurnosne kopije",
    "settings.privacy.row": "Obavijest o privatnosti",
    "settings.privacy.detail": "Kako se obra\u0111uju podaci nov\u010Danika",
    "settings.terms.row": "Uvjeti i korisni\u010Dki ugovor",
    "settings.terms.detail": "Na snazi od 2. listopada 2026.",
    "settings.back": "Natrag",
    // ---- Language & currency (display preferences) screen
    "display.title": "Jezik i valuta",
    "display.intro": "Odaberite kako se prikazuje va\u0161 nov\u010Danik. Ove postavke ne mijenjaju va\u0161u imovinu ni iznose transakcija.",
    "display.languageLabel": "Jezik i regija",
    "display.previewNote": "Prijevod su\u010Delja je u tijeku. Tekst bez prijevoda prikazuje se na engleskom.",
    "display.currencyLabel": "Valuta prikaza portfelja",
    "display.currencyNote": "Vrijednosti portfelja su procjene. Te\u010Dajevi i ograni\u010Denja naknada zadr\u017Eavaju izri\u010Dito navedenu valutu. Te\u010Dajevi konverzije dolaze s CoinGecka; ako nisu dostupni, vrijednosti su ozna\u010Dene kao USD.",
    "display.save": "Spremi postavke"
  };

  // src/locales/th.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var th = {
    // ---- shared
    "common.back": "\u0E01\u0E25\u0E31\u0E1A",
    "common.saved": "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E41\u0E25\u0E49\u0E27",
    "common.saveFailed": "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E44\u0E21\u0E48\u0E2A\u0E33\u0E40\u0E23\u0E47\u0E08 \u0E42\u0E1B\u0E23\u0E14\u0E25\u0E2D\u0E07\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u0E01\u0E32\u0E23\u0E2D\u0E19\u0E38\u0E21\u0E31\u0E15\u0E34\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19",
    "approval.account": "\u0E1A\u0E31\u0E0D\u0E0A\u0E35",
    "approval.chain": "\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22",
    "approval.undecodedTitle": "\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E16\u0E2D\u0E14\u0E23\u0E2B\u0E31\u0E2A \u2014 \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E23\u0E30\u0E21\u0E31\u0E14\u0E23\u0E30\u0E27\u0E31\u0E07:",
    "approval.payloadSummary": "\u0E04\u0E33\u0E02\u0E2D\u0E41\u0E1A\u0E1A\u0E14\u0E34\u0E1A",
    "approval.payloadLabel": "\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25",
    "approval.reject": "\u0E1B\u0E0F\u0E34\u0E40\u0E2A\u0E18",
    "approval.approve": "\u0E2D\u0E19\u0E38\u0E21\u0E31\u0E15\u0E34",
    "approval.kind.connect": "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E01\u0E31\u0E1A\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "approval.kind.signMessage": "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E43\u0E2B\u0E49\u0E04\u0E38\u0E13\u0E25\u0E07\u0E19\u0E32\u0E21\u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21",
    "approval.kind.signTransaction": "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E43\u0E2B\u0E49\u0E04\u0E38\u0E13\u0E2D\u0E19\u0E38\u0E21\u0E31\u0E15\u0E34\u0E18\u0E38\u0E23\u0E01\u0E23\u0E23\u0E21",
    "approval.kind.switchChain": "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E2A\u0E25\u0E31\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13 (EIP-3326)",
    "approval.kind.addChain": "\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22 EVM \u0E17\u0E35\u0E48\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07",
    // ---- onboarding + import
    "onboarding.intro": "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E43\u0E2B\u0E21\u0E48\u0E2B\u0E23\u0E37\u0E2D\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E2D\u0E31\u0E19\u0E17\u0E35\u0E48\u0E21\u0E35\u0E2D\u0E22\u0E39\u0E48",
    "onboarding.create": "\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E43\u0E2B\u0E21\u0E48",
    "onboarding.import": "\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32\u0E27\u0E25\u0E35\u0E17\u0E35\u0E48\u0E21\u0E35\u0E2D\u0E22\u0E39\u0E48",
    "onboarding.advancedPassphrase": "\u0E02\u0E31\u0E49\u0E19\u0E2A\u0E39\u0E07: \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E27\u0E25\u0E35\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19 (\u0E04\u0E33\u0E17\u0E35\u0E48 25)",
    "onboarding.startingEngine": "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19\u0E01\u0E25\u0E44\u0E01\u0E04\u0E35\u0E22\u0E4C\u2026",
    "onboarding.showWords.title": "\u0E27\u0E25\u0E35\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "onboarding.showWords.warn": "\u0E08\u0E14\u0E04\u0E33 {count} \u0E04\u0E33\u0E19\u0E35\u0E49\u0E25\u0E07\u0E1A\u0E19\u0E01\u0E23\u0E30\u0E14\u0E32\u0E29\u0E15\u0E32\u0E21\u0E25\u0E33\u0E14\u0E31\u0E1A \u0E04\u0E33\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E19\u0E35\u0E49\u0E04\u0E37\u0E2D\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19 \u2014 \u0E43\u0E04\u0E23\u0E21\u0E35\u0E04\u0E33\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E19\u0E35\u0E49\u0E01\u0E47\u0E21\u0E35\u0E17\u0E38\u0E01\u0E2D\u0E22\u0E48\u0E32\u0E07 \u0E41\u0E25\u0E30\u0E44\u0E21\u0E48\u0E21\u0E35\u0E43\u0E04\u0E23 (\u0E23\u0E27\u0E21\u0E16\u0E36\u0E07\u0E40\u0E23\u0E32) \u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E43\u0E2B\u0E49\u0E04\u0E38\u0E13\u0E44\u0E14\u0E49",
    "onboarding.showWords.done": "\u0E09\u0E31\u0E19\u0E08\u0E14\u0E44\u0E27\u0E49\u0E41\u0E25\u0E49\u0E27",
    "onboarding.verify.title": "\u0E1E\u0E34\u0E2A\u0E39\u0E08\u0E19\u0E4C\u0E2A\u0E34",
    "onboarding.verify.intro": "\u0E1B\u0E49\u0E2D\u0E19\u0E04\u0E33\u0E17\u0E35\u0E48\u0E23\u0E49\u0E2D\u0E07\u0E02\u0E2D\u0E08\u0E32\u0E01\u0E2A\u0E33\u0E40\u0E19\u0E32\u0E2A\u0E33\u0E23\u0E2D\u0E07\u0E17\u0E35\u0E48\u0E40\u0E02\u0E35\u0E22\u0E19\u0E44\u0E27\u0E49 \u2014 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E08\u0E32\u0E01\u0E04\u0E27\u0E32\u0E21\u0E08\u0E33",
    "onboarding.verify.wordPlaceholder": "\u0E04\u0E33\u0E17\u0E35\u0E48 #{index}",
    "onboarding.verify.showAgain": "\u0E41\u0E2A\u0E14\u0E07\u0E04\u0E33\u0E2D\u0E35\u0E01\u0E04\u0E23\u0E31\u0E49\u0E07",
    "onboarding.verify.check": "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A",
    "onboarding.verify.mismatch": "\u0E21\u0E35\u0E04\u0E33\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E19\u0E49\u0E2D\u0E22\u0E2B\u0E19\u0E36\u0E48\u0E07\u0E04\u0E33\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19 \u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2A\u0E33\u0E40\u0E19\u0E32\u0E2A\u0E33\u0E23\u0E2D\u0E07\u0E1A\u0E19\u0E01\u0E23\u0E30\u0E14\u0E32\u0E29\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "onboarding.import.title": "\u0E19\u0E33\u0E40\u0E02\u0E49\u0E32\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19",
    "onboarding.import.placeholder": "\u0E27\u0E25\u0E35 12/24 \u0E04\u0E33\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "onboarding.import.continue": "\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23\u0E15\u0E48\u0E2D",
    "onboarding.setPassword.title": "\u0E15\u0E31\u0E49\u0E07\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19",
    "onboarding.setPassword.save": "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19",
    "onboarding.setPassword.encrypting": "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E40\u0E02\u0E49\u0E32\u0E23\u0E2B\u0E31\u0E2A\u2026",
    "onboarding.setPassword.deriving": "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E2A\u0E23\u0E49\u0E32\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u2026",
    "onboarding.setPassword.mismatch": "\u0E27\u0E25\u0E35\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E44\u0E21\u0E48\u0E15\u0E23\u0E07\u0E01\u0E31\u0E19",
    // ---- send / confirm
    "send.title": "\u0E2A\u0E48\u0E07",
    "send.intro": "\u0E2A\u0E48\u0E07\u0E44\u0E1B\u0E22\u0E31\u0E07\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E2D\u0E37\u0E48\u0E19 \u0E08\u0E31\u0E1A\u0E04\u0E39\u0E48\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E01\u0E31\u0E1A\u0E1C\u0E39\u0E49\u0E23\u0E31\u0E1A",
    "send.network": "\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22",
    "send.recipient": "\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E1C\u0E39\u0E49\u0E23\u0E31\u0E1A",
    "send.recipientPlaceholder": "\u0E27\u0E32\u0E07\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19",
    "send.amountPlaceholder": "\u0E08\u0E33\u0E19\u0E27\u0E19",
    "send.memoPlaceholder": "Memo (\u0E40\u0E07\u0E34\u0E19\u0E1D\u0E32\u0E01 XRP \u2014 \u0E27\u0E32\u0E07\u0E08\u0E32\u0E01\u0E1A\u0E23\u0E34\u0E14\u0E08\u0E4C)",
    "send.back": "\u0E01\u0E25\u0E31\u0E1A",
    "send.reviewAndSend": "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E41\u0E25\u0E30\u0E2A\u0E48\u0E07",
    "send.belowBaseFee": "\u0E04\u0E48\u0E32\u0E18\u0E23\u0E23\u0E21\u0E40\u0E19\u0E35\u0E22\u0E21\u0E19\u0E31\u0E49\u0E19\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E04\u0E48\u0E32\u0E18\u0E23\u0E23\u0E21\u0E40\u0E19\u0E35\u0E22\u0E21\u0E1E\u0E37\u0E49\u0E19\u0E10\u0E32\u0E19\u0E1B\u0E31\u0E08\u0E08\u0E38\u0E1A\u0E31\u0E19 \u2014 \u0E18\u0E38\u0E23\u0E01\u0E23\u0E23\u0E21\u0E08\u0E30\u0E44\u0E21\u0E48\u0E16\u0E39\u0E01\u0E1A\u0E23\u0E23\u0E08\u0E38\u0E40\u0E25\u0E22 \u0E40\u0E1E\u0E34\u0E48\u0E21\u0E01\u0E48\u0E2D\u0E19\u0E2A\u0E48\u0E07",
    "send.feeConfirm": "{message}\n\n\u0E2A\u0E48\u0E07\u0E15\u0E48\u0E2D\u0E44\u0E1B\u0E2B\u0E23\u0E37\u0E2D\u0E44\u0E21\u0E48?",
    "send.confirm": "\u0E2A\u0E48\u0E07 {amount} \u0E44\u0E1B\u0E22\u0E31\u0E07\n{recipient}\n\n\u0E1C\u0E48\u0E32\u0E19 {network}?\n\n\u0E01\u0E32\u0E23\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E22\u0E49\u0E2D\u0E19\u0E01\u0E25\u0E31\u0E1A\u0E44\u0E14\u0E49{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E41\u0E19\u0E1A MEMO \u0E2B\u0E32\u0E01\u0E1B\u0E25\u0E32\u0E22\u0E17\u0E32\u0E07\u0E19\u0E35\u0E49\u0E15\u0E49\u0E2D\u0E07\u0E43\u0E0A\u0E49 memo (\u0E1A\u0E23\u0E34\u0E14\u0E08\u0E4C \u0E01\u0E23\u0E30\u0E14\u0E32\u0E19\u0E0B\u0E37\u0E49\u0E2D\u0E02\u0E32\u0E22 \u0E2B\u0E23\u0E37\u0E2D\u0E17\u0E35\u0E48\u0E2D\u0E22\u0E39\u0E48\u0E1D\u0E32\u0E01) \u0E40\u0E07\u0E34\u0E19\u0E2D\u0E32\u0E08\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E2B\u0E32\u0E01\u0E44\u0E21\u0E48\u0E21\u0E35",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u0E02\u0E31\u0E49\u0E19\u0E15\u0E48\u0E33\u0E02\u0E2D\u0E07 THORChain \u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A {network} \u0E04\u0E37\u0E2D {minimum} \u2014 \u0E40\u0E07\u0E34\u0E19\u0E1D\u0E32\u0E01\u0E1C\u0E48\u0E32\u0E19\u0E1A\u0E23\u0E34\u0E14\u0E08\u0E4C\u0E17\u0E35\u0E48\u0E15\u0E48\u0E33\u0E01\u0E27\u0E48\u0E32\u0E19\u0E31\u0E49\u0E19\u0E08\u0E30\u0E16\u0E39\u0E01\u0E04\u0E37\u0E19 \u0E44\u0E21\u0E48\u0E43\u0E0A\u0E48\u0E41\u0E25\u0E01\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19",
    // ---- settings hub
    "settings.title": "\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32",
    "settings.intro": "\u0E17\u0E33\u0E43\u0E2B\u0E49\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E19\u0E35\u0E49\u0E40\u0E1B\u0E47\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "settings.section.experience": "\u0E1B\u0E23\u0E30\u0E2A\u0E1A\u0E01\u0E32\u0E23\u0E13\u0E4C\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "settings.section.security": "\u0E04\u0E27\u0E32\u0E21\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E15\u0E31\u0E27",
    "settings.section.networks": "\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D",
    "settings.section.about": "\u0E40\u0E01\u0E35\u0E48\u0E22\u0E27\u0E01\u0E31\u0E1A Starport",
    "settings.display.row": "\u0E20\u0E32\u0E29\u0E32\u0E41\u0E25\u0E30\u0E2A\u0E01\u0E38\u0E25\u0E40\u0E07\u0E34\u0E19",
    "settings.display.detail": "\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E01\u0E32\u0E23\u0E41\u0E2A\u0E14\u0E07\u0E1C\u0E25",
    "settings.lock.row": "\u0E25\u0E47\u0E2D\u0E01\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34",
    "settings.password.row": "\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19",
    "settings.password.detail": "\u0E1B\u0E01\u0E1B\u0E49\u0E2D\u0E07\u0E2D\u0E38\u0E1B\u0E01\u0E23\u0E13\u0E4C\u0E19\u0E35\u0E49",
    "settings.sites.row": "\u0E44\u0E0B\u0E15\u0E4C\u0E17\u0E35\u0E48\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D",
    "settings.sites.detail": "\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A\u0E2B\u0E23\u0E37\u0E2D\u0E15\u0E31\u0E14\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2D\u0E1B",
    "settings.recovery.group": "\u0E01\u0E32\u0E23\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19\u0E41\u0E25\u0E30\u0E04\u0E27\u0E32\u0E21\u0E1B\u0E25\u0E2D\u0E14\u0E20\u0E31\u0E22\u0E02\u0E31\u0E49\u0E19\u0E2A\u0E39\u0E07",
    "settings.seed.row": "\u0E27\u0E25\u0E35\u0E01\u0E39\u0E49\u0E04\u0E37\u0E19",
    "settings.seed.detail": "\u0E14\u0E39\u0E2B\u0E25\u0E31\u0E07\u0E08\u0E32\u0E01\u0E1B\u0E49\u0E2D\u0E19\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19",
    "settings.keys.row": "\u0E04\u0E35\u0E22\u0E4C\u0E2A\u0E48\u0E27\u0E19\u0E15\u0E31\u0E27",
    "settings.keys.detail": "\u0E2A\u0E48\u0E07\u0E2D\u0E2D\u0E01\u0E04\u0E35\u0E22\u0E4C\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38",
    "settings.passphrase.row": "\u0E27\u0E25\u0E35\u0E23\u0E2B\u0E31\u0E2A\u0E1C\u0E48\u0E32\u0E19\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E15\u0E34\u0E21",
    "settings.customNetworks.row": "\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E2A\u0E33\u0E2B\u0E23\u0E31\u0E1A\u0E40\u0E27\u0E47\u0E1A\u0E44\u0E0B\u0E15\u0E4C",
    "settings.customNetworks.detail": "\u0E40\u0E1E\u0E34\u0E48\u0E21\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E41\u0E25\u0E30\u0E40\u0E25\u0E37\u0E2D\u0E01 RPC",
    "settings.rpc.row": "RPC \u0E17\u0E35\u0E48\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E40\u0E2D\u0E07",
    "settings.rpc.detail": "\u0E43\u0E0A\u0E49\u0E1C\u0E39\u0E49\u0E43\u0E2B\u0E49\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E17\u0E35\u0E48\u0E04\u0E38\u0E13\u0E15\u0E49\u0E2D\u0E07\u0E01\u0E32\u0E23",
    "settings.api.row": "\u0E04\u0E35\u0E22\u0E4C API",
    "settings.api.detail": "\u0E08\u0E31\u0E14\u0E01\u0E32\u0E23\u0E01\u0E32\u0E23\u0E40\u0E02\u0E49\u0E32\u0E16\u0E36\u0E07\u0E02\u0E2D\u0E07\u0E1C\u0E39\u0E49\u0E43\u0E2B\u0E49\u0E1A\u0E23\u0E34\u0E01\u0E32\u0E23\u0E40\u0E2A\u0E23\u0E34\u0E21",
    "settings.devnets.row": "\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E19\u0E31\u0E01\u0E1E\u0E31\u0E12\u0E19\u0E32",
    "settings.devnets.detail": "\u0E04\u0E39\u0E48\u0E21\u0E37\u0E2D\u0E2D\u0E49\u0E32\u0E07\u0E2D\u0E34\u0E07 devnet \u0E41\u0E25\u0E30 testnet",
    "settings.network.group": "\u0E40\u0E04\u0E23\u0E37\u0E2D\u0E02\u0E48\u0E32\u0E22\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E41\u0E2D\u0E1B",
    "settings.network.row": "\u0E41\u0E2D\u0E1B\u0E17\u0E35\u0E48\u0E40\u0E02\u0E49\u0E32\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49\u0E01\u0E31\u0E1A Solana",
    "settings.xdex.row": "\u0E04\u0E27\u0E32\u0E21\u0E40\u0E02\u0E49\u0E32\u0E01\u0E31\u0E19\u0E44\u0E14\u0E49\u0E02\u0E2D\u0E07\u0E01\u0E32\u0E23\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D XDEX",
    "settings.xdex.detail": "\u0E1B\u0E34\u0E14\u0E42\u0E14\u0E22\u0E04\u0E48\u0E32\u0E40\u0E23\u0E34\u0E48\u0E21\u0E15\u0E49\u0E19 \xB7 \u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E1C\u0E48\u0E32\u0E19 Backpack",
    "settings.about.publisher": "Starport \u0E40\u0E1C\u0E22\u0E41\u0E1E\u0E23\u0E48\u0E42\u0E14\u0E22 Starport LLC",
    "settings.website.row": "\u0E40\u0E27\u0E47\u0E1A\u0E44\u0E0B\u0E15\u0E4C\u0E1C\u0E25\u0E34\u0E15\u0E20\u0E31\u0E13\u0E11\u0E4C",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19",
    "settings.updates.detail": "\u0E40\u0E27\u0E2D\u0E23\u0E4C\u0E0A\u0E31\u0E19 \u0E01\u0E32\u0E23\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15\u0E2D\u0E31\u0E15\u0E42\u0E19\u0E21\u0E31\u0E15\u0E34 \u0E41\u0E25\u0E30\u0E2A\u0E16\u0E32\u0E19\u0E30\u0E01\u0E32\u0E23\u0E2D\u0E31\u0E1B\u0E40\u0E14\u0E15",
    "settings.help.row": "\u0E04\u0E27\u0E32\u0E21\u0E0A\u0E48\u0E27\u0E22\u0E40\u0E2B\u0E25\u0E37\u0E2D\u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E2A\u0E19\u0E31\u0E1A\u0E2A\u0E19\u0E38\u0E19",
    "settings.help.detail": "\u0E01\u0E32\u0E23\u0E2A\u0E48\u0E07 \u0E01\u0E32\u0E23\u0E23\u0E31\u0E1A \u0E01\u0E32\u0E23\u0E41\u0E25\u0E01\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19 \u0E41\u0E25\u0E30\u0E01\u0E32\u0E23\u0E2A\u0E33\u0E23\u0E2D\u0E07\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25",
    "settings.privacy.row": "\u0E1B\u0E23\u0E30\u0E01\u0E32\u0E28\u0E04\u0E27\u0E32\u0E21\u0E40\u0E1B\u0E47\u0E19\u0E2A\u0E48\u0E27\u0E19\u0E15\u0E31\u0E27",
    "settings.privacy.detail": "\u0E27\u0E34\u0E18\u0E35\u0E08\u0E31\u0E14\u0E01\u0E32\u0E23\u0E02\u0E49\u0E2D\u0E21\u0E39\u0E25\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19",
    "settings.terms.row": "\u0E02\u0E49\u0E2D\u0E01\u0E33\u0E2B\u0E19\u0E14\u0E41\u0E25\u0E30\u0E02\u0E49\u0E2D\u0E15\u0E01\u0E25\u0E07\u0E1C\u0E39\u0E49\u0E43\u0E0A\u0E49",
    "settings.terms.detail": "\u0E21\u0E35\u0E1C\u0E25\u0E15\u0E31\u0E49\u0E07\u0E41\u0E15\u0E48\u0E27\u0E31\u0E19\u0E17\u0E35\u0E48 2 \u0E15\u0E38\u0E25\u0E32\u0E04\u0E21 2026",
    "settings.back": "\u0E01\u0E25\u0E31\u0E1A",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u0E20\u0E32\u0E29\u0E32\u0E41\u0E25\u0E30\u0E2A\u0E01\u0E38\u0E25\u0E40\u0E07\u0E34\u0E19",
    "display.intro": "\u0E40\u0E25\u0E37\u0E2D\u0E01\u0E27\u0E48\u0E32\u0E01\u0E23\u0E30\u0E40\u0E1B\u0E4B\u0E32\u0E40\u0E07\u0E34\u0E19\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13\u0E41\u0E2A\u0E14\u0E07\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E44\u0E23 \u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32\u0E40\u0E2B\u0E25\u0E48\u0E32\u0E19\u0E35\u0E49\u0E44\u0E21\u0E48\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E2A\u0E34\u0E19\u0E17\u0E23\u0E31\u0E1E\u0E22\u0E4C\u0E2B\u0E23\u0E37\u0E2D\u0E08\u0E33\u0E19\u0E27\u0E19\u0E18\u0E38\u0E23\u0E01\u0E23\u0E23\u0E21\u0E02\u0E2D\u0E07\u0E04\u0E38\u0E13",
    "display.languageLabel": "\u0E20\u0E32\u0E29\u0E32\u0E41\u0E25\u0E30\u0E20\u0E39\u0E21\u0E34\u0E20\u0E32\u0E04",
    "display.previewNote": "\u0E01\u0E33\u0E25\u0E31\u0E07\u0E14\u0E33\u0E40\u0E19\u0E34\u0E19\u0E01\u0E32\u0E23\u0E41\u0E1B\u0E25\u0E2D\u0E34\u0E19\u0E40\u0E17\u0E2D\u0E23\u0E4C\u0E40\u0E1F\u0E0B \u0E02\u0E49\u0E2D\u0E04\u0E27\u0E32\u0E21\u0E17\u0E35\u0E48\u0E44\u0E21\u0E48\u0E21\u0E35\u0E01\u0E32\u0E23\u0E41\u0E1B\u0E25\u0E08\u0E30\u0E41\u0E2A\u0E14\u0E07\u0E40\u0E1B\u0E47\u0E19\u0E20\u0E32\u0E29\u0E32\u0E2D\u0E31\u0E07\u0E01\u0E24\u0E29",
    "display.currencyLabel": "\u0E2A\u0E01\u0E38\u0E25\u0E40\u0E07\u0E34\u0E19\u0E17\u0E35\u0E48\u0E41\u0E2A\u0E14\u0E07\u0E43\u0E19\u0E1E\u0E2D\u0E23\u0E4C\u0E15\u0E42\u0E1F\u0E25\u0E34\u0E42\u0E2D",
    "display.currencyNote": "\u0E21\u0E39\u0E25\u0E04\u0E48\u0E32\u0E1E\u0E2D\u0E23\u0E4C\u0E15\u0E42\u0E1F\u0E25\u0E34\u0E42\u0E2D\u0E40\u0E1B\u0E47\u0E19\u0E01\u0E32\u0E23\u0E1B\u0E23\u0E30\u0E21\u0E32\u0E13\u0E01\u0E32\u0E23 \u0E23\u0E32\u0E04\u0E32\u0E41\u0E25\u0E30\u0E02\u0E35\u0E14\u0E08\u0E33\u0E01\u0E31\u0E14\u0E04\u0E48\u0E32\u0E18\u0E23\u0E23\u0E21\u0E40\u0E19\u0E35\u0E22\u0E21\u0E04\u0E07\u0E2A\u0E01\u0E38\u0E25\u0E40\u0E07\u0E34\u0E19\u0E17\u0E35\u0E48\u0E23\u0E30\u0E1A\u0E38\u0E44\u0E27\u0E49\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E0A\u0E31\u0E14\u0E40\u0E08\u0E19 \u0E2D\u0E31\u0E15\u0E23\u0E32\u0E41\u0E25\u0E01\u0E40\u0E1B\u0E25\u0E35\u0E48\u0E22\u0E19\u0E21\u0E32\u0E08\u0E32\u0E01 CoinGecko \u0E2B\u0E32\u0E01\u0E44\u0E21\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19 \u0E04\u0E48\u0E32\u0E08\u0E30\u0E16\u0E39\u0E01\u0E23\u0E30\u0E1A\u0E38\u0E40\u0E1B\u0E47\u0E19 USD",
    "display.save": "\u0E1A\u0E31\u0E19\u0E17\u0E36\u0E01\u0E01\u0E32\u0E23\u0E15\u0E31\u0E49\u0E07\u0E04\u0E48\u0E32"
  };

  // src/locales/id.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var id = {
    // ---- shared
    "common.back": "Kembali",
    "common.saved": "Preferensi disimpan",
    "common.saveFailed": "Tidak dapat menyimpan. Silakan coba lagi.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 persetujuan dompet",
    "approval.account": "akun",
    "approval.chain": "jaringan",
    "approval.undecodedTitle": "Tidak didekode oleh dompet \u2014 periksa dengan teliti:",
    "approval.payloadSummary": "Permintaan mentah",
    "approval.payloadLabel": "muatan",
    "approval.reject": "Tolak",
    "approval.approve": "Setujui",
    "approval.kind.connect": "ingin terhubung ke dompet Anda",
    "approval.kind.signMessage": "ingin Anda menandatangani pesan",
    "approval.kind.signTransaction": "ingin Anda menyetujui transaksi",
    "approval.kind.switchChain": "ingin mengganti jaringan dompet Anda (EIP-3326)",
    "approval.kind.addChain": "ingin menambahkan jaringan EVM kustom",
    // ---- onboarding + import
    "onboarding.intro": "Buat dompet baru atau pulihkan yang sudah ada.",
    "onboarding.create": "Buat dompet baru",
    "onboarding.import": "Impor frasa yang ada",
    "onboarding.advancedPassphrase": "Lanjutan: tambahkan frasa sandi (kata ke-25)",
    "onboarding.startingEngine": "Memulai mesin kunci\u2026",
    "onboarding.showWords.title": "Frasa pemulihan Anda",
    "onboarding.showWords.warn": "Tulis {count} kata ini di kertas, secara berurutan. Kata-kata inilah dompetnya \u2014 siapa pun yang memilikinya memiliki segalanya, dan tidak ada seorang pun (termasuk kami) yang dapat memulihkannya untuk Anda.",
    "onboarding.showWords.done": "Saya sudah menuliskannya",
    "onboarding.verify.title": "Buktikan",
    "onboarding.verify.intro": "Masukkan kata-kata yang diminta dari cadangan tertulis Anda \u2014 bukan dari ingatan.",
    "onboarding.verify.wordPlaceholder": "Kata #{index}",
    "onboarding.verify.showAgain": "Tampilkan kata lagi",
    "onboarding.verify.check": "Verifikasi",
    "onboarding.verify.mismatch": "Satu atau beberapa kata tidak cocok. Periksa cadangan kertas Anda.",
    "onboarding.import.title": "Impor dompet",
    "onboarding.import.placeholder": "Frasa 12/24 kata Anda",
    "onboarding.import.continue": "Lanjutkan",
    "onboarding.setPassword.title": "Tetapkan kata sandi",
    "onboarding.setPassword.save": "Simpan dompet",
    "onboarding.setPassword.encrypting": "Mengenkripsi\u2026",
    "onboarding.setPassword.deriving": "Menurunkan alamat\u2026",
    "onboarding.setPassword.mismatch": "Frasa sandi tidak cocok.",
    // ---- send / confirm
    "send.title": "Kirim",
    "send.intro": "Kirim ke dompet lain. Cocokkan jaringan dengan penerima.",
    "send.network": "Jaringan",
    "send.recipient": "Alamat penerima",
    "send.recipientPlaceholder": "Tempel alamat dompet",
    "send.amountPlaceholder": "Jumlah",
    "send.memoPlaceholder": "Memo (setoran XRP \u2014 tempel dari bridge)",
    "send.back": "Kembali",
    "send.reviewAndSend": "Tinjau & kirim",
    "send.belowBaseFee": "Biaya itu di bawah biaya dasar saat ini \u2014 transaksi tidak akan pernah disertakan. Naikkan sebelum mengirim.",
    "send.feeConfirm": "{message}\n\nTetap kirim?",
    "send.confirm": "Kirim {amount} ke\n{recipient}\n\nmelalui {network}?\n\nIni tidak dapat dibatalkan.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F TIDAK ADA MEMO terlampir. Jika tujuan ini memerlukan memo (bridge, bursa, atau alamat setoran), dana mungkin TIDAK DAPAT DIPULIHKAN tanpa itu.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Minimum THORChain untuk {network} adalah {minimum} \u2014 setoran bridge di bawahnya dikembalikan, bukan ditukar.",
    // ---- settings hub
    "settings.title": "Pengaturan",
    "settings.intro": "Jadikan dompet ini milik Anda.",
    "settings.section.experience": "Pengalaman Anda",
    "settings.section.security": "Keamanan & privasi",
    "settings.section.networks": "Jaringan & koneksi",
    "settings.section.about": "Tentang Starport",
    "settings.display.row": "Bahasa & mata uang",
    "settings.display.detail": "Preferensi tampilan",
    "settings.lock.row": "Kunci otomatis",
    "settings.password.row": "Ubah kata sandi",
    "settings.password.detail": "Lindungi perangkat ini",
    "settings.sites.row": "Situs terhubung",
    "settings.sites.detail": "Tinjau atau putuskan aplikasi",
    "settings.recovery.group": "Pemulihan & keamanan lanjutan",
    "settings.seed.row": "Frasa pemulihan",
    "settings.seed.detail": "Lihat setelah memasukkan kata sandi",
    "settings.keys.row": "Kunci privat",
    "settings.keys.detail": "Ekspor kunci untuk jaringan tertentu",
    "settings.passphrase.row": "Frasa sandi tambahan",
    "settings.customNetworks.row": "Jaringan untuk situs web",
    "settings.customNetworks.detail": "Tambahkan jaringan dan pilih RPC",
    "settings.rpc.row": "RPC kustom",
    "settings.rpc.detail": "Gunakan penyedia jaringan pilihan Anda",
    "settings.api.row": "Kunci API",
    "settings.api.detail": "Kelola akses penyedia opsional",
    "settings.devnets.row": "Jaringan pengembang",
    "settings.devnets.detail": "Panduan referensi devnet & testnet",
    "settings.network.group": "Jaringan koneksi aplikasi",
    "settings.network.row": "Aplikasi kompatibel Solana",
    "settings.xdex.row": "Kompatibilitas koneksi XDEX",
    "settings.xdex.detail": "Nonaktif secara default \xB7 hubungkan melalui Backpack",
    "settings.about.publisher": "Starport diterbitkan oleh Starport LLC.",
    "settings.website.row": "Situs web produk",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Pembaruan dompet",
    "settings.updates.detail": "Versi, pembaruan otomatis, dan status pembaruan",
    "settings.help.row": "Bantuan & dukungan",
    "settings.help.detail": "Mengirim, menerima, swap, dan cadangan",
    "settings.privacy.row": "Pemberitahuan privasi",
    "settings.privacy.detail": "Bagaimana data dompet ditangani",
    "settings.terms.row": "Ketentuan & perjanjian pengguna",
    "settings.terms.detail": "Berlaku 2 Oktober 2026",
    "settings.back": "Kembali",
    // ---- Language & currency (display preferences) screen
    "display.title": "Bahasa & mata uang",
    "display.intro": "Pilih bagaimana dompet Anda ditampilkan. Pengaturan ini tidak mengubah aset atau jumlah transaksi Anda.",
    "display.languageLabel": "Bahasa & wilayah",
    "display.previewNote": "Terjemahan antarmuka sedang berlangsung. Teks tanpa terjemahan ditampilkan dalam bahasa Inggris.",
    "display.currencyLabel": "Mata uang tampilan portofolio",
    "display.currencyNote": "Nilai portofolio adalah perkiraan. Kuotasi dan batas biaya mempertahankan mata uang yang dinyatakan secara eksplisit. Nilai tukar berasal dari CoinGecko; jika tidak tersedia, nilai diberi label USD.",
    "display.save": "Simpan preferensi"
  };

  // src/locales/ms.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ms = {
    // ---- shared
    "common.back": "Kembali",
    "common.saved": "Keutamaan disimpan",
    "common.saveFailed": "Tidak dapat menyimpan. Sila cuba lagi.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 kelulusan dompet",
    "approval.account": "akaun",
    "approval.chain": "rangkaian",
    "approval.undecodedTitle": "Tidak dinyahkod oleh dompet \u2014 periksa dengan teliti:",
    "approval.payloadSummary": "Permintaan mentah",
    "approval.payloadLabel": "muatan",
    "approval.reject": "Tolak",
    "approval.approve": "Luluskan",
    "approval.kind.connect": "ingin menyambung ke dompet anda",
    "approval.kind.signMessage": "ingin anda menandatangani mesej",
    "approval.kind.signTransaction": "ingin anda meluluskan transaksi",
    "approval.kind.switchChain": "ingin menukar rangkaian dompet anda (EIP-3326)",
    "approval.kind.addChain": "ingin menambah rangkaian EVM tersuai",
    // ---- onboarding + import
    "onboarding.intro": "Cipta dompet baharu atau pulihkan yang sedia ada.",
    "onboarding.create": "Cipta dompet baharu",
    "onboarding.import": "Import frasa sedia ada",
    "onboarding.advancedPassphrase": "Lanjutan: tambah frasa laluan (kata ke-25)",
    "onboarding.startingEngine": "Memulakan enjin kunci\u2026",
    "onboarding.showWords.title": "Frasa pemulihan anda",
    "onboarding.showWords.warn": "Tulis {count} perkataan ini di atas kertas, mengikut urutan. Inilah dompetnya \u2014 sesiapa yang memilikinya memiliki segala-galanya, dan tiada sesiapa (termasuk kami) boleh memulihkannya untuk anda.",
    "onboarding.showWords.done": "Saya telah menuliskannya",
    "onboarding.verify.title": "Buktikan",
    "onboarding.verify.intro": "Masukkan perkataan yang diminta daripada sandaran bertulis anda \u2014 bukan daripada ingatan.",
    "onboarding.verify.wordPlaceholder": "Perkataan #{index}",
    "onboarding.verify.showAgain": "Tunjuk perkataan lagi",
    "onboarding.verify.check": "Sahkan",
    "onboarding.verify.mismatch": "Satu atau lebih perkataan tidak sepadan. Periksa sandaran kertas anda.",
    "onboarding.import.title": "Import dompet",
    "onboarding.import.placeholder": "Frasa 12/24 perkataan anda",
    "onboarding.import.continue": "Teruskan",
    "onboarding.setPassword.title": "Tetapkan kata laluan",
    "onboarding.setPassword.save": "Simpan dompet",
    "onboarding.setPassword.encrypting": "Menyulitkan\u2026",
    "onboarding.setPassword.deriving": "Menerbitkan alamat\u2026",
    "onboarding.setPassword.mismatch": "Frasa laluan tidak sepadan.",
    // ---- send / confirm
    "send.title": "Hantar",
    "send.intro": "Hantar ke dompet lain. Padankan rangkaian dengan penerima.",
    "send.network": "Rangkaian",
    "send.recipient": "Alamat penerima",
    "send.recipientPlaceholder": "Tampal alamat dompet",
    "send.amountPlaceholder": "Jumlah",
    "send.memoPlaceholder": "Memo (deposit XRP \u2014 tampal dari jambatan)",
    "send.back": "Kembali",
    "send.reviewAndSend": "Semak & hantar",
    "send.belowBaseFee": "Fi itu di bawah fi asas semasa \u2014 transaksi tidak akan pernah disertakan. Naikkannya sebelum menghantar.",
    "send.feeConfirm": "{message}\n\nHantar juga?",
    "send.confirm": "Hantar {amount} ke\n{recipient}\n\nmelalui {network}?\n\nIni tidak boleh dibatalkan.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F TIADA MEMO dilampirkan. Jika destinasi ini memerlukan memo (jambatan, bursa atau alamat deposit), dana mungkin TIDAK BOLEH DIPULIHKAN tanpanya.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Minimum THORChain untuk {network} ialah {minimum} \u2014 deposit jambatan di bawahnya dikembalikan, bukan ditukar.",
    // ---- settings hub
    "settings.title": "Tetapan",
    "settings.intro": "Jadikan dompet ini milik anda.",
    "settings.section.experience": "Pengalaman anda",
    "settings.section.security": "Keselamatan & privasi",
    "settings.section.networks": "Rangkaian & sambungan",
    "settings.section.about": "Tentang Starport",
    "settings.display.row": "Bahasa & mata wang",
    "settings.display.detail": "Keutamaan paparan",
    "settings.lock.row": "Kunci automatik",
    "settings.password.row": "Tukar kata laluan",
    "settings.password.detail": "Lindungi peranti ini",
    "settings.sites.row": "Tapak bersambung",
    "settings.sites.detail": "Semak atau putuskan sambungan apl",
    "settings.recovery.group": "Pemulihan & keselamatan lanjutan",
    "settings.seed.row": "Frasa pemulihan",
    "settings.seed.detail": "Lihat selepas memasukkan kata laluan anda",
    "settings.keys.row": "Kunci persendirian",
    "settings.keys.detail": "Eksport kunci untuk rangkaian tertentu",
    "settings.passphrase.row": "Frasa laluan tambahan",
    "settings.customNetworks.row": "Rangkaian untuk laman web",
    "settings.customNetworks.detail": "Tambah rangkaian dan pilih RPC",
    "settings.rpc.row": "RPC tersuai",
    "settings.rpc.detail": "Gunakan penyedia rangkaian pilihan anda",
    "settings.api.row": "Kunci API",
    "settings.api.detail": "Urus akses penyedia pilihan",
    "settings.devnets.row": "Rangkaian pembangun",
    "settings.devnets.detail": "Panduan rujukan devnet & testnet",
    "settings.network.group": "Rangkaian sambungan apl",
    "settings.network.row": "Apl serasi Solana",
    "settings.xdex.row": "Keserasian sambungan XDEX",
    "settings.xdex.detail": "Mati secara lalai \xB7 sambung melalui Backpack",
    "settings.about.publisher": "Starport diterbitkan oleh Starport LLC.",
    "settings.website.row": "Laman web produk",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Kemas kini dompet",
    "settings.updates.detail": "Versi, kemas kini automatik dan status kemas kini",
    "settings.help.row": "Bantuan & sokongan",
    "settings.help.detail": "Menghantar, menerima, swap dan sandaran",
    "settings.privacy.row": "Notis privasi",
    "settings.privacy.detail": "Bagaimana data dompet dikendalikan",
    "settings.terms.row": "Terma & perjanjian pengguna",
    "settings.terms.detail": "Berkuat kuasa 2 Oktober 2026",
    "settings.back": "Kembali",
    // ---- Language & currency (display preferences) screen
    "display.title": "Bahasa & mata wang",
    "display.intro": "Pilih bagaimana dompet anda dipaparkan. Tetapan ini tidak mengubah aset atau jumlah transaksi anda.",
    "display.languageLabel": "Bahasa & wilayah",
    "display.previewNote": "Terjemahan antara muka sedang berjalan. Teks tanpa terjemahan dipaparkan dalam bahasa Inggeris.",
    "display.currencyLabel": "Mata wang paparan portfolio",
    "display.currencyNote": "Nilai portfolio adalah anggaran. Sebut harga dan had fi mengekalkan mata wang yang dinyatakan secara jelas. Kadar penukaran datang daripada CoinGecko; jika tidak tersedia, nilai dilabelkan sebagai USD.",
    "display.save": "Simpan keutamaan"
  };

  // src/locales/bn.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var bn = {
    // ---- shared
    "common.back": "\u09AA\u09C7\u099B\u09A8\u09C7",
    "common.saved": "\u09AA\u099B\u09A8\u09CD\u09A6 \u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09BF\u09A4 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7",
    "common.saveFailed": "\u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09A3 \u0995\u09B0\u09BE \u09AF\u09BE\u09AF\u09BC\u09A8\u09BF\u0964 \u0986\u09AC\u09BE\u09B0 \u099A\u09C7\u09B7\u09CD\u099F\u09BE \u0995\u09B0\u09C1\u09A8\u0964",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8",
    "approval.account": "\u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F",
    "approval.chain": "\u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995",
    "approval.undecodedTitle": "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u098F\u099F\u09BF \u09A1\u09BF\u0995\u09CB\u09A1 \u0995\u09B0\u09C7\u09A8\u09BF \u2014 \u09B8\u09BE\u09AC\u09A7\u09BE\u09A8\u09C7 \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8:",
    "approval.payloadSummary": "\u0995\u09BE\u0981\u099A\u09BE \u0985\u09A8\u09C1\u09B0\u09CB\u09A7",
    "approval.payloadLabel": "\u09AA\u09C7\u09B2\u09CB\u09A1",
    "approval.reject": "\u09AA\u09CD\u09B0\u09A4\u09CD\u09AF\u09BE\u0996\u09CD\u09AF\u09BE\u09A8",
    "approval.approve": "\u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8",
    "approval.kind.connect": "\u0986\u09AA\u09A8\u09BE\u09B0 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u09B8\u0982\u09AF\u09CB\u0997 \u0995\u09B0\u09A4\u09C7 \u099A\u09BE\u09AF\u09BC",
    "approval.kind.signMessage": "\u0986\u09AA\u09A8\u09BF \u098F\u0995\u099F\u09BF \u09AC\u09BE\u09B0\u09CD\u09A4\u09BE \u09B8\u09CD\u09AC\u09BE\u0995\u09CD\u09B7\u09B0 \u0995\u09B0\u09C1\u09A8 \u09AC\u09B2\u09C7 \u099A\u09BE\u09AF\u09BC",
    "approval.kind.signTransaction": "\u0986\u09AA\u09A8\u09BF \u098F\u0995\u099F\u09BF \u09B2\u09C7\u09A8\u09A6\u09C7\u09A8 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09A8 \u0995\u09B0\u09C1\u09A8 \u09AC\u09B2\u09C7 \u099A\u09BE\u09AF\u09BC",
    "approval.kind.switchChain": "\u0986\u09AA\u09A8\u09BE\u09B0 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7\u09B0 \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8 \u0995\u09B0\u09A4\u09C7 \u099A\u09BE\u09AF\u09BC (EIP-3326)",
    "approval.kind.addChain": "\u098F\u0995\u099F\u09BF \u0995\u09BE\u09B8\u09CD\u099F\u09AE EVM \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09AF\u09CB\u0997 \u0995\u09B0\u09A4\u09C7 \u099A\u09BE\u09AF\u09BC",
    // ---- onboarding + import
    "onboarding.intro": "\u09A8\u09A4\u09C1\u09A8 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09C1\u09A8 \u09AC\u09BE \u09AC\u09BF\u09A6\u09CD\u09AF\u09AE\u09BE\u09A8 \u098F\u0995\u099F\u09BF \u09AA\u09C1\u09A8\u09B0\u09C1\u09A6\u09CD\u09A7\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8\u0964",
    "onboarding.create": "\u09A8\u09A4\u09C1\u09A8 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u09A4\u09C8\u09B0\u09BF \u0995\u09B0\u09C1\u09A8",
    "onboarding.import": "\u09AC\u09BF\u09A6\u09CD\u09AF\u09AE\u09BE\u09A8 \u09AC\u09BE\u0995\u09CD\u09AF\u09BE\u0982\u09B6 \u0986\u09AE\u09A6\u09BE\u09A8\u09BF \u0995\u09B0\u09C1\u09A8",
    "onboarding.advancedPassphrase": "\u0989\u09A8\u09CD\u09A8\u09A4: \u098F\u0995\u099F\u09BF \u09AA\u09BE\u09B8\u09AB\u09CD\u09B0\u09C7\u099C \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8 (\u09E8\u09EB\u09A4\u09AE \u09B6\u09AC\u09CD\u09A6)",
    "onboarding.startingEngine": "\u0995\u09C0 \u0987\u099E\u09CD\u099C\u09BF\u09A8 \u099A\u09BE\u09B2\u09C1 \u09B9\u099A\u09CD\u099B\u09C7\u2026",
    "onboarding.showWords.title": "\u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u09C1\u09A8\u09B0\u09C1\u09A6\u09CD\u09A7\u09BE\u09B0 \u09AC\u09BE\u0995\u09CD\u09AF\u09BE\u0982\u09B6",
    "onboarding.showWords.warn": "\u098F\u0987 {count}\u099F\u09BF \u09B6\u09AC\u09CD\u09A6 \u0995\u09CD\u09B0\u09AE\u09BE\u09A8\u09C1\u09B8\u09BE\u09B0\u09C7 \u0995\u09BE\u0997\u099C\u09C7 \u09B2\u09BF\u0996\u09C1\u09A8\u0964 \u098F\u0997\u09C1\u09B2\u09CB\u0987 \u09B9\u09B2\u09CB \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u2014 \u09AF\u09BE\u09B0 \u0995\u09BE\u099B\u09C7 \u098F\u0997\u09C1\u09B2\u09CB \u0986\u099B\u09C7 \u09A4\u09BE\u09B0 \u0995\u09BE\u099B\u09C7 \u09B8\u09AC\u0995\u09BF\u099B\u09C1 \u0986\u099B\u09C7, \u098F\u09AC\u0982 \u0995\u09C7\u0989 (\u0986\u09AE\u09B0\u09BE\u0993 \u09A8\u09BE) \u0986\u09AA\u09A8\u09BE\u09B0 \u099C\u09A8\u09CD\u09AF \u098F\u0997\u09C1\u09B2\u09CB \u09AA\u09C1\u09A8\u09B0\u09C1\u09A6\u09CD\u09A7\u09BE\u09B0 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7 \u09A8\u09BE\u0964",
    "onboarding.showWords.done": "\u0986\u09AE\u09BF \u098F\u0997\u09C1\u09B2\u09CB \u09B2\u09BF\u0996\u09C7 \u09B0\u09C7\u0996\u09C7\u099B\u09BF",
    "onboarding.verify.title": "\u09AA\u09CD\u09B0\u09AE\u09BE\u09A3 \u0995\u09B0\u09C1\u09A8",
    "onboarding.verify.intro": "\u0986\u09AA\u09A8\u09BE\u09B0 \u09B2\u09BF\u0996\u09BF\u09A4 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u09A5\u09C7\u0995\u09C7 \u099A\u09BE\u0993\u09AF\u09BC\u09BE \u09B6\u09AC\u09CD\u09A6\u0997\u09C1\u09B2\u09CB \u09B2\u09BF\u0996\u09C1\u09A8 \u2014 \u09AE\u09C1\u0996\u09B8\u09CD\u09A5 \u09A5\u09C7\u0995\u09C7 \u09A8\u09AF\u09BC\u0964",
    "onboarding.verify.wordPlaceholder": "\u09B6\u09AC\u09CD\u09A6 #{index}",
    "onboarding.verify.showAgain": "\u0986\u09AC\u09BE\u09B0 \u09B6\u09AC\u09CD\u09A6 \u09A6\u09C7\u0996\u09BE\u09A8",
    "onboarding.verify.check": "\u09AF\u09BE\u099A\u09BE\u0987 \u0995\u09B0\u09C1\u09A8",
    "onboarding.verify.mismatch": "\u098F\u0995 \u09AC\u09BE \u098F\u0995\u09BE\u09A7\u09BF\u0995 \u09B6\u09AC\u09CD\u09A6 \u09AE\u09C7\u09B2\u09C7\u09A8\u09BF\u0964 \u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09BE\u0997\u099C\u09C7\u09B0 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA \u09AA\u09B0\u09C0\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8\u0964",
    "onboarding.import.title": "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u0986\u09AE\u09A6\u09BE\u09A8\u09BF \u0995\u09B0\u09C1\u09A8",
    "onboarding.import.placeholder": "\u0986\u09AA\u09A8\u09BE\u09B0 \u09E7\u09E8/\u09E8\u09EA \u09B6\u09AC\u09CD\u09A6\u09C7\u09B0 \u09AC\u09BE\u0995\u09CD\u09AF\u09BE\u0982\u09B6",
    "onboarding.import.continue": "\u099A\u09BE\u09B2\u09BF\u09AF\u09BC\u09C7 \u09AF\u09BE\u09A8",
    "onboarding.setPassword.title": "\u098F\u0995\u099F\u09BF \u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09B8\u09C7\u099F \u0995\u09B0\u09C1\u09A8",
    "onboarding.setPassword.save": "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09A3 \u0995\u09B0\u09C1\u09A8",
    "onboarding.setPassword.encrypting": "\u098F\u09A8\u0995\u09CD\u09B0\u09BF\u09AA\u09CD\u099F \u09B9\u099A\u09CD\u099B\u09C7\u2026",
    "onboarding.setPassword.deriving": "\u09A0\u09BF\u0995\u09BE\u09A8\u09BE \u09A4\u09C8\u09B0\u09BF \u09B9\u099A\u09CD\u099B\u09C7\u2026",
    "onboarding.setPassword.mismatch": "\u09AA\u09BE\u09B8\u09AB\u09CD\u09B0\u09C7\u099C \u09AE\u09C7\u09B2\u09C7\u09A8\u09BF\u0964",
    // ---- send / confirm
    "send.title": "\u09AA\u09BE\u09A0\u09BE\u09A8",
    "send.intro": "\u0985\u09A8\u09CD\u09AF \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8\u0964 \u09AA\u09CD\u09B0\u09BE\u09AA\u0995\u09C7\u09B0 \u09B8\u09BE\u09A5\u09C7 \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09AE\u09C7\u09B2\u09BE\u09A8\u0964",
    "send.network": "\u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995",
    "send.recipient": "\u09AA\u09CD\u09B0\u09BE\u09AA\u0995\u09C7\u09B0 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE",
    "send.recipientPlaceholder": "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u09A0\u09BF\u0995\u09BE\u09A8\u09BE \u09AA\u09C7\u09B8\u09CD\u099F \u0995\u09B0\u09C1\u09A8",
    "send.amountPlaceholder": "\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3",
    "send.memoPlaceholder": "Memo (XRP \u099C\u09AE\u09BE \u2014 \u09AC\u09CD\u09B0\u09BF\u099C \u09A5\u09C7\u0995\u09C7 \u09AA\u09C7\u09B8\u09CD\u099F \u0995\u09B0\u09C1\u09A8)",
    "send.back": "\u09AA\u09C7\u099B\u09A8\u09C7",
    "send.reviewAndSend": "\u09AA\u09B0\u09CD\u09AF\u09BE\u09B2\u09CB\u099A\u09A8\u09BE \u0995\u09B0\u09C7 \u09AA\u09BE\u09A0\u09BE\u09A8",
    "send.belowBaseFee": "\u098F\u0987 \u09AB\u09BF \u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09AC\u09C7\u09B8 \u09AB\u09BF\u09B0 \u099A\u09C7\u09AF\u09BC\u09C7 \u0995\u09AE \u2014 \u09B2\u09C7\u09A8\u09A6\u09C7\u09A8 \u0995\u0996\u09A8\u09CB\u0987 \u0985\u09A8\u09CD\u09A4\u09B0\u09CD\u09AD\u09C1\u0995\u09CD\u09A4 \u09B9\u09AC\u09C7 \u09A8\u09BE\u0964 \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u0986\u0997\u09C7 \u098F\u099F\u09BF \u09AC\u09BE\u09A1\u09BC\u09BE\u09A8\u0964",
    "send.feeConfirm": "{message}\n\n\u09A4\u09AC\u09C1\u0993 \u09AA\u09BE\u09A0\u09BE\u09AC\u09C7\u09A8?",
    "send.confirm": "{amount} \u09AA\u09BE\u09A0\u09BE\u09A8\n{recipient} \u09A0\u09BF\u0995\u09BE\u09A8\u09BE\u09AF\u09BC\n\n{network} \u09A6\u09BF\u09AF\u09BC\u09C7?\n\n\u098F\u099F\u09BF \u09AB\u09BF\u09B0\u09BF\u09AF\u09BC\u09C7 \u0986\u09A8\u09BE \u09AF\u09BE\u09AF\u09BC \u09A8\u09BE\u0964{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0995\u09CB\u09A8\u09CB MEMO \u09B8\u0982\u09AF\u09C1\u0995\u09CD\u09A4 \u09A8\u09C7\u0987\u0964 \u098F\u0987 \u0997\u09A8\u09CD\u09A4\u09AC\u09CD\u09AF\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF memo \u09AA\u09CD\u09B0\u09AF\u09BC\u09CB\u099C\u09A8 \u09B9\u09B2\u09C7 (\u09AC\u09CD\u09B0\u09BF\u099C, \u098F\u0995\u09CD\u09B8\u099A\u09C7\u099E\u09CD\u099C \u09AC\u09BE \u099C\u09AE\u09BE\u09B0 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE), \u098F\u099F\u09BF \u099B\u09BE\u09A1\u09BC\u09BE \u09A4\u09B9\u09AC\u09BF\u09B2 \u09AA\u09C1\u09A8\u09B0\u09C1\u09A6\u09CD\u09A7\u09BE\u09B0\u09AF\u09CB\u0997\u09CD\u09AF \u09A8\u09BE\u0993 \u09B9\u09A4\u09C7 \u09AA\u09BE\u09B0\u09C7\u0964",
    "send.thorMinimum": "\n\n\u2139\uFE0F {network}-\u098F\u09B0 \u099C\u09A8\u09CD\u09AF THORChain \u09B8\u09B0\u09CD\u09AC\u09A8\u09BF\u09AE\u09CD\u09A8 {minimum} \u2014 \u098F\u09B0 \u0995\u09AE \u09AC\u09CD\u09B0\u09BF\u099C \u099C\u09AE\u09BE \u09AB\u09C7\u09B0\u09A4 \u09A6\u09C7\u0993\u09AF\u09BC\u09BE \u09B9\u09AF\u09BC, \u09AC\u09BF\u09A8\u09BF\u09AE\u09AF\u09BC \u09A8\u09AF\u09BC\u0964",
    // ---- settings hub
    "settings.title": "\u09B8\u09C7\u099F\u09BF\u0982\u09B8",
    "settings.intro": "\u098F\u0987 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F\u0995\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u0995\u09B0\u09C7 \u09A4\u09C1\u09B2\u09C1\u09A8\u0964",
    "settings.section.experience": "\u0986\u09AA\u09A8\u09BE\u09B0 \u0985\u09AD\u09BF\u099C\u09CD\u099E\u09A4\u09BE",
    "settings.section.security": "\u09A8\u09BF\u09B0\u09BE\u09AA\u09A4\u09CD\u09A4\u09BE \u0993 \u0997\u09CB\u09AA\u09A8\u09C0\u09AF\u09BC\u09A4\u09BE",
    "settings.section.networks": "\u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u0993 \u09B8\u0982\u09AF\u09CB\u0997",
    "settings.section.about": "Starport \u09B8\u09AE\u09CD\u09AA\u09B0\u09CD\u0995\u09C7",
    "settings.display.row": "\u09AD\u09BE\u09B7\u09BE \u0993 \u09AE\u09C1\u09A6\u09CD\u09B0\u09BE",
    "settings.display.detail": "\u09AA\u09CD\u09B0\u09A6\u09B0\u09CD\u09B6\u09A8 \u09AA\u099B\u09A8\u09CD\u09A6",
    "settings.lock.row": "\u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u09B2\u0995",
    "settings.password.row": "\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8 \u0995\u09B0\u09C1\u09A8",
    "settings.password.detail": "\u098F\u0987 \u09A1\u09BF\u09AD\u09BE\u0987\u09B8 \u09B0\u0995\u09CD\u09B7\u09BE \u0995\u09B0\u09C1\u09A8",
    "settings.sites.row": "\u09B8\u0982\u09AF\u09C1\u0995\u09CD\u09A4 \u09B8\u09BE\u0987\u099F",
    "settings.sites.detail": "\u0985\u09CD\u09AF\u09BE\u09AA \u09AA\u09B0\u09CD\u09AF\u09BE\u09B2\u09CB\u099A\u09A8\u09BE \u09AC\u09BE \u09B8\u0982\u09AF\u09CB\u0997 \u09AC\u09BF\u099A\u09CD\u099B\u09BF\u09A8\u09CD\u09A8 \u0995\u09B0\u09C1\u09A8",
    "settings.recovery.group": "\u09AA\u09C1\u09A8\u09B0\u09C1\u09A6\u09CD\u09A7\u09BE\u09B0 \u0993 \u0989\u09A8\u09CD\u09A8\u09A4 \u09A8\u09BF\u09B0\u09BE\u09AA\u09A4\u09CD\u09A4\u09BE",
    "settings.seed.row": "\u09AA\u09C1\u09A8\u09B0\u09C1\u09A6\u09CD\u09A7\u09BE\u09B0 \u09AC\u09BE\u0995\u09CD\u09AF\u09BE\u0982\u09B6",
    "settings.seed.detail": "\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1 \u09A6\u09C7\u0993\u09AF\u09BC\u09BE\u09B0 \u09AA\u09B0 \u09A6\u09C7\u0996\u09C1\u09A8",
    "settings.keys.row": "\u09AA\u09CD\u09B0\u09BE\u0987\u09AD\u09C7\u099F \u0995\u09C0",
    "settings.keys.detail": "\u09A8\u09BF\u09B0\u09CD\u09A6\u09BF\u09B7\u09CD\u099F \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u0995\u09C0 \u09B0\u09AA\u09CD\u09A4\u09BE\u09A8\u09BF \u0995\u09B0\u09C1\u09A8",
    "settings.passphrase.row": "\u0985\u09A4\u09BF\u09B0\u09BF\u0995\u09CD\u09A4 \u09AA\u09BE\u09B8\u09AB\u09CD\u09B0\u09C7\u099C",
    "settings.customNetworks.row": "\u0993\u09AF\u09BC\u09C7\u09AC\u09B8\u09BE\u0987\u099F\u09C7\u09B0 \u099C\u09A8\u09CD\u09AF \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995",
    "settings.customNetworks.detail": "\u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8 \u0993 RPC \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8",
    "settings.rpc.row": "\u0995\u09BE\u09B8\u09CD\u099F\u09AE RPC",
    "settings.rpc.detail": "\u0986\u09AA\u09A8\u09BE\u09B0 \u09AA\u099B\u09A8\u09CD\u09A6\u09C7\u09B0 \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995 \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8\u0995\u09BE\u09B0\u09C0 \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8",
    "settings.api.row": "API \u0995\u09C0",
    "settings.api.detail": "\u0990\u099A\u09CD\u099B\u09BF\u0995 \u09AA\u09CD\u09B0\u09A6\u09BE\u09A8\u0995\u09BE\u09B0\u09C0 \u0985\u09CD\u09AF\u09BE\u0995\u09CD\u09B8\u09C7\u09B8 \u09AA\u09B0\u09BF\u099A\u09BE\u09B2\u09A8\u09BE \u0995\u09B0\u09C1\u09A8",
    "settings.devnets.row": "\u09A1\u09C7\u09AD\u09C7\u09B2\u09AA\u09BE\u09B0 \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995",
    "settings.devnets.detail": "devnet \u0993 testnet \u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09A8\u09CD\u09B8 \u0997\u09BE\u0987\u09A1",
    "settings.network.group": "\u0985\u09CD\u09AF\u09BE\u09AA \u09B8\u0982\u09AF\u09CB\u0997 \u09A8\u09C7\u099F\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u0995",
    "settings.network.row": "Solana-\u09B8\u09BE\u09AE\u099E\u09CD\u099C\u09B8\u09CD\u09AF\u09AA\u09C2\u09B0\u09CD\u09A3 \u0985\u09CD\u09AF\u09BE\u09AA",
    "settings.xdex.row": "XDEX \u09B8\u0982\u09AF\u09CB\u0997 \u09B8\u09BE\u09AE\u099E\u09CD\u099C\u09B8\u09CD\u09AF",
    "settings.xdex.detail": "\u09A1\u09BF\u09AB\u09B2\u09CD\u099F\u09C7 \u09AC\u09A8\u09CD\u09A7 \xB7 Backpack-\u098F\u09B0 \u09AE\u09BE\u09A7\u09CD\u09AF\u09AE\u09C7 \u09B8\u0982\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8",
    "settings.about.publisher": "Starport \u09AA\u09CD\u09B0\u0995\u09BE\u09B6 \u0995\u09B0\u09C7 Starport LLC\u0964",
    "settings.website.row": "\u09AA\u09A3\u09CD\u09AF\u09C7\u09B0 \u0993\u09AF\u09BC\u09C7\u09AC\u09B8\u09BE\u0987\u099F",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u0986\u09AA\u09A1\u09C7\u099F",
    "settings.updates.detail": "\u09B8\u0982\u09B8\u09CD\u0995\u09B0\u09A3, \u09B8\u09CD\u09AC\u09AF\u09BC\u0982\u0995\u09CD\u09B0\u09BF\u09AF\u09BC \u0986\u09AA\u09A1\u09C7\u099F \u0993 \u0986\u09AA\u09A1\u09C7\u099F \u09B8\u09CD\u09A5\u09BF\u09A4\u09BF",
    "settings.help.row": "\u09B8\u09B9\u09BE\u09AF\u09BC\u09A4\u09BE \u0993 \u09B8\u09AE\u09B0\u09CD\u09A5\u09A8",
    "settings.help.detail": "\u09AA\u09BE\u09A0\u09BE\u09A8\u09CB, \u0997\u09CD\u09B0\u09B9\u09A3, \u09B8\u09CB\u09AF\u09BC\u09BE\u09AA \u0993 \u09AC\u09CD\u09AF\u09BE\u0995\u0986\u09AA",
    "settings.privacy.row": "\u0997\u09CB\u09AA\u09A8\u09C0\u09AF\u09BC\u09A4\u09BE \u09AC\u09BF\u099C\u09CD\u099E\u09AA\u09CD\u09A4\u09BF",
    "settings.privacy.detail": "\u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u09A1\u09C7\u099F\u09BE \u0995\u09C0\u09AD\u09BE\u09AC\u09C7 \u09AA\u09B0\u09BF\u099A\u09BE\u09B2\u09BF\u09A4 \u09B9\u09AF\u09BC",
    "settings.terms.row": "\u09B6\u09B0\u09CD\u09A4\u09BE\u09AC\u09B2\u09C0 \u0993 \u09AC\u09CD\u09AF\u09AC\u09B9\u09BE\u09B0\u0995\u09BE\u09B0\u09C0 \u099A\u09C1\u0995\u09CD\u09A4\u09BF",
    "settings.terms.detail": "\u09E8 \u0985\u0995\u09CD\u099F\u09CB\u09AC\u09B0 \u09E8\u09E6\u09E8\u09EC \u09A5\u09C7\u0995\u09C7 \u0995\u09BE\u09B0\u09CD\u09AF\u0995\u09B0",
    "settings.back": "\u09AA\u09C7\u099B\u09A8\u09C7",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u09AD\u09BE\u09B7\u09BE \u0993 \u09AE\u09C1\u09A6\u09CD\u09B0\u09BE",
    "display.intro": "\u0986\u09AA\u09A8\u09BE\u09B0 \u0993\u09AF\u09BC\u09BE\u09B2\u09C7\u099F \u0995\u09C0\u09AD\u09BE\u09AC\u09C7 \u09AA\u09CD\u09B0\u09A6\u09B0\u09CD\u09B6\u09BF\u09A4 \u09B9\u09AC\u09C7 \u09A4\u09BE \u09AC\u09C7\u099B\u09C7 \u09A8\u09BF\u09A8\u0964 \u098F\u0987 \u09B8\u09C7\u099F\u09BF\u0982\u09B8 \u0986\u09AA\u09A8\u09BE\u09B0 \u09B8\u09AE\u09CD\u09AA\u09A6 \u09AC\u09BE \u09B2\u09C7\u09A8\u09A6\u09C7\u09A8\u09C7\u09B0 \u09AA\u09B0\u09BF\u09AE\u09BE\u09A3 \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8 \u0995\u09B0\u09C7 \u09A8\u09BE\u0964",
    "display.languageLabel": "\u09AD\u09BE\u09B7\u09BE \u0993 \u0985\u099E\u09CD\u099A\u09B2",
    "display.previewNote": "\u0987\u09A8\u09CD\u099F\u09BE\u09B0\u09AB\u09C7\u09B8 \u0985\u09A8\u09C1\u09AC\u09BE\u09A6 \u099A\u09B2\u099B\u09C7\u0964 \u0995\u09CB\u09A8\u09CB \u0985\u09A8\u09C1\u09AC\u09BE\u09A6 \u099B\u09BE\u09A1\u09BC\u09BE \u09B2\u09C7\u0996\u09BE \u0987\u0982\u09B0\u09C7\u099C\u09BF\u09A4\u09C7 \u09A6\u09C7\u0996\u09BE\u09A8\u09CB \u09B9\u09AF\u09BC\u0964",
    "display.currencyLabel": "\u09AA\u09CB\u09B0\u09CD\u099F\u09AB\u09CB\u09B2\u09BF\u0993 \u09AA\u09CD\u09B0\u09A6\u09B0\u09CD\u09B6\u09A8 \u09AE\u09C1\u09A6\u09CD\u09B0\u09BE",
    "display.currencyNote": "\u09AA\u09CB\u09B0\u09CD\u099F\u09AB\u09CB\u09B2\u09BF\u0993 \u09AE\u09BE\u09A8 \u0985\u09A8\u09C1\u09AE\u09BE\u09A8\u09AD\u09BF\u09A4\u09CD\u09A4\u09BF\u0995\u0964 \u0995\u09CB\u099F\u09C7\u09B6\u09A8 \u0993 \u09AB\u09BF \u09B8\u09C0\u09AE\u09BE \u09B8\u09CD\u09AA\u09B7\u09CD\u099F\u09AD\u09BE\u09AC\u09C7 \u0989\u09B2\u09CD\u09B2\u09BF\u0996\u09BF\u09A4 \u09AE\u09C1\u09A6\u09CD\u09B0\u09BE \u09AC\u099C\u09BE\u09AF\u09BC \u09B0\u09BE\u0996\u09C7\u0964 \u09B0\u09C2\u09AA\u09BE\u09A8\u09CD\u09A4\u09B0 \u09B9\u09BE\u09B0 CoinGecko \u09A5\u09C7\u0995\u09C7 \u0986\u09B8\u09C7; \u0989\u09AA\u09B2\u09AC\u09CD\u09A7 \u09A8\u09BE \u09B9\u09B2\u09C7 \u09AE\u09BE\u09A8 USD \u09B9\u09BF\u09B8\u09C7\u09AC\u09C7 \u099A\u09BF\u09B9\u09CD\u09A8\u09BF\u09A4 \u09B9\u09AF\u09BC\u0964",
    "display.save": "\u09AA\u099B\u09A8\u09CD\u09A6 \u09B8\u0982\u09B0\u0995\u09CD\u09B7\u09A3 \u0995\u09B0\u09C1\u09A8"
  };

  // src/locales/ar.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ar = {
    // ---- shared
    "common.back": "\u0631\u062C\u0648\u0639",
    "common.saved": "\u062A\u0645 \u062D\u0641\u0638 \u0627\u0644\u062A\u0641\u0636\u064A\u0644\u0627\u062A",
    "common.saveFailed": "\u062A\u0639\u0630\u0651\u0631 \u0627\u0644\u062D\u0641\u0638. \u064A\u064F\u0631\u062C\u0649 \u0627\u0644\u0645\u062D\u0627\u0648\u0644\u0629 \u0645\u0631\u0629 \u0623\u062E\u0631\u0649.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u0645\u0648\u0627\u0641\u0642\u0629 \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "approval.account": "\u0627\u0644\u062D\u0633\u0627\u0628",
    "approval.chain": "\u0627\u0644\u0634\u0628\u0643\u0629",
    "approval.undecodedTitle": "\u0644\u0645 \u062A\u0641\u0643\u0651 \u0627\u0644\u0645\u062D\u0641\u0638\u0629 \u062A\u0631\u0645\u064A\u0632\u0647\u0627 \u2014 \u0631\u0627\u062C\u0650\u0639 \u0628\u0639\u0646\u0627\u064A\u0629:",
    "approval.payloadSummary": "\u0627\u0644\u0637\u0644\u0628 \u0627\u0644\u062E\u0627\u0645",
    "approval.payloadLabel": "\u0627\u0644\u062D\u0650\u0645\u0644",
    "approval.reject": "\u0631\u0641\u0636",
    "approval.approve": "\u0645\u0648\u0627\u0641\u0642\u0629",
    "approval.kind.connect": "\u064A\u0631\u064A\u062F \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0628\u0645\u062D\u0641\u0638\u062A\u0643",
    "approval.kind.signMessage": "\u064A\u0631\u064A\u062F \u0645\u0646\u0643 \u062A\u0648\u0642\u064A\u0639 \u0631\u0633\u0627\u0644\u0629",
    "approval.kind.signTransaction": "\u064A\u0631\u064A\u062F \u0645\u0646\u0643 \u0627\u0644\u0645\u0648\u0627\u0641\u0642\u0629 \u0639\u0644\u0649 \u0645\u0639\u0627\u0645\u0644\u0629",
    "approval.kind.switchChain": "\u064A\u0631\u064A\u062F \u062A\u063A\u064A\u064A\u0631 \u0634\u0628\u0643\u0629 \u0645\u062D\u0641\u0638\u062A\u0643 (EIP-3326)",
    "approval.kind.addChain": "\u064A\u0631\u064A\u062F \u0625\u0636\u0627\u0641\u0629 \u0634\u0628\u0643\u0629 EVM \u0645\u062E\u0635\u0651\u0635\u0629",
    // ---- onboarding + import
    "onboarding.intro": "\u0623\u0646\u0634\u0626 \u0645\u062D\u0641\u0638\u0629 \u062C\u062F\u064A\u062F\u0629 \u0623\u0648 \u0627\u0633\u062A\u0639\u0650\u062F \u0645\u062D\u0641\u0638\u0629 \u0645\u0648\u062C\u0648\u062F\u0629.",
    "onboarding.create": "\u0625\u0646\u0634\u0627\u0621 \u0645\u062D\u0641\u0638\u0629 \u062C\u062F\u064A\u062F\u0629",
    "onboarding.import": "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0639\u0628\u0627\u0631\u0629 \u0645\u0648\u062C\u0648\u062F\u0629",
    "onboarding.advancedPassphrase": "\u0645\u062A\u0642\u062F\u0651\u0645: \u0623\u0636\u0650\u0641 \u0639\u0628\u0627\u0631\u0629 \u0645\u0631\u0648\u0631 (\u0627\u0644\u0643\u0644\u0645\u0629 \u0627\u0644\u062E\u0627\u0645\u0633\u0629 \u0648\u0627\u0644\u0639\u0634\u0631\u0648\u0646)",
    "onboarding.startingEngine": "\u062C\u0627\u0631\u064D \u062A\u0634\u063A\u064A\u0644 \u0645\u062D\u0631\u0651\u0643 \u0627\u0644\u0645\u0641\u0627\u062A\u064A\u062D\u2026",
    "onboarding.showWords.title": "\u0639\u0628\u0627\u0631\u0629 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0627\u0644\u062E\u0627\u0635\u0629 \u0628\u0643",
    "onboarding.showWords.warn": "\u0627\u0643\u062A\u0628 \u0647\u0630\u0647 \u0627\u0644\u0643\u0644\u0645\u0627\u062A \u0627\u0644\u0640{count} \u0639\u0644\u0649 \u0648\u0631\u0642\u060C \u0628\u0627\u0644\u062A\u0631\u062A\u064A\u0628. \u0625\u0646\u0647\u0627 \u0627\u0644\u0645\u062D\u0641\u0638\u0629 \u0646\u0641\u0633\u0647\u0627 \u2014 \u0645\u0646 \u064A\u062D\u0635\u0644 \u0639\u0644\u064A\u0647\u0627 \u064A\u0645\u0644\u0643 \u0643\u0644 \u0634\u064A\u0621\u060C \u0648\u0644\u0627 \u064A\u0645\u0643\u0646 \u0644\u0623\u062D\u062F (\u0628\u0645\u0627 \u0641\u064A\u0646\u0627 \u0646\u062D\u0646) \u0627\u0633\u062A\u0639\u0627\u062F\u062A\u0647\u0627 \u0646\u064A\u0627\u0628\u0629\u064B \u0639\u0646\u0643.",
    "onboarding.showWords.done": "\u0644\u0642\u062F \u0643\u062A\u0628\u062A\u0647\u0627",
    "onboarding.verify.title": "\u0623\u062B\u0628\u0650\u062A \u0630\u0644\u0643",
    "onboarding.verify.intro": "\u0623\u062F\u062E\u0644 \u0627\u0644\u0643\u0644\u0645\u0627\u062A \u0627\u0644\u0645\u0637\u0644\u0648\u0628\u0629 \u0645\u0646 \u0646\u0633\u062E\u062A\u0643 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0627\u0644\u0645\u0643\u062A\u0648\u0628\u0629 \u2014 \u0644\u0627 \u0645\u0646 \u0627\u0644\u0630\u0627\u0643\u0631\u0629.",
    "onboarding.verify.wordPlaceholder": "\u0627\u0644\u0643\u0644\u0645\u0629 \u0631\u0642\u0645 {index}",
    "onboarding.verify.showAgain": "\u0639\u0631\u0636 \u0627\u0644\u0643\u0644\u0645\u0627\u062A \u0645\u0631\u0629 \u0623\u062E\u0631\u0649",
    "onboarding.verify.check": "\u062A\u062D\u0642\u0651\u0642",
    "onboarding.verify.mismatch": "\u0643\u0644\u0645\u0629 \u0648\u0627\u062D\u062F\u0629 \u0623\u0648 \u0623\u0643\u062B\u0631 \u063A\u064A\u0631 \u0645\u0637\u0627\u0628\u0642\u0629. \u062A\u062D\u0642\u0651\u0642 \u0645\u0646 \u0646\u0633\u062E\u062A\u0643 \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A\u0629 \u0627\u0644\u0648\u0631\u0642\u064A\u0629.",
    "onboarding.import.title": "\u0627\u0633\u062A\u064A\u0631\u0627\u062F \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "onboarding.import.placeholder": "\u0639\u0628\u0627\u0631\u062A\u0643 \u0627\u0644\u0645\u0643\u0648\u0651\u0646\u0629 \u0645\u0646 12/24 \u0643\u0644\u0645\u0629",
    "onboarding.import.continue": "\u0645\u062A\u0627\u0628\u0639\u0629",
    "onboarding.setPassword.title": "\u0639\u064A\u0651\u0646 \u0643\u0644\u0645\u0629 \u0645\u0631\u0648\u0631",
    "onboarding.setPassword.save": "\u062D\u0641\u0638 \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "onboarding.setPassword.encrypting": "\u062C\u0627\u0631\u064D \u0627\u0644\u062A\u0634\u0641\u064A\u0631\u2026",
    "onboarding.setPassword.deriving": "\u062C\u0627\u0631\u064D \u0627\u0634\u062A\u0642\u0627\u0642 \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646\u2026",
    "onboarding.setPassword.mismatch": "\u0639\u0628\u0627\u0631\u0627\u062A \u0627\u0644\u0645\u0631\u0648\u0631 \u063A\u064A\u0631 \u0645\u062A\u0637\u0627\u0628\u0642\u0629.",
    // ---- send / confirm
    "send.title": "\u0625\u0631\u0633\u0627\u0644",
    "send.intro": "\u0623\u0631\u0633\u0650\u0644 \u0625\u0644\u0649 \u0645\u062D\u0641\u0638\u0629 \u0623\u062E\u0631\u0649. \u0637\u0627\u0628\u0650\u0642 \u0627\u0644\u0634\u0628\u0643\u0629 \u0645\u0639 \u0627\u0644\u0645\u0633\u062A\u0644\u0645.",
    "send.network": "\u0627\u0644\u0634\u0628\u0643\u0629",
    "send.recipient": "\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u0633\u062A\u0644\u0645",
    "send.recipientPlaceholder": "\u0627\u0644\u0635\u0642 \u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "send.amountPlaceholder": "\u0627\u0644\u0645\u0628\u0644\u063A",
    "send.memoPlaceholder": "Memo (\u0625\u064A\u062F\u0627\u0639\u0627\u062A XRP \u2014 \u0627\u0644\u0635\u0642\u0647 \u0645\u0646 \u0627\u0644\u062C\u0633\u0631)",
    "send.back": "\u0631\u062C\u0648\u0639",
    "send.reviewAndSend": "\u0645\u0631\u0627\u062C\u0639\u0629 \u0648\u0625\u0631\u0633\u0627\u0644",
    "send.belowBaseFee": "\u0647\u0630\u0647 \u0627\u0644\u0631\u0633\u0648\u0645 \u0623\u0642\u0644 \u0645\u0646 \u0627\u0644\u0631\u0633\u0648\u0645 \u0627\u0644\u0623\u0633\u0627\u0633\u064A\u0629 \u0627\u0644\u062D\u0627\u0644\u064A\u0629 \u2014 \u0644\u0646 \u062A\u064F\u062F\u0631\u064E\u062C \u0627\u0644\u0645\u0639\u0627\u0645\u0644\u0629 \u0623\u0628\u062F\u064B\u0627. \u0627\u0631\u0641\u0639\u0647\u0627 \u0642\u0628\u0644 \u0627\u0644\u0625\u0631\u0633\u0627\u0644.",
    "send.feeConfirm": "{message}\n\n\u0647\u0644 \u062A\u0631\u064A\u062F \u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0639\u0644\u0649 \u0623\u064A \u062D\u0627\u0644\u061F",
    "send.confirm": "\u0625\u0631\u0633\u0627\u0644 {amount} \u0625\u0644\u0649\n{recipient}\n\n\u0639\u0628\u0631 {network}\u061F\n\n\u0644\u0627 \u064A\u0645\u0643\u0646 \u0627\u0644\u062A\u0631\u0627\u062C\u0639 \u0639\u0646 \u0647\u0630\u0627.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0644\u0627 \u062A\u0648\u062C\u062F MEMO \u0645\u0631\u0641\u0642\u0629. \u0625\u0630\u0627 \u0643\u0627\u0646 \u0647\u0630\u0627 \u0627\u0644\u0648\u062C\u0647\u0629 \u064A\u062A\u0637\u0644\u0628 memo (\u062C\u0633\u0631 \u0623\u0648 \u0645\u0646\u0635\u0629 \u062A\u062F\u0627\u0648\u0644 \u0623\u0648 \u0639\u0646\u0648\u0627\u0646 \u0625\u064A\u062F\u0627\u0639)\u060C \u0641\u0642\u062F \u062A\u0643\u0648\u0646 \u0627\u0644\u0623\u0645\u0648\u0627\u0644 \u063A\u064A\u0631 \u0642\u0627\u0628\u0644\u0629 \u0644\u0644\u0627\u0633\u062A\u0631\u062F\u0627\u062F \u0628\u062F\u0648\u0646\u0647.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u0627\u0644\u062D\u062F \u0627\u0644\u0623\u062F\u0646\u0649 \u0644\u0640 THORChain \u0644\u0634\u0628\u0643\u0629 {network} \u0647\u0648 {minimum} \u2014 \u0625\u064A\u062F\u0627\u0639\u0627\u062A \u0627\u0644\u062C\u0633\u0631 \u0627\u0644\u062A\u064A \u062A\u0642\u0644 \u0639\u0646 \u0630\u0644\u0643 \u062A\u064F\u0631\u062F \u0648\u0644\u0627 \u062A\u064F\u0628\u062F\u064E\u0651\u0644.",
    // ---- settings hub
    "settings.title": "\u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A",
    "settings.intro": "\u0627\u062C\u0639\u0644 \u0647\u0630\u0647 \u0627\u0644\u0645\u062D\u0641\u0638\u0629 \u0645\u062D\u0641\u0638\u062A\u0643.",
    "settings.section.experience": "\u062A\u062C\u0631\u0628\u062A\u0643",
    "settings.section.security": "\u0627\u0644\u0623\u0645\u0627\u0646 \u0648\u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629",
    "settings.section.networks": "\u0627\u0644\u0634\u0628\u0643\u0627\u062A \u0648\u0627\u0644\u0627\u062A\u0635\u0627\u0644\u0627\u062A",
    "settings.section.about": "\u062D\u0648\u0644 Starport",
    "settings.display.row": "\u0627\u0644\u0644\u063A\u0629 \u0648\u0627\u0644\u0639\u0645\u0644\u0629",
    "settings.display.detail": "\u062A\u0641\u0636\u064A\u0644\u0627\u062A \u0627\u0644\u0639\u0631\u0636",
    "settings.lock.row": "\u0627\u0644\u0642\u0641\u0644 \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A",
    "settings.password.row": "\u062A\u063A\u064A\u064A\u0631 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
    "settings.password.detail": "\u0627\u062D\u0645\u0650 \u0647\u0630\u0627 \u0627\u0644\u062C\u0647\u0627\u0632",
    "settings.sites.row": "\u0627\u0644\u0645\u0648\u0627\u0642\u0639 \u0627\u0644\u0645\u062A\u0635\u0644\u0629",
    "settings.sites.detail": "\u0631\u0627\u062C\u0650\u0639 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u0623\u0648 \u0627\u0641\u0635\u0644\u0647\u0627",
    "settings.recovery.group": "\u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629 \u0648\u0627\u0644\u0623\u0645\u0627\u0646 \u0627\u0644\u0645\u062A\u0642\u062F\u0651\u0645",
    "settings.seed.row": "\u0639\u0628\u0627\u0631\u0629 \u0627\u0644\u0627\u0633\u062A\u0639\u0627\u062F\u0629",
    "settings.seed.detail": "\u0627\u0639\u0631\u0636\u0647\u0627 \u0628\u0639\u062F \u0625\u062F\u062E\u0627\u0644 \u0643\u0644\u0645\u0629 \u0627\u0644\u0645\u0631\u0648\u0631",
    "settings.keys.row": "\u0627\u0644\u0645\u0641\u0627\u062A\u064A\u062D \u0627\u0644\u062E\u0627\u0635\u0629",
    "settings.keys.detail": "\u0635\u062F\u0651\u0631 \u0645\u0641\u062A\u0627\u062D\u064B\u0627 \u0644\u0634\u0628\u0643\u0629 \u0645\u0639\u064A\u0651\u0646\u0629",
    "settings.passphrase.row": "\u0639\u0628\u0627\u0631\u0629 \u0645\u0631\u0648\u0631 \u0625\u0636\u0627\u0641\u064A\u0629",
    "settings.customNetworks.row": "\u0634\u0628\u0643\u0627\u062A \u0644\u0644\u0645\u0648\u0627\u0642\u0639 \u0627\u0644\u0625\u0644\u0643\u062A\u0631\u0648\u0646\u064A\u0629",
    "settings.customNetworks.detail": "\u0623\u0636\u0650\u0641 \u0634\u0628\u0643\u0627\u062A \u0648\u0627\u062E\u062A\u0631 RPCs",
    "settings.rpc.row": "RPC \u0645\u062E\u0635\u0651\u0635",
    "settings.rpc.detail": "\u0627\u0633\u062A\u062E\u062F\u0645 \u0645\u0632\u0648\u0651\u062F\u064A \u0627\u0644\u0634\u0628\u0643\u0629 \u0627\u0644\u0645\u0641\u0636\u0651\u0644\u064A\u0646 \u0644\u062F\u064A\u0643",
    "settings.api.row": "\u0645\u0641\u0627\u062A\u064A\u062D API",
    "settings.api.detail": "\u0623\u062F\u0650\u0631 \u0648\u0635\u0648\u0644 \u0627\u0644\u0645\u0632\u0648\u0651\u062F\u064A\u0646 \u0627\u0644\u0627\u062E\u062A\u064A\u0627\u0631\u064A",
    "settings.devnets.row": "\u0634\u0628\u0643\u0627\u062A \u0627\u0644\u0645\u0637\u0648\u0651\u0631\u064A\u0646",
    "settings.devnets.detail": "\u0623\u062F\u0644\u0629 \u0645\u0631\u062C\u0639\u064A\u0629 \u0644\u0640 devnet \u0648 testnet",
    "settings.network.group": "\u0634\u0628\u0643\u0629 \u0627\u062A\u0635\u0627\u0644 \u0627\u0644\u062A\u0637\u0628\u064A\u0642\u0627\u062A",
    "settings.network.row": "\u062A\u0637\u0628\u064A\u0642\u0627\u062A \u0645\u062A\u0648\u0627\u0641\u0642\u0629 \u0645\u0639 Solana",
    "settings.xdex.row": "\u062A\u0648\u0627\u0641\u0642 \u0627\u062A\u0635\u0627\u0644 XDEX",
    "settings.xdex.detail": "\u0645\u0639\u0637\u0651\u0644 \u0627\u0641\u062A\u0631\u0627\u0636\u064A\u064B\u0627 \xB7 \u0627\u0644\u0627\u062A\u0635\u0627\u0644 \u0639\u0628\u0631 Backpack",
    "settings.about.publisher": "\u064A\u064F\u0646\u0634\u064E\u0631 Starport \u0628\u0648\u0627\u0633\u0637\u0629 Starport LLC.",
    "settings.website.row": "\u0645\u0648\u0642\u0639 \u0627\u0644\u0645\u0646\u062A\u062C",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u062A\u062D\u062F\u064A\u062B\u0627\u062A \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "settings.updates.detail": "\u0627\u0644\u0625\u0635\u062F\u0627\u0631 \u0648\u0627\u0644\u062A\u062D\u062F\u064A\u062B\u0627\u062A \u0627\u0644\u062A\u0644\u0642\u0627\u0626\u064A\u0629 \u0648\u062D\u0627\u0644\u0629 \u0627\u0644\u062A\u062D\u062F\u064A\u062B",
    "settings.help.row": "\u0627\u0644\u0645\u0633\u0627\u0639\u062F\u0629 \u0648\u0627\u0644\u062F\u0639\u0645",
    "settings.help.detail": "\u0627\u0644\u0625\u0631\u0633\u0627\u0644 \u0648\u0627\u0644\u0627\u0633\u062A\u0644\u0627\u0645 \u0648\u0627\u0644\u0645\u0628\u0627\u062F\u0644\u0627\u062A \u0648\u0627\u0644\u0646\u0633\u062E \u0627\u0644\u0627\u062D\u062A\u064A\u0627\u0637\u064A",
    "settings.privacy.row": "\u0625\u0634\u0639\u0627\u0631 \u0627\u0644\u062E\u0635\u0648\u0635\u064A\u0629",
    "settings.privacy.detail": "\u0643\u064A\u0641\u064A\u0629 \u0627\u0644\u062A\u0639\u0627\u0645\u0644 \u0645\u0639 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "settings.terms.row": "\u0627\u0644\u0634\u0631\u0648\u0637 \u0648\u0627\u062A\u0641\u0627\u0642\u064A\u0629 \u0627\u0644\u0645\u0633\u062A\u062E\u062F\u0645",
    "settings.terms.detail": "\u0633\u0627\u0631\u064A\u0629 \u0627\u0639\u062A\u0628\u0627\u0631\u064B\u0627 \u0645\u0646 2 \u0623\u0643\u062A\u0648\u0628\u0631 2026",
    "settings.back": "\u0631\u062C\u0648\u0639",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u0627\u0644\u0644\u063A\u0629 \u0648\u0627\u0644\u0639\u0645\u0644\u0629",
    "display.intro": "\u0627\u062E\u062A\u0631 \u0643\u064A\u0641\u064A\u0629 \u0639\u0631\u0636 \u0645\u062D\u0641\u0638\u062A\u0643. \u0644\u0627 \u062A\u063A\u064A\u0651\u0631 \u0647\u0630\u0647 \u0627\u0644\u0625\u0639\u062F\u0627\u062F\u0627\u062A \u0623\u0635\u0648\u0644\u0643 \u0623\u0648 \u0645\u0628\u0627\u0644\u063A \u0645\u0639\u0627\u0645\u0644\u0627\u062A\u0643.",
    "display.languageLabel": "\u0627\u0644\u0644\u063A\u0629 \u0648\u0627\u0644\u0645\u0646\u0637\u0642\u0629",
    "display.previewNote": "\u062A\u0631\u062C\u0645\u0629 \u0627\u0644\u0648\u0627\u062C\u0647\u0629 \u0642\u064A\u062F \u0627\u0644\u062A\u0646\u0641\u064A\u0630. \u0623\u064A \u0646\u0635 \u0628\u062F\u0648\u0646 \u062A\u0631\u062C\u0645\u0629 \u064A\u0638\u0647\u0631 \u0628\u0627\u0644\u0625\u0646\u062C\u0644\u064A\u0632\u064A\u0629.",
    "display.currencyLabel": "\u0639\u0645\u0644\u0629 \u0639\u0631\u0636 \u0627\u0644\u0645\u062D\u0641\u0638\u0629",
    "display.currencyNote": "\u0642\u064A\u0645 \u0627\u0644\u0645\u062D\u0641\u0638\u0629 \u062A\u0642\u062F\u064A\u0631\u064A\u0629. \u062A\u062D\u062A\u0641\u0638 \u0627\u0644\u0623\u0633\u0639\u0627\u0631 \u0648\u062D\u062F\u0648\u062F \u0627\u0644\u0631\u0633\u0648\u0645 \u0628\u0639\u0645\u0644\u062A\u0647\u0627 \u0627\u0644\u0645\u0630\u0643\u0648\u0631\u0629 \u0635\u0631\u0627\u062D\u0629\u064B. \u062A\u0623\u062A\u064A \u0623\u0633\u0639\u0627\u0631 \u0627\u0644\u062A\u062D\u0648\u064A\u0644 \u0645\u0646 CoinGecko\u061B \u0648\u0625\u0630\u0627 \u0644\u0645 \u062A\u0643\u0646 \u0645\u062A\u0627\u062D\u0629\u060C \u062A\u064F\u0648\u0633\u064E\u0645 \u0627\u0644\u0642\u064A\u0645 \u0628\u0627\u0644\u062F\u0648\u0644\u0627\u0631 \u0627\u0644\u0623\u0645\u0631\u064A\u0643\u064A (USD).",
    "display.save": "\u062D\u0641\u0638 \u0627\u0644\u062A\u0641\u0636\u064A\u0644\u0627\u062A"
  };

  // src/locales/he.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var he = {
    // ---- shared
    "common.back": "\u05D7\u05D6\u05E8\u05D4",
    "common.saved": "\u05D4\u05D4\u05E2\u05D3\u05E4\u05D5\u05EA \u05E0\u05E9\u05DE\u05E8\u05D5",
    "common.saveFailed": "\u05D4\u05E9\u05DE\u05D9\u05E8\u05D4 \u05E0\u05DB\u05E9\u05DC\u05D4. \u05E0\u05E1\u05D5 \u05E9\u05D5\u05D1.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u05D0\u05D9\u05E9\u05D5\u05E8 \u05D0\u05E8\u05E0\u05E7",
    "approval.account": "\u05D7\u05E9\u05D1\u05D5\u05DF",
    "approval.chain": "\u05E8\u05E9\u05EA",
    "approval.undecodedTitle": "\u05DC\u05D0 \u05E4\u05D5\u05E2\u05E0\u05D7 \u05E2\u05DC \u05D9\u05D3\u05D9 \u05D4\u05D0\u05E8\u05E0\u05E7 \u2014 \u05D1\u05D3\u05E7\u05D5 \u05D1\u05E7\u05E4\u05D9\u05D3\u05D4:",
    "approval.payloadSummary": "\u05D1\u05E7\u05E9\u05D4 \u05D2\u05D5\u05DC\u05DE\u05D9\u05EA",
    "approval.payloadLabel": "\u05DE\u05D8\u05E2\u05DF",
    "approval.reject": "\u05D3\u05D7\u05D9\u05D9\u05D4",
    "approval.approve": "\u05D0\u05D9\u05E9\u05D5\u05E8",
    "approval.kind.connect": "\u05E8\u05D5\u05E6\u05D4 \u05DC\u05D4\u05EA\u05D7\u05D1\u05E8 \u05DC\u05D0\u05E8\u05E0\u05E7 \u05E9\u05DC\u05DA",
    "approval.kind.signMessage": "\u05E8\u05D5\u05E6\u05D4 \u05E9\u05EA\u05D7\u05EA\u05D5\u05DD \u05E2\u05DC \u05D4\u05D5\u05D3\u05E2\u05D4",
    "approval.kind.signTransaction": "\u05E8\u05D5\u05E6\u05D4 \u05E9\u05EA\u05D0\u05E9\u05E8 \u05E2\u05E1\u05E7\u05D4",
    "approval.kind.switchChain": "\u05E8\u05D5\u05E6\u05D4 \u05DC\u05D4\u05D7\u05DC\u05D9\u05E3 \u05D0\u05EA \u05D4\u05E8\u05E9\u05EA \u05E9\u05DC \u05D4\u05D0\u05E8\u05E0\u05E7 \u05E9\u05DC\u05DA (EIP-3326)",
    "approval.kind.addChain": "\u05E8\u05D5\u05E6\u05D4 \u05DC\u05D4\u05D5\u05E1\u05D9\u05E3 \u05E8\u05E9\u05EA EVM \u05DE\u05D5\u05EA\u05D0\u05DE\u05EA \u05D0\u05D9\u05E9\u05D9\u05EA",
    // ---- onboarding + import
    "onboarding.intro": "\u05E6\u05E8\u05D5 \u05D0\u05E8\u05E0\u05E7 \u05D7\u05D3\u05E9 \u05D0\u05D5 \u05E9\u05D7\u05D6\u05E8\u05D5 \u05D0\u05E8\u05E0\u05E7 \u05E7\u05D9\u05D9\u05DD.",
    "onboarding.create": "\u05D9\u05E6\u05D9\u05E8\u05EA \u05D0\u05E8\u05E0\u05E7 \u05D7\u05D3\u05E9",
    "onboarding.import": "\u05D9\u05D9\u05D1\u05D5\u05D0 \u05D1\u05D9\u05D8\u05D5\u05D9 \u05E7\u05D9\u05D9\u05DD",
    "onboarding.advancedPassphrase": "\u05DE\u05EA\u05E7\u05D3\u05DD: \u05D4\u05D5\u05E1\u05D9\u05E4\u05D5 \u05E1\u05D9\u05E1\u05DE\u05EA \u05D1\u05D9\u05D8\u05D5\u05D9 (\u05DE\u05D9\u05DC\u05D4 25)",
    "onboarding.startingEngine": "\u05DE\u05E4\u05E2\u05D9\u05DC \u05D0\u05EA \u05DE\u05E0\u05D5\u05E2 \u05D4\u05DE\u05E4\u05EA\u05D7\u05D5\u05EA\u2026",
    "onboarding.showWords.title": "\u05D1\u05D9\u05D8\u05D5\u05D9 \u05D4\u05E9\u05D7\u05D6\u05D5\u05E8 \u05E9\u05DC\u05DA",
    "onboarding.showWords.warn": "\u05E8\u05E9\u05DE\u05D5 \u05D0\u05EA {count} \u05D4\u05DE\u05D9\u05DC\u05D9\u05DD \u05D4\u05DC\u05DC\u05D5 \u05E2\u05DC \u05E0\u05D9\u05D9\u05E8, \u05DC\u05E4\u05D9 \u05D4\u05E1\u05D3\u05E8. \u05D4\u05DF \u05D4\u05D0\u05E8\u05E0\u05E7 \u05E2\u05E6\u05DE\u05D5 \u2014 \u05DE\u05D9 \u05E9\u05DE\u05D7\u05D6\u05D9\u05E7 \u05D1\u05D4\u05DF \u05DE\u05D7\u05D6\u05D9\u05E7 \u05D1\u05D4\u05DB\u05D5\u05DC, \u05D5\u05D0\u05E3 \u05D0\u05D7\u05D3 (\u05DB\u05D5\u05DC\u05DC \u05D0\u05E0\u05D7\u05E0\u05D5) \u05DC\u05D0 \u05D9\u05DB\u05D5\u05DC \u05DC\u05E9\u05D7\u05D6\u05E8 \u05D0\u05D5\u05EA\u05DF \u05E2\u05D1\u05D5\u05E8\u05DA.",
    "onboarding.showWords.done": "\u05E8\u05E9\u05DE\u05EA\u05D9 \u05D0\u05D5\u05EA\u05DF",
    "onboarding.verify.title": "\u05D4\u05D5\u05DB\u05D9\u05D7\u05D5 \u05D6\u05D0\u05EA",
    "onboarding.verify.intro": "\u05D4\u05D6\u05D9\u05E0\u05D5 \u05D0\u05EA \u05D4\u05DE\u05D9\u05DC\u05D9\u05DD \u05D4\u05DE\u05D1\u05D5\u05E7\u05E9\u05D5\u05EA \u05DE\u05D4\u05D2\u05D9\u05D1\u05D5\u05D9 \u05D4\u05DB\u05EA\u05D5\u05D1 \u05E9\u05DC\u05DB\u05DD \u2014 \u05DC\u05D0 \u05DE\u05D4\u05D6\u05D9\u05DB\u05E8\u05D5\u05DF.",
    "onboarding.verify.wordPlaceholder": "\u05DE\u05D9\u05DC\u05D4 #{index}",
    "onboarding.verify.showAgain": "\u05D4\u05E6\u05D2 \u05DE\u05D9\u05DC\u05D9\u05DD \u05E9\u05D5\u05D1",
    "onboarding.verify.check": "\u05D0\u05D9\u05DE\u05D5\u05EA",
    "onboarding.verify.mismatch": "\u05DE\u05D9\u05DC\u05D4 \u05D0\u05D7\u05EA \u05D0\u05D5 \u05D9\u05D5\u05EA\u05E8 \u05D0\u05D9\u05E0\u05DF \u05EA\u05D5\u05D0\u05DE\u05D5\u05EA. \u05D1\u05D3\u05E7\u05D5 \u05D0\u05EA \u05D4\u05D2\u05D9\u05D1\u05D5\u05D9 \u05D4\u05E0\u05D9\u05D9\u05E8 \u05E9\u05DC\u05DB\u05DD.",
    "onboarding.import.title": "\u05D9\u05D9\u05D1\u05D5\u05D0 \u05D0\u05E8\u05E0\u05E7",
    "onboarding.import.placeholder": "\u05D4\u05D1\u05D9\u05D8\u05D5\u05D9 \u05E9\u05DC\u05DA \u05D1\u05DF 12/24 \u05DE\u05D9\u05DC\u05D9\u05DD",
    "onboarding.import.continue": "\u05D4\u05DE\u05E9\u05DA",
    "onboarding.setPassword.title": "\u05D4\u05D2\u05D3\u05D9\u05E8\u05D5 \u05E1\u05D9\u05E1\u05DE\u05D4",
    "onboarding.setPassword.save": "\u05E9\u05DE\u05D9\u05E8\u05EA \u05D0\u05E8\u05E0\u05E7",
    "onboarding.setPassword.encrypting": "\u05DE\u05E6\u05E4\u05D9\u05DF\u2026",
    "onboarding.setPassword.deriving": "\u05D2\u05D5\u05D6\u05E8 \u05DB\u05EA\u05D5\u05D1\u05D5\u05EA\u2026",
    "onboarding.setPassword.mismatch": "\u05E1\u05D9\u05E1\u05DE\u05D0\u05D5\u05EA \u05D4\u05D1\u05D9\u05D8\u05D5\u05D9 \u05D0\u05D9\u05E0\u05DF \u05EA\u05D5\u05D0\u05DE\u05D5\u05EA.",
    // ---- send / confirm
    "send.title": "\u05E9\u05DC\u05D9\u05D7\u05D4",
    "send.intro": "\u05E9\u05DC\u05D7\u05D5 \u05DC\u05D0\u05E8\u05E0\u05E7 \u05D0\u05D7\u05E8. \u05D4\u05EA\u05D0\u05D9\u05DE\u05D5 \u05D0\u05EA \u05D4\u05E8\u05E9\u05EA \u05DC\u05E0\u05DE\u05E2\u05DF.",
    "send.network": "\u05E8\u05E9\u05EA",
    "send.recipient": "\u05DB\u05EA\u05D5\u05D1\u05EA \u05D4\u05E0\u05DE\u05E2\u05DF",
    "send.recipientPlaceholder": "\u05D4\u05D3\u05D1\u05D9\u05E7\u05D5 \u05DB\u05EA\u05D5\u05D1\u05EA \u05D0\u05E8\u05E0\u05E7",
    "send.amountPlaceholder": "\u05E1\u05DB\u05D5\u05DD",
    "send.memoPlaceholder": "Memo (\u05D4\u05E4\u05E7\u05D3\u05D5\u05EA XRP \u2014 \u05D4\u05D3\u05D1\u05D9\u05E7\u05D5 \u05DE\u05D4\u05D2\u05E9\u05E8)",
    "send.back": "\u05D7\u05D6\u05E8\u05D4",
    "send.reviewAndSend": "\u05E1\u05E7\u05D9\u05E8\u05D4 \u05D5\u05E9\u05DC\u05D9\u05D7\u05D4",
    "send.belowBaseFee": "\u05D4\u05E2\u05DE\u05DC\u05D4 \u05D4\u05D6\u05D5 \u05E0\u05DE\u05D5\u05DB\u05D4 \u05DE\u05D4\u05E2\u05DE\u05DC\u05D4 \u05D4\u05D1\u05E1\u05D9\u05E1\u05D9\u05EA \u05D4\u05E0\u05D5\u05DB\u05D7\u05D9\u05EA \u2014 \u05D4\u05E2\u05E1\u05E7\u05D4 \u05DC\u05E2\u05D5\u05DC\u05DD \u05DC\u05D0 \u05EA\u05D9\u05DB\u05DC\u05DC. \u05D4\u05E2\u05DC\u05D5 \u05D0\u05D5\u05EA\u05D4 \u05DC\u05E4\u05E0\u05D9 \u05D4\u05E9\u05DC\u05D9\u05D7\u05D4.",
    "send.feeConfirm": "{message}\n\n\u05DC\u05E9\u05DC\u05D5\u05D7 \u05D1\u05DB\u05DC \u05D6\u05D0\u05EA?",
    "send.confirm": "\u05DC\u05E9\u05DC\u05D5\u05D7 {amount} \u05D0\u05DC\n{recipient}\n\n\u05D3\u05E8\u05DA {network}?\n\n\u05DC\u05D0 \u05E0\u05D9\u05EA\u05DF \u05DC\u05D1\u05D8\u05DC \u05E4\u05E2\u05D5\u05DC\u05D4 \u05D6\u05D5.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u05DC\u05D0 \u05E6\u05D5\u05E8\u05E3 MEMO. \u05D0\u05DD \u05D4\u05D9\u05E2\u05D3 \u05D4\u05D6\u05D4 \u05D3\u05D5\u05E8\u05E9 memo (\u05D2\u05E9\u05E8, \u05D1\u05D5\u05E8\u05E1\u05D4 \u05D0\u05D5 \u05DB\u05EA\u05D5\u05D1\u05EA \u05D4\u05E4\u05E7\u05D3\u05D4), \u05D9\u05D9\u05EA\u05DB\u05DF \u05E9\u05D4\u05DB\u05E1\u05E4\u05D9\u05DD \u05DC\u05D0 \u05E0\u05D9\u05EA\u05E0\u05D9\u05DD \u05DC\u05E9\u05D7\u05D6\u05D5\u05E8 \u05D1\u05DC\u05E2\u05D3\u05D9\u05D5.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u05D4\u05DE\u05D9\u05E0\u05D9\u05DE\u05D5\u05DD \u05E9\u05DC THORChain \u05E2\u05D1\u05D5\u05E8 {network} \u05D4\u05D5\u05D0 {minimum} \u2014 \u05D4\u05E4\u05E7\u05D3\u05D5\u05EA \u05D2\u05E9\u05E8 \u05DE\u05EA\u05D7\u05EA \u05DC\u05DB\u05DA \u05DE\u05D5\u05D7\u05D6\u05E8\u05D5\u05EA, \u05D5\u05DC\u05D0 \u05DE\u05D5\u05D7\u05DC\u05E4\u05D5\u05EA.",
    // ---- settings hub
    "settings.title": "\u05D4\u05D2\u05D3\u05E8\u05D5\u05EA",
    "settings.intro": "\u05D4\u05E4\u05DB\u05D5 \u05D0\u05EA \u05D4\u05D0\u05E8\u05E0\u05E7 \u05D4\u05D6\u05D4 \u05DC\u05E9\u05DC\u05DB\u05DD.",
    "settings.section.experience": "\u05D4\u05D7\u05D5\u05D5\u05D9\u05D4 \u05E9\u05DC\u05DA",
    "settings.section.security": "\u05D0\u05D1\u05D8\u05D7\u05D4 \u05D5\u05E4\u05E8\u05D8\u05D9\u05D5\u05EA",
    "settings.section.networks": "\u05E8\u05E9\u05EA\u05D5\u05EA \u05D5\u05D7\u05D9\u05D1\u05D5\u05E8\u05D9\u05DD",
    "settings.section.about": "\u05D0\u05D5\u05D3\u05D5\u05EA Starport",
    "settings.display.row": "\u05E9\u05E4\u05D4 \u05D5\u05DE\u05D8\u05D1\u05E2",
    "settings.display.detail": "\u05D4\u05E2\u05D3\u05E4\u05D5\u05EA \u05EA\u05E6\u05D5\u05D2\u05D4",
    "settings.lock.row": "\u05E0\u05E2\u05D9\u05DC\u05D4 \u05D0\u05D5\u05D8\u05D5\u05DE\u05D8\u05D9\u05EA",
    "settings.password.row": "\u05E9\u05D9\u05E0\u05D5\u05D9 \u05E1\u05D9\u05E1\u05DE\u05D4",
    "settings.password.detail": "\u05D4\u05D2\u05E0\u05D5 \u05E2\u05DC \u05D4\u05DE\u05DB\u05E9\u05D9\u05E8 \u05D4\u05D6\u05D4",
    "settings.sites.row": "\u05D0\u05EA\u05E8\u05D9\u05DD \u05DE\u05D7\u05D5\u05D1\u05E8\u05D9\u05DD",
    "settings.sites.detail": "\u05E1\u05E7\u05E8\u05D5 \u05D0\u05D5 \u05E0\u05EA\u05E7\u05D5 \u05D0\u05E4\u05DC\u05D9\u05E7\u05E6\u05D9\u05D5\u05EA",
    "settings.recovery.group": "\u05E9\u05D7\u05D6\u05D5\u05E8 \u05D5\u05D0\u05D1\u05D8\u05D7\u05D4 \u05DE\u05EA\u05E7\u05D3\u05DE\u05EA",
    "settings.seed.row": "\u05D1\u05D9\u05D8\u05D5\u05D9 \u05E9\u05D7\u05D6\u05D5\u05E8",
    "settings.seed.detail": "\u05D4\u05E6\u05D2 \u05DC\u05D0\u05D7\u05E8 \u05D4\u05D6\u05E0\u05EA \u05D4\u05E1\u05D9\u05E1\u05DE\u05D4",
    "settings.keys.row": "\u05DE\u05E4\u05EA\u05D7\u05D5\u05EA \u05E4\u05E8\u05D8\u05D9\u05D9\u05DD",
    "settings.keys.detail": "\u05D9\u05D9\u05E6\u05D0\u05D5 \u05DE\u05E4\u05EA\u05D7 \u05DC\u05E8\u05E9\u05EA \u05DE\u05E1\u05D5\u05D9\u05DE\u05EA",
    "settings.passphrase.row": "\u05E1\u05D9\u05E1\u05DE\u05EA \u05D1\u05D9\u05D8\u05D5\u05D9 \u05E0\u05D5\u05E1\u05E4\u05EA",
    "settings.customNetworks.row": "\u05E8\u05E9\u05EA\u05D5\u05EA \u05DC\u05D0\u05EA\u05E8\u05D9\u05DD",
    "settings.customNetworks.detail": "\u05D4\u05D5\u05E1\u05D9\u05E4\u05D5 \u05E8\u05E9\u05EA\u05D5\u05EA \u05D5\u05D1\u05D7\u05E8\u05D5 RPC",
    "settings.rpc.row": "RPC \u05DE\u05D5\u05EA\u05D0\u05DD \u05D0\u05D9\u05E9\u05D9\u05EA",
    "settings.rpc.detail": "\u05D4\u05E9\u05EA\u05DE\u05E9\u05D5 \u05D1\u05E1\u05E4\u05E7\u05D9 \u05D4\u05E8\u05E9\u05EA \u05D4\u05DE\u05D5\u05E2\u05D3\u05E4\u05D9\u05DD \u05E2\u05DC\u05D9\u05DB\u05DD",
    "settings.api.row": "\u05DE\u05E4\u05EA\u05D7\u05D5\u05EA API",
    "settings.api.detail": "\u05E0\u05D4\u05DC\u05D5 \u05D2\u05D9\u05E9\u05EA \u05E1\u05E4\u05E7\u05D9\u05DD \u05D0\u05D5\u05E4\u05E6\u05D9\u05D5\u05E0\u05DC\u05D9\u05EA",
    "settings.devnets.row": "\u05E8\u05E9\u05EA\u05D5\u05EA \u05DE\u05E4\u05EA\u05D7\u05D9\u05DD",
    "settings.devnets.detail": "\u05DE\u05D3\u05E8\u05D9\u05DB\u05D9 \u05E2\u05D6\u05E8 \u05DC-devnet \u05D5-testnet",
    "settings.network.group": "\u05E8\u05E9\u05EA \u05D7\u05D9\u05D1\u05D5\u05E8 \u05D0\u05E4\u05DC\u05D9\u05E7\u05E6\u05D9\u05D5\u05EA",
    "settings.network.row": "\u05D0\u05E4\u05DC\u05D9\u05E7\u05E6\u05D9\u05D5\u05EA \u05EA\u05D5\u05D0\u05DE\u05D5\u05EA Solana",
    "settings.xdex.row": "\u05EA\u05D0\u05D9\u05DE\u05D5\u05EA \u05D7\u05D9\u05D1\u05D5\u05E8 XDEX",
    "settings.xdex.detail": "\u05DB\u05D1\u05D5\u05D9 \u05DB\u05D1\u05E8\u05D9\u05E8\u05EA \u05DE\u05D7\u05D3\u05DC \xB7 \u05D4\u05EA\u05D7\u05D1\u05E8\u05D5 \u05D3\u05E8\u05DA Backpack",
    "settings.about.publisher": "Starport \u05DE\u05D5\u05E4\u05E7 \u05E2\u05DC \u05D9\u05D3\u05D9 Starport LLC.",
    "settings.website.row": "\u05D0\u05EA\u05E8 \u05D4\u05DE\u05D5\u05E6\u05E8",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u05E2\u05D3\u05DB\u05D5\u05E0\u05D9 \u05D0\u05E8\u05E0\u05E7",
    "settings.updates.detail": "\u05D2\u05E8\u05E1\u05D4, \u05E2\u05D3\u05DB\u05D5\u05E0\u05D9\u05DD \u05D0\u05D5\u05D8\u05D5\u05DE\u05D8\u05D9\u05D9\u05DD \u05D5\u05DE\u05E6\u05D1 \u05E2\u05D3\u05DB\u05D5\u05DF",
    "settings.help.row": "\u05E2\u05D6\u05E8\u05D4 \u05D5\u05EA\u05DE\u05D9\u05DB\u05D4",
    "settings.help.detail": "\u05E9\u05DC\u05D9\u05D7\u05D4, \u05E7\u05D1\u05DC\u05D4, \u05D4\u05D7\u05DC\u05E4\u05D5\u05EA \u05D5\u05D2\u05D9\u05D1\u05D5\u05D9\u05D9\u05DD",
    "settings.privacy.row": "\u05D4\u05D5\u05D3\u05E2\u05EA \u05E4\u05E8\u05D8\u05D9\u05D5\u05EA",
    "settings.privacy.detail": "\u05DB\u05D9\u05E6\u05D3 \u05DE\u05D8\u05D5\u05E4\u05DC\u05D9\u05DD \u05E0\u05EA\u05D5\u05E0\u05D9 \u05D4\u05D0\u05E8\u05E0\u05E7",
    "settings.terms.row": "\u05EA\u05E0\u05D0\u05D9\u05DD \u05D5\u05D4\u05E1\u05DB\u05DD \u05DE\u05E9\u05EA\u05DE\u05E9",
    "settings.terms.detail": "\u05D1\u05EA\u05D5\u05E7\u05E3 \u05DE-2 \u05D1\u05D0\u05D5\u05E7\u05D8\u05D5\u05D1\u05E8 2026",
    "settings.back": "\u05D7\u05D6\u05E8\u05D4",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u05E9\u05E4\u05D4 \u05D5\u05DE\u05D8\u05D1\u05E2",
    "display.intro": "\u05D1\u05D7\u05E8\u05D5 \u05DB\u05D9\u05E6\u05D3 \u05D9\u05D5\u05E6\u05D2 \u05D4\u05D0\u05E8\u05E0\u05E7 \u05E9\u05DC\u05DB\u05DD. \u05D4\u05D2\u05D3\u05E8\u05D5\u05EA \u05D0\u05DC\u05D4 \u05D0\u05D9\u05E0\u05DF \u05DE\u05E9\u05E0\u05D5\u05EA \u05D0\u05EA \u05D4\u05E0\u05DB\u05E1\u05D9\u05DD \u05D0\u05D5 \u05E1\u05DB\u05D5\u05DE\u05D9 \u05D4\u05E2\u05E1\u05E7\u05D0\u05D5\u05EA \u05E9\u05DC\u05DB\u05DD.",
    "display.languageLabel": "\u05E9\u05E4\u05D4 \u05D5\u05D0\u05D6\u05D5\u05E8",
    "display.previewNote": "\u05EA\u05E8\u05D2\u05D5\u05DD \u05D4\u05DE\u05DE\u05E9\u05E7 \u05D1\u05E2\u05D9\u05E6\u05D5\u05DE\u05D5. \u05D8\u05E7\u05E1\u05D8 \u05DC\u05DC\u05D0 \u05EA\u05E8\u05D2\u05D5\u05DD \u05DE\u05D5\u05E6\u05D2 \u05D1\u05D0\u05E0\u05D2\u05DC\u05D9\u05EA.",
    "display.currencyLabel": "\u05DE\u05D8\u05D1\u05E2 \u05EA\u05E6\u05D5\u05D2\u05EA \u05EA\u05D9\u05E7",
    "display.currencyNote": "\u05E2\u05E8\u05DB\u05D9 \u05D4\u05EA\u05D9\u05E7 \u05D4\u05DD \u05D4\u05E2\u05E8\u05DB\u05D5\u05EA. \u05E9\u05E2\u05E8\u05D9\u05DD \u05D5\u05DE\u05D2\u05D1\u05DC\u05D5\u05EA \u05E2\u05DE\u05DC\u05D4 \u05E9\u05D5\u05DE\u05E8\u05D9\u05DD \u05E2\u05DC \u05D4\u05DE\u05D8\u05D1\u05E2 \u05D4\u05DE\u05E6\u05D5\u05D9\u05DF \u05D1\u05DE\u05E4\u05D5\u05E8\u05E9. \u05E9\u05E2\u05E8\u05D9 \u05D4\u05D4\u05DE\u05E8\u05D4 \u05DE\u05D2\u05D9\u05E2\u05D9\u05DD \u05DE-CoinGecko; \u05D0\u05DD \u05D0\u05D9\u05E0\u05DD \u05D6\u05DE\u05D9\u05E0\u05D9\u05DD, \u05D4\u05E2\u05E8\u05DB\u05D9\u05DD \u05DE\u05E1\u05D5\u05DE\u05E0\u05D9\u05DD \u05DB-USD.",
    "display.save": "\u05E9\u05DE\u05D9\u05E8\u05EA \u05D4\u05E2\u05D3\u05E4\u05D5\u05EA"
  };

  // src/locales/fa.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var fa = {
    // ---- shared
    "common.back": "\u0628\u0627\u0632\u06AF\u0634\u062A",
    "common.saved": "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0630\u062E\u06CC\u0631\u0647 \u0634\u062F",
    "common.saveFailed": "\u0630\u062E\u06CC\u0631\u0647 \u0646\u0634\u062F. \u0644\u0637\u0641\u0627\u064B \u062F\u0648\u0628\u0627\u0631\u0647 \u062A\u0644\u0627\u0634 \u06A9\u0646\u06CC\u062F.",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u06CC\u0641 \u067E\u0648\u0644",
    "approval.account": "\u062D\u0633\u0627\u0628",
    "approval.chain": "\u0634\u0628\u06A9\u0647",
    "approval.undecodedTitle": "\u062A\u0648\u0633\u0637 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0631\u0645\u0632\u06AF\u0634\u0627\u06CC\u06CC \u0646\u0634\u062F \u2014 \u0628\u0627 \u062F\u0642\u062A \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F:",
    "approval.payloadSummary": "\u062F\u0631\u062E\u0648\u0627\u0633\u062A \u062E\u0627\u0645",
    "approval.payloadLabel": "\u0628\u0627\u0631 \u062F\u0627\u062F\u0647",
    "approval.reject": "\u0631\u062F",
    "approval.approve": "\u062A\u0623\u06CC\u06CC\u062F",
    "approval.kind.connect": "\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u062F \u0628\u0647 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0634\u0645\u0627 \u0645\u062A\u0635\u0644 \u0634\u0648\u062F",
    "approval.kind.signMessage": "\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u062F \u067E\u06CC\u0627\u0645\u06CC \u0631\u0627 \u0627\u0645\u0636\u0627 \u06A9\u0646\u06CC\u062F",
    "approval.kind.signTransaction": "\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u062F \u062A\u0631\u0627\u06A9\u0646\u0634\u06CC \u0631\u0627 \u062A\u0623\u06CC\u06CC\u062F \u06A9\u0646\u06CC\u062F",
    "approval.kind.switchChain": "\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u062F \u0634\u0628\u06A9\u0647\u0654 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0634\u0645\u0627 \u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u062F\u0647\u062F (EIP-3326)",
    "approval.kind.addChain": "\u0645\u06CC\u200C\u062E\u0648\u0627\u0647\u062F \u06CC\u06A9 \u0634\u0628\u06A9\u0647\u0654 EVM \u0633\u0641\u0627\u0631\u0634\u06CC \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u062F",
    // ---- onboarding + import
    "onboarding.intro": "\u06CC\u06A9 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u062C\u062F\u06CC\u062F \u0628\u0633\u0627\u0632\u06CC\u062F \u06CC\u0627 \u06CC\u06A9 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0645\u0648\u062C\u0648\u062F \u0631\u0627 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0646\u06CC\u062F.",
    "onboarding.create": "\u0633\u0627\u062E\u062A \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u062C\u062F\u06CC\u062F",
    "onboarding.import": "\u0648\u0631\u0648\u062F \u0639\u0628\u0627\u0631\u062A \u0645\u0648\u062C\u0648\u062F",
    "onboarding.advancedPassphrase": "\u067E\u06CC\u0634\u0631\u0641\u062A\u0647: \u06CC\u06A9 \u0639\u0628\u0627\u0631\u062A \u0639\u0628\u0648\u0631 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F (\u06A9\u0644\u0645\u0647\u0654 \u06F2\u06F5\u0627\u0645)",
    "onboarding.startingEngine": "\u062F\u0631 \u062D\u0627\u0644 \u0631\u0627\u0647\u200C\u0627\u0646\u062F\u0627\u0632\u06CC \u0645\u0648\u062A\u0648\u0631 \u06A9\u0644\u06CC\u062F\u2026",
    "onboarding.showWords.title": "\u0639\u0628\u0627\u0631\u062A \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0634\u0645\u0627",
    "onboarding.showWords.warn": "\u0627\u06CC\u0646 {count} \u06A9\u0644\u0645\u0647 \u0631\u0627 \u0628\u0647 \u062A\u0631\u062A\u06CC\u0628 \u0631\u0648\u06CC \u06A9\u0627\u063A\u0630 \u0628\u0646\u0648\u06CC\u0633\u06CC\u062F. \u0622\u0646\u200C\u0647\u0627 \u062E\u0648\u062F\u0650 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0647\u0633\u062A\u0646\u062F \u2014 \u0647\u0631 \u06A9\u0633 \u0622\u0646\u200C\u0647\u0627 \u0631\u0627 \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u062F \u0647\u0645\u0647\u200C\u0686\u06CC\u0632 \u0631\u0627 \u062F\u0627\u0631\u062F\u060C \u0648 \u0647\u06CC\u0686\u200C\u06A9\u0633 (\u0627\u0632 \u062C\u0645\u0644\u0647 \u0645\u0627) \u0646\u0645\u06CC\u200C\u062A\u0648\u0627\u0646\u062F \u0622\u0646\u200C\u0647\u0627 \u0631\u0627 \u0628\u0631\u0627\u06CC\u062A\u0627\u0646 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06A9\u0646\u062F.",
    "onboarding.showWords.done": "\u0622\u0646\u200C\u0647\u0627 \u0631\u0627 \u0646\u0648\u0634\u062A\u0645",
    "onboarding.verify.title": "\u0627\u062B\u0628\u0627\u062A\u0634 \u06A9\u0646",
    "onboarding.verify.intro": "\u06A9\u0644\u0645\u0627\u062A \u062E\u0648\u0627\u0633\u062A\u0647\u200C\u0634\u062F\u0647 \u0631\u0627 \u0627\u0632 \u0646\u0633\u062E\u0647\u0654 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u0646\u0648\u0634\u062A\u0647\u200C\u0634\u062F\u0647\u200C\u062A\u0627\u0646 \u0648\u0627\u0631\u062F \u06A9\u0646\u06CC\u062F \u2014 \u0646\u0647 \u0627\u0632 \u062D\u0627\u0641\u0638\u0647.",
    "onboarding.verify.wordPlaceholder": "\u06A9\u0644\u0645\u0647\u0654 #{index}",
    "onboarding.verify.showAgain": "\u0646\u0645\u0627\u06CC\u0634 \u062F\u0648\u0628\u0627\u0631\u0647\u0654 \u06A9\u0644\u0645\u0627\u062A",
    "onboarding.verify.check": "\u0628\u0631\u0631\u0633\u06CC",
    "onboarding.verify.mismatch": "\u06CC\u06A9 \u06CC\u0627 \u0686\u0646\u062F \u06A9\u0644\u0645\u0647 \u0645\u0637\u0627\u0628\u0642\u062A \u0646\u062F\u0627\u0631\u0646\u062F. \u0646\u0633\u062E\u0647\u0654 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646 \u06A9\u0627\u063A\u0630\u06CC \u062E\u0648\u062F \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06A9\u0646\u06CC\u062F.",
    "onboarding.import.title": "\u0648\u0631\u0648\u062F \u06A9\u06CC\u0641 \u067E\u0648\u0644",
    "onboarding.import.placeholder": "\u0639\u0628\u0627\u0631\u062A \u06F1\u06F2/\u06F2\u06F4 \u06A9\u0644\u0645\u0647\u200C\u0627\u06CC \u0634\u0645\u0627",
    "onboarding.import.continue": "\u0627\u062F\u0627\u0645\u0647",
    "onboarding.setPassword.title": "\u06CC\u06A9 \u06AF\u0630\u0631\u0648\u0627\u0698\u0647 \u062A\u0639\u06CC\u06CC\u0646 \u06A9\u0646\u06CC\u062F",
    "onboarding.setPassword.save": "\u0630\u062E\u06CC\u0631\u0647\u0654 \u06A9\u06CC\u0641 \u067E\u0648\u0644",
    "onboarding.setPassword.encrypting": "\u062F\u0631 \u062D\u0627\u0644 \u0631\u0645\u0632\u06AF\u0630\u0627\u0631\u06CC\u2026",
    "onboarding.setPassword.deriving": "\u062F\u0631 \u062D\u0627\u0644 \u0627\u0633\u062A\u062E\u0631\u0627\u062C \u0646\u0634\u0627\u0646\u06CC\u200C\u0647\u0627\u2026",
    "onboarding.setPassword.mismatch": "\u0639\u0628\u0627\u0631\u062A\u200C\u0647\u0627\u06CC \u0639\u0628\u0648\u0631 \u0645\u0637\u0627\u0628\u0642\u062A \u0646\u062F\u0627\u0631\u0646\u062F.",
    // ---- send / confirm
    "send.title": "\u0627\u0631\u0633\u0627\u0644",
    "send.intro": "\u0628\u0647 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u062F\u06CC\u06AF\u0631\u06CC \u0627\u0631\u0633\u0627\u0644 \u06A9\u0646\u06CC\u062F. \u0634\u0628\u06A9\u0647 \u0631\u0627 \u0628\u0627 \u06AF\u06CC\u0631\u0646\u062F\u0647 \u0647\u0645\u0627\u0647\u0646\u06AF \u06A9\u0646\u06CC\u062F.",
    "send.network": "\u0634\u0628\u06A9\u0647",
    "send.recipient": "\u0646\u0634\u0627\u0646\u06CC \u06AF\u06CC\u0631\u0646\u062F\u0647",
    "send.recipientPlaceholder": "\u0646\u0634\u0627\u0646\u06CC \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0631\u0627 \u062C\u0627\u06CC\u200C\u06AF\u0630\u0627\u0631\u06CC \u06A9\u0646\u06CC\u062F",
    "send.amountPlaceholder": "\u0645\u0628\u0644\u063A",
    "send.memoPlaceholder": "Memo (\u0648\u0627\u0631\u06CC\u0632\u0647\u0627\u06CC XRP \u2014 \u0627\u0632 \u067E\u0644 \u062C\u0627\u06CC\u200C\u06AF\u0630\u0627\u0631\u06CC \u06A9\u0646\u06CC\u062F)",
    "send.back": "\u0628\u0627\u0632\u06AF\u0634\u062A",
    "send.reviewAndSend": "\u0628\u0631\u0631\u0633\u06CC \u0648 \u0627\u0631\u0633\u0627\u0644",
    "send.belowBaseFee": "\u0622\u0646 \u06A9\u0627\u0631\u0645\u0632\u062F \u06A9\u0645\u062A\u0631 \u0627\u0632 \u06A9\u0627\u0631\u0645\u0632\u062F \u067E\u0627\u06CC\u0647\u0654 \u0641\u0639\u0644\u06CC \u0627\u0633\u062A \u2014 \u062A\u0631\u0627\u06A9\u0646\u0634 \u0647\u0631\u06AF\u0632 \u062F\u0631\u062C \u0646\u062E\u0648\u0627\u0647\u062F \u0634\u062F. \u067E\u06CC\u0634 \u0627\u0632 \u0627\u0631\u0633\u0627\u0644 \u0622\u0646 \u0631\u0627 \u0627\u0641\u0632\u0627\u06CC\u0634 \u062F\u0647\u06CC\u062F.",
    "send.feeConfirm": "{message}\n\n\u0628\u0627\u0632 \u0647\u0645 \u0627\u0631\u0633\u0627\u0644 \u0634\u0648\u062F\u061F",
    "send.confirm": "\u0627\u0631\u0633\u0627\u0644 {amount} \u0628\u0647\n{recipient}\n\n\u0627\u0632 \u0637\u0631\u06CC\u0642 {network}\u061F\n\n\u0627\u06CC\u0646 \u0639\u0645\u0644 \u0628\u0627\u0632\u06AF\u0634\u062A\u200C\u067E\u0630\u06CC\u0631 \u0646\u06CC\u0633\u062A.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u0647\u06CC\u0686 MEMO \u067E\u06CC\u0648\u0633\u062A \u0646\u0634\u062F\u0647 \u0627\u0633\u062A. \u0627\u06AF\u0631 \u0627\u06CC\u0646 \u0645\u0642\u0635\u062F \u0628\u0647 memo \u0646\u06CC\u0627\u0632 \u062F\u0627\u0634\u062A\u0647 \u0628\u0627\u0634\u062F (\u067E\u0644\u060C \u0635\u0631\u0627\u0641\u06CC \u06CC\u0627 \u0646\u0634\u0627\u0646\u06CC \u0648\u0627\u0631\u06CC\u0632)\u060C \u0628\u062F\u0648\u0646 \u0622\u0646 \u0645\u0645\u06A9\u0646 \u0627\u0633\u062A \u0648\u062C\u0648\u0647 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC\u200C\u0646\u0627\u067E\u0630\u06CC\u0631 \u0628\u0627\u0634\u0646\u062F.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u062D\u062F\u0627\u0642\u0644 THORChain \u0628\u0631\u0627\u06CC {network} \u0628\u0631\u0627\u0628\u0631 {minimum} \u0627\u0633\u062A \u2014 \u0648\u0627\u0631\u06CC\u0632\u0647\u0627\u06CC \u067E\u0644 \u06A9\u0645\u062A\u0631 \u0627\u0632 \u0622\u0646 \u0628\u0627\u0632\u06AF\u0631\u062F\u0627\u0646\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u0646\u062F\u060C \u0646\u0647 \u0645\u0628\u0627\u062F\u0644\u0647.",
    // ---- settings hub
    "settings.title": "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A",
    "settings.intro": "\u0627\u06CC\u0646 \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0631\u0627 \u0627\u0632 \u0622\u0646\u0650 \u062E\u0648\u062F \u06A9\u0646\u06CC\u062F.",
    "settings.section.experience": "\u062A\u062C\u0631\u0628\u0647\u0654 \u0634\u0645\u0627",
    "settings.section.security": "\u0627\u0645\u0646\u06CC\u062A \u0648 \u062D\u0631\u06CC\u0645 \u062E\u0635\u0648\u0635\u06CC",
    "settings.section.networks": "\u0634\u0628\u06A9\u0647\u200C\u0647\u0627 \u0648 \u0627\u062A\u0635\u0627\u0644\u200C\u0647\u0627",
    "settings.section.about": "\u062F\u0631\u0628\u0627\u0631\u0647\u0654 Starport",
    "settings.display.row": "\u0632\u0628\u0627\u0646 \u0648 \u0648\u0627\u062D\u062F \u067E\u0648\u0644",
    "settings.display.detail": "\u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u0646\u0645\u0627\u06CC\u0634",
    "settings.lock.row": "\u0642\u0641\u0644 \u062E\u0648\u062F\u06A9\u0627\u0631",
    "settings.password.row": "\u062A\u063A\u06CC\u06CC\u0631 \u06AF\u0630\u0631\u0648\u0627\u0698\u0647",
    "settings.password.detail": "\u0627\u0632 \u0627\u06CC\u0646 \u062F\u0633\u062A\u06AF\u0627\u0647 \u0645\u062D\u0627\u0641\u0638\u062A \u06A9\u0646\u06CC\u062F",
    "settings.sites.row": "\u0633\u0627\u06CC\u062A\u200C\u0647\u0627\u06CC \u0645\u062A\u0635\u0644",
    "settings.sites.detail": "\u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0647\u0627 \u0631\u0627 \u0628\u0631\u0631\u0633\u06CC \u06CC\u0627 \u0642\u0637\u0639 \u06A9\u0646\u06CC\u062F",
    "settings.recovery.group": "\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0648 \u0627\u0645\u0646\u06CC\u062A \u067E\u06CC\u0634\u0631\u0641\u062A\u0647",
    "settings.seed.row": "\u0639\u0628\u0627\u0631\u062A \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC",
    "settings.seed.detail": "\u067E\u0633 \u0627\u0632 \u0648\u0627\u0631\u062F \u06A9\u0631\u062F\u0646 \u06AF\u0630\u0631\u0648\u0627\u0698\u0647 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F",
    "settings.keys.row": "\u06A9\u0644\u06CC\u062F\u0647\u0627\u06CC \u062E\u0635\u0648\u0635\u06CC",
    "settings.keys.detail": "\u0628\u0631\u0627\u06CC \u0634\u0628\u06A9\u0647\u200C\u0627\u06CC \u0645\u0634\u062E\u0635 \u06CC\u06A9 \u06A9\u0644\u06CC\u062F \u0635\u0627\u062F\u0631 \u06A9\u0646\u06CC\u062F",
    "settings.passphrase.row": "\u0639\u0628\u0627\u0631\u062A \u0639\u0628\u0648\u0631 \u0627\u0636\u0627\u0641\u06CC",
    "settings.customNetworks.row": "\u0634\u0628\u06A9\u0647\u200C\u0647\u0627 \u0628\u0631\u0627\u06CC \u0648\u0628\u200C\u0633\u0627\u06CC\u062A\u200C\u0647\u0627",
    "settings.customNetworks.detail": "\u0634\u0628\u06A9\u0647 \u0627\u0636\u0627\u0641\u0647 \u06A9\u0646\u06CC\u062F \u0648 RPC \u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F",
    "settings.rpc.row": "RPC \u0633\u0641\u0627\u0631\u0634\u06CC",
    "settings.rpc.detail": "\u0627\u0632 \u0627\u0631\u0627\u0626\u0647\u200C\u062F\u0647\u0646\u062F\u06AF\u0627\u0646 \u0634\u0628\u06A9\u0647\u0654 \u062F\u0644\u062E\u0648\u0627\u0647 \u062E\u0648\u062F \u0627\u0633\u062A\u0641\u0627\u062F\u0647 \u06A9\u0646\u06CC\u062F",
    "settings.api.row": "\u06A9\u0644\u06CC\u062F\u0647\u0627\u06CC API",
    "settings.api.detail": "\u062F\u0633\u062A\u0631\u0633\u06CC \u0627\u062E\u062A\u06CC\u0627\u0631\u06CC \u0627\u0631\u0627\u0626\u0647\u200C\u062F\u0647\u0646\u062F\u06AF\u0627\u0646 \u0631\u0627 \u0645\u062F\u06CC\u0631\u06CC\u062A \u06A9\u0646\u06CC\u062F",
    "settings.devnets.row": "\u0634\u0628\u06A9\u0647\u200C\u0647\u0627\u06CC \u062A\u0648\u0633\u0639\u0647\u200C\u062F\u0647\u0646\u062F\u0647",
    "settings.devnets.detail": "\u0631\u0627\u0647\u0646\u0645\u0627\u0647\u0627\u06CC \u0645\u0631\u062C\u0639 devnet \u0648 testnet",
    "settings.network.group": "\u0634\u0628\u06A9\u0647\u0654 \u0627\u062A\u0635\u0627\u0644 \u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0647\u0627",
    "settings.network.row": "\u0628\u0631\u0646\u0627\u0645\u0647\u200C\u0647\u0627\u06CC \u0633\u0627\u0632\u06AF\u0627\u0631 \u0628\u0627 Solana",
    "settings.xdex.row": "\u0633\u0627\u0632\u06AF\u0627\u0631\u06CC \u0627\u062A\u0635\u0627\u0644 XDEX",
    "settings.xdex.detail": "\u0628\u0647\u200C\u0637\u0648\u0631 \u067E\u06CC\u0634\u200C\u0641\u0631\u0636 \u062E\u0627\u0645\u0648\u0634 \xB7 \u0627\u062A\u0635\u0627\u0644 \u0627\u0632 \u0637\u0631\u06CC\u0642 Backpack",
    "settings.about.publisher": "Starport \u062A\u0648\u0633\u0637 Starport LLC \u0645\u0646\u062A\u0634\u0631 \u0645\u06CC\u200C\u0634\u0648\u062F.",
    "settings.website.row": "\u0648\u0628\u200C\u0633\u0627\u06CC\u062A \u0645\u062D\u0635\u0648\u0644",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC\u200C\u0647\u0627\u06CC \u06A9\u06CC\u0641 \u067E\u0648\u0644",
    "settings.updates.detail": "\u0646\u0633\u062E\u0647\u060C \u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC\u200C\u0647\u0627\u06CC \u062E\u0648\u062F\u06A9\u0627\u0631 \u0648 \u0648\u0636\u0639\u06CC\u062A \u0628\u0647\u200C\u0631\u0648\u0632\u0631\u0633\u0627\u0646\u06CC",
    "settings.help.row": "\u0631\u0627\u0647\u0646\u0645\u0627 \u0648 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u06CC",
    "settings.help.detail": "\u0627\u0631\u0633\u0627\u0644\u060C \u062F\u0631\u06CC\u0627\u0641\u062A\u060C \u0645\u0628\u0627\u062F\u0644\u0647 \u0648 \u067E\u0634\u062A\u06CC\u0628\u0627\u0646\u200C\u06AF\u06CC\u0631\u06CC",
    "settings.privacy.row": "\u0627\u0637\u0644\u0627\u0639\u06CC\u0647\u0654 \u062D\u0631\u06CC\u0645 \u062E\u0635\u0648\u0635\u06CC",
    "settings.privacy.detail": "\u0646\u062D\u0648\u0647\u0654 \u0645\u062F\u06CC\u0631\u06CC\u062A \u062F\u0627\u062F\u0647\u200C\u0647\u0627\u06CC \u06A9\u06CC\u0641 \u067E\u0648\u0644",
    "settings.terms.row": "\u0634\u0631\u0627\u06CC\u0637 \u0648 \u062A\u0648\u0627\u0641\u0642\u200C\u0646\u0627\u0645\u0647\u0654 \u06A9\u0627\u0631\u0628\u0631",
    "settings.terms.detail": "\u0627\u0632 \u06F2 \u0627\u06A9\u062A\u0628\u0631 \u06F2\u06F0\u06F2\u06F6 \u0645\u0639\u062A\u0628\u0631 \u0627\u0633\u062A",
    "settings.back": "\u0628\u0627\u0632\u06AF\u0634\u062A",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u0632\u0628\u0627\u0646 \u0648 \u0648\u0627\u062D\u062F \u067E\u0648\u0644",
    "display.intro": "\u0627\u0646\u062A\u062E\u0627\u0628 \u06A9\u0646\u06CC\u062F \u06A9\u06CC\u0641 \u067E\u0648\u0644 \u0634\u0645\u0627 \u0686\u06AF\u0648\u0646\u0647 \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0634\u0648\u062F. \u0627\u06CC\u0646 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A \u062F\u0627\u0631\u0627\u06CC\u06CC\u200C\u0647\u0627 \u06CC\u0627 \u0645\u0628\u0627\u0644\u063A \u062A\u0631\u0627\u06A9\u0646\u0634 \u0634\u0645\u0627 \u0631\u0627 \u062A\u063A\u06CC\u06CC\u0631 \u0646\u0645\u06CC\u200C\u062F\u0647\u062F.",
    "display.languageLabel": "\u0632\u0628\u0627\u0646 \u0648 \u0645\u0646\u0637\u0642\u0647",
    "display.previewNote": "\u062A\u0631\u062C\u0645\u0647\u0654 \u0631\u0627\u0628\u0637 \u06A9\u0627\u0631\u0628\u0631\u06CC \u062F\u0631 \u062C\u0631\u06CC\u0627\u0646 \u0627\u0633\u062A. \u0647\u0631 \u0645\u062A\u0646\u06CC \u0628\u062F\u0648\u0646 \u062A\u0631\u062C\u0645\u0647 \u0628\u0647 \u0627\u0646\u06AF\u0644\u06CC\u0633\u06CC \u0646\u0645\u0627\u06CC\u0634 \u062F\u0627\u062F\u0647 \u0645\u06CC\u200C\u0634\u0648\u062F.",
    "display.currencyLabel": "\u0648\u0627\u062D\u062F \u067E\u0648\u0644 \u0646\u0645\u0627\u06CC\u0634 \u0633\u0628\u062F",
    "display.currencyNote": "\u0627\u0631\u0632\u0634\u200C\u0647\u0627\u06CC \u0633\u0628\u062F \u062A\u062E\u0645\u06CC\u0646\u06CC \u0647\u0633\u062A\u0646\u062F. \u0646\u0631\u062E\u200C\u0647\u0627 \u0648 \u0645\u062D\u062F\u0648\u062F\u06CC\u062A\u200C\u0647\u0627\u06CC \u06A9\u0627\u0631\u0645\u0632\u062F \u0648\u0627\u062D\u062F \u067E\u0648\u0644 \u0635\u0631\u06CC\u062D\u0627\u064B \u0630\u06A9\u0631\u0634\u062F\u0647\u0654 \u062E\u0648\u062F \u0631\u0627 \u062D\u0641\u0638 \u0645\u06CC\u200C\u06A9\u0646\u0646\u062F. \u0646\u0631\u062E\u200C\u0647\u0627\u06CC \u062A\u0628\u062F\u06CC\u0644 \u0627\u0632 CoinGecko \u0645\u06CC\u200C\u0622\u06CC\u0646\u062F\u061B \u0627\u06AF\u0631 \u062F\u0631 \u062F\u0633\u062A\u0631\u0633 \u0646\u0628\u0627\u0634\u0646\u062F\u060C \u0645\u0642\u0627\u062F\u06CC\u0631 \u0628\u0627 USD \u0628\u0631\u0686\u0633\u0628 \u0645\u06CC\u200C\u062E\u0648\u0631\u0646\u062F.",
    "display.save": "\u0630\u062E\u06CC\u0631\u0647\u0654 \u062A\u0646\u0638\u06CC\u0645\u0627\u062A"
  };

  // src/locales/ur.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ur = {
    // ---- shared
    "common.back": "\u0648\u0627\u067E\u0633",
    "common.saved": "\u062A\u0631\u062C\u06CC\u062D\u0627\u062A \u0645\u062D\u0641\u0648\u0638 \u06C1\u0648 \u06AF\u0626\u06CC\u06BA",
    "common.saveFailed": "\u0645\u062D\u0641\u0648\u0638 \u0646\u06C1\u06CC\u06BA \u06C1\u0648 \u0633\u06A9\u0627\u06D4 \u0628\u0631\u0627\u06C1 \u06A9\u0631\u0645 \u062F\u0648\u0628\u0627\u0631\u06C1 \u06A9\u0648\u0634\u0634 \u06A9\u0631\u06CC\u06BA\u06D4",
    // ---- approval window
    "approval.brandline": "Starport \xB7 \u0648\u0627\u0644\u0679 \u06A9\u06CC \u0645\u0646\u0638\u0648\u0631\u06CC",
    "approval.account": "\u0627\u06A9\u0627\u0624\u0646\u0679",
    "approval.chain": "\u0646\u06CC\u0679 \u0648\u0631\u06A9",
    "approval.undecodedTitle": "\u0648\u0627\u0644\u0679 \u0646\u06D2 \u0627\u0633\u06D2 \u0688\u06CC \u06A9\u0648\u0688 \u0646\u06C1\u06CC\u06BA \u06A9\u06CC\u0627 \u2014 \u0627\u062D\u062A\u06CC\u0627\u0637 \u0633\u06D2 \u062C\u0627\u0646\u0686\u06CC\u06BA:",
    "approval.payloadSummary": "\u062E\u0627\u0645 \u062F\u0631\u062E\u0648\u0627\u0633\u062A",
    "approval.payloadLabel": "\u067E\u06D2 \u0644\u0648\u0688",
    "approval.reject": "\u0645\u0633\u062A\u0631\u062F \u06A9\u0631\u06CC\u06BA",
    "approval.approve": "\u0645\u0646\u0638\u0648\u0631 \u06A9\u0631\u06CC\u06BA",
    "approval.kind.connect": "\u0622\u067E \u06A9\u06D2 \u0648\u0627\u0644\u0679 \u0633\u06D2 \u062C\u0691\u0646\u0627 \u0686\u0627\u06C1\u062A\u0627 \u06C1\u06D2",
    "approval.kind.signMessage": "\u0686\u0627\u06C1\u062A\u0627 \u06C1\u06D2 \u06A9\u06C1 \u0622\u067E \u0627\u06CC\u06A9 \u067E\u06CC\u063A\u0627\u0645 \u067E\u0631 \u062F\u0633\u062A\u062E\u0637 \u06A9\u0631\u06CC\u06BA",
    "approval.kind.signTransaction": "\u0686\u0627\u06C1\u062A\u0627 \u06C1\u06D2 \u06A9\u06C1 \u0622\u067E \u0627\u06CC\u06A9 \u0644\u06CC\u0646 \u062F\u06CC\u0646 \u06A9\u06CC \u0645\u0646\u0638\u0648\u0631\u06CC \u062F\u06CC\u06BA",
    "approval.kind.switchChain": "\u0622\u067E \u06A9\u06D2 \u0648\u0627\u0644\u0679 \u06A9\u0627 \u0646\u06CC\u0679 \u0648\u0631\u06A9 \u062A\u0628\u062F\u06CC\u0644 \u06A9\u0631\u0646\u0627 \u0686\u0627\u06C1\u062A\u0627 \u06C1\u06D2 (EIP-3326)",
    "approval.kind.addChain": "\u0627\u06CC\u06A9 \u062D\u0633\u0628\u0650 \u0636\u0631\u0648\u0631\u062A EVM \u0646\u06CC\u0679 \u0648\u0631\u06A9 \u0634\u0627\u0645\u0644 \u06A9\u0631\u0646\u0627 \u0686\u0627\u06C1\u062A\u0627 \u06C1\u06D2",
    // ---- onboarding + import
    "onboarding.intro": "\u0646\u06CC\u0627 \u0648\u0627\u0644\u0679 \u0628\u0646\u0627\u0626\u06CC\u06BA \u06CC\u0627 \u0645\u0648\u062C\u0648\u062F\u06C1 \u0628\u062D\u0627\u0644 \u06A9\u0631\u06CC\u06BA\u06D4",
    "onboarding.create": "\u0646\u06CC\u0627 \u0648\u0627\u0644\u0679 \u0628\u0646\u0627\u0626\u06CC\u06BA",
    "onboarding.import": "\u0645\u0648\u062C\u0648\u062F\u06C1 \u0641\u0642\u0631\u06C1 \u062F\u0631\u0622\u0645\u062F \u06A9\u0631\u06CC\u06BA",
    "onboarding.advancedPassphrase": "\u062C\u062F\u06CC\u062F: \u0627\u06CC\u06A9 \u067E\u0627\u0633 \u0641\u0631\u06CC\u0632 \u0634\u0627\u0645\u0644 \u06A9\u0631\u06CC\u06BA (25\u0648\u0627\u06BA \u0644\u0641\u0638)",
    "onboarding.startingEngine": "\u06A9\u06CC \u0627\u0646\u062C\u0646 \u0634\u0631\u0648\u0639 \u06C1\u0648 \u0631\u06C1\u0627 \u06C1\u06D2\u2026",
    "onboarding.showWords.title": "\u0622\u067E \u06A9\u0627 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0641\u0642\u0631\u06C1",
    "onboarding.showWords.warn": "\u06CC\u06C1 {count} \u0627\u0644\u0641\u0627\u0638 \u062A\u0631\u062A\u06CC\u0628 \u0633\u06D2 \u06A9\u0627\u063A\u0630 \u067E\u0631 \u0644\u06A9\u06BE\u06CC\u06BA\u06D4 \u06CC\u06C1\u06CC \u0648\u0627\u0644\u0679 \u06C1\u06CC\u06BA \u2014 \u062C\u0633 \u06A9\u06D2 \u067E\u0627\u0633 \u06CC\u06C1 \u06C1\u0648\u06BA \u0627\u064F\u0633 \u06A9\u06D2 \u067E\u0627\u0633 \u0633\u0628 \u06A9\u0686\u06BE \u06C1\u06D2\u060C \u0627\u0648\u0631 \u06A9\u0648\u0626\u06CC \u0628\u06BE\u06CC (\u06C1\u0645 \u0628\u06BE\u06CC \u0646\u06C1\u06CC\u06BA) \u0627\u0646\u06C1\u06CC\u06BA \u0622\u067E \u06A9\u06D2 \u0644\u06CC\u06D2 \u0628\u062D\u0627\u0644 \u0646\u06C1\u06CC\u06BA \u06A9\u0631 \u0633\u06A9\u062A\u0627\u06D4",
    "onboarding.showWords.done": "\u0645\u06CC\u06BA \u0646\u06D2 \u0627\u0646\u06C1\u06CC\u06BA \u0644\u06A9\u06BE \u0644\u06CC\u0627",
    "onboarding.verify.title": "\u062B\u0627\u0628\u062A \u06A9\u0631\u06CC\u06BA",
    "onboarding.verify.intro": "\u0645\u0637\u0644\u0648\u0628\u06C1 \u0627\u0644\u0641\u0627\u0638 \u0627\u067E\u0646\u06D2 \u062A\u062D\u0631\u06CC\u0631\u06CC \u0628\u06CC\u06A9 \u0627\u067E \u0633\u06D2 \u062F\u0631\u062C \u06A9\u0631\u06CC\u06BA \u2014 \u06CC\u0627\u062F\u062F\u0627\u0634\u062A \u0633\u06D2 \u0646\u06C1\u06CC\u06BA\u06D4",
    "onboarding.verify.wordPlaceholder": "\u0644\u0641\u0638 #{index}",
    "onboarding.verify.showAgain": "\u0627\u0644\u0641\u0627\u0638 \u062F\u0648\u0628\u0627\u0631\u06C1 \u062F\u06A9\u06BE\u0627\u0626\u06CC\u06BA",
    "onboarding.verify.check": "\u062A\u0635\u062F\u06CC\u0642 \u06A9\u0631\u06CC\u06BA",
    "onboarding.verify.mismatch": "\u0627\u06CC\u06A9 \u06CC\u0627 \u0632\u06CC\u0627\u062F\u06C1 \u0627\u0644\u0641\u0627\u0638 \u0645\u0645\u0627\u062B\u0644 \u0646\u06C1\u06CC\u06BA\u06D4 \u0627\u067E\u0646\u0627 \u06A9\u0627\u063A\u0630\u06CC \u0628\u06CC\u06A9 \u0627\u067E \u062F\u06CC\u06A9\u06BE\u06CC\u06BA\u06D4",
    "onboarding.import.title": "\u0648\u0627\u0644\u0679 \u062F\u0631\u0622\u0645\u062F \u06A9\u0631\u06CC\u06BA",
    "onboarding.import.placeholder": "\u0622\u067E \u06A9\u0627 12/24 \u0627\u0644\u0641\u0627\u0638 \u06A9\u0627 \u0641\u0642\u0631\u06C1",
    "onboarding.import.continue": "\u062C\u0627\u0631\u06CC \u0631\u06A9\u06BE\u06CC\u06BA",
    "onboarding.setPassword.title": "\u0627\u06CC\u06A9 \u067E\u0627\u0633 \u0648\u0631\u0688 \u0645\u0642\u0631\u0631 \u06A9\u0631\u06CC\u06BA",
    "onboarding.setPassword.save": "\u0648\u0627\u0644\u0679 \u0645\u062D\u0641\u0648\u0638 \u06A9\u0631\u06CC\u06BA",
    "onboarding.setPassword.encrypting": "\u062E\u0641\u06CC\u06C1 \u06A9\u0627\u0631\u06CC \u06C1\u0648 \u0631\u06C1\u06CC \u06C1\u06D2\u2026",
    "onboarding.setPassword.deriving": "\u067E\u062A\u06D2 \u0627\u062E\u0630 \u06A9\u06CC\u06D2 \u062C\u0627 \u0631\u06C1\u06D2 \u06C1\u06CC\u06BA\u2026",
    "onboarding.setPassword.mismatch": "\u067E\u0627\u0633 \u0641\u0631\u06CC\u0632 \u0645\u0645\u0627\u062B\u0644 \u0646\u06C1\u06CC\u06BA \u06C1\u06CC\u06BA\u06D4",
    // ---- send / confirm
    "send.title": "\u0628\u06BE\u06CC\u062C\u06CC\u06BA",
    "send.intro": "\u06A9\u0633\u06CC \u062F\u0648\u0633\u0631\u06D2 \u0648\u0627\u0644\u0679 \u06A9\u0648 \u0628\u06BE\u06CC\u062C\u06CC\u06BA\u06D4 \u0646\u06CC\u0679 \u0648\u0631\u06A9 \u06A9\u0648 \u0648\u0635\u0648\u0644 \u06A9\u0646\u0646\u062F\u06C1 \u0633\u06D2 \u06C1\u0645 \u0622\u06C1\u0646\u06AF \u06A9\u0631\u06CC\u06BA\u06D4",
    "send.network": "\u0646\u06CC\u0679 \u0648\u0631\u06A9",
    "send.recipient": "\u0648\u0635\u0648\u0644 \u06A9\u0646\u0646\u062F\u06C1 \u06A9\u0627 \u067E\u062A\u06C1",
    "send.recipientPlaceholder": "\u0648\u0627\u0644\u0679 \u067E\u062A\u06C1 \u0686\u0633\u067E\u0627\u06BA \u06A9\u0631\u06CC\u06BA",
    "send.amountPlaceholder": "\u0631\u0642\u0645",
    "send.memoPlaceholder": "Memo (XRP \u062C\u0645\u0639 \u2014 \u067E\u0644 \u0633\u06D2 \u0686\u0633\u067E\u0627\u06BA \u06A9\u0631\u06CC\u06BA)",
    "send.back": "\u0648\u0627\u067E\u0633",
    "send.reviewAndSend": "\u062C\u0627\u0626\u0632\u06C1 \u0644\u06CC\u06BA \u0627\u0648\u0631 \u0628\u06BE\u06CC\u062C\u06CC\u06BA",
    "send.belowBaseFee": "\u0648\u06C1 \u0641\u06CC\u0633 \u0645\u0648\u062C\u0648\u062F\u06C1 \u0628\u0646\u06CC\u0627\u062F\u06CC \u0641\u06CC\u0633 \u0633\u06D2 \u06A9\u0645 \u06C1\u06D2 \u2014 \u0644\u06CC\u0646 \u062F\u06CC\u0646 \u06A9\u0628\u06BE\u06CC \u0634\u0627\u0645\u0644 \u0646\u06C1\u06CC\u06BA \u06C1\u0648\u06AF\u0627\u06D4 \u0628\u06BE\u06CC\u062C\u0646\u06D2 \u0633\u06D2 \u067E\u06C1\u0644\u06D2 \u0627\u0633\u06D2 \u0628\u0691\u06BE\u0627\u0626\u06CC\u06BA\u06D4",
    "send.feeConfirm": "{message}\n\n\u067E\u06BE\u0631 \u0628\u06BE\u06CC \u0628\u06BE\u06CC\u062C\u06CC\u06BA\u061F",
    "send.confirm": "{amount} \u0628\u06BE\u06CC\u062C\u06CC\u06BA\n{recipient} \u06A9\u0648\n\n{network} \u06A9\u06D2 \u0630\u0631\u06CC\u0639\u06D2\u061F\n\n\u0627\u0633\u06D2 \u0648\u0627\u067E\u0633 \u0646\u06C1\u06CC\u06BA \u0644\u06CC\u0627 \u062C\u0627 \u0633\u06A9\u062A\u0627\u06D4{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u06A9\u0648\u0626\u06CC MEMO \u0645\u0646\u0633\u0644\u06A9 \u0646\u06C1\u06CC\u06BA\u06D4 \u0627\u06AF\u0631 \u0627\u0633 \u0645\u0646\u0632\u0644 \u06A9\u0648 memo \u062F\u0631\u06A9\u0627\u0631 \u06C1\u0648 (\u067E\u0644\u060C \u0627\u06CC\u06A9\u0633\u0686\u06CC\u0646\u062C \u06CC\u0627 \u062C\u0645\u0639 \u06A9\u0631\u0646\u06D2 \u06A9\u0627 \u067E\u062A\u06C1)\u060C \u062A\u0648 \u0627\u0633 \u06A9\u06D2 \u0628\u063A\u06CC\u0631 \u0631\u0642\u0645 \u0646\u0627\u0642\u0627\u0628\u0644\u0650 \u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u06C1\u0648 \u0633\u06A9\u062A\u06CC \u06C1\u06D2\u06D4",
    "send.thorMinimum": "\n\n\u2139\uFE0F {network} \u06A9\u06D2 \u0644\u06CC\u06D2 THORChain \u06A9\u06CC \u06A9\u0645 \u0627\u0632 \u06A9\u0645 \u062D\u062F {minimum} \u06C1\u06D2 \u2014 \u0627\u0633 \u0633\u06D2 \u06A9\u0645 \u067E\u0644 \u062C\u0645\u0639 \u0648\u0627\u067E\u0633 \u06A9\u06CC\u06D2 \u062C\u0627\u062A\u06D2 \u06C1\u06CC\u06BA\u060C \u062A\u0628\u062F\u06CC\u0644 \u0646\u06C1\u06CC\u06BA\u06D4",
    // ---- settings hub
    "settings.title": "\u062A\u0631\u062A\u06CC\u0628\u0627\u062A",
    "settings.intro": "\u0627\u0633 \u0648\u0627\u0644\u0679 \u06A9\u0648 \u0627\u067E\u0646\u0627 \u0628\u0646\u0627\u0626\u06CC\u06BA\u06D4",
    "settings.section.experience": "\u0622\u067E \u06A9\u0627 \u062A\u062C\u0631\u0628\u06C1",
    "settings.section.security": "\u0633\u06CC\u06A9\u06CC\u0648\u0631\u0679\u06CC \u0627\u0648\u0631 \u0631\u0627\u0632\u062F\u0627\u0631\u06CC",
    "settings.section.networks": "\u0646\u06CC\u0679 \u0648\u0631\u06A9\u0633 \u0627\u0648\u0631 \u06A9\u0646\u06A9\u0634\u0646\u0632",
    "settings.section.about": "Starport \u06A9\u06D2 \u0628\u0627\u0631\u06D2 \u0645\u06CC\u06BA",
    "settings.display.row": "\u0632\u0628\u0627\u0646 \u0627\u0648\u0631 \u06A9\u0631\u0646\u0633\u06CC",
    "settings.display.detail": "\u0688\u0633\u067E\u0644\u06D2 \u062A\u0631\u062C\u06CC\u062D\u0627\u062A",
    "settings.lock.row": "\u062E\u0648\u062F\u06A9\u0627\u0631 \u0644\u0627\u06A9",
    "settings.password.row": "\u067E\u0627\u0633 \u0648\u0631\u0688 \u062A\u0628\u062F\u06CC\u0644 \u06A9\u0631\u06CC\u06BA",
    "settings.password.detail": "\u0627\u0633 \u0688\u06CC\u0648\u0627\u0626\u0633 \u06A9\u06CC \u062D\u0641\u0627\u0638\u062A \u06A9\u0631\u06CC\u06BA",
    "settings.sites.row": "\u062C\u0691\u06CC \u06C1\u0648\u0626\u06CC \u0633\u0627\u0626\u0679\u06CC\u06BA",
    "settings.sites.detail": "\u0627\u06CC\u067E\u0633 \u06A9\u0627 \u062C\u0627\u0626\u0632\u06C1 \u0644\u06CC\u06BA \u06CC\u0627 \u0645\u0646\u0642\u0637\u0639 \u06A9\u0631\u06CC\u06BA",
    "settings.recovery.group": "\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0627\u0648\u0631 \u062C\u062F\u06CC\u062F \u0633\u06CC\u06A9\u06CC\u0648\u0631\u0679\u06CC",
    "settings.seed.row": "\u0628\u0627\u0632\u06CC\u0627\u0628\u06CC \u0641\u0642\u0631\u06C1",
    "settings.seed.detail": "\u067E\u0627\u0633 \u0648\u0631\u0688 \u062F\u0631\u062C \u06A9\u0631\u0646\u06D2 \u06A9\u06D2 \u0628\u0639\u062F \u062F\u06CC\u06A9\u06BE\u06CC\u06BA",
    "settings.keys.row": "\u0646\u062C\u06CC \u06A9\u0644\u06CC\u062F\u06CC\u06BA",
    "settings.keys.detail": "\u0645\u062E\u0635\u0648\u0635 \u0646\u06CC\u0679 \u0648\u0631\u06A9 \u06A9\u06D2 \u0644\u06CC\u06D2 \u06A9\u0644\u06CC\u062F \u0628\u0631\u0622\u0645\u062F \u06A9\u0631\u06CC\u06BA",
    "settings.passphrase.row": "\u0627\u0636\u0627\u0641\u06CC \u067E\u0627\u0633 \u0641\u0631\u06CC\u0632",
    "settings.customNetworks.row": "\u0648\u06CC\u0628 \u0633\u0627\u0626\u0679\u0633 \u06A9\u06D2 \u0644\u06CC\u06D2 \u0646\u06CC\u0679 \u0648\u0631\u06A9\u0633",
    "settings.customNetworks.detail": "\u0646\u06CC\u0679 \u0648\u0631\u06A9\u0633 \u0634\u0627\u0645\u0644 \u06A9\u0631\u06CC\u06BA \u0627\u0648\u0631 RPC \u0645\u0646\u062A\u062E\u0628 \u06A9\u0631\u06CC\u06BA",
    "settings.rpc.row": "\u062D\u0633\u0628\u0650 \u0636\u0631\u0648\u0631\u062A RPC",
    "settings.rpc.detail": "\u0627\u067E\u0646\u06D2 \u067E\u0633\u0646\u062F\u06CC\u062F\u06C1 \u0646\u06CC\u0679 \u0648\u0631\u06A9 \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0646\u0646\u062F\u06AF\u0627\u0646 \u0627\u0633\u062A\u0639\u0645\u0627\u0644 \u06A9\u0631\u06CC\u06BA",
    "settings.api.row": "API \u06A9\u0644\u06CC\u062F\u06CC\u06BA",
    "settings.api.detail": "\u0627\u062E\u062A\u06CC\u0627\u0631\u06CC \u0641\u0631\u0627\u06C1\u0645 \u06A9\u0646\u0646\u062F\u06C1 \u0631\u0633\u0627\u0626\u06CC \u06A9\u0627 \u0627\u0646\u062A\u0638\u0627\u0645 \u06A9\u0631\u06CC\u06BA",
    "settings.devnets.row": "\u0688\u0648\u06CC\u0644\u067E\u0631 \u0646\u06CC\u0679 \u0648\u0631\u06A9\u0633",
    "settings.devnets.detail": "devnet \u0627\u0648\u0631 testnet \u06A9\u06D2 \u062D\u0648\u0627\u0644\u06C1 \u062C\u0627\u062A\u06CC \u0631\u06C1\u0646\u0645\u0627",
    "settings.network.group": "\u0627\u06CC\u067E \u06A9\u0646\u06A9\u0634\u0646 \u0646\u06CC\u0679 \u0648\u0631\u06A9",
    "settings.network.row": "Solana \u06A9\u06D2 \u0645\u0648\u0627\u0641\u0642 \u0627\u06CC\u067E\u0633",
    "settings.xdex.row": "XDEX \u06A9\u0646\u06A9\u0634\u0646 \u0645\u0637\u0627\u0628\u0642\u062A",
    "settings.xdex.detail": "\u0628\u0637\u0648\u0631 \u0688\u06CC\u0641\u0627\u0644\u0679 \u0628\u0646\u062F \xB7 Backpack \u06A9\u06D2 \u0630\u0631\u06CC\u0639\u06D2 \u062C\u0691\u06CC\u06BA",
    "settings.about.publisher": "Starport \u06A9\u0648 Starport LLC \u0634\u0627\u0626\u0639 \u06A9\u0631\u062A\u0627 \u06C1\u06D2\u06D4",
    "settings.website.row": "\u067E\u0631\u0648\u0688\u06A9\u0679 \u0648\u06CC\u0628 \u0633\u0627\u0626\u0679",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u0648\u0627\u0644\u0679 \u0627\u067E \u0688\u06CC\u0679\u0633",
    "settings.updates.detail": "\u0648\u0631\u0698\u0646\u060C \u062E\u0648\u062F\u06A9\u0627\u0631 \u0627\u067E \u0688\u06CC\u0679\u0633 \u0627\u0648\u0631 \u0627\u067E \u0688\u06CC\u0679 \u0627\u0633\u0679\u06CC\u0679\u0633",
    "settings.help.row": "\u0645\u062F\u062F \u0627\u0648\u0631 \u0645\u0639\u0627\u0648\u0646\u062A",
    "settings.help.detail": "\u0628\u06BE\u06CC\u062C\u0646\u0627\u060C \u0648\u0635\u0648\u0644 \u06A9\u0631\u0646\u0627\u060C \u062A\u0628\u0627\u062F\u0644\u06D2 \u0627\u0648\u0631 \u0628\u06CC\u06A9 \u0627\u067E",
    "settings.privacy.row": "\u0631\u0627\u0632\u062F\u0627\u0631\u06CC \u06A9\u0627 \u0646\u0648\u0679\u0633",
    "settings.privacy.detail": "\u0648\u0627\u0644\u0679 \u0688\u06CC\u0679\u0627 \u06A9\u06CC\u0633\u06D2 \u0633\u0646\u0628\u06BE\u0627\u0644\u0627 \u062C\u0627\u062A\u0627 \u06C1\u06D2",
    "settings.terms.row": "\u0634\u0631\u0627\u0626\u0637 \u0648 \u0635\u0627\u0631\u0641 \u0645\u0639\u0627\u06C1\u062F\u06C1",
    "settings.terms.detail": "2 \u0627\u06A9\u062A\u0648\u0628\u0631 2026 \u0633\u06D2 \u0646\u0627\u0641\u0630",
    "settings.back": "\u0648\u0627\u067E\u0633",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u0632\u0628\u0627\u0646 \u0627\u0648\u0631 \u06A9\u0631\u0646\u0633\u06CC",
    "display.intro": "\u0645\u0646\u062A\u062E\u0628 \u06A9\u0631\u06CC\u06BA \u06A9\u06C1 \u0622\u067E \u06A9\u0627 \u0648\u0627\u0644\u0679 \u06A9\u06CC\u0633\u06D2 \u062F\u06A9\u06BE\u0627\u06CC\u0627 \u062C\u0627\u0626\u06D2\u06D4 \u06CC\u06C1 \u062A\u0631\u062A\u06CC\u0628\u0627\u062A \u0622\u067E \u06A9\u06D2 \u0627\u062B\u0627\u062B\u0648\u06BA \u06CC\u0627 \u0644\u06CC\u0646 \u062F\u06CC\u0646 \u06A9\u06CC \u0631\u0642\u0648\u0645 \u06A9\u0648 \u062A\u0628\u062F\u06CC\u0644 \u0646\u06C1\u06CC\u06BA \u06A9\u0631\u062A\u06CC\u06BA\u06D4",
    "display.languageLabel": "\u0632\u0628\u0627\u0646 \u0627\u0648\u0631 \u062E\u0637\u06C1",
    "display.previewNote": "\u0627\u0646\u0679\u0631\u0641\u06CC\u0633 \u06A9\u0627 \u062A\u0631\u062C\u0645\u06C1 \u062C\u0627\u0631\u06CC \u06C1\u06D2\u06D4 \u0628\u063A\u06CC\u0631 \u062A\u0631\u062C\u0645\u06D2 \u06A9\u0627 \u0645\u062A\u0646 \u0627\u0646\u06AF\u0631\u06CC\u0632\u06CC \u0645\u06CC\u06BA \u062F\u06A9\u06BE\u0627\u06CC\u0627 \u062C\u0627\u062A\u0627 \u06C1\u06D2\u06D4",
    "display.currencyLabel": "\u067E\u0648\u0631\u0679 \u0641\u0648\u0644\u06CC\u0648 \u0688\u0633\u067E\u0644\u06D2 \u06A9\u0631\u0646\u0633\u06CC",
    "display.currencyNote": "\u067E\u0648\u0631\u0679 \u0641\u0648\u0644\u06CC\u0648 \u06A9\u06CC \u0627\u0642\u062F\u0627\u0631 \u062A\u062E\u0645\u06CC\u0646\u06D2 \u06C1\u06CC\u06BA\u06D4 \u06A9\u0648\u0679\u06CC\u0634\u0646\u0632 \u0627\u0648\u0631 \u0641\u06CC\u0633 \u06A9\u06CC \u062D\u062F\u0648\u062F \u0627\u067E\u0646\u06CC \u0648\u0627\u0636\u062D \u0637\u0648\u0631 \u067E\u0631 \u0628\u06CC\u0627\u0646 \u06A9\u0631\u062F\u06C1 \u06A9\u0631\u0646\u0633\u06CC \u0628\u0631\u0642\u0631\u0627\u0631 \u0631\u06A9\u06BE\u062A\u06CC \u06C1\u06CC\u06BA\u06D4 \u062A\u0628\u062F\u06CC\u0644\u06CC \u06A9\u06D2 \u0646\u0631\u062E CoinGecko \u0633\u06D2 \u0622\u062A\u06D2 \u06C1\u06CC\u06BA\u061B \u0627\u06AF\u0631 \u062F\u0633\u062A\u06CC\u0627\u0628 \u0646\u06C1 \u06C1\u0648\u06BA \u062A\u0648 \u0627\u0642\u062F\u0627\u0631 USD \u06A9\u06D2 \u0637\u0648\u0631 \u067E\u0631 \u0638\u0627\u06C1\u0631 \u06A9\u06CC \u062C\u0627\u062A\u06CC \u06C1\u06CC\u06BA\u06D4",
    "display.save": "\u062A\u0631\u062C\u06CC\u062D\u0627\u062A \u0645\u062D\u0641\u0648\u0638 \u06A9\u0631\u06CC\u06BA"
  };

  // src/locales/sw.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var sw = {
    // ---- shared
    "common.back": "Rudi",
    "common.saved": "Mapendeleo yamehifadhiwa",
    "common.saveFailed": "Imeshindwa kuhifadhi. Tafadhali jaribu tena.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 uidhinishaji wa pochi",
    "approval.account": "akaunti",
    "approval.chain": "mtandao",
    "approval.undecodedTitle": "Haijasimbuliwa na pochi \u2014 chunguza kwa uangalifu:",
    "approval.payloadSummary": "Ombi ghafi",
    "approval.payloadLabel": "payload",
    "approval.reject": "Kataa",
    "approval.approve": "Idhinisha",
    "approval.kind.connect": "inataka kuunganishwa na pochi yako",
    "approval.kind.signMessage": "inataka utie sahihi ujumbe",
    "approval.kind.signTransaction": "inataka uidhinishe muamala",
    "approval.kind.switchChain": "inataka kubadilisha mtandao wa pochi yako (EIP-3326)",
    "approval.kind.addChain": "inataka kuongeza mtandao maalum wa EVM",
    // ---- onboarding + import
    "onboarding.intro": "Unda pochi mpya au rejesha iliyopo.",
    "onboarding.create": "Unda pochi mpya",
    "onboarding.import": "Ingiza kifungu cha maneno kilichopo",
    "onboarding.advancedPassphrase": "Juu: ongeza neno la siri (neno la 25)",
    "onboarding.startingEngine": "Inaanzisha injini ya funguo\u2026",
    "onboarding.showWords.title": "Kifungu chako cha urejeshaji",
    "onboarding.showWords.warn": "Andika maneno haya {count} kwenye karatasi, kwa mpangilio. Hii NDIYO pochi \u2014 yeyote aliye nayo ana kila kitu, na hakuna mtu (pamoja nasi) anayeweza kuyarejesha kwa ajili yako.",
    "onboarding.showWords.done": "Nimeyaandika",
    "onboarding.verify.title": "Thibitisha",
    "onboarding.verify.intro": "Weka maneno yaliyoombwa kutoka kwenye nakala yako iliyoandikwa \u2014 sio kutoka kwa kumbukumbu.",
    "onboarding.verify.wordPlaceholder": "Neno #{index}",
    "onboarding.verify.showAgain": "Onyesha maneno tena",
    "onboarding.verify.check": "Thibitisha",
    "onboarding.verify.mismatch": "Neno moja au zaidi hayalingani. Angalia nakala yako ya karatasi.",
    "onboarding.import.title": "Ingiza pochi",
    "onboarding.import.placeholder": "Kifungu chako cha maneno 12/24",
    "onboarding.import.continue": "Endelea",
    "onboarding.setPassword.title": "Weka neno la siri",
    "onboarding.setPassword.save": "Hifadhi pochi",
    "onboarding.setPassword.encrypting": "Inasiri\u2026",
    "onboarding.setPassword.deriving": "Inatengeneza anwani\u2026",
    "onboarding.setPassword.mismatch": "Maneno ya siri hayalingani.",
    // ---- send / confirm
    "send.title": "Tuma",
    "send.intro": "Tuma kwa pochi nyingine. Linganisha mtandao na mpokeaji.",
    "send.network": "Mtandao",
    "send.recipient": "Anwani ya mpokeaji",
    "send.recipientPlaceholder": "Bandika anwani ya pochi",
    "send.amountPlaceholder": "Kiasi",
    "send.memoPlaceholder": "Memo (amana za XRP \u2014 bandika kutoka daraja)",
    "send.back": "Rudi",
    "send.reviewAndSend": "Kagua na utume",
    "send.belowBaseFee": "Ada hiyo iko chini ya ada ya msingi ya sasa \u2014 muamala hautajumuishwa kamwe. Iongeze kabla ya kutuma.",
    "send.feeConfirm": "{message}\n\nTuma hata hivyo?",
    "send.confirm": "Tuma {amount} kwa\n{recipient}\n\nkupitia {network}?\n\nHii haiwezi kutenduliwa.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F HAKUNA MEMO iliyoambatanishwa. Ikiwa lengo hili linahitaji memo (daraja, soko, au anwani ya amana), fedha zinaweza KUTOREJESHWA bila hiyo.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Kiwango cha chini cha THORChain kwa {network} ni {minimum} \u2014 amana za daraja chini yake zinarejeshwa, hazibadilishwi.",
    // ---- settings hub
    "settings.title": "Mipangilio",
    "settings.intro": "Fanya pochi hii kuwa yako.",
    "settings.section.experience": "Uzoefu wako",
    "settings.section.security": "Usalama na faragha",
    "settings.section.networks": "Mitandao na miunganisho",
    "settings.section.about": "Kuhusu Starport",
    "settings.display.row": "Lugha na sarafu",
    "settings.display.detail": "Mapendeleo ya kuonyesha",
    "settings.lock.row": "Kufunga kiotomatiki",
    "settings.password.row": "Badilisha neno la siri",
    "settings.password.detail": "Linda kifaa hiki",
    "settings.sites.row": "Tovuti zilizounganishwa",
    "settings.sites.detail": "Kagua au tenganisha programu",
    "settings.recovery.group": "Urejeshaji na usalama wa hali ya juu",
    "settings.seed.row": "Kifungu cha urejeshaji",
    "settings.seed.detail": "Tazama baada ya kuweka neno lako la siri",
    "settings.keys.row": "Funguo za faragha",
    "settings.keys.detail": "Hamisha ufunguo kwa mtandao maalum",
    "settings.passphrase.row": "Neno la siri la ziada",
    "settings.customNetworks.row": "Mitandao kwa tovuti",
    "settings.customNetworks.detail": "Ongeza mitandao na uchague RPC",
    "settings.rpc.row": "RPC maalum",
    "settings.rpc.detail": "Tumia watoa huduma wa mtandao unaopendelea",
    "settings.api.row": "Funguo za API",
    "settings.api.detail": "Simamia ufikiaji wa watoa huduma wa hiari",
    "settings.devnets.row": "Mitandao ya waendelezaji",
    "settings.devnets.detail": "Miongozo ya marejeleo ya devnet na testnet",
    "settings.network.group": "Mtandao wa muunganisho wa programu",
    "settings.network.row": "Programu zinazolingana na Solana",
    "settings.xdex.row": "Ulinganifu wa muunganisho wa XDEX",
    "settings.xdex.detail": "Imezimwa kwa chaguo-msingi \xB7 unganisha kupitia Backpack",
    "settings.about.publisher": "Starport inachapishwa na Starport LLC.",
    "settings.website.row": "Tovuti ya bidhaa",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Masasisho ya pochi",
    "settings.updates.detail": "Toleo, masasisho ya kiotomatiki na hali ya masasisho",
    "settings.help.row": "Msaada na usaidizi",
    "settings.help.detail": "Kutuma, kupokea, kubadilisha na nakala rudufu",
    "settings.privacy.row": "Ilani ya faragha",
    "settings.privacy.detail": "Jinsi data ya pochi inashughulikiwa",
    "settings.terms.row": "Masharti na makubaliano ya mtumiaji",
    "settings.terms.detail": "Inaanza kutumika Oktoba 2, 2026",
    "settings.back": "Rudi",
    // ---- Language & currency (display preferences) screen
    "display.title": "Lugha na sarafu",
    "display.intro": "Chagua jinsi pochi yako inavyosoma. Mipangilio hii haibadilishi mali zako au viwango vya muamala.",
    "display.languageLabel": "Lugha na eneo",
    "display.previewNote": "Tafsiri ya kiolesura inaendelea. Maandishi yoyote yasiyo na tafsiri yanaonyeshwa kwa Kiingereza.",
    "display.currencyLabel": "Sarafu ya kuonyesha kwingineko",
    "display.currencyNote": "Thamani za kwingineko ni makadirio. Nukuu na mipaka ya ada huhifadhi sarafu iliyotajwa wazi. Viwango vya ubadilishaji vinatoka CoinGecko; ikiwa haipatikani, thamani zinawekwa lebo ya USD.",
    "display.save": "Hifadhi mapendeleo"
  };

  // src/locales/am.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var am = {
    // ---- shared
    "common.back": "\u1270\u1218\u1208\u1235",
    "common.saved": "\u121D\u122D\u132B\u12CE\u127D \u1270\u1240\u121D\u1320\u12CB\u120D",
    "common.saveFailed": "\u121B\u1235\u1240\u1218\u1325 \u12A0\u120D\u1270\u127B\u1208\u121D\u1362 \u12A5\u1263\u12AD\u12CE \u12A5\u1295\u12F0\u1308\u1293 \u12ED\u121E\u12AD\u1229\u1362",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \u12E8\u1266\u122D\u1233 \u121B\u1228\u130B\u1308\u132B",
    "approval.account": "\u1218\u12DD\u1308\u1265",
    "approval.chain": "\u1230\u1295\u1230\u1208\u1275",
    "approval.undecodedTitle": "\u1260\u1266\u122D\u1233 \u12A0\u120D\u1270\u1270\u1228\u130E\u1218\u121D \u2014 \u1260\u1325\u1295\u1243\u1244 \u12ED\u1218\u122D\u121D\u1229\u1366",
    "approval.payloadSummary": "\u1325\u122C \u1325\u12EB\u1244",
    "approval.payloadLabel": "payload",
    "approval.reject": "\u12A0\u1275\u1240\u1260\u120D",
    "approval.approve": "\u12A0\u133D\u12F5\u1245",
    "approval.kind.connect": "\u12A8\u1266\u122D\u1233\u12CE \u130B\u122D \u1208\u1218\u1308\u1293\u1298\u1275 \u12ED\u1348\u120D\u130B\u120D",
    "approval.kind.signMessage": "\u1218\u120D\u12A5\u12AD\u1275 \u12A5\u1295\u12F2\u1348\u122D\u1219 \u12ED\u1348\u120D\u130B\u120D",
    "approval.kind.signTransaction": "\u130D\u1265\u12ED\u1275 \u12A5\u1295\u12F2\u12EB\u1338\u12F5\u1241 \u12ED\u1348\u120D\u130B\u120D",
    "approval.kind.switchChain": "\u12E8\u1266\u122D\u1233\u12CE\u1295 \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1265 \u1208\u1218\u1240\u12E8\u122D \u12ED\u1348\u120D\u130B\u120D (EIP-3326)",
    "approval.kind.addChain": "\u1265\u1301 \u12E8EVM \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1265 \u1208\u1218\u1328\u1218\u122D \u12ED\u1348\u120D\u130B\u120D",
    // ---- onboarding + import
    "onboarding.intro": "\u12A0\u12F2\u1235 \u1266\u122D\u1233 \u12ED\u134D\u1320\u1229 \u12C8\u12ED\u121D \u12EB\u1208\u12CD\u1295 \u12ED\u1218\u120D\u1231\u1362",
    "onboarding.create": "\u12A0\u12F2\u1235 \u1266\u122D\u1233 \u134D\u1320\u122D",
    "onboarding.import": "\u12EB\u1208\u12CD\u1295 \u1210\u1228\u130D \u12A0\u1235\u1308\u1263",
    "onboarding.advancedPassphrase": "\u12E8\u120B\u1240\u1366 \u12E8\u12ED\u1208\u134D \u1210\u1228\u130D \u12EB\u12AD\u1209 (25\u129B\u12CD \u1243\u120D)",
    "onboarding.startingEngine": "\u12E8\u1241\u120D\u134D \u121E\u1270\u122D \u1260\u1218\u1300\u1218\u122D \u120B\u12ED\u2026",
    "onboarding.showWords.title": "\u12E8\u1218\u120D\u1236 \u121B\u130D\u129B \u1210\u1228\u130D\u12CE",
    "onboarding.showWords.warn": "\u12A5\u1290\u12DA\u1205\u1295 {count} \u1243\u120B\u1275 \u1260\u12C8\u1228\u1240\u1275 \u120B\u12ED \u1260\u1245\u12F0\u121D \u1270\u12A8\u1270\u120D \u12ED\u133B\u1349\u1362 \u12A5\u1290\u1231 \u122B\u1231 \u1266\u122D\u1233\u12CD \u1293\u1278\u12CD \u2014 \u12EB\u120B\u1278\u12CD \u121B\u1295\u129B\u12CD\u121D \u1230\u12CD \u1201\u1209\u1295\u121D \u1290\u1308\u122D \u12ED\u12DF\u120D\u1363 \u12A5\u1293 \u121B\u1295\u121D (\u12A5\u129B\u1295 \u1328\u121D\u122E) \u1208\u12A5\u122D\u1235\u12CE \u120A\u1218\u120D\u1233\u1278\u12CD \u12A0\u12ED\u127D\u120D\u121D\u1362",
    "onboarding.showWords.done": "\u133B\u134D\u12B3\u1278\u12CD",
    "onboarding.verify.title": "\u12A0\u1228\u130B\u130D\u1325",
    "onboarding.verify.intro": "\u12E8\u1270\u1320\u12E8\u1241\u1275\u1295 \u1243\u120B\u1275 \u12A8\u133B\u1349\u1275 \u1245\u12F3\u1234\u12CE \u12EB\u1235\u1308\u1261 \u2014 \u12A8\u1275\u12CD\u1235\u1273 \u12A0\u12ED\u12F0\u1208\u121D\u1362",
    "onboarding.verify.wordPlaceholder": "\u1243\u120D #{index}",
    "onboarding.verify.showAgain": "\u1243\u120B\u1271\u1295 \u12A5\u1295\u12F0\u1308\u1293 \u12A0\u1233\u12ED",
    "onboarding.verify.check": "\u12A0\u1228\u130B\u130D\u1325",
    "onboarding.verify.mismatch": "\u12A0\u1295\u12F5 \u12C8\u12ED\u121D \u12A8\u12DA\u12EB \u1260\u120B\u12ED \u1243\u120B\u1275 \u12A0\u12ED\u1218\u1233\u1230\u1209\u121D\u1362 \u12E8\u12C8\u1228\u1240\u1275 \u1245\u12F3\u1234\u12CE\u1295 \u12ED\u1218\u120D\u12A8\u1271\u1362",
    "onboarding.import.title": "\u1266\u122D\u1233 \u12A0\u1235\u1308\u1263",
    "onboarding.import.placeholder": "\u12E8\u12A5\u122D\u1235\u12CE 12/24 \u1243\u120D \u1210\u1228\u130D",
    "onboarding.import.continue": "\u1240\u1325\u120D",
    "onboarding.setPassword.title": "\u12E8\u12ED\u1208\u134D \u1243\u120D \u12EB\u1235\u1240\u121D\u1321",
    "onboarding.setPassword.save": "\u1266\u122D\u1233 \u12A0\u1235\u1240\u121D\u1325",
    "onboarding.setPassword.encrypting": "\u1260\u121B\u1218\u1235\u1320\u122D \u120B\u12ED\u2026",
    "onboarding.setPassword.deriving": "\u12A0\u12F5\u122B\u123B\u12CE\u127D\u1295 \u1260\u121B\u1218\u1295\u1328\u1275 \u120B\u12ED\u2026",
    "onboarding.setPassword.mismatch": "\u12E8\u12ED\u1208\u134D \u1210\u1228\u130E\u127D \u12A0\u12ED\u1218\u1233\u1230\u1209\u121D\u1362",
    // ---- send / confirm
    "send.title": "\u120B\u12AD",
    "send.intro": "\u12C8\u12F0 \u120C\u120B \u1266\u122D\u1233 \u12ED\u120B\u12A9\u1362 \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1261\u1295 \u12A8\u1270\u1240\u1263\u12E9 \u130B\u122D \u12EB\u12DB\u121D\u12F1\u1362",
    "send.network": "\u12A0\u12CD\u1273\u1228 \u1218\u1228\u1265",
    "send.recipient": "\u12E8\u1270\u1240\u1263\u12E9 \u12A0\u12F5\u122B\u123B",
    "send.recipientPlaceholder": "\u12E8\u1266\u122D\u1233 \u12A0\u12F5\u122B\u123B \u12ED\u1208\u1325\u1349",
    "send.amountPlaceholder": "\u1218\u1320\u1295",
    "send.memoPlaceholder": "Memo (\u12E8XRP \u1308\u1262\u12CE\u127D \u2014 \u12A8\u12F5\u120D\u12F5\u12E9 \u12ED\u1208\u1325\u1349)",
    "send.back": "\u1270\u1218\u1208\u1235",
    "send.reviewAndSend": "\u1308\u121D\u130D\u121D\u1293 \u120B\u12AD",
    "send.belowBaseFee": "\u12ED\u1205 \u12AD\u134D\u12EB \u12A8\u12A0\u1201\u1291 \u12E8\u1218\u1220\u1228\u1275 \u12AD\u134D\u12EB \u12EB\u1290\u1230 \u1290\u12CD \u2014 \u130D\u1265\u12ED\u1271 \u1260\u132D\u122B\u123D \u12A0\u12ED\u12AB\u1270\u1275\u121D\u1362 \u12A8\u1218\u120B\u12AD\u12CE \u1260\u134A\u1275 \u12ED\u1328\u121D\u1229\u1275\u1362",
    "send.feeConfirm": "{message}\n\n\u1208\u121B\u1295\u129B\u12CD\u121D \u12ED\u120B\u12A9?",
    "send.confirm": "{amount} \u12C8\u12F0\n{recipient}\n\n\u1260{network} \u12ED\u120B\u12A9?\n\n\u12ED\u1205 \u1218\u1240\u120D\u1260\u1235 \u12A0\u12ED\u127B\u120D\u121D\u1362{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F \u121D\u1295\u121D MEMO \u12A0\u120D\u1270\u12EB\u12D8\u121D\u1362 \u12ED\u1205 \u1218\u12F5\u1228\u123B \u121C\u121E \u12A8\u1348\u1208\u1308 (\u12F5\u120D\u12F5\u12ED\u1363 \u120D\u12CD\u12CD\u1325\u1363 \u12C8\u12ED\u121D \u12E8\u1308\u1262 \u12A0\u12F5\u122B\u123B)\u1363 \u12EB\u1208\u12A5\u1231 \u1308\u1295\u12D8\u1261 \u120A\u1218\u1208\u1235 \u12A0\u12ED\u127D\u120D\u121D\u1362",
    "send.thorMinimum": "\n\n\u2139\uFE0F \u1208{network} \u12E8THORChain \u12DD\u1245\u1270\u129B\u12CD {minimum} \u1290\u12CD \u2014 \u12A8\u12A5\u1231 \u1260\u1273\u127D \u12EB\u1209 \u12E8\u12F5\u120D\u12F5\u12ED \u1308\u1262\u12CE\u127D \u12ED\u1218\u1208\u1233\u1209\u1363 \u12A0\u12ED\u1208\u12C8\u1321\u121D\u1362",
    // ---- settings hub
    "settings.title": "\u1245\u1295\u1265\u122E\u127D",
    "settings.intro": "\u12ED\u1205\u1295 \u1266\u122D\u1233 \u12E8\u12A5\u122D\u1235\u12CE \u12EB\u12F5\u122D\u1309\u1275\u1362",
    "settings.section.experience": "\u12E8\u12A5\u122D\u1235\u12CE \u1270\u121E\u12AD\u122E",
    "settings.section.security": "\u12F0\u1205\u1295\u1290\u1275 \u12A5\u1293 \u130D\u120B\u12CA\u1290\u1275",
    "settings.section.networks": "\u12A0\u12CD\u1273\u1228 \u1218\u1228\u1266\u127D \u12A5\u1293 \u130D\u1295\u1299\u1290\u1276\u127D",
    "settings.section.about": "\u1235\u1208 Starport",
    "settings.display.row": "\u124B\u1295\u124B \u12A5\u1293 \u121D\u1295\u12F5\u122D",
    "settings.display.detail": "\u12E8\u121B\u1233\u12EB \u121D\u122D\u132B\u12CE\u127D",
    "settings.lock.row": "\u122B\u1235-\u1230\u122D \u1218\u1246\u1208\u134D",
    "settings.password.row": "\u12E8\u12ED\u1208\u134D \u1243\u120D \u1240\u12ED\u122D",
    "settings.password.detail": "\u12ED\u1205\u1295 \u1218\u1223\u122A\u12EB \u12ED\u1320\u1265\u1241",
    "settings.sites.row": "\u12E8\u1270\u1308\u1293\u1299 \u1323\u1262\u12EB\u12CE\u127D",
    "settings.sites.detail": "\u12A0\u1355\u120A\u12AC\u123D\u1296\u127D\u1295 \u12ED\u1308\u121D\u130D\u1219 \u12C8\u12ED\u121D \u12EB\u124B\u122D\u1321",
    "settings.recovery.group": "\u1218\u120D\u1236 \u121B\u130D\u129B \u12A5\u1293 \u12E8\u120B\u1240 \u12F0\u1205\u1295\u1290\u1275",
    "settings.seed.row": "\u12E8\u1218\u120D\u1236 \u121B\u130D\u129B \u1210\u1228\u130D",
    "settings.seed.detail": "\u12E8\u12ED\u1208\u134D \u1243\u120D\u12CE\u1295 \u12AB\u1235\u1308\u1261 \u1260\u128B\u120B \u12ED\u1218\u120D\u12A8\u1271",
    "settings.keys.row": "\u12E8\u130D\u120D \u1241\u120D\u134E\u127D",
    "settings.keys.detail": "\u1208\u1270\u12C8\u1230\u1290 \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1265 \u1241\u120D\u134D \u12C8\u12F0 \u12CD\u132D \u120B\u12AD",
    "settings.passphrase.row": "\u1270\u1328\u121B\u122A \u12E8\u12ED\u1208\u134D \u1210\u1228\u130D",
    "settings.customNetworks.row": "\u1208\u12F5\u1228-\u1308\u133E\u127D \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1266\u127D",
    "settings.customNetworks.detail": "\u12A0\u12CD\u1273\u1228 \u1218\u1228\u1266\u127D\u1295 \u12EB\u12AD\u1209 \u12A5\u1293 RPC \u12ED\u121D\u1228\u1321",
    "settings.rpc.row": "\u1265\u1301 RPC",
    "settings.rpc.detail": "\u12E8\u121A\u1218\u122D\u1321\u1275\u1295 \u12E8\u12A0\u12CD\u1273\u1228 \u1218\u1228\u1265 \u12A0\u1245\u122B\u1262\u12CE\u127D \u12ED\u1320\u1240\u1219",
    "settings.api.row": "\u12E8API \u1241\u120D\u134E\u127D",
    "settings.api.detail": "\u12A0\u121B\u122B\u132D \u12E8\u12A0\u1245\u122B\u1262 \u1218\u12F3\u1228\u123B\u1295 \u12EB\u1235\u1270\u12F3\u12F5\u1229",
    "settings.devnets.row": "\u12E8\u1308\u1295\u1262 \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1266\u127D",
    "settings.devnets.detail": "\u12E8devnet \u12A5\u1293 testnet \u121B\u1323\u1240\u123B \u1218\u1218\u122A\u12EB\u12CE\u127D",
    "settings.network.group": "\u12E8\u12A0\u1355 \u130D\u1295\u1299\u1290\u1275 \u12A0\u12CD\u1273\u1228 \u1218\u1228\u1265",
    "settings.network.row": "\u12A8Solana \u130B\u122D \u1270\u12B3\u1203\u129D \u12A0\u1355\u120A\u12AC\u123D\u1296\u127D",
    "settings.xdex.row": "\u12E8XDEX \u130D\u1295\u1299\u1290\u1275 \u1270\u12B3\u1203\u129D\u1290\u1275",
    "settings.xdex.detail": "\u1260\u1290\u1263\u122A \u1320\u134D\u1277\u120D \xB7 \u1260Backpack \u12ED\u1308\u1293\u1299",
    "settings.about.publisher": "Starport \u1260Starport LLC \u12ED\u1273\u1270\u121B\u120D\u1362",
    "settings.website.row": "\u12E8\u121D\u122D\u1275 \u12F5\u1228-\u1308\u133D",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\u12E8\u1266\u122D\u1233 \u12DD\u1218\u1293\u12CE\u127D",
    "settings.updates.detail": "\u1235\u122A\u1275\u1363 \u122B\u1235-\u1230\u122D \u12DD\u1218\u1293\u12CE\u127D \u12A5\u1293 \u12E8\u12DD\u1218\u1293 \u1201\u1294\u1273",
    "settings.help.row": "\u12A5\u1308\u12DB \u12A5\u1293 \u12F5\u130B\u134D",
    "settings.help.detail": "\u1218\u120B\u12AD\u1363 \u1218\u1240\u1260\u120D\u1363 \u1218\u1208\u12CB\u12C8\u1325 \u12A5\u1293 \u1245\u12F3\u1234\u12CE\u127D",
    "settings.privacy.row": "\u12E8\u130D\u120B\u12CA\u1290\u1275 \u121B\u1235\u1273\u12C8\u1242\u12EB",
    "settings.privacy.detail": "\u12E8\u1266\u122D\u1233 \u12CD\u1202\u1265 \u12A5\u1295\u12F4\u1275 \u12A5\u1295\u12F0\u121A\u1235\u1270\u1293\u1308\u12F5",
    "settings.terms.row": "\u12CD\u120E\u127D \u12A5\u1293 \u12E8\u1270\u1320\u1243\u121A \u1235\u121D\u121D\u1290\u1275",
    "settings.terms.detail": "\u12A8\u1325\u1245\u121D\u1275 2\u1363 2026 \u1300\u121D\u122E \u1260\u1309\u120D\u1260\u1275 \u120B\u12ED",
    "settings.back": "\u1270\u1218\u1208\u1235",
    // ---- Language & currency (display preferences) screen
    "display.title": "\u124B\u1295\u124B \u12A5\u1293 \u121D\u1295\u12F5\u122D",
    "display.intro": "\u1266\u122D\u1233\u12CE \u12A5\u1295\u12F4\u1275 \u12A5\u1295\u12F0\u121A\u1290\u1260\u1265 \u12ED\u121D\u1228\u1321\u1362 \u12A5\u1290\u12DA\u1205 \u1245\u1295\u1265\u122E\u127D \u1200\u1265\u1275\u12CE\u1295 \u12C8\u12ED\u121D \u12E8\u130D\u1265\u12ED\u1275 \u1218\u1320\u1296\u127D\u1295 \u12A0\u12ED\u1240\u12ED\u1229\u121D\u1362",
    "display.languageLabel": "\u124B\u1295\u124B \u12A5\u1293 \u12AD\u120D\u120D",
    "display.previewNote": "\u12E8\u1308\u133D\u1273 \u1275\u122D\u1309\u121D \u1260\u1202\u12F0\u1275 \u120B\u12ED \u1290\u12CD\u1362 \u1275\u122D\u1309\u121D \u12E8\u120C\u1208\u12CD \u121B\u1295\u129B\u12CD\u121D \u133D\u1211\u134D \u1260\u12A5\u1295\u130D\u120A\u12DD\u129B \u12ED\u1273\u12EB\u120D\u1362",
    "display.currencyLabel": "\u12E8\u1356\u122D\u1275\u134E\u120A\u12EE \u121B\u1233\u12EB \u121D\u1295\u12F5\u122D",
    "display.currencyNote": "\u12E8\u1356\u122D\u1275\u134E\u120A\u12EE \u12A5\u1234\u1276\u127D \u130D\u121D\u1276\u127D \u1293\u1278\u12CD\u1362 \u1325\u1245\u1236\u127D \u12A5\u1293 \u12E8\u12AD\u134D\u12EB \u1308\u12F0\u1266\u127D \u1260\u130D\u120D\u133D \u12E8\u1270\u1308\u1208\u1338\u12CD\u1295 \u121D\u1295\u12F5\u122D \u12ED\u12ED\u12DB\u1209\u1362 \u12E8\u120D\u12C8\u1323 \u1270\u1218\u1296\u127D \u12A8CoinGecko \u12ED\u1218\u1323\u1209\u1364 \u12AB\u120D\u1270\u1308\u1299 \u12A5\u1234\u1276\u127D USD \u1270\u1265\u1208\u12CD \u12ED\u1230\u12E8\u121B\u1209\u1362",
    "display.save": "\u121D\u122D\u132B\u12CE\u127D\u1295 \u12A0\u1235\u1240\u121D\u1325"
  };

  // src/locales/yo.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var yo = {
    // ---- shared
    "common.back": "Pad\xE0",
    "common.saved": "A ti fi \xE0w\u1ECDn \xE0\xE0y\xF2 pam\u1ECD\u0301",
    "common.saveFailed": "K\xF2 l\xE8 pam\u1ECD\u0301. J\u1ECD\u0300w\u1ECD\u0301 gb\xECy\xE0nj\xFA l\u1EB9\u0301\u1EB9\u0300kan si.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 \xECf\u1ECDw\u1ECD\u0301s\xED \xE0p\xF2",
    "approval.account": "\xE0k\u1ECDs\xEDl\u1EB9\u0300",
    "approval.chain": "\u1EB9\u0300w\u1ECD\u0300n",
    "approval.undecodedTitle": "\xC0p\xF2 k\xF2 \u1E63\xE0l\xE0y\xE9 r\u1EB9\u0300 \u2014 \u1E63\xE0y\u1EB9\u0300w\xF2 p\u1EB9\u0300l\xFA \xEC\u1E63\u1ECD\u0301ra:",
    "approval.payloadSummary": "\xCCb\xE9\xE8r\xE8 \xE0\xECt\xFAn\u1E63e",
    "approval.payloadLabel": "payload",
    "approval.reject": "K\u1ECD\u0300",
    "approval.approve": "F\u1ECDw\u1ECD\u0301s\xED",
    "approval.kind.connect": "f\u1EB9\u0301 sop\u1ECD\u0300 m\u1ECD\u0301 \xE0p\xF2 r\u1EB9",
    "approval.kind.signMessage": "f\u1EB9\u0301 k\xED o fi \u1ECDw\u1ECD\u0301 s\xED \xEC\u1E63\u1EB9\u0301",
    "approval.kind.signTransaction": "f\u1EB9\u0301 k\xED o f\u1ECDw\u1ECD\u0301s\xED \xECd\xFAn\xE0\xE1d\xFAr\xE0",
    "approval.kind.switchChain": "f\u1EB9\u0301 y\xED n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC \xE0p\xF2 r\u1EB9 pad\xE0 (EIP-3326)",
    "approval.kind.addChain": "f\u1EB9\u0301 \u1E63\xE0fik\xFAn n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC EVM \xE0k\xE0n\u1E63e",
    // ---- onboarding + import
    "onboarding.intro": "\u1E62\u1EB9\u0300d\xE1 \xE0p\xF2 tuntun t\xE0b\xED m\xFA \xE8y\xED t\xED \xF3 w\xE0 pad\xE0.",
    "onboarding.create": "\u1E62\u1EB9\u0300d\xE1 \xE0p\xF2 tuntun",
    "onboarding.import": "Gba gb\xF3l\xF3h\xF9n t\xED \xF3 w\xE0 w\u1ECDl\xE9",
    "onboarding.advancedPassphrase": "\xCCl\u1ECD\u0301s\xEDw\xE1j\xFA: \u1E63\xE0fik\xFAn gb\xF3l\xF3h\xF9n \xECk\u1ECD\u0300k\u1ECD\u0300 (\u1ECD\u0300r\u1ECD\u0300 25)",
    "onboarding.startingEngine": "\u0143 b\u1EB9\u0300r\u1EB9\u0300 \u1EB9\u0300r\u1ECD k\u1ECD\u0301k\u1ECD\u0301r\u1ECD\u0301\u2026",
    "onboarding.showWords.title": "Gb\xF3l\xF3h\xF9n \xECm\xFApad\xE0b\u1ECD\u0300 r\u1EB9",
    "onboarding.showWords.warn": "K\u1ECD \xE0w\u1ECDn \u1ECD\u0300r\u1ECD\u0300 {count} w\u1ECD\u0300ny\xED s\xF3r\xED b\xE9b\xE0, n\xED \xECt\u1EB9\u0300l\xE9l\u1EB9\u0300. W\u1ECD\u0301n ni \xE0p\xF2 n\xE1\xE0 \u2014 \u1EB9nik\u1EB9\u0301ni t\xED \xF3 b\xE1 n\xED w\u1ECDn n\xED gbogbo n\u01F9kan, k\xF2 s\xEC s\xED \u1EB9nik\u1EB9\u0301ni (p\u1EB9\u0300l\xFA wa) t\xED \xF3 l\xE8 m\xFA w\u1ECDn pad\xE0 f\xFAn \u1ECD.",
    "onboarding.showWords.done": "Mo ti k\u1ECD w\u1ECD\u0301n s\xEDl\u1EB9\u0300",
    "onboarding.verify.title": "Fi h\xE0n",
    "onboarding.verify.intro": "T\u1EB9 \xE0w\u1ECDn \u1ECD\u0300r\u1ECD\u0300 t\xED a b\xE9\xE8r\xE8 l\xE1ti in\xFA \xE0k\u1ECDs\xEDl\u1EB9\u0300 t\xED o k\u1ECD \u2014 k\xEC \xED \u1E63e l\xE1ti in\xFA \xECr\xE1nt\xED.",
    "onboarding.verify.wordPlaceholder": "\u1ECC\u0300r\u1ECD\u0300 #{index}",
    "onboarding.verify.showAgain": "Fi \xE0w\u1ECDn \u1ECD\u0300r\u1ECD\u0300 h\xE0n l\u1EB9\u0301\u1EB9\u0300kan si",
    "onboarding.verify.check": "\u1E62\xE0y\u1EB9\u0300w\xF2",
    "onboarding.verify.mismatch": "\u1ECC\u0300r\u1ECD\u0300 kan t\xE0b\xED j\xF9 b\u1EB9\u0301\u1EB9\u0300 l\u1ECD k\xF2 b\xE1 mu. \u1E62\xE0y\u1EB9\u0300w\xF2 \xE0k\u1ECDs\xEDl\u1EB9\u0300 b\xE9b\xE0 r\u1EB9.",
    "onboarding.import.title": "Gba \xE0p\xF2 w\u1ECDl\xE9",
    "onboarding.import.placeholder": "Gb\xF3l\xF3h\xF9n \u1ECD\u0300r\u1ECD\u0300 12/24 r\u1EB9",
    "onboarding.import.continue": "T\u1EB9\u0300s\xEDw\xE1j\xFA",
    "onboarding.setPassword.title": "\u1E62\xE8t\xF2 \u1ECD\u0300r\u1ECD\u0300 \xECk\u1ECD\u0300k\u1ECD\u0300",
    "onboarding.setPassword.save": "Pam\u1ECD\u0301 \xE0p\xF2",
    "onboarding.setPassword.encrypting": "\u0143 \u1E63e \xE0\xE0b\xF2\u2026",
    "onboarding.setPassword.deriving": "\u0143 d\xE1 \xE0w\u1ECDn \xE0d\xEDr\u1EB9\u0301s\xEC\u2026",
    "onboarding.setPassword.mismatch": "\xC0w\u1ECDn gb\xF3l\xF3h\xF9n \xECk\u1ECD\u0300k\u1ECD\u0300 k\xF2 b\xE1 mu.",
    // ---- send / confirm
    "send.title": "Fi r\xE1n\u1E63\u1EB9\u0301",
    "send.intro": "Fi r\xE1n\u1E63\u1EB9\u0301 s\xED \xE0p\xF2 m\xEC\xEDr\xE0n. Fi n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC b\xE1 \u1EB9ni t\xED \xF3 gb\xE0 mu.",
    "send.network": "N\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC",
    "send.recipient": "\xC0d\xEDr\u1EB9\u0301s\xEC \u1EB9ni t\xED \xF3 gb\xE0",
    "send.recipientPlaceholder": "L\u1EB9 \xE0d\xEDr\u1EB9\u0301s\xEC \xE0p\xF2 m\u1ECD\u0301",
    "send.amountPlaceholder": "Iye",
    "send.memoPlaceholder": "Memo (\xECdogo XRP \u2014 l\u1EB9\u0300 l\xE1ti af\xE1r\xE1)",
    "send.back": "Pad\xE0",
    "send.reviewAndSend": "\u1E62\xE0y\u1EB9\u0300w\xF2 k\xED o s\xEC r\xE1n\u1E63\u1EB9\u0301",
    "send.belowBaseFee": "Ow\xF3 y\u1EB9n k\xE9r\xE9 ju ow\xF3 \xECp\xECl\u1EB9\u0300 l\u1ECD\u0301w\u1ECD\u0301l\u1ECD\u0301w\u1ECD\u0301 \u2014 a k\xF2 n\xED fi \xECd\xFAn\xE0\xE1d\xFAr\xE0 k\xFAn un l\xE1\xE9. Gb\xE9 e s\xF3k\xE8 k\xED o t\xF3 r\xE1n\u1E63\u1EB9\u0301.",
    "send.feeConfirm": "{message}\n\n\u1E62e r\xE1n\u1E63\u1EB9\u0301 l\u1ECD\u0301n\xE0 y\u1EB9n?",
    "send.confirm": "Fi {amount} r\xE1n\u1E63\u1EB9\u0301 s\xED\n{recipient}\n\nn\xEDpas\u1EB9\u0300 {network}?\n\nA k\xF2 l\xE8 y\xED \xE8y\xED pad\xE0.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F K\xD2 S\xCD MEMO t\xED a so m\u1ECD\u0301. B\xED ibi y\u1EB9n b\xE1 n\xEDl\xF2 memo (af\xE1r\xE1, p\xE0\u1E63\xEDp\xE0\xE0r\u1ECD\u0300, t\xE0b\xED \xE0d\xEDr\u1EB9\u0301s\xEC \xECdogo), ow\xF3 n\xE1\xE0 l\xE8 M\xC1 M\xDA PAD\xC0 l\xE1\xECs\xED r\u1EB9\u0300.",
    "send.thorMinimum": "\n\n\u2139\uFE0F \xCCw\u1ECD\u0300n t\xED \xF3 k\xE9r\xE9 j\xF9 f\xFAn THORChain f\xFAn {network} ni {minimum} \u2014 \xE0w\u1ECDn \xECdogo af\xE1r\xE1 t\xED \xF3 k\xE9r\xE9 ju b\u1EB9\u0301\u1EB9\u0300 ni a d\xE1 pad\xE0, k\xEC \xED \u1E63e p\xE0\u1E63\xEDp\xE0\xE0r\u1ECD\u0300.",
    // ---- settings hub
    "settings.title": "\xC8t\xF2",
    "settings.intro": "\u1E62e \xE0p\xF2 y\xEC\xED n\xED t\xECr\u1EB9.",
    "settings.section.experience": "\xCCr\xEDr\xED r\u1EB9",
    "settings.section.security": "\xC0\xE0b\xF2 \xE0ti \xECk\u1ECD\u0300k\u1ECD\u0300",
    "settings.section.networks": "\xC0w\u1ECDn n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC \xE0ti \xECsop\u1ECD\u0300",
    "settings.section.about": "N\xEDpa Starport",
    "settings.display.row": "\xC8d\xE8 \xE0ti ow\xF3",
    "settings.display.detail": "\xC0w\u1ECDn \xE0\xE0y\xF2 \xECfih\xE0n",
    "settings.lock.row": "T\xECt\xEC f\xFAnra r\u1EB9\u0300",
    "settings.password.row": "Y\xED \u1ECD\u0300r\u1ECD\u0300 \xECk\u1ECD\u0300k\u1ECD\u0300 pad\xE0",
    "settings.password.detail": "D\xE1\xE0b\xF2 bo \u1EB9\u0300r\u1ECD y\xEC\xED",
    "settings.sites.row": "\xC0w\u1ECDn oj\xFA-\xECw\xE9 t\xED a so p\u1ECD\u0300",
    "settings.sites.detail": "\u1E62\xE0y\u1EB9\u0300w\xF2 t\xE0b\xED j\xE1 \xE0w\u1ECDn \xE1\xE0p\xF9 kuro",
    "settings.recovery.group": "\xCCm\xFApad\xE0b\u1ECD\u0300 \xE0ti \xE0\xE0b\xF2 \xECl\u1ECD\u0301s\xEDw\xE1j\xFA",
    "settings.seed.row": "Gb\xF3l\xF3h\xF9n \xECm\xFApad\xE0b\u1ECD\u0300",
    "settings.seed.detail": "W\xF2 \xF3 l\u1EB9\u0301y\xECn t\xED o b\xE1 t\u1EB9 \u1ECD\u0300r\u1ECD\u0300 \xECk\u1ECD\u0300k\u1ECD\u0300 r\u1EB9",
    "settings.keys.row": "\xC0w\u1ECDn k\u1ECD\u0301k\u1ECD\u0301r\u1ECD\u0301 \xECk\u1ECD\u0300k\u1ECD\u0300",
    "settings.keys.detail": "J\xE1de k\u1ECD\u0301k\u1ECD\u0301r\u1ECD\u0301 kan f\xFAn n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC p\xE0t\xF3",
    "settings.passphrase.row": "Gb\xF3l\xF3h\xF9n \xECk\u1ECD\u0300k\u1ECD\u0300 \xE0fik\xFAn",
    "settings.customNetworks.row": "\xC0w\u1ECDn n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC f\xFAn \xE0w\u1ECDn oj\xFA-\xECw\xE9",
    "settings.customNetworks.detail": "\u1E62\xE0fik\xFAn \xE0w\u1ECDn n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC k\xED o s\xEC yan RPC",
    "settings.rpc.row": "RPC \xE0k\xE0n\u1E63e",
    "settings.rpc.detail": "Lo \xE0w\u1ECDn ol\xF9p\xE8s\xE8 n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC t\xED o f\u1EB9\u0301",
    "settings.api.row": "\xC0w\u1ECDn k\u1ECD\u0301k\u1ECD\u0301r\u1ECD\u0301 API",
    "settings.api.detail": "\u1E62\xE0koso \xECw\u1ECDl\xE9 ol\xF9p\xE8s\xE8 \xE0\u1E63\xE0y\xE0n",
    "settings.devnets.row": "\xC0w\u1ECDn n\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC ol\xF9d\xE0gb\xE0",
    "settings.devnets.detail": "\xC0w\u1ECDn \xECt\u1ECD\u0301s\u1ECD\u0301n\xE0 \xECt\u1ECD\u0301kas\xED devnet \xE0ti testnet",
    "settings.network.group": "N\u1EB9\u0301t\xEDw\u1ECD\u0301k\xEC \xECsop\u1ECD\u0300 \xE1\xE0p\xF9",
    "settings.network.row": "\xC0w\u1ECDn \xE1\xE0p\xF9 t\xED \xF3 b\xE1 Solana mu",
    "settings.xdex.row": "\xCCb\xE1mu \xECsop\u1ECD\u0300 XDEX",
    "settings.xdex.detail": "Pip\xE0 n\xED \xE0\xECd\xE1s\xED \xB7 sop\u1ECD\u0300 n\xEDpas\u1EB9\u0300 Backpack",
    "settings.about.publisher": "Starport ni Starport LLC t\u1EB9\u0300 j\xE1de.",
    "settings.website.row": "Oj\xFA-\xECw\xE9 \u1ECDj\xE0",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "\xC0w\u1ECDn \xECm\xFAd\xF3j\xFA\xECw\u1ECD\u0300n \xE0p\xF2",
    "settings.updates.detail": "\u1EB8\u0300y\xE0, \xE0w\u1ECDn \xECm\xFAd\xF3j\xFA\xECw\u1ECD\u0300n f\xFAnra r\u1EB9\u0300 \xE0ti ip\xF2 \xECm\xFAd\xF3j\xFA\xECw\u1ECD\u0300n",
    "settings.help.row": "\xCCr\xE0nw\u1ECD\u0301 \xE0ti \xE0t\xECl\u1EB9\u0301y\xECn",
    "settings.help.detail": "F\xEDfi r\xE1n\u1E63\u1EB9\u0301, gb\xEDgba, p\xE0\u1E63\xEDp\xE0\xE0r\u1ECD\u0300 \xE0ti \xE0w\u1ECDn \xE0k\u1ECDs\xEDl\u1EB9\u0300",
    "settings.privacy.row": "\xCCk\xE9de \xECk\u1ECD\u0300k\u1ECD\u0300",
    "settings.privacy.detail": "B\xED a \u1E63e \u0144 t\u1ECD\u0301j\xFA d\xE1t\xE0 \xE0p\xF2",
    "settings.terms.row": "\xC0w\u1ECDn \xECl\xE0n\xE0 \xE0ti \xE0d\xE9h\xF9n ol\xF9m\xFAl\xF2",
    "settings.terms.detail": "\xD3 w\xE0 n\xED ipa l\xE1ti \u1ECCj\u1ECD\u0301 2 O\u1E63\xF9 K\u1EB9w\xE0\xE1, 2026",
    "settings.back": "Pad\xE0",
    // ---- Language & currency (display preferences) screen
    "display.title": "\xC8d\xE8 \xE0ti ow\xF3",
    "display.intro": "Yan b\xED \xE0p\xF2 r\u1EB9 \u1E63e \u0144 k\xE0. \xC0w\u1ECDn \xE8t\xF2 w\u1ECD\u0300ny\xED k\xF2 y\xED \xE0w\u1ECDn ohun-\xECn\xED r\u1EB9 t\xE0b\xED iye \xECd\xFAn\xE0\xE1d\xFAr\xE0 pad\xE0.",
    "display.languageLabel": "\xC8d\xE8 \xE0ti \u1EB9k\xF9n",
    "display.previewNote": "\xCCtum\u1ECD\u0300 oj\xFA-\u1ECD\u0300n\xE0 \u0144 l\u1ECD l\u1ECD\u0301w\u1ECD\u0301. \u1ECC\u0300r\u1ECD\u0300 \xE8y\xEDk\xE9y\xEC\xED t\xED k\xF2 n\xED \xECtum\u1ECD\u0300 ni a fi \xE8d\xE8 G\u1EB9\u0300\u1EB9\u0301s\xEC h\xE0n.",
    "display.currencyLabel": "Ow\xF3 \xECfih\xE0n \xE0k\xF3j\u1ECD",
    "display.currencyNote": "\xC0w\u1ECDn iye \xE0k\xF3j\u1ECD j\u1EB9\u0301 \xECfoj\xFAs\u1ECD\u0301n\xE0. \xC0w\u1ECDn \xECs\u1ECD\u0300t\u1EB9\u0300l\u1EB9\u0300 \xE0ti \xE0\xE0l\xE0 ow\xF3 \u0144 pa ow\xF3 t\xED a s\u1ECD n\xED kedere m\u1ECD\u0301. \xC0w\u1ECDn \xECw\u1ECD\u0300n \xECy\xEDpad\xE0 w\xE1 l\xE1ti CoinGecko; b\xED k\xF2 b\xE1 s\xED, a m\xE1a \u0144 k\u1ECD \xE0w\u1ECDn iye n\xED USD.",
    "display.save": "Pam\u1ECD\u0301 \xE0w\u1ECDn \xE0\xE0y\xF2"
  };

  // src/locales/ha.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ha = {
    // ---- shared
    "common.back": "Koma",
    "common.saved": "An adana za\u0253u\u0253\u0253uka",
    "common.saveFailed": "Ba a iya adanawa ba. Da fatan za a sake gwadawa.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 amincewar walat",
    "approval.account": "asusu",
    "approval.chain": "sarkar",
    "approval.undecodedTitle": "Walat \u0257in bai warware shi ba \u2014 duba da kyau:",
    "approval.payloadSummary": "Bu\u0199ata ta asali",
    "approval.payloadLabel": "payload",
    "approval.reject": "\u0198i",
    "approval.approve": "Amince",
    "approval.kind.connect": "yana son ha\u0257awa da walat \u0257inka",
    "approval.kind.signMessage": "yana son ka sa hannu kan sa\u0199o",
    "approval.kind.signTransaction": "yana son ka amince da ma'amala",
    "approval.kind.switchChain": "yana son ya canza hanyar sadarwar walat \u0257inka (EIP-3326)",
    "approval.kind.addChain": "yana son ya \u0199ara hanyar sadarwar EVM ta musamman",
    // ---- onboarding + import
    "onboarding.intro": "\u0198ir\u0199iri sabon walat ko mayar da wanda yake.",
    "onboarding.create": "\u0198ir\u0199iri sabon walat",
    "onboarding.import": "Shigo da jimlar da take",
    "onboarding.advancedPassphrase": "Na gaba: \u0199ara kalmar sirri (kalma ta 25)",
    "onboarding.startingEngine": "Ana fara injin ma\u0253alli\u2026",
    "onboarding.showWords.title": "Jimlar dawo da ku\u0257inka",
    "onboarding.showWords.warn": "Rubuta wa\u0257annan kalmomi {count} a kan takarda, bisa tsari. Su ne walat \u0257in \u2014 duk wanda ya same su yana da komai, kuma babu wanda (har da mu) zai iya dawo da su maka.",
    "onboarding.showWords.done": "Na rubuta su",
    "onboarding.verify.title": "Tabbatar",
    "onboarding.verify.intro": "Shigar da kalmomin da aka nema daga rubutaccen ajiyarka \u2014 ba daga tunani ba.",
    "onboarding.verify.wordPlaceholder": "Kalma #{index}",
    "onboarding.verify.showAgain": "Sake nuna kalmomin",
    "onboarding.verify.check": "Tabbatar",
    "onboarding.verify.mismatch": "Kalma \u0257aya ko fiye ba su dace ba. Duba ajiyar takardarka.",
    "onboarding.import.title": "Shigo da walat",
    "onboarding.import.placeholder": "Jimlar kalmomi 12/24 naka",
    "onboarding.import.continue": "Ci gaba",
    "onboarding.setPassword.title": "Sanya kalmar sirri",
    "onboarding.setPassword.save": "Adana walat",
    "onboarding.setPassword.encrypting": "Ana \u0253oyewa\u2026",
    "onboarding.setPassword.deriving": "Ana \u0199ir\u0199irar adireshi\u2026",
    "onboarding.setPassword.mismatch": "Kalmomin sirri ba su dace ba.",
    // ---- send / confirm
    "send.title": "Aika",
    "send.intro": "Aika zuwa wata walat. Daidaita hanyar sadarwa da mai kar\u0253a.",
    "send.network": "Hanyar sadarwa",
    "send.recipient": "Adireshin mai kar\u0253a",
    "send.recipientPlaceholder": "Manna adireshin walat",
    "send.amountPlaceholder": "Adadi",
    "send.memoPlaceholder": "Memo (adibas na XRP \u2014 manna daga gadar)",
    "send.back": "Koma",
    "send.reviewAndSend": "Bita ka aika",
    "send.belowBaseFee": "Wannan ku\u0257in yana \u0199asa da ku\u0257in tushe na yanzu \u2014 ba za a ta\u0253a ha\u0257a ma'amalar ba. \u0198ara shi kafin aikawa.",
    "send.feeConfirm": "{message}\n\nAika duk da haka?",
    "send.confirm": "Aika {amount} zuwa\n{recipient}\n\nta {network}?\n\nBa za a iya mayar da wannan ba.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F BABU MEMO da aka ha\u0257a. Idan wannan wurin yana bu\u0199atar memo (gada, musayar, ko adireshin ajiya), ana iya rasa ku\u0257in ba tare da shi ba.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Mafi \u0199arancin THORChain ga {network} shine {minimum} \u2014 adibas \u0257in gada da ke \u0199asa da shi ana mayar da su, ba a musanya su.",
    // ---- settings hub
    "settings.title": "Saituna",
    "settings.intro": "Maida wannan walat \u0257in naka.",
    "settings.section.experience": "Kwarewarka",
    "settings.section.security": "Tsaro da sirri",
    "settings.section.networks": "Hanyoyin sadarwa da ha\u0257in kai",
    "settings.section.about": "Game da Starport",
    "settings.display.row": "Harshe da ku\u0257i",
    "settings.display.detail": "Za\u0253u\u0253\u0253ukan nuni",
    "settings.lock.row": "Kulle ta atomatik",
    "settings.password.row": "Canza kalmar sirri",
    "settings.password.detail": "Kare wannan na'urar",
    "settings.sites.row": "Shafukan da aka ha\u0257a",
    "settings.sites.detail": "Bita ko cire ha\u0257in manhajoji",
    "settings.recovery.group": "Dawo da bayanai da ingantaccen tsaro",
    "settings.seed.row": "Jimlar dawo da bayanai",
    "settings.seed.detail": "Duba bayan shigar da kalmar sirrinka",
    "settings.keys.row": "Ma\u0253allan sirri",
    "settings.keys.detail": "Fitar da ma\u0253alli don takamaiman hanyar sadarwa",
    "settings.passphrase.row": "\u0198arin kalmar sirri",
    "settings.customNetworks.row": "Hanyoyin sadarwa don yanar gizo",
    "settings.customNetworks.detail": "\u0198ara hanyoyin sadarwa ka za\u0253i RPC",
    "settings.rpc.row": "RPC na musamman",
    "settings.rpc.detail": "Yi amfani da masu samar da hanyar sadarwar da ka fi so",
    "settings.api.row": "Ma\u0253allan API",
    "settings.api.detail": "Sarrafa damar mai samarwa na za\u0253i",
    "settings.devnets.row": "Hanyoyin sadarwar masu ha\u0253akawa",
    "settings.devnets.detail": "Jagororin tunani na devnet da testnet",
    "settings.network.group": "Hanyar sadarwar ha\u0257in manhaja",
    "settings.network.row": "Manhajoji masu dacewa da Solana",
    "settings.xdex.row": "Dacewar ha\u0257in XDEX",
    "settings.xdex.detail": "A kashe ta asali \xB7 ha\u0257a ta Backpack",
    "settings.about.publisher": "Starport LLC ne ke wallafa Starport.",
    "settings.website.row": "Yanar gizon samfur",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Sabuntawar walat",
    "settings.updates.detail": "Sigar, sabuntawa ta atomatik da matsayin sabuntawa",
    "settings.help.row": "Taimako da tallafi",
    "settings.help.detail": "Aikawa, kar\u0253a, musanya da ajiya",
    "settings.privacy.row": "Sanarwar sirri",
    "settings.privacy.detail": "Yadda ake sarrafa bayanan walat",
    "settings.terms.row": "Sharu\u0257\u0257a da yarjejeniyar mai amfani",
    "settings.terms.detail": "Yana aiki daga 2 Oktoba, 2026",
    "settings.back": "Koma",
    // ---- Language & currency (display preferences) screen
    "display.title": "Harshe da ku\u0257i",
    "display.intro": "Za\u0253i yadda walat \u0257inka yake karantawa. Wa\u0257annan saitunan ba sa canza dukiyarka ko adadin ma'amala.",
    "display.languageLabel": "Harshe da yanki",
    "display.previewNote": "Ana ci gaba da fassarar fuska. Duk rubutun da ba shi da fassara ana nuna shi cikin Turanci.",
    "display.currencyLabel": "Ku\u0257in nuna jarin",
    "display.currencyNote": "\u0198imar jari kiyasi ne. \u0198ididdiga da iyakokin ku\u0257i suna ri\u0199e da ku\u0257in da aka fayyace a fili. Adadin musanya suna zuwa daga CoinGecko; idan babu, ana yiwa \u0199imar alamar USD.",
    "display.save": "Adana za\u0253u\u0253\u0253uka"
  };

  // src/locales/ig.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var ig = {
    // ---- shared
    "common.back": "Laghachi",
    "common.saved": "Echekwara mmas\u1ECB",
    "common.saveFailed": "Enwegh\u1ECB ike ichekwa. Biko nwaa \u1ECDz\u1ECD.",
    // ---- approval window (the highest-trust surface)
    "approval.brandline": "Starport \xB7 nkwenye obere akpa",
    "approval.account": "aka\u1EE5nt\u1EE5",
    "approval.chain": "agb\u1EE5",
    "approval.undecodedTitle": "Obere akpa ah\u1EE5 ak\u1ECDwagh\u1ECB ya \u2014 jiri nlezianya nyochaa:",
    "approval.payloadSummary": "Ar\u1ECBr\u1ECB\u1ECD mb\u1EE5",
    "approval.payloadLabel": "payload",
    "approval.reject": "J\u1EE5",
    "approval.approve": "Kwado",
    "approval.kind.connect": "ch\u1ECDr\u1ECD ijik\u1ECD na obere akpa g\u1ECB",
    "approval.kind.signMessage": "ch\u1ECDr\u1ECD ka \u1ECB b\u1ECBanye aka na ozi",
    "approval.kind.signTransaction": "ch\u1ECDr\u1ECD ka \u1ECB kwado az\u1EE5mah\u1ECBa",
    "approval.kind.switchChain": "ch\u1ECDr\u1ECD \u1ECBgbanwe netw\u1ECDk obere akpa g\u1ECB (EIP-3326)",
    "approval.kind.addChain": "ch\u1ECDr\u1ECD itinye netw\u1ECDk EVM \u1ECDp\u1EE5r\u1EE5iche",
    // ---- onboarding + import
    "onboarding.intro": "Mep\u1EE5ta obere akpa \u1ECDh\u1EE5r\u1EE5 ma \u1ECD b\u1EE5 weghachite nke d\u1ECB.",
    "onboarding.create": "Mep\u1EE5ta obere akpa \u1ECDh\u1EE5r\u1EE5",
    "onboarding.import": "Bubata nkebi ah\u1ECBr\u1ECBokwu d\u1ECB",
    "onboarding.advancedPassphrase": "D\u1ECB elu: tinye nkebi okwuntughe (okwu nke 25)",
    "onboarding.startingEngine": "Na-amalite injin igodo\u2026",
    "onboarding.showWords.title": "Nkebi okwu mgbap\u1EE5ta g\u1ECB",
    "onboarding.showWords.warn": "Dee okwu {count} nd\u1ECB a n'akw\u1EE5kw\u1ECD, n'usoro. Ha B\u1EE4 obere akpa ah\u1EE5 \u2014 onye \u1ECD b\u1EE5la nwere ha nwere ihe niile, \u1ECD d\u1ECBgh\u1ECBkwa onye (g\u1EE5nyere any\u1ECB) nwere ike iweghachi ha maka g\u1ECB.",
    "onboarding.showWords.done": "Edeela m ha",
    "onboarding.verify.title": "Gosi ya",
    "onboarding.verify.intro": "Tinye okwu nd\u1ECB a j\u1EE5r\u1EE5 site na ndek\u1ECD edere ede g\u1ECB \u2014 \u1ECD b\u1EE5gh\u1ECB site na ncheta.",
    "onboarding.verify.wordPlaceholder": "Okwu #{index}",
    "onboarding.verify.showAgain": "Gosi okwu \u1ECDz\u1ECD",
    "onboarding.verify.check": "Nyochaa",
    "onboarding.verify.mismatch": "Otu okwu ma \u1ECD b\u1EE5 kar\u1ECBa adabagh\u1ECB. Lelee ndek\u1ECD akw\u1EE5kw\u1ECD g\u1ECB.",
    "onboarding.import.title": "Bubata obere akpa",
    "onboarding.import.placeholder": "Nkebi okwu 12/24 g\u1ECB",
    "onboarding.import.continue": "Gaa n'ihu",
    "onboarding.setPassword.title": "T\u1ECD\u1ECD pasw\u1ECD\u1ECDd\u1EE5",
    "onboarding.setPassword.save": "Chekwaa obere akpa",
    "onboarding.setPassword.encrypting": "Na-ezobe\u2026",
    "onboarding.setPassword.deriving": "Na-emep\u1EE5ta adrees\u1ECB\u2026",
    "onboarding.setPassword.mismatch": "Nkebi okwuntughe adabagh\u1ECB.",
    // ---- send / confirm
    "send.title": "Zipu",
    "send.intro": "Zipu na obere akpa \u1ECDz\u1ECD. Jik\u1ECDta netw\u1ECDk na onye nnata.",
    "send.network": "Netw\u1ECDk",
    "send.recipient": "Adrees\u1ECB onye nnata",
    "send.recipientPlaceholder": "Madoo adrees\u1ECB obere akpa",
    "send.amountPlaceholder": "\u1ECCn\u1EE5\u1ECDg\u1EE5",
    "send.memoPlaceholder": "Memo (nkw\u1EE5nye XRP \u2014 madoo site na akwa mmiri)",
    "send.back": "Laghachi",
    "send.reviewAndSend": "Nyochaa ma zipu",
    "send.belowBaseFee": "\u1EE4gw\u1ECD ah\u1EE5 d\u1ECB ala kar\u1ECBa \u1EE5gw\u1ECD nt\u1ECDala ugbu a \u2014 agagh\u1ECB etinye az\u1EE5mah\u1ECBa ah\u1EE5 ma \u1ECDl\u1ECB. Welie ya tupu izipu.",
    "send.feeConfirm": "{message}\n\nZipu n'agbanyegh\u1ECB?",
    "send.confirm": "Zipu {amount} na\n{recipient}\n\nsite na {network}?\n\nEnwegh\u1ECB ike \u1ECBlaghachi az\u1EE5 na nke a.{memo}{minimum}",
    "send.memoWarning": "\n\n\u26A0\uFE0F ENWEGH\u1ECA MEMO ejik\u1ECDtara. \u1ECC b\u1EE5r\u1EE5 na ebe a ch\u1ECDr\u1ECD memo (akwa mmiri, mgbanwe, ma \u1ECD b\u1EE5 adrees\u1ECB nkw\u1EE5nye), ego ah\u1EE5 nwere ike ghara \u1ECBlaghachi na-enwegh\u1ECB ya.",
    "send.thorMinimum": "\n\n\u2139\uFE0F Opekempe THORChain maka {network} b\u1EE5 {minimum} \u2014 a na-eweghachi nkw\u1EE5nye akwa mmiri d\u1ECB n'okpuru ya, anagh\u1ECB agbanwe ha.",
    // ---- settings hub
    "settings.title": "Nt\u1ECDala",
    "settings.intro": "Mee obere akpa a ka \u1ECD b\u1EE5r\u1EE5 nke g\u1ECB.",
    "settings.section.experience": "Ah\u1EE5mah\u1EE5 g\u1ECB",
    "settings.section.security": "Nchekwa na nzuzo",
    "settings.section.networks": "Netw\u1ECDk na njik\u1ECD",
    "settings.section.about": "Banyere Starport",
    "settings.display.row": "As\u1EE5s\u1EE5 na ego",
    "settings.display.detail": "Mmas\u1ECB ngosi",
    "settings.lock.row": "Mkp\u1ECDchi akpaka",
    "settings.password.row": "Gbanwee pasw\u1ECD\u1ECDd\u1EE5",
    "settings.password.detail": "Chebe ngwa\u1ECDr\u1EE5 a",
    "settings.sites.row": "Sa\u1ECBt\u1ECB ejik\u1ECDtara",
    "settings.sites.detail": "Nyochaa ma \u1ECD b\u1EE5 kw\u1EE5s\u1ECB ngwa",
    "settings.recovery.group": "Mgbap\u1EE5ta na nchekwa d\u1ECB elu",
    "settings.seed.row": "Nkebi okwu mgbap\u1EE5ta",
    "settings.seed.detail": "Lelee mgbe itinyere pasw\u1ECD\u1ECDd\u1EE5 g\u1ECB",
    "settings.keys.row": "Igodo nzuzo",
    "settings.keys.detail": "Bup\u1EE5 igodo maka netw\u1ECDk ak\u1ECDwap\u1EE5tara",
    "settings.passphrase.row": "Nkebi okwuntughe \u1ECDz\u1ECD",
    "settings.customNetworks.row": "Netw\u1ECDk maka weeb\u1EE5sa\u1ECBt\u1ECB",
    "settings.customNetworks.detail": "Tinye netw\u1ECDk ma h\u1ECDr\u1ECD RPC",
    "settings.rpc.row": "RPC \u1ECDp\u1EE5r\u1EE5iche",
    "settings.rpc.detail": "Jiri nd\u1ECB na-enye netw\u1ECDk mas\u1ECBr\u1ECB g\u1ECB",
    "settings.api.row": "Igodo API",
    "settings.api.detail": "Jikwaa ohere onye na-enye nh\u1ECDr\u1ECD",
    "settings.devnets.row": "Netw\u1ECDk nd\u1ECB mmepe",
    "settings.devnets.detail": "Ntuziaka ntinye aka devnet na testnet",
    "settings.network.group": "Netw\u1ECDk njik\u1ECD ngwa",
    "settings.network.row": "Ngwa nd\u1ECB kwek\u1ECDr\u1ECD na Solana",
    "settings.xdex.row": "Nkwek\u1ECD njik\u1ECD XDEX",
    "settings.xdex.detail": "Gbany\u1EE5r\u1EE5 site na ndabara \xB7 jik\u1ECD\u1ECD site na Backpack",
    "settings.about.publisher": "Starport LLC na-ebip\u1EE5ta Starport.",
    "settings.website.row": "Weeb\u1EE5sa\u1ECBt\u1ECB ngwaah\u1ECBa",
    "settings.website.detail": "starportwallet.com",
    "settings.updates.row": "Mmelite obere akpa",
    "settings.updates.detail": "\u1EE4d\u1ECB, mmelite akpaka na \u1ECDn\u1ECDd\u1EE5 mmelite",
    "settings.help.row": "Enyemaka na nkwado",
    "settings.help.detail": "Iziga, \u1ECBnata, mgbanwe na ndek\u1ECD",
    "settings.privacy.row": "\u1ECCkwa nzuzo",
    "settings.privacy.detail": "Otu esi ejikwa data obere akpa",
    "settings.terms.row": "Usoro na nkwek\u1ECDr\u1ECBta onye \u1ECDr\u1EE5",
    "settings.terms.detail": "Malitere \u1ECDr\u1EE5 \u1ECCktoba 2, 2026",
    "settings.back": "Laghachi",
    // ---- Language & currency (display preferences) screen
    "display.title": "As\u1EE5s\u1EE5 na ego",
    "display.intro": "H\u1ECDr\u1ECD otu obere akpa g\u1ECB si ag\u1EE5. Nt\u1ECDala nd\u1ECB a anagh\u1ECB agbanwe ak\u1EE5 g\u1ECB ma \u1ECD b\u1EE5 \u1ECDn\u1EE5\u1ECDg\u1EE5 az\u1EE5mah\u1ECBa.",
    "display.languageLabel": "As\u1EE5s\u1EE5 na mpaghara",
    "display.previewNote": "Ns\u1EE5ghar\u1ECB ihu na-aga n'ihu. Ederede \u1ECD b\u1EE5la na-enwegh\u1ECB ns\u1EE5ghar\u1ECB na-egosi na Bekee.",
    "display.currencyLabel": "Ego ngosi p\u1ECDt\u1EE5foliyo",
    "display.currencyNote": "\u1EE4kp\u1EE5r\u1EE5 p\u1ECDt\u1EE5foliyo b\u1EE5 at\u1EE5mat\u1EE5. Nh\u1ECDp\u1EE5ta na oke \u1EE5gw\u1ECD na-ejigide ego ak\u1ECDwap\u1EE5tara nke \u1ECDma. \u1ECCn\u1EE5ego mgbanwe sitere na CoinGecko; \u1ECD b\u1EE5r\u1EE5 na \u1ECD d\u1ECBgh\u1ECB, a na-edep\u1EE5ta \u1EE5kp\u1EE5r\u1EE5 d\u1ECBka USD.",
    "display.save": "Chekwaa mmas\u1ECB"
  };

  // src/locales/placeholders.ts
  init_define_import_meta_env();
  init_buffer_inject();
  var placeholders = {};

  // src/locales/index.ts
  var CATALOGS = {
    "en-US": en,
    en,
    es,
    pt,
    fr,
    de,
    it,
    ru,
    pl,
    "zh-CN": zhCN,
    "zh-TW": zhTW,
    ja,
    ko,
    vi,
    hi,
    fil,
    tr,
    nl,
    uk,
    sv,
    no,
    da,
    fi,
    cs,
    hu,
    ro,
    el,
    bg,
    hr,
    th,
    id,
    ms,
    bn,
    ar,
    he,
    fa,
    ur,
    sw,
    am,
    yo,
    ha,
    ig,
    ...placeholders
  };
  var i18n = createI18n({ locale: "en-US", catalogs: CATALOGS });

  // src/html.ts
  function escapeHtml(input2) {
    return String(input2 ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  // src/zcash-page.ts
  var el2 = (id2) => document.getElementById(id2);
  var input = (id2) => el2(id2);
  var status = (text) => {
    el2("status").textContent = text;
  };
  var runtime;
  var bound;
  var busy = false;
  var starting = false;
  var ticket;
  var release;
  var enginePromise;
  var openedNetwork = "test";
  async function engineModule() {
    if (!crossOriginIsolated) throw new Error("Private Zcash requires the rebuilt extension with isolated worker support.");
    if (!enginePromise) enginePromise = (async () => {
      const url = chrome.runtime.getURL("zcash-engine/webzjs_wallet.js");
      const module = await import(url);
      await module.default();
      await module.initThreadPool(2);
      return module;
    })();
    return enginePromise;
  }
  async function current(expected = bound) {
    if (!expected || bound !== expected || !sameShieldedSession(expected, await getSession())) return false;
    const account = await activeAccount();
    return !account.viewOnly && account.kind !== "privkey" && (!expected.accountId || account.id === expected.accountId);
  }
  async function secret(expected) {
    if (!await current(expected)) throw new Error("Wallet locked or account changed. Reopen private Zcash.");
    const session = await getSession();
    if (!session?.mnemonic || bound !== expected || !sameShieldedSession(expected, session)) throw new Error("Wallet locked or account changed");
    return { phrase: session.mnemonic, passphrase: session.passphrase || "" };
  }
  function clearReview() {
    ticket = void 0;
    el2("review-card").hidden = true;
    el2("review-details").replaceChildren();
  }
  function setBusy(value) {
    busy = value;
    for (const id2 of ["sync", "review", "confirm", "cancel", "recipient", "amount", "max-fee"]) el2(id2).disabled = value;
  }
  async function closeWallet(message = "Private wallet closed. Your encrypted progress is saved.") {
    const previous = runtime;
    runtime = void 0;
    bound = void 0;
    clearReview();
    el2("wallet").hidden = true;
    el2("address").textContent = "";
    el2("history").replaceChildren();
    el2("balance").textContent = "";
    status(previous ? message + " Finishing the current checkpoint before releasing resources." : message);
    try {
      await previous?.close();
      status(message);
    } finally {
      release?.();
      release = void 0;
    }
  }
  async function paint(r) {
    const snapshot = await r.snapshot();
    if (runtime !== r) return;
    el2("address").textContent = snapshot.address;
    const summary = snapshot.summary;
    el2("balance").textContent = summary ? `${formatZec(summary.spendable)} ZEC available privately \xB7 ${formatZec(summary.pending)} ZEC pending` : "Balance not available until scanning completes.";
    el2("progress").textContent = summary ? `Scanned through block ${summary.scanned.toLocaleString()} \xB7 gateway tip ${summary.tip.toLocaleString()}${summary.transparent !== "0" ? ` \xB7 ${formatZec(summary.transparent)} ZEC transparent funds (not spendable in this private-send screen)` : ""}` : "Sync to discover your balance.";
    const rows = snapshot.history.map((row) => {
      const name = row.status === "Confirmed" ? `Mined \xB7 ${row.confirmations} confirmations` : row.status === "Expired" ? "Expired" : "Pending / not yet verified mined";
      return `<div class="activity"><strong>${escapeHtml(name)}</strong><div class="mono">${escapeHtml(displayTxid(row.txid))}</div></div>`;
    });
    const known = new Set(snapshot.history.map((row) => row.txid));
    for (const raw of snapshot.pendingTxids) if (!known.has(raw)) rows.unshift(`<div class="activity"><strong>Saved transaction \xB7 submission unresolved</strong><div class="mono">${escapeHtml(displayTxid(raw))}</div></div>`);
    el2("history").innerHTML = rows.join("") || "<p>No transactions found in scanned history.</p>";
    if (snapshot.pendingTxids.length) el2("progress").textContent += ` \xB7 ${snapshot.pendingTxids.length} saved transaction(s) awaiting reconciliation`;
  }
  async function syncNow() {
    if (busy || !runtime || ticket) return;
    const r = runtime;
    setBusy(true);
    clearReview();
    status("Scanning Zcash blocks. The first recovery scan can take a long time; keep this tab open.");
    try {
      await r.sync();
      await paint(r);
      if (runtime === r) status("Sync completed. Balances and activity reflect the latest scanned state.");
    } catch (error) {
      if (runtime === r) status("Sync stopped: " + error.message);
    } finally {
      setBusy(false);
    }
  }
  el2("open").onclick = async () => {
    if (starting || runtime) return;
    starting = true;
    el2("open").disabled = true;
    try {
      openedNetwork = el2("network").value === "main" ? "main" : "test";
      const permitted = await chrome.permissions.request({ origins: [ZCASH_ENDPOINTS[openedNetwork] + "/*"] });
      if (!permitted) throw new Error("Gateway permission was not granted.");
      bound = await getSession() ?? void 0;
      if (!bound || !await current()) throw new Error("Unlock a recovery-phrase account in Starport first.");
      const captured = bound, network = openedNetwork, scope = await ShieldedRuntime.identity(captured, network);
      const birthdayText = input("birthday").value.trim();
      if (birthdayText && !/^\d+$/.test(birthdayText)) throw new Error("Recovery start block must be a whole number.");
      const birthday = birthdayText ? Number(birthdayText) : void 0, newAccount = input("first-use").checked;
      status("Opening encrypted Zcash state and proof workers\u2026");
      const closed = new Promise((resolve) => release = resolve);
      void navigator.locks.request("starport-zcash:" + scope.network + ":" + scope.walletId, { ifAvailable: true }, async (lock) => {
        if (!lock) throw new Error("This private wallet is already open in another tab.");
        const store = await openZcashStore();
        let owned;
        try {
          owned = await ShieldedRuntime.open({ network, session: captured, store, current: () => current(captured), secret: () => secret(captured), engineModule: await engineModule(), birthday, newAccount });
          if (!await current()) {
            await owned.close();
            throw new Error("Wallet session changed during startup.");
          }
          runtime = owned;
          el2("setup").hidden = true;
          el2("wallet").hidden = false;
          el2("network-label").textContent = network === "test" ? "Zcash testnet \xB7 do not send real ZEC" : "Zcash mainnet";
          await paint(owned);
          status("Private wallet open. Sync before sending.");
          starting = false;
          el2("open").disabled = false;
          await closed;
        } finally {
          await owned?.close();
          store.close?.();
          runtime = void 0;
          bound = void 0;
          el2("setup").hidden = false;
        }
      }).catch(async (error) => {
        await closeWallet(error.message);
        el2("setup").hidden = false;
        starting = false;
        el2("open").disabled = false;
      });
    } catch (error) {
      bound = void 0;
      status(error.message);
      starting = false;
      el2("open").disabled = false;
    }
  };
  el2("sync").onclick = () => void syncNow();
  el2("close").onclick = () => void closeWallet();
  el2("copy").onclick = () => {
    void navigator.clipboard.writeText(el2("address").textContent || "").then(() => status("Shielded address copied."), () => status("Could not copy. Select the address and copy it manually."));
  };
  el2("send-form").onsubmit = async (event) => {
    event.preventDefault();
    if (!runtime || busy) return;
    const r = runtime;
    setBusy(true);
    clearReview();
    try {
      status("Checking spendable notes and preparing your private send\u2026");
      await r.sync();
      const result = await r.prepare({ recipient: input("recipient").value.trim(), amount: zatoshis(input("amount").value.trim()), maxFee: zatoshis(input("max-fee").value.trim()) });
      if (runtime !== r) return;
      ticket = result.ticket;
      const review = result.review;
      el2("review-details").innerHTML = `<p><strong>${escapeHtml(openedNetwork === "test" ? "Zcash testnet" : "Zcash mainnet")} \xB7 ${escapeHtml(bound?.accountId || "Active Starport account")}</strong></p><p>Recipient: ${escapeHtml(review.recipient)}</p><p>Amount: ${escapeHtml(formatZec(review.amount))} ZEC</p><p>Network fee: ${escapeHtml(formatZec(review.fee))} ZEC</p><p>Total debit: ${escapeHtml(formatZec(BigInt(review.amount) + BigInt(review.fee)))} ZEC</p><p>Recipient pool: ${escapeHtml(review.pool)} \xB7 No transparent inputs or change.</p>`;
      el2("review-card").hidden = false;
      status("Review the recipient, amount, network and fee. Nothing has been signed or sent.");
    } catch (error) {
      if (runtime === r) status(error.message);
    } finally {
      setBusy(false);
    }
  };
  for (const id2 of ["recipient", "amount", "max-fee"]) input(id2).oninput = clearReview;
  el2("cancel").onclick = clearReview;
  el2("confirm").onclick = async () => {
    if (!runtime || busy || !ticket) return;
    const r = runtime, approved = ticket;
    clearReview();
    setBusy(true);
    status("Creating the private proof, saving the transaction, then submitting. Keep this tab open.");
    try {
      const result = await r.confirm(approved);
      if (runtime === r) {
        status(`${result.status === "submitted" ? "Submitted; awaiting mining" : "Submission uncertain; do not send again"}. Transaction ${result.txid}`);
        await paint(r);
      }
    } catch (error) {
      if (runtime === r) status("Private send stopped: " + error.message + " Check saved activity before retrying.");
    } finally {
      setBusy(false);
    }
  };
  setInterval(() => {
    if (runtime && !busy && !ticket && input("auto").checked) void syncNow();
  }, 6e4);
  setInterval(() => {
    if (bound) void current().then((ok) => {
      if (!ok) void closeWallet("Wallet locked or account changed. Unlock Starport and reopen private Zcash.");
    }).catch(() => void closeWallet("Could not verify the wallet session. Reopen private Zcash."));
  }, 1e3);
  window.addEventListener("pagehide", () => {
    void closeWallet();
  });
})();
/*! Bundled license information:

ieee754/index.js:
  (*! ieee754. BSD-3-Clause License. Feross Aboukhadijeh <https://feross.org/opensource> *)

buffer/index.js:
  (*!
   * The buffer module from node.js, for the browser.
   *
   * @author   Feross Aboukhadijeh <https://feross.org>
   * @license  MIT
   *)

@scure/bip39/index.js:
  (*! scure-bip39 - MIT License (c) 2022 Patricio Palladino, Paul Miller (paulmillr.com) *)
*/
