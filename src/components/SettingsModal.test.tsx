import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { act, render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SettingsModal } from './SettingsModal'
import { useSettingsStore, DEFAULT_SETTINGS } from '../store/settingsStore'
import { useCatalogStore } from '../store/catalogStore'
import { db } from '../db/ChatDatabase'

beforeEach(async () => {
  await db.delete()
  await db.open()
  useSettingsStore.setState({ settings: DEFAULT_SETTINGS, hydrated: true })
})

afterEach(async () => {
  await db.delete()
  vi.restoreAllMocks()
})

describe('SettingsModal — provider-linked credential field', () => {
  it('swaps the visible credential control and preserves the hidden slot in draft', () => {
    render(<SettingsModal open onClose={() => {}} />)

    // Default provider is openrouter → key field visible, Ollama URL absent.
    const key = screen.getByLabelText('OpenRouter API key')
    expect(key).toBeInTheDocument()
    expect(screen.queryByLabelText('Ollama URL')).not.toBeInTheDocument()

    fireEvent.change(key, { target: { value: 'or-typed' } })

    // Flip to Ollama → URL field visible, key field gone.
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'ollama' } })
    const url = screen.getByLabelText('Ollama URL')
    expect(url).toBeInTheDocument()
    expect(screen.queryByLabelText('OpenRouter API key')).not.toBeInTheDocument()

    fireEvent.change(url, { target: { value: 'http://box:1234' } })

    // Flip back → the OpenRouter key typed earlier is still in the draft.
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openrouter' } })
    expect(screen.getByLabelText('OpenRouter API key')).toHaveValue('or-typed')
  })

  it('Save persists every slot to the store and the DB', async () => {
    const onClose = vi.fn()
    render(<SettingsModal open onClose={onClose} />)

    fireEvent.change(screen.getByLabelText('OpenRouter API key'), { target: { value: 'or-key' } })
    fireEvent.change(screen.getByLabelText('OpenRouter base URL'), {
      target: { value: 'https://proxy.example/v1' },
    })
    fireEvent.change(screen.getByLabelText('Default model'), {
      target: { value: 'anthropic/claude-3.5-sonnet' },
    })

    // Touch the Ollama slot too, then switch back before saving.
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'ollama' } })
    fireEvent.change(screen.getByLabelText('Ollama URL'), { target: { value: 'http://box:1234' } })
    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'openrouter' } })

    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    await waitFor(() =>
      expect(useSettingsStore.getState().settings).toMatchObject({
        provider: 'openrouter',
        openRouterApiKey: 'or-key',
        openRouterBaseUrl: 'https://proxy.example/v1',
        ollamaBaseUrl: 'http://box:1234',
        defaultModel: 'anthropic/claude-3.5-sonnet',
      }),
    )

    const row = await db.settings.get('global_settings')
    expect(row).toMatchObject({
      provider: 'openrouter',
      openRouterApiKey: 'or-key',
      openRouterBaseUrl: 'https://proxy.example/v1',
      ollamaBaseUrl: 'http://box:1234',
      defaultModel: 'anthropic/claude-3.5-sonnet',
    })
    expect(onClose).toHaveBeenCalled()
  })

  it('a background settings write leaves the open draft untouched', async () => {
    render(<SettingsModal open onClose={() => {}} />)

    const key = screen.getByLabelText('OpenRouter API key')
    fireEvent.change(key, { target: { value: 'half-typed' } })

    await act(async () => {
      await useSettingsStore.getState().recordDurability({ persistResult: 'denied' })
      await useSettingsStore.getState().recordExport('tree-a')
    })

    expect(screen.getByLabelText('OpenRouter API key')).toHaveValue('half-typed')
  })

  it('Test connection probes the typed key, not the saved one, and saves nothing', async () => {
    useSettingsStore.setState({
      settings: { ...DEFAULT_SETTINGS, openRouterApiKey: 'saved-key' },
      hydrated: true,
    })
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(new Response('{}', { status: 401 }))

    render(<SettingsModal open onClose={() => {}} />)
    fireEvent.change(screen.getByLabelText('OpenRouter API key'), { target: { value: 'bad-key' } })
    fireEvent.click(screen.getByRole('button', { name: 'Test connection' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('OpenRouter rejected this key.')
    const call = fetchSpy.mock.calls.find(([url]) => String(url).endsWith('/key'))
    expect(call?.[1]?.headers).toEqual({ Authorization: 'Bearer bad-key' })
    expect(useSettingsStore.getState().settings.openRouterApiKey).toBe('saved-key')
  })

  it('"Refresh prices" forces a catalog reload and shows a freshness line', () => {
    const spy = vi
      .spyOn(useCatalogStore.getState(), 'loadCatalog')
      .mockResolvedValue(undefined)

    render(<SettingsModal open onClose={() => {}} />)

    expect(screen.getByText(/bundled · updated never/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Refresh prices' }))
    expect(spy).toHaveBeenCalledWith(true)
  })

  it('switches Default model to Ollama default when switching to Ollama and wraps inputs in a form with names', () => {
    render(<SettingsModal open onClose={() => {}} />)

    const apiKey = screen.getByLabelText('OpenRouter API key')
    expect(apiKey.closest('form')).not.toBeNull()
    expect(apiKey).toHaveAttribute('name', 'settings-openrouter-key')

    const defaultModel = screen.getByLabelText('Default model') as HTMLInputElement
    expect(defaultModel.value).toBe('openai/gpt-4o-mini')

    fireEvent.change(screen.getByLabelText('Provider'), { target: { value: 'ollama' } })
    expect(defaultModel.value).toBe('llama3')
    expect(screen.getByLabelText('Ollama URL')).toHaveAttribute('name', 'ollamaBaseUrl')
  })
})
