import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';

import { routes } from './app.routes';

import { provideHttpClient } from '@angular/common/http';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://hxvhkjuqdtxbpackhkkh.supabase.co',
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imh4dmhranVxZHR4YnBhY2toa2toIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk5NTM0NTUsImV4cCI6MjA5NTUyOTQ1NX0.bf0V6kojXNtpAypRMvD9OK6dSrSKYEINaEyDmW1jIt0',
  {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false
    }
  }

)
export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(),
    {provide:'SUPABASE',useValue:supabase}
  ]
};
