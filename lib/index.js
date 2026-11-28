/*! dsh-sub2api-quota 0.1.0 | MIT | LingBrian */

// node_modules/.pnpm/@deepseek-ai+cosmokit@1.9.0/node_modules/@deepseek-ai/cosmokit/lib/index.js
function isNullable(value) {
  return value === null || value === void 0;
}
function isPlainObject(data) {
  return data && typeof data === "object" && !Array.isArray(data);
}
function filterKeys(object, filter) {
  return Object.fromEntries(Object.entries(object).filter(([key, value]) => filter(key, value)));
}
function mapValues(object, transform) {
  return Object.fromEntries(Object.entries(object).map(([key, value]) => [key, transform(value, key)]));
}
function pick(source, keys, forced) {
  if (!keys) return { ...source };
  const result = {};
  for (const key of keys) if (forced || source[key] !== void 0) result[key] = source[key];
  return result;
}
var write = Symbol.for("cosmokit.volatile.write");
function snapshot(value, ancestors = /* @__PURE__ */ new Set()) {
  if (typeof value === "function") throw new TypeError("volatile config cannot contain functions");
  if (value === null || typeof value !== "object") return value;
  if (ancestors.has(value)) throw new TypeError("volatile config cannot contain cycles");
  ancestors.add(value);
  try {
    if (Array.isArray(value)) return Object.freeze(value.map((item) => snapshot(item, ancestors)));
    if (Object.getPrototypeOf(value) !== Object.prototype && Object.getPrototypeOf(value) !== null) throw new TypeError("volatile config objects must be plain objects or arrays");
    return Object.freeze(Object.fromEntries(Object.entries(value).map(([key, item]) => [key, snapshot(item, ancestors)])));
  } finally {
    ancestors.delete(value);
  }
}
function createVolatile(value) {
  let current = snapshot(value);
  return Object.freeze({
    get: () => current,
    [write]: (value2) => {
      current = value2;
    }
  });
}
function isVolatile(value) {
  return typeof value === "object" && value !== null && write in value;
}
function is(type, value) {
  if (arguments.length === 1) return (value2) => is(type, value2);
  return type in globalThis && value instanceof globalThis[type] || Object.prototype.toString.call(value).slice(8, -1) === type;
}
function isArrayBufferLike(value) {
  return is("ArrayBuffer", value) || is("SharedArrayBuffer", value);
}
function isArrayBufferSource(value) {
  return isArrayBufferLike(value) || ArrayBuffer.isView(value);
}
var Binary;
(function(Binary2) {
  Binary2.is = isArrayBufferLike;
  Binary2.isSource = isArrayBufferSource;
  function fromSource(source) {
    if (ArrayBuffer.isView(source)) return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
    else return source;
  }
  Binary2.fromSource = fromSource;
  function toBase64(source) {
    source = fromSource(source);
    if (typeof Buffer !== "undefined") return Buffer.from(source).toString("base64");
    let binary = "";
    const bytes = new Uint8Array(source);
    for (let i = 0; i < bytes.byteLength; i++) binary += String.fromCharCode(bytes[i]);
    return btoa(binary);
  }
  Binary2.toBase64 = toBase64;
  function fromBase64(source) {
    if (typeof Buffer !== "undefined") return fromSource(Buffer.from(source, "base64"));
    return Uint8Array.from(atob(source), (c) => c.charCodeAt(0));
  }
  Binary2.fromBase64 = fromBase64;
  function toHex(source) {
    source = fromSource(source);
    if (typeof Buffer !== "undefined") return Buffer.from(source).toString("hex");
    return Array.from(new Uint8Array(source), (byte) => byte.toString(16).padStart(2, "0")).join("");
  }
  Binary2.toHex = toHex;
  function fromHex(source) {
    if (typeof Buffer !== "undefined") return fromSource(Buffer.from(source, "hex"));
    const hex = source.length % 2 === 0 ? source : source.slice(0, source.length - 1);
    const buffer = [];
    for (let i = 0; i < hex.length; i += 2) buffer.push(parseInt(`${hex[i]}${hex[i + 1]}`, 16));
    return Uint8Array.from(buffer).buffer;
  }
  Binary2.fromHex = fromHex;
})(Binary || (Binary = {}));
var base64ToArrayBuffer = Binary.fromBase64;
var arrayBufferToBase64 = Binary.toBase64;
var hexToArrayBuffer = Binary.fromHex;
var arrayBufferToHex = Binary.toHex;
function clone(source, refs = /* @__PURE__ */ new Map()) {
  if (!source || typeof source !== "object") return source;
  if (is("Date", source)) return new Date(source.valueOf());
  if (is("RegExp", source)) return new RegExp(source.source, source.flags);
  if (isArrayBufferLike(source)) return source.slice(0);
  if (ArrayBuffer.isView(source)) return source.buffer.slice(source.byteOffset, source.byteOffset + source.byteLength);
  const cached = refs.get(source);
  if (cached) return cached;
  if (Array.isArray(source)) {
    const result2 = [];
    refs.set(source, result2);
    source.forEach((value, index) => {
      result2[index] = Reflect.apply(clone, null, [value, refs]);
    });
    return result2;
  }
  const result = Object.create(Object.getPrototypeOf(source));
  refs.set(source, result);
  for (const key of Reflect.ownKeys(source)) {
    const descriptor = { ...Reflect.getOwnPropertyDescriptor(source, key) };
    if ("value" in descriptor) descriptor.value = Reflect.apply(clone, null, [descriptor.value, refs]);
    Reflect.defineProperty(result, key, descriptor);
  }
  return result;
}
function deepEqual(a, b, strict) {
  const ancestors = /* @__PURE__ */ new Set();
  function compare(a2, b2) {
    if (a2 === b2) return true;
    if (isVolatile(a2) || isVolatile(b2)) return isVolatile(a2) && isVolatile(b2);
    if (!strict && isNullable(a2) && isNullable(b2)) return true;
    if (typeof a2 !== typeof b2 || typeof a2 !== "object" || !a2 || !b2) return false;
    if (ancestors.has(a2)) return false;
    function check(test, then) {
      return test(a2) ? test(b2) ? then(a2, b2) : false : test(b2) ? false : void 0;
    }
    ancestors.add(a2);
    try {
      return check(Array.isArray, (a3, b3) => {
        if (a3.length !== b3.length) return false;
        for (let index = 0; index < a3.length; index++) if (!compare(a3[index], b3[index])) return false;
        return true;
      }) ?? check(is("Date"), (a3, b3) => a3.valueOf() === b3.valueOf()) ?? check(is("URL"), (a3, b3) => a3.href === b3.href) ?? check(is("RegExp"), (a3, b3) => a3.source === b3.source && a3.flags === b3.flags) ?? check(isArrayBufferLike, (a3, b3) => {
        if (a3.byteLength !== b3.byteLength) return false;
        const viewA = new Uint8Array(a3);
        const viewB = new Uint8Array(b3);
        for (let i = 0; i < viewA.length; i++) if (viewA[i] !== viewB[i]) return false;
        return true;
      }) ?? ((!strict || [a2, b2].every((value) => Object.getPrototypeOf(value) === Object.prototype || Object.getPrototypeOf(value) === null)) && Object.keys({
        ...a2,
        ...b2
      }).every((key) => compare(a2[key], b2[key])));
    } finally {
      ancestors.delete(a2);
    }
  }
  return compare(a, b);
}
var Time;
(function(Time2) {
  Time2.millisecond = 1;
  Time2.second = 1e3;
  Time2.minute = Time2.second * 60;
  Time2.hour = Time2.minute * 60;
  Time2.day = Time2.hour * 24;
  Time2.week = Time2.day * 7;
  let timezoneOffset = (/* @__PURE__ */ new Date()).getTimezoneOffset();
  function setTimezoneOffset(offset) {
    timezoneOffset = offset;
  }
  Time2.setTimezoneOffset = setTimezoneOffset;
  function getTimezoneOffset() {
    return timezoneOffset;
  }
  Time2.getTimezoneOffset = getTimezoneOffset;
  function getDateNumber(date2 = /* @__PURE__ */ new Date(), offset) {
    if (typeof date2 === "number") date2 = new Date(date2);
    if (offset === void 0) offset = timezoneOffset;
    return Math.floor((date2.valueOf() / Time2.minute - offset) / 1440);
  }
  Time2.getDateNumber = getDateNumber;
  function fromDateNumber(value, offset) {
    const date2 = new Date(value * Time2.day);
    if (offset === void 0) offset = timezoneOffset;
    return new Date(+date2 + offset * Time2.minute);
  }
  Time2.fromDateNumber = fromDateNumber;
  const numeric = /\d+(?:\.\d+)?/.source;
  const timeRegExp = new RegExp(`^${[
    "w(?:eek(?:s)?)?",
    "d(?:ay(?:s)?)?",
    "h(?:our(?:s)?)?",
    "m(?:in(?:ute)?(?:s)?)?",
    "s(?:ec(?:ond)?(?:s)?)?"
  ].map((unit) => `(${numeric}${unit})?`).join("")}$`);
  function parseTime(source) {
    const capture = timeRegExp.exec(source);
    if (!capture) return 0;
    return (parseFloat(capture[1]) * Time2.week || 0) + (parseFloat(capture[2]) * Time2.day || 0) + (parseFloat(capture[3]) * Time2.hour || 0) + (parseFloat(capture[4]) * Time2.minute || 0) + (parseFloat(capture[5]) * Time2.second || 0);
  }
  Time2.parseTime = parseTime;
  function parseDate(date2) {
    const parsed = parseTime(date2);
    if (parsed) date2 = Date.now() + parsed;
    else if (/^\d{1,2}(:\d{1,2}){1,2}$/.test(date2)) date2 = `${(/* @__PURE__ */ new Date()).toLocaleDateString()}-${date2}`;
    else if (/^\d{1,2}-\d{1,2}-\d{1,2}(:\d{1,2}){1,2}$/.test(date2)) date2 = `${(/* @__PURE__ */ new Date()).getFullYear()}-${date2}`;
    return date2 ? new Date(date2) : /* @__PURE__ */ new Date();
  }
  Time2.parseDate = parseDate;
  function format(ms) {
    const abs = Math.abs(ms);
    if (abs >= Time2.day - Time2.hour / 2) return Math.round(ms / Time2.day) + "d";
    else if (abs >= Time2.hour - Time2.minute / 2) return Math.round(ms / Time2.hour) + "h";
    else if (abs >= Time2.minute - Time2.second / 2) return Math.round(ms / Time2.minute) + "m";
    else if (abs >= Time2.second) return Math.round(ms / Time2.second) + "s";
    return ms + "ms";
  }
  Time2.format = format;
  function toDigits(source, length = 2) {
    return source.toString().padStart(length, "0");
  }
  Time2.toDigits = toDigits;
  function template(template2, time = /* @__PURE__ */ new Date()) {
    return template2.replace("yyyy", time.getFullYear().toString()).replace("yy", time.getFullYear().toString().slice(2)).replace("MM", toDigits(time.getMonth() + 1)).replace("dd", toDigits(time.getDate())).replace("hh", toDigits(time.getHours())).replace("mm", toDigits(time.getMinutes())).replace("ss", toDigits(time.getSeconds())).replace("SSS", toDigits(time.getMilliseconds(), 3));
  }
  Time2.template = template;
})(Time || (Time = {}));

