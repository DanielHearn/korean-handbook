import updates from '@/static/updates.json';

export default {
  name: 'UpdateChangelog',
  data: function () {
    return {
      updates,
    };
  },
  methods: {
    openChangelog: function () {
      this.$refs.dialog.showModal();
    },
    closeChangelog: function () {
      this.$refs.dialog.close();
    },
    closeOnBackdrop: function (event) {
      if (event.target === event.currentTarget) {
        this.closeChangelog();
      }
    },
    formatDate: function (date) {
      return new Intl.DateTimeFormat('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(new Date(`${date}T00:00:00`));
    },
  },
};
