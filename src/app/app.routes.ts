import { Routes } from '@angular/router';

import { Maincrud } from './MyComponents/crud/maincrud/maincrud';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'crud',
    pathMatch: 'full',
  },
  {
    path: 'crud',
    component: Maincrud,
  },
];