// node_modules/.pnpm/@deepseek-ai+schemastery@3.19.0/node_modules/@deepseek-ai/schemastery/lib/index.mjs
var kSchema = Symbol.for("schemastery");
var kValidationError = Symbol.for("ValidationError");
globalThis.__schemastery_index__ ??= 0;
globalThis.__schemastery_refs__ = void 0;
var ValidationError = class extends TypeError {
  options;
  name = "ValidationError";
  constructor(message, options) {
    let prefix = "$";
    for (const segment of options.path || []) if (typeof segment === "string") prefix += "." + segment;
    else if (typeof segment === "number") prefix += "[" + segment + "]";
    else if (typeof segment === "symbol") prefix += `[Symbol(${segment.toString()})]`;
    if (prefix.startsWith(".")) prefix = prefix.slice(1);
    super((prefix === "$" ? "" : `${prefix} `) + message);
    this.options = options;
  }
  static is(error) {
    return !!error?.[kValidationError];
  }
};
Object.defineProperty(ValidationError.prototype, kValidationError, { value: true });
var Schema = function(options) {
  const schema = function(data, options2 = {}) {
    return Schema.resolve(data, schema, options2)[0];
  };
  if (options.refs) {
    const refs = mapValues(options.refs, (options2) => new Schema(options2));
    const getRef = (uid) => refs[uid];
    for (const key in refs) {
      const options2 = refs[key];
      options2.sKey = getRef(options2.sKey);
      options2.inner = getRef(options2.inner);
      options2.list = options2.list && options2.list.map(getRef);
      options2.dict = options2.dict && mapValues(options2.dict, getRef);
    }
    return refs[options.uid];
  }
  Object.assign(schema, options);
  if (typeof schema.callback === "string") try {
    schema.callback = new Function("return " + schema.callback)();
  } catch {
  }
  Object.defineProperty(schema, "uid", { value: globalThis.__schemastery_index__++ });
  Object.setPrototypeOf(schema, Schema.prototype);
  schema.meta ||= {};
  schema.toString = schema.toString.bind(schema);
  return schema;
};
Schema.prototype = Object.create(Function.prototype);
Schema.prototype[kSchema] = true;
Object.defineProperty(Schema.prototype, "~standard", { get() {
  return {
    version: 1,
    vendor: "schemastery",
    validate: (value) => {
      try {
        return { value: Schema.resolve(value, this, {})[0] };
      } catch (error) {
        if (ValidationError.is(error)) return { issues: [{
          message: error.message,
          path: error.options.path
        }] };
        throw error;
      }
    }
  };
} });
Schema.ValidationError = ValidationError;
Schema.prototype.toJSON = function toJSON() {
  if (globalThis.__schemastery_refs__) {
    globalThis.__schemastery_refs__[this.uid] ??= JSON.parse(JSON.stringify({ ...this }));
    return this.uid;
  }
  globalThis.__schemastery_refs__ = { [this.uid]: { ...this } };
  globalThis.__schemastery_refs__[this.uid] = JSON.parse(JSON.stringify({ ...this }));
  const result = {
    uid: this.uid,
    refs: globalThis.__schemastery_refs__
  };
  globalThis.__schemastery_refs__ = void 0;
  return result;
};
Schema.prototype.set = function set(key, value) {
  this.dict[key] = value;
  return this;
};
Schema.prototype.push = function push(value) {
  this.list.push(value);
  return this;
};
function mergeDesc(original, messages) {
  const result = typeof original === "string" ? { "": original } : { ...original };
  for (const locale in messages) {
    const value = messages[locale];
    if (value?.$description || value?.$desc) result[locale] = value.$description || value.$desc;
    else if (typeof value === "string") result[locale] = value;
  }
  return result;
}
function getInner(value) {
  return value?.$value ?? value?.$inner;
}
function extractKeys(data) {
  return filterKeys(data ?? {}, (key) => !key.startsWith("$"));
}
Schema.prototype.i18n = function i18n(messages) {
  const schema = Schema(this);
  const desc = mergeDesc(schema.meta.description, messages);
  if (Object.keys(desc).length) schema.meta.description = desc;
  if (schema.dict) schema.dict = mapValues(schema.dict, (inner, key) => {
    return inner.i18n(mapValues(messages, (data) => getInner(data)?.[key] ?? data?.[key]));
  });
  if (schema.list) schema.list = schema.list.map((inner, index) => {
    return inner.i18n(mapValues(messages, (data = {}) => {
      if (Array.isArray(getInner(data))) return getInner(data)[index];
      if (Array.isArray(data)) return data[index];
      return extractKeys(data);
    }));
  });
  if (schema.inner) schema.inner = schema.inner.i18n(mapValues(messages, (data) => {
    if (getInner(data)) return getInner(data);
    return extractKeys(data);
  }));
  if (schema.sKey) schema.sKey = schema.sKey.i18n(mapValues(messages, (data) => data?.$key));
  return schema;
};
Schema.prototype.extra = function extra(key, value) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    [key]: value
  };
  return schema;
};
for (const key of [
  "required",
  "disabled",
  "collapse",
  "hidden",
  "loose"
]) Object.assign(Schema.prototype, { [key](value = true) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    [key]: value
  };
  return schema;
} });
Schema.prototype.deprecated = function deprecated() {
  const schema = Schema(this);
  schema.meta.badges ||= [];
  schema.meta.badges.push({
    text: "deprecated",
    type: "danger"
  });
  return schema;
};
Schema.prototype.experimental = function experimental() {
  const schema = Schema(this);
  schema.meta.badges ||= [];
  schema.meta.badges.push({
    text: "experimental",
    type: "warning"
  });
  return schema;
};
Schema.prototype.pattern = function pattern(regexp) {
  const schema = Schema(this);
  const pattern2 = pick(regexp, ["source", "flags"]);
  schema.meta = {
    ...schema.meta,
    pattern: pattern2
  };
  return schema;
};
Schema.prototype.simplify = function simplify(value) {
  if (isVolatile(value)) value = value.get();
  if (deepEqual(value, this.meta.default, this.type === "dict")) return null;
  if (isNullable(value)) return value;
  if (this.type === "object" || this.type === "dict") {
    const result = {};
    for (const key in value) {
      const item = (this.type === "object" ? this.dict[key] : this.inner)?.simplify(value[key]);
      if (this.type === "dict" || !isNullable(item)) result[key] = item;
    }
    if (deepEqual(result, this.meta.default, this.type === "dict")) return null;
    return result;
  } else if (this.type === "array" || this.type === "tuple") {
    const result = [];
    value.forEach((value2, index) => {
      const schema = this.type === "array" ? this.inner : this.list[index];
      const item = schema ? schema.simplify(value2) : value2;
      result.push(item);
    });
    return result;
  } else if (this.type === "intersect") {
    const result = {};
    for (const item of this.list) Object.assign(result, item.simplify(value));
    return result;
  } else if (this.type === "union") for (const schema of this.list) try {
    Schema.resolve(value, schema, {});
    return schema.simplify(value);
  } catch {
  }
  return value;
};
Schema.prototype.toString = function toString(inline) {
  return formatters[this.type]?.(this, inline) ?? `Schema<${this.type}>`;
};
Schema.prototype.role = function role(role, extra2) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    role,
    extra: extra2
  };
  return schema;
};
for (const key of [
  "default",
  "link",
  "comment",
  "description",
  "max",
  "min",
  "step"
]) Object.assign(Schema.prototype, { [key](value) {
  const schema = Schema(this);
  schema.meta = {
    ...schema.meta,
    [key]: value
  };
  return schema;
} });
Schema.prototype.volatile = function volatile() {
  if (this.meta.volatile) throw new TypeError("volatile schema is already wrapped");
  return this.extra("volatile", true);
};
var resolvers = {};
var checkedVolatile = Symbol("checked-volatile-schema");
function validateVolatileSchema(schema, path = [], blocked = false, seen = /* @__PURE__ */ new Map()) {
  const states = seen.get(schema) ?? /* @__PURE__ */ new Set();
  if (states.has(blocked)) return;
  states.add(blocked);
  seen.set(schema, states);
  if (schema.meta?.volatile && blocked) throw new ValidationError("volatile fields require a fixed object path without an enclosing volatile field", { path });
  const nested = blocked || !!schema.meta?.volatile;
  if (schema.dict) for (const [key, child] of Object.entries(schema.dict)) validateVolatileSchema(child, [...path, key], nested, seen);
  if (schema.sKey) validateVolatileSchema(schema.sKey, [...path, "<key>"], true, seen);
  if (schema.inner && (schema.type !== "lazy" || schema.inner[kSchema])) validateVolatileSchema(schema.inner, [...path, "*"], true, seen);
  if (schema.list) for (let index = 0; index < schema.list.length; index++) validateVolatileSchema(schema.list[index], [...path, String(index)], true, seen);
}
Schema.extend = function extend(type, resolve2) {
  resolvers[type] = resolve2;
};
Schema.resolve = function resolve(data, schema, options = {}, strict = false) {
  if (!schema) return [data];
  if (!options[checkedVolatile]) {
    validateVolatileSchema(schema, options.path);
    options = {
      ...options,
      [checkedVolatile]: true
    };
  }
  if (schema.meta?.volatile) {
    const inner = Schema(schema);
    inner.meta = {
      ...schema.meta,
      volatile: false
    };
    const [value, adapted] = Schema.resolve(data, inner, options, strict);
    try {
      return [createVolatile(value), adapted];
    } catch (error) {
      throw new ValidationError(error instanceof Error ? error.message : String(error), options);
    }
  }
  if (options.ignore?.(data, schema)) return [data];
  if (isNullable(data) && schema.type !== "lazy") {
    if (schema.meta.required) throw new ValidationError(`missing required value`, options);
    let current = schema;
    let fallback = schema.meta.default;
    while (current?.type === "intersect" && isNullable(fallback)) {
      current = current.list[0];
      fallback = current?.meta.default;
    }
    if (isNullable(fallback)) return [data];
    data = clone(fallback);
  }
  const callback = resolvers[schema.type];
  if (!callback) throw new ValidationError(`unsupported type "${schema.type}"`, options);
  try {
    return callback(data, schema, options, strict);
  } catch (error) {
    if (!schema.meta.loose) throw error;
    return [schema.meta.default];
  }
};
Schema.from = function from(source) {
  if (isNullable(source)) return Schema.any();
  else if ([
    "string",
    "number",
    "boolean"
  ].includes(typeof source)) return Schema.const(source).required();
  else if (source[kSchema]) return source;
  else if (typeof source === "function") switch (source) {
    case String:
      return Schema.string().required();
    case Number:
      return Schema.number().required();
    case Boolean:
      return Schema.boolean().required();
    case Function:
      return Schema.function().required();
    default:
      return Schema.is(source).required();
  }
  else throw new TypeError(`cannot infer schema from ${source}`);
};
Schema.lazy = function lazy(builder) {
  const toJSON2 = () => {
    if (!schema.inner[kSchema]) {
      schema.inner = schema.builder();
      schema.inner.meta = {
        ...schema.meta,
        ...schema.inner.meta
      };
    }
    return schema.inner.toJSON();
  };
  const schema = new Schema({
    type: "lazy",
    builder,
    inner: { toJSON: toJSON2 }
  });
  return schema;
};
Schema.natural = function natural() {
  return Schema.number().step(1).min(0);
};
Schema.percent = function percent() {
  return Schema.number().step(0.01).min(0).max(1).role("slider");
};
Schema.date = function date() {
  return Schema.union([Schema.is(Date), Schema.transform(Schema.string().role("datetime"), (value, options) => {
    const date2 = new Date(value);
    if (isNaN(+date2)) throw new ValidationError(`invalid date "${value}"`, options);
    return date2;
  }, true)]);
};
Schema.regExp = function regExp(flag = "") {
  return Schema.union([Schema.is(RegExp), Schema.transform(Schema.string().role("regexp", { flag }), (value, options) => {
    try {
      return new RegExp(value, flag);
    } catch (e) {
      throw new ValidationError(e.message, options);
    }
  }, true)]);
};
Schema.arrayBuffer = function arrayBuffer(encoding) {
  return Schema.union([
    Schema.is(ArrayBuffer),
    Schema.is(SharedArrayBuffer),
    Schema.transform(Schema.any(), (value, options) => {
      if (Binary.isSource(value)) return Binary.fromSource(value);
      throw new ValidationError(`expected ArrayBufferSource but got ${value}`, options);
    }, true),
    ...encoding ? [Schema.transform(Schema.string(), (value, options) => {
      try {
        return encoding === "base64" ? Binary.fromBase64(value) : Binary.fromHex(value);
      } catch (e) {
        throw new ValidationError(e.message, options);
      }
    }, true)] : []
  ]);
};
Schema.extend("lazy", (data, schema, options, strict) => {
  if (!schema.inner[kSchema]) {
    schema.inner = schema.builder();
    schema.inner.meta = {
      ...schema.meta,
      ...schema.inner.meta
    };
    validateVolatileSchema(schema.inner, options.path, true);
  }
  return Schema.resolve(data, schema.inner, options, strict);
});
Schema.extend("any", (data) => {
  return [data];
});
Schema.extend("never", (data, _, options) => {
  throw new ValidationError(`expected nullable but got ${data}`, options);
});
Schema.extend("const", (data, { value }, options) => {
  if (deepEqual(data, value)) return [value];
  throw new ValidationError(`expected ${value} but got ${data}`, options);
});
function checkWithinRange(data, meta, description, options, skipMin = false) {
  const { max = Infinity, min = -Infinity } = meta;
  if (data > max) throw new ValidationError(`expected ${description} <= ${max} but got ${data}`, options);
  if (data < min && !skipMin) throw new ValidationError(`expected ${description} >= ${min} but got ${data}`, options);
}
Schema.extend("string", (data, { meta }, options) => {
  if (typeof data !== "string") throw new ValidationError(`expected string but got ${data}`, options);
  if (meta.pattern) {
    const regexp = new RegExp(meta.pattern.source, meta.pattern.flags);
    if (!regexp.test(data)) throw new ValidationError(`expect string to match regexp ${regexp}`, options);
  }
  checkWithinRange(data.length, meta, "string length", options);
  return [data];
});
function decimalShift(data, digits) {
  const str = data.toString();
  if (str.includes("e")) return data * Math.pow(10, digits);
  const index = str.indexOf(".");
  if (index === -1) return data * Math.pow(10, digits);
  const frac = str.slice(index + 1);
  const integer = str.slice(0, index);
  if (frac.length <= digits) return +(integer + frac.padEnd(digits, "0"));
  return +(integer + frac.slice(0, digits) + "." + frac.slice(digits));
}
function isMultipleOf(data, min, step) {
  step = Math.abs(step);
  if (!/^\d+\.\d+$/.test(step.toString())) return (data - min) % step === 0;
  const index = step.toString().indexOf(".");
  const digits = step.toString().slice(index + 1).length;
  return Math.abs(decimalShift(data, digits) - decimalShift(min, digits)) % decimalShift(step, digits) === 0;
}
Schema.extend("number", (data, { meta }, options) => {
  if (typeof data !== "number") throw new ValidationError(`expected number but got ${data}`, options);
  checkWithinRange(data, meta, "number", options);
  const { step } = meta;
  if (step && !isMultipleOf(data, meta.min ?? 0, step)) throw new ValidationError(`expected number multiple of ${step} but got ${data}`, options);
  return [data];
});
Schema.extend("boolean", (data, _, options) => {
  if (typeof data === "boolean") return [data];
  throw new ValidationError(`expected boolean but got ${data}`, options);
});
Schema.extend("bitset", (data, { bits, meta }, options) => {
  let value = 0, keys = [];
  if (typeof data === "number") {
    value = data;
    for (const key in bits) if (data & bits[key]) keys.push(key);
  } else if (Array.isArray(data)) {
    keys = data;
    for (const key of keys) {
      if (typeof key !== "string") throw new ValidationError(`expected string but got ${key}`, options);
      if (key in bits) value |= bits[key];
    }
  } else throw new ValidationError(`expected number or array but got ${data}`, options);
  if (value === meta.default) return [value];
  return [value, keys];
});
Schema.extend("function", (data, _, options) => {
  if (typeof data === "function") return [data];
  throw new ValidationError(`expected function but got ${data}`, options);
});
Schema.extend("is", (data, { constructor }, options) => {
  if (typeof constructor === "function") {
    if (data instanceof constructor) return [data];
    throw new ValidationError(`expected ${constructor.name} but got ${data}`, options);
  } else {
    if (isNullable(data)) throw new ValidationError(`expected ${constructor} but got ${data}`, options);
    let prototype = Object.getPrototypeOf(data);
    while (prototype) {
      if (prototype.constructor?.name === constructor) return [data];
      prototype = Object.getPrototypeOf(prototype);
    }
    throw new ValidationError(`expected ${constructor} but got ${data}`, options);
  }
});
function property(data, key, schema, options) {
  try {
    const [value, adapted] = Schema.resolve(data[key], schema, {
      ...options,
      path: [...options.path || [], key]
    });
    if (adapted !== void 0) data[key] = adapted;
    return value;
  } catch (e) {
    if (!options?.autofix) throw e;
    delete data[key];
    return schema.meta.volatile ? createVolatile(schema.meta.default) : schema.meta.default;
  }
}
Schema.extend("array", (data, { inner, meta }, options) => {
  if (!Array.isArray(data)) throw new ValidationError(`expected array but got ${data}`, options);
  checkWithinRange(data.length, meta, "array length", options, !isNullable(inner.meta.default));
  return [data.map((_, index) => property(data, index, inner, options))];
});
Schema.extend("dict", (data, { inner, sKey }, options, strict) => {
  if (!isPlainObject(data)) throw new ValidationError(`expected object but got ${data}`, options);
  const result = {};
  for (const key in data) {
    let rKey;
    try {
      rKey = Schema.resolve(key, sKey, options)[0];
    } catch (error) {
      if (strict) continue;
      throw error;
    }
    result[rKey] = property(data, key, inner, options);
    data[rKey] = data[key];
    if (key !== rKey) delete data[key];
  }
  return [result];
});
Schema.extend("tuple", (data, { list }, options, strict) => {
  if (!Array.isArray(data)) throw new ValidationError(`expected array but got ${data}`, options);
  const result = list.map((inner, index) => property(data, index, inner, options));
  if (strict) return [result];
  result.push(...data.slice(list.length));
  return [result];
});
function merge(result, data) {
  for (const key in data) {
    if (key in result) continue;
    result[key] = data[key];
  }
}
Schema.extend("object", (data, { dict }, options, strict) => {
  if (!isPlainObject(data)) throw new ValidationError(`expected object but got ${data}`, options);
  const result = {};
  for (const key in dict) {
    const value = property(data, key, dict[key], options);
    if (!isNullable(value) || key in data) result[key] = value;
  }
  if (!strict) merge(result, data);
  return [result];
});
Schema.extend("union", (data, { list, toString: toString2 }, options, strict) => {
  const messages = [];
  for (const inner of list) try {
    return Schema.resolve(data, inner, options, strict);
  } catch (error) {
    messages.push(error);
  }
  throw new ValidationError(`expected ${toString2()} but got ${JSON.stringify(data)}`, options);
});
Schema.extend("intersect", (data, { list, toString: toString2 }, options, strict) => {
  if (!list.length) return [data];
  let result;
  for (const inner of list) {
    const value = Schema.resolve(data, inner, options, true)[0];
    if (isNullable(value)) continue;
    if (isNullable(result)) result = value;
    else if (typeof result !== typeof value) throw new ValidationError(`expected ${toString2()} but got ${JSON.stringify(data)}`, options);
    else if (typeof value === "object") merge(result ??= {}, value);
    else if (result !== value) throw new ValidationError(`expected ${toString2()} but got ${JSON.stringify(data)}`, options);
  }
  if (!strict && isPlainObject(data)) merge(result, data);
  return [result];
});
Schema.extend("transform", (data, { inner, callback, preserve }, options) => {
  const [result, adapted = data] = Schema.resolve(data, inner, options, true);
  if (preserve) return [callback(result)];
  else return [callback(result), callback(adapted)];
});
var formatters = {};
function defineMethod(name2, keys, format) {
  formatters[name2] = format;
  Object.assign(Schema, { [name2](...args) {
    const schema = new Schema({ type: name2 });
    keys.forEach((key, index) => {
      switch (key) {
        case "sKey":
          schema.sKey = args[index] ?? Schema.string();
          break;
        case "inner":
          schema.inner = Schema.from(args[index]);
          break;
        case "list":
          schema.list = args[index].map(Schema.from);
          break;
        case "dict":
          schema.dict = mapValues(args[index], Schema.from);
          break;
        case "bits":
          schema.bits = {};
          for (const key2 in args[index]) {
            if (typeof args[index][key2] !== "number") continue;
            schema.bits[key2] = args[index][key2];
          }
          break;
        case "callback": {
          const callback = schema.callback = args[index];
          callback["toJSON"] ||= () => callback.toString();
          break;
        }
        case "constructor": {
          const constructor = schema.constructor = args[index];
          if (typeof constructor === "function") constructor["toJSON"] ||= () => constructor["name"];
          break;
        }
        default:
          schema[key] = args[index];
      }
    });
    if (name2 === "object" || name2 === "dict") schema.meta.default = {};
    else if (name2 === "array" || name2 === "tuple") schema.meta.default = [];
    else if (name2 === "bitset") schema.meta.default = 0;
    return schema;
  } });
}
defineMethod("is", ["constructor"], ({ constructor }) => {
  if (typeof constructor === "function") return constructor.name;
  else return constructor;
});
defineMethod("any", [], () => "any");
defineMethod("never", [], () => "never");
defineMethod("const", ["value"], ({ value }) => typeof value === "string" ? JSON.stringify(value) : value);
defineMethod("string", [], () => "string");
defineMethod("number", [], () => "number");
defineMethod("boolean", [], () => "boolean");
defineMethod("bitset", ["bits"], () => "bitset");
defineMethod("function", [], () => "function");
defineMethod("array", ["inner"], ({ inner }) => `${inner.toString(true)}[]`);
defineMethod("dict", ["inner", "sKey"], ({ inner, sKey }) => `{ [key: ${sKey.toString()}]: ${inner.toString()} }`);
defineMethod("tuple", ["list"], ({ list }) => `[${list.map((inner) => inner.toString()).join(", ")}]`);
defineMethod("object", ["dict"], ({ dict }) => {
  if (Object.keys(dict).length === 0) return "{}";
  return `{ ${Object.entries(dict).map(([key, inner]) => {
    return `${key}${inner.meta.required ? "" : "?"}: ${inner.toString()}`;
  }).join(", ")} }`;
});
defineMethod("union", ["list"], ({ list }, inline) => {
  const result = list.map(({ toString: format }) => format()).join(" | ");
  return inline ? `(${result})` : result;
});
defineMethod("intersect", ["list"], ({ list }) => {
  return `${list.map((inner) => inner.toString(true)).join(" & ")}`;
});
defineMethod("transform", [
  "inner",
  "callback",
  "preserve"
], ({ inner }, isInner) => inner.toString(isInner));

