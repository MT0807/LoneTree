export const escape = (value) => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char] ?? char));
export const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem('bwlab:' + key) || 'null') ?? fallback; }
  catch { return fallback; }
};
export const write = (key, value) => {
  try { localStorage.setItem('bwlab:' + key, JSON.stringify(value)); return true; }
  catch { return false; }
};
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const blockCode = (code, label) => '<div class="code-box"><button type="button" data-copy>' + label + '</button><pre><code>' + escape(code) + '</code></pre></div>';
export function field(key, label, values, initial, min, max, step = 1) {
  const input = values
    ? '<select name="' + key + '">' + values.map(([value, text]) => '<option value="' + value + '">' + text + '</option>').join('') + '</select>'
    : '<input type="range" name="' + key + '" min="' + min + '" max="' + max + '" step="' + step + '" value="' + initial + '"><output>' + initial + '</output>';
  return '<label class="field"><span>' + label + '</span>' + input + '</label>';
}
export function values(form) {
  return Object.fromEntries(new FormData(form));
}
export function bindFields(form, update) {
  function render() {
    for (const output of form.querySelectorAll('output')) output.value = output.previousElementSibling.value;
    update(values(form));
  }
  form.addEventListener('input', render);
  form.addEventListener('reset', () => queueMicrotask(render));
  render();
}
