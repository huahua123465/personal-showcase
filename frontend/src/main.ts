import { createApp } from 'vue';
import App from './App.vue';
import router from './router';
import './style.css';
import { loadInitialPortfolio, refreshPortfolio } from './data/portfolio';

loadInitialPortfolio().then(() => {
  createApp(App).use(router).mount('#app');
  window.addEventListener('focus', () => { void refreshPortfolio().catch(console.error); });
}).catch(() => {
  document.getElementById('app')!.textContent = '作品目录加载失败，请刷新页面重试。';
});