// src/shared/types.ts
var DEFAULT_BASE_URL = "https://api.brl0.top";
var DEFAULT_CREDENTIAL_REF = "SUB2API_API_KEY";
var DEFAULT_REFRESH_SEC = 60;
var MIN_REFRESH_SEC = 15;
var MAX_REFRESH_SEC = 3600;
var DEFAULT_BALL_SIZE = 36;
var MIN_BALL_SIZE = 24;
var MAX_BALL_SIZE = 64;
var DEFAULT_PROFILE_ID = "default";
var WINDOW_ORDER = ["5h", "1d", "7d", "1m", "total"];
var REQUEST_TIMEOUT_MS = 1e4;

// src/shared/url.ts
var BaseUrlError = class extends Error {
  /** Machine-readable rejection class. */
  code;
  /**
   * @param code - rejection class.
   * @param message - human explanation, safe to show in the settings page.
   */
  constructor(code, message) {
    super(message);
    this.name = "BaseUrlError";
    this.code = code;
  }
};
var SCHEME_PATTERN = /^[a-z][a-z0-9+.-]*:\/\//i;
function normalizeBaseUrl(input) {
  const raw = typeof input === "string" ? input.trim() : "";
  if (raw === "") throw new BaseUrlError("empty", "Base URL is empty");
  const withScheme = SCHEME_PATTERN.test(raw) ? raw : `https://${raw}`;
  let url;
  try {
    url = new URL(withScheme);
  } catch {
    throw new BaseUrlError("invalid", `"${raw}" is not a valid URL`);
  }
  const protocol = url.protocol.toLowerCase();
  if (protocol !== "http:" && protocol !== "https:") {
    throw new BaseUrlError("scheme", "Base URL must use http or https");
  }
  if (url.hostname === "") throw new BaseUrlError("host", "Base URL has no host");
  if (url.username !== "" || url.password !== "") {
    throw new BaseUrlError("credentials", "Base URL must not embed credentials");
  }
  const segments = url.pathname.split("/").filter((segment) => segment !== "" && segment !== ".").filter((segment) => segment.toLowerCase() !== "usage");
  while (segments.length > 0 && segments[segments.length - 1].toLowerCase() === "v1") segments.pop();
  const pathPrefix = segments.length === 0 ? "" : `/${segments.join("/")}`;
  const origin = `${protocol}//${url.host}`;
  const baseUrl = `${origin}${pathPrefix}`;
  return { baseUrl, usageUrl: `${baseUrl}/v1/usage`, origin, pathPrefix };
}
function tryNormalizeBaseUrl(input) {
  try {
    return { ok: true, value: normalizeBaseUrl(input) };
  } catch (error) {
    if (error instanceof BaseUrlError) return { ok: false, code: error.code, message: error.message };
    return { ok: false, code: "invalid", message: error instanceof Error ? error.message : String(error) };
  }
}

