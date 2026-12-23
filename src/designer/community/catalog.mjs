// Limits and strict checks for everything that comes from the template server.
export const categories = ['living','bedroom','kitchen','office','room']
export const maxIndex = 524288, maxFile = 32768
export const size = text => new TextEncoder().encode(text).length
export function check(value, code = 'invalid') {
  if (!value) throw new Error(code)
}
export function fields(value, keys) {
  check(value && Object.getPrototypeOf(value) === Object.prototype &&
    Object.keys(value).length === keys.length && keys.every(k => Object.hasOwn(value,k)))
}
export function canonical(text, limit = maxIndex) {
  check(typeof text === 'string' && text.length <= limit && size(text) <= limit)
  const data = JSON.parse(text)
  check(JSON.stringify(data) === text) // reject duplicate keys, alternate escapes and extra bytes
  return data
}
