import { useEffect, useRef, useState } from 'react'
import { debounce } from 'lodash-es'

const STORAGE_KEY_PREFIX = 'article_draft_'

function getStorageKey(slug) {
  return `${STORAGE_KEY_PREFIX}${slug || 'new'}`
}

function useLocalDraft(slug) {
  const [hasDraft, setHasDraft] = useState(false)
  const storageKey = useRef(getStorageKey(slug))

  useEffect(() => {
    storageKey.current = getStorageKey(slug)
    checkDraft()
  }, [slug])

  function checkDraft() {
    const draft = localStorage.getItem(storageKey.current)
    setHasDraft(!!draft)
    return draft ? JSON.parse(draft) : null
  }

  function saveDraft(values) {
    const hasContent = values.title || values.description || values.body || (values.tagList && values.tagList.length > 0)
    
    if (hasContent) {
      localStorage.setItem(storageKey.current, JSON.stringify({
        title: values.title || '',
        description: values.description || '',
        body: values.body || '',
        tagList: values.tagList || [],
        timestamp: Date.now(),
      }))
      setHasDraft(true)
    }
  }

  const debouncedSaveDraft = useRef(
    debounce((values) => saveDraft(values), 1000)
  ).current

  function loadDraft() {
    const draft = checkDraft()
    return draft ? {
      title: draft.title || '',
      description: draft.description || '',
      body: draft.body || '',
      tagList: draft.tagList || [],
    } : null
  }

  function clearDraft() {
    localStorage.removeItem(storageKey.current)
    setHasDraft(false)
  }

  return {
    hasDraft,
    saveDraft: debouncedSaveDraft,
    loadDraft,
    clearDraft,
  }
}

export default useLocalDraft