// src/host/config.ts
var CREDENTIAL_REF_PATTERN = /^[A-Za-z_][A-Za-z0-9_]*$/;
var PROFILE_ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;
var QUOTA_SOURCE_VALUES = ["auto", "api-key", "subscription"];
var LANGUAGE_VALUES = ["auto", "en", "zh"];
var BALL_METRIC_VALUES = ["5h", "auto"];
var MOCK_SCENARIO_VALUES = ["off", "0", "25", "50", "75", "100"];
var ProfileConfig = Schema.object({
  id: Schema.string().default(DEFAULT_PROFILE_ID).description("Stable profile id used by every Host call"),
  name: Schema.string().default("Sub2API").description("Display name"),
  baseUrl: Schema.string().default(DEFAULT_BASE_URL).description("Sub2API base URL; /v1 and /v1/usage are optional"),
  apiKeyRef: Schema.string().default(DEFAULT_CREDENTIAL_REF).description("Credential reference name, never the key itself")
});
var Config = Schema.object({
  enabled: Schema.boolean().default(true).description("Show the floating quota ball").volatile(),
  profiles: Schema.array(ProfileConfig).default([]).description("Configured Sub2API endpoints").volatile(),
  activeProfileId: Schema.string().default(DEFAULT_PROFILE_ID).description("Profile the ball reads").volatile(),
  refreshIntervalSec: Schema.number().min(MIN_REFRESH_SEC).max(MAX_REFRESH_SEC).default(DEFAULT_REFRESH_SEC).description("Auto-refresh interval in seconds (15-3600)").volatile(),
  ballSize: Schema.number().min(MIN_BALL_SIZE).max(MAX_BALL_SIZE).default(DEFAULT_BALL_SIZE).description("Ball diameter in CSS pixels (24-64)").volatile(),
  animateLiquid: Schema.boolean().default(true).description("Animate the liquid surface").volatile(),
  showAmounts: Schema.boolean().default(true).description("Show remaining and total amounts").volatile(),
  showResetTime: Schema.boolean().default(true).description("Show reset countdowns when the endpoint provides them").volatile(),
  quotaSource: Schema.union(QUOTA_SOURCE_VALUES).default("auto").description("Which endpoint dimension the panel prefers").volatile(),
  language: Schema.union(LANGUAGE_VALUES).default("auto").description("UI language").volatile(),
  ballMetric: Schema.union(BALL_METRIC_VALUES).default("auto").description("Window the ball reads; auto prefers the 5h key window, else the most-used window").volatile(),
  mockScenario: Schema.union(MOCK_SCENARIO_VALUES).default("off").description("Simulated data for UI checks; off for real requests").volatile()
});
function unwrapVolatile(value) {
  if (typeof value === "object" && value !== null && typeof value.get === "function") {
    return value.get();
  }
  return value;
}
function clampNumber(value, minimum, maximum, fallback) {
  const numeric = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  if (numeric < minimum) return minimum;
  if (numeric > maximum) return maximum;
  return Math.round(numeric);
}
function pickEnum(value, allowed, fallback) {
  return typeof value === "string" && allowed.includes(value) ? value : fallback;
}
function resolveProfile(raw, fallback) {
  const rawId = typeof raw.id === "string" ? raw.id.trim() : "";
  const id = PROFILE_ID_PATTERN.test(rawId) ? rawId : `${DEFAULT_PROFILE_ID}${fallback.index === 0 ? "" : String(fallback.index)}`;
  const rawName = typeof raw.name === "string" ? raw.name.trim() : "";
  const name2 = rawName === "" ? fallback.index === 0 ? "Sub2API" : `Sub2API ${String(fallback.index + 1)}` : rawName;
  const rawBaseUrl = typeof raw.baseUrl === "string" && raw.baseUrl.trim() !== "" ? raw.baseUrl : DEFAULT_BASE_URL;
  const normalized = tryNormalizeBaseUrl(rawBaseUrl);
  if (!normalized.ok) return { ok: false, message: `${name2}: ${normalized.message}` };
  const rawRef = typeof raw.apiKeyRef === "string" ? raw.apiKeyRef.trim() : "";
  const apiKeyRef = CREDENTIAL_REF_PATTERN.test(rawRef) ? rawRef : DEFAULT_CREDENTIAL_REF;
  return {
    ok: true,
    profile: {
      id,
      name: name2,
      baseUrl: normalized.value.baseUrl,
      usageUrl: normalized.value.usageUrl,
      apiKeyRef
    }
  };
}
function defaultProfile() {
  const normalized = tryNormalizeBaseUrl(DEFAULT_BASE_URL);
  const usageUrl = normalized.ok ? normalized.value.usageUrl : `${DEFAULT_BASE_URL}/v1/usage`;
  const baseUrl = normalized.ok ? normalized.value.baseUrl : DEFAULT_BASE_URL;
  return {
    id: DEFAULT_PROFILE_ID,
    name: "Sub2API",
    baseUrl,
    usageUrl,
    apiKeyRef: DEFAULT_CREDENTIAL_REF
  };
}
function resolveConfig(raw) {
  const source = typeof raw === "object" && raw !== null ? raw : {};
  const warnings = [];
  const rawProfiles = unwrapVolatile(source.profiles);
  const configured = Array.isArray(rawProfiles) ? rawProfiles : [];
  const profiles = [];
  const seenIds = /* @__PURE__ */ new Set();
  configured.forEach((entry, index) => {
    if (typeof entry !== "object" || entry === null) {
      warnings.push(`profile-ignored:${String(index)}`);
      return;
    }
    const resolved = resolveProfile(entry, { index });
    if (!resolved.ok) {
      warnings.push(resolved.message);
      return;
    }
    let id = resolved.profile.id;
    if (seenIds.has(id)) {
      let suffix = 2;
      while (seenIds.has(`${id}-${String(suffix)}`)) suffix += 1;
      id = `${id}-${String(suffix)}`;
      warnings.push(`profile-id-deduplicated:${id}`);
    }
    seenIds.add(id);
    profiles.push({ ...resolved.profile, id });
  });
  if (profiles.length === 0) {
    profiles.push(defaultProfile());
    if (configured.length > 0) warnings.push("profile-fallback:default");
  }
  const requestedActive = unwrapVolatile(source.activeProfileId);
  const activeProfileId = typeof requestedActive === "string" && seenIds.has(requestedActive) ? requestedActive : profiles[0].id;
  if (typeof requestedActive === "string" && requestedActive !== "" && activeProfileId !== requestedActive) {
    warnings.push(`active-profile-fallback:${activeProfileId}`);
  }
  return {
    config: {
      enabled: unwrapVolatile(source.enabled) !== false,
      profiles,
      activeProfileId,
      refreshIntervalSec: clampNumber(
        unwrapVolatile(source.refreshIntervalSec),
        MIN_REFRESH_SEC,
        MAX_REFRESH_SEC,
        DEFAULT_REFRESH_SEC
      ),
      ballSize: clampNumber(
        unwrapVolatile(source.ballSize),
        MIN_BALL_SIZE,
        MAX_BALL_SIZE,
        DEFAULT_BALL_SIZE
      ),
      animateLiquid: unwrapVolatile(source.animateLiquid) !== false,
      showAmounts: unwrapVolatile(source.showAmounts) !== false,
      showResetTime: unwrapVolatile(source.showResetTime) !== false,
      quotaSource: pickEnum(unwrapVolatile(source.quotaSource), QUOTA_SOURCE_VALUES, "auto"),
      language: pickEnum(unwrapVolatile(source.language), LANGUAGE_VALUES, "auto"),
      ballMetric: pickEnum(unwrapVolatile(source.ballMetric), BALL_METRIC_VALUES, "auto"),
      mockScenario: pickEnum(unwrapVolatile(source.mockScenario), MOCK_SCENARIO_VALUES, "off")
    },
    warnings
  };
}
function activeProfileOf(config) {
  return config.profiles.find((profile) => profile.id === config.activeProfileId) ?? config.profiles[0] ?? defaultProfile();
}

