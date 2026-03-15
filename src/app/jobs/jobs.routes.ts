import { Routes } from '@angular/router';
import { JobListComponent } from './job-list/job-list';
import { JobCreateComponent } from './job-create/job-create';
import { JobDetailComponent } from './job-detail/job-detail';
import { MyJobsComponent } from './my-jobs/my-jobs';

export const JOBS_ROUTES: Routes = [
  { path: '', component: JobListComponent },
  { path: 'create', component: JobCreateComponent },
  { path: 'my-jobs', component: MyJobsComponent },
  { path: ':id', component: JobDetailComponent }
];