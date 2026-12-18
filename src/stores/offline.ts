import { defineStore } from 'pinia'
import { ref } from 'vue'

interface QueuedWrite {
  id: string
  table: string
  operation: 'insert' | 'update' | 'delete'
  payload: unknown
  createdAt: number
}

// Write queue for offline sync (Phase 4). Currently a stub.
export const useOfflineStore = defineStore('offline', () => {
  const queue = ref<QueuedWrite[]>([])
  const isOnline = ref(navigator.onLine)

  if (typeof window !== 'undefined') {
    window.addEventListener('online', () => { isOnline.value = true })
    window.addEventListener('offline', () => { isOnline.value = false })
  }

  function enqueue(write: Omit<QueuedWrite, 'id' | 'createdAt'>) {
    queue.value.push({
      ...write,
      id: crypto.randomUUID(),
      createdAt: Date.now(),
    })
  }

  function dequeue(id: string) {
    queue.value = queue.value.filter((w) => w.id !== id)
  }

  return { queue, isOnline, enqueue, dequeue }
})
