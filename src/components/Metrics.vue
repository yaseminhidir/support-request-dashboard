<script setup>
import { computed } from 'vue'
import { Chart } from 'highcharts-vue'

const props = defineProps({
  requests: {
    type: Array,
    required: true,
    default: () => [],
  },
})

const statusChartOptions = computed(() => {
  const statusCount = props.requests.reduce((acc, item) => {
    acc[item.status] = (acc[item.status] || 0) + 1
    return acc
  }, {})

  const chartData = Object.entries(statusCount).map(([name, y]) => ({ name, y }))

  return {
    chart: {
      type: 'pie',
      height: 400,
    },
    title: {
      text: 'Requests by Status',
      align: 'left',
      style: {
        fontSize: '16px',
      },
    },
    tooltip: {
      pointFormat: '{series.name}: <b>{point.y} ({point.percentage:.1f}%)</b>',
    },
    plotOptions: {
      pie: {
        innerSize: '60%',
        dataLabels: {
          enabled: true,
          format: '<b>{point.name}</b>: {point.y}',
          style: {
            fontSize: '11px',
            color: 'black',
            textOutline: 'none',
          },
        },
        showInLegend: true,
      },
    },
    series: [
      {
        name: 'Requests',
        colorByPoint: true,
        data: chartData,
      },
    ],
    credits: { enabled: false },
    exporting: { enabled: false },
  }
})
</script>

<template>
  <v-row dense class="mb-6">
    <v-col cols="12" v-if="!props.requests.length">
      <v-alert type="info" variant="tonal" class="my-4">
        No request data available to visualize.
      </v-alert>
    </v-col>

    <template v-else>
      <v-col cols="12">
        <v-card variant="outlined" class="pa-2 h-100">
          <Chart :options="statusChartOptions" />
        </v-card>
      </v-col>
    </template>
  </v-row>
</template>
