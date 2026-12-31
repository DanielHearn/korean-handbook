import { createApp } from 'vue';
import App from './components/App/App.vue';
import router from './router';
import { createGtag } from 'vue-gtag';
import { createPinia } from 'pinia';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(
  createGtag({
    tagId: 'G-Z5M9KXN76E',
    // vue-gtag v3 only sends page views when it is given the router
    pageTracker: {
      router,
      template: (to) => ({
        page_title: document.title,
        page_path: to.path,
      }),
    },
  })
);
app.mount('#korean-handbook-vue');
