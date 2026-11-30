import { describe, expect, it } from 'vitest';
import { bodyToHtml } from './QuickComposer';

describe('quick post body', () => {
  it('turns plain text into paragraphs, a blank line starting a new one', () => {
    expect(bodyToHtml('   ')).toBeUndefined();
    expect(bodyToHtml('line one\nline two\n\nsecond para')).toBe('<p>line one<br>line two</p><p>second para</p>');
  });

  it('escapes markup', () => {
    expect(bodyToHtml('<b>x</b> & y')).toBe('<p>&lt;b&gt;x&lt;/b&gt; &amp; y</p>');
  });
});
