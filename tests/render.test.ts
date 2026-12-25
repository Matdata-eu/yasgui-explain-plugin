import { renderAlgebraTree, renderPlanTree, section } from '../src/render';
import type { AlgebraNode } from '../src/algebra/print';

const algebra: AlgebraNode = {
  operator: 'project',
  children: [
    {
      operator: 'join',
      children: [
        { operator: 'bgp', details: ['?s ex:p ?o'], children: [] },
        { operator: 'bgp', details: ['?s ex:q ?x'], children: [] },
      ],
    },
  ],
};

function setup() {
  const handle = renderAlgebraTree(algebra);
  document.body.innerHTML = '';
  document.body.appendChild(handle.root);
  const items = Array.from(handle.root.querySelectorAll<HTMLElement>('[role="treeitem"]'));
  const press = (key: string) =>
    (document.activeElement as HTMLElement).dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    );
  return { handle, items, press };
}

describe('tree keyboard behaviour', () => {
  it('labels the tree and gives each item its level and one tab stop', () => {
    const { handle, items } = setup();
    expect(handle.root.getAttribute('aria-label')).toBe('Query algebra');
    expect(items.map((i) => i.getAttribute('aria-level'))).toEqual(['1', '2', '3', '3']);
    expect(items.map((i) => i.tabIndex)).toEqual([0, -1, -1, -1]);
    const toggles = Array.from(handle.root.querySelectorAll<HTMLElement>('.explain-toggle'));
    expect(
      toggles.every((t) => t.tabIndex === -1 && t.getAttribute('aria-hidden') === 'true')
    ).toBe(true);
  });

  it('moves with the arrow keys, Home and End', () => {
    const { items, press } = setup();
    items[0].focus();
    press('ArrowDown');
    expect(document.activeElement).toBe(items[1]);
    press('ArrowDown');
    expect(document.activeElement).toBe(items[2]);
    press('End');
    expect(document.activeElement).toBe(items[3]);
    expect(items[3].tabIndex).toBe(0);
    expect(items[0].tabIndex).toBe(-1);
    press('ArrowLeft');
    expect(document.activeElement).toBe(items[1]);
    press('Home');
    expect(document.activeElement).toBe(items[0]);
    press('ArrowUp');
    expect(document.activeElement).toBe(items[0]);
  });

  it('collapses and expands with Left, Right, Enter and Space, skipping hidden items', () => {
    const { items, press } = setup();
    items[1].focus();
    press('ArrowLeft');
    expect(items[1].getAttribute('aria-expanded')).toBe('false');
    expect(items[1].classList.contains('explain-node--collapsed')).toBe(true);
    press('ArrowDown');
    expect(document.activeElement).toBe(items[1]);
    press('ArrowRight');
    expect(items[1].getAttribute('aria-expanded')).toBe('true');
    press('ArrowRight');
    expect(document.activeElement).toBe(items[2]);
    items[1].focus();
    press('Enter');
    expect(items[1].getAttribute('aria-expanded')).toBe('false');
    press(' ');
    expect(items[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('keeps aria-expanded in step with Collapse all and Expand all', () => {
    const { handle, items } = setup();
    items[2].focus();
    handle.collapseAll();
    expect(items[0].getAttribute('aria-expanded')).toBe('false');
    expect(items[1].getAttribute('aria-expanded')).toBe('false');
    expect(items[0].tabIndex).toBe(0);
    expect(document.activeElement).toBe(items[0]);
    handle.expandAll();
    expect(items[1].getAttribute('aria-expanded')).toBe('true');
  });

  it('gives the plan tree the same behaviour', () => {
    const handle = renderPlanTree({ label: 'Join', children: [{ label: 'Scan', children: [] }] });
    const tree = handle.root.querySelector('[role="tree"]') as HTMLElement;
    expect(tree.getAttribute('aria-label')).toBe('Execution plan');
    const items = tree.querySelectorAll<HTMLElement>('[role="treeitem"]');
    expect(items[1].getAttribute('aria-level')).toBe('2');
    expect(items[0].tabIndex).toBe(0);
  });
});

describe('section', () => {
  it('toggles with aria-expanded', () => {
    const s = section('Algebra');
    const toggle = s.root.querySelector('.explain-section-toggle') as HTMLButtonElement;
    toggle.click();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });
});