// src/host/credentials.ts
var CredentialRefError = class extends Error {
  /** Machine-readable rejection class. */
  code = "bad-credential-ref";
  /**
   * @param ref - the offending reference.
   */
  constructor(ref) {
    super(`Credential reference "${ref}" must match ${String(CREDENTIAL_REF_PATTERN)}`);
    this.name = "CredentialRefError";
  }
};
var EmptyCredentialError = class extends Error {
  /** Machine-readable rejection class. */
  code = "empty-credential";
  /** @param ref - the reference that was about to be written. */
  constructor(ref) {
    super(`Refusing to store an empty value for ${ref}`);
    this.name = "EmptyCredentialError";
  }
};
var CredentialGateway = class _CredentialGateway {
  provider;
  /**
   * @param provider - reads the profile's credential provider at call time, so
   * a provider that activates after this plugin is still picked up.
   */
  constructor(provider) {
    this.provider = provider;
  }
  /** Whether a credential provider is available at all. */
  get available() {
    return this.provider() !== void 0;
  }
  /**
   * Validate a credential reference name.
   *
   * @param ref - candidate reference.
   * @returns the reference.
   * @throws {CredentialRefError} when the grammar rejects it.
   */
  static assertRef(ref) {
    if (!CREDENTIAL_REF_PATTERN.test(ref)) throw new CredentialRefError(ref);
    return ref;
  }
  /**
   * Resolve one reference to its value.
   *
   * @param ref - credential reference name.
   * @returns the value, or `null` when it is unset or unusable.
   */
  async resolve(ref) {
    const provider = this.provider();
    if (provider === void 0) return null;
    if (!CREDENTIAL_REF_PATTERN.test(ref)) return null;
    try {
      const hit = await provider.resolve(ref);
      const value = hit?.value;
      return typeof value === "string" && value !== "" ? value : null;
    } catch {
      return null;
    }
  }
  /**
   * Describe one reference without exposing its value.
   *
   * @param ref - credential reference name.
   * @returns the browser-safe status.
   */
  async describe(ref) {
    if (!CREDENTIAL_REF_PATTERN.test(ref)) {
      return { ref, configured: false, writable: false };
    }
    const provider = this.provider();
    if (provider === void 0) {
      return { ref, configured: false, writable: false };
    }
    try {
      const info = await provider.describe(ref);
      return {
        ref,
        configured: info.configured === true,
        writable: info.writable !== false,
        ...typeof info.source === "string" ? { source: info.source } : {},
        ...typeof info.masked === "string" ? { masked: info.masked } : {}
      };
    } catch {
      return { ref, configured: false, writable: false };
    }
  }
  /**
   * Store a credential value.
   *
   * @param ref - credential reference name.
   * @param value - the secret; callers must never log it.
   * @returns the refreshed browser-safe status.
   * @throws {CredentialRefError | EmptyCredentialError | Error} when the write fails.
   */
  async set(ref, value) {
    _CredentialGateway.assertRef(ref);
    const provider = this.provider();
    if (provider === void 0) throw new Error("No credential provider is available in this profile");
    const trimmed = value.trim();
    if (trimmed === "") throw new EmptyCredentialError(ref);
    await provider.set(ref, trimmed);
    return this.describe(ref);
  }
  /**
   * Remove a stored credential value.
   *
   * @param ref - credential reference name.
   * @returns the refreshed browser-safe status.
   * @throws {CredentialRefError} when the reference is malformed.
   */
  async clear(ref) {
    _CredentialGateway.assertRef(ref);
    const provider = this.provider();
    if (provider === void 0) throw new Error("No credential provider is available in this profile");
    await provider.unset(ref);
    return this.describe(ref);
  }
};

// src/host/rpc.ts
var MAX_KEY_CHARS = 4096;
function asRecord(payload) {
  if (payload === void 0 || payload === null) return {};
  if (typeof payload !== "object" || Array.isArray(payload)) throw new TypeError("Payload must be an object");
  return payload;
}
function requireString(record, key) {
  const value = record[key];
  if (typeof value !== "string" || value.trim() === "") throw new TypeError(`"${key}" must be a non-empty string`);
  return value;
}
async function publicConfigOf(config, credentials) {
  const profiles = await Promise.all(config.profiles.map(async (profile) => {
    const status = await credentials.describe(profile.apiKeyRef);
    return {
      id: profile.id,
      name: profile.name,
      baseUrl: profile.baseUrl,
      usageUrl: profile.usageUrl,
      apiKeyRef: profile.apiKeyRef,
      credentialConfigured: status.configured,
      ...status.source === void 0 ? {} : { credentialSource: status.source },
      ...status.masked === void 0 ? {} : { masked: status.masked }
    };
  }));
  return {
    enabled: config.enabled,
    profiles,
    activeProfileId: config.activeProfileId,
    refreshIntervalSec: config.refreshIntervalSec,
    ballSize: config.ballSize,
    animateLiquid: config.animateLiquid,
    showAmounts: config.showAmounts,
    showResetTime: config.showResetTime,
    quotaSource: config.quotaSource,
    language: config.language,
    ballMetric: config.ballMetric,
    mockScenario: config.mockScenario
  };
}
function createRpcHandler(deps) {
  const view = async (force, payload) => {
    const record = asRecord(payload);
    await deps.service.ensureFresh(force || record.force === true);
    const { config } = resolveConfig(deps.readRawConfig());
    const profile = activeProfileOf(config);
    const key = await deps.credentials.describe(profile.apiKeyRef);
    const snapshot2 = deps.service.snapshot;
    const intervalMs = config.refreshIntervalSec * 1e3;
    const fetchedAt = deps.service.fetchedAt;
    return {
      snapshot: snapshot2,
      status: deps.service.status,
      // "Stale" only describes an aged *successful* snapshot; with no snapshot
      // at all there is nothing outdated to warn about.
      stale: snapshot2 !== null && deps.service.isStale(),
      nextRefreshAt: deps.service.retryAt ?? (fetchedAt === null ? null : fetchedAt + intervalMs),
      config: await publicConfigOf(config, deps.credentials),
      key
    };
  };
  return async (endpoint, payload) => {
    try {
      switch (endpoint) {
        case "usage":
          return { ok: true, value: await view(false, payload) };
        case "refresh":
          return { ok: true, value: await view(true, payload) };
        case "admin": {
          asRecord(payload);
          const resolved = resolveConfig(deps.readRawConfig());
          const profile = activeProfileOf(resolved.config);
          const key = await deps.credentials.describe(profile.apiKeyRef);
          const admin = {
            config: await publicConfigOf(resolved.config, deps.credentials),
            key,
            status: deps.service.status,
            fetchedAt: deps.service.fetchedAt,
            warnings: resolved.warnings,
            version: deps.version
          };
          return { ok: true, value: admin };
        }
        case "key/set": {
          const record = asRecord(payload);
          const ref = requireString(record, "ref");
          const apiKey = requireString(record, "apiKey");
          if (apiKey.length > MAX_KEY_CHARS) {
            return { ok: false, error: { code: "bad-request", message: "Credential value is too long", details: {} } };
          }
          const allowed = resolveConfig(deps.readRawConfig()).config.profiles.map((profile) => profile.apiKeyRef);
          if (!allowed.includes(ref)) {
            return {
              ok: false,
              error: { code: "bad-request", message: "Credential reference is not used by any configured profile", details: {} }
            };
          }
          const key = await deps.credentials.set(ref, apiKey);
          deps.logger.info("stored credential for %s", ref);
          await deps.service.ensureFresh(true);
          return { ok: true, value: { key } };
        }
        case "key/clear": {
          const record = asRecord(payload);
          const ref = requireString(record, "ref");
          const allowed = resolveConfig(deps.readRawConfig()).config.profiles.map((profile) => profile.apiKeyRef);
          if (!allowed.includes(ref)) {
            return {
              ok: false,
              error: { code: "bad-request", message: "Credential reference is not used by any configured profile", details: {} }
            };
          }
          const key = await deps.credentials.clear(ref);
          deps.logger.info("cleared credential for %s", ref);
          await deps.service.ensureFresh(true);
          return { ok: true, value: { key } };
        }
        case "key/test": {
          const record = asRecord(payload);
          const profileId = requireString(record, "profileId");
          const resolved = resolveConfig(deps.readRawConfig());
          const profile = resolved.config.profiles.find((candidate) => candidate.id === profileId);
          if (profile === void 0) {
            return { ok: false, error: { code: "bad-request", message: "Unknown profile", details: {} } };
          }
          const result = await deps.service.test(profile);
          return { ok: true, value: result };
        }
        default:
          return { ok: false, error: { code: "not-found", message: `Unknown endpoint ${endpoint}`, details: {} } };
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      deps.logger.warn("rpc %s failed: %s", endpoint, message);
      return { ok: false, error: { code: "internal", message, details: {} } };
    }
  };
}

// src/host/rpc-http.ts
var MAX_BODY_BYTES = 64 * 1024;
function endpointFromPath(channel, pathname) {
  if (!pathname.startsWith(`${channel}/`)) return void 0;
  const endpoint = pathname.slice(channel.length + 1);
  const segments = endpoint.split("/");
  if (segments.some((segment) => segment === "" || segment === "." || segment === "..")) return void 0;
  if (segments.some((segment) => !/^[A-Za-z0-9_$.-]+$/.test(segment))) return void 0;
  return endpoint;
}
function headerOf(headers, name2) {
  const value = headers[name2];
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value[0];
  return void 0;
}
async function readBody(request) {
  const decoder = new TextDecoder();
  let total = 0;
  let text = "";
  for await (const chunk of request) {
    const bytes = typeof chunk === "string" ? new TextEncoder().encode(chunk) : chunk;
    total += bytes.byteLength;
    if (total > MAX_BODY_BYTES) return void 0;
    text += decoder.decode(bytes, { stream: true });
  }
  return text + decoder.decode();
}
function isEnvelope(body) {
  if (typeof body !== "object" || body === null) return false;
  const record = body;
  return record.type === "client-request" && typeof record.rpcId === "string" && record.rpcId.length > 0 && typeof record.method === "string" && record.method.length > 0;
}
async function serveRpcRequest(request, response, options) {
  const pathname = (request.url ?? "/").split("?", 1)[0] ?? "/";
  const endpoint = endpointFromPath(options.channel, pathname);
  if (request.method !== "POST" || endpoint === void 0) {
    response.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
    response.end("not found");
    return;
  }
  const mediaType = headerOf(request.headers, "content-type")?.split(";", 1)[0]?.trim().toLowerCase();
  if (mediaType !== "application/json") {
    response.writeHead(415, { "content-type": "text/plain; charset=utf-8" });
    response.end("content type must be application/json");
    return;
  }
  const text = await readBody(request);
  if (text === void 0) {
    response.writeHead(413, { "content-type": "text/plain; charset=utf-8" });
    response.end("body too large");
    return;
  }
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    response.writeHead(400, { "content-type": "text/plain; charset=utf-8" });
    response.end("body is not JSON");
    return;
  }
  if (!isEnvelope(parsed)) {
    response.writeHead(400, { "content-type": "application/json" });
    response.end(JSON.stringify({
      type: "server-response",
      rpcId: "invalid-request",
      result: {
        ok: false,
        error: { code: "gateway/bad-request", message: "invalid client-request message", details: {} }
      }
    }));
    return;
  }
  if (parsed.method !== endpoint) {
    sendResult(response, parsed.rpcId, {
      ok: false,
      error: {
        code: "gateway/bad-request",
        message: `method ${JSON.stringify(parsed.method)} does not match endpoint ${JSON.stringify(endpoint)}`,
        details: {}
      }
    });
    return;
  }
  const controller = new AbortController();
  const onClose = () => {
    controller.abort();
  };
  if (typeof response.once === "function") response.once("close", onClose);
  else if (typeof response.on === "function") response.on("close", onClose);
  try {
    const result = await options.handler(endpoint, parsed.payload, controller.signal);
    sendResult(response, parsed.rpcId, result);
  } catch (error) {
    response.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    response.end(`handler failure: ${error instanceof Error ? error.message : String(error)}`);
  }
}
function sendResult(response, rpcId, result) {
  const envelope = { type: "server-response", rpcId, result };
  response.writeHead(200, { "content-type": "application/json; charset=utf-8" });
  response.end(JSON.stringify(envelope));
}

