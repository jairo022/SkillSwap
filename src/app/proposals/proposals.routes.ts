import { Routes } from '@angular/router';
import { MyProposalsComponent } from './my-proposals/my-proposals';
import { ProposalFormComponent } from './proposal-form/proposal-form';

export const PROPOSALS_ROUTES: Routes = [
  { path: '', component: MyProposalsComponent },
  { path: 'new/:jobId', component: ProposalFormComponent }
];