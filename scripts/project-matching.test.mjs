import { strict as assert } from 'node:assert';
import test from 'node:test';
import { createSatteriMarkdownProcessor } from '@astrojs/markdown-satteri';
import { matchProjects } from '../src/lib/project-matching.ts';

const markdown = await createSatteriMarkdownProcessor({ syntaxHighlight: false });
async function matches(body, title = '') {
  return matchProjects(title, (await markdown.render(body)).code);
}

test('matches whole project names in titles and prose with common spelling variants', async () => {
  for (const [slug, variants] of [
    ['memsearch', ['MemSearch', 'mem search', 'MEM-SEARCH', 'mem_search', '试用MemSearch的效果']],
    ['claude-context', ['CLAUDE CONTEXT', 'ClaudeContext', 'claude-context', 'Claude_Context']],
    ['vector-graph-rag', ['VectorGraphRAG', 'vector graph rag', 'Vector GraphRAG', 'VECTOR–graph_rag']],
  ]) {
    for (const variant of variants) {
      assert.deepEqual(await matches(variant), [slug], variant);
      assert.deepEqual(await matches('', variant), [slug], variant);
    }
  }
});

test('uses repository destinations regardless of visible link text', async () => {
  assert.deepEqual(await matches('[查看源码](https://github.com/ZILLIZTECH/MemSearch.git)'), [
    'memsearch',
  ]);
  assert.deepEqual(
    await matches('[PR][1]\n\n[1]: https://github.com/zilliztech/claude-context/pull/42?x=1#issue'),
    ['claude-context'],
  );
  assert.deepEqual(await matches('https://github.com/zilliztech/vector-graph-rag/tree/main'), [
    'vector-graph-rag',
  ]);
  assert.deepEqual(await matches('See github.com/zilliztech/memsearch.'), ['memsearch']);
  assert.deepEqual(await matches('源码见 https://github.com/zilliztech/memsearch。'), ['memsearch']);
  assert.deepEqual(await matches('<a href="https://github.com/zilliztech/claude-context/">Docs</a>'), [
    'claude-context',
  ]);
});

test('counts a project once even when mentioned and linked multiple times', async () => {
  const body = 'Mem Search and **claude-context**. [Source](https://github.com/zilliztech/memsearch)';
  assert.deepEqual(await matches(body, 'MemSearch'), ['memsearch', 'claude-context']);
});

test('ignores unrelated URLs, image paths, code blocks and partial names', async () => {
  for (const body of [
    'Memory search, Graph RAG, Claude Code, MemSearcher, MyClaudeContext, VectorGraphRAG2',
    'https://github.com/another-owner/claude-context',
    '[Other project](https://github.com/zilliztech/memsearch-tools)',
    'https://example.org/zilliztech/vector-graph-rag',
    'https://github.com/zilliztech/other/blob/main/memsearch.md',
    '![Figure](/images/claude-context/example.png)',
    '```sh\n# MemSearch\nhttps://github.com/zilliztech/memsearch\n```',
  ]) {
    assert.deepEqual(await matches(body), [], body);
  }
});
