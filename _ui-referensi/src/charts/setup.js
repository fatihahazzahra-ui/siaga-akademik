import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
)

ChartJS.defaults.font.family = "'Poppins', 'Segoe UI', sans-serif"
ChartJS.defaults.font.size = 11.5
ChartJS.defaults.color = '#8A93A6'

export const chartColors = {
  navy: '#1B2A5E',
  blue: '#5B8DEF',
  blueSoft: '#A9C4EE',
  gold: '#F0B429',
  green: '#22A55B',
  red: '#E5484D',
  purple: '#8B7CE8',
}

export const lineOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { position: 'top', align: 'end', labels: { usePointStyle: true, pointStyle: 'circle', boxWidth: 7, padding: 14 } },
    tooltip: {
      backgroundColor: '#131F4B',
      padding: 12,
      cornerRadius: 10,
      titleFont: { weight: '600', size: 12 },
      bodyFont: { size: 12 },
      displayColors: true,
      usePointStyle: true,
    },
  },
  scales: {
    x: { grid: { display: false }, border: { display: false } },
    y: {
      beginAtZero: false,
      min: 0,
      max: 4,
      grid: { color: '#EEF2F9' },
      border: { display: false },
      ticks: { stepSize: 1 },
    },
  },
}

export const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#131F4B',
      padding: 12,
      cornerRadius: 10,
      callbacks: {
        label: (ctx) => ` ${ctx.parsed.y.toLocaleString('id-ID')} aktivitas`,
      },
    },
  },
  scales: {
    x: { grid: { display: false }, border: { display: false } },
    y: { grid: { color: '#EEF2F9' }, border: { display: false }, ticks: { callback: (v) => (v >= 1000 ? `${v / 1000}rb` : v) } },
  },
}

export const doughnutOptions = {
  responsive: true,
  maintainAspectRatio: false,
  cutout: '74%',
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: '#131F4B',
      padding: 12,
      cornerRadius: 10,
    },
  },
}
