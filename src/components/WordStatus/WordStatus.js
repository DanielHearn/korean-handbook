import { mapState } from 'pinia';
import { useProgressStore } from '@/stores/progress';

export default {
  name: 'WordStatus',
  props: {
    itemKey: {
      type: String,
      required: true,
    },
  },
  data() {
    return {
      labels: { new: 'Not learned', learned: 'Learned', mastered: 'Mastered' },
    };
  },
  computed: {
    ...mapState(useProgressStore, ['itemStatus']),
    status() {
      return this.itemStatus(this.itemKey);
    },
  },
};
