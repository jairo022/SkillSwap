import { Routes } from '@angular/router';
import { ReviewFormComponent } from './review-form/review-form';

export const REVIEWS_ROUTES: Routes = [
  { path: 'new/:jobId/:targetId', component: ReviewFormComponent }
];