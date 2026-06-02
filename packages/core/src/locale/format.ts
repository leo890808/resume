export function plural(count: number, forms: { one: string; other: string }): string {
  return count === 1 ? forms.one : forms.other;
}

export function format(template: string, ...args: (string | number)[]): string {
  let i = 0;
  return template.replace(/\{}/g, () => String(args[i++]));
}
