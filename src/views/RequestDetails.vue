<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { fetchSupportRequests, saveSupportRequests } from '@/api/supportRequests'

const route = useRoute()
const requestId = route.params.id

const request = reactive({})
const editableField = ref(null)
const editValue = ref('')
const newComment = ref('')

const statuses = ['New', 'In Progress', 'Waiting on Customer', 'Done']
const priorities = ['High', 'Medium', 'Low']
const editableFields = ['status', 'priority']
const dateFields = ['createdAt', 'updatedAt', 'lastCommentAt']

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

onMounted(async () => {
  const allRequests = await fetchSupportRequests()
  const found = allRequests.find((r) => r.id === requestId)
  if (found) {
    Object.assign(request, found)
    if (!Array.isArray(request.comments)) {
      request.comments = []
    }
  } else {
    Object.assign(request, {
      id: requestId,
      title: '',
      customer: '',
      status: 'New',
      priority: 'Medium',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      lastCommentAt: null,
      comments: [],
      tags: [],
    })
    saveChanges()
  }
})

const saveChanges = async () => {
  request.updatedAt = new Date().toISOString()
  const allRequests = await fetchSupportRequests()
  const others = allRequests.filter((r) => r.id !== request.id)
  others.push(request)
  saveSupportRequests(others)
}

const startEdit = (field) => {
  editableField.value = field
  editValue.value = request[field]
}

const saveField = async (field) => {
  request[field] = editValue.value
  editableField.value = null
  await saveChanges()
}

const addComment = async () => {
  if (!newComment.value) return
  request.comments.push({
    text: newComment.value,
    createdAt: new Date().toISOString(),
  })
  request.lastCommentAt = new Date().toISOString()
  newComment.value = ''
  await saveChanges()
}

const isEditable = (field) => editableFields.includes(field)
</script>

<template>
  <v-card v-if="request.id" class="pa-4">
    <v-card-title class="text-h6 font-weight-bold">{{
      request.title || 'Untitled Request'
    }}</v-card-title>
    <v-card-subtitle class="mb-4 font-weight-bold"
      >Customer: <strong>{{ request.customer || '-' }}</strong></v-card-subtitle
    >

    <v-list two-line>
      <template v-for="(value, key) in request" :key="key">
        <v-list-item v-if="key != 'comments'" class="align-center">
          <v-list-item-content>
            <v-list-item-title class="text-capitalize">{{ key }}</v-list-item-title>
            <v-list-item-subtitle>
              <!-- Editable Field -->
              <div v-if="editableField === key" class="d-flex align-center">
                <v-select
                  v-if="key === 'status'"
                  v-model="editValue"
                  :items="statuses"
                  dense
                  hide-details
                />
                <v-select
                  v-else-if="key === 'priority'"
                  v-model="editValue"
                  :items="priorities"
                  dense
                  hide-details
                />
                <v-text-field v-else v-model="editValue" dense hide-details />
                <v-btn small color="primary" class="ml-2" @click="saveField(key)">Save</v-btn>
                <v-btn small text class="ml-1" @click="editableField = null">Cancel</v-btn>
              </div>

              <div v-else class="d-flex align-center">
                <span v-if="Array.isArray(value)">{{ value.join(', ') }}</span>
                <span v-else-if="key === 'status'">
                  <v-chip small :color="statusColorMap[value]" dark>{{ value }}</v-chip>
                </span>
                <span v-else-if="key === 'priority'">
                  <v-chip small :color="priorityColorMap[value]" outlined>{{ value }}</v-chip>
                </span>
                <span v-else-if="dateFields.includes(key)">
                  {{ value ? new Date(value).toLocaleString() : '-' }}
                </span>
                <span v-else>{{ value }}</span>

                <v-icon
                  v-if="isEditable(key)"
                  small
                  class="ml-2 cursor-pointer text--secondary"
                  @click="startEdit(key)"
                >
                  mdi-pencil
                </v-icon>
              </div>
            </v-list-item-subtitle>
          </v-list-item-content>
        </v-list-item>
      </template>
    </v-list>

    <v-divider class="my-4" />
    <div class="d-flex flex-column">
      <v-textarea
        v-model="newComment"
        label="Add comment"
        rows="3"
        clearable
        outlined
        dense
        auto-grow
        :placeholder="'Write your comment here...'"
        @keyup.enter="addComment"
      />
      <v-btn
        color="primary"
        class="mt-2 align-self-start"
        :disabled="!newComment.trim()"
        @click="addComment"
      >
        Add Comment
      </v-btn>
    </div>

    <v-list v-if="request.comments.length > 0" two-line subheader class="mt-4">
      <v-subheader>Comments</v-subheader>
      <v-list-item
        v-for="(c, index) in request.comments"
        :key="index"
        class="rounded-lg pa-3 mb-2 elevation-1"
      >
        <v-list-item-content>
          <v-list-item-title>{{ c.text }}</v-list-item-title>
          <v-list-item-subtitle>
            {{ c.createdAt ? new Date(c.createdAt).toLocaleString() : '-' }}
          </v-list-item-subtitle>
        </v-list-item-content>
      </v-list-item>
    </v-list>
  </v-card>
</template>
