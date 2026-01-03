<script setup>
import { ref, onMounted } from 'vue'
import { fetchSupportRequests } from '@/api/supportRequests'
import SupportRequestList from '@/components/SupportRequestList.vue'
import Metrics from '@/components/Metrics.vue'

const loading = ref(false)
const error = ref(null)
const requests = ref([])

const loadRequests = async () => {
  loading.value = true
  error.value = null

  try {
    const res = await fetchSupportRequests()
    requests.value = res
  } catch (e) {
    error.value = e?.message || 'Failed to load support requests'
  } finally {
    loading.value = false
  }
}

onMounted(loadRequests)
</script>

<template>
  <v-container fluid>
    <h2 class="mb-4">Support Requests</h2>

    <Metrics :requests="requests" />
    <SupportRequestList
      :requests="requests"
      :loading="loading"
      :error="error"
      @retry="loadRequests"
    />
  </v-container>
</template>
