import SwitchInput from '../SwitchInput/SwitchInput.vue';

const words = (count) => (count === 1 ? 'word' : 'words');

export default {
  name: 'MasteredFilter',
  components: {
    SwitchInput,
  },
  props: {
    hideMastered: {
      type: Boolean,
      default: false,
    },
    total: {
      type: Number,
      required: true,
    },
    unmastered: {
      type: Number,
      required: true,
    },
    minimum: {
      type: Number,
      required: true,
    },
  },
  emits: ['change'],
  computed: {
    available: function () {
      return this.unmastered >= this.minimum;
    },
    active: function () {
      return this.hideMastered && this.available;
    },
    note: function () {
      if (!this.available) {
        if (this.unmastered === 0) {
          return 'Every word in this category is mastered.';
        }
        return `Only ${this.unmastered} unmastered ${words(this.unmastered)} left. This tool needs at least ${this.minimum}.`;
      }
      if (this.active) {
        return `Showing the ${this.unmastered} ${words(this.unmastered)} you have not mastered yet.`;
      }
      return `Showing all ${this.total} ${words(this.total)}.`;
    },
  },
};
