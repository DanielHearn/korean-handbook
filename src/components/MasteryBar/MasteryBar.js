export default {
  name: 'MasteryBar',
  props: {
    learned: {
      type: Number,
      required: true,
    },
    mastered: {
      type: Number,
      required: true,
    },
    total: {
      type: Number,
      required: true,
    },
    legend: {
      type: Boolean,
      default: true,
    },
    unit: {
      type: String,
      default: '',
    },
  },
  methods: {
    percent(count) {
      return this.total ? `${Math.min(100, (count / this.total) * 100)}%` : '0%';
    },
  },
};
