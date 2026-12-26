import { crawlableVisits } from '../../_lib/crawlable-visits.js';
export const onRequest = context => crawlableVisits(context, 'tr');
