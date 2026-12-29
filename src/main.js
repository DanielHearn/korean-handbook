import { createApp } from 'vue';
import App from './components/App/App.vue';
import router from './router';
import { createGtag } from 'vue-gtag';
import { createPinia } from 'pinia';

const app = createApp(App);
app.use(createPinia());
app.use(router);
app.use(createGtag({ tagId: 'G-Z5M9KXN76E' }));
app.mount('#korean-handbook-vue');
