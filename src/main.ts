import '@/app/styles.css';
import { startApp } from '@/app/startApp';

startApp().catch((error: unknown) => {
  console.error('[science-lab] start failed', error);
  document.body.textContent = 'Science Lab could not start. Please reload the page.';
});