// src/shared/parse.ts
var UsagePayloadError = class extends Error {
  /** Machine-readable rejection class. */
  code;
  /**
   * @param code - rejection class.
   * @param message - sanitized explanation.
   */
  constructor(code, message) {
    super(message);
    this.name = "UsagePayloadError";
    this.code = code;
  }
};
function isRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}
function asNumber(value) {
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (trimmed === "") return null;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}
function asString(value) {
  return typeof value === "string" && value !== "" ? value : null;
}
function asTimestamp(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    const millis = value > 1e12 ? value : value * 1e3;
    const date2 = new Date(millis);
    return Number.isNaN(date2.getTime()) ? null : date2.toISOString();
  }
  if (typeof value === "string" && value.trim() !== "") {
    const numeric = Number(value);
    if (Number.isFinite(numeric) && /^\d+(\.\d+)?$/.test(value.trim())) return asTimestamp(numeric);
    const date2 = new Date(value);
    return Number.isNaN(date2.getTime()) ? null : date2.toISOString();
  }
  return null;
}
function normalizeUnit(value) {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  if (raw === "usd" || raw === "$" || raw === "dollar" || raw === "dollars") return "USD";
  if (raw === "cny" || raw === "rmb" || raw === "\xA5" || raw === "yuan" || raw === "cny\xA5") return "CNY";
  if (raw === "credit" || raw === "credits" || raw === "point" || raw === "points") return "CREDITS";
  if (raw === "%" || raw === "percent" || raw === "percentage") return "PERCENT";
  return "UNKNOWN";
}
function normalizeWindowId(value) {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  switch (raw) {
    case "5h":
    case "5hr":
    case "5hour":
    case "5hours":
      return "5h";
    case "1d":
    case "day":
    case "daily":
    case "24h":
      return "1d";
    case "7d":
    case "week":
    case "weekly":
      return "7d";
    case "1m":
    case "month":
    case "monthly":
      return "1m";
    case "total":
    case "all":
    case "lifetime":
    case "quota":
    case "key":
      return "total";
    default:
      return null;
  }
}
function buildWindow(input) {
  let limit = input.limit;
  let unlimited = false;
  if (limit !== null && limit <= 0) {
    limit = null;
    unlimited = true;
  }
  let remaining = input.remaining;
  if (remaining !== null && remaining < 0) {
    remaining = null;
    unlimited = true;
  }
  if (remaining === null && limit !== null && input.used !== null) {
    remaining = limit - input.used;
  }
  const used = input.used;
  const usedPercent = limit !== null && used !== null ? used / limit * 100 : null;
  const remainingPercent = limit !== null && remaining !== null ? remaining / limit * 100 : null;
  const overQuota = limit !== null && used !== null && used > limit;
  return {
    window: input.window,
    source: input.source,
    limit,
    used,
    remaining,
    usedPercent,
    remainingPercent,
    unit: input.unit,
    resetAt: input.resetAt,
    available: limit !== null || remaining !== null,
    unlimited,
    overQuota
  };
}
function dimension(value) {
  return isRecord(value) ? value : void 0;
}
function unwrapPayload(payload) {
  if (!isRecord(payload)) return void 0;
  const direct = payload;
  const directKeys = ["mode", "quota", "rate_limits", "subscription", "balance", "remaining", "isValid", "planName"];
  if (directKeys.some((key) => key in direct)) return direct;
  for (const wrapper of ["data", "result", "usage"]) {
    const inner = direct[wrapper];
    if (isRecord(inner) && directKeys.some((key) => key in inner)) return inner;
  }
  return direct;
}
function rateLimitEntries(value) {
  if (Array.isArray(value)) {
    return value.flatMap((item) => isRecord(item) ? [{ label: asString(item.window), entry: item }] : []);
  }
  if (isRecord(value)) {
    return Object.entries(value).flatMap(([label, item]) => isRecord(item) ? [{ label, entry: item }] : []);
  }
  return [];
}
function parseUsagePayload(payload, context) {
  const body = unwrapPayload(payload);
  if (body === void 0) {
    throw new UsagePayloadError("bad-shape", "Usage response is not a JSON object");
  }
  const warnings = [];
  const now = context.now ?? Date.now();
  const unit = normalizeUnit(body.unit);
  const windows = [];
  const seen = /* @__PURE__ */ new Set();
  const push2 = (window) => {
    const key = `${window.source}:${window.window}`;
    if (seen.has(key)) return;
    seen.add(key);
    windows.push(window);
  };
  const quota = dimension(body.quota);
  if (quota !== void 0) {
    push2(buildWindow({
      window: "total",
      source: "api-key",
      limit: asNumber(quota.limit),
      used: asNumber(quota.used),
      remaining: asNumber(quota.remaining),
      unit: normalizeUnit(quota.unit ?? body.unit),
      resetAt: null
    }));
  }
  for (const { label, entry } of rateLimitEntries(body.rate_limits)) {
    const windowId = normalizeWindowId(entry.window ?? label);
    if (windowId === null) {
      warnings.push(`unsupported-window:${String(entry.window ?? label)}`);
      continue;
    }
    const resetAt = asTimestamp(entry.reset_at);
    if (entry.reset_at !== void 0 && entry.reset_at !== null && resetAt === null) {
      warnings.push(`unparsed-reset-at:${windowId}`);
    }
    push2(buildWindow({
      window: windowId,
      source: "api-key",
      limit: asNumber(entry.limit),
      used: asNumber(entry.used),
      remaining: asNumber(entry.remaining),
      unit: normalizeUnit(entry.unit ?? body.unit),
      resetAt
    }));
  }
  const subscription = dimension(body.subscription);
  if (subscription !== void 0) {
    const subscriptionUnit = normalizeUnit(subscription.unit ?? body.unit);
    const rows = [
      ["1d", "daily_limit_usd", "daily_usage_usd"],
      ["7d", "weekly_limit_usd", "weekly_usage_usd"],
      ["1m", "monthly_limit_usd", "monthly_usage_usd"]
    ];
    for (const [windowId, limitKey, usageKey] of rows) {
      const limit = asNumber(subscription[limitKey]);
      const used = asNumber(subscription[usageKey]);
      if (limit === null || limit <= 0) {
        if (used !== null && used > 0) warnings.push(`usage-without-limit:${windowId}`);
        continue;
      }
      push2(buildWindow({
        window: windowId,
        source: "subscription",
        limit,
        used,
        remaining: used === null ? null : Math.max(0, limit - used),
        unit: subscriptionUnit,
        resetAt: null
      }));
    }
    if (subscription.weekly_window_start !== void 0 && subscription.weekly_window_start !== null) {
      const start = asTimestamp(subscription.weekly_window_start);
      if (start === null) warnings.push("unparsed-weekly-window-start");
    }
  }
  const balance = asNumber(body.balance);
  if (balance !== null) {
    push2(buildWindow({
      window: "total",
      source: "wallet",
      limit: null,
      used: null,
      remaining: balance,
      unit,
      resetAt: null
    }));
  }
  const topRemaining = asNumber(body.remaining);
  if (windows.length === 0 && topRemaining !== null) {
    const source = subscription !== void 0 ? "subscription" : "wallet";
    push2(buildWindow({
      window: "total",
      source,
      limit: null,
      used: null,
      // `-1` is Sub2API's unlimited marker; buildWindow turns it into the
      // `unlimited` flag instead of a negative remainder.
      remaining: topRemaining,
      unit,
      resetAt: null
    }));
    if (topRemaining === -1) warnings.push("unlimited-without-window");
  }
  if (windows.length === 0) warnings.push("no-quota-windows");
  const ordered = [...windows].sort(
    (left, right) => WINDOW_ORDER.indexOf(left.window) - WINDOW_ORDER.indexOf(right.window)
  );
  const preferred = context.quotaSource ?? "auto";
  let visible = ordered;
  if (preferred !== "auto") {
    const filtered = ordered.filter((window) => window.source === preferred);
    if (filtered.length === 0) {
      if (ordered.length > 0) warnings.push(`source-unavailable:${preferred}`);
    } else {
      visible = filtered;
    }
  }
  if (preferred === "auto") {
    const sources = new Set(ordered.map((window) => window.source));
    if (sources.has("api-key") && sources.has("subscription")) warnings.push("mixed-sources");
    if (sources.has("api-key") && sources.has("wallet")) warnings.push("mixed-sources");
  }
  const fiveHour = visible.find((window) => window.window === "5h" && window.available);
  const ranked = visible.filter((window) => window.available).map((window, index) => ({ window, index })).sort((left, right) => (right.window.usedPercent ?? -1) - (left.window.usedPercent ?? -1) || left.index - right.index);
  const preferredWindow = fiveHour?.window ?? ranked[0]?.window.window ?? null;
  const status = asString(body.status);
  const isValid = body.isValid === void 0 ? true : body.isValid !== false;
  const quotaState = deriveQuotaState({ status, isValid, windows: visible });
  const today = isRecord(body.usage) && isRecord(body.usage.today) ? body.usage.today : void 0;
  const subscriptionExpiresAt = subscription === void 0 ? null : asTimestamp(subscription.expires_at);
  const keyExpiresAt = asTimestamp(body.expires_at);
  const daysUntilExpiry = asNumber(body.days_until_expiry);
  return {
    profileId: context.profileId,
    profileName: context.profileName,
    planName: asString(body.planName),
    mode: asString(body.mode),
    quotaState,
    isValid,
    windows: visible,
    preferredWindow,
    subscriptionExpiresAt,
    keyExpiresAt,
    daysUntilExpiry,
    todayCost: today === void 0 ? null : asNumber(today.cost),
    todayRequests: today === void 0 ? null : asNumber(today.requests),
    sources: [...new Set(ordered.map((window) => window.source))],
    warnings,
    fetchedAt: now,
    simulated: context.simulated === true
  };
}
function deriveQuotaState(input) {
  const status = input.status?.toLowerCase();
  if (status === "quota_exhausted" || status === "exhausted") return "exhausted";
  if (status === "expired") return "expired";
  if (status === "disabled" || status === "revoked") return "invalid";
  const bounded = input.windows.filter((window) => window.limit !== null);
  if (bounded.some((window) => window.overQuota)) return "exhausted";
  if (bounded.some((window) => window.remaining !== null && window.remaining <= 0)) return "exhausted";
  if (!input.isValid) return "invalid";
  if (input.windows.length > 0 && input.windows.every((window) => window.unlimited)) return "unlimited";
  return "ok";
}

