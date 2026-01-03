<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter, useRoute } from 'vue-router'

const props = defineProps({
  requests: {
    type: Array,
    required: true,
  },
  loading: Boolean,
  error: String,
})

const emit = defineEmits(['retry'])

const router = useRouter()
const route = useRoute()

const search = ref(route.query.search || '')
const statusFilter = ref(route.query.status || null)
const showNeedsAttention = ref(route.query.attention === 'true')
const statusOptions = ['New', 'In Progress', 'Waiting on Customer', 'Done']

const headers = [
  { title: 'ID', key: 'id', sortable: false },
  { title: 'Title', key: 'title', sortable: false },
  { title: 'Customer', key: 'customer', sortable: false },
  { title: 'Status', key: 'status', sortable: false },
  { title: 'Priority', key: 'priority', sortable: false },
  { title: 'Created At', key: 'createdAt' },
  { title: 'Needs Attention', key: 'attentionReasons', sortable: false },
]

const statusColorMap = {
  New: 'info',
  'In Progress': 'warning',
  'Waiting on Customer': 'purple',
  Done: 'success',
}

const priorityColorMap = {
  High: 'error',
  Medium: 'warning',
  Low: 'grey',
}

const filteredRequests = computed(() => {
  const today = new Date()

  return props.requests.filter((r) => {
    const q = search.value.toLowerCase()
    const matchesAttention = !showNeedsAttention.value || needsAttention(r, today)
    const matchesSearch = r.title.toLowerCase().includes(q) || r.customer.toLowerCase().includes(q)
    const matchesStatus = !statusFilter.value || r.status === statusFilter.value
    return matchesAttention && matchesSearch && matchesStatus
  })
})

const needsAttention = (request) => {
  return getAttentionReasons(request).length > 0
}

const getAttentionReasons = (request) => {
  const reasons = []
  if (request.status === 'Done') return reasons

  const today = new Date()
  const sevenDaysAgo = new Date(today)
  sevenDaysAgo.setDate(today.getDate() - 7)

  const threeDaysAgo = new Date(today)
  threeDaysAgo.setDate(today.getDate() - 3)

  const updatedAt = new Date(request.updatedAt)
  const lastCommentAt = request.lastCommentAt ? new Date(request.lastCommentAt) : null
  const lastActivity = lastCommentAt
    ? new Date(Math.max(updatedAt.getTime(), lastCommentAt.getTime()))
    : updatedAt

  if (request.priority === 'High') reasons.push('High priority')
  if (new Date(request.createdAt) < sevenDaysAgo) reasons.push('Aging request')
  if (lastActivity < threeDaysAgo) reasons.push('No recent activity')

  return reasons
}

watch([search, statusFilter, showNeedsAttention], ([newSearch, newStatus, newAttention]) => {
  router.replace({
    query: {
      ...route.query,
      search: newSearch || undefined,
      status: newStatus || undefined,
      attention: newAttention ? 'true' : undefined,
    },
  })
})

const clearFilters = () => {
  search.value = ''
  statusFilter.value = null
  showNeedsAttention.value = false
}

const goToDetail = (item) => {
  router.push(`/requests/${item.id}`)
}

const exportCsv = () => {
  const data = filteredRequests.value
  if (!data.length) return

  const headers = ['ID', 'Title', 'Customer', 'Status', 'Priority', 'Created At']

  const rows = data.map((item) => [
    item.id,
    item.title,
    item.customer,
    item.status,
    item.priority,
    new Date(item.createdAt).toLocaleDateString('en-US'),
  ])

  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n')

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = 'support-requests.csv'
  link.click()

  URL.revokeObjectURL(url)
}
</script>

<template>
  <v-card>
    <v-card-title class="pa-4">
      <v-row dense align="center">
        <v-col cols="12" md="3">
          <v-text-field
            v-model="search"
            label="Search by title or customer"
            prepend-inner-icon="mdi-magnify"
            variant="outlined"
            density="compact"
            clearable
            @click:clear="search = ''"
            hide-details
          />
        </v-col>

        <v-col cols="12" md="3">
          <v-select
            v-model="statusFilter"
            :items="statusOptions"
            label="Status"
            prepend-inner-icon="mdi-filter-variant"
            variant="outlined"
            density="compact"
            clearable
            hide-details
          />
        </v-col>

        <v-col cols="12" md="6" class="d-flex justify-end align-center">
          <v-switch
            v-model="showNeedsAttention"
            label="Show Needs Attention Only"
            color="red"
            class="mr-3 d-flex align-end"
          />
          <v-btn variant="outlined" prepend-icon="mdi-download" @click="exportCsv">
            Export CSV
          </v-btn>
        </v-col>
      </v-row>
    </v-card-title>

    <v-skeleton-loader v-if="loading" type="table" class="ma-4" />

    <v-alert v-else-if="error" type="error" class="ma-4">
      {{ error }}
      <v-btn variant="text" @click="emit('retry')">Retry</v-btn>
    </v-alert>

    <v-empty-state
      v-else-if="filteredRequests.length === 0"
      icon="mdi-inbox-outline"
      title="No support requests"
      text="There are no requests matching your filters."
    >
      <v-btn color="primary" @click="clearFilters"> Reset filters </v-btn>
    </v-empty-state>

    <v-data-table
      v-else
      :headers="headers"
      :items="filteredRequests"
      item-key="id"
      :sort-by="[{ key: 'createdAt', order: 'desc' }]"
      @click:row="(_, row) => goToDetail(row.item)"
    >
      <template #item.status="{ item }">
        <v-chip size="small" variant="tonal" :color="statusColorMap[item.status]">
          {{ item.status }}
        </v-chip>
      </template>

      <template #item.priority="{ item }">
        <v-chip
          size="small"
          variant="outlined"
          :color="priorityColorMap[item.priority]"
          :prepend-icon="item.priority === 'High' ? 'mdi-alert' : undefined"
        >
          {{ item.priority }}
        </v-chip>
      </template>

      <template #item.createdAt="{ item }">
        {{ new Date(item.createdAt).toLocaleDateString('en-US') }}
      </template>
      <template #item.attentionReasons="{ item }">
        <div v-if="getAttentionReasons(item).length">
          <v-chip
            v-for="reason in getAttentionReasons(item)"
            :key="reason"
            size="small"
            class="ma-1"
            color="red-lighten-2"
            text-color="red-darken-3"
            label
          >
            {{ reason }}
          </v-chip>
        </div>
      </template>
    </v-data-table>
  </v-card>
</template>
