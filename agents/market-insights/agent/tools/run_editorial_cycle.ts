import {defineTool} from 'eve/tools';
import {z} from 'zod';
import {runPublishingCycle} from '../../lib/cycle.ts';
export default defineTool({description:'Run the bounded research, editorial review and website publication cycle. Honors the publishing pause and Tuesday/Friday cadence.',inputSchema:z.object({}),execute:async()=>runPublishingCycle()});