// src/shared/mock.ts
function mockUsagePayload(scenario, now) {
  const percent2 = Number(scenario);
  const limit5h = 10;
  const limit7d = 50;
  const quotaLimit = 100;
  const used5h = limit5h * percent2 / 100;
  const used7d = limit7d * (0.25 + percent2 / 100 * 0.5);
  const usedQuota = quotaLimit * (percent2 / 100);
  const reset5h = new Date(now + 2 * 36e5 + 13 * 6e4).toISOString();
  const reset7d = new Date(now + 4 * 864e5 + 5 * 36e5).toISOString();
  return {
    mode: "quota_limited",
    isValid: true,
    status: percent2 >= 100 ? "quota_exhausted" : "active",
    planName: "SIMULATED / \u6A21\u62DF\u6570\u636E",
    unit: "USD",
    quota: {
      limit: quotaLimit,
      used: usedQuota,
      remaining: Math.max(0, quotaLimit - usedQuota),
      unit: "USD"
    },
    remaining: Math.max(0, quotaLimit - usedQuota),
    rate_limits: [
      { window: "5h", limit: limit5h, used: used5h, remaining: Math.max(0, limit5h - used5h), reset_at: reset5h },
      { window: "7d", limit: limit7d, used: used7d, remaining: Math.max(0, limit7d - used7d), reset_at: reset7d }
    ],
    usage: {
      today: { requests: 42, cost: 1.25 }
    },
    mock: true
  };
}
function mockSnapshot(scenario, profile, now, quotaSource = "auto") {
  return parseUsagePayload(mockUsagePayload(scenario, now), {
    profileId: profile.id,
    profileName: profile.name,
    now,
    quotaSource,
    simulated: true
  });
}

// src/host/http.ts
var MAX_MESSAGE_CHARS = 200;
function sanitizeMessage(value) {
  return value.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim().slice(0, MAX_MESSAGE_CHARS);
}
function messageOf(body) {
  if (typeof body === "object" && body !== null && !Array.isArray(body)) {
    const record = body;
    if (typeof record.message === "string") return sanitizeMessage(record.message);
    const error = record.error;
    if (typeof error === "string") return sanitizeMessage(error);
    if (typeof error === "object" && error !== null) {
      const nested = error.message;
      if (typeof nested === "string") return sanitizeMessage(nested);
    }
  }
  return void 0;
}
function parseRetryAfter(value, now) {
  if (value === null) return void 0;
  const trimmed = value.trim();
  if (trimmed === "") return void 0;
  if (/^\d+(\.\d+)?$/.test(trimmed)) {
    const seconds = Number(trimmed);
    return Number.isFinite(seconds) ? Math.max(0, Math.round(seconds * 1e3)) : void 0;
  }
  const date2 = Date.parse(trimmed);
  if (!Number.isFinite(date2)) return void 0;
  return Math.max(0, date2 - now);
}
function stateOfStatus(status) {
  if (status === 401) return "unauthorized";
  if (status === 403) return "forbidden";
  if (status === 404) return "not-found";
  if (status === 429) return "rate-limited";
  if (status >= 300 && status < 400) return "redirect";
  if (status >= 400) return "server-error";
  return "bad-shape";
}
async function requestUsage(options) {
  const now = options.now ?? Date.now;
  const timeoutMs = options.timeoutMs ?? REQUEST_TIMEOUT_MS;
  const doFetch = options.fetchImpl ?? ((input, init) => fetch(input, init));
  const controller = new AbortController();
  const started = now();
  let timedOut = false;
  const onAbort = () => {
    controller.abort();
  };
  if (options.signal !== void 0) {
    if (options.signal.aborted) controller.abort();
    else options.signal.addEventListener("abort", onAbort, { once: true });
  }
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);
  try {
    let response;
    try {
      response = await doFetch(options.url, {
        method: "GET",
        // Redirects are not followed: a 30x is reported instead of re-sending
        // the credential to a location the user did not configure.
        redirect: "manual",
        headers: {
          authorization: `Bearer ${options.apiKey}`,
          accept: "application/json",
          "user-agent": options.userAgent ?? "dsh-sub2api-quota"
        },
        signal: controller.signal
      });
    } catch (error) {
      const latencyMs2 = now() - started;
      if (timedOut) {
        return { ok: false, failure: { state: "timeout", message: `Request timed out after ${String(timeoutMs)} ms`, latencyMs: latencyMs2 } };
      }
      const message = error instanceof Error ? error.message : String(error);
      return { ok: false, failure: { state: "network", message: sanitizeMessage(message), latencyMs: latencyMs2 } };
    }
    const latencyMs = now() - started;
    const httpStatus = response.status;
    const retryAfterMs = parseRetryAfter(response.headers.get("retry-after"), now());
    if (httpStatus >= 300 && httpStatus < 400) {
      return {
        ok: false,
        failure: {
          state: "redirect",
          httpStatus,
          message: "The endpoint answered with a redirect, which the plugin does not follow",
          latencyMs
        }
      };
    }
    let text = "";
    try {
      text = await response.text();
    } catch (error) {
      return {
        ok: false,
        failure: {
          state: timedOut ? "timeout" : "network",
          httpStatus,
          message: sanitizeMessage(error instanceof Error ? error.message : String(error)),
          latencyMs
        }
      };
    }
    let body;
    let parsed = false;
    try {
      body = text === "" ? void 0 : JSON.parse(text);
      parsed = true;
    } catch {
      parsed = false;
    }
    if (!response.ok) {
      return {
        ok: false,
        failure: {
          state: stateOfStatus(httpStatus),
          httpStatus,
          message: messageOf(body) ?? (parsed ? void 0 : sanitizeMessage(text)),
          ...retryAfterMs === void 0 ? {} : { retryAfterMs },
          latencyMs
        }
      };
    }
    if (!parsed) {
      return {
        ok: false,
        failure: {
          state: "bad-json",
          httpStatus,
          message: text === "" ? "The endpoint returned an empty body" : sanitizeMessage(text),
          latencyMs
        }
      };
    }
    return { ok: true, payload: body, httpStatus, latencyMs };
  } finally {
    clearTimeout(timer);
    if (options.signal !== void 0) options.signal.removeEventListener("abort", onAbort);
  }
}

