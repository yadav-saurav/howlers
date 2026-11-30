import { describe, expect, it } from 'vitest';
import { splitPost } from './QuickComposer';

describe('quick post text', () => {
  it('uses the first line as the title and the rest as paragraphs', () => {
    expect(splitPost('  Hello pack  ')).toEqual({ title: 'Hello pack', bodyHtml: undefined });
    expect(splitPost('Title\nline one\nline two\n\nsecond para')).toEqual({
      title: 'Title',
      bodyHtml: '<p>line one<br>line two</p><p>second para</p>',
    });
  });

  it('escapes markup and spills a long first line into the text', () => {
    expect(splitPost('a\n<b>x</b>').bodyHtml).toBe('<p>&lt;b&gt;x&lt;/b&gt;</p>');
    const long = 'x'.repeat(310);
    const r = splitPost(long);
    expect(r.title).toHaveLength(300);
    expect(r.bodyHtml).toBe(`<p>${'x'.repeat(10)}</p>`);
  });
});
