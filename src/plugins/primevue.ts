import { App } from 'vue';
import PrimeVue from 'primevue/config';
import Aura from '@primevue/themes/aura';
import ToastService from 'primevue/toastservice';
import ConfirmationService from 'primevue/confirmationservice';


import Button from 'primevue/button';
import InputText from 'primevue/inputtext';
import Dialog from 'primevue/dialog';
import Toast from 'primevue/toast';
import ConfirmDialog from 'primevue/confirmdialog';
import Toolbar from 'primevue/toolbar';
import ContextMenu from 'primevue/contextmenu';
import Breadcrumb from 'primevue/breadcrumb';
import DataTable from 'primevue/datatable';
import Column from 'primevue/column';


export function setupPrimeVue(app: App): void {
  
  app.use(PrimeVue, {
    theme: {
      preset: Aura,
      options: {
        darkModeSelector: 'system', 
      },
    },
  });

  
  app.use(ToastService);
  app.use(ConfirmationService);

  
  app.component('Button', Button);
  app.component('InputText', InputText);
  app.component('Dialog', Dialog);
  app.component('Toast', Toast);
  app.component('ConfirmDialog', ConfirmDialog);
  app.component('Toolbar', Toolbar);
  app.component('ContextMenu', ContextMenu);
  app.component('Breadcrumb', Breadcrumb);
  app.component('DataTable', DataTable);
  app.component('Column', Column);
}