// src/host/usage-service.ts
var DEFAULT_BASE_BACKOFF_MS = 2e3;
var DEFAULT_MAX_BACKOFF_MS = 6e4;
var MAX_RETRY_AFTER_MS = 6 * 36e5;
var HOLD_STATES = /* @__PURE__ */ new Set([
  "unconfigured",
  "unauthorized",
  "forbidden",
  "not-found",
  "bad-shape"
]);
var UsageService = class {
  options;
  snapshotValue = null;
  statusValue = { state: "unconfigured", failures: 0, at: 0 };
  fetchedAtValue = null;
  retryAtValue = null;
  failures = 0;
  inflight = null;
  controller = null;
  disposed = false;
  fetchedProfileId = null;
  now;
  random;
  constructor(options) {
    this.options = options;
    this.now = options.now ?? Date.now;
    this.random = options.random ?? Math.random;
  }
  /** Latest successful snapshot, or `null` before the first success. */
  get snapshot() {
    return this.snapshotValue;
  }
  /** Last attempt's outcome. */
  get status() {
    return this.statusValue;
  }
  /** Epoch milliseconds of the last success, or `null`. */
  get fetchedAt() {
    return this.fetchedAtValue;
  }
  /** Whether the cached snapshot is older than the configured interval. */
  isStale() {
    const config = this.options.readConfig();
    if (this.snapshotValue === null || this.fetchedAtValue === null) return true;
    const age = this.now() - this.fetchedAtValue;
    return age > config.refreshIntervalSec * 1e3;
  }
  /** Epoch milliseconds before which the next attempt is pointless. */
  get retryAt() {
    return this.retryAtValue;
  }
  /** Drop cached state, for example after the active profile changed. */
  invalidate() {
    this.snapshotValue = null;
    this.fetchedAtValue = null;
    this.fetchedProfileId = null;
    this.retryAtValue = null;
    this.failures = 0;
  }
  /**
   * Abort the in-flight request and stop accepting results.
   */
  dispose() {
    this.disposed = true;
    this.controller?.abort();
    this.controller = null;
    this.inflight = null;
  }
  /**
   * Refresh when the cache is stale, the active profile changed, or the caller
   * asked explicitly. Concurrent callers share one request.
   *
   * @param force - ignore cache age and the backoff window.
   * @returns settlement after the attempt (or after the joined attempt) ends.
   */
  async ensureFresh(force = false) {
    if (this.disposed) return;
    const config = this.options.readConfig();
    const profile = activeProfileOf(config);
    if (config.mockScenario !== "off") {
      this.applyMock(config, profile);
      return;
    }
    if (this.inflight !== null) return this.inflight;
    const now = this.now();
    const profileChanged = this.fetchedProfileId !== profile.id;
    if (!force && !profileChanged) {
      const fresh = this.fetchedAtValue !== null && now - this.fetchedAtValue <= config.refreshIntervalSec * 1e3;
      if (fresh && this.statusValue.state === "ok") return;
      if (this.retryAtValue !== null && now < this.retryAtValue) return;
    }
    this.inflight = this.run(profile);
    try {
      await this.inflight;
    } finally {
      this.inflight = null;
    }
  }
  /**
   * Run one real request against the active profile.
   *
   * @param profile - profile to query.
   */
  async run(profile) {
    const config = this.options.readConfig();
    const startedAt = this.now();
    const controller = new AbortController();
    this.controller = controller;
    let key;
    try {
      key = await this.options.resolveKey(profile.apiKeyRef);
    } catch {
      key = null;
    }
    if (this.disposed) return;
    if (key === null || key === "") {
      this.fetchedProfileId = profile.id;
      this.recordFailure({
        state: "unconfigured",
        message: `Credential ${profile.apiKeyRef} is not configured`,
        at: startedAt
      }, config);
      return;
    }
    const result = await requestUsage({
      url: profile.usageUrl,
      apiKey: key,
      ...this.options.timeoutMs === void 0 ? {} : { timeoutMs: this.options.timeoutMs },
      ...this.options.fetchImpl === void 0 ? {} : { fetchImpl: this.options.fetchImpl },
      ...this.options.userAgent === void 0 ? {} : { userAgent: this.options.userAgent },
      signal: controller.signal,
      now: this.now
    });
    if (this.disposed) return;
    this.controller = null;
    this.fetchedProfileId = profile.id;
    if (!result.ok) {
      this.recordFailure({
        state: result.failure.state,
        ...result.failure.httpStatus === void 0 ? {} : { httpStatus: result.failure.httpStatus },
        ...result.failure.message === void 0 ? {} : { message: result.failure.message },
        ...result.failure.retryAfterMs === void 0 ? {} : { retryAfterMs: result.failure.retryAfterMs },
        at: startedAt
      }, config);
      return;
    }
    try {
      this.snapshotValue = parseUsagePayload(result.payload, {
        profileId: profile.id,
        profileName: profile.name,
        now: this.now(),
        quotaSource: config.quotaSource
      });
    } catch (error) {
      this.recordFailure({
        state: "bad-shape",
        httpStatus: result.httpStatus,
        message: error instanceof UsagePayloadError ? error.message : "Usage response could not be interpreted",
        at: startedAt
      }, config);
      return;
    }
    this.fetchedAtValue = this.now();
    this.failures = 0;
    this.retryAtValue = null;
    this.statusValue = {
      state: "ok",
      httpStatus: result.httpStatus,
      failures: 0,
      at: startedAt
    };
  }
  /**
   * Build and store a simulated snapshot.
   *
   * @param config - effective configuration.
   * @param profile - active profile.
   */
  applyMock(config, profile) {
    if (config.mockScenario === "off") return;
    const now = this.now();
    this.snapshotValue = mockSnapshot(config.mockScenario, profile, now, config.quotaSource);
    this.fetchedAtValue = now;
    this.fetchedProfileId = profile.id;
    this.failures = 0;
    this.retryAtValue = null;
    this.statusValue = { state: "ok", failures: 0, at: now, message: "simulated" };
  }
  /**
   * Store a failure without touching the last good snapshot, then schedule the
   * next attempt.
   *
   * @param failure - classified failure facts.
   * @param config - effective configuration at attempt time.
   */
  recordFailure(failure, config) {
    this.failures += 1;
    const delay = this.nextDelay(failure.state, config, failure.retryAfterMs);
    this.retryAtValue = failure.at + delay;
    this.statusValue = {
      state: failure.state,
      ...failure.httpStatus === void 0 ? {} : { httpStatus: failure.httpStatus },
      ...failure.message === void 0 ? {} : { message: failure.message },
      failures: this.failures,
      at: failure.at,
      retryAt: this.retryAtValue
    };
  }
  /**
   * Decide how long to wait after a failure.
   *
   * @param state - failure class.
   * @param config - effective configuration.
   * @param retryAfterMs - upstream `Retry-After` delay, when present.
   * @returns delay in milliseconds.
   */
  nextDelay(state, config, retryAfterMs) {
    const intervalMs = config.refreshIntervalSec * 1e3;
    if (state === "rate-limited") {
      if (retryAfterMs !== void 0) return Math.min(MAX_RETRY_AFTER_MS, Math.max(1e3, retryAfterMs));
      return this.backoff(intervalMs);
    }
    if (HOLD_STATES.has(state)) {
      return Math.max(intervalMs, 3e4);
    }
    return this.backoff(this.options.baseBackoffMs ?? DEFAULT_BASE_BACKOFF_MS);
  }
  /**
   * Exponential backoff with bounded jitter.
   *
   * @param base - first step in milliseconds.
   * @returns the delay, capped by `maxBackoffMs`.
   */
  backoff(base) {
    const exponent = Math.max(0, this.failures - 1);
    const raw = base * 2 ** Math.min(exponent, 16);
    const capped = Math.min(this.maxBackoff(), raw);
    const jitter = 0.8 + this.random() * 0.4;
    return Math.round(capped * jitter);
  }
  /** Ceiling shared by every retry path. */
  maxBackoff() {
    return this.options.maxBackoffMs ?? DEFAULT_MAX_BACKOFF_MS;
  }
  /**
   * Query a configured profile once without touching the cache, for the
   * settings page's connection test.
   *
   * @param profile - profile to test.
   * @returns the test outcome, including normalized windows on success.
   */
  async test(profile) {
    const config = this.options.readConfig();
    const started = this.now();
    let key;
    try {
      key = await this.options.resolveKey(profile.apiKeyRef);
    } catch {
      key = null;
    }
    if (key === null || key === "") {
      return {
        ok: false,
        latencyMs: 0,
        state: "unconfigured",
        message: `Credential ${profile.apiKeyRef} is not configured`
      };
    }
    const result = await requestUsage({
      url: profile.usageUrl,
      apiKey: key,
      ...this.options.timeoutMs === void 0 ? {} : { timeoutMs: this.options.timeoutMs },
      ...this.options.fetchImpl === void 0 ? {} : { fetchImpl: this.options.fetchImpl },
      ...this.options.userAgent === void 0 ? {} : { userAgent: this.options.userAgent },
      now: this.now
    });
    if (!result.ok) {
      return {
        ok: false,
        ...result.failure.httpStatus === void 0 ? {} : { httpStatus: result.failure.httpStatus },
        latencyMs: result.failure.latencyMs,
        state: result.failure.state,
        ...result.failure.message === void 0 ? {} : { message: result.failure.message }
      };
    }
    try {
      const snapshot2 = parseUsagePayload(result.payload, {
        profileId: profile.id,
        profileName: profile.name,
        now: this.now(),
        quotaSource: config.quotaSource
      });
      return {
        ok: true,
        httpStatus: result.httpStatus,
        latencyMs: this.now() - started,
        state: "ok",
        mode: snapshot2.mode,
        planName: snapshot2.planName,
        windows: snapshot2.windows
      };
    } catch (error) {
      return {
        ok: false,
        httpStatus: result.httpStatus,
        latencyMs: this.now() - started,
        state: "bad-shape",
        message: error instanceof Error ? error.message : "Usage response could not be interpreted"
      };
    }
  }
};

// src/shared/version.ts
var PLUGIN_VERSION = "0.1.0";

// src/host/index.ts
function describeError(error) {
  return error instanceof Error ? `${error.name}: ${error.message}` : String(error);
}
var RPC_CHANNEL = "/sub2api-quota";
var TICK_MS = 5e3;
function apply(ctx, config) {
  const logger = ctx.logger;
  const credentials = new CredentialGateway(() => ctx.credentials);
  const service = new UsageService({
    readConfig: () => resolveConfig(config).config,
    resolveKey: (ref) => credentials.resolve(ref),
    userAgent: `dsh-sub2api-quota/${PLUGIN_VERSION}`
  });
  ctx.effect(() => () => {
    service.dispose();
  }, "sub2api-quota: usage service");
  void service.ensureFresh(true).catch((error) => {
    logger.warn("initial refresh failed: %s", error instanceof Error ? error.message : String(error));
  });
  ctx.effect(() => {
    const timer = setInterval(() => {
      void service.ensureFresh(false).catch((error) => {
        logger.warn("scheduled refresh failed: %s", error instanceof Error ? error.message : String(error));
      });
    }, TICK_MS);
    return () => {
      clearInterval(timer);
    };
  }, "sub2api-quota: refresh timer");
  if (typeof ctx.on === "function") {
    ctx.effect(() => {
      const off = ctx.on?.("credentials/reference-updated", () => {
        void service.ensureFresh(true).catch((error) => {
          logger.warn("credential-triggered refresh failed: %s", error instanceof Error ? error.message : String(error));
        });
      });
      return () => {
        void off?.();
      };
    }, "sub2api-quota: credential updates");
  }
  const wireSettings = (child) => {
    try {
      const settings = child.settings;
      if (settings === void 0) return;
      const fiber = ctx.fiber;
      if (fiber === void 0) return;
      child.effect(() => settings.configure({ auto: false }, fiber), "sub2api-quota: settings policy");
    } catch (error) {
      logger.error("sub2api-quota: settings policy unavailable: %s", describeError(error));
    }
  };
  const wireRpc = (child) => {
    try {
      const connection = child.connection;
      const webServer = child.webServer;
      if (connection === void 0 || webServer === void 0) return;
      const handler = createRpcHandler({
        readRawConfig: () => config,
        credentials,
        service,
        logger,
        version: PLUGIN_VERSION
      });
      const disposer = webServer.register({
        kind: "prefix",
        path: RPC_CHANNEL,
        handler: async (request, response) => {
          const rejection = connection.requestRejection(request);
          if (rejection !== void 0) {
            response.writeHead(rejection, { "content-type": "text/plain; charset=utf-8" });
            response.end(rejection === 401 ? "unauthorized" : "forbidden");
            return;
          }
          await serveRpcRequest(request, response, { channel: RPC_CHANNEL, handler });
        }
      });
      child.effect(() => disposer, "sub2api-quota: RPC route");
    } catch (error) {
      logger.error("sub2api-quota: RPC channel unavailable: %s", describeError(error));
    }
  };
  ctx.inject(["connection", "webServer"], wireRpc);
  ctx.inject(["settings"], wireSettings);
}
var name = "sub2api-quota";
var inject = ["credentials"];
export {
  Config,
  RPC_CHANNEL,
  apply,
  describeError,
  inject,
  name
};
