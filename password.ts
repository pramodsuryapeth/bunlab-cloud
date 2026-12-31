export const passwordRules = [
  { label: "8–128 characters", test: (p:string) => Array.from(p).length >= 8 && Array.from(p).length <= 128 },
  { label: "Uppercase", test: (p:string) => /[A-Z]/.test(p) },
  { label: "Lowercase", test: (p:string) => /[a-z]/.test(p) },
  { label: "Number", test: (p:string) => /[0-9]/.test(p) },
  { label: "Symbol", test: (p:string) => /[\p{P}\p{S}]/u.test(p) }
]
export function strong(password:string) {
  return passwordRules.every(rule => rule.test(password))
}
