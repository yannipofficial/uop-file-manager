import { createApp } from 'vue';
import App from './App.vue';
import { setupPrimeVue } from './plugins/primevue';
import './assets/main.css';
import 'primeicons/primeicons.css';


const app = createApp(App);
setupPrimeVue(app);
app.mount('#app');
