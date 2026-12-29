import { mapState, mapActions } from 'pinia';
import { useMobileStore } from '@/stores/mobile';
import { useProgressStore } from '@/stores/progress';
import AchievementToast from '../AchievementToast/AchievementToast.vue';

const mobileWidth = 850;

export default {
  name: 'app',
  props: {},
  components: {
    AchievementToast,
  },
  computed: {
    ...mapState(useMobileStore, ['mobile', 'mobileMenu']),
  },
  data: function () {
    return {
      windowWidth: window.innerWidth,
    };
  },
  methods: {
    ...mapActions(useMobileStore, ['setMobile', 'setMobileMenu', 'setCategoryMenu']),
    checkScreenSize: function () {
      this.windowWidth = window.innerWidth;
      this.setMobile(this.windowWidth <= mobileWidth);
      this.setMobileMenu(this.mobileMenu ? this.windowWidth <= mobileWidth : false);
    },
    toggleMobileMenu: function () {
      this.setMobileMenu(!this.mobileMenu);
    },
  },
  watch: {
    $route: function () {
      this.setMobileMenu(false);
      // Close the mobile category menu here too: pages remount their own
      // CategoryNavigation on navigation, so its local $route watcher may not run.
      this.setCategoryMenu(false);
    },
  },
  mounted: function () {
    const progress = useProgressStore();
    progress.watchOtherTabs();
    progress.syncEarned();
    this.checkScreenSize();
    window.addEventListener('resize', this.checkScreenSize);
  },
};
