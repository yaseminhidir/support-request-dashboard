import data from '@/data/requests.json'

const STORAGE_KEY = 'requests'

export function fetchSupportRequests() {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        const stored = localStorage.getItem(STORAGE_KEY)
        if (stored) {
          resolve(JSON.parse(stored))
          return
        }

        const requests = data.requests
        localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
        resolve(requests)
      } catch (err) {
        reject(err)
      }
    }, 800)
  })
}

export function saveSupportRequests(requests) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(requests))
  } catch (err) {
    console.error('Failed to save requests to localStorage', err)
  }
}
