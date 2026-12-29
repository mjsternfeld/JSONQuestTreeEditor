import { afterEach, beforeEach, expect, test, vi } from 'vitest'
import { createApp, nextTick, type App as VueApp } from 'vue'
import App from './App.vue'

let app: VueApp

const clickButton = async (label: string) => {
  const button = [...document.querySelectorAll('button')].find(b => b.textContent?.trim() === label)
  if (!button) throw new Error(`button "${label}" not found`)
  button.click()
  await nextTick()
}

beforeEach(() => {
  // not provided by jsdom
  vi.stubGlobal('ResizeObserver', class { observe() {} unobserve() {} disconnect() {} })
  document.body.innerHTML = '<div id="app"></div>'
  app = createApp(App)
  app.mount('#app')
})

afterEach(() => {
  app.unmount()
  vi.unstubAllGlobals()
})

const importQuest = async (objectives: object[]) => {
  const click = vi.spyOn(HTMLInputElement.prototype, 'click').mockImplementation(function (this: HTMLInputElement) {
    Object.defineProperty(this, 'files', { value: [{ text: async () => JSON.stringify({ objectives }) }] })
    this.dispatchEvent(new Event('change'))
  })
  await clickButton('Import')
  click.mockRestore()
  await vi.waitFor(() => expect(nodeIds()).toHaveLength(objectives.length))
}

const nodeIds = () => [...document.querySelectorAll<HTMLElement>('.vue-flow__node')].map(n => n.dataset.id)

test('never reuses the ID of an existing node', async () => {
  const objective = { description: '', isRequired: true, successors: [], mutuallyExclusiveWith: [] }
  await importQuest([{ ...objective, id: 0 }, { ...objective, id: 2 }])
  await clickButton('Add Node')
  await vi.waitFor(() => expect(nodeIds()).toEqual(['0', '2', '3']))
})

test('adds, edits and clears nodes', async () => {
  await clickButton('Add Node')
  await vi.waitFor(() => expect(document.querySelectorAll('.vue-flow__node')).toHaveLength(1))
  expect(document.body.textContent).toContain('node description')

  document.querySelector<HTMLElement>('.vue-flow__node-default')!.click()
  await nextTick()
  const textarea = document.querySelector('textarea')!
  textarea.value = 'Talk to the <b>NPC</b>'
  textarea.dispatchEvent(new Event('input'))
  await clickButton('Save changes')
  await vi.waitFor(() => expect(document.querySelector('.description')?.textContent).toBe('Talk to the <b>NPC</b>'))

  await clickButton('Clear')
  await vi.waitFor(() => expect(document.querySelectorAll('.vue-flow__node')).toHaveLength(0))
})
