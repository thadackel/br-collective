import {defineSchedule} from 'eve/schedules';
import {runPublishingCycle} from '../../lib/cycle.ts';
export default defineSchedule({cron:'0 9 * * 2,5',timezone:'America/Chicago',async run(){await runPublishingCycle();}});